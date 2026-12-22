// A direction's layout.css: the rules of a product, and no unit but shares of the space (fr, %, the screen).
import base from './stylelint.config.mjs';

export default { ...base, rules: { ...base.rules, 'unit-allowed-list': [['fr', '%', 'vw', 'svh', 'dvh', 'deg']],
  // only a d- class is the direction's own; and layout adds no words and repaints nothing
  'selector-disallowed-list': ['/(?:^|,)\\s*(?!\\s|\\.d-)/', '/\\.k-/'], 'property-disallowed-list': ['content', 'opacity', 'filter', 'backdrop-filter', 'mix-blend-mode', 'zoom', 'text-transform', '/^--/'],
  'function-disallowed-list': [...base.rules['function-disallowed-list'], 'url'] } };
