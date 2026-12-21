// A site's spec: one call. SITE_PAGES picks the fixture pages.
import { fileURLToPath } from 'node:url';
import { verifySite } from '../../dist/index.js';

verifySite({ base: fileURLToPath(new URL('../../fixtures/', import.meta.url)), pages: process.env.SITE_PAGES!.split(','),
  widths: [320], themeSwitch: { selector: '.theme-switch', attribute: 'data-theme' } });
