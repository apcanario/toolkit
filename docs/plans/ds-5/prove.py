#!/usr/bin/env python3
"""The README of the product, done to the letter in an empty folder: its commands, its page, both looks, light and dark, with keys. python3 docs/plans/ds-5/prove.py <new empty folder> [first look, second look]. Needs Node with Playwright."""
import json, re, subprocess, sys
from pathlib import Path

ROOT, top = Path(__file__).resolve().parents[3], Path(sys.argv[1]).resolve()
name = json.loads((ROOT / "ui/product/name.json").read_text())["name"]
tree, page = top / name, top / "my-page"
page.mkdir(parents=True)
subprocess.run([sys.executable, ROOT / "ui/product/build.py", tree], check=True)
readme = (tree / "README.md").read_text("utf-8")
html = re.search(r"```html\n(.*?)```", readme, re.S)[1]
LOOK = """
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, look] = process.argv.slice(1), types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
(async () => {
  const server = http.createServer((q, a) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': types[path.extname(f)] || 'text/plain' }); a.end(fs.readFileSync(f)); }).listen(0);
  const browser = await chromium.launch(), bad = [];
  for (const mode of ['light', 'dark']) {
    const p = await browser.newPage({ viewport: { width: 480, height: 800 }, colorScheme: mode }), said = []; p.setDefaultTimeout(5000);
    p.on('console', m => (m.type() === 'error' && !/404/.test(m.text()) ? bad : said).push(m.text())); p.on('pageerror', e => bad.push(String(e)));
    p.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) bad.push(r.url()); });
    await p.goto(`http://localhost:${server.address().port}/`);
    const on = () => p.locator('[data-part=tabs] [aria-selected=true]').textContent(), was = await on();
    await p.locator('[data-part=tabs] [aria-selected=true]').focus(); await p.keyboard.press('ArrowRight');
    if (await on() === was) bad.push('the tabs did not change');
    const s = p.locator('[data-part=switch]:not(:disabled)').first(), checked = await s.getAttribute('aria-checked');
    await s.focus(); await p.keyboard.press('Space'); if (await s.getAttribute('aria-checked') === checked) bad.push('the switch did not turn');
    const r = p.locator('[data-part=slider] input').first(), v = await r.inputValue(); await r.focus(); await p.keyboard.press('ArrowRight');
    if (await r.inputValue() === v) bad.push('the slider did not move');
    for (const w of ['tabs', 'switch', 'slider']) if (!said.some(x => x.startsWith(w))) bad.push(`${w} said nothing`);
    await p.waitForTimeout(600); await p.screenshot({ path: path.join(root, `${look}-${mode}.png`), fullPage: true }); await p.close();
  }
  await browser.close(); server.close(); console.log(look, bad.length ? bad : 'works, light and dark'); process.exit(bad.length ? 1 : 0);
})();"""
looks = sys.argv[2:4] or ["minimal", "tube"]
for look, line, said in ((looks[0], 0, "minimal"), (looks[1], 2, "tube")):
    command = re.findall(r"```sh\n(python3 \.\./.*?)\n```", readme)[line].replace(f"--look {said}", f"--look {look}")
    script = re.search(r"```js\n(import \{ start \}.*?)```", readme, re.S)[1] if look == "rstr" else ""
    subprocess.run(command, shell=True, cwd=page, check=True, stdout=subprocess.DEVNULL)
    markup = "\n".join((page / f"lib/look/markup/{p}.html").read_text("utf-8") for p in ("tabs", "switch", "slider"))
    (page / "index.html").write_text(html.replace("<!-- the markup of the parts comes here -->", markup).replace("mount(document);", script + "\nmount(document);"), "utf-8")
    subprocess.run(["node", "-e", LOOK, str(page), look], check=True)
subprocess.run(f"python3 ../{name}/ui/take.py --check lib", shell=True, cwd=page, check=True)
