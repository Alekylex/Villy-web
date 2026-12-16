"""Připraví složku web-k-nahrani: obě vily na jedné doméně, hotové k nahrání na hosting.

    villalatejita.com/          Horizont Villa
    villalatejita.com/seaside/  Seaside Villa

Spuštění:  python tools/priprav_web.py
Zdrojové weby se nemění. Na hosting se nahrává OBSAH složky web-k-nahrani.
"""
import datetime
import pathlib
import re
import shutil
import sys

sys.stdout.reconfigure(encoding="utf-8")
ROOT = pathlib.Path(__file__).resolve().parent.parent
HORIZONT = ROOT / "Horizon-Villa-website" / "Tenerife website" / "site"
SEASIDE = ROOT / "Seaside-Villa-website" / "site"
OUT = ROOT / "web-k-nahrani"
URL = "https://villalatejita.com/"


def swap(path, pattern, new):
    text = path.read_text(encoding="utf-8")
    text, n = re.subn(pattern, lambda m: m.group(1) + new + m.group(2), text, flags=re.M)
    if not n:
        sys.exit(f"CHYBA: v {path} chybí očekávaný text ({pattern})")
    path.write_text(text, encoding="utf-8", newline="\n")


# robots.txt, sitemap.xml a 404.html platí pro celou doménu, u Seaside by neměly účinek
shutil.copytree(HORIZONT, OUT, dirs_exist_ok=True)
shutil.copytree(SEASIDE, OUT / "seaside", dirs_exist_ok=True,
                ignore=shutil.ignore_patterns("robots.txt", "sitemap.xml", "404.html"))

# odkaz na druhou vilu: místo složek v počítači adresy na hostingu
for folder, sister in ((OUT, "seaside/"), (OUT / "seaside", "../")):
    swap(folder / "js" / "config.js", r'^(  sisterUrl: ")[^"]*(")', sister)
    swap(folder / "index.html", r'(<a\b(?=[^>]*data-sister-link)[^>]*?\bhref=")[^"]*(")', sister)

today = datetime.date.today().isoformat()
pages = (("", "1.0"), ("seaside/", "1.0"), ("legal.html", "0.3"), ("seaside/legal.html", "0.3"))
rows = "".join(f"  <url><loc>{URL}{p}</loc><lastmod>{today}</lastmod><priority>{w}</priority></url>\n" for p, w in pages)
(OUT / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + rows + "</urlset>\n", encoding="utf-8", newline="\n")

print("Hotovo:", OUT)
for name, folder in (("Horizont", OUT), ("Seaside", OUT / "seaside")):
    for line in (folder / "js" / "config.js").read_text(encoding="utf-8").splitlines():
        if "TODO SAMPLE" in line:
            print(f"POZOR, {name} má stále vymyšlený údaj:", line.split("//")[0].strip())
