// What skip-link.check.mjs asks in the page.
export default ({ cell, settled }) => ({ reach: async () => { cell.querySelector('[data-part="skip-link"]').focus(); await settled(); } });
