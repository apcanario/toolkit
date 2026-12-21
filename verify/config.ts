// The site config of the rule pack, and the options every rule receives.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import type { Page } from '@playwright/test';

export type Theme = 'light' | 'dark';
export type Via = 'scheme' | 'switch';

export const RULE_NAMES = ['overflow', 'clipped', 'images', 'contrast', 'diagram', 'motion', 'measure', 'small', 'shots',
  'cover', 'words', 'collide', 'rhythm', 'targets', 'hosts', 'console', 'print'] as const;
export type Rule = typeof RULE_NAMES[number];

export interface Thresholds {
  measure: number;        // characters on a line of reading text, at most
  small: number;          // px: the smallest text on screen
  rhythm: number;         // px between two text blocks, or on either side of a rule between them
  targets: number;        // px: the least width and height of a tap target
  shotPortrait: number;   // px: the least a portrait image is drawn at
  shotLandscape: number;  // px: the least a landscape image is drawn at
  chainMax: number;       // viewBox units: the tallest a chain drawing may be (Infinity: no limit)
  stillMs: number;        // ms between the two screenshots of the motion rule
  printPages: number;     // A4 pages a page may print to, at most
}

export interface SiteConfig {
  base: string;                    // the built folder to serve
  pages?: string[];                // URL paths ('/', '/about/'); default: every .html file under base
  widths?: number[];
  themes?: Theme[];
  height?: number;
  // the page's own switch: pressed until <html {attribute}> is the theme, so the switch path is measured too
  themeSwitch?: { selector: string; attribute: string } | null;
  thresholds?: Partial<Thresholds>;
  // exemptions: the comment lines `@scroll <sel>`, `@clamp <sel>`, `@min <px>px <sel>`, `@rhythm <sel>`,
  // `@target <sel>` of this CSS file (relative to base) are added to the lists given here
  exemptionsFrom?: string;
  scroll?: string[]; clamp?: string[]; min?: [number, string][]; rhythm?: string[]; targetsExempt?: string[];
  diagram?: { figure: string; frame: string; chain: string; labelled: string };
  knockout?: string | null;        // SVG labels that must sit on an opaque rect drawn just before them
  coverTag?: string;               // a tag that must not lie over an image
  rules?: Rule[];                  // default: all
  allowEmpty?: Rule[];             // rules that may examine nothing in the whole run
}

export interface Events { console: string[]; blocked: string[]; failedImages: string[] }

export interface Opts extends Required<Omit<SiteConfig, 'thresholds' | 'pages' | 'exemptionsFrom'>> {
  t: Thresholds; pages: string[]; theme: Theme; events: Events;
}

export interface RuleResult { findings: string[]; examined: number; notes?: string[] }
export type Check = (page: Page, opts: Opts) => Promise<RuleResult>;

export const DEFAULTS: Thresholds = { measure: 80, small: 11, rhythm: 6, targets: 44, shotPortrait: 200,
  shotLandscape: 960, chainMax: Infinity, stillMs: 600, printPages: 20 };

const marker = (css: string, name: string) =>
  [...css.matchAll(new RegExp(`@${name}\\s+([^*\\n]+?)\\s*(?:\\*/|$)`, 'gm'))].map(m => m[1].trim());

export function pagesOf(base: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => readdirSync(d).sort().forEach(f => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html')) out.push('/' + relative(base, p).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1'));
  });
  walk(base);
  return out;
}

export function resolveConfig(c: SiteConfig): Omit<Opts, 'theme' | 'events'> {
  const base = resolve(c.base);
  const file = join(base, c.exemptionsFrom ?? 'theme.css');
  const css = existsSync(file) ? readFileSync(file, 'utf8') : '';
  const min = marker(css, 'min').map(s => s.match(/^([\d.]+)px\s+(.+)$/)).filter(m => m)
    .map(m => [parseFloat(m![1]), m![2]] as [number, string]);
  return {
    base, pages: c.pages ?? pagesOf(base), widths: c.widths ?? [320, 412, 820, 1024, 1440],
    themes: c.themes ?? ['light', 'dark'], height: c.height ?? 800, themeSwitch: c.themeSwitch ?? null,
    t: { ...DEFAULTS, ...c.thresholds },
    scroll: ['figure.diagram .frame', ...(c.scroll ?? []), ...marker(css, 'scroll')],
    clamp: [...(c.clamp ?? []), ...marker(css, 'clamp')], min: [...(c.min ?? []), ...min],
    rhythm: [...(c.rhythm ?? []), ...marker(css, 'rhythm')],
    targetsExempt: [...(c.targetsExempt ?? []), ...marker(css, 'target')],
    diagram: c.diagram ?? { figure: 'figure.diagram', frame: '.frame', chain: 'svg.viz-chain', labelled: 'svg.viz-chain, svg.viz-timeline' },
    knockout: c.knockout ?? null, coverTag: c.coverTag ?? '.mock-tag',
    rules: c.rules ?? [...RULE_NAMES], allowEmpty: c.allowEmpty ?? [],
  };
}
