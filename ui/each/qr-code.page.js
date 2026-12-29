// What qr-code.check.mjs asks in the page.
export default ({ cell, put, sync, settled }) => ({
  codeInks: () => { const s = getComputedStyle(cell.querySelector('[data-el="code"]')), light = colour => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = colour; c.fillRect(0, 0, 1, 1); const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map(n => n / 255 <= .04045 ? n / 255 / 12.92 : ((n / 255 + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }; return { dark: light(s.fill), light: light(s.backgroundColor) }; },
  codeIs: async state => { const el = cell.querySelector('[data-part="qr-code"]'); if (state === 'too long') put(el, 'data-text', 'x'.repeat(900)); else put(el, 'data-is', state); sync(el); await settled(); return el.querySelector(`[data-el="${state === 'too long' ? 'long' : state}"]`).textContent.trim(); },
});
