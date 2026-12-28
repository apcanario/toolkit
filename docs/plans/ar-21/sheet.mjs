// A picture of the components that moved, in some looks beside each other: node docs/plans/ar-21/sheet.mjs <out.png> <part,...> <look:mode,...> [width of a tile] [dense]
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, names, looks, wide = 358, size = ''] = process.argv.slice(2), parts = names.split(','), HIGH = { tag: 130, state: 190, 'nothing-here': 240, count: 170, 'large-number': 430, 'record-facts': 484, person: 340, menu: 330, popover: 260, tooltip: 170, 'cut-words': 300 };
const d = JSON.parse(execFileSync('python3', ['-c', `
import sys, json; sys.path.insert(0, 'ui/gallery')
import board_build as b
board = b.read(check=False)
print(json.dumps({"lib": board.lib, "frame": board.frame, "looks": {n: {"css": k.css, "faces": b.inside(k), "cells": {p: b.board_still.dress(board.form[p]["bare"], k.markup.get(p, "")) for p in sys.argv[1].split(",")}} for n, k in board.looks.items() if n in sys.argv[2]}}))`, names, looks], { maxBuffer: 1 << 28 }));
const col = l => { const [n, mode] = l.split(':'), k = d.looks[n]; return `<div><p>${n} ${mode}</p><div data-mode="${mode}"${size && ` data-size="${size}"`}><template shadowrootmode="open"><style>${d.lib}${d.frame}${k.css}</style>${parts.map(p => `<div data-item="${p}" style="height:${HIGH[p] ?? 300}px;margin-bottom:8px;grid-template:minmax(0,1fr)/minmax(0,1fr)"><div data-cell="${p}">${k.cells[p]}</div></div>`).join('')}</template></div></div>`; };
const browser = await chromium.launch(process.env.VERIFY_CHROMIUM ? { executablePath: process.env.VERIFY_CHROMIUM } : {}), list = looks.split(','), tab = await browser.newPage({ viewport: { width: list.length * (+wide + 12) + 12, height: 800 }, deviceScaleFactor: +(process.env.SCALE ?? 1), reducedMotion: 'reduce' });
await tab.setContent(`<!doctype html><style>${Object.values(d.looks).map(k => k.faces).join('')} body{margin:12px;background:#777;display:grid;grid-template-columns:repeat(${list.length},${wide}px);gap:12px} p{font:14px sans-serif;color:#fff;margin:0 0 6px}</style>${list.map(col).join('')}`);
await tab.evaluate(() => { for (const p of document.querySelectorAll('div')) for (const e of p.shadowRoot?.querySelectorAll('[data-part="person"]') ?? []) e.dataset.is = e.querySelector('img') ? 'picture' : 'letters'; return document.fonts.ready; }); // what opens is open, under its button: the picture has no script of the library
await tab.evaluate(() => { for (const h of document.querySelectorAll('[data-mode]')) for (const e of h.shadowRoot.querySelectorAll('[popover]')) { const cell = e.closest('[data-cell]'), n = [...cell.querySelectorAll('[popover]')].indexOf(e), by = h.shadowRoot.querySelector(`[popovertarget="${e.id}"]:not([popovertargetaction]), [aria-labelledby="${e.id}"], [aria-describedby="${e.id}"]`); if (by?.closest('[popover]')) by.setAttribute('aria-expanded', 'true'); e.popover = 'manual'; e.showPopover(); const b = by.getBoundingClientRect(), inner = by.closest('[popover]'); e.style.cssText += `position:absolute;inset:auto;margin:0;left:${inner ? b.right - 60 : b.left}px;top:${b.bottom + scrollY + 6 + (e.dataset.part === 'tooltip' ? n * 34 : 0)}px`; } });
await tab.waitForTimeout(700);
await tab.screenshot({ path: out, fullPage: true }); await browser.close();
