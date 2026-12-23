// Two drawings for lessons on Acts and Philemon: a speech that is followed turn by turn, and a letter that is
// opened fold by fold. God is never drawn. People have no faces.
import type { Figure, Label, Sheet, Text } from './types.ts';
import { arrow, at, dot, ink, step, thread, wash, type P } from './pen.ts';
import { altar, star } from './motifs.ts';
import { BODY, calling, edges, flip, oval, person, solid } from './acts-kit.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
/** A flat colour with straight sides and a pen edge. */
const box = (cls: 'paper' | 'shade' | 'ochre' | 'water', pts: P[], w = 1.4) => wash(cls, pts, false, [0, 0]) + edges([...pts, pts[0]], w);

// ==================== Paul in Athens ====================
/** Paul, facing right, with one hand up. */
const speaker = () => solid([[-9, 0], [-8, -16], [-7, -31], [-3, -36], [3, -36], [7, -31], [8, -16], [9, 0], [0, 1]]) + dot(0, -42, 5.6) + ink([[5, -31], [13, -36], [18, -45]], { w: 3.6, taper: 0.15 }) + ink([[-6, -30], [-10, -20], [-6, -13]], { w: 3.4, taper: 0.15 });
const seated = () => solid([[-6, 0], [-6, -7], [-3.4, -12.6], [0, -14], [3.4, -12.6], [6, -7], [6, 0], [0, 1]]) + dot(0, -17.2, 3);
/** Someone who waves the speaker away and turns the back on him. */
const mocker = () => person() + ink([[-2.4, -14.4], [-8, -13.4], [-12, -18]], { w: 1.9, taper: 0.2 }) + ink([[2.4, -14], [6, -9], [2.6, -6]], { w: 1.8, taper: 0.2 });
const world = () => {
  const rim = oval(0, 0, 27, 25, 0, 350, 30);
  return wash('water', rim, true, [0, 0]) + wash('ochre', [[-26.4, 5], [-16, -7], [-8, 1], [2, -11], [13, 2], [19, -4], [26.4, 4], [22, 14], [6, 9], [-8, 12], [-22, 14]], false, [0, 0])
    + ink([[-26.4, 5], [-16, -7], [-8, 1], [2, -11], [13, 2], [19, -4], [26.4, 4]], 1.4) + ink([[-22, 14], [-8, 12], [6, 9], [22, 14]], 1) + ink([[-10, 18], [-4, 16.6], [2, 18], [8, 16.6]], 1)
    + ink(oval(0, 0, 27, 25, 0, 360, 30), { w: 1.7, taper: 0 }) + dot(-9, -14.4, 3.4, 'wash ochre') + ink(oval(-9, -14.4, 3.4, 3.4, 0, 350, 10), 0.9) + star(10, -16, 2) + star(3, -19.6, 1.6) + ink([[8, 6], [8, 1]], 1.2) + dot(8, -0.6, 2.4);
};
const statue = () => box('shade', [[-9, 0], [9, 0], [9, -7], [-9, -7]], 1.3) + box('shade', [[-6.6, -7], [6.6, -7], [6.6, -10], [-6.6, -10]], 1.1) + [solid(BODY.map(([x, y]): P => [x * 1.16, y * 1.16 - 9]), 'wash shade'), ink(BODY.map(([x, y]): P => [x * 1.16, y * 1.16 - 9]), { w: 1.3, closed: true }), dot(0, -33.4, 4), dot(0, -33.4, 3, 'wash shade')].join('') + ink([[-2, -25], [-1, -15]], 0.8) + ink([[2, -26], [2.4, -14]], 0.8) + ink([[3, -27], [8, -29], [8.4, -36]], 1.6);
const poem = () => box('paper', [[-10, -26], [10, -26], [10, -2], [-10, -2]]) + ink([[-12, -27], [12, -26.6]], { w: 3.4, taper: 0.05 }) + ink([[-12, -1], [12, -1.4]], { w: 3.4, taper: 0.05 }) + [-21, -16.6, -12.2, -7.8].map((y, i) => ink([[-6.4, y], [6 - (i % 2) * 3, y + 0.3]], 1)).join('');
const cave = () => wash('ochre', [[-28, 0], [-26, -14], [-15, -28], [2, -32], [18, -25], [27, -10], [29, 0]], false, [0, 0]) + ink([[-28, 0], [-26, -14], [-15, -28], [2, -32], [18, -25], [27, -10], [29, 0]], 1.8)
  + '<path class="door" d="M-12 0L-12 -10Q-11 -21 -2 -21Q7 -21 8 -10L8 0Z"/>' + wash('shade', oval(18, -9.6, 9.4, 9.6, 0, 340, 16), true, [0, 0]) + ink(oval(18, -9.6, 9.4, 9.6, 0, 360, 18), { w: 1.6, taper: 0 }) + ink([[13, -11], [17, -13]], 0.9) + ink([[-20, -12], [-18, -17]], 0.9);

export function athens(): Sheet {
  // The speech is one thread: out from Paul, along the top, back along the second row and down to the hearers.
  const [A, B, G] = [54, 126, 207];
  const seg = (...pts: P[]) => thread(pts, { w: 3, taper: 0.06 });
  const art = [
    ink([[-4, G + 1], [90, G + 2], [200, G + 0.6], [324, G + 2]], 1.6),
    wash('shade', [[4, G], [10, G - 14], [22, G - 21], [46, G - 21], [58, G - 13], [64, G]], false, [0, 0]) + ink([[4, G], [10, G - 14], [22, G - 21], [46, G - 21], [58, G - 13], [64, G]], 1.7) + ink([[20, G - 10], [28, G - 13]], 0.9), at(33, G - 20, speaker()),
    step(1, seg([51, G - 66], [40, G - 82], [20, G - 92], [9, 104], [10, 72], [24, A + 7], [54, A + 8]) + at(54, A, box('ochre', [[-22, 0], [22, 0], [22, -7], [-22, -7]]) + box('ochre', [[-17, -7], [17, -7], [17, -36], [-17, -36]]) + box('ochre', [[-20, -36], [20, -36], [20, -42], [-20, -42]]) + [-29, -23.6, -18.2, -12.8].map((y, i) => ink([[-11 + (i % 2) * 2, y], [11 - (i % 3) * 2, y + 0.4]], 1.2)).join(''))),
    step(2, seg([54, A + 8], [104, A + 7], [160, A + 8]) + at(160, A - 27, world(), 0.98)),
    step(3, seg([160, A + 8], [216, A + 7], [264, A + 8]) + at(264, A, [-33, -11, 11, 33].map((x, i) => at(x, i % 3 ? -11 : -8, calling(), 1)).join('') + [-23, 0, 23].map((x) => at(x, 1, calling(), 1.12)).join(''))),
    step(4, seg([264, A + 8], [298, A + 9], [313, A + 28], [312, B - 8], [298, B + 7], [264, B + 8]) + at(246, B, poem(), 1.25) + at(284, B, statue(), 1.02)),
    step(5, seg([264, B + 8], [214, B + 7], [168, B + 8]) + at(162, B, person(), 1.3) + thread([[182, B - 6], [192, B - 20], [184, B - 36], [166, B - 41], [148, B - 36], [139, B - 22], [140, B - 9]], { w: 2.4, taper: 0.2 }) + arrow([[139, B - 22], [139.4, B - 14], [141, B - 7]], 1, 8)),
    step(6, seg([168, B + 8], [120, B + 7], [76, B + 8]) + at(80, B, cave())),
    step(7, seg([76, B + 8], [66, B + 13], [72, B + 24], [94, B + 30], [140, B + 31], [200, B + 30], [250, B + 31], [268, B + 35]) + [[92, 100], [180, 186], [260, 272]].map(([x, to]) => { const p: P[] = [[x, B + 30], [x + 3, B + 36], [to, B + 45]]; return seg(...p) + arrow(p, 1, 7); }).join('')
      + at(84, G + 1, person(), 1.35) + at(104, G + 3, person(), 1.3) + at(119, G - 1, person(), 1.1)
      + at(166, G + 2, flip(seated()), 1.4) + at(186, G - 1, flip(seated()), 1.35) + at(204, G + 3, flip(seated()), 1.4)
      + at(254, G + 1, flip(mocker()), 1.3) + at(274, G - 1, flip(mocker()), 1.15) + at(294, G + 3, flip(mocker()), 1.35)),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, ...facts: number[]): Label => ({ x, y, text: t(zh, en), side: 'c', bare: true, facts });
  const group = (x: number, zh: string, en: string): Label => ({ x, y: G + 28, text: t(zh, en), side: 'c', kind: 'note', facts: [7] });
  return {
    id: 'athens-speech', kind: 'sheet', w: 320, h: 260, whole: true, asks: true, art,
    labels: [word(54, 40, '坛', 'the altar', 1), word(160, 40, '世界', 'the world', 2), word(264, 40, '万族的人', 'every nation', 3), word(264, 126, '诗和雕像', 'a poem and a statue', 4), word(162, 126, '转过来', 'turning round', 5), word(80, 126, '空的坟墓', 'an empty tomb', 6), group(97, '信了', 'believe'), group(188, '再听', 'hear again'), group(274, '讥诮', 'mock')],
    walk: t('跟着保罗的话走', 'Follow Paul’s speech'),
    title: t('保罗在雅典讲话', 'Paul speaks in Athens'),
    lead: t('红线是保罗的话。他从雅典人看得见的东西讲起。', 'The red thread is Paul’s speech. He begins with something that the Athenians can see.'),
    note: t('经文没有描写亚略巴古的样子，也没有说有多少人听。坛、诗卷、雕像和听的人是什么样子，都是猜的。信了的人画在保罗旁边，因为经文说他们贴近他。空的坟墓代表“从死里复活”，保罗在这里没有提到坟墓。天、地、海的圆图只是代表世界。', 'The text does not describe the Areopagus or say how many people listened. The look of the altar, the poem, the statue and the hearers is a guess. Those who believe stand beside Paul, because the text says that they joined him. The empty tomb stands for “raised from the dead”; Paul does not mention a tomb here. The round picture with sky, land and sea only stands for the world.'),
    facts: [
      { name: t('一座坛', 'An altar'), text: t('“遇见一座坛，上面写着‘未识之神’。”保罗要把这位神告诉他们。', '“I also found an altar with this inscription: ‘TO AN UNKNOWN GOD.’” Paul will tell them about him.'), refs: ['Acts 17:23'], ask: t('从哪里讲起？', 'Where does he begin?') },
      { name: t('造万物的神', 'The God who made all'), text: t('神创造宇宙和其中万物，不住人手所造的殿。他将生命、气息赐给万人。', 'God made the world and all things in it. He does not live in temples made with hands. He gives life and breath to all.'), refs: ['Acts 17:24-25'], ask: t('他是谁？', 'Who is he?') },
      { name: t('离人不远', 'Not far away'), text: t('神造出万族的人，要叫他们寻求他。“其实他离我们各人不远。”', 'God made every nation, so that they should seek him, “though he is not far from each one of us.”'), refs: ['Acts 17:26-27'], ask: t('他在哪里？', 'Where is he?') },
      { name: t('他们的诗人', 'Their own poets'), text: t('有诗人说：“我们也是他所生的。”保罗说，所以神不像人雕刻的金、银、石。', 'Some of their poets say, “For we are also his offspring.” So, Paul says, God is not like gold, silver or stone carved by people.'), refs: ['Acts 17:28-29'], ask: t('诗人怎么说？', 'What do poets say?') },
      { name: t('要悔改', 'Repent'), text: t('神如今吩咐各处的人都要悔改。', 'God now commands that all people everywhere should repent.'), refs: ['Acts 17:30'], ask: t('神吩咐什么？', 'God’s command') },
      { name: t('从死里复活', 'Raised from the dead'), text: t('神定了日子，要借着他所设立的人按公义审判天下，并且叫他从死里复活。', 'God has set a day to judge the world in righteousness by the man he has appointed. He raised him from the dead.'), refs: ['Acts 17:31'], ask: t('为什么是现在？', 'Why now?') },
      { name: t('三种回答', 'Three answers'), text: t('有人讥诮，有人要再听。有几个人信了，其中有丢尼修和一个妇人大马哩。', 'Some mock. Others want to hear him again. Some believe, among them Dionysius and a woman named Damaris.'), refs: ['Acts 17:32-34'], ask: t('他们怎么说？', 'What do they say?') },
    ],
  };
}

// ==================== the letter to Philemon ====================
export function letter(): Sheet {
  const [X, TOP, F, G] = [160, 16, 28, 232];
  /** One fold of the letter: a picture on the left and lines of writing on the right. */
  const fold = (n: number, picture: string) => {
    const y = TOP + (n - 1) * F;
    const side = n % 2 ? 0 : 2.4;
    const pts: P[] = [[X - 52 + side, y], [X + 52 - side, y], [X + 52 - 2.4 + side, y + F], [X - 52 + 2.4 - side, y + F]];
    return step(n, `<g class="a6-f" style="transform-origin:${X}px ${y}px">${wash(n % 2 ? 'paper' : 'shade', pts, false, [0, 0])}${edges([...pts, pts[0]], 1.4)}${at(X - 28, y + F - 4, picture)}${[7, 12.4, 17.8, 23].map((d, i) => ink([[X - 2, y + d], [X + 42 - ((i * 7 + n * 5) % 13), y + d + 0.4]], 1)).join('')}</g>`);
  };
  const small = (x: number, s = 0.82) => at(x, 0, person(), s);
  const hands = small(-8) + ink([[-6, -12], [2, -13], [9, -15.6]], { w: 1.8, taper: 0.2 }) + ink([[-6, -10], [2, -10.4], [9, -12]], { w: 1.8, taper: 0.2 });
  const heart = small(-7, 0.9) + solid([[9, 0], [2, -7.4], [2.4, -12.6], [6, -14], [9, -10.8], [12, -14], [15.6, -12.6], [16, -7.4]], 'thread');
  const brothers = small(-7, 0.86) + small(7, 0.86) + ink([[-5, -12], [0, -9], [5, -12]], { w: 1.8, taper: 0.1 });
  const bill = [-15, -9.6, -4.2].map((y, i) => ink([[-13, y], [6 - i * 2, y + 0.4]], 1.4) + dot(12, y, 1.7)).join('');
  const bed = box('ochre', [[-15, -4], [15, -4], [15, -9], [-15, -9]], 1.2) + ink([[-14, 0], [-14, -14]], 2) + ink([[14, 0], [14, -9]], 2) + solid([[-12, -9], [-11, -12.6], [-5, -12.6], [-4, -9]]);
  const sends = at(-14, 0, person(), 0.78) + at(14, 0, '<path class="ink" d="M-7 0L-7 -10L0 -16L7 -10L7 0Z"/>') + thread([[-9, -8], [-2, -11], [4, -9]], { w: 2, taper: 0.2 });
  // Paul in prison: a wall with a barred window, and a chain from his wrist.
  const prison = box('shade', [[4, 82], [88, 82], [88, G], [4, G]], 1.7) + '<path class="door" d="M56 98L76 98L76 118L56 118Z"/>' + [62.6, 69.4].map((x) => ink([[x, 97], [x, 119]], { w: 1.8, taper: 0 }).replace('class="ink"', 'class="wash shade"')).join('')
    + at(38, G - 2, solid([[-17, 0], [-16, -12], [-10, -30], [-3, -36], [5, -34], [10, -22], [22, -11], [24, 0], [0, 1]]) + dot(-1, -43, 6.4) + ink([[5, -30], [16, -24], [25, -26]], { w: 4, taper: 0.15 }))
    + [[63, 209], [66, 214.4], [69.4, 219.6], [73.6, 223.6], [79, 225.4]].map(([x, y], i) => ink(oval(x, y, 3.2, i % 2 ? 1.7 : 2.6, 0, 340, 9), 1)).join('') + dot(85, 225, 2.6);
  // Philemon at the door of his house; the church that meets there stands inside.
  const home = box('ochre', [[230, 104], [316, 104], [316, G], [230, G]], 1.7) + ink([[224, 101], [320, 100.4]], { w: 6, taper: 0.03 }) + '<path class="door" d="M262 232L262 160L308 160L308 232Z"/>'
    + [[271, 202], [285, 198], [299, 202]].map(([x, y]) => `<g style="opacity:.92">${at(x, y + 24, person(), 1.2).replace(/class="ink"/g, 'style="fill:#cbb48c"')}</g>`).join('')
    + at(246, G, solid([[-10, 0], [-9, -18], [-8, -36], [-3, -42], [3, -42], [8, -36], [9, -18], [10, 0], [0, 1]]) + dot(0, -48.6, 6.2) + ink([[-6, -36], [-12, -26], [-7, -18]], { w: 3.8, taper: 0.15 }));
  const css = '<style>@media screen and (prefers-reduced-motion:no-preference){.is-walking.is-live [data-step]:not(.is-ahead)>.a6-f{animation:a6-f .7s ease-out both}}@keyframes a6-f{0%{transform:scaleY(.04)}100%{transform:none}}</style>';
  const art = [
    css, ink([[-4, G + 1], [110, G + 2], [220, G + 1], [324, G + 2]], 1.6), prison, home,
    // The letter while it is still folded and tied.
    `<g data-gone="1" class="a6-shut">${box('paper', [[X - 30, 44], [X + 30, 44], [X + 30, 78], [X - 30, 78]], 1.6)}${ink([[X - 29, 55], [X + 29, 55.6]], 0.9)}${ink([[X - 29, 67], [X + 29, 66.6]], 0.9)}${thread([[X - 4, 42], [X - 3, 80]], { w: 2.4, taper: 0 })}${thread([[X - 32, 60], [X + 32, 61]], { w: 2.4, taper: 0 })}${dot(X - 3.4, 60.6, 5.4)}</g>`,
    '<style>@media print{.a6-shut{display:none}}@media screen{.is-live .a6-shut.is-gone{opacity:0;transition:none}.a6-shut:not(.is-live *){display:none}}</style>',
    fold(1, sends), fold(2, hands), fold(3, heart), fold(4, brothers), fold(5, bill), fold(6, bed),
    step(3, thread([[92, G + 5], [120, G + 4], [150, G + 6], [180, G + 4.6], [222, G + 5]], { w: 3, taper: 0.2 }) + arrow([[190, G + 4.6], [206, G + 5], [224, G + 5]], 1, 9) + at(196, G, person(), 1.75)),
    step(5, thread([[X - 45, TOP + 4.5 * F], [104, TOP + 4.5 * F], [84, 158], [66, 196]], { w: 2.8, taper: 0.2 }) + arrow([[80, 158], [72, 180], [66, 197]], 1, 8)),
  ].join('');
  const word = (x: number, n: number, zh: string, en: string): Label => ({ x, y: TOP + (n - 0.5) * F, text: t(zh, en), side: 'c', bare: true, facts: [n] });
  const name = (x: number, y: number, zh: string, en: string, ...facts: number[]): Label => ({ x, y, text: t(zh, en), side: 'c', kind: 'note', facts });
  return {
    id: 'philemon-letter', kind: 'sheet', w: 320, h: 244, whole: true, asks: true, art,
    labels: [name(46, 62, '保罗', 'Paul', 1, 5), name(272, 76, '腓利门', 'Philemon', 1), name(138, 211, '阿尼西谋', 'Onesimus', 3), word(X, 2, '求你', 'I beg you'), word(X, 4, '亲爱的兄弟', 'a beloved brother'), word(X, 6, '住处', 'a guest room')],
    walk: t('一折一折打开信', 'Open the letter fold by fold'),
    title: t('给腓利门的信', 'The letter to Philemon'),
    lead: t('这封信很短，只有 25 节。谁写给谁？讲的是谁？', 'This letter is short: 25 verses. Who writes to whom, and about whom?'),
    note: t('信没有写腓利门怎样做，所以图上阿尼西谋站在门外。信没有写读信的时候他在不在场，也没有写他自己愿意怎样。监牢、房子和信的样子都是猜的。罗马帝国的奴仆是主人的财产，这是残酷的恶。这封信没有叫今天受人控制的人回到那人那里去。', 'The letter does not tell what Philemon did, so in the drawing Onesimus stands outside the door. It does not say if he was there when it was read, or what he himself wanted. The look of the prison, the house and the letter is a guess. In the Roman Empire a slave was the property of an owner. This was a cruel evil. The letter does not tell people today who are held by someone to go back to that person.'),
    facts: [
      { name: t('谁写给谁', 'Who writes to whom'), text: t('保罗为基督耶稣被囚。他和提摩太写信给腓利门、亚腓亚、亚基布，和在腓利门家里的教会。', 'Paul is a prisoner of Christ Jesus. He and Timothy write to Philemon, Apphia, Archippus and the church in Philemon’s house.'), refs: ['Philemon 1:1-2'], ask: t('打开信', 'Open the letter') },
      { name: t('保罗求他', 'Paul begs'), text: t('保罗说，他能放胆吩咐腓利门，但宁可凭着爱心求他。', 'Paul says that he could command Philemon, but for love’s sake he would rather beg.'), refs: ['Philemon 1:8-9'], ask: t('再打开', 'Next fold') },
      { name: t('为谁求', 'For whom'), text: t('他为阿尼西谋求，称他为自己的儿子，又说：“他是我心上的人。”他打发阿尼西谋回去。', 'He begs for Onesimus. He calls him “my child” and “my own heart.” He is sending him back.'), refs: ['Philemon 1:10-12'], ask: t('再打开', 'Next fold') },
      { name: t('亲爱的兄弟', 'A beloved brother'), text: t('“不再是奴仆，乃是高过奴仆，是亲爱的兄弟。”收纳他，如同收纳保罗一样。', '“No longer as a slave, but more than a slave, a beloved brother.” Receive him as you would receive Paul.'), refs: ['Philemon 1:16-17'], ask: t('再打开', 'Next fold') },
      { name: t('归在我的帐上', 'Put it to my account'), text: t('他若亏负过腓利门，或欠他什么，保罗亲笔写着：“我必偿还。”', 'If he has wronged Philemon or owes him anything, Paul writes with his own hand, “I will repay it.”'), refs: ['Philemon 1:18-19'], ask: t('再打开', 'Next fold') },
      { name: t('预备住处', 'A guest room'), text: t('保罗深信腓利门所行的必过于保罗所说的。他请腓利门预备住处，盼望能去。', 'Paul trusts that Philemon will do even more than Paul says. He asks for a guest room, for he hopes to come.'), refs: ['Philemon 1:21-22'], ask: t('最后一折', 'The last fold') },
    ],
  };
}

export const acts6 = (): Figure[] => [athens(), letter()];
