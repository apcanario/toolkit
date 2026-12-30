// Skip link: the first link of a page. The first Tab shows it, and it brings the focus past the navigation to the content. What it does stands in skip.js, for the link in a top-bar does the same.
// Read on 2026-12-29: G1 of WCAG 2.2, https://www.w3.org/WAI/WCAG22/Techniques/general/G1 . The rule: parts/skip-link.json.
import { define, partOf } from './core.js';
import { skip } from './skip.js';

const PART = 'skip-link';

define(PART, { on: { click(e) { skip(e, partOf(e, PART)); } } });
