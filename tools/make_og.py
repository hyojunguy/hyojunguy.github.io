#!/usr/bin/env python3
"""OG 이미지 생성기. 사이트 팔레트를 그대로 쓴다.

사용:
  python3 tools/make_og.py              ->  assets/img/og.png (1200x630, 허브)
  python3 tools/make_og.py --divisions  ->  위 + d/<slug>/og.png 16장, 각 페이지 og:image 갱신

디비전 색은 assets/css/division.css :root 의 --acc-<slug> (oklch) 를 읽어 sRGB 로 바꾼다.
색을 여기에 다시 적지 않는다. 이름·그룹·태그라인은 assets/js/divisions.js 가 정본이다.
공개 이미지이므로 고객사·회사 제품명·이메일을 넣지 않는다.
"""

import json
import math
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "img" / "og.png"
SITE = "https://hyojunguy.github.io"

W, H = 1200, 630
BG = (13, 17, 25)
CY = (127, 216, 232)
VI = (192, 142, 240)
FG = (242, 244, 248)
FG3 = (150, 158, 172)
LINE = (44, 52, 68)

FONTS = [Path.home() / "Library/Fonts", Path("/Library/Fonts"), Path("/System/Library/Fonts/Supplemental")]


def font(names, size):
    for d in FONTS:
        for n in names:
            p = d / n
            if p.exists():
                try:
                    return ImageFont.truetype(str(p), size)
                except Exception:
                    pass
    return ImageFont.load_default()


F_HERO = font(["Pretendard-Bold.otf", "AppleGothic.ttf"], 66)
F_NAME = font(["Pretendard-SemiBold.otf", "AppleGothic.ttf"], 30)
F_BODY = font(["Pretendard-Regular.otf", "AppleGothic.ttf"], 26)
F_MONO = font(["HackNerdFont-Regular.ttf", "D2Coding-Ver1.3.2-20180524-all.ttc", "Pretendard-Medium.otf", "AppleGothic.ttf"], 21)


def oklch_to_rgb(l, c, h):
    """oklch(L% C H) -> sRGB 0..255. 감마 밖 값은 자른다."""
    l = l / 100 if l > 1 else l
    a, b = c * math.cos(math.radians(h)), c * math.sin(math.radians(h))
    l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s_ = (l - 0.0894841775 * a - 1.2914855480 * b) ** 3
    lin = (
        4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
        -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
        -0.0041960863 * l_ - 0.7034186147 * m_ + 1.7076147010 * s_,
    )
    enc = lambda v: 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
    return tuple(int(round(255 * min(1, max(0, enc(max(0, v)))))) for v in lin)


def canvas(c1, c2):
    img = Image.new("RGB", (W, H), BG)
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([-260, -340, 700, 420], fill=c1 + (26,))
    gd.ellipse([700, 250, 1560, 1000], fill=c2 + (34,))
    glow = glow.filter(ImageFilter.GaussianBlur(110))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    return img, ImageDraw.Draw(img, "RGBA")


def orbit(d, cx, cy, c1, c2, rings=4):
    """허브 '기술 우주'의 평면 은유: 코어 + 궤도 + 노드."""
    for i in range(rings):
        r = 70 + i * 58
        t = i / max(1, rings - 1)
        col = tuple(int(c1[k] + (c2[k] - c1[k]) * t) for k in range(3))
        d.ellipse([cx - r, cy - r * 0.42, cx + r, cy + r * 0.42], outline=col + (150 - i * 22,), width=2)
        for j in range(4):
            ang = math.radians(j * 90 + i * 22)
            x, y = cx + r * math.cos(ang), cy + r * 0.42 * math.sin(ang)
            d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=col + (220,))
    d.ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill=c1 + (235,))


def footer(d, x, accent):
    d.line([(x, 470), (x + 108, 470)], fill=LINE, width=2)
    d.text((x, 534), "한효정", font=F_NAME, fill=FG)
    d.text((x + 92, 540), "hyojunguy.github.io", font=F_MONO, fill=accent)


def hub():
    img, d = canvas(CY, VI)
    orbit(d, 1000, 300, CY, VI, rings=3)
    x = 78
    d.text((x, 104), "AI SYSTEMS ARCHITECT · RESEARCHER · ENGINEERING LEAD", font=F_MONO, fill=CY)
    d.text((x, 160), "Engineering the Future", font=F_HERO, fill=FG)
    d.text((x, 240), "of Entire Industries.", font=F_HERO, fill=FG)
    d.text((x, 350), "From fundamental science to autonomous enterprises.", font=F_BODY, fill=FG3)
    d.text((x, 392), "20+ Years of Engineering · 16 Technology Domains", font=F_BODY, fill=FG3)
    footer(d, x, CY)
    img.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT.relative_to(ROOT)}  {OUT.stat().st_size // 1024}KB")


def node_json(expr):
    js = f"import('./assets/js/divisions.js').then(m=>process.stdout.write(JSON.stringify({expr})))"
    r = subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, timeout=60, check=True)
    return json.loads(r.stdout)


def accents():
    css = (ROOT / "assets/css/division.css").read_text(encoding="utf-8")
    out = {}
    for slug, l, c, h in re.findall(r"--acc-([\w-]+):\s*oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)", css):
        out[slug] = oklch_to_rgb(float(l), float(c), float(h))
    return out


def fit(d, text, fnt_names, size, max_w):
    while size > 30:
        f = font(fnt_names, size)
        if d.textlength(text, font=f) <= max_w:
            return f
        size -= 4
    return font(fnt_names, size)


def divisions():
    reg = node_json("{d:m.DIVISIONS,g:m.GROUPS,n:m.TOTAL}")
    groups = {g["key"]: g for g in reg["g"]}
    acc = accents()
    for dv in reg["d"]:
        c1 = acc.get(dv["slug"], CY)
        img, d = canvas(c1, VI)
        orbit(d, 960, 300, c1, VI, rings=3)
        x = 78
        g = groups.get(dv["group"], {})
        d.text((x, 104), f"{dv['index']:02d} / {reg['n']:02d}  ·  {g.get('title', '')}", font=F_MONO, fill=c1)
        d.text((x, 160), dv["name"], font=fit(d, dv["name"], ["Pretendard-Bold.otf", "AppleGothic.ttf"], 72, 700), fill=FG)
        d.text((x, 262), dv["tag"], font=fit(d, dv["tag"], ["Pretendard-SemiBold.otf", "AppleGothic.ttf"], 34, 720), fill=FG)
        d.text((x, 330), dv["kr"], font=F_BODY, fill=FG3)
        footer(d, x, c1)
        page_dir = ROOT / "d" / dv["slug"]
        out = page_dir / "og.png"
        img.save(out, "PNG", optimize=True)
        html_p = page_dir / "index.html"
        html = html_p.read_text(encoding="utf-8")
        url = f"{SITE}/d/{dv['slug']}/og.png"
        new = re.sub(r'(<meta\s+property="og:image"\s+content=")[^"]*(")', rf"\g<1>{url}\g<2>", html, count=1)
        new = re.sub(r'(<meta\s+name="twitter:image"\s+content=")[^"]*(")', rf"\g<1>{url}\g<2>", new, count=1)
        if new != html:
            html_p.write_text(new, encoding="utf-8")
        print(f"wrote {out.relative_to(ROOT)}  {out.stat().st_size // 1024}KB")


if __name__ == "__main__":
    hub()
    if "--divisions" in sys.argv:
        divisions()
