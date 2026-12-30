// How large it is under a finger: at rest nobody sees it, so it is asked while it has the focus
export default async ({ tab, say, snap, fresh }) => {
  await tab.do('reach');
  for (const f of await tab.do('hits')) say('hit size', f.reason, { state: 'seen', element: f.name, box: f.box });
  await snap();
  await fresh();
};
