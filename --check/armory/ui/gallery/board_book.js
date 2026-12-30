// The example data of the glossary, the picture dictionary, the film and the language switch. The terms are public words of karate; the signs of the trail, the film and the walk at low tide are invented. No picture shows a person.
import * as glossary from './instruments/glossary.js';
import * as pictures from './instruments/picture-dictionary.js';
import * as film from './instruments/film.js';
import * as language from './instruments/language.js';

// ---- the glossary: the term, its reading, what it means, one more word to find it by
const TERMS = {
  stand: ['Stances', [['自然体', 'Shizentai', 'Natural posture'], ['結び立ち', 'Musubi dachi', 'Heels together, toes turned out'], ['前屈立ち', 'Zenkutsu dachi', 'Front stance, the weight on the front leg'], ['後屈立ち', 'Kokutsu dachi', 'Back stance, the weight on the rear leg'], ['騎馬立ち', 'Kiba dachi', 'Horse-riding stance'], ['四股立ち', 'Shiko dachi', 'Square stance, feet pointing outward'], ['猫足立ち', 'Neko ashi dachi', 'Cat stance: the front foot only touches'], ['三戦立ち', 'Sanchin dachi', 'Hourglass stance']]],
  punch: ['Punches', [['直突き', 'Choku tsuki', 'Straight punch'], ['順突き', 'Jun tsuki', 'Punch on the side of the front leg'], ['逆突き', 'Gyaku tsuki', 'Reverse punch, from the side of the rear leg'], ['刻み突き', 'Kizami tsuki', 'Short punch with the front hand'], ['裏拳', 'Uraken', 'Back of the fist'], ['肘', 'Hiji', 'Elbow']]],
  kick: ['Kicks', [['前蹴り', 'Mae geri', 'Front kick'], ['横蹴り', 'Yoko geri', 'Side kick'], ['回し蹴り', 'Mawashi geri', 'Round kick'], ['後ろ蹴り', 'Ushiro geri', 'Back kick'], ['三日月蹴り', 'Mikazuki geri', 'Crescent kick'], ['膝蹴り', 'Hiza geri', 'Knee kick'], ['足払い', 'Ashi barai', 'Foot sweep']]],
  block: ['Blocks', [['揚げ受け', 'Age uke', 'Rising block'], ['外受け', 'Soto uke', 'Outer block'], ['内受け', 'Uchi uke', 'Inner block'], ['下段払い', 'Gedan barai', 'Low sweep of the arm'], ['手刀受け', 'Shutō uke', 'Block with the edge of the hand']]],
  call: ['Commands', [['用意', 'Yōi', 'Be ready'], ['始め', 'Hajime', 'Begin'], ['止め', 'Yame', 'Stop'], ['礼', 'Rei', 'Bow'], ['構え', 'Kamae', 'Take your guard'], ['黙想', 'Mokusō', 'Eyes closed, quiet']]],
  count: ['Numbers', [['一', 'Ichi', 'One'], ['二', 'Ni', 'Two'], ['三', 'San', 'Three'], ['四', 'Shi, yon', 'Four'], ['五', 'Go', 'Five'], ['六', 'Roku', 'Six'], ['七', 'Shichi, nana', 'Seven'], ['八', 'Hachi', 'Eight'], ['九', 'Kyū', 'Nine'], ['十', 'Jū', 'Ten']]],
};
export const terms = () => ({ lang: 'en', termLang: 'ja', readingLang: 'ja-Latn', groups: Object.entries(TERMS).map(([id, [name]]) => ({ id, name })), terms: Object.entries(TERMS).flatMap(([group, [, all]]) => all.map(([term, reading, meaning]) => ({ id: reading.toLowerCase().replace(/\W+/g, '-'), term, reading, meaning, group }))) });

// ---- the signs of a trail: marks of paint, stones, water, and a lamp in the dark, which takes two or three pictures. One ink, on a square of 96
const draw = body => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="384" height="384"><g fill="none" stroke="#111" stroke-width="7" stroke-linecap="square">${body}</g></svg>`)}`;
const bar = (x, y, h = 34) => `<path d="M${x} ${y}v${h}"/>`, cross = '<path d="m26 26 44 44m0-44-44 44"/>', wave = y => `<path d="M14 ${y}q8.5-11 17 0t17 0 17 0 17 0"/>`, stone = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#111" stroke="none"/>`;
const lamp = (x, y) => `<path d="M48 84V72" stroke-width="5"/><path d="M12 84h72" stroke-width="5"/><circle cx="${x}" cy="${y}" r="11" fill="#111" stroke="none"/><path d="M${x} ${y - 21}v3M${x} ${y + 18}v3M${x - 21} ${y}h3M${x + 18} ${y}h3" stroke-width="5"/>`;
const drop = '<path d="M48 16c14 19 21 29 21 40a21 21 0 0 1-42 0c0-11 7-21 21-40z"/>';
const SIGNS = {
  way: ['The way', [
    ['on', 'Straight on', 'You are on the trail. Go on.', 'One bar', [bar(48, 24, 48)]], ['left', 'Turn left', 'The trail turns left at the next tree.', 'Two bars, the upper one to the left', [bar(54, 50, 28) + bar(40, 16, 28)]], ['right', 'Turn right', 'The trail turns right at the next tree.', 'Two bars, the upper one to the right', [bar(42, 50, 28) + bar(56, 16, 28)]],
    ['wrong', 'Wrong way', 'Go back to the last mark.', 'A cross', [cross]], ['start', 'Start', 'The trail begins here.', 'Three bars that make a roof', [`${bar(48, 58, 20)}<path d="m22 44 20-24m12 0 20 24"/>`]], ['end', 'End', 'The trail ends here.', 'Three bars that make a cup', [`${bar(48, 18, 20)}<path d="m22 52 20 24m12 0 20-24"/>`]], ['fork', 'Two ways', 'Both ways meet again.', 'A bar that opens into two', ['<path d="M48 80V52L26 22m22 30 22-30"/>']],
  ]],
  stones: ['Stones', [
    ['pile', 'Pile of stones', 'The trail goes past this pile, on open ground.', 'Three stones, the large one below', [stone(48, 74, 30, 11) + stone(48, 51, 20, 10) + stone(48, 31, 12, 8)]], ['beside', 'Turn here', 'Turn to the side of the small stone.', 'A pile, and a small stone beside it', [stone(38, 72, 24, 12) + stone(38, 47, 15, 11) + stone(78, 77, 9, 7)]], ['ring', 'Fire place', 'You may make a fire in the ring, and only there.', 'A ring of stones', [Array.from({ length: 8 }, (_, i) => stone(48 + 28 * Math.cos(i * Math.PI / 4), 48 + 28 * Math.sin(i * Math.PI / 4), 8, 8)).join('')]], ['line', 'Do not cross', 'The ground behind it is weak.', 'Stones in a line', [stone(16, 50, 8, 9) + stone(37, 48, 9, 8) + stone(59, 50, 8, 9) + stone(80, 48, 9, 8)]],
  ]],
  water: ['Water', [
    ['drink', 'Water to drink', 'Clean, all year.', 'A drop', [drop]], ['boil', 'Boil it first', 'Do not drink it as it is.', 'A drop with a line through it', [`${drop}<path d="M20 78 76 22"/>`]], ['ford', 'Cross here', 'Not deeper than a knee.', 'Two waves and a bar', [`${wave(60)}${wave(78)}${bar(48, 14, 26)}`]], ['deep', 'Deep water', 'Take the bridge.', 'Three waves', [wave(30) + wave(50) + wave(70)]], ['tide', 'Tide', 'Under water twice a day.', 'A wave between two lines', [`<path d="M14 20h68M14 78h68"/>${wave(50)}`]],
  ]],
  lamp: ['Lamp at night', [
    ['well', 'All is well', 'Nobody has to come.', 'A lamp goes up', [lamp(48, 58), lamp(48, 26)]], ['come', 'Come here', 'Come to the lamp.', 'A lamp goes from side to side', [lamp(26, 36), lamp(70, 36)]], ['stay', 'Stay there', 'Wait. Somebody comes to you.', 'A lamp goes down', [lamp(48, 26), lamp(48, 58)]], ['help', 'Help', 'Get help and come back.', 'A lamp goes round', [lamp(26, 44), lamp(48, 26), lamp(70, 44)]],
  ]],
};
export const signs = () => ({ lang: 'en', groups: Object.entries(SIGNS).map(([id, [name]]) => ({ id, name })), signs: Object.entries(SIGNS).flatMap(([group, [, all]]) => all.map(([id, name, meaning, looks, drawn]) => ({ id, name, meaning, looks, group, pictures: drawn.map(draw) }))) });

// ---- the film: a paper boat on the water, in the page itself, so that the board asks for nothing. A real one has the address of its player in `src`
const BOAT = '<path d="M0 0h120l-22 34H22z" fill="#f4efe4"/><path d="M60-52 92 0H28z" fill="#fff"/><path d="M60-52V0H28z" fill="#d9d2c2"/>', SEA = '<path d="M-160 150q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0V300H-160z" fill="#1f6f8b"/><path d="M-160 172q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0V300H-160z" fill="#17566e"/>';
const picture = (more = '', css = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="640" height="360" preserveAspectRatio="xMidYMid slice">${css}<path d="M0 0h320v180H0z" fill="#9fd0dc"/><circle cx="252" cy="44" r="18" fill="#f3d27a"/><g class="boat" transform="translate(96 118)">${BOAT}</g><g class="sea">${SEA}</g>${more}</svg>`;
const MOVES = '<style>.boat{animation:sail 9s linear infinite}.sea{animation:roll 3s linear infinite}@keyframes sail{from{transform:translate(-130px,118px) rotate(-3deg)}25%{transform:translate(0,114px) rotate(3deg)}50%{transform:translate(100px,120px) rotate(-3deg)}75%{transform:translate(220px,114px) rotate(3deg)}to{transform:translate(330px,118px) rotate(-3deg)}}@keyframes roll{to{transform:translateX(80px)}}@media(prefers-reduced-motion:reduce){.boat,.sea{animation:none}.boat{transform:translate(96px,118px)}}</style>';
export const boat = () => ({
  name: 'The paper boat', lang: 'en', host: 'films.example', page: 'https://films.example/paper-boat', length: '0:09', ratio: '16 / 9',
  src: `data:text/html,${encodeURIComponent(`<!doctype html><title>The paper boat</title><style>html,body{height:100%;margin:0;overflow:hidden}svg{display:block;width:100%;height:100%}</style>${picture('', MOVES)}`)}`,
  still: `data:image/svg+xml,${encodeURIComponent(picture())}`,
  text: 'One sheet, five folds. It floats for ten minutes, longer when you rub the foot with a candle.',
  steps: ['Fold the sheet in half, from the top down.', 'Fold both upper corners to the middle.', 'Fold the strips at the foot up, one on each side.', 'Open it from below, press it flat to a square.', 'Fold the lower points up, open it again, and pull the two tips apart.'],
});

// ---- the page that changes its language
const WALK = {
  en: { title: 'Out at low tide', lead: 'Four kilometres on the bed of the sea, and back before the water is.', a1: 'When', a2: 'Start two hours before low water. Turn round at low water, also when the end is near.', b1: 'What you wear', b2: 'Old shoes that hold. Mud takes a sandal and keeps it.', c1: 'The three rules', c2: 'Never alone. Never in fog. Never through a channel that is deeper than your knee.', d1: 'What you find', d2: 'Worms that make small heaps of sand, crabs that walk away with a bow, and a silence that rings.', e1: 'When the fog comes', e2: 'Stop. Look at the compass, not at your feet: feet walk in circles.', link: 'The times of the water' },
  pt: { title: 'Passeio na maré baixa', lead: 'Quatro quilómetros no fundo do mar, e de volta antes da água.', a1: 'Quando', a2: 'Comece duas horas antes da baixa-mar. Volte para trás na baixa-mar, mesmo quando o fim está perto.', b1: 'O que levar nos pés', b2: 'Sapatos velhos que segurem. A lama leva uma sandália e não a devolve.', c1: 'As três regras', c2: 'Nunca sozinho. Nunca com nevoeiro. Nunca por um canal mais fundo do que o joelho.', d1: 'O que encontra', d2: 'Minhocas que fazem montinhos de areia, caranguejos que se afastam com uma vénia, e um silêncio que se ouve.', e1: 'Quando vem o nevoeiro', e2: 'Pare. Olhe para a bússola e não para os pés: os pés andam em círculos.', link: 'As horas da maré' },
  de: { title: 'Hinaus bei Ebbe', lead: 'Vier Kilometer auf dem Meeresgrund, und zurück, bevor das Wasser es ist.', a1: 'Wann', a2: 'Zwei Stunden vor Niedrigwasser losgehen. Bei Niedrigwasser umkehren, auch wenn das Ziel nah ist.', b1: 'Was man trägt', b2: 'Alte Schuhe, die halten. Der Schlick nimmt eine Sandale und behält sie.', c1: 'Die drei Regeln', c2: 'Nie allein. Nie bei Nebel. Nie durch einen Priel, der tiefer ist als das Knie.', d1: 'Was man findet', d2: 'Würmer, die kleine Haufen aus Sand machen, Krebse, die sich mit einer Verbeugung entfernen, und eine Stille, die man hört.', e1: 'Wenn der Nebel kommt', e2: 'Stehen bleiben. Auf den Kompass schauen und nicht auf die Füße: Füße gehen im Kreis.', link: 'Die Zeiten des Wassers' },
};
export const walk = () => ({ at: 'en', words: WALK, languages: [{ id: 'en', name: 'English', group: 'Language', said: 'The page is in English.' }, { id: 'pt', name: 'Português', group: 'Língua', said: 'A página está em português.' }, { id: 'de', name: 'Deutsch', group: 'Sprache', said: 'Die Seite ist auf Deutsch.' }] });
/** The text of the page: the words come from the switch. */
export function write(part) {
  const page = part.querySelector('[data-el="page"]'), el = (tag, key) => { const e = document.createElement(tag); e.dataset.t = key; return e; };
  const link = el('a', 'link');
  link.href = '#tide';
  page.replaceChildren(el('h2', 'title'), el('p', 'lead'), ...['a', 'b', 'c', 'd', 'e'].flatMap(k => [el('h3', `${k}1`), el('p', `${k}2`)]), link);
  // the example has no other page
  link.addEventListener('click', e => e.preventDefault());
}
/** What the board does with each of the four, by the name of the part. */
export const KINDS = { glossary, 'picture-dictionary': pictures, film, language };
export function show(part) {
  const name = part.dataset.part;
  if (name === 'glossary') glossary.fill(part, terms());
  else if (name === 'picture-dictionary') pictures.fill(part, signs());
  else if (name === 'film') film.fill(part, boat());
  else { write(part); language.fill(part, walk()); }
}
