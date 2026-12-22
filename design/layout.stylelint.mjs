// A direction's layout.css: the rules of a product, and no unit but shares of the space (fr, %, the screen).
import base from './stylelint.config.mjs';

export default { ...base, rules: { ...base.rules, 'unit-allowed-list': [['fr', '%', 'vw', 'svh', 'dvh', 'deg']], 'selector-disallowed-list': ['/\\.k-/', '/^:root/'] } };
