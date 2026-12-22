import { fileURLToPath } from 'node:url';
import { readdirSync } from 'node:fs';
import { verifySite } from '../../verify/dist/index.js';

const base = fileURLToPath(new URL('../', import.meta.url));
verifySite({
  base, pages: readdirSync(`${base}gallery`).filter(f => f.endsWith('.html')).sort().map(f => `/gallery/${f}`),
  themeSwitch: { selector: '.theme-switch', attribute: 'data-theme' },
  // a still picture of a pressed control is drawn at its pressed scale; the same control at rest is measured beside it
  targetsExempt: ['.is-active'],
  // the gallery has no image, diagram or cover tag
  allowEmpty: ['images', 'diagram', 'shots', 'cover'],
});
