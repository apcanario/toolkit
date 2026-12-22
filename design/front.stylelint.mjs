// The components.css of a look: a colour comes from design/tokens.json, and each var() has a definition. Sizes are free: a drawing is made of them.
import base from './stylelint.config.mjs';

const { 'color-no-hex': hex, 'color-named': named, 'no-unknown-custom-properties': known } = base.rules;
export default {
  reportDescriptionlessDisables: true, reportNeedlessDisables: true, referenceFiles: base.referenceFiles,
  rules: { 'color-no-hex': hex, 'color-named': named, 'no-unknown-custom-properties': known, 'function-disallowed-list': base.rules['function-disallowed-list'] },
};
