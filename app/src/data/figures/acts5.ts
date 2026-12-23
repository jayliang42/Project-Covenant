// Three drawings for the unit on the exile in which the reader does something: speak to the dry bones with
// Ezekiel, read the writing on the wall word by word, and turn round one thing after another with Esther.
// God is never drawn. People have no faces.
import type { Fact, Figure, Label, Sheet, Text } from './types.ts';
import { arrow, at, dot, ink, step, thread, wash, type P } from './pen.ts';
import { again, calling, edges, flip, n1, oval, person, solid, spread, store } from './acts-kit.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
/** The same line, but as a flat colour. */
const tint = (cls: 'paper' | 'shade' | 'ochre' | 'water', pts: P[], w: number, taper = 0) => ink(pts, { w, taper }).replace('class="ink"', `class="wash ${cls}"`);

// ==================== the valley of dry bones ====================
/** One bone from a to b: pale, with an ink edge and two round ends. */
const bone = (a: P, b: P, w = 3.4) => ink([a, b], { w: w + 2.4, taper: 0 }) + dot(a[0], a[1], w * 0.95 + 1.1) + dot(b[0], b[1], w * 0.95 + 1.1) + tint('paper', [a, b], w) + dot(a[0], a[1], w * 0.95, 'wash paper') + dot(b[0], b[1], w * 0.95, 'wash paper');
/** The parts of someone lying on the back, the head to the left. Each is drawn round (0, 0) and has its own place. */
const PARTS: { id: string; art: () => string; x: number; y: number; turn?: number }[] = [
  { id: 'head', x: -44, y: 0, art: () => solid(oval(0, 0, 8.6, 7.4, 0, 340, 14)) + solid(oval(0.2, 0, 7.2, 6, 0, 340, 14), 'wash paper') + ink([[4.6, -3.6], [2.6, 0], [4.6, 3.6]], 1) },
  { id: 'chest', x: -18, y: 0, art: () => ink([[-14, 0], [0, 0.6], [15, 0]], { w: 3, taper: 0.1 }) + [-11, -6, -1, 4, 9].map((x, i) => ink(oval(x, 0, 2.6, [8, 10, 10.6, 9.6, 7][i], 100, 440, 12), 1.7)).join('') },
  { id: 'hip', x: 5, y: 0, art: () => solid(oval(0, 0, 5.6, 9, 0, 340, 12)) + solid(oval(0.4, 0, 3.8, 7, 0, 340, 12), 'wash paper') + dot(0.4, -2.6, 1.3) + dot(0.4, 2.8, 1.3) },
  ...[-1, 1].flatMap((s) => [
    { id: 'arm', x: -25, y: 13.4 * s, turn: 4 * s, art: () => bone([-8, 0], [8, 0], 2.8) }, { id: 'arm', x: -7, y: 14.4 * s, turn: -2 * s, art: () => '' },
    { id: 'leg', x: 20, y: 6.4 * s, turn: 3 * s, art: () => bone([-10, 0], [10, 0], 3.2) }, { id: 'leg', x: 43, y: 7.6 * s, art: () => '' },
  ]),
];
/** The same person with flesh and skin, still without breath: pale, with an ink edge. */
const lying = () => {
  const limbs: [P[], number][] = [[[[-34, -9], [-16, -14.4], [2, -14.4]], 5.4], [[[-34, 9], [-16, 14.4], [2, 14.4]], 5.4], [[[6, -5.4], [28, -7], [53, -7.6]], 7.4], [[[6, 5.4], [28, 7], [53, 7.6]], 7.4], [[[-38, 0], [-30, 0]], 6]];
  const trunk: P[] = [[-34, -10], [-14, -9.4], [8, -9.4], [11, 0], [8, 9.4], [-14, 9.4], [-34, 10], [-37, 0]];
  const big = trunk.map(([x, y]): P => [x + (x > 0 ? 1.4 : -1.4), y * 1.13]);
  return limbs.map(([p, w]) => ink(p, { w: w + 2.8, taper: 0 })).join('') + solid(big) + solid(oval(-45, 0, 8.8, 7.6, 0, 340, 14))
    + limbs.map(([p, w]) => tint('paper', p, w)).join('') + solid(trunk, 'wash paper') + solid(oval(-44.8, 0, 7.4, 6.2, 0, 340, 14), 'wash paper');
};

export function bones(): Sheet {
  const [W, H] = [320, 236];
  const hills: P[] = [[-4, 66], [30, 44], [66, 58], [104, 36], [150, 56], [196, 42], [236, 56], [278, 38], [324, 60]];
  const valley = wash('ochre', [...hills, [324, 92], [-4, 92]], false, [0, 0]) + ink(hills, 1.7) + ink([[-4, 84], [80, 80], [190, 83], [324, 79]], 1.2)
    + [[40, 62], [112, 56], [202, 60], [286, 58]].map(([x, y]) => ink([[x, y], [x + 8, y + 5], [x + 9, y + 13]], 0.9)).join('');
  // Where each one lies: x, y, size.
  const places: [number, number, number][] = [[92, 112, 0.68], [226, 110, 0.68], [66, 154, 0.86], [226, 152, 0.86], [146, 202, 1.08]];
  const loose = spread(PARTS.length * places.length * 3, 0, 0, 1, 1);
  const apart = places.map(([x, y, s], k) => at(x, y, PARTS.map((p, i) => {
    const [a, b] = loose[k * PARTS.length + i];
    // Inside the frame, and not on Ezekiel, who stands in the middle.
    let [px, py] = [Math.min(302, Math.max(18, x + (a - 0.5) * 176 * s)), Math.min(220, y + (b - 0.5) * 62 * s)];
    if (Math.abs(px - 158) < 26 && py > 116 && py < 172) px += px < 158 ? -26 : 26;
    const [dx, dy] = [(px - x) / s, (py - y) / s];
    const r = Math.round((loose[(k + 5) * PARTS.length + i][0] - 0.5) * 300);
    return `<g class="a5-b" style="--x:${p.x}px;--y:${n1(p.y)}px;--r:${p.turn || 0}deg;transform:translate(${n1(dx)}px,${n1(dy)}px) rotate(${r}deg)"><use href="#a5-${p.id}"/></g>`;
  }).join(''), s)).join('');
  const joined = places.map(([x, y, s]) => at(x, y, PARTS.map((p) => `<g transform="translate(${p.x} ${n1(p.y)}) rotate(${p.turn || 0})"><use href="#a5-${p.id}"/></g>`).join(''), s)).join('');
  const far = spread(46, 8, 87, 304, 10).map(([x, y], i) => ink([[x, y], [x + 3 + (i % 3), y + ((i % 5) - 2) * 0.8]], { w: 1.6, taper: 0.1 })).join('');
  const crowd = [[90, 0.62, 15.6], [104, 0.82, 19.4], [124, 1.08, 24.6], [150, 1.4, 31], [184, 1.86, 40], [230, 2.4, 53]].map(([y, s, gap], r) => {
    const n = Math.ceil(W / gap) + 1;
    return Array.from({ length: n }, (_, i) => { const x = 160 + (i - (n - 1) / 2) * gap + (r % 2 ? gap / 4 : -gap / 4); return x > 4 && x < W - 4 ? again('a5-man', x, y, s) : ''; }).join('');
  }).join('');
  const winds: P[][] = [[[4, 88], [32, 90], [54, 104]], [[316, 88], [292, 92], [270, 106]], [[4, 230], [22, 204], [42, 174]], [[316, 230], [298, 204], [272, 172]]];
  const wind = winds.map((w) => thread(w, { w: 3.4, taper: 0.4 }) + arrow(w, 0.97, 10)).join('');
  const seer = at(158, 163, person() + ink([[-2.4, -14], [-7, -17], [-12, -17.6]], { w: 1.9, taper: 0.2 }), 1.6);
  // On the screen all this happens in one valley. On paper there are four small pictures, one after another.
  const small = (x: number, y: number) => `translate(${x}px,${y}px) scale(.485)`;
  const [one, two, three, four] = [small(0, 0), small(165, 0), small(0, 122), small(165, 122)];
  const scene = (where: string, art: string) => `<g class="a5-q" style="transform:${where}">${art}</g>`;
  const css = `<style>@media screen{.is-live .a5-q{transform:none!important}.is-live .a5-paper{display:none}.is-live .a5-out.is-gone{opacity:0;transition:none}.is-live .a5-join.is-gone{opacity:1}.is-live .a5-join.is-gone .a5-b{transform:translate(var(--x),var(--y)) rotate(var(--r))!important}}@media screen and (prefers-reduced-motion:no-preference){.is-walking.is-live .a5-join.is-gone .a5-b{transition:transform 1.5s cubic-bezier(.4,0,.2,1)}}</style>`;
  const defs = `<defs>${PARTS.filter((p, i) => PARTS.findIndex((q) => q.id === p.id) === i).map((p) => store(`a5-${p.id}`, p.art())).join('')}${store('a5-lying', lying())}${store('a5-man', person())}</defs>`;
  const art = [
    defs, css, scene(one, valley), ...[two, three, four].map((q) => `<g class="a5-paper">${scene(q, valley)}</g>`),
    scene(one, `<g data-gone="6" class="a5-out">${far}</g><g data-gone="4" class="a5-out"><g data-gone="3" class="a5-join">${apart}</g></g>`),
    `<g class="a5-paper">${scene(two, far + joined)}</g>`,
    step(4, scene(three, `<g class="a5-paper">${far}</g><g data-gone="6" class="a5-out">${places.map(([x, y, s]) => again('a5-lying', x, y, s)).join('')}</g>`)),
    step(5, scene(three, `<g data-gone="6" class="a5-out">${wind}</g>`)),
    step(6, scene(four, crowd)),
    scene(one, `<g data-gone="6" class="a5-out">${seer}</g>`),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, ...facts: number[]): Label => ({ x, y, text: t(zh, en), side: 'c', bare: true, facts });
  return {
    id: 'dry-bones', kind: 'sheet', w: W, h: H, whole: true, asks: true, art,
    labels: [word(80, 130, '骸骨', 'the bones', 1), word(158, 146, '以西结', 'Ezekiel', 2), word(226, 130, '骨与骨', 'bone to bone', 3), word(146, 202, '筋、肉、皮', 'sinews, flesh and skin', 4), word(160, 150, '气息', 'the breath', 5), word(160, 170, '站起来', 'on their feet', 6)],
    walk: t('和以西结一起看', 'Look with Ezekiel'),
    title: t('平原上的骸骨', 'The bones in the valley'),
    lead: t('这是以西结看见的异象。神把他带到一个平原。', 'This is a vision that Ezekiel saw. God brings him to a valley.'),
    note: t('经文说骸骨甚多，没有说有多少。平原和山的样子、骸骨怎样散开，都是猜的。红线代表气息。图只画到第 10 节。第 11 节说明这些骸骨指的是谁。', 'The text says that there were very many bones, and gives no number. The shape of the valley and the hills and the way the bones lie are guesses. The red lines stand for the breath. The drawing goes as far as verse 10. Verse 11 says who the bones are.'),
    facts: [
      { name: t('遍满骸骨', 'Full of bones'), text: t('平原遍满骸骨。骸骨甚多，而且极其枯干。', 'The valley is full of bones. There are very many, and they are very dry.'), refs: ['Ezekiel 37:1-2'], ask: t('看平原', 'Look at the valley') },
      { name: t('神问以西结', 'God asks Ezekiel'), text: t('“人子啊，这些骸骨能复活吗？”以西结说：“主耶和华啊，你是知道的。”', '“Son of man, can these bones live?” Ezekiel answers, “Lord Yahweh, you know.”'), refs: ['Ezekiel 37:3'], ask: t('能复活吗？', 'Can they live?') },
      { name: t('骨与骨联络', 'Bone to its bone'), text: t('以西结遵命说预言。有响声，有地震，骨与骨互相联络。', 'Ezekiel prophesies as he is told. There is a noise and an earthquake, and the bones come together.'), refs: ['Ezekiel 37:4-7'], ask: t('向骸骨说', 'Tell the bones') },
      { name: t('还没有气息', 'No breath yet'), text: t('骸骨上有筋，也长了肉，又有皮遮蔽，只是还没有气息。', 'Sinews and flesh come on them, and skin covers them. But there is no breath in them.'), refs: ['Ezekiel 37:8'], ask: t('再看', 'Look again') },
      { name: t('从四方来', 'From the four winds'), text: t('神叫以西结向风说预言，叫气息从四方而来，好使他们活过来。', 'God tells Ezekiel to call the breath from the four winds, so that they may live.'), refs: ['Ezekiel 37:9'], ask: t('气息呢？', 'And the breath?') },
      { name: t('站起来了', 'On their feet'), text: t('气息进入骸骨，骸骨便活了，并且站起来，成为极大的军队。', 'The breath comes into them. They live and stand up on their feet, “an exceedingly great army.”'), refs: ['Ezekiel 37:10'], ask: t('向风说', 'Tell the wind') },
    ],
  };
}

// ==================== the writing on the wall ====================
/** The square letters of the Hebrew Bible: how wide each one is, and its strokes from the top (0) to the line (26). */
const LETTERS: Record<string, [number, P[][]]> = {
  mem: [18, [[[1, 1], [4, 7], [5, 9]], [[4, 8], [10, 2], [15, 5], [16.4, 14], [16.6, 26]], [[17, 25], [8, 25.4]], [[5, 8], [3, 17], [1.4, 26]]]],
  nun: [12, [[[3, 1], [8, 2], [10, 7], [10, 25]], [[11, 25], [0, 25.4]]]],
  alef: [18, [[[1, 1], [8, 11], [17, 26]], [[15, 0], [15.6, 6], [11, 13]], [[5, 8], [2, 15], [2, 26]]]],
  tav: [18, [[[1, 2], [12, 2], [16.4, 7], [16.6, 26]], [[4.6, 3], [5, 20], [1, 25.6]]]],
  qof: [17, [[[0, 2], [11, 2], [15.6, 7], [13, 16], [9, 22]], [[3, 10], [3, 34]]]],
  lamed: [16, [[[2, -10], [3, 2.4]], [[2.6, 3], [14.6, 3], [13, 13], [7, 26]]]],
  vav: [8, [[[1, 2], [6, 4], [6, 26]]]],
  pe: [17, [[[7, 12], [3, 12], [2.6, 4], [10, 2], [15.4, 7], [15.6, 25]], [[16, 25], [1, 25.4]]]],
  resh: [15, [[[0, 2], [9, 2], [13.6, 7], [13.6, 26]]]],
  samekh: [18, [[[0, 2], [15, 2], [17, 11], [13, 22], [8, 25.6], [3, 20], [2.4, 4]]]],
  yod: [8, [[[1, 1], [6, 3], [4, 11]]]],
  last: [8, [[[1, 2], [6, 4], [6, 35]]]],
};
const WORDS = [['mem', 'nun', 'alef'], ['mem', 'nun', 'alef'], ['tav', 'qof', 'lamed'], ['vav', 'pe', 'resh', 'samekh', 'yod', 'last']];

export function writing(): Sheet {
  const TOP = 26;
  // The words run from right to left.
  let x = 308;
  let count = 0;
  const middle: number[] = [];
  const word = WORDS.map((letters, k) => {
    const from = x;
    const out = letters.map((l) => { const [w, strokes] = LETTERS[l]; x -= w; const p = { l, x, strokes }; x -= 3.2; return p; });
    middle.push((from + x + 3.2) / 2);
    x -= 8.4;
    return out;
  });
  const draw = (k: number, red: boolean) => word[k].map((l) => { const g = l.strokes.map((s) => { const p = s.map(([a, b]): P => [l.x + a, TOP + b]); return red ? thread(p, { w: 5, taper: 0.25 }) : ink(p, { w: 4.4, taper: 0.25 }); }).join(''); return red ? `<g class="a5-l" style="animation-delay:${(count++ % 6) * 0.16}s">${g}</g>` : g; }).join('');
  const [m1, m2, tk, up] = middle;
  const mm = (m1 + m2) / 2;
  // Days counted off; a balance; a crown in two pieces.
  const tally = [-42, -14, 14].map((dx) => [0, 1, 2, 3].map((i) => ink([[mm + dx + i * 5.6, 104], [mm + dx + i * 5.6 + 0.6, 124]], { w: 2, taper: 0.2 })).join('') + ink([[mm + dx - 4, 121], [mm + dx + 21, 107]], { w: 2, taper: 0.2 })).join('') + ink([[mm + 44, 98], [mm + 44.5, 130]], { w: 4, taper: 0.05 });
  const crown = (dx: number, dy: number, half?: 'l' | 'r') => { const all: P[] = [[-14, 8], [-16, -8], [-8, 0], [0, -12], [8, 0], [16, -8], [14, 8]]; const pts = (half === 'l' ? [...all.slice(0, 4), [2, -4], [-3, 2], [1, 8]] : half === 'r' ? [[1, 8], [-3, 2], [2, -4], [0, -12], ...all.slice(4)] : all) as P[]; const p = pts.map(([a, b]): P => [a + dx, b + dy]); return wash('ochre', p, false, [0, 0]) + edges([...p, p[0]], 1.6); };
  const pan = (px: number, py: number) => ink([[px, py - 22], [px - 11, py]], 1) + ink([[px, py - 22], [px + 11, py]], 1) + solid([[px - 13, py], [px + 13, py], [px + 8, py + 5], [px - 8, py + 5]]);
  const scales = ink([[tk, 98], [tk + 0.5, 152]], { w: 3, taper: 0.05 }) + ink([[tk - 12, 153], [tk + 12, 153]], { w: 3, taper: 0.2 }) + ink([[tk - 24, 98], [tk, 105], [tk + 24, 112]], { w: 2.6, taper: 0.1 }) + dot(tk, 102, 3.4) + pan(tk - 24, 120) + pan(tk + 24, 134) + at(tk - 24, 114, crown(0, 0), 0.62) + solid([[tk + 17, 133.4], [tk + 18, 124], [tk + 30, 124], [tk + 31, 133.4]], 'wash shade') + edges([[tk + 17, 133.4], [tk + 18, 124], [tk + 30, 124], [tk + 31, 133.4]], 1.4);
  const G = 230;
  const robe = (arms: P[][]) => solid([[-12, 0], [-10, -20], [-9, -38], [-4, -44], [4, -44], [9, -38], [10, -20], [12, 0]]) + dot(0, -51.4, 6.6) + arms.map((a) => ink(a, { w: 4.6, taper: 0.1 })).join('');
  const lamp = ink([[0, 0], [0, -46]], { w: 2.8, taper: 0.05 }) + ink([[-10, 0], [0, -5], [10, 0]], 2.2) + ink([[-16, -52], [-10, -42], [0, -38], [10, -42], [16, -52]], 2.2) + [-16, 0, 16].map((a) => solid([[a - 5, -52], [a + 5, -52], [a + 3, -48], [a - 3, -48]]) + solid([[a - 2.6, -54], [a - 1, -61], [a + 1, -65], [a + 2.8, -57], [a + 1.4, -53.4]], 'wash ochre') + ink([[a - 2.6, -54], [a - 1, -61], [a + 1, -65], [a + 2.8, -57], [a + 1.4, -53.4]], 1)).join('') + ink([[0, -38], [0, -48]], 2.2);
  const css = '<style>@media screen and (prefers-reduced-motion:no-preference){.is-walking.is-live [data-step]:not(.is-ahead) .a5-l{animation:a5-l .5s ease-out both}}@keyframes a5-l{0%{opacity:0}100%{opacity:1}}</style>';
  const art = [
    css, wash('shade', [[2, 4], [318, 4], [318, 168], [2, 168]], false, [0, 0]), edges([[2, 4], [318, 4], [318, 168], [2, 168], [2, 4]], 1.7),
    ...[[12, 158, 24], [286, 148, 22], [206, 160, 18]].map(([a, b, w]) => ink([[a, b], [a + w / 2, b - 2], [a + w, b]], 0.9)),
    ...WORDS.map((_, k) => draw(k, false)),
    ink([[-4, G + 1], [100, G + 2.4], [220, G + 1], [324, G + 2]], 1.6), at(40, G, lamp),
    at(236, G, robe([[[-8, -38], [-15, -32], [-9, -46]], [[8, -38], [15, -32], [9, -46]]]) + wash('ochre', [[-6.6, -55], [-7.4, -64], [-3.4, -60], [0, -66], [3.4, -60], [7.4, -64], [6.6, -55]], false, [0, 0]) + edges([[-6.6, -55], [-7.4, -64], [-3.4, -60], [0, -66], [3.4, -60], [7.4, -64], [6.6, -55], [-6.6, -55]], 1.3)),
    step(1, at(150, G, robe([[[-8, -38], [-13, -26], [-9, -18]], [[8, -38], [18, -48], [24, -58]]]))),
    step(2, draw(0, true) + draw(1, true) + tally), step(3, draw(2, true) + scales),
    step(4, draw(3, true) + crown(up - 11, 122, 'l') + crown(up + 11, 120, 'r')),
  ].join('');
  const name = (mx: number, zh: string, en: string, fact: number): Label => ({ x: mx, y: 78, text: t(zh, en), side: 'c', kind: 'note', facts: [fact] });
  return {
    id: 'wall-writing', kind: 'sheet', w: 320, h: 236, whole: true, asks: true, art,
    labels: [{ x: 150, y: 160, text: t('但以理', 'Daniel'), side: 'c', bare: true, facts: [1] }, name(m1, '弥尼', 'MENE', 2), name(m2, '弥尼', 'MENE', 2), name(tk, '提客勒', 'TEKEL', 3), name(up, '乌法珥新', 'UPHARSIN', 4)],
    walk: t('一个字一个字读', 'Read it word by word'),
    title: t('墙上的字', 'The writing on the wall'),
    lead: t('这些字写在巴比伦王宫的墙上。王的哲士都不能读。', 'These words are on the wall of the palace in Babylon. The king’s wise men cannot read them.'),
    note: t('图上用的是今天希伯来文圣经的字母，从右往左读。墙上的字母是什么样子，是不是写成一行，经文没有写。墙、灯台和两个人的样子也是猜的。毗勒斯和乌法珥新是同一个词的两种形式。字下面的小图帮助记住意思，墙上并没有这些图。', 'The drawing uses the letters of today’s Hebrew Bible, read from right to left. The text does not say what the letters on the wall looked like, or if they stood in one line. The look of the wall, the lampstand and the two men is a guess too. PERES and UPHARSIN are two forms of one word. The small pictures under the words help to remember what they mean. They were not on the wall.'),
    facts: [
      { name: t('但以理来读', 'Daniel reads it'), text: t('“所写的文字是：弥尼，弥尼，提客勒，乌法珥新。”', '“This is the writing that was inscribed: MENE, MENE, TEKEL, UPHARSIN.”'), refs: ['Daniel 5:25'], ask: t('谁能读？', 'Who can read it?') },
      { name: t('弥尼', 'MENE'), text: t('“神已经数算你国的年日到此完毕。”', '“God has counted your kingdom, and brought it to an end.”'), refs: ['Daniel 5:26'], ask: t('弥尼呢？', 'What is MENE?') },
      { name: t('提客勒', 'TEKEL'), text: t('“你被称在天平里，显出你的亏欠。”', '“You are weighed in the balances, and are found wanting.”'), refs: ['Daniel 5:27'], ask: t('提客勒呢？', 'And TEKEL?') },
      { name: t('毗勒斯（乌法珥新）', 'PERES (UPHARSIN)'), text: t('“你的国分裂，归与玛代人和波斯人。”', '“Your kingdom is divided, and given to the Medes and Persians.”'), refs: ['Daniel 5:28'], ask: t('最后一个呢？', 'And the last?') },
    ],
  };
}

// ==================== how things are turned round ====================
const ring = () => ink(oval(0, 0, 11, 12, 0, 360, 18), { w: 4.4, taper: 0 }) + tint('ochre', oval(0, 0, 11, 12, 0, 360, 18), 2) + solid([[-7, -13], [-4, -20], [4, -20], [7, -13], [0, -10]]) + solid([[-4.6, -13.4], [-2.8, -17.8], [2.8, -17.8], [4.6, -13.4], [0, -11.8]], 'wash ochre');
/** A rolled letter with a seal. */
const letter = () => wash('paper', [[-15, -14], [15, -14], [15, 13], [-15, 13]], false, [0, 0]) + edges([[-15, -14], [15, -14], [15, 13], [-15, 13], [-15, -14]], 1.6) + [-8, -3, 2].map((y, i) => ink([[-10, y], [10 - i * 3, y + 0.4]], 1.1)).join('') + dot(8, 8, 4.4) + dot(8, 8, 2.6, 'wash ochre');
/** Mordecai: bent, in sackcloth; then upright, in blue and white with a crown of gold. */
const sackcloth = () => solid([[-13, 16], [-12, 0], [-5, -11], [4, -14], [9, -8], [10, 4], [13, 16]]) + dot(11, -13, 5) + [[-7, 2], [0, -4], [5, 4], [-3, 9], [7, 11], [-8, 12]].map(([x, y]) => ink([[x - 2, y], [x + 2, y + 1]], { w: 1.6, taper: 0 }).replace('class="ink"', 'class="wash shade"')).join('') + ink([[6, -8], [14, -4], [15, -10]], { w: 3, taper: 0.1 });
const robes = () => { const p: P[] = [[-13, 17], [-9, -5], [-5, -10], [5, -10], [9, -5], [13, 17]]; return wash('water', p, false, [0, 0]) + solid([[-3, -10], [3, -10], [4.6, 17], [-4.6, 17]], 'wash paper') + edges([...p, p[0]], 1.7) + ink([[-3, -10], [-4.6, 16]], 1) + ink([[3, -10], [4.6, 16]], 1) + dot(0, -15, 5.2) + wash('ochre', [[-5, -18], [-6.6, -26], [-2.6, -22.6], [0, -28], [2.6, -22.6], [6.6, -26], [5, -18]], false, [0, 0]) + edges([[-5, -18], [-6.6, -26], [-2.6, -22.6], [0, -28], [2.6, -22.6], [6.6, -26], [5, -18], [-5, -18]], 1.2); };
const city = () => { const p: P[] = [[-22, 16], [-22, -9], [-16, -9], [-16, -4], [-9, -4], [-9, -14], [-3, -14], [-3, -10], [3, -10], [3, -14], [9, -14], [9, -4], [16, -4], [16, -9], [22, -9], [22, 16]]; return wash('ochre', p, false, [0, 0]) + edges(p, 1.6) + `<path class="door" d="M-5 16L-5 4L0 0L5 4L5 16Z"/>`; };
const sits = () => solid([[-7, 0], [-7, -8], [-4, -14], [0, -16], [4, -14], [7, -8], [7, 0], [0, 1]]) + dot(0, -19.4, 3);
/** On the knees, bent, with a hand to the face. */
const mourner = () => solid([[-9, 0], [-9, -6], [-7, -13], [-2, -18], [3, -17], [5, -10], [10, -3], [10, 0], [0, 1]]) + dot(7.4, -20.6, 3.7) + ink([[1, -14], [8, -11], [11.6, -17]], { w: 2.3, taper: 0.2 });
const feast = () => at(-10, 3, sits()) + at(10, 3, sits()) + at(-26, 12, sits()) + at(26, 12, sits()) + wash('paper', [[-18, 11], [0, 4], [18, 11], [0, 18]], true, [0, 0]) + ink([[-18, 11], [0, 4], [18, 11], [0, 18]], { w: 1.2, closed: true }) + [[-6, 10], [6, 11], [0, 14]].map(([x, y]) => solid(oval(x, y, 4, 2.2, 0, 330, 9), 'wash ochre') + ink(oval(x, y, 4, 2.2, 0, 330, 9), 0.9)).join('');

export function turns(): Sheet {
  const [L, R] = [105, 216];
  const y = (row: number) => 29 + row * 46;
  const small = (list: [number, number, string][], s: number) => list.map(([a, b, art]) => at(a, b, art, s)).join('');
  const before = [
    ring(), letter(), sackcloth(),
    at(0, -3, city(), 0.84) + small([[-24, 17, person()], [24, 16, person()], [-13, 20, flip(person())], [13, 20, person()]], 0.66),
    small([[-20, 14, mourner()], [0, 8, mourner()], [22, 16, flip(mourner())]], 0.95),
  ];
  const after = [ring(), letter(), at(0, 2, robes(), 0.92), at(0, -3, city(), 0.84) + small([[-24, 17, calling()], [24, 16, calling()], [-13, 20, calling()], [13, 20, calling()]], 0.66), at(0, -2, feast(), 0.84)];
  // One thread: from what was, over the top and round, to what came after; then down to the next.
  const loop = (r: number) => { const m = 160; const c = y(r); return thread([[L + 38, c + 8], [m - 4, c + 7], [m + 10, c - 4], [m + 4, c - 16], [m - 7, c - 14], [m - 9, c - 3], [m + 2, c + 7], [R - 38, c + 6]], { w: 3.2, taper: 0.3 }) + arrow([[m + 2, c + 7], [R - 46, c + 7], [R - 38, c + 6]], 0.94, 9); };
  const art = [
    ...[0, 1, 2, 3].map((r) => ink([[74, y(r) + 23], [160, y(r) + 24], [248, y(r) + 23]], 0.7)),
    ...before.map((a, r) => at(L, y(r), a)), ...after.map((a, r) => step(r + 1, loop(r) + at(R, y(r), a))),
  ].join('');
  const word = (x: number, row: number, zh: string, en: string, fact?: number): Label => ({ x, y: y(row), text: t(zh, en), side: 'c', kind: 'note', ...(fact ? { facts: [fact] } : {}) });
  const both = (row: number, a: Text, b: Text): Label[] => [word(32, row, a.zh, a.en), word(288, row, b.zh, b.en, row + 1)];
  const turned = (zhName: string, enName: string, zh: string, en: string, ...refs: string[]): Fact => ({ name: t(zhName, enName), text: t(zh, en), refs, ask: t('翻过来', 'Turn it') });
  const [haman, mordecai] = [t('哈曼', 'Haman'), t('末底改', 'Mordecai')];
  return {
    id: 'esther-turns', kind: 'sheet', w: 320, h: 239, whole: true, asks: true, art,
    labels: [...both(0, haman, mordecai), ...both(1, haman, mordecai), ...both(2, mordecai, mordecai), ...both(3, t('书珊城', 'Susa'), t('书珊城', 'Susa')), ...both(4, t('犹太人', 'Jews'), t('犹太人', 'Jews'))],
    walk: t('一样一样翻过来', 'Turn them one by one'),
    title: t('转忧为喜', 'From sorrow to gladness'),
    lead: t('左边是哈曼得势的时候。每一样后来都翻转过来了。', 'On the left is the time when Haman had power. Each of these things was later turned round.'),
    note: t('经文自己说，那一月“转忧为喜、转悲为乐”（斯 9:22）。末底改的信也准犹太人杀灭攻击他们的人，连这些人的妻子儿女也在内（斯 8:11）。哈曼的旨意对犹太人用过同样的话（斯 3:13）。后来到了那一天，有许多人被杀（斯 9:5-16），图上没有画。戒指、信、衣服和城的样子都是猜的。', 'The text itself says that the month was turned “from sorrow to gladness, and from mourning into a good day” (Esther 9:22). Mordecai’s letters also let the Jews kill those who attacked them, and the attackers’ women and children too (Esther 8:11). Haman’s decree had used the same words against the Jews (Esther 3:13). Later, when the day came, many people were killed (Esther 9:5-16); that is not drawn. The look of the ring, the letters, the clothes and the city is a guess.'),
    facts: [
      turned('王的戒指', 'The king’s ring', '王把戒指给了哈曼。后来王把它收回，给了末底改。', 'The king gave his ring to Haman. Later he took it back and gave it to Mordecai.', 'Esther 3:10', 'Esther 8:2'),
      turned('盖印的信', 'The sealed letters', '哈曼奉王的名传旨，要灭绝犹太人。后来以斯帖求王，末底改就奉王的名写信，准他们保护性命。', 'In the king’s name Haman wrote to destroy the Jews. Esther begged the king, and in his name Mordecai let them defend their lives.', 'Esther 3:12-13', 'Esther 8:3-11'),
      turned('末底改的衣服', 'Mordecai’s clothes', '末底改穿麻衣，痛哭哀号。后来他穿蓝色白色的朝服，头戴大金冠冕。', 'Mordecai wore sackcloth and wailed. Later he wore royal clothing of blue and white, and a great crown of gold.', 'Esther 4:1', 'Esther 8:15'),
      turned('书珊城', 'The city of Susa', '哈曼的旨意传出，书珊城的民都慌乱。后来他们欢呼快乐。', 'When Haman’s decree went out, Susa was perplexed. Later the city shouted and was glad.', 'Esther 3:15', 'Esther 8:15'),
      turned('各省的犹太人', 'The Jews in every province', '他们禁食哭泣，有许多人躺在灰中。后来他们欢喜快乐，设摆筵宴。', 'They fasted and wept, and many lay in ashes. Later they had gladness, joy and a feast.', 'Esther 4:3', 'Esther 8:17'),
    ],
  };
}

export const acts5 = (): Figure[] => [bones(), writing(), turns()];
