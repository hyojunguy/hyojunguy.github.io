#!/usr/bin/env python3
"""Refresh the public project manifest.

Reads tools/manifest.curated.json (hand-approved decisions), re-queries GitHub (public repos of
the owner, via `gh`) and the Hugging Face Hub (owner's public models) for last-updated dates and
counts, then writes:

  assets/data/projects.json   only items marked publish:true, public fields only
  assets/data/stats.json      public_repos, public_models, last_refreshed

Unknown public repos are never published: they are printed as "pending review" so a human can
add them to the curated file. Internal fields (ownership, hold_reason, review_note) never leave
the curated file. A deny-list lint fails the run (exit 1) if published text leaks a banned term.

Usage: python3 tools/refresh_manifest.py [--offline] [--check]
  --offline  skip network; reuse curated last_updated and previous stats counts
  --check    do not write; exit 1 if outputs would change
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CURATED = ROOT / "tools" / "manifest.curated.json"
OUT_PROJECTS = ROOT / "assets" / "data" / "projects.json"
OUT_STATS = ROOT / "assets" / "data" / "stats.json"

PUBLIC_FIELDS = ("id", "name", "summary_ko", "summary_en", "status", "division", "tech",
                 "public_url", "last_updated", "has_demo")

# Terms that must never appear in published text (company/product/client names, local paths, PII).
DENY = re.compile(
    r"thaki|타키|다키|paxis|praxis|bizpilot|samsung|삼성|\b(metis|maxis|telox|velox|aegis|signum)\b"
    r"|/users/|~/|\.svc\b|kubeconfig|[\w.+-]+@[\w-]+\.[\w.]+",
    re.IGNORECASE,
)


def gh_public_repos(owner: str) -> dict[str, dict]:
    out = subprocess.run(
        ["gh", "repo", "list", owner, "--limit", "1000", "--visibility", "public",
         "--json", "name,pushedAt,isFork,isArchived"],
        capture_output=True, text=True, check=True, timeout=120,
    ).stdout
    return {r["name"]: r for r in json.loads(out)}


def hf_public_models(authors: list[str], exclude: list[str]) -> tuple[int, int]:
    """Return (counted, excluded) public models across authors; excluded names are never shown."""
    counted = excluded = 0
    for author in authors:
        url = f"https://huggingface.co/api/models?author={author}&limit=1000"
        req = urllib.request.Request(url, headers={"User-Agent": "portfolio-manifest-refresh"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            models = json.load(resp)
        for m in models:
            if any(x in m.get("id", "").lower() for x in exclude):
                excluded += 1
            else:
                counted += 1
    return counted, excluded


def validate(curated: dict) -> None:
    divisions, statuses = set(curated["divisions"]), set(curated["statuses"])
    seen = set()
    for it in curated["items"]:
        if it["id"] in seen:
            sys.exit(f"duplicate id: {it['id']}")
        seen.add(it["id"])
        if not it["publish"]:
            continue
        missing = [f for f in PUBLIC_FIELDS if f not in it]
        if missing:
            sys.exit(f"{it['id']}: missing {missing}")
        if it["division"] not in divisions:
            sys.exit(f"{it['id']}: unknown division {it['division']}")
        if it["status"] not in statuses:
            sys.exit(f"{it['id']}: unknown status {it['status']}")


def lint(projects: list[dict]) -> list[str]:
    hits = []
    for p in projects:
        blob = json.dumps({k: p[k] for k in PUBLIC_FIELDS}, ensure_ascii=False)
        for m in DENY.finditer(blob):
            hits.append(f"{p['id']}: '{m.group(0)}'")
    return hits


def build(curated: dict, repos: dict[str, dict] | None, prev: dict[str, str]) -> list[dict]:
    projects = []
    for it in curated["items"]:
        if not it["publish"]:
            continue
        last = max(it["last_updated"], prev.get(it["id"], ""))  # never regress a date
        if repos:
            dates = [repos[r]["pushedAt"][:10] for r in it.get("repos", []) if r in repos]
            last = max([last, *dates])
        rec = {k: it[k] for k in PUBLIC_FIELDS}
        rec["last_updated"] = last
        projects.append(rec)
    order = {d: i for i, d in enumerate(curated["divisions"])}
    # division order, newest first inside each division
    projects.sort(key=lambda p: (order[p["division"]], -int(p["last_updated"].replace("-", ""))))
    return projects


def pending_review(curated: dict, repos: dict[str, dict]) -> list[str]:
    known = set(curated.get("ignored_public_repos", []))
    for it in curated["items"]:
        known.update(it.get("repos", []))
    return sorted(n for n, r in repos.items() if not r["isFork"] and n not in known)


def write_json(path: Path, data, check: bool) -> bool:
    text = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    old = path.read_text(encoding="utf-8") if path.exists() else None
    if check:
        return old == text
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    return True


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--offline", action="store_true")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    curated = json.loads(CURATED.read_text(encoding="utf-8"))
    validate(curated)

    prev_stats = json.loads(OUT_STATS.read_text(encoding="utf-8")) if OUT_STATS.exists() else {}
    repos = None
    public_repos = prev_stats.get("public_repos", 0)
    public_models = prev_stats.get("public_models", 0)
    hf_excluded = 0
    if not args.offline:
        repos = gh_public_repos(curated["github_owner"])
        public_repos = sum(1 for r in repos.values() if not r["isFork"])
        try:
            public_models, hf_excluded = hf_public_models(curated["hf_authors"], curated["hf_name_exclude"])
        except OSError as exc:  # keep previous count, but say so
            print(f"warning: Hugging Face query failed ({exc}); keeping previous model count", file=sys.stderr)

    prev_dates = {}
    if OUT_PROJECTS.exists():
        prev_dates = {p["id"]: p["last_updated"] for p in json.loads(OUT_PROJECTS.read_text(encoding="utf-8"))["projects"]}
    projects = build(curated, repos, prev_dates)
    hits = lint(projects)
    if hits:
        print("DENY-LIST HIT, nothing written:\n  " + "\n  ".join(hits), file=sys.stderr)
        return 1

    today = dt.date.today().isoformat()
    payload = {"schema": 1, "count": len(projects), "projects": projects}
    stats = {"public_repos": public_repos, "public_models": public_models,
             "published_projects": len(projects), "last_refreshed": today}
    if args.check:
        same = write_json(OUT_PROJECTS, payload, True) and \
            {k: v for k, v in prev_stats.items() if k != "last_refreshed"} == \
            {k: v for k, v in stats.items() if k != "last_refreshed"}
        print("up to date" if same else "outputs would change")
        return 0 if same else 1

    write_json(OUT_PROJECTS, payload, False)
    write_json(OUT_STATS, stats, False)

    held = [it for it in curated["items"] if not it["publish"]]
    print(f"published {len(projects)} | held {len(held)} | public repos {public_repos} (non-fork) "
          f"| public models {public_models} (+{hf_excluded} excluded by name)")
    if repos is not None:
        pend = pending_review(curated, repos)
        print(f"pending review ({len(pend)} public repos not in curated file, NOT published):")
        for n in pend:
            print(f"  - {n} (last push {repos[n]['pushedAt'][:10]})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
