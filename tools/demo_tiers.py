#!/usr/bin/env python3
"""Rank demos by how much code is actually behind them, and move the bottom tier to "etc".

The order on demos.html used to be editorial only. A visitor scrolling past ten one-file
toys before reaching a 40k-line system reads the whole page as toys. So the code decides
the tier, not taste:

  repo   -> GitHub languages API, total bytes of source (needs a token for private repos)
  hosted -> the demo page itself plus every same-origin script/style it loads

Nothing is deleted. `tier: "etc"` only moves a card into the collapsed section at the end.
A card can be pinned either way with "tier_pin": "main" | "etc" in demos.json.

Run:  GH_TOKEN=$(gh auth token -u hyojunguy) python3 tools/demo_tiers.py [--etc-share 0.35]
"""
import json, os, re, sys, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEMOS = ROOT / "assets/demos.json"
METRICS = ROOT / "assets/demo-metrics.json"
TOKEN = os.environ.get("GH_TOKEN", "")
SHARE = float(sys.argv[sys.argv.index("--etc-share") + 1]) if "--etc-share" in sys.argv else 0.35


def get(url, gh=False):
    h = {"User-Agent": "demo-tiers"}
    if gh and TOKEN:
        h["Authorization"] = f"Bearer {TOKEN}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=30) as r:
        return r.read()


def repo_bytes(repo):
    m = re.match(r"https://github.com/([^/]+)/([^/#?]+)", repo or "")
    if not m:
        return None
    langs = json.loads(get(f"https://api.github.com/repos/{m[1]}/{m[2]}/languages", gh=True))
    return sum(langs.values())


def page_bytes(url):
    html = get(url)
    total = len(html)
    base = url if url.endswith("/") else url + "/"
    host = urllib.parse.urlparse(url).netloc
    for ref in set(re.findall(rb'(?:src|href)="([^"]+\.(?:js|mjs|css|json|wasm))"', html)):
        u = urllib.parse.urljoin(base, ref.decode())
        if urllib.parse.urlparse(u).netloc != host:
            continue  # CDN libraries are not my code
        try:
            total += len(get(u))
        except Exception:
            pass
    return total


def main():
    demos = json.loads(DEMOS.read_text(encoding="utf-8"))
    rows = []
    for d in demos:
        b, how = None, None
        try:
            if d.get("repo"):
                b, how = repo_bytes(d["repo"]), "repo"
            if (b is None or b == 0) and d.get("url"):
                b, how = page_bytes(d["url"]), "page"
        except Exception as e:
            how = f"error: {e.__class__.__name__}"
        rows.append({"slug": d["slug"], "bytes": b or 0, "how": how})
        print(f"  {d['slug']:<34} {how:<8} {(b or 0)/1024:9.1f} KB", flush=True)

    pinned = {d["slug"] for d in demos if d.get("tier_pin") in ("main", "etc")}
    ranked = sorted((r for r in rows if r["slug"] not in pinned), key=lambda r: r["bytes"])
    n_etc = round(len(rows) * SHARE)
    etc = {r["slug"] for r in ranked[:n_etc]}
    for d in demos:
        pin = d.get("tier_pin")
        d["tier"] = pin if pin in ("main", "etc") else ("etc" if d["slug"] in etc else "main")
        d["code_kb"] = round(next(r["bytes"] for r in rows if r["slug"] == d["slug"]) / 1024)
    DEMOS.write_text(json.dumps(demos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    METRICS.write_text(json.dumps({"share_etc": SHARE, "rows": rows}, ensure_ascii=False, indent=1) + "\n",
                       encoding="utf-8")
    print(json.dumps({"main": sum(d["tier"] == "main" for d in demos),
                      "etc": sum(d["tier"] == "etc" for d in demos),
                      "errors": [r["slug"] for r in rows if str(r["how"]).startswith("error")]}))


if __name__ == "__main__":
    main()
