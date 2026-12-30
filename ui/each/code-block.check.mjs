// The words by kind: their colours are not in the styles of an element, so the check of the words does not see them. Each name of a colour is asked against the ground of the box
export default async ({ tab, say }) => {
  for (const { kind, ratio } of await tab.do('codeKinds')) if (ratio < 4.5) say('contrast', `${kind} has ${ratio.toFixed(2)}:1, and 4.5:1 is asked`, { state: 'kinds', element: 'text' });
};
