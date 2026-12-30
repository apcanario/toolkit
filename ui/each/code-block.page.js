// What code-block.check.mjs asks in the page.
// The marks are taken away here: the check finds the ink of the words by taking the words away, and a mark stays in its own colour. The colours of the marks are asked by codeKinds, from their names.
export default ({ cell }) => (cell.querySelector('[data-part="code-block"]').setAttribute('data-controlled', ''), CSS.highlights.clear(), {
  codeKinds: async () => {
    const part = cell.querySelector('[data-part="code-block"]'), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgb = (...layers) => { pen.clearRect(0, 0, 1, 1); for (const c of ['#fff', ...layers]) { pen.fillStyle = c; pen.fillRect(0, 0, 1, 1); } return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    const under = light(rgb(getComputedStyle(part).backgroundColor));
    return ['ink', 'comment', 'string', 'number', 'keyword', 'name'].map(kind => {
      const probe = part.appendChild(document.createElement('i'));
      probe.style.color = `var(--a-source-${kind})`;
      const [a, b] = [light(rgb(getComputedStyle(probe).color)), under].sort((x, y) => y - x);
      probe.remove();
      return { kind, ratio: (a + .05) / (b + .05) };
    });
  },
});
