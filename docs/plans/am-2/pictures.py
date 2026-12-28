"""The pictures of AM-2: a component before and after, and what fresh agents built. python3 docs/plans/am-2/pictures.py <site before> <site after> <folder with one folder for each page that an agent built>   Pillow, Node and Playwright."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
before, after, built = (Path(a).resolve() for a in sys.argv[1:4])
PAGES = sorted(p.parent for p in built.glob("*/page/index.html"))
# (the words over it, the site, the page, the width, the mode, the heading at the top)
PHONE = [[("Before", before, "parts/tabs", 390, "light", "#install"), ("Before", before, "parts/tabs", 390, "dark", "#install"), ("After", after, "parts/tabs", 390, "light", "#build-with-ai"), ("After", after, "parts/tabs", 390, "dark", "#build-with-ai")],
         [("Built by an AI from the sentence alone", p, "index", 390, "dark", "") for p in PAGES]]
DESKTOP = [[("Before, 1440 px", before, "parts/tabs", 1440, "dark", "#install"), ("After, 1440 px", after, "parts/tabs", 1440, "dark", "#build-with-ai")],
           [("Before, 1024 px", before, "parts/tabs", 1024, "light", "#install"), ("After, 1024 px", after, "parts/tabs", 1024, "light", "#build-with-ai")],
           [("Built by an AI from the sentence alone, 1440 px", p, "index", 1440, "dark", "") for p in PAGES[-2:]]]
JS = r"""
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [out, jobs] = process.argv.slice(1), T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
(async () => {
  const b = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
  await Promise.all(JSON.parse(jobs).map(async ([dir, page, width, colorScheme, at], i) => {
    const s = http.createServer((q, r) => { const f = path.join(dir, q.url.split('?')[0]); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }).end(fs.readFileSync(f)); });
    await new Promise(d => s.listen(0, d));
    const p = await b.newPage({ viewport: { width, height: width < 700 ? 844 : 900 }, colorScheme, deviceScaleFactor: 2 });
    await p.goto(`http://127.0.0.1:${s.address().port}/${page}.html`);
    if (at) await p.locator(at).evaluate(e => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }));
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/${i}.png` });
    s.close();
  }));
  await b.close();
})();
"""
font, gap = ImageFont.load_default(40), 48
for name, rows in (("phone", PHONE), ("desktop", DESKTOP)):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["node", "-e", JS, "--", tmp, json.dumps([[str(j[1]), *j[2:]] for row in rows for j in row])], check=True)
        pics = iter([Image.open(f"{tmp}/{i}.png").convert("RGB") for i in range(sum(map(len, rows)))])
        lines = [[(j[0], next(pics)) for j in row] for row in rows]
    sheet = Image.new("RGB", (max(sum(p.width + gap for _, p in line) for line in lines) + gap, sum(max(p.height for _, p in line) + gap + 72 for line in lines) + gap), "#5a5a5a")
    pen, y = ImageDraw.Draw(sheet), gap
    for line in lines:
        x, last = gap, ""
        for word, p in line:
            if word != last:
                pen.text((x, y), word, fill="#ffffff", font=font)
            sheet.paste(p, (x, y + 72))
            x, last = x + p.width + gap, word
        y += max(p.height for _, p in line) + gap + 72
    sheet.thumbnail((3200, 6000))
    sheet.save(HERE / f"{name}.jpg", quality=82)
    print(name, sheet.size)
