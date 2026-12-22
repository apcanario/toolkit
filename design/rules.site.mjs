import { verifySite } from '../verify/dist/index.js';

verifySite({
  base: process.env.DESIGN_BASE, pages: process.env.DESIGN_PAGES.split(','), widths: [390], height: 844,
  // no image, diagram or cover tag can stand in a direction
  allowEmpty: ['images', 'diagram', 'shots', 'cover', ...(process.env.DESIGN_ALLOW_EMPTY?.split(',') ?? [])],
});
