"""Bundle the campus viewer and its local assets as one offline HTML file."""

import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "build" / "sipailou.html"


def read(name):
    return (ROOT / name).read_text(encoding="utf-8-sig")


def embed_script(match):
    name = match.group(1)
    code = read(name).replace("</script>", r"<\/script>")
    if name == "three.min.js":
        code = "/*\n" + read("THREE-LICENSE.txt") + "\n*/\n" + code
    return "<script>\n" + code + "\n</script>"


def main():
    html = re.sub(r'<script src="([\w.-]+\.js)"></script>', embed_script, read("index.html"))
    html = html.replace(
        '<link rel="stylesheet" href="style.css">',
        "<style>\n" + read("style.css") + "\n</style>",
    )
    music = base64.b64encode((ROOT / "autumn.m4a").read_bytes()).decode("ascii")
    html = html.replace('src="autumn.m4a"', f'src="data:audio/mp4;base64,{music}"')
    if '<script src=' in html or 'href="style.css"' in html or 'src="autumn.m4a"' in html:
        raise ValueError("The page still refers to external runtime files.")
    html = html.replace("</head>", "<!--\n" + read("LICENSE") + "\n-->\n</head>")
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(html, encoding="utf-8")
    print(OUTPUT)


if __name__ == "__main__":
    main()
