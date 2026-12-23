// Three drawings for the path `seeking`: the day in the vineyard, the road home, and the tower.
// All three are parables. The people in them are people of the story, and nobody has a face.
import type { Fact, Figure, Label, Sheet, Text } from './types.ts';
import { arrow, at, curve, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { t } from './maps.ts';
import { BODY, again, edges, flip, oval, person, solid, store } from './acts-kit.ts';

const fact = (name: Text, text: Text, refs: string[], more: Partial<Fact> = {}): Fact => ({ name, text, refs, ...more });
type Paint = 'paper' | 'shade' | 'ochre' | 'water';
const box = (cls: Paint, pts: P[], w = 1.4) => wash(cls, pts, false, [0, 0]) + edges([...pts, pts[0]], w);
const rect = (cls: Paint, x: number, y: number, w: number, h: number, pen = 1.4) => box(cls, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], pen);
const door = (x: number, y: number, w: number, h: number) => `<path class="door" d="M${x} ${y}L${x} ${y - h}L${x + w} ${y - h}L${x + w} ${y}Z"/>`;
const arm = (pts: P[]) => ink(pts, { w: 2, taper: 0.2 });
const seated = () => solid([[-7, 0], [-7, -8], [-4, -14], [0, -16], [4, -14], [7, -8], [7, 0], [0, 1]]) + dot(0, -19.4, 3);
/** A light sash, so that one person can be found again. */
const sash = () => wash('paper', [[-3.4, -14], [-1.8, -15.8], [4.2, -6.4], [4.4, -3.8]], false, [0, 0]);
/** A piece of silver. Dashed: no money here, or the text does not say. */
const coin = (x: number, y: number, r: number) => dot(x, y, r, 'wash ochre') + ink(oval(x, y, r, r, 0, 360, 12), { w: 1.4, taper: 0 });
const ring = (x: number, y: number, r: number) => `<circle class="unsure" cx="${x}" cy="${y}" r="${r}" style="stroke-dasharray:3 2.6"/>`;

/** Art that belongs to some of the stops, and a figure that goes from place to place. The component writes the number of
 * the stop on the drawing as data-now (0 is the opening). Without the script, and on paper, only what is `still` is there. */
function stops(id: string) {
  const fig = `[data-figure="${id}"]`;
  const live = `${fig}.is-live`;
  const base: string[] = [];
  const screen: string[] = [];
  const moving: string[] = [];
  let n = 0;
  const name = (still: boolean) => { const c = `k${++n}`; if (!still) base.push(`${fig} .${c}{display:none}`); return c; };
  /** A class for what is to be seen at these stops only. */
  const mark = (at: number[], still = true) => {
    const c = name(still);
    screen.push(`${live} .${c}{display:inline;opacity:0;transition:opacity .25s}${at.map((k) => `${live}[data-now="${k}"] .${c}`).join(',')}{opacity:1}`);
    return c;
  };
  return {
    mark,
    on: (at: number[], art: string, still = true) => `<g class="${mark(at, still)}">${art}</g>`,
    /** `way[k]` is the place at stop k. */
    go: (way: P[], still: number, art: string) => {
      const c = name(true);
      const to = ([x, y]: P) => `{transform:translate(${x}px,${y}px)}`;
      base.push(`${fig} .${c}${to(way[still])}`);
      way.forEach((p, k) => screen.push(`${live}[data-now="${k}"] .${c}${to(p)}`));
      moving.push(`${live} .${c}{transition:transform .6s ease-in-out}`);
      return `<g class="${c}">${art}</g>`;
    },
    css: (more = '') => `<style>${base.join('')}@media screen{${screen.join('')}${more}}@media screen and (prefers-reduced-motion:no-preference){${moving.join('')}}@media (prefers-reduced-motion:reduce){${fig} :is(g,.fig-label){transition:none!important}}</style>`,
  };
}

// ==================== Matthew 20: the day in the vineyard ====================
/** Hours after sunrise at which the owner goes out: early, the third, sixth, ninth and eleventh hour. */
export const HIRED = [0, 3, 6, 9, 11];
/** How late it is at each stop of the drawing, in the same hours. */
const CLOCK = [0, 0, 3, 9, 11, 12, 12, 12, 12];
export function vineyard(): Sheet {
  const id = 'vineyard-day';
  const s = stops(id);
  const [X0, HOUR, COIN] = [122, 12, 287];
  const x = (h: number) => X0 + h * HOUR;
  const y = (row: number) => 67 + row * 34;
  const sky = (h: number): P => [x(h), 25 - Math.sin((h / 12) * Math.PI) * 13];
  const day = (a: number, b: number): P[] => Array.from({ length: 7 }, (_, i) => sky(a + ((b - a) * i) / 6));
  const leaves: P[] = [[-5.6, -15], [-4.6, -20], [-1.6, -20.4], [0, -23], [2, -20.4], [5, -19.6], [5.6, -14.6], [2, -13], [0, -14.4], [-2.4, -12.6]];
  const grapes = ([[-3.2, -10.6], [-1, -10.2], [-2.2, -8.2], [-0.4, -7.6], [-1.4, -5.6]] as P[]).map(([a, b]) => dot(a + 4, b, 1.25)).join('');
  const vine = store('vineyard-vine', ink([[-1.4, 0], [-0.8, -8], [-0.2, -15]], 1.6) + wash('water', leaves, true, [0, 0]) + ink([...leaves, leaves[0]], { w: 1.1 }) + grapes);
  // One vine for each hour of work. A row gets longer as the day goes on.
  const work = [2, 3, 4, 5].map((k) => step(k, HIRED.map((from, row) => {
    const hours = Array.from({ length: 12 }, (_, h) => h).filter((h) => h >= from && h >= CLOCK[k - 1] && h < CLOCK[k]);
    return hours.length ? `<g data-vines="${row + 1}">${hours.map((h) => again('vineyard-vine', x(h) + HOUR / 2, y(row))).join('')}</g>` : '';
  }).join(''))).join('');
  const pair = (row: number) => at(x(HIRED[row]) - 9, y(row), person(), 1.1) + at(x(HIRED[row]) - 22, y(row), person(), 1.18);
  const side = (row: number): P => [x(HIRED[row]) - 38, y(row)];
  const pay: P[] = [[COIN, y(4) - 11], [COIN + 1, y(2) - 8], [COIN, y(0) + 3]];
  const owner = at(0, 0, person() + sash() + arm([[2, -14], [6, -13.4], [8, -15]]) + ink([[8, 0], [8, -24]], { w: 1.3, taper: 0.1 }), 1.22);
  const art = [
    `<defs>${vine}</defs>`,
    ...HIRED.map((_, row) => ink([[76, y(row) + 0.6], [170, y(row) + 1.4], [272, y(row) + 0.6]], 1)),
    ink([[114, 28.6], [190, 29.4], [276, 28.6]], 1),
    ...[2, 3, 4, 5].map((k) => step(k, thread(day(CLOCK[k - 1], CLOCK[k]), { w: 3, taper: 0.05 }))),
    s.go(CLOCK.map(sky), 5, dot(0, 0, 7, 'wash paper') + coin(0, 0, 7)),
    work,
    step(1, s.on([0, 1, 2, 3, 4, 5, 6, 8], pair(0)) + s.on([7], at(x(0) - 9, y(0), person() + arm([[2.4, -14.6], [6.4, -18], [7, -24]]), 1.1) + at(x(0) - 22, y(0), person() + arm([[-2.4, -14.6], [-6, -17], [-7, -22.6]]), 1.18), false)), step(2, pair(1)), step(3, pair(2) + pair(3)), step(4, pair(4)),
    // Evening: the last are paid first. Of the three groups between, the text does not speak.
    step(6, thread(pay, { w: 3, taper: 0.2 }) + arrow(pay, 0.98, 8) + [1, 2, 3].map((row) => dot(COIN, y(row) - 11, 7.6, 'wash paper') + ring(COIN, y(row) - 11, 7.6)).join('') + `<g data-paid="1">${coin(COIN, y(0) - 11, 7.6)}</g>`),
    step(5, `<g data-paid="5">${coin(COIN, y(4) - 11, 7.6)}</g>`),
    s.go([side(0), side(0), side(1), side(3), side(4), [COIN + 20, y(4)], [COIN + 20, y(0)], [81, y(0)], [81, y(0)]], 6, owner),
  ].join('');
  const row = (n: number, zh: string, en: string): Label => ({ x: 33, y: y(n) - 11, text: t(zh, en), side: 'c', kind: 'note' });
  return {
    id, kind: 'sheet', w: 320, h: 208, whole: true, asks: true,
    art: s.css(`html[data-lang-mode="both"] [data-figure="${id}"].is-live .fig-word{white-space:nowrap}html[data-lang-mode="both"] [data-figure="${id}"].is-live .fig-word .bi-en{display:inline;margin-left:.25em}@media (max-height:639px){html[data-lang-mode="both"] [data-figure="${id}"].is-live .fig-open>.fig-do{margin-top:0}html[data-lang-mode="both"] [data-figure="${id}"].is-live .fig-label{margin-left:-8px}}`) + art,
    labels: [row(0, '清早', 'early'), row(1, '9 点', '9 am'), row(2, '中午', 'noon'), row(3, '3 点', '3 pm'), row(4, '5 点', '5 pm')],
    walk: t('你来雇人，再发工钱', 'Hire them, then pay them'),
    title: t('葡萄园里的一天', 'A day in the vineyard'),
    lead: t('家主出去雇人。每一行是一批工人，一棵葡萄树是一小时的工作。', 'The owner hires workers. Each row is one group, and each vine is one hour of work.'),
    note: t('圣经里的“巳初、午正、申初、酉初”大约是上午九点、中午十二点、下午三点和五点。那时人把白天算作十二小时（约 11:9）。只有最后一批人的工时，经文写明是一小时（太 20:12），别的是我们推算的。中间三批人领到多少，经文没有单独说，所以用虚线圈。每批画两个人，人数是猜的。', 'The third, sixth, ninth and eleventh hours are about 9 am, noon, 3 pm and 5 pm. People counted twelve hours of daylight (John 11:9). The text gives the hours of work only for the last group: one hour (Matthew 20:12). We worked out the others. It does not say separately what the three groups between received, so their rings are dashed. We drew two people in each group; the number is a guess.'),
    facts: [
      fact(t('清早', 'Early morning'), t('讲定一天一钱银子，他们就进葡萄园去。', 'They agree on a denarius for the day and go into the vineyard.'), ['Matthew 20:1-2'], { ask: t('雇第一批人', 'Hire the first') }),
      fact(t('上午九点', 'Nine o’clock'), t('有人在市上闲站，他叫他们也去：“所当给的，我必给你们。”', 'Others stand idle in the marketplace. He sends them too: “Whatever is right I will give you.”'), ['Matthew 20:3-4'], { ask: t('九点再去', 'Go at nine') }),
      fact(t('中午和三点', 'Noon and three o’clock'), t('他又出去两次，也是这样雇人。先来的人一直在做工。', 'He goes out twice more and hires in the same way. The others are still at work.'), ['Matthew 20:5'], { ask: t('中午和三点再去', 'Go at noon and three') }),
      fact(t('下午五点', 'Five o’clock'), t('还有人站在那里，因为没有人雇他们。他叫他们也去。', 'Some still stand there, because no one has hired them. He sends them too.'), ['Matthew 20:6-7'], { ask: t('五点再去', 'Go at five') }),
      fact(t('晚上：后来的先领', 'Evening: the last come first'), t('家主叫管事的先发给后来的人。做了一小时的人，各得一钱。', 'The owner tells his manager to begin with the last. Those who worked one hour receive a denarius each.'), ['Matthew 20:8-9'], { ask: t('晚上发工钱', 'Evening: pay them') }),
      fact(t('最先来的', 'The first group'), t('他们做了约十二小时，以为会多得，也是各得一钱。横着看工时，竖着看工钱。虚线圈：经文没有单独说。', 'After about twelve hours they expect more. They too receive a denarius each. Rows show the hours, the column the pay. Dashed: the text does not say.'), ['Matthew 20:10'], { ask: t('发给先来的', 'Pay the first') }),
      fact(t('他们埋怨', 'They complain'), t('他们整天劳苦受热，就说：“那后来的只做了一小时，你竟叫他们和我们一样吗？”', 'They have worked all day in the heat. “These last have spent one hour, and you have made them equal to us”, they say.'), ['Matthew 20:11-12'], { ask: t('他们怎么说？', 'What do they say?') }),
      fact(t('家主回答', 'The owner answers'), t('“朋友，我不亏负你，你与我讲定的不是一钱银子吗？”他又问：“因为我作好人，你就红了眼吗？”', '“Friend, I am doing you no wrong. Didn’t you agree with me for a denarius?” He also asks, “Is your eye evil, because I am good?”'), ['Matthew 20:13-15'], { ask: t('家主怎么说？', 'And the owner?') }),
    ],
  };
}

// ==================== Luke 15: the road home ====================
/** What the son plans to say (Luke 15:18-19), and how much of it he says (15:21). */
export const PLANNED = 3;
export const SAID = 2;
export function roadHome(): Sheet {
  const id = 'road-home';
  const s = stops(id);
  const road: P[] = [[34, 106], [76, 113], [118, 108], [160, 101], [202, 105], [246, 110], [288, 105]];
  const F = 92; // where feet stand
  const part = (a: number, b: number) => thread(road.slice(a, b + 1), { w: 3.4, taper: 0.05 });
  const run: P[] = [[272, F], [254, F + 3], [238, F], [224, F - 1]];
  // His plan is three sentences: three strokes. At the end one of them stays unsaid.
  const words = (n: number, x: number, y: number) => box('paper', [[x - 19, y - 33], [x + 19, y - 33], [x + 19, y - 5], [x + 4, y - 5], [x, y + 2], [x - 4, y - 5], [x - 19, y - 5]], 1.3)
    + Array.from({ length: PLANNED }, (_, i) => (i < n ? `<g data-said="${i + 1}">${ink([[x - 13, y - 27 + i * 8], [x, y - 26.4 + i * 8], [x + 13, y - 27 + i * 8]], { w: 2.4, taper: 0.1 })}</g>` : `<path class="unsure" d="M${x - 13} ${y - 27 + i * 8}L${x + 13} ${y - 27 + i * 8}" style="stroke-dasharray:3 3"/>`)).join('');
  const pig = (x: number, y: number, k: number) => at(x, y, wash('shade', [[-12, -4], [-10, -11], [0, -13], [9, -11], [15, -7], [10, -3], [0, -3]], true, [0, 0]) + ink([[-12, -4], [-10, -11], [0, -13], [9, -11], [15, -7], [10, -3], [0, -3], [-12, -4]], 1.3) + [-8, -4, 5, 8].map((a) => ink([[a, -5], [a + 0.4, 1.6]], { w: 2.2, taper: 0.1 })).join('') + ink([[5, -11], [8, -15], [10, -10]], 1.2) + ink([[-12, -8], [-16, -10], [-15, -13]], 1), k);
  const walks = () => solid(BODY) + dot(0.8, -20.8, 3) + arm([[2, -14], [5.6, -10], [8.4, -11]]) + ink([[-2, -14], [-5, -10], [-5.6, -6]], { w: 1.9, taper: 0.2 }) + ink([[8.6, 0.6], [8.2, -20]], { w: 1.2, taper: 0.1 });
  // The father is a man with a house. He leans into his run.
  const runs = () => solid([[-3.6, -7], [-1.6, -15], [1.6, -17.4], [4, -14.6], [3.6, -8], [7.4, -5], [6.4, 0.4], [4.6, 0], [4.6, -3.6], [0.4, -5.4], [-3.4, -2], [-8.6, -1.6], [-8.8, -3.4], [-5, -4.2]]) + dot(3.4, -20.4, 3) + wash('paper', [[-1.9, -13.4], [-0.6, -15.8], [3.7, -10], [3.6, -7.4]], false, [0, 0]);
  // The sash tells the father from the son. It lies on the shoulder away from his arm.
  const father = () => person() + flip(sash());
  const robed = () => solid(BODY) + wash('ochre', [[-3.7, -0.8], [-3.2, -8], [-2.2, -14.4], [0, -16.2], [2.2, -14.4], [3.2, -8], [3.9, -0.8]], true, [0, 0]) + dot(0, -20.8, 3);
  const house = wash('shade', [[270, F], [270, 32], [320, 32], [320, F]], false, [0, 0]) + rect('ochre', 264, 32, 50, F - 32, 1.5) + rect('ochre', 260, 25, 58, 8, 1.4) + door(271, F, 17, 36) + rect('shade', 296, 46, 10, 11, 1.2);
  const hills = ink([[-2, 58], [30, 42], [66, 50], [104, 36], [150, 48], [196, 34], [236, 46], [260, 42]], 1.1);
  const art = [
    hills, house, `<path class="shore-gap" d="M${curve(road).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}" style="stroke:var(--fig-shade);stroke-width:9;stroke-linecap:round"/>`,
    pig(16, F - 2, 1.1), pig(72, F, 0.95), box('ochre', [[82, F - 6], [106, F - 6], [103, F + 3], [85, F + 3]], 1.3),
    s.on([3, 4, 5, 6], part(0, 2)), s.on([4, 5, 6], part(2, 4)), s.on([6], part(4, 6), false),
    s.on([4, 5, 6], stitches(run, 3, 6, 4) + arrow(run, 0.98, 7)),
    // At first he sits with the pigs. Then he goes, and the father comes to him.
    s.on([0, 1, 2], at(44, F, seated(), 1.7), false), s.on([2], words(PLANNED, 44, 52), false),
    s.on([4], `<g style="opacity:.3">${at(250, F - 1, flip(runs()), 1.7)}</g>`),
    s.on([3, 4, 5], s.go([[44, F], [44, F], [44, F], [118, F + 1], [198, F - 1], [198, F - 1], [198, F - 1]], 4, at(0, 0, walks(), 1.85))),
    s.on([4, 5], s.go([[56, 0], [56, 0], [56, 0], [56, 0], [0, 0], [0, 0], [0, 0]], 4, at(217, F - 1, father(), 1.9) + ink([[214, F - 28], [205, F - 29], [194, F - 25]], { w: 3.4, taper: 0.2 }))),
    s.on([5], words(SAID, 194, 43), false),
    s.on([6], at(204, F, person() + arm([[2, -14], [7, -13], [10, -15]]), 1.6) + at(236, F, robed(), 1.85) + at(254, F - 1, father(), 1.9) + ink([[251, F - 28], [242, F - 30], [232, F - 26]], { w: 3.4, taper: 0.2 }), false),
  ].join('');
  const place = (n: number, y: number, zh: string, en: string, facts: number[]): Label => ({ x: road[n][0], y, text: t(zh, en), side: 'b', knot: true, facts });
  return {
    id, kind: 'sheet', w: 320, h: 154, whole: true, art: s.css() + art,
    labels: [place(0, 106, '远方', 'far away', [1, 2]), place(2, 108, '路上', 'the road', [3]), place(4, 105, '相离还远', 'still far off', [4, 5]), place(6, 105, '家', 'home', [6])],
    walk: t('带着儿子往前走', 'Move the son along'),
    title: t('回家的路', 'The road home'),
    lead: t('小儿子在远方。每到一站，看看他在哪里，父亲在哪里。', 'The younger son is far away. At each stop, see where he is and where his father is.'),
    note: t('这是耶稣讲的比喻。图里的父亲是故事里的一个人，有房子，也有仆人；他身上的带子是为了容易认出他。路有多长，两人在哪里相遇，经文没有说，图里的距离是猜的。红线是儿子走的路，红色针脚是父亲跑的路，淡色的人影是跑来的父亲。话框里一道线是一句话，虚线是经文没有记的那一句。', 'This is a parable that Jesus told. The father in the drawing is a man in the story, with a house and servants; he has a sash only so that you can find him. The text does not say how long the road was or where the two met; the distances are a guess. The red line is the way the son walked, the red stitches are the way the father ran, and the pale figure is the father as he runs. In the speech box each line is one sentence, and the dashed line is the one that the text does not report.'),
    facts: [
      fact(t('在远方放猪', 'Feeding pigs'), t('他花光了一切，替人放猪，饿着肚子。父亲在做什么，经文没有说。', 'He has spent everything. He feeds pigs and is hungry. The text does not say what his father is doing.'), ['Luke 15:13-16']),
      fact(t('想好三句话', 'Three sentences'), t('他想对父亲说，自己得罪了天和父亲，不配称为儿子，求父亲把他当作雇工。', 'He plans to tell his father that he has sinned against heaven and against him, and is not worthy to be called his son. He will ask to be a hired servant.'), ['Luke 15:17-19']),
      fact(t('起来上路', 'He sets out'), t('他往父亲那里去。父亲在哪里，经文到这里还没有说。', 'He is on his way to his father. The text has not yet said where his father is.'), ['Luke 15:20']),
      fact(t('父亲跑来', 'The father runs'), t('儿子还没有开口。父亲看见他，动了慈心，跑去抱着他。', 'The son has not said a word. The father sees him, is moved with compassion, runs and embraces him.'), ['Luke 15:20']),
      fact(t('儿子开口', 'The son speaks'), t('他说了前两句。经文没有记第三句，就是作雇工的那一句。', 'He says the first two sentences. The text does not report the third, about the hired servant.'), ['Luke 15:21']),
      fact(t('到家', 'At home'), t('父亲叫仆人拿上好的袍子、戒指和鞋来，又摆宴席。儿子“失而又得”。', 'The father has servants bring the best robe, a ring and sandals, and gives a feast. The son “was lost, and is found”.'), ['Luke 15:22-24']),
    ],
  };
}

// ==================== Luke 14: the tower ====================
/** The parable gives no numbers. These are ours. */
export const COURSES = 10;
export const MONEY = 6;
export function tower(): Sheet {
  const id = 'tower-cost';
  const s = stops(id);
  const [G, H, CX, SLOT] = [164, 13, 184, 124];
  const wide = (i: number) => 37 - i * 0.9;
  const course = (i: number) => {
    const [a, b, y] = [CX - wide(i), CX + wide(i), G - i * H];
    const cuts = i % 2 ? [0.5] : [0.28, 0.72];
    return `<g data-course="${i + 1}">${box('ochre', [[a, y], [a, y - H], [b, y - H], [b, y]], 1.4)}${cuts.map((k) => ink([[a + (b - a) * k, y - 1], [a + (b - a) * k, y - H + 1]], 1.1)).join('')}</g>`;
  };
  const courses = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => course(from + k)).join('');
  const plan = `<path class="unsure" d="M${CX - wide(0)} ${G}L${CX - wide(COURSES - 1)} ${G - COURSES * H}L${CX + wide(COURSES - 1)} ${G - COURSES * H}L${CX + wide(0)} ${G}"/>` + Array.from({ length: COURSES - 1 }, (_, i) => `<path class="unsure" d="M${CX - wide(i + 1) + 2} ${G - (i + 1) * H}L${CX + wide(i + 1) - 2} ${G - (i + 1) * H}" style="stroke-width:.8;fill:none"/>`).join('');
  const slot = (i: number) => G - H / 2 - i * H;
  const coins = (from: number, to: number) => Array.from({ length: to - from }, (_, k) => `<g data-coin="${from + k + 1}">${coin(SLOT, slot(from + k), 5.4)}</g>`).join('');
  const gaps = Array.from({ length: COURSES - MONEY }, (_, k) => ring(SLOT, slot(MONEY + k), 5.2)).join('');
  const top = G - MONEY * H;
  const reach: P[] = [[SLOT - 14, top], [CX, top + 0.8], [CX + 48, top]];
  const bag = (full: boolean) => (full
    ? wash('shade', [[-9, 0], [-11, -8], [-5, -15], [5, -15], [11, -8], [9, 0]], true, [0, 0]) + ink([[-9, 0], [-11, -8], [-5, -15], [5, -15], [11, -8], [9, 0], [-9, 0]], 1.4) + ink([[-6, -15], [0, -14], [6, -15]], 2.2) + ink([[-5, -16], [-7, -21], [0, -19], [7, -21], [5, -16]], 1.3)
    // Empty: it lies on its side, open to the right.
    : wash('shade', [[-13, 0], [-15, -5], [-9, -8], [0, -6.6], [6, -5.4], [12, -8.6], [13, -4], [12, 0.4], [4, 0]], true, [0, 0]) + ink([[12, 0.4], [4, 0], [-13, 0], [-15, -5], [-9, -8], [0, -6.6], [6, -5.4], [12, -8.6]], 1.4) + solid(oval(12.4, -4, 2.1, 4.8, 0, 330, 12)) + ink([[5, -5.4], [6.4, -3], [5, -0.4]], 1.3));
  const table = rect('ochre', 58, G - 19, 34, 4, 1.3) + ink([[63, G - 15], [62, G]], 1.8) + ink([[87, G - 15], [88, G]], 1.8);
  const points = () => flip(person() + arm([[2, -14], [8, -17], [14, -20]]));
  // The two ways: stops 1 and 2 when he counts first, stops 3 to 5 when he does not.
  const [COUNT, ENOUGH, BASE, OUT, LAUGH] = [1, 2, 3, 4, 5];
  const art = [
    ink([[-2, G + 1], [90, G + 2], [220, G + 0.6], [322, G + 1.6]], 1.6),
    s.on([0, COUNT, BASE, OUT, LAUGH], plan),
    s.on([ENOUGH, BASE, OUT, LAUGH], courses(0, 1)), s.on([ENOUGH, OUT, LAUGH], courses(1, MONEY)), s.on([ENOUGH], courses(MONEY, COURSES), false),
    s.on([COUNT, ENOUGH], coins(0, MONEY), false), s.on([ENOUGH], coins(MONEY, COURSES), false), s.on([COUNT], gaps, false),
    // The red line is how far the money reaches. He sees it before the work or in the middle of it.
    s.on([COUNT, OUT, LAUGH], thread(reach, { w: 3, taper: 0.3 })),
    s.on([ENOUGH], thread(reach.map(([x, y]): P => [x, y - (COURSES - MONEY) * H]), { w: 3, taper: 0.3 }), false),
    s.on([0], at(38, G, person(), 1.9) + at(72, G, bag(true), 1.25), false),
    s.on([COUNT], table + at(40, G, seated() + arm([[4, -12], [9, -12], [13, -13]]), 1.8) + at(77, G - 19.5, bag(false), 0.8), false),
    s.on([ENOUGH], at(90, G, person() + arm([[2, -14], [7, -15], [11, -18]]), 1.9) + at(48, G, bag(false), 1.2), false),
    s.on([BASE], at(114, G, person() + arm([[2, -14], [7, -12], [12, -8]]), 1.9) + at(64, G, bag(true), 1.25), false),
    s.on([OUT, LAUGH], at(100, G, person() + ink([[-2.4, -14], [-6.6, -9], [-7.4, -4]], 1.8) + ink([[2.4, -14], [6.6, -9], [7.4, -4]], 1.8), 1.9) + at(54, G, bag(false), 1.2)),
    s.on([LAUGH], at(262, G, points(), 1.85) + at(285, G + 1, points(), 1.7) + at(306, G, person(), 1.85)),
  ].join('');
  const num = (y: number, n: number, zh: string, en: string, cls: string): Label => ({ x: 268, y, text: t(`${zh} ${n} 层`, `${en} ${n} layers`), side: 'c', kind: 'note', cls });
  const labels = [num(26, COURSES, '要砌', 'plan:', s.mark([0, COUNT, BASE, OUT, LAUGH])), num(top - 19, MONEY, '钱够', 'for', s.mark([COUNT, OUT, LAUGH])), num(22, COURSES, '钱够', 'for', s.mark([ENOUGH], false))];
  const again0 = { text: t('从头再来', 'Start again'), to: 0 };
  return {
    id, kind: 'sheet', w: 320, h: 170, whole: true, asks: true,
    // On the smallest phones, in two languages, the drawing gets so small that the two words would stand on each other.
    art: s.css(`@media (max-height:639px){${[COUNT, LAUGH].map((k) => `html[data-lang-mode="both"] [data-figure="${id}"].is-live[data-now="${k}"] .${labels[0].cls}`).join(',')}{opacity:0}[data-figure="${id}"].is-live:is([data-now="${COUNT}"],[data-now="${LAUGH}"]) .fig-label{margin-left:14px}html[data-lang-mode="both"] [data-figure="${id}"].is-live .fig-open>.fig-do{margin-top:0}}`) + art,
    labels,
    walk: t('先做哪一样？', 'What comes first?'),
    title: t('盖一座楼', 'Building a tower'),
    lead: t(`有人想盖一座 ${COURSES} 层的楼（数字是我们定的）。钱在袋子里，他还没有数。`, `Someone wants to build a tower of ${COURSES} layers (the numbers are ours). The money in the bag is not counted yet.`),
    go: [{ text: t('先数钱', 'Count first'), to: COUNT }, { text: t('马上动工', 'Build at once'), to: BASE }],
    note: t(`比喻里没有数字。${COURSES} 层的楼、够砌 ${MONEY} 层的钱，都是我们定的。这些数字和你够不够好没有关系。楼的样子也是猜的。`, `The parable gives no numbers. The ${COURSES} layers, and the money for ${MONEY} of them, are ours. The numbers say nothing about whether you are good enough. The look of the tower is a guess too.`),
    facts: [
      fact(t('先数钱：不够', 'Counted: not enough'), t(`钱只够砌 ${MONEY} 层。他还没有动工，就已经知道了。接下来他怎么做，比喻没有说。`, `There is money for only ${MONEY} layers. He knows it before he begins. The parable does not say what he does next.`), ['Luke 14:28'], { mark: 'A1', go: [{ text: t(`够 ${COURSES} 层呢？`, `What if ${COURSES}?`), to: ENOUGH }, { text: t('马上动工', 'Build at once'), to: BASE }] }),
      fact(t('先数钱：够了', 'Counted: enough'), t('比喻没有讲这一种。如果他数过，钱也够，楼就能盖成。', 'The parable does not tell this case. If he counts and has enough, the tower can be finished.'), ['Luke 14:28'], { mark: 'A2', go: [again0] }),
      fact(t('安地基', 'The foundation'), t('地基安好了。钱够砌几层，他还不知道。', 'The foundation is laid. He does not know yet how far the money will go.'), ['Luke 14:29'], { mark: 'B1', go: [{ text: t('接着往上砌', 'Build on'), to: OUT }] }),
      fact(t('钱用完了', 'The money runs out'), t(`砌到第 ${MONEY} 层，袋子空了，还差 ${COURSES - MONEY} 层。他现在才知道。`, `At layer ${MONEY} the bag is empty, and ${COURSES - MONEY} layers are missing. Only now does he know it.`), ['Luke 14:29'], { mark: 'B2', go: [{ text: t('有人路过', 'People come by'), to: LAUGH }] }),
      fact(t('有人笑话他', 'People mock him'), t('看见的人说：“这个人开了工，却不能完工。”', 'Those who see it say, “This man began to build, and wasn’t able to finish.”'), ['Luke 14:29-30'], { mark: 'B3', go: [{ text: t('先数钱', 'Count first'), to: COUNT }, again0] }),
    ],
  };
}

export const seeking = (): Figure[] => [vineyard(), roadHome(), tower()];
