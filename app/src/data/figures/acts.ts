// Two drawings in which the reader does something: ask with Abraham (Genesis 18), and touch the four
// threads of Genesis 3. God is never drawn. The thread runs out to an empty edge instead.
import type { Label, Sheet, Text } from './types.ts';
import { at, curve, dot, ink, step, thread, wash, type P } from './pen.ts';
import { oak, thorn } from './motifs.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
const n1 = (v: number) => String(Math.round(v * 10) / 10);
/** A person in a long robe, 24 units high, standing on (0, 0). */
const person = () => `<path class="ink" d="M${curve([[-4.6, 0], [-4, -8], [-3, -15.4], [0, -17.6], [3, -15.4], [4, -8], [4.8, 0], [0, 0.8]], true, 2).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z"/>` + dot(0, -20.8, 3);

// ---------- fifty, forty-five, forty … ----------
/** How many people Abraham names each time, in the order of Genesis 18:24-32. */
export const ASKED = [50, 45, 40, 30, 20, 10];

export function count(): Sheet {
  const body = person();
  const spot = (i: number): P => [34 + (i % 10) * 28 + ((i * 7) % 5) - 2, 60 + Math.floor(i / 10) * 25 + ((i * 3) % 4)];
  // The people of one group leave together, when Abraham names a smaller number.
  const groups = ASKED.map((from, k) => {
    const to = ASKED[k + 1] ?? 0;
    const crowd = Array.from({ length: from - to }, (_, i) => at(...spot(to + i), body, 0.86)).join('');
    return `<g${to ? ` data-gone="${k + 2}"` : ''}>${crowd}</g>`;
  });
  const wall: P[] = [[84, 30], [84, 18], [94, 18], [94, 9], [107, 9], [107, 19], [120, 19], [120, 13], [134, 13], [134, 4], [150, 4], [150, 16], [164, 16], [164, 10], [180, 10], [180, 20], [194, 20], [194, 7], [208, 7], [208, 17], [222, 17], [222, 12], [236, 12], [236, 30]];
  const line = (x: number) => 200 + Math.sin(x / 34) * 2.6;
  const knotX = ASKED.map((_, k) => 74 + k * 42);
  const strand = (a: number, b: number): P[] => [[a, line(a)], [(a + b) / 2, line((a + b) / 2) + 1.4], [b, line(b)]];
  const art = [
    wash('ochre', wall, false), ink(wall.flatMap((p): P[] => [p, [p[0] + 0.01, p[1]]]), { w: 1.4, step: 4 }), ink([[60, 31], [160, 30], [262, 31]], 1.5),
    ...[[100, 23], [127, 24], [142, 11], [171, 21], [201, 14], [229, 21]].map(([x, y]) => ink([[x, y], [x, y + 4]], 2)),
    ...groups,
    at(20, 212, body, 1.35), ink([[2, 213], [20, 214], [40, 212.6]], 1.4),
    thread(strand(25, knotX[0] - 24), { w: 3 }),
    ...knotX.map((x, k) => step(k + 1, thread(strand(x - 26, x + (k === knotX.length - 1 ? 12 : 16)), { w: 3, taper: 0.1 }))),
    step(ASKED.length, thread(strand(knotX[5] + 10, 324), { w: 3, taper: 0.9 })),
  ].join('');
  const names: Text[] = [t('五十个', 'fifty'), t('四十五个', 'forty-five'), t('四十个', 'forty'), t('三十个', 'thirty'), t('二十个', 'twenty'), t('十个', 'ten')];
  const labels: Label[] = names.map((text, k) => ({ x: knotX[k], y: line(knotX[k]), text, side: 'c', knot: String(ASKED[k]), bare: true, facts: k === 5 ? [6, 7] : [k + 1] }));
  const say = (askZh: string, askEn: string, zh: string, en: string, ref: string, button: Text, mark: string) => ({ name: t(`“${askZh}”`, `“${askEn}”`), text: t(`神说：“${zh}”`, `God says, “${en}”`), refs: [ref], ask: button, mark });
  return {
    id: 'sodom-count', kind: 'sheet', w: 320, h: 222, art, labels, whole: true, asks: true,
    walk: t('跟亚伯拉罕一起问', 'Ask with Abraham'),
    title: t('假若城里有五十个义人', 'What if there are fifty?'),
    lead: t('亚伯拉罕为所多玛向神发问（创 18:23–33）。小人是他说到的义人。', 'Abraham asks God about Sodom (Genesis 18:23–33). The small figures are the righteous people he speaks of.'),
    facts: [
      say('假若那城里有五十个义人……', 'What if there are fifty righteous …?', '我若在所多玛城里见有五十个义人，我就为他们的缘故饶恕那地方的众人。', 'If I find in Sodom fifty righteous within the city, then I will spare the whole place for their sake.', 'Genesis 18:24-26', t('问：有五十个呢？', 'Ask: what if fifty?'), '50'),
      say('假若这五十个义人短了五个，你就因为短了五个毁灭全城吗？', 'Will you destroy all the city for lack of five?', '我在那里若见有四十五个，也不毁灭那城。', 'I will not destroy it if I find forty-five there.', 'Genesis 18:28', t('再问：少五个呢？', 'Ask: five fewer?'), '45'),
      say('假若在那里见有四十个怎么样呢？', 'What if there are forty found there?', '为这四十个的缘故，我也不做这事。', 'I will not do it for the forty’s sake.', 'Genesis 18:29', t('再问：四十个呢？', 'Ask: what if forty?'), '40'),
      say('假若在那里见有三十个怎么样呢？', 'What if there are thirty found there?', '我在那里若见有三十个，我也不做这事。', 'I will not do it if I find thirty there.', 'Genesis 18:30', t('再问：三十个呢？', 'Ask: what if thirty?'), '30'),
      say('假若在那里见有二十个怎么样呢？', 'What if there are twenty found there?', '为这二十个的缘故，我也不毁灭那城。', 'I will not destroy it for the twenty’s sake.', 'Genesis 18:31', t('再问：二十个呢？', 'Ask: what if twenty?'), '20'),
      say('我再说这一次，假若在那里见有十个呢？', 'I will speak just once more. What if ten are found there?', '为这十个的缘故，我也不毁灭那城。', 'I will not destroy it for the ten’s sake.', 'Genesis 18:32', t('再问：十个呢？', 'Ask: what if ten?'), '10'),
      { name: t('话说完了', 'The talk ends'), text: t('神和亚伯拉罕说完了话就走了。亚伯拉罕也回到自己的地方去了。', 'When God has finished speaking with Abraham, he goes his way. Abraham returns to his place.'), refs: ['Genesis 18:33'], ask: t('后来呢？', 'And then?'), mark: '…' },
    ],
  };
}

// ---------- four threads ----------
/** A thread that has come apart: a stub at each end, and loose strands that hang in the gap. */
function frayed(a: P, b: P): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy);
  const [nx, ny] = [-dy / len, dx / len];
  const on = (s: number, off: number): P => [a[0] + dx * s + nx * off, a[1] + dy * s + ny * off];
  const ends = (from: number, root: number, tip: number) => thread([on(from, 0), on((from + root) / 2, 1.4), on(root, 0)], { w: 3.4, taper: 0.15 })
    + [[-11, 0], [-4.4, 0.05], [3.4, 0.03], [10.4, -0.03]].map(([off, more]) => thread([on(root, 0), on(root + (tip - root) * 0.5, off * 0.35), on(tip + (tip > root ? more : -more), off)], { w: 1.5, taper: 0.7 })).join('');
  return ends(0, 0.26, 0.44) + ends(1, 0.76, 0.6);
}

export function bonds(): Sheet {
  const body = person();
  const me: P = [160, 148];
  const toGod: [P, P] = [[160, 84], [160, -4]];
  const toOther: [P, P] = [[172, 114], [256, 116]];
  const toGround: [P, P] = [[160, 152], [160, 212]];
  const pair = (n: number, whole: string, torn: string, hit: P[]) => `<g data-tap="${n}"><g data-whole="${n}">${whole}</g><g data-torn="${n}">${torn}</g><path class="hit" d="M${hit.map((p) => p.join(' ')).join('L')}"/></g>`;
  const loop: P[] = [[150, 108], [128, 88], [98, 82], [75, 98], [75, 124], [98, 138], [128, 132], [150, 120]];
  const leaf = (x: number, y: number, s: number) => at(x, y, ink([[0, 0], [-7, -5], [-5, -11], [0, -9], [3, -15], [7, -9], [11, -8], [8, -3], [0, 0]], 1.2) + ink([[0, 0], [3, -9]], 0.8), s);
  const art = [
    wash('shade', [[-4, 151], [60, 148], [160, 150], [250, 149], [324, 151], [324, 236], [240, 231], [150, 236], [70, 231], [-4, 235]], false, [0, 0]),
    ink([[-2, 150], [80, 148], [160, 150], [240, 148.6], [322, 150]], 1.6),
    ...[[24, 172], [60, 190], [98, 170], [214, 172], [290, 182], [40, 214], [104, 212], [262, 206], [300, 200]].map(([x, y]) => ink([[x, y], [x + 9, y - 0.6]], 1)),
    pair(1, thread([toGod[0], [161.4, 40], toGod[1]]), frayed(...toGod), toGod),
    pair(2, thread(loop), thread([[150, 108], [130, 90], [112, 84]], { taper: 0.1 }) + thread([[150, 120], [132, 131], [112, 136]], { taper: 0.1 })
      + ([[[112, 84], [100, 78], [88, 80]], [[112, 84], [100, 86], [90, 94]], [[112, 84], [104, 90], [102, 99]], [[112, 136], [100, 141], [88, 138]], [[112, 136], [100, 134], [92, 126]], [[112, 136], [106, 130], [105, 121]]] as P[][]).map((s) => thread(s, { w: 1.5, taper: 0.7 })).join('')
      + leaf(122, 149, 0.8) + leaf(136, 149, 0.8), loop),
    pair(3, thread([toOther[0], [214, 119], toOther[1]]), frayed(...toOther), toOther),
    pair(4, thread([toGround[0], [161, 180], toGround[1]]) + thread([[160, 208], [150, 218], [138, 222]], { w: 2 }) + thread([[160, 208], [171, 219], [183, 222]], { w: 2 }) + at(210, 149, oak(), 0.62), frayed(...toGround) + at(206, 149, thorn(), 0.95) + at(226, 149, thorn(), 0.75), toGround),
    at(...me, body, 2.5), at(268, 148, body, 2.4),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, n: number, side: Label['side'] = 'c'): Label => ({ x, y, text: t(zh, en), side, kind: 'person', facts: [n] });
  return {
    id: 'broken-bonds', kind: 'sheet', w: 320, h: 236, art, whole: true,
    labels: [
      word(160, 31, '神', 'God', 1, 'l'),
      word(32, 110, '自己', 'oneself', 2),
      word(250, 66, '另一个人', 'the other person', 3),
      word(160, 192, '土地', 'the ground', 4, 'r'),
    ],
    walk: t('点一根线，或按箭头', 'Tap a thread or an arrow'),
    title: t('四根线', 'Four threads'),
    lead: t('中间这个人连着四根线：神、自己、另一个人、土地。创世记 3 章里，每一根都散开了。', 'Four threads join the person in the middle to God, to oneself, to the other person and to the ground. In Genesis 3 each one frays.'),
    facts: [
      { name: t('和神', 'With God'), text: t('他们听见神的声音，就藏在园里的树木中。神呼唤那人：“你在哪里？”', 'They hear God’s voice and hide among the trees of the garden. God calls to the man, “Where are you?”'), refs: ['Genesis 3:8-9'] },
      { name: t('和自己', 'With oneself'), text: t('他们的眼睛明亮了，才知道自己赤身露体。他们用无花果树的叶子为自己编做裙子。', 'Their eyes are opened, and they know that they are naked. They sew fig leaves together to cover themselves.'), refs: ['Genesis 3:7'] },
      { name: t('和另一个人', 'With the other person'), text: t('神问那人有没有吃那树上的果子。那人说：“你所赐给我、与我同居的女人，她把那树上的果子给我，我就吃了。”', 'God asks the man if he has eaten from the tree. The man says, “The woman whom you gave to be with me, she gave me fruit from the tree, and I ate it.”'), refs: ['Genesis 3:11-12'] },
      { name: t('和土地', 'With the ground'), text: t('地受了咒诅，长出荆棘和蒺藜。人要终身劳苦，汗流满面，才能从地里得吃的。', 'The ground is cursed and grows thorns and thistles. The man will eat from it with much labor and sweat, all his life.'), refs: ['Genesis 3:17-19'] },
    ],
  };
}
