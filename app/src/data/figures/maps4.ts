// For the units on the divided kingdom and the exile: Elijah's road, the two kingdoms on one line of years.
import type { Label, Sheet as SheetFigure } from './types.ts';
import { arrow, at, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { ground, PLACE, sheet } from './geo.ts';
import { altar, jar, lamb } from './motifs.ts';
import { hills, put, t, TAP } from './maps.ts';

function elijah(): SheetFigure {
  const s = sheet(4, 4, 312, 32.35, 36.75, 28.1, 33.75);
  const G = (...p: P[]) => p.map(s.to);
  const { zarephath, jezreel, beersheba, sinai } = PLACE;
  // The brook runs down from the hills to the east. The knot stands a little way up it, clear of Jezreel.
  const cherith: P = [PLACE.cherith[0] + 0.12, PLACE.cherith[1] - 0.035];
  // The mountain is a long ridge, and the text does not say where on it Elijah stood. The knot is at the seaward end, clear of Jezreel.
  const carmel: P = [34.99, 32.76];
  const wild: P = [34.74, 30.9];
  const horeb: P = [sinai[0], sinai[1] + 0.02];
  const legs: [number, P[]][] = [
    [2, G(cherith, [35.5, 32.75], [35.42, 33.1], zarephath)],
    [3, G(zarephath, [35.2, 33.1], carmel)],
    [4, G(carmel, [35.16, 32.68], jezreel)],
    [5, G(jezreel, [35.27, 32.15], [35.14, 31.68], beersheba)],
    [6, G(beersheba, wild)],
  ];
  const forty = G(wild, [34.5, 30.25], [34.36, 29.5], horeb);
  // A raven with bread, 1 Kings 17:6.
  const raven = `<path class="ink" d="M-15 -9C-9 -16 -1 -17 6 -15C9 -20 16 -20 18 -15L25 -13L18 -11C16 -4 8 -1 0 -3L-9 -3L-19 2L-16 -5Z"/>` + wash('ochre', [[23, -12], [28, -16], [33, -13], [31, -8], [25, -8]]) + ink([[23, -12], [28, -16], [33, -13], [31, -8], [25, -8]], { w: 1.2, closed: true }) + ink([[3, -3], [2, 3]], 1.2) + ink([[7, -3.4], [8, 3]], 1.2);
  // The small cloud out of the sea and the rain, 1 Kings 18:44-45.
  const cloud = wash('shade', [[-16, -8], [-12, -17], [-2, -21], [9, -18], [17, -9], [2, -6]]) + ink([[-16, -7], [-19, -13], [-12, -17], [-7, -22], [2, -21], [7, -19], [14, -17], [18, -11], [15, -7], [0, -6], [-16, -7]], 1.5) + [-11, -3, 5, 12].map((x) => ink([[x, -2], [x - 3, 7]], 1.1)).join('');
  // The juniper tree, a bush of the desert, with the bread and the jar of water, 1 Kings 19:5-6.
  const broom = wash('shade', [[-17, -10], [-11, -23], [1, -28], [13, -21], [17, -9], [4, -5], [-8, -5]]) + [[-15, -13], [-10, -23], [-3, -28], [4, -28], [11, -22], [16, -12]].map(([x, y]) => ink([[0, 0], [x * 0.35, y * 0.5], [x, y]], 1.2)).join('')
    + [[-10, -13], [6, -16], [-2, -18], [12, -11]].map(([x, y]) => ink([[x - 3, y - 2], [x, y - 6]], 0.9)).join('') + at(24, 1, jar(), 0.55) + wash('ochre', [[31, 0], [33, -5], [40, -5], [42, 0]]) + ink([[31, 1], [33, -5], [40, -5], [42, 1], [31, 1]], 1.2);
  // The mountain and the cave, 1 Kings 19:9.
  const mountain = wash('shade', [[-34, 0], [-27, -11], [-21, -13], [-16, -27], [-9, -31], [-4, -24], [3, -37], [9, -35], [14, -22], [21, -20], [27, -8], [36, 0]], false)
    + ink([[-36, 1], [-31, -5], [-27, -12], [-21, -13], [-19, -21], [-15, -28], [-9, -31], [-6, -25], [-3, -25]], 1.6) + ink([[-6, -20], [-3, -25], [1, -36], [5, -38], [10, -34], [11, -26], [15, -21], [21, -20], [23, -12], [28, -7], [37, 1]], 1.7)
    + ink([[-10, -28], [-12, -20], [-8, -14]], 0.9) + ink([[6, -34], [3, -26], [6, -20], [3, -14]], 0.9) + ink([[-22, -10], [-19, -5]], 0.9) + ink([[17, -17], [15, -10], [19, -5]], 0.9)
    + `<path class="door" d="M-6.4 -5C-6 -9 -4 -10.6 -1.6 -10.2C1 -11 3 -8.4 2.6 -4.6C0 -3.6 -4 -4 -6.4 -5Z"/>`;
  const art = [
    ground('elijah-map', s, { rivers: ['jordan', 'jordanLower'], gap: 2.4 }),
    '<g clip-path="url(#elijah-map)">', hills(s, [[35.02, 31.9], [35.3, 31.85], [35.44, 32.95], [35.96, 31.7], [35.85, 31.2], [35.75, 30.6], [35.62, 30.1], [34.9, 30.45], [33.6, 29.75], [34.32, 28.75], [34.1, 30.1]]),
    at(...s.to([36.2, 32.02]), raven, 0.9), at(...s.to([35.78, 33.42]), jar(), 0.95), at(...s.to([33.55, 32.98]), cloud, 1), at(...s.to([33.75, 30.62]), broom, 0.9), at(...s.to([33.66, 29.0]), mountain, 0.72),
    ...legs.map(([n, l]) => step(n, thread(l, { w: 3 }) + (n === 6 ? '' : arrow(l, n === 4 ? 0.62 : 0.5, 6)))),
    step(7, stitches(forty) + arrow(forty, 0.5, 7)), '</g>',
  ].join('');
  const h = Math.ceil(s.y + s.h + 5);
  const lat = (v: number) => s.to([35, v])[1];
  return {
    id: 'elijah-road', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('以利亚去过的地方', 'Where Elijah went'),
    lead: t('列王纪上 17 到 19 章。针脚是去何烈山的四十昼夜。', '1 Kings 17 to 19. Stitches: the forty days and nights to Horeb.'),
    note: t('圣经没有写他走哪条路，线是示意。虚线圈表示位置不确定。基立溪在哪里不确定。和合本译作约旦河东边，图上用的就是河东的雅比斯谷，也有人在约旦河西边找它。以利亚离开撒勒法以后，先去见了亚哈（18:1-17），经文没有写在哪里。从迦密山去耶斯列以前，以利亚先到了基顺河边（18:40），图上没有画。经文也没有写他站在迦密山的哪一处，或者旷野里的那棵树在哪里。何烈山一般认为就是西奈山，它的位置有争议，图上用的是传统的地点。以利亚离开何烈山以后还去找了以利沙（19:19），图上没有画。', 'The Bible does not describe his roads, so the lines are only a sketch. A dashed ring marks a place whose site is uncertain. The site of the brook Cherith is uncertain. The Chinese Union Version says “east of the Jordan”, and the map uses Wadi Yabis on that side. Others look for it west of the Jordan. After Zarephath Elijah first met Ahab (18:1-17), and the text does not say where. Before he went from Mount Carmel to Jezreel, Elijah was at the brook Kishon (18:40). The map does not show this. The text also does not say where on Mount Carmel he stood, or where in the wilderness the tree was. Horeb is usually taken to be Mount Sinai. Its site is disputed, and the map uses the traditional one. After Horeb Elijah went and found Elisha (19:19), and the map does not show this.'),
    tasks: [
      { ask: t('以利亚逃命的时候，把仆人留在哪里？点一点。', 'Elijah ran for his life. Where did he leave his servant? Tap it.'), tap: 'Beersheba', refs: ['1 Kings 19:3'], view: [lat(32.75), lat(30.5)],
        yes: t('对，是别是巴。从那里起，他一个人走进旷野。', 'Yes, Beersheba. From there he went into the wilderness alone.'),
        no: t('不对。要找犹大的一座城，在耶斯列南边很远的地方。', 'is not the place. Look for a town in Judah, far south of Jezreel.') },
      { ask: t('他在哪里吃了喝了，然后走了四十昼夜？点一点。', 'Where did he eat and drink before he walked for forty days and nights? Tap it.'), tap: 'Wilderness', refs: ['1 Kings 19:4-8'], view: [lat(31.75), lat(30.05)],
        yes: t('对，是旷野。饼和水就放在他头旁。', 'Yes, the wilderness. The bread and the water were there beside his head.'),
        no: t('不对。要找针脚开始的地方。', 'is not the place. Look for the point where the stitches begin.') },
      { ask: t('哪一站是西顿的城？点一点。', 'Which stop was a town of Sidon? Tap it.'), tap: 'Zarephath', refs: ['1 Kings 17:9', '1 Kings 16:31'], view: [0, lat(32.05)],
        yes: t('对，是撒勒法。王后耶洗别的父亲就是西顿人的王。', 'Yes, Zarephath. The father of Queen Jezebel was king of the Sidonians.'),
        no: t('不对。要在图的最北边找。', 'is not the town. Look at the very top of the map.') },
    ],
    labels: [
      put(s, cherith, t('基立溪', 'Cherith'), { side: 'r', knot: true, facts: [1], unsure: true }),
      put(s, zarephath, t('撒勒法', 'Zarephath'), { side: 'l', knot: true, facts: [2] }),
      put(s, carmel, t('迦密山', 'Mount Carmel'), { side: 'l', knot: true, facts: [3], narrow: true }),
      put(s, jezreel, t('耶斯列', 'Jezreel'), { side: 'b', dx: -9, knot: true, facts: [4] }),
      put(s, beersheba, t('别是巴', 'Beersheba'), { side: 'l', knot: true, facts: [5] }),
      put(s, wild, t('旷野', 'Wilderness'), { side: 'r', knot: true, facts: [6], unsure: true }),
      put(s, horeb, t('何烈山？', 'Horeb?'), { side: 'r', knot: true, facts: [7], unsure: true }),
      put(s, [33.35, 32.0], t('地中海', 'Mediterranean'), { side: 'c', kind: 'water' }),
      put(s, [35.6, 31.45], t('死海', 'Dead Sea'), { side: 'r', kind: 'water' }),
    ],
    facts: [
      { name: t('基立溪', 'The brook Cherith'), text: t('神叫以利亚往东去，藏在溪旁。乌鸦早晚给他叼饼和肉来。后来溪水干了。', 'God tells Elijah to go east and hide here. Ravens bring him bread and meat, morning and evening. Later the brook dries up.'), refs: ['1 Kings 17:2-7'] },
      { name: t('撒勒法', 'Zarephath'), text: t('神差他到西顿的这座城，住在一个寡妇家里。坛内的面不减少，瓶里的油也不缺短。', 'God sends him to this town of Sidon, to the house of a widow. Her jar of meal does not run out, and her jar of oil does not fail.'), refs: ['1 Kings 17:8-16'] },
      { name: t('迦密山', 'Mount Carmel'), text: t('耶和华降下火来，烧尽了以利亚的祭物。后来有一小片云从海里上来，天就下了大雨。', 'Yahweh sends fire that burns up Elijah’s offering. Later a small cloud rises out of the sea, and heavy rain falls.'), refs: ['1 Kings 18:38', '1 Kings 18:44-45'] },
      { name: t('耶斯列', 'Jezreel'), text: t('亚哈坐车往耶斯列去，以利亚奔在他前头，直到城门。后来耶洗别打发人告诉以利亚，她要杀他。', 'Ahab rides here, and Elijah runs ahead of him to the entrance of the town. Then Jezebel sends word that she will kill Elijah.'), refs: ['1 Kings 18:45-46', '1 Kings 19:1-2'] },
      { name: t('别是巴', 'Beersheba'), text: t('以利亚逃命，到了犹大的别是巴，把仆人留在那里。从耶斯列到这里，直线大约 150 公里。', 'Elijah runs for his life to this town in Judah and leaves his servant here. It is about 150 km (95 miles) from Jezreel in a straight line.'), refs: ['1 Kings 19:3'] },
      { name: t('旷野', 'The wilderness'), text: t('他独自走了一日的路程，在一棵罗腾树下睡着了。天使两次叫他起来吃。', 'He goes on alone for a day and falls asleep under a juniper tree. An angel wakes him twice to eat.'), refs: ['1 Kings 19:4-7'] },
      { name: t('何烈山', 'Mount Horeb'), text: t('他走了四十昼夜，到了神的山，住在一个洞里。神在那里对他说话。', 'After forty days and nights he comes to God’s mountain and stays in a cave. God speaks to him there.'), refs: ['1 Kings 19:8-9'] },
    ],
  };
}

function kings(): SheetFigure {
  const y = (year: number) => 56 + (930 - year) * 0.82;
  const [L, R, M] = [120, 200, 160];
  const [split, fall, end, home] = [930, 722, 586, 538].map(y);
  const [elijah, amos, isaiah, micah, jeremiah] = [111, 181, 211, 213, 305];
  const line = (x: number, a: number, b: number, w = 3.8): string => thread([[x, a - 2], [x + 0.8, (a + b) / 2], [x, b + 1]], { w, taper: 0.12 });
  const both = (a: number, b: number) => line(L, a, b) + line(R, a, b);
  // One cord of two strands, which part in the year of the split.
  const strand = (k: 1 | -1, x: number): P[] => [[M + 3 * k, 4], [M - 3.4 * k, 17], [M + 3.4 * k, 31], [M - 3.4 * k, 45], [M, split - 1], [(M + x) / 2, split + 12], [x - 4 * k, split + 29], [x, split + 48]];
  const cut = split + 46;
  // Loose ends: the northern kingdom is gone.
  const loose = [[-9, 20], [-4, 26], [1, 23], [6, 27], [11, 18]].map(([dx, dy]) => thread([[L, fall + 2], [L + dx * 0.4, fall + dy * 0.5], [L + dx, fall + dy]], { w: 1.8 })).join('');
  const away: P[] = [[R, end], [170, end + 1], [136, end + 10], [126, (end + home) / 2 + 1], [137, home - 9], [170, home + 1], [R, home]];
  const crossing: P[] = [[R, amos - 26], [M + 16, amos - 25], [M - 16, amos - 6], [L, amos]];
  const art = [
    step(1, thread(strand(1, R), { w: 3.8, taper: 0.12 }) + thread(strand(-1, L), { w: 3.8, taper: 0.12 })),
    step(2, both(cut, elijah) + at(M - 6, elijah + 9, altar(), 0.8)),
    step(3, both(elijah, amos) + stitches(crossing, 2.2, 6, 4) + arrow(crossing, 0.74, 6) + at(M + 6, amos - 23, lamb(), 0.8)),
    step(4, both(amos, isaiah)), step(5, stitches([[M, micah], [L + 4, micah]], 1.8, 4, 4) + stitches([[M, micah], [R - 4, micah]], 1.8, 4, 4)),
    step(6, both(isaiah, fall) + loose), step(7, line(R, fall, jeremiah)), step(8, line(R, jeremiah, end) + ink([[R, end], [R + 0.7, (end + home) / 2], [R, home]], 1.1)),
    step(9, stitches(away, 2.8, 7, 5) + arrow(away, 0.44, 7) + arrow(away, 0.9, 7) + thread([[R, home], [R - 0.6, home + 16], [R + 0.6, home + 32]], { w: 1.5 })),
  ].join('');
  const h = Math.ceil(home + 36);
  const ring = (x: number, at: number, zh: string, en: string, o: Partial<Label>): Label => ({ x, y: at, text: t(zh, en), kind: 'place', knot: '\u00a0', ...o });
  const mark = '●';
  return {
    id: 'kings-line', kind: 'sheet', w: 320, h, art,
    walk: t('点名字、年份，或按箭头', 'Tap a name, a date or an arrow'),
    title: t('两个国，并排看', 'Two kingdoms side by side'),
    lead: t('从上往下看，每一年在图上一样长。', 'Read it from the top down. Every year has the same length on the page.'),
    note: t('四个年份都是大约的。先知旁边没有写年份。他们的位置照圣经提到的王来放，只是大概。弥迦画在中间，因为他讲到两国的京城。约主前 538 年以后的线表示回乡的人。主前 586 年以前，已经有许多人被掳到巴比伦（王下 24:14-16）。留下的人后来有许多去了埃及（王下 25:26）。图上没有画这两件事。那时还有别的先知，图上没有都写出来。', 'All four dates are approximate. The prophets have no dates here: they are placed by the kings whom the Bible names with them, so only roughly. Micah stands in the middle because he spoke about both capital cities. The line after about 538 BC stands for the people who came back. Many people had already been taken to Babylon before 586 BC (2 Kings 24:14-16). Many of those who were left later went to Egypt (2 Kings 25:26). The drawing shows neither. There were other prophets too, and the drawing does not show them all.'),
    tasks: [
      { ask: t('哪位先知从南方去北国？点一点。', 'Which prophet went from the south to the north? Tap him.'), tap: 'Amos', refs: ['Amos 7:12-15'], view: [split + 20, fall + 26],
        yes: t('对，是阿摩司。他本来是牧人。', 'Yes, Amos. He was a herdsman.'),
        no: t('不对。找从右到左的针脚。', 'is not the one. Look for the stitches from right to left.') },
      { ask: t('耶路撒冷被攻取的时候，哪一位先知在城里？点一点。', 'Which prophet was in Jerusalem when the city was taken? Tap him.'), tap: 'Jeremiah', refs: ['Jeremiah 38:28'], view: [fall - 30, home + 14],
        yes: t('对，是耶利米。他那时关在护卫兵的院中。', 'Yes, Jeremiah. He was held in the court of the guard.'),
        no: t('不对。找离约主前 586 年最近的名字。', 'is not the one. Look for the name nearest to about 586 BC.') },
      { ask: t('哪一年北国灭亡？点一点。', 'When did the northern kingdom fall? Tap the date.'), tap: 'About 722 BC', refs: ['2 Kings 17:6', '2 Kings 25:8-11'], view: [amos - 16, jeremiah + 16],
        yes: t('对。南边的犹大又过了一百三十多年才灭亡。', 'Yes. Judah, in the south, stood for more than 130 years after that.'),
        no: t('不对。找左边红线断开的地方。', 'is not the answer. Look where the red line on the left ends.') },
    ],
    labels: [
      { x: M + 10, y: 24, text: t('大卫、所罗门', 'David, Solomon'), side: 'r', kind: 'note' },
      ring(M, split, '约主前 930 年', 'About 930 BC', { side: 'r', facts: [1] }),
      { x: L - 2, y: split + 14, text: t('以色列', 'Israel'), side: 'l', kind: 'place', facts: [1] },
      { x: R + 6, y: split + 31, text: t('犹大', 'Judah'), side: 'r', kind: 'place', facts: [1] },
      ring(L, elijah, '以利亚', 'Elijah', { side: 'l', facts: [2] }),
      ring(L, amos, '阿摩司', 'Amos', { side: 'l', facts: [3] }),
      ring(R, isaiah, '以赛亚', 'Isaiah', { side: 'r', facts: [4] }),
      ring(M, micah, '弥迦', 'Micah', { side: 'b', facts: [5] }),
      ring(L, fall, '约主前 722 年', 'About 722 BC', { side: 'l', facts: [6] }),
      ring(R, jeremiah, '耶利米', 'Jeremiah', { side: 'r', facts: [7] }),
      ring(R, end, '约主前 586 年', 'About 586 BC', { side: 'r', facts: [8] }),
      ring(R, home, '约主前 538 年', 'About 538 BC', { side: 'r', facts: [9] }),
      { x: 121, y: (end + home) / 2, text: t('在巴比伦', 'In Babylon'), side: 'l', kind: 'note' },
    ],
    facts: [
      { mark, name: t('约主前 930 年', 'About 930 BC'), text: t('所罗门死后，一国分成两国。北边叫以色列。南边叫犹大，仍由大卫家作王。', 'After Solomon dies, one kingdom becomes two. The north is called Israel. The south is called Judah and keeps the kings of David’s house.'), refs: ['1 Kings 12:19-20'] },
      { mark, name: t('以利亚', 'Elijah'), text: t('他在北国对亚哈王说：“这几年我若不祷告，必不降露，不下雨。”', 'In the north he tells King Ahab that no rain will fall for years, except at his word.'), refs: ['1 Kings 17:1'] },
      { mark, name: t('阿摩司', 'Amos'), text: t('他是南方提哥亚的牧人。神选召他去北国，向以色列说预言。', 'He is a herdsman from Tekoa in the south. God sends him to the north to prophesy to Israel.'), refs: ['Amos 1:1', 'Amos 7:12-15'] },
      { mark, name: t('以赛亚', 'Isaiah'), text: t('他说预言，论到犹大和耶路撒冷。那时先后有四个王在犹大作王。', 'He prophesies about Judah and Jerusalem, in the days of four kings of Judah.'), refs: ['Isaiah 1:1'] },
      { mark, name: t('弥迦', 'Micah'), text: t('他的话论到两座京城：北国的撒马利亚和南国的耶路撒冷。', 'His message is about both capital cities: Samaria in the north and Jerusalem in the south.'), refs: ['Micah 1:1'] },
      { mark, name: t('约主前 722 年', 'About 722 BC'), text: t('亚述王攻取撒马利亚，把以色列人掳到亚述。北国灭亡。', 'The king of Assyria takes Samaria and carries Israel away to Assyria. The northern kingdom ends.'), refs: ['2 Kings 17:5-6'] },
      { mark, name: t('耶利米', 'Jeremiah'), text: t('从约西亚王的日子起，直到耶路撒冷人被掳的时候，神的话临到他。', 'God’s word comes to him from the days of King Josiah until the people of Jerusalem are carried away.'), refs: ['Jeremiah 1:1-3'] },
      { mark, name: t('约主前 586 年', 'About 586 BC'), text: t('巴比伦人攻取耶路撒冷，把许多人掳走。细线是留下来种地的穷人。', 'The Babylonians take Jerusalem and carry many people away. The thin line stands for the poor who are left to work the land.'), refs: ['2 Kings 25:1-12'] },
      { mark, name: t('约主前 538 年', 'About 538 BC'), text: t('波斯王塞鲁士下诏，准许被掳的人回耶路撒冷。', 'Cyrus, king of Persia, lets the exiles go back to Jerusalem.'), refs: ['Ezra 1:1-3'] },
    ],
  };
}

export const dividedMaps = () => [elijah(), kings()];
