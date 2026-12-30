// The dial behind a sheet: two scales that turn (CSS turns them), and one needle that does not.
/** `n` marks round the middle, `wide` thick, each from the radius `from` to `to(i)`. */
const scale = (n, wide, from, to) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const x = Math.cos(i * 2 * Math.PI / n), y = Math.sin(i * 2 * Math.PI / n), at = r => `${(x * r).toFixed(2)} ${(y * r).toFixed(2)}`;
    d += `M${at(from)}L${at(to(i))}`;
  }
  return `<g><path stroke-width="${wide}" d="${d}"/></g>`;
};

export default {
  sheet(place) {
    place.innerHTML = `<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor">${scale(180, .4, 99, i => i % 15 ? i % 5 ? 95 : 90 : 82)}${scale(72, 1, 74, () => 56)}<path class="needle" stroke-width="1.2" d="M0 0L-70 -70"/></svg>`;
  },
};
