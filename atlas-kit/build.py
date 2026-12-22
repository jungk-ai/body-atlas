#!/usr/bin/env python3
"""Atlas kit builder.

Assembles one self-contained HTML page per organ from the shared kit:

    kit/shell.html   page skeleton with {{PLACEHOLDERS}}
    kit/base.css     shared design system
    kit/core.js      renderer, scene, helpers, model registry
    kit/ui.js        panel, labels, picking, quiz, HUD, mobile sheet, main loop

and an organ folder:

    organs/<id>/organ.html   page fragments (<!--@KEY--> blocks)
    organs/<id>/organ.css    organ-only styles
    organs/<id>/organ.js     content, 3D model and hooks (see README.md)
    organs/<id>/organ.data   optional: base64 data inlined as ORGAN_DATA (e.g. baked meshes)

Usage:  python3 build.py            # build every organ
        python3 build.py heart ear  # build the named organs
Output: ../<id>-atlas.html (next to the atlas-kit folder)
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent
KIT = ROOT / "kit"
OUT_DIR = ROOT.parent

REQUIRED_BLOCKS = ["ID", "TITLE", "NAME", "CANVAS_LABEL", "ICON", "CONDITIONS_INTRO", "CUT_BUTTONS", "LAYERS_EXTRA", "ABOUT"]
REQUIRED_JS = ["CONFIG", "PARTS", "DISEASES", "GROUPS", "VIEWS", "LAYERS", "CUTS", "LABEL_DEFS",
               "organInit", "organFrame", "diseaseExtras", "diseaseMount", "diseaseSync", "diseaseLeave",
               "hudMetric", "labelHidden", "onLayer", "organHighlight"]


def read(p):
    return pathlib.Path(p).read_text(encoding="utf-8")


def blocks(text):
    parts = re.split(r"<!--@([A-Z_]+)-->\n?", text)
    return {parts[i]: parts[i + 1].rstrip("\n") for i in range(1, len(parts), 2)}


def build(organ):
    d = ROOT / "organs" / organ
    b = blocks(read(d / "organ.html"))
    missing = [k for k in REQUIRED_BLOCKS if k not in b]
    if missing:
        sys.exit(f"{organ}: organ.html is missing blocks {missing}")
    js = read(d / "organ.js")
    undefined = [n for n in REQUIRED_JS if not re.search(rf"\b(const|let|function)\s+{n}\b", js)]
    if undefined:
        sys.exit(f"{organ}: organ.js must define {undefined}")
    if (d / "organ.data").exists():
        data = read(d / "organ.data").strip()
        if not re.fullmatch(r"[A-Za-z0-9+/=]*", data):
            sys.exit(f"{organ}: organ.data must be plain base64")
        js = f"const ORGAN_DATA = '{data}';\n" + js
    css = read(d / "organ.css") if (d / "organ.css").exists() else ""
    html = read(KIT / "shell.html")
    fill = {
        **b,
        "ORGAN_ID": b["ID"],
        "EXTRA_HTML": b.get("EXTRA_HTML", ""),
        "BASE_CSS": read(KIT / "base.css"),
        "ORGAN_CSS": css,
        "CORE_JS": read(KIT / "core.js"),
        "ORGAN_JS": js,
        "UI_JS": read(KIT / "ui.js"),
    }
    html = re.sub(r"\{\{([A-Z_]+)\}\}", lambda m: fill[m.group(1)] if m.group(1) in fill else m.group(0), html)
    left = re.findall(r"\{\{[A-Z_]+\}\}", html)
    if left:
        sys.exit(f"{organ}: unfilled placeholders {sorted(set(left))}")
    out = OUT_DIR / f"{b['ID']}-atlas.html"
    out.write_text(html, encoding="utf-8")
    print(f"built {out.name}  ({len(html.encode()) // 1024} KB)")


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.name for p in (ROOT / "organs").iterdir() if (p / "organ.js").exists())
    for n in names:
        build(n)
