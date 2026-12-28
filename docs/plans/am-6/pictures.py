"""The pictures of AM-6: the menu, the list and the search, before and after. python3 docs/plans/am-6/pictures.py <site before> <site after>   (ui/docs/build.py writes a site). Pillow, Node and Playwright."""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
# page, width, light or dark, what is done first: the menu of a phone, or a word in the search
SHOTS = {"phone": [("parts/tabs", 390, "light", ""), ("parts/tabs", 390, "light", "menu"), ("index", 390, "dark", "search")],
         "desktop": [("parts/tabs", 1024, "light", ""), ("components", 1440, "light", ""), ("components", 1440, "dark", "search"), ("index", 1920, "light", "")]}
JS = r"""
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [dir, out, jobs] = process.argv.slice(1), T = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(dir, q.url.split('?')[0]); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': T[path.extname(f)] || 'text/plain' }).end(fs.readFileSync(f)); });
  await new Promise(d => s.listen(0, d));
  const b = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {});
  await Promise.all(JSON.parse(jobs).map(async ([page, width, colorScheme, at], i) => {
    const p = await b.newPage({ viewport: { width, height: width < 700 ? 844 : 900 }, colorScheme, deviceScaleFactor: 2 });
    await p.goto(`http://127.0.0.1:${s.address().port}/${page}.html`);
    if (at === 'menu') await p.click('.opener');
    if (at === 'search') { const old = await p.$('.top .find[data-opens]'); if (old) await old.click(); await p.fill('#query', 'tab'); }
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${out}/${i}.png` });
  }));
  await b.close(); s.close();
})();
"""
font = ImageFont.load_default(40)
with tempfile.TemporaryDirectory() as tmp:
    for name, jobs in SHOTS.items():
        rows = []
        for word, site in (("Before", sys.argv[1]), ("After", sys.argv[2])):
            at = Path(tmp) / f"{name}-{word}"
            at.mkdir()
            subprocess.run(["node", "-e", JS, "--", site, str(at), json.dumps(jobs)], check=True)
            rows.append((word, [Image.open(at / f"{i}.png").convert("RGB") for i in range(len(jobs))]))
        gap = 48
        # phone: before over after. Desktop: each picture before at the left, after at the right
        if name == "phone":
            lines = rows
        else:
            lines = [(f"Before, and after at the right: {j[1]} px, {j[2]}", [rows[0][1][i], rows[1][1][i]]) for i, j in enumerate(jobs)]
        wide = max(sum(p.width + gap for p in pics) for _, pics in lines) + gap
        sheet = Image.new("RGB", (wide, sum(max(p.height for p in pics) + gap + 72 for _, pics in lines) + gap), "#8a8a8a")
        pen, y = ImageDraw.Draw(sheet), gap
        for word, pics in lines:
            pen.text((gap, y), word, fill="#ffffff", font=font)
            y, x = y + 72, gap
            for p in pics:
                sheet.paste(p, (x, y))
                x += p.width + gap
            y += max(p.height for p in pics) + gap
        sheet.thumbnail((3200, 6000))
        sheet.save(HERE / f"{name}.jpg", quality=80)
        print(name, sheet.size)
