// The registry: each rule and when the runner calls it. layout: at every width, and again with every <details>
// open; once: after the widths, per theme and switch path; motion: once per theme, in a context of its own;
// print: once per page.
import type { Check, Rule } from '../config.ts';
import * as overflow from './overflow.ts'; import * as clipped from './clipped.ts'; import * as images from './images.ts';
import * as contrast from './contrast.ts'; import * as diagram from './diagram.ts'; import * as motion from './motion.ts';
import * as measure from './measure.ts'; import * as small from './small.ts'; import * as shots from './shots.ts';
import * as cover from './cover.ts'; import * as words from './words.ts'; import * as collide from './collide.ts';
import * as rhythm from './rhythm.ts'; import * as targets from './targets.ts'; import * as hosts from './hosts.ts';
import * as console_ from './console.ts'; import * as print from './print.ts';

export type When = 'layout' | 'once' | 'motion' | 'print';
const L = 'layout' as When;
export const RULES: Record<Rule, { check: Check; when: When }> = {
  overflow: { check: overflow.check, when: L }, clipped: { check: clipped.check, when: L },
  images: { check: images.check, when: L }, contrast: { check: contrast.check, when: L },
  diagram: { check: diagram.check, when: L }, motion: { check: motion.check, when: 'motion' },
  measure: { check: measure.check, when: L }, small: { check: small.check, when: L }, shots: { check: shots.check, when: L },
  cover: { check: cover.check, when: L }, words: { check: words.check, when: L }, collide: { check: collide.check, when: L },
  rhythm: { check: rhythm.check, when: L }, targets: { check: targets.check, when: L },
  hosts: { check: hosts.check, when: 'once' }, console: { check: console_.check, when: 'once' },
  print: { check: print.check, when: 'print' },
};
