"""Package the booth game into a single static web page. No build dependencies."""
import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# Standalone fixture for isolated Pack Rush tests. Keep the three-mode entry intact.
DEFAULT = (ROOT / 'arcade-test.html' if (ROOT / 'game.template.html').exists()
           else ROOT.parent / '.qa/arcade-test.html')
SOURCES = ("vendor/three.min.js", "memory.js", "pip_mesh.js", "coat.js",
           "faces.js", "coast.js", "scenery_mesh.js", "scenery.js",
           "seaside.js", "gardens.js", "harbor.js", "lens.js",
           "rush_logic.js", "rush_booth.js", "rush_scene.js", "rush.js")
TAG = re.compile(r'<script src="([^"]+)"></script>')


def render(root=ROOT):
    template = (root / 'event.html').read_text(encoding="utf-8")
    if tuple(TAG.findall(template)) != SOURCES:
        raise ValueError("Unexpected scripts or loading order")

    def inline(match):
        src = (root / match[1]).read_text(encoding="utf-8")
        if not src.strip() or '</script' in src.lower():
            raise ValueError(f"Invalid source {match[1]}")
        return f'<script>\n{src}\n</script>'

    page = TAG.sub(inline, template)
    for name in ("LICENSE", "vendor/THREE-LICENSE.txt"):
        license_text = (root / name).read_text(encoding="utf-8")
        page = page.replace("</head>", f"<!--\n{license_text}\n-->\n</head>")
    if re.search(
        r'<(?:script|iframe|img|audio|video|link)\b[^>]*\s(?:href|src)=|@import\s|url\(\s*["\']?https?:',
        page, re.I):
        raise ValueError("External resource in single-file release")
    return page.encode("utf-8")


def build(output, root=ROOT):
    buf = render(root)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(buf)
    return len(buf)


def main(args=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs='?', type=Path, default=DEFAULT)
    target = parser.parse_args(args).output
    print(f"Wrote {build(target)} bytes to {target.name}")


if __name__ == '__main__':
    main()
