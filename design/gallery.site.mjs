import { verifySite } from '../verify/dist/index.js';

verifySite({
  base: process.env.DESIGN_BASE, pages: process.env.DESIGN_PAGES.split(','),
  themeSwitch: { selector: '.theme-switch', attribute: 'data-theme' },
  // the same choices as ui/tests/gallery.site.ts
  targetsExempt: ['.is-active'], allowEmpty: ['images', 'diagram', 'shots', 'cover', ...(process.env.DESIGN_ALLOW_EMPTY?.split(',') ?? [])],
});
