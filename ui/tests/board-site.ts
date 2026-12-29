// The board as files (ui/gallery/out/site), for a test that opens a page for each look: such a page has one look, and the one file has all 15, which is three times the work before the first question.
// The one file has its tests where one page goes through all looks (swap.spec.ts, board-form.spec.ts, "no cell moves" of board.spec.ts). What is asked here is the same in both: they are made by the same code.
import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { allDressed } from './drawn';
import { REACHED } from './looks';

const OUT = new URL('../gallery/out/', import.meta.url), TYPES: Record<string, string> = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
let at = '';
/** One time in a file of tests: the server of its worker. */
export function serveBoard() {
  let server: Server;
  test.beforeAll(async () => {
    server = createServer((q, r) => { const path = decodeURIComponent(q.url!.split('?')[0]).replace(/\/$/, '/index.html'); try { const body = readFileSync(fileURLToPath(new URL(`.${path}`, OUT))); r.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body); } catch { r.writeHead(404).end(); } });
    await new Promise<void>(done => server.listen(0, '127.0.0.1', done));
    at = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
  });
  test.afterAll(() => { server.close(); });
}
/** The board in one look, when each tile has it. `few`: the board with few tiles (looks.ts). */
export async function openLook(page: Page, look: string, mode = '', { few = false } = {}) {
  await page.goto(`${at}${few ? 'few/' : REACHED}site/?theme=${look}${mode && `&mode=${mode}`}`);
  // a look that is not the first one comes with a request, and the tiles that are far wait for a pause
  await expect(page.locator(`#themes [value="${look}"]`)).toHaveAttribute('aria-checked', 'true');
  await allDressed(page);
}
