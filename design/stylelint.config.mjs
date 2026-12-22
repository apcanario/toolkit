// Only a token passes for colour, type, space, radius and shadow.
//   npx stylelint --config node_modules/toolkit/design/stylelint.config.mjs "src/**/*.css"
// The plugin takes a function for a token, so `calc(var(--a) + 13px)`, `linear-gradient(red, blue)` and `--mine: 13px` pass it.
// The core rules above it close these three holes. A disable comment needs a reason: /* stylelint-disable-next-line <rule> -- why */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LOOK = ['font', 'font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'word-spacing', '/^margin/', '/^padding/',
  '/^scroll-(?:margin|padding)/', '/^(?:row-|column-)?gap$/', '/radius$/', '/shadow$/', '/^border/', '/^outline/', '/^column-rule/', '/color$/', 'fill', 'stroke', 'background', '/^text-decoration/'];
const WORDS = ['/', '0', 'none', 'inherit', 'initial', 'unset', 'auto', 'normal', 'transparent', 'currentColor', 'currentcolor', 'solid', 'dashed', 'dotted',
  'inset', 'collapse', 'separate', 'underline', 'from-font'];

const kit = file => fileURLToPath(new URL(`../ui/${file}`, import.meta.url));

export default {
  plugins: [fileURLToPath(import.meta.resolve('stylelint-declaration-strict-value'))],
  reportDescriptionlessDisables: true,
  reportNeedlessDisables: true,
  // a name that none of these files defines is no token; a name that a script sets needs a fallback: var(--safe-area-inset-top, 0)
  referenceFiles: [{ files: [...(process.env.DESIGN_REFERENCE ? JSON.parse(process.env.DESIGN_REFERENCE) : ['design/tokens.css', 'design/layout.css', 'src/**/*.css'].map(f => resolve(f))),
    kit('kit.css'), kit('tokens/base.css')] }],
  rules: {
    'no-unknown-custom-properties': true,
    'at-rule-disallowed-list': ['import'],
    'color-no-hex': true,
    'color-named': ['never', { ignoreProperties: ['/^(?:grid|animation|transition|view-transition|container|will-change|content|counter|font-family)/'] }],
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color'],
    'declaration-property-unit-disallowed-list': {
      '/^(?:font|line-height|letter-spacing|word-spacing|margin|padding|scroll-|(?:row-|column-)?gap|border|outline|column-rule|.*radius$|.*shadow$|--)/':
        ['px', 'rem', 'em', 'ex', 'ch', 'lh', 'pt', 'pc', 'cm', 'mm', 'in', 'vw', 'vh', 'vmin', 'vmax', 'dvh', 'svh', 'lvh', 'cqw', 'cqi'],
    },
    'scale-unlimited/declaration-strict-value': [LOOK, { ignoreValues: WORDS, disableFix: true }],
  },
};
