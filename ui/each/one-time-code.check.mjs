// The digits: at rest the cells are empty, so their contrast and their room are asked with a code in them, right and wrong
export default async ({ tab, area, say, snap, contrast, fresh }) => {
  for (const state of ['filled', 'not valid']) {
    await tab.do('codeOf', state === 'filled' ? '482913' : '48');
    const now = await tab.do('words'), digits = now.filter(w => /^\d$/.test(w.text));
    if (digits.length !== (state === 'filled' ? 6 : 2)) say('state', 'a digit is not seen in its cell', { state, element: 'cell' });
    await contrast(now, area, state);
    for (const f of await tab.do('fits')) say('fit', f.reason, { state, element: f.name, box: f.box });
    await snap();
    await fresh();
  }
};
