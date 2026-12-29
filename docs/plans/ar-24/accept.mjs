// node accept.mjs <url> <folder for pictures> <name>   : the same check for each try
import { createRequire } from 'node:module'
// Playwright from this repo; PLAYWRIGHT_FROM=<a folder with a slash at its end> takes it from another place
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright')
import { mkdirSync } from 'node:fs'
const [url, dir = 'shots', name = 'one'] = process.argv.slice(2)
mkdirSync(dir, { recursive: true })
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 800 } })
p.setDefaultTimeout(4000)
const errors = [], out = {}
p.on('pageerror', e => errors.push(String(e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()))
const must = async (n, f) => { try { const r = await f(); out[n] = r === false ? 'FAIL' : 'ok' } catch (e) { out[n] = 'FAIL ' + e.message.split('\n')[0] } }
await p.goto(url, { waitUntil: 'networkidle' })
await must('button counts', async () => { const s = p.getByRole('button', { name: 'Save', exact: true }); await s.click(); await s.click(); await p.getByText('Saved 2 times').waitFor() })
await must('three tabs', async () => await p.getByRole('tab').count() === 3)
await must('tab by click', async () => { await p.getByRole('tab', { name: 'Week' }).click(); await p.getByText('Three days are free.').waitFor(); return !(await p.getByText('Stretch, write, run.').isVisible()) })
await must('tab by arrow key', async () => { await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.getByText('Two trips.').waitFor() })
await p.screenshot({ path: `${dir}/${name}-page.png` })
const box = p.locator('[role=dialog]:visible, [role=alertdialog]:visible, dialog[open]').filter({ hasText: 'Delete the plan?' }).first()
await must('dialog opens', async () => { await p.getByRole('button', { name: 'Delete', exact: true }).click(); await p.getByText('Delete the plan?').first().waitFor(); await p.waitForTimeout(500) })
await p.screenshot({ path: `${dir}/${name}-dialog.png` })
await must('Escape closes', async () => { await p.keyboard.press('Escape'); await p.waitForTimeout(600); return !(await p.getByText('Delete the plan?').first().isVisible()) })
await must('focus is back', async () => await p.evaluate(() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; const h = a?.getRootNode()?.host; return `${a?.textContent} ${h?.textContent ?? ''}`.trim().startsWith('Delete') && a !== document.body }))
await must('dialog answers', async () => { await p.getByRole('button', { name: 'Delete', exact: true }).click(); await p.getByRole('button', { name: 'Delete it' }).click(); await p.getByText('Plan deleted').waitFor(); await p.waitForTimeout(600); return !(await p.getByText('Delete the plan?').first().isVisible()) })
out.errors = errors
console.log(JSON.stringify(out, null, 1))
await b.close()
process.exit(Object.values(out).some(v => typeof v === 'string' && v.startsWith('FAIL')) ? 1 : 0)
