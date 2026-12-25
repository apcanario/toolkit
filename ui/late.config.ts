import { chromium } from '@playwright/test';
import base from './playwright.config';
// each frame of a page is late by chance: one of eight by 240 ms, and the first of a page by 400
const late = () => { const raf = window.requestAnimationFrame.bind(window), no = window.cancelAnimationFrame.bind(window), now = new Map<number, number>(); let n = 1e6, first = true;
  window.requestAnimationFrame = f => { const id = ++n, to = performance.now() + (first ? 400 : Math.random() < 0.125 ? 240 : 0); first = false; const go = (t: number) => { if (performance.now() < to) now.set(id, raf(go)); else { now.delete(id); f(t); } }; now.set(id, raf(go)); return id; };
  window.cancelAnimationFrame = id => { no(now.get(id) ?? id); now.delete(id); }; };
const launch = chromium.launch.bind(chromium);
(chromium as any).launch = async (o: any) => { const b: any = await launch(o), make = b.newContext.bind(b); b.newContext = async (o: any) => { const c = await make(o); await c.addInitScript(late); (globalThis as any).lateUsed = true; return c; }; return b; };
export default { ...base, testDir: 'tests' };
