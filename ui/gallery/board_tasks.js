// The example data of the task cards, the role rows, the full filter and the ladder: a house where people cook, mend, plant and learn. Nobody lives there. A recipe, a machine, a bed of leeks and a lesson are the same card.
import * as cards from './instruments/task-cards.js';

export const SCALE = [{ name: 'Light', about: 'You can talk and sing.' }, { name: 'Easy', about: 'You can talk.' }, { name: 'Steady', about: 'You talk in short sentences.' }, { name: 'Hard', about: 'One word at a time.' }, { name: 'All out', about: 'No word, and only for some seconds.' }];
const GROUPS = [{ id: 'cook', name: 'Recipe', role: 1 }, { id: 'mend', name: 'Machine', role: 2 }, { id: 'grow', name: 'Garden', role: 3 }, { id: 'learn', name: 'Lesson', role: 4 }, { id: 'move', name: 'Training', role: 5 }];
const LEVELS = ['Beginner', 'Practised', 'Expert'];
// id, name, group, level, minutes, people, place, tags, what it is for, warnings, steps (text | who | minutes), roles (name, step, what), a link
const LIST = [
  ['soup', 'Tomato soup for four', 'cook', 1, 35, 2, 'in', ['Pot'], 'Red, thick and ready before the bread is out.', [], ['Cut the onion and the garlic', 'Cook them slowly in oil|Cook|10', 'Add the tomatoes and wait|Cook|20', 'Blend, salt, serve'], [['Cook', 2, 'Stirs, tastes, decides.'], ['Helper', 1, 'Cuts, and lays the table.']], 'The bread for it'],
  ['belt', 'New belt for the pillar drill', 'mend', 2, 25, 2, 'in', ['Spanner'], 'When the drill slips under load.', ['The motor can start. Pull the plug first.'], ['Pull the plug|Fitter', 'Open the cover', 'Loosen the motor, take the belt off|Fitter|5', 'Put the new belt on, pull the motor back|Both|5', 'Close the cover, try it with no load'], [['Fitter', 3, 'Works at the belt.'], ['Second', 4, 'Holds the motor, which is heavy.']], 'Which belt fits'],
  ['leeks', 'Plant out the leeks', 'grow', 1, 60, 1, 'out', ['Spade'], 'As thick as a pencil: then they can go out.', [], ['Make holes, a hand deep', 'One leek in each hole', 'Fill the holes with water, not with earth'], [], ''],
  ['weather', 'First lesson: the weather', 'learn', 1, 45, 3, 'in', ['Board'], 'Ten words, and each of them is used.', [], ['Ask what they saw on the way||5', 'Write ten words on the board||10', 'In pairs: what does tomorrow bring|Pairs|20', 'Two pairs show theirs'], [['Teacher', 3, 'Walks round, corrects one thing for each pair.'], ['Pairs', 3, 'Talk. All the time.']], 'The ten words'],
  ['hills', 'Six short hills', 'move', 3, 40, 2, 'out', ['Watch'], 'For strong legs, and for the last hill of a race.', ['Not with a pain in the calf. Walk home then.'], ['Run easily to the hill||12', 'Up in 45 seconds, walk down|Runner', 'Do that six times', 'Run easily home||12'], [['Runner', 5, 'Goes up as if it were the only one.'], ['Partner', 2, 'Has the watch and calls the last ten seconds.']], ''],
  ['bread', 'Dark bread', 'cook', 3, 180, 1, 'in', ['Oven'], 'Two hours of it are waiting.', ['The pot is at 250 degrees. Use both gloves.'], ['Mix and leave it alone||60', 'Fold it four times', 'Leave it alone again||60', 'Bake in the closed pot||40'], [], ''],
  ['chain', 'Clean a bicycle chain', 'mend', 1, 20, 1, 'out', ['Brush'], '', [], ['Turn the bicycle over', 'Brush the chain with soap', 'Dry it. One drop of oil for each link'], [], 'How worn is it'],
  ['pear', 'Cut back the pear tree', 'grow', 3, 120, 2, 'out', ['Saw', 'Ladder'], 'In February, on a dry day.', ['Never on the ladder with nobody at its foot.'], ['Take out what is dead', 'Take out what crosses', 'Step back, look, stop early'], [['In the tree', 4, 'Cuts, and comes down to look.'], ['At the ladder', 2, 'Holds it and says where.']], ''],
  ['fractions', 'Fractions with a cake', 'learn', 2, 50, 3, 'in', ['Knife'], 'A third and a quarter: who has more.', [], ['Cut one cake in three, one in four', 'Lay a piece of each on top', 'Write down what they see', 'Eat the proof'], [['Teacher', 2, 'Cuts, asks, does not answer.'], ['Class', 2, 'Guesses first.']], ''],
  ['row', 'Two on the rower', 'move', 2, 30, 2, 'in', ['Rower'], 'One rows, one rests, and both count.', [], ['Row 500 metres|First', 'Change with no break|Both', 'Four times each'], [['On the rower', 4, 'Long strokes.'], ['Beside it', 1, 'Breathes, and calls the metres.']], ''],
  ['stock', 'Stock from bones', 'cook', 1, 240, 1, 'in', ['Pot'], 'It cooks alone. Be at home.', [], ['Bones in cold water', 'Heat it slowly, take off the foam', 'Four hours, never a real boil', 'Pour it through a cloth'], [], ''],
  ['bearing', 'Change a pump bearing', 'mend', 3, 90, 2, 'in', ['Press', 'Spanner'], 'When the pump sings.', ['Water and current are close. Close the valve, then the switch.', 'The press has 5 tonnes. One pair of hands at a time.'], ['Close the valve and the switch|Both', 'Take the pump out|Both|20', 'Press the old bearing out|Fitter|15', 'Press the new one in, cold and straight|Fitter|15'], [['Fitter', 4, 'Has the press, alone.'], ['Second', 3, 'Carries, and reads the pressure aloud.']], 'Drawing of the pump'],
  ['compost', 'Turn the compost', 'grow', 2, 45, 1, 'out', ['Fork'], '', [], ['Fork it from the first box to the second', 'Water what is dry', 'Cover it'], [], ''],
  ['letter', 'Write a letter to the town', 'learn', 2, 60, 1, 'in', ['Paper'], 'It asks for one thing.', [], ['Say what you want in one line', 'Then why', 'Read it aloud, cut a third'], [], ''],
  ['balance', 'Ten minutes on one leg', 'move', 1, 10, 1, 'in', [], '', [], ['Brush your teeth on the left leg', 'Then on the right one', 'Then with eyes closed'], [], ''],
  ['pickle', 'Pickled beans', 'cook', 2, 50, 2, 'in', ['Jars'], 'Twelve jars for the winter.', ['A jar that hisses when it is opened goes in the bin.'], ['Boil the jars|Helper|10', 'Cook the beans for four minutes|Cook|4', 'Fill, close, turn over|Both'], [['Cook', 3, 'Has the hot pot.'], ['Helper', 2, 'Has the jars and the lids.']], ''],
];
const tasks = LIST.map(([id, name, group, level, minutes, , , tags, text, warnings, steps, roles, link]) => ({
  id, name, group, level, tags, text, warnings, length: minutes < 120 ? `${minutes} min` : `${minutes / 60} hours`, steps: steps.map(s => { const [t, who, m] = s.split('|'); return { text: t, who, length: m && `${m} min` }; }), roles: roles.map(([role, at, does]) => ({ name: role, at, does })), links: link ? [{ name: link, href: '#' }] : [],
}));
/** Five cards of five kinds; the second one is open. It has no roles here: the tile beside it shows them, and a change of look pays for each node in view. */
export const week = () => ({ tasks: tasks.slice(0, 5).map(t => t.id === 'belt' ? { ...t, roles: [] } : t), groups: GROUPS, levels: LEVELS, scale: SCALE, open: ['belt'] });
/** All of them, for the list under the filter. */
export const house = () => ({ tasks, groups: GROUPS, levels: LEVELS, scale: SCALE });
/** The groups of the filter and what it looks at. */
export const finder = () => ({
  groups: [
    { id: 'kind', name: 'Kind', choices: GROUPS.map(({ id, name }) => ({ id, name })) }, { id: 'level', name: 'Level', choices: LEVELS.map((name, i) => ({ id: String(i + 1), name })) },
    { id: 'time', name: 'Time', one: true, choices: [{ id: '30', name: 'Up to 30 min' }, { id: '60', name: 'Up to 1 h' }, { id: '999', name: 'Longer' }] }, { id: 'people', name: 'People', choices: [{ id: '1', name: 'Alone' }, { id: '2', name: 'Two' }, { id: '3', name: 'A group' }] },
    { id: 'place', name: 'Place', one: true, choices: [{ id: 'in', name: 'Inside' }, { id: 'out', name: 'Outside' }] }, { id: 'q', name: 'Search', search: true } ],
  items: LIST.map(([id, name, kind, level, minutes, people, place, tags, text]) => ({ id, text: [name, text, ...tags].join(' '), in: { kind, level, time: minutes <= 30 ? ['30', '60'] : minutes <= 60 ? '60' : '999', people, place } })),
  words: { left: { one: '{n} of {all} tasks', other: '{n} of {all} tasks' }, see: { zero: 'Nothing to show', one: 'Show 1 task', other: 'Show {n} tasks' } },
});
/** The list that the filter stands over: the task cards, in the place that the app has for it. */
export function listUnder(part) {
  const list = document.createElement('div'), box = document.createElement('ul');
  list.dataset.part = list.dataset.el = 'task-cards'; list.dataset.scroll = ''; box.dataset.el = 'cards';
  list.setAttribute('aria-label', 'Tasks');
  list.append(box);
  part.querySelector('[data-el="results"]').replaceChildren(list);
  cards.fill(list, house());
  part.addEventListener('partchange', e => { if (e.detail.phase === 'change') cards.show(list, e.detail.ids); });
}
/** Four people carry a piano. */
export const piano = () => ({ scale: SCALE, roles: [{ name: 'Lead', does: 'Walks in front and calls each step of the stairs.', at: 2 }, { name: 'Top end', does: 'Holds the strap short, goes up backwards.', at: 4 }, { name: 'Bottom end', does: 'Has most of the weight. Never lets go first.', at: 5 }, { name: 'Doors', does: 'Keeps the way free.', at: 1 }] });
/** A course in pottery: one stands at the third of seven stages. */
export const pottery = () => ({ at: 'coil', stages: [
  { id: 'clay', name: 'Clay', about: 'Know the material', role: 3, asks: ['Wedge one kilo with no air in it'] }, { id: 'pinch', name: 'Pinch pot', about: 'One ball, two thumbs', role: 6, asks: ['Three bowls with an even wall'] }, { id: 'coil', name: 'Coil', about: 'Build upwards', role: 3, asks: ['A vase of 25 cm', 'A lid that fits'] },
  { id: 'wheel', name: 'Wheel', about: 'Centre and pull', role: 1, text: 'For some weeks nothing stands. That is the way it goes.', asks: [{ text: 'Centre the clay in a minute', done: true }, 'A cylinder of 15 cm', 'Six equal cups'] }, { id: 'glaze', name: 'Glaze', about: 'Colour and chemistry', role: 5, asks: ['Mix two glazes from powder', 'Know which one runs'] }, { id: 'kiln', name: 'Kiln', about: 'Load it and fire it', role: 2, asks: ['Fire one full load alone'] }, { id: 'show', name: 'Own work', about: 'Ten pieces, one idea', role: 4, asks: ['An evening for friends'] } ] });
