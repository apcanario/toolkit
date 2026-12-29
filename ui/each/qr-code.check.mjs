// The squares: a camera wants dark ones on a light ground, in both modes. And what stands in their place
const CAMERA = 7; // : 1, the squares of a QR code against their ground

export default async ({ tab, first, area, wide, tall, SCREEN, BESIDE_TILES, ROUND, say, snap, contrast, said, fresh }) => {
  const { dark, light } = await tab.do('codeInks'), r = (light + .05) / (dark + .05);
  if (r < CAMERA - ROUND) say('contrast', `the dark squares have ${said(r)}:1 against their ground, not ${CAMERA}:1, or they are the light ones`, { state: 'rest', element: 'code' });
  for (const state of ['waits', 'old', 'read', 'too long']) {
    const line = await tab.do('codeIs', state), now = await tab.do('words');
    if (!now.some(w => line.startsWith(w.text) && w.rect.w > 2 && w.rect.h > 2)) say('state', 'nothing says it', { state });
    for (const { name: element, box } of await tab.do('hiddenShown')) say('state', 'it is hidden, and it has a box: the look shows it', { state, element, box });
    await contrast(now, area, state);
    for (const f of await tab.do('hits')) say('hit size', f.reason, { state, element: f.name, box: f.box });
    if (first) for (const [screen, w] of BESIDE_TILES) { await tab.page.setViewportSize({ width: screen, height: 600 }); await tab.do('size', w, tall); for (const f of await tab.do('fits')) say('fit', f.reason, { state: `${state}, at ${screen} px`, element: f.name, box: f.box }); }
    await tab.page.setViewportSize(SCREEN); await tab.do('size', wide, tall); await snap();
    await fresh();
  }
};
