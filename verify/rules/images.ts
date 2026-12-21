// images: every <img> loads (the runner makes lazy ones eager and decodes them) and no image request fails.
import type { Check } from '../config.ts';
import { inPage } from './common.ts';

export const check: Check = async (page, o) => {
  const r = await inPage(page, String.raw`
return { findings: [...document.images].filter(i => !i.complete || !i.naturalWidth)
  .map(i => i.getAttribute('src') + ' did not load'), examined: document.images.length };`);
  return { findings: [...o.events.failedImages, ...r.findings], examined: r.examined };
};
