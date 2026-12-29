// The board after its window got another width, as a person has it who goes along the whole page: each tile is laid out, and each part has heard of the width.
import type { Page } from '@playwright/test';
import { EACH } from './each';

/** Parts that wait with their drawing until a person comes near (an IntersectionObserver). A new one says "is": ["late"] in its file (ui/each/). Without it the tests that call this are red: its words leave its tile. */
const WAIT = ['chart', ...Object.keys(EACH).filter(n => EACH[n].is?.includes('late'))].map(n => `[data-part="${n}"]`).join(', ');
export const otherWidth = (page: Page) => page.evaluate(async wait => {
  const root = document.getElementById('grid')!.shadowRoot!, drawn = async () => { for (let i = 0; i < 2; i++) await new Promise(done => requestAnimationFrame(() => setTimeout(done))); };
  // a tile far from the screen is not laid out (content-visibility), so what is in it hears of no width
  for (const e of root.querySelectorAll<HTMLElement>('[data-item]')) e.style.contentVisibility = 'visible';
  await drawn(); // a bar that folds what has no room hears of the width with the next frame
  for (const e of root.querySelectorAll(wait)) { e.scrollIntoView({ block: 'center', behavior: 'instant' }); await drawn(); }
  scrollTo({ top: 0, behavior: 'instant' });
}, WAIT);
