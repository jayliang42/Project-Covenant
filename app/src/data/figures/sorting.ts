// A drawing to sort with, for the lesson on what science can answer: six cards and three trays.
// The reader taps a tray for each card. Two of the cards fit two trays, both answers count, and the drawing lays them across the rim.
// Without the script, and on paper, all six cards lie in their trays and the list says why.
import type { Sheet, Task, Text } from './types.ts';
import { at, dot, ink, thread, wash, type P } from './pen.ts';
import { t } from './maps.ts';
import { edges, oval } from './acts-kit.ts';

const ID = 'three-trays';
const [W, ROW, GAP, TOP] = [320, 62, 8, 5];
/** The words on the trays, from the top down. */
export const TRAYS: Text[] = [t('量一量', 'Measure it'), t('查发生过的事', 'Look into what happened'), t('问对错和好坏', 'Ask what is right or good')];
const [MEASURE, PAST, GOOD] = TRAYS.map((x) => x.en);
/** The upper edge of a tray. */
const y0 = (i: number) => TOP + i * (ROW + GAP);

// ---------- the pictures on the cards, about 28 wide and 34 high round (0, 0) ----------
const w = (cls: 'paper' | 'shade' | 'ochre' | 'water', o: P[], smooth = false) => wash(cls, o, smooth, [0, 0]);
const shut = (o: P[], pen = 1.3) => edges([...o, o[0]], pen);
const slab = (cls: 'paper' | 'shade' | 'ochre' | 'water', o: P[], pen = 1.3) => w(cls, o) + shut(o, pen);
const bottle = () => slab('water', [[-9, 14], [-9, -5], [-5, -8], [5, -8], [9, -5], [9, 14]]) + slab('ochre', [[-6, -8], [-6, -14], [6, -14], [6, -8]]) + slab('paper', [[-9, 9], [-9, -1], [9, -1], [9, 9]], 1.1) + ink([[0, 1], [0, 7]], 2) + ink([[-3, 4], [3, 4]], 2);
const moon = () => dot(-1, 0, 12, 'wash ochre') + ink(oval(-1, 0, 12, 12, 0, 360, 16), { w: 1.4, taper: 0 }) + ink(oval(-5, -4, 3, 2.6, 0, 360, 10), { w: 1, taper: 0 }) + ink(oval(4, 4, 2.4, 2, 0, 360, 10), { w: 1, taper: 0 }) + ink([[10, -14], [14, -10]], 1.4) + ink([[14, -14], [10, -10]], 1.4);
const letter = (cls: 'paper' | 'shade') => slab(cls, [[-12, 7], [-12, -7], [12, -7], [12, 7]]) + ink([[-12, -7], [0, 2]], 1.2) + ink([[12, -7], [0, 2]], 1.2);
const letters = () => at(0, -8, letter('paper')) + at(0, 9, letter('shade'));
const pillar = () => slab('shade', [[-6, 11], [-5, -9], [5, -9], [6, 11]]) + slab('paper', [[-10, -9], [-10, -14], [10, -14], [10, -9]]) + slab('paper', [[-10, 15], [-10, 11], [10, 11], [10, 15]]) + ink([[-2, -7], [-2, 9]], 1) + ink([[2, -7], [2, 9]], 1);
const seat = () => ink([[-7, -14], [-8, 14]], 2.2) + ink([[-7, 1], [8, 1]], 2.6) + ink([[7, 2], [8, 14]], 2.2) + w('ochre', [[-7, 0], [-7, -13], [-4, -13], [-4, 0]]) + shut([[-7, 0], [-7, -13], [-4, -13], [-4, 0]], 1.2);
/** Somebody waited, and nobody came: a clock. The red line of this drawing is its hands. */
const clock = () => w('shade', oval(0, 0, 13, 13, 0, 360, 18), true) + ink(oval(0, 0, 13, 13, 0, 360, 18), { w: 1.7, taper: 0 }) + [0, 90, 180, 270].map((d) => { const [c, q] = [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)]; return ink([[c * 9, q * 9], [c * 11.6, q * 11.6]], 1.5); }).join('') + thread([[0, 0], [0.4, -8.4]], { w: 2.4, taper: 0 }) + thread([[0, 0], [5.6, 3.4]], { w: 2.8, taper: 0 });

interface Card { ask: Text; art: () => string; x: number; /** Its trays by their English words. The first one is `tap` in the task, the second one `also`. */ trays: string[]; yes: Text; also?: Text; no: Text; refs: string[] }
export const CARDS: Card[] = [
  { ask: t('这种药能退烧吗？', 'Does this medicine bring a fever down?'), art: bottle, x: 200, trays: [MEASURE], refs: ['Daniel 1:12-15'],
    yes: t('放这里。请许多病人试用，和没有用药的人比一比体温。《但以理书》里也有一次十天的试验，试过以后再比较。', 'It goes here. Many patients try it, and their temperature is compared with that of others who did not get it. The book of Daniel tells of a trial too: ten days, and then a comparison.'),
    no: t('还答不了这一句。想一想，体温计能看出什么？', 'will not settle this one. What could a thermometer show?') },
  { ask: t('耶稣是彼拉多下令处死的吗？', 'Was Jesus executed on Pilate’s orders?'), art: pillar, x: 200, trays: [PAST], refs: ['Mark 15:15'],
    yes: t('放这里。从前的事不能重做，历史学家去比对留下来的记载。', 'It goes here. The past cannot be repeated, so historians compare the records that are left.'),
    no: t('回答不了这一句。这句话问的是从前的一件事。', 'will not answer this one. It asks about something in the past.') },
  { ask: t('我该请长假陪妈妈吗？', 'Should I take a long leave to be with my mother?'), art: seat, x: 200, trays: [GOOD], refs: ['Exodus 20:12'],
    yes: t('放这里。病有多重，医生可以告诉你。知道以后，你还是要决定怎样做才好。', 'It goes here. Doctors can tell you how ill she is. When you know that, you still have to decide what is good to do.'),
    no: t('可以给你一些事实，可是还不能替你决定。', 'can give you some facts, and the decision is still open.') },
  { ask: t('两封信，哪一封是假的？', 'Which of these two letters is forged?'), art: letters, x: 287, trays: [PAST, MEASURE], refs: ['2 Thessalonians 3:17'],
    yes: t('放得进。可以比对笔迹，查信从哪里来。“量一量”也放得进：纸和墨水可以化验。', 'It fits. One can compare the handwriting and ask where the letters came from. “Measure it” fits too: paper and ink can be tested.'),
    also: t('放得进。纸和墨水可以化验。“查发生过的事”也放得进：可以比对笔迹，查信从哪里来。', 'It fits. Paper and ink can be tested. “Look into what happened” fits too: one can compare the handwriting and ask where the letters came from.'),
    no: t('帮不上忙。这句话问的是哪一封是真的。', 'does not help here. The question is which letter is genuine.') },
  { ask: t('月亮离我们有多远？', 'How far away is the moon?'), art: moon, x: 243, trays: [MEASURE], refs: ['Psalms 8:3'],
    yes: t('放这里。写诗篇的人抬头看月亮。月亮有多远，是一段距离，距离可以量。', 'It goes here. The writer of the psalm looked up at the moon. How far away it is can be measured, because it is a distance.'),
    no: t('帮不上忙。这句话问的是有多远。你会怎样知道一段路有多长？', 'does not help here. The question is how far. How would you find out the length of a road?') },
  { ask: t('那次失约，做得对吗？', 'Was it right to break that promise?'), art: clock, x: 287, trays: [GOOD, PAST], refs: ['Matthew 5:37'],
    yes: t('放得进，因为这里问的是对错。“查发生过的事”也放得进：先要知道答应过什么，后来为什么没有做到。', 'It fits, because this asks about right and wrong. “Look into what happened” fits too: first one has to know what was promised and why it was not kept.'),
    also: t('放得进。先要查清答应过什么，为什么没有做到。查清以后，还要问做得对不对，所以“问对错和好坏”也放得进。', 'It fits. First one has to know what was promised and why it was not kept. After that the question of right and wrong is still there, so “Ask what is right or good” fits too.'),
    no: t('帮不上忙。没有仪器能量出一件事对不对。', 'does not help here. No instrument shows whether an act was right.') },
];
const rows = (c: Card) => c.trays.map((x) => TRAYS.findIndex((y) => y.en === x));
/** The middle of a card: in its tray, or on the rim between its two trays. */
const spot = (c: Card): P => { const r = rows(c); return [c.x, r.reduce((s, i) => s + y0(i) + ROW / 2, 0) / r.length]; };

/** A card with its picture, round (0, 0). */
const face = (c: Card) => { const o: P[] = [[-18, 22], [-18, -22], [18, -22], [18, 22]]; return w('paper', o) + shut(o, 1.6) + c.art(); };

export function threeTrays(): Sheet {
  const fig = `[data-figure="${ID}"]`;
  const tray = (i: number) => { const [a, b] = [y0(i), y0(i) + ROW]; const inner: P[] = [[13, b - 7], [13, a + 7], [W - 13, a + 7], [W - 13, b - 7]]; const outer: P[] = [[5, b], [5, a], [W - 5, a], [W - 5, b]];
    return `<g data-tap="${i + 1}" data-tray="${i + 1}">${w('ochre', outer)}${w('paper', inner)}${shut(outer, 1.7)}${shut(inner, 1.2)}${([[5, a], [W - 5, a], [5, b], [W - 5, b]] as P[]).map(([x, y]) => ink([[x, y], [x < 100 ? 13 : W - 13, y + (y === a ? 7 : -7)]], 1.1)).join('')}</g>`; };
  const card = (c: Card, i: number) => { const [x, y] = spot(c); return `<g class="sort-${i + 1}" data-card="${i + 1}" pointer-events="none">${at(x, y, face(c))}</g>`; };
  // On the screen a card appears in its tray when the reader has found the tray, and all of them do when he looks at the answers.
  const css = `<style>${fig} .fig-word{max-width:9em}@media screen{${CARDS.map((_, i) => `${fig}.is-live:not(.is-walking):not(:has([data-n="${i + 1}"][data-reply="yes"])) .sort-${i + 1}`).join(',')}{opacity:0}${fig}.is-live [data-card]{transition:opacity .25s}${fig}.is-live [data-tray]:hover .wash.paper{fill:var(--fig-sheet)}}@media (prefers-reduced-motion:reduce){${fig} [data-card]{transition:none!important}}@media print{${fig} .fig-stage{max-width:19rem}}</style>`;
  const h = y0(2) + ROW + TOP;
  const task = (c: Card, i: number): Task => ({ ask: c.ask, art: face(c), tap: c.trays[0], yes: c.yes, no: c.no, refs: c.refs, view: [0, h], ...(c.also ? { also: { tap: c.trays[1], yes: c.also } } : {}), ...(i + 1 < CARDS.length ? { go: t('下一张', 'Next card') } : {}) });
  return {
    id: ID, kind: 'sheet', w: W, h, whole: true, sorts: { start: t('来分卡片', 'Sort the cards'), key: t('看答案', 'See the answers'), tap: t('点一个盘子。', 'Tap a tray.') },
    art: css + [0, 1, 2].map(tray).join('') + CARDS.map(card).join(''),
    labels: TRAYS.map((text, i) => ({ x: 17, y: y0(i) + ROW / 2, text, side: 'r', kind: 'person', facts: [i + 1] })),
    walk: t('放进哪个盘子？', 'Which tray?'),
    title: t('六张卡片，三个盘子', 'Six cards, three trays'),
    lead: t('每张卡片上有一个问题。用哪个盘子里的办法去回答？有两张卡片，两个盘子都放得进。', 'There is a question on each card. Which tray has the way to answer it? Two of the cards fit two trays.'),
    note: t('三个盘子只是帮你想一想。罗素认为，第三个盘子里的问题没有真假可言，别的哲学家不同意。布德里认为，前两个盘子里的办法是相通的。', 'The three trays are only a help for thinking. Russell held that the questions in the third tray are neither true nor false, and other philosophers disagree. Boudry holds that the ways of the first two trays are connected.'),
    facts: [
      { name: TRAYS[0], text: t('观察、测量、做试验，别人可以照样再做一遍。这个盘子里有：药能不能退烧（药瓶），月亮有多远（月亮）。哪封信是假的（两封信），放得进这里，也放得进第二个盘子：纸和墨水可以化验。', 'Observe, measure, make a trial, and others can do it again. This tray holds: whether the medicine works (the bottle), and how far away the moon is (the moon). The forged letter (the two envelopes) fits here and in the second tray: paper and ink can be tested.'), refs: ['Daniel 1:12-15', 'Psalms 8:3'] },
      { name: TRAYS[1], text: t('从前的事不能重做，要去比对记载和证人的话。这个盘子里有：耶稣是不是彼拉多下令处死的（石柱）。哪封信是假的（两封信）也放得进：笔迹可以比对，来历可以查。', 'The past cannot be repeated, so one compares records and witnesses. This tray holds: whether Jesus was executed on Pilate’s orders (the pillar). The forged letter (the two envelopes) fits too: one can compare the handwriting and ask where it came from.'), refs: ['Luke 1:3-4', 'Mark 15:15'] },
      { name: TRAYS[2], text: t('事实有帮助，可是还要问该怎样做。这个盘子里有：要不要请长假（椅子）。失约对不对（钟），放得进这里，也放得进第二个盘子：先要知道当时发生了什么。', 'Facts help, and one still has to ask what ought to be done. This tray holds: whether to take a long leave (the chair). The broken promise (the clock) fits here and in the second tray: first one has to know what happened.'), refs: ['Micah 6:8', 'Matthew 5:37'] },
    ],
    tasks: CARDS.map(task),
  };
}
