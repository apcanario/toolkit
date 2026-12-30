// What one-time-code.check.mjs asks in the page.
export default ({ cell, sync, settled }) => ({
  codeOf: async value => { const input = cell.querySelector('[data-el="input"]'); input.value = value; sync(cell); if (value.length < 6) input.dispatchEvent(new Event('change', { bubbles: true })); await settled(); },
});
