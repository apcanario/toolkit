// The built site in Chromium. Yours: write a test here for each thing that a person can do.
import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { serve, verifySite } from 'toolkit/verify';

const read = f => readFileSync(`dist/${f}`, 'utf8');
const files = readdirSync('dist', { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => f.endsWith('.html')).sort();
const address = f => '/' + f.replace(/(^|\/)index\.html$/, '$1');
const moved = files.filter(f => read(f).includes('http-equiv="refresh"')), real = files.filter(f => !moved.includes(f));

// The rule pack looks at 8 pages at most in the row gate: the home, the pages for no network and about privacy, the first module and the
// longest pages. The full run (GATE_TIER=full, the nightly one) looks at each page.
const MOST = 8, long = [...real].sort((a, b) => read(b).length - read(a).length);
const first = ['index.html', 'offline/index.html', 'privacy/index.html', real.find(f => f.split('/').length === 2 && real.some(g => g !== f && g.startsWith(f.replace('index.html', '')))), ...long];
const some = process.env.GATE_TIER === 'full' ? real : [...new Set(first)].filter(Boolean).slice(0, MOST);

// Five widths in both themes. A rule that finds nothing to read is red, unless `allowEmpty` names it: put it in when no page
// has such a thing, take it out when one has. verify-report.json says which rule was red, and where.
verifySite({ base: 'dist', pages: some.map(address), scroll: ['.page-table', 'pre'], allowEmpty: ['images', 'diagram', 'shots', 'cover', 'collide', 'measure'] });

/** Opens the site in a new browser; `bad` gets a line for each file that does not load. */
async function visit(browser, name, run) {
  test.setTimeout(60000);
  const site = await serve('dist'), context = await browser.newContext(name), page = await context.newPage(), bad = [];
  page.on('response', r => { if (r.status() >= 400) bad.push(`${r.url().replace(site.origin, '')}: ${r.status()}, not in the build`); });
  page.on('pageerror', e => bad.push(`error in the page: ${e.message}`));
  try { await run(page, site, context); expect(bad).toEqual([]); } finally { await context.close(); site.close(); }
}
const PHONE = { viewport: { width: 360, height: 740 } }, rows = page => page.locator('main .page-list a');

test('a page that was open stays with no network, and another one says so', async ({ browser }) => {
  await visit(browser, PHONE, async (page, site, context) => {
    await page.goto(site.origin, { waitUntil: 'networkidle' });
    await page.evaluate(() => navigator.serviceWorker.ready);
    await rows(page).first().click();
    await rows(page).first().click();
    await page.waitForLoadState('networkidle');
    const here = page.url(), words = await page.locator('body').innerText();
    site.close();
    await context.setOffline(true);
    await page.goto(here, { waitUntil: 'networkidle' });
    expect(await page.locator('body').innerText()).toBe(words);
    await page.goto(here.replace(/\/$/, ''));
    await expect(page).toHaveURL(here);
    await page.goto(site.origin + '/not-opened-yet/');
    await expect(page).toHaveURL(site.origin + '/offline/');
    await page.locator('.page-top a').first().click();
    await expect(page).toHaveURL(site.origin + '/');
  });
});

test('no page holds the text of another one', () => {
  const text = f => read(f).match(/<article>([^]*)<\/article>/)?.[1].trim();
  for (const f of real) for (const g of real.filter(g => text(g) && g !== f).slice(0, 40)) expect(read(f).includes(text(g)), `${f} has the text of ${g}`).toBe(false);
});

for (const f of moved.slice(0, 5)) test(`${address(f)} leads on`, async ({ browser }) => {
  await visit(browser, PHONE, async (page, site) => {
    await page.goto(site.origin + address(f));
    await expect(page.locator('main h1')).toBeVisible();
    expect(real.map(r => site.origin + address(r))).toContain(page.url());
  });
});

const listed = real.find(f => read(f).includes('id="others"'));
if (listed) test('the list of a module stays open from page to page', async ({ browser }) => {
  await visit(browser, PHONE, async (page, site) => {
    await page.goto(site.origin + address(listed));
    await page.locator('#others summary').click();
    await page.locator('#others .page-list a:not([aria-current])').first().click();
    await expect(page).not.toHaveURL(site.origin + address(listed));
    await expect(page.locator('#others')).toHaveAttribute('open', '');
  });
});
