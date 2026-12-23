// For the unit on the exile: Jonah's way down and up again, and the roads home from Babylon.
import type { Label, Sheet as SheetFigure } from './types.ts';
import { arrow, at, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { ground, PLACE, sheet } from './geo.ts';
import { hill } from './motifs.ts';
import { put, t, TAP } from './maps.ts';

/** A picture from the side, west on the left: the land, the sea and what lies under it. */
function jonah(): SheetFigure {
  const [w, h] = [320, 336];
  const [start, joppa, ship, sea, fish, shore, nineveh, tarshish]: P[] = [[196, 60], [160, 91], [96, 126], [80, 180], [120, 262], [262, 176], [272, 66], [28, 88]];
  const solid = (cls: string, pts: P[]) => wash(cls as 'ochre', pts, true, [0, 0]);
  const water: P[] = [[-6, 104], [60, 101], [120, 104], [160, 101], [184, 126], [218, 156], [262, 202], [290, 262], [290, 340], [120, 344], [-6, 340]];
  const legs: [number, P[]][] = [
    [2, [start, [182, 72], joppa]],
    [3, [joppa, [136, 100], [114, 108], ship]],
    [4, [ship, [83, 150], sea]],
    [5, [sea, [82, 214], [95, 244], fish]],
    [6, [fish, [180, 268], [226, 232], shore]],
    [7, [shore, [300, 138], [306, 98], nineveh]],
  ];
  const sent: P[] = [start, [216, 42], [248, 44], nineveh];
  const away: P[] = [[82, 116], [58, 99], tarshish];
  const boat = wash('ochre', [[-27, -9], [27, -10], [18, 4], [-19, 4]], false) + ink([[-30, -12], [-20, 3], [0, 5], [19, 3], [29, -14]], 1.7) + ink([[-29, -9], [0, -7.6], [27, -10]], 1.4) + ink([[1, -8], [0.6, -28], [1, -46]], 1.6)
    + wash('paper', [[2, -43], [19, -34], [22, -20], [3, -16]], true) + ink([[1, -44], [16, -38], [23, -20], [2, -15]], 1.4);
  const big = wash('shade', [[-66, 2], [-48, -23], [-10, -33], [36, -24], [62, -5], [40, 20], [-8, 29], [-46, 21]]) + ink([[62, -5], [40, -23], [0, -33], [-42, -26], [-68, 0], [-44, 22], [-4, 30], [38, 21], [62, -5]], 1.8)
    + ink([[60, -6], [76, -13], [88, -29], [84, -4], [90, 16], [76, 5], [60, -4]], 1.8) + ink([[-66, 5], [-54, 7], [-46, 4]], 1.4) + dot(-49, -7, 2.1) + ink([[-34, -18], [-28, -2], [-34, 14]], 1.2) + ink([[-4, -33], [8, -45], [20, -30]], 1.5);
  const city = wash('ochre', [[-20, 0], [-20, -20], [20, -20], [20, 0]], false) + ink([[-21, 0], [-20, -12], [-20, -21]], 1.5) + ink([[21, 0], [20, -12], [20, -21]], 1.5)
    + ink([[-22, -21], [-22, -26], [-15, -26], [-15, -21], [-8, -21], [-8, -26], [0, -26], [0, -21], [8, -21], [8, -26], [15, -26], [15, -21], [22, -21]], 1.3) + `<path class="door" d="M-5 0C-6 -14 6 -14 5 0Z"/>` + ink([[-25, 0.6], [0, 1], [25, 0.4]], 1.4);
  const wave = (x: number, y: number, k = 1) => at(x, y, ink([[-13, 0], [-7, -3.4], [0, 0], [7, -3.4], [13, 0]], 1.1), k);
  const root = (x: number, tall: number) => wash('shade', [[x - 30, h], [x - 12, h - tall * 0.7], [x, h - tall], [x + 14, h - tall * 0.6], [x + 32, h]], false) + ink([[x - 31, h], [x - 13, h - tall * 0.7], [x, h - tall], [x + 13, h - tall * 0.62], [x + 33, h]], 1.5);
  const art = [
    `<clipPath id="jonah-page"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath><g clip-path="url(#jonah-page)">`,
    solid('water', water),
    wash('paper', [[160, 101], [177, 84], [196, 72], [236, 66], [272, 70], [300, 64], [330, 66], [330, 346], [277, 346], [276, 338], [270, 262], [250, 202], [218, 156], [184, 126]], true, [0, 0]),
    ink([[160, 101], [177, 84], [196, 72], [236, 66], [272, 70], [300, 64], [324, 66]], 1.5), ink([[-4, 104], [60, 101], [120, 104], [160, 101]], 1.4), ink([[160, 101], [184, 126], [218, 156], [250, 202], [270, 262], [276, 338]], 1.6),
    wash('ochre', [[-8, 106], [-8, 86], [12, 84], [30, 96], [38, 106]]), ink([[-4, 85], [12, 83], [30, 95], [39, 105]], 1.5),
    wave(60, 122), wave(150, 146), wave(40, 150, 0.9), wave(176, 176, 0.9), wave(30, 208, 0.8),
    // The great wind, 1:4.
    ink([[62, 38], [82, 32], [104, 37], [112, 28], [103, 23]], 1.3), ink([[72, 51], [88, 47], [106, 50]], 1.1), ink([[126, 44], [144, 39], [158, 43], [163, 36], [156, 32]], 1.2),
    root(40, 38), root(94, 24), root(196, 40), root(243, 22),
    at(238, 130, hill()), at(274, 128, hill()), at(250, 152, hill()), at(306, 232, hill()), at(290, 262, hill()),
    at(298, 60, city, 0.92), at(100, 103, boat), at(136, 262, big, 0.98),
    step(1, stitches(sent, 2.6, 6, 4) + arrow(sent, 0.55, 6)),
    ...legs.map(([n, l]) => step(n, (n === 3 ? stitches(away, 2.6, 6, 4) + arrow(away, 0.66, 6) : '') + thread(l, { w: 3.2 }) + arrow(l, n === 6 ? 0.62 : 0.52, 7))),
    '</g>',
  ].join('');
  const spot = ([x, y]: P, zh: string, en: string, o: Partial<Label>): Label => ({ x, y, text: t(zh, en), kind: 'place', knot: true, ...o });
  return {
    id: 'jonah-turns', kind: 'sheet', w, h, art, walk: t('点一站，或按箭头', 'Tap a stop or an arrow'),
    title: t('约拿往下，又往上', 'Jonah goes down, and up again'),
    lead: t('他下到约帕，下到底舱，又下到山根。', 'Down to Joppa, down into the ship, down to the bottoms of the mountains.'),
    note: t('这是从侧面看的画，没有按比例，左边是西，右边是东。虚线圈表示位置不确定。他施在哪里没有定论，有几种看法，例如今天的西班牙，或者撒丁岛。约拿从哪里动身、在哪里上岸，经文都没有写，图上的位置是猜的。旱地画得比海面低，只是为了排得下。鱼游过哪里，经文也没有写，海里的线只表示往下和往上。', 'This is a picture from the side and not to scale, with west on the left and east on the right. A dashed ring marks a place whose site is uncertain. Nobody knows for sure where Tarshish was. Suggestions include today’s Spain and Sardinia. The text does not say where Jonah set out or where he came ashore, so those two spots are guesses. Dry land is drawn below the level of the sea only to make room. It does not say where the fish swam either: the line in the sea only shows the way down and up.'),
    tasks: [
      { ask: t('神差约拿往哪里去？点一点。', 'Where did God send Jonah? Tap it.'), tap: 'Nineveh', refs: ['Jonah 1:2'], view: [14, 150],
        yes: t('对，是尼尼微。它在东边。', 'Yes, Nineveh. It lay to the east.'),
        no: t('不对。找右上角的城。', 'is not the place. Look for the city at the top right.') },
      { ask: t('约拿坐的船要往哪里去？点一点。', 'Where was Jonah’s ship going? Tap it.'), tap: 'Tarshish?', refs: ['Jonah 1:3'], view: [14, 150],
        yes: t('对，是他施，和尼尼微的方向相反。', 'Yes, Tarshish, the opposite way from Nineveh.'),
        no: t('不对。找船左边的针脚。', 'is not the place. Follow the stitches to the left of the ship.') },
      { ask: t('约拿说：“我下到山根。”他在哪里说这话？点一点。', '“I went down to the bottoms of the mountains.” Where was Jonah when he said this? Tap it.'), tap: 'In the fish', refs: ['Jonah 2:1', 'Jonah 2:6'], view: [156, h],
        yes: t('对，在鱼腹中，他向神祷告的时候。', 'Yes, inside the fish, in his prayer to God.'),
        no: t('不对。找这条路最低的地方。', 'is not the place. Look for the lowest point of the way.') },
    ],
    labels: [
      spot(start, '奉差', 'Sent', { side: 't', facts: [1], unsure: true }),
      spot(nineveh, '尼尼微', 'Nineveh', { side: 'b', dx: -5, facts: [7] }),
      spot(joppa, '约帕', 'Joppa', { side: 'r', facts: [2] }),
      spot(tarshish, '他施？', 'Tarshish?', { side: 't', dx: 3, knot: '\u00a0', facts: [3], unsure: true }),
      spot(ship, '船上', 'On board', { side: 'r', facts: [3] }),
      spot(sea, '海里', 'In the sea', { side: 'r', facts: [4] }),
      spot(fish, '鱼腹中', 'In the fish', { side: 't', dx: 7, facts: [5] }),
      spot(shore, '旱地', 'Dry land', { side: 'b', dx: 6, facts: [6], unsure: true }),
    ],
    facts: [
      { name: t('神差他往尼尼微去', 'God sends him to Nineveh'), text: t('“你起来往尼尼微大城去。”针脚是神叫他走的路。', '“Arise, go to Nineveh, that great city.” The stitches show the way God tells him to go.'), refs: ['Jonah 1:1-2'] },
      { name: t('约帕', 'Joppa'), text: t('约拿起来，要逃往他施去。他下到约帕，遇见一只往他施去的船。', 'Jonah sets out to flee to Tarshish. He goes down to Joppa and finds a ship going there.'), refs: ['Jonah 1:3'] },
      { name: t('船上', 'On board'), text: t('他给了船价，上了船。起狂风的时候，他已经下到底舱睡着了。左边的针脚是船要去的方向。', 'He pays the fare and goes on board. When the storm comes, he has gone down inside the ship and is asleep. The stitches on the left show where the ship was heading.'), refs: ['Jonah 1:3-5'] },
      { name: t('海里', 'In the sea'), text: t('照约拿自己说的，水手把他抬起来，抛进海里。海就平静了。', 'As Jonah himself told them to do, the sailors throw him into the sea, and the sea grows calm.'), refs: ['Jonah 1:12', 'Jonah 1:15'] },
      { name: t('鱼腹中', 'In the fish'), text: t('约拿在鱼腹中三日三夜。他祷告说，他下到山根，神把他的性命从坑中救出来。', 'Jonah is inside the fish for three days and nights. In his prayer he says that he went down to the bottoms of the mountains, and that God brought his life up from the pit.'), refs: ['Jonah 1:17', 'Jonah 2:6'] },
      { name: t('旱地', 'Dry land'), text: t('鱼把约拿吐在旱地上。神第二次对他说，起来往尼尼微去。', 'The fish puts Jonah out on dry land. A second time God tells him to go to Nineveh.'), refs: ['Jonah 2:10', 'Jonah 3:1-2'] },
      { name: t('尼尼微', 'Nineveh'), text: t('这一次约拿照神的话去了。他进城走了一日，宣告神的话。', 'This time Jonah goes, as God has told him. He walks into the city for a day and calls out God’s message.'), refs: ['Jonah 3:3-4'] },
    ],
  };
}

function home(): SheetFigure {
  const s = sheet(4, 4, 312, 33.7, 45.9, 29.95, 37.55);
  const G = (...p: P[]) => p.map(s.to);
  const { jerusalem, babylon } = PLACE;
  // Nobody knows where the river Ahava was. The knot is set by hand, north-west of Babylon.
  const ahava: P = [43.35, 33.35];
  // Up the Euphrates to Carchemish and down the Orontes valley, the usual road for a large company.
  const up: P[] = [[42.4, 34.45], [41.0, 34.78], [40.1, 35.5], [39.0, 36.12], [38.1, 36.75], [37.2, 36.55], [36.75, 35.4], [36.55, 34.4], [36.35, 33.5], [35.85, 32.6]];
  const near: P[] = [[42.85, 33.88], [42.2, 34.08], [40.85, 34.36], [39.9, 35.08], [38.9, 35.68], [38.1, 36.1], [37.5, 35.95], [37.2, 35.2], [37.0, 34.3], [36.75, 33.4], [36.1, 32.4]];
  const first = G(babylon, [43.95, 33.5], ...up, jerusalem);
  const ezraOut = G(babylon, ahava);
  const ezra = G(ahava, ...near, jerusalem);
  const [J, B] = G(jerusalem, babylon);
  const crow = Array.from({ length: 17 }, (_, i): P[] => [0, 0.5].map((k): P => { const f = (i + 1 + k) / 19; return [B[0] + (J[0] - B[0]) * f, B[1] + (J[1] - B[1]) * f]; }));
  // Ezra's four months on a line: Ezra 7:9 and 8:31.
  const y = Math.round(s.y + s.h + 57);
  const day = (n: number) => 201 - (n / 118) * 160;
  const months = [0, 1, 2, 3, 4].map((m) => day(m * 29.5));
  const strip = step(3, ink([[day(0), y], [120, y + 0.8], [day(118), y]], 1.2) + months.map((x) => ink([[x, y - 5], [x + 0.4, y + 5]], 1.5)).join(''))
    + step(4, thread([[day(11), y], [120, y + 0.8], [day(118), y]], { w: 3 }) + arrow([[day(11), y], [day(118), y]], 0.55, 7));
  const art = [
    ground('home-map', s, { rivers: ['euphrates', 'tigris'], gap: 2, lakes: false }),
    '<g clip-path="url(#home-map)">', ...crow.map((l) => ink(l, 1.1)),
    at(...s.to([38.4, 33.7]), ink([[-14, 2], [-5, -3], [4, 0], [14, -3]], 1), 0.9), at(...s.to([42.2, 31.0]), ink([[-14, 2], [-5, -3], [4, 0], [14, -3]], 1)), at(...s.to([40.6, 30.5]), ink([[-14, 2], [-5, -3], [4, 0], [14, -3]], 1)),
    step(2, stitches(first, 2.7, 7, 4) + arrow(first, 0.5, 7)), step(4, stitches(ezraOut, 2.7, 6, 3)), step(6, stitches(ezra, 2.7, 7, 4) + arrow(ezra, 0.42, 7)), '</g>',
    strip,
  ].join('');
  const h = y + 38;
  const word = (x: number, at: number, zh: string, en: string, side: 't' | 'b' | 'r', facts?: number[]): Label => ({ x, y: at, text: t(zh, en), kind: 'note', side, facts });
  return {
    id: 'way-home', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('从巴比伦回家', 'The way home from Babylon'),
    lead: t('先有一批人回去，后来以斯拉又带一批人。针脚是可能的路。', 'One group goes home first. Later Ezra leads another. The stitches show a possible road.'),
    note: t('经文没有写他们走哪条路。常见的看法是：人多的队伍沿幼发拉底河往西北走，再往南，绕开沙漠。图上照这个看法画，路线只是示意。两条针脚分开画，是为了看得清楚。虚线圈表示位置不确定：亚哈瓦河在哪里没有人知道，图上放在巴比伦西北，是猜的。下面的横线是以斯拉走的日子，从正月初一到五月初一，一格是一个月。月份照圣经的数法，正月大约在公历三、四月，不是农历正月。', 'The text does not say which road they took. The usual view is that large groups went north-west along the Euphrates and then south, round the desert. The map follows this view, and the lines are only a sketch. The two rows of stitches are drawn apart so that both can be seen. A dashed ring marks a place whose site is uncertain: nobody knows where the river Ahava was, and the spot north-west of Babylon is a guess. The line below the map shows the days of Ezra’s journey, from the first day of the first month to the first day of the fifth. Each space is one month. The months are counted as the Bible counts them. The first month falls in March or April, not January.'),
    tasks: [
      { ask: t('以斯拉一行人在哪条河边住了三天？点一点。', 'By which river did Ezra’s group camp for three days? Tap it.'), tap: 'Ahava?', refs: ['Ezra 8:15', 'Ezra 8:21'], view: [118, y + 17],
        yes: t('对，是亚哈瓦河。没有人知道它在哪里。', 'Yes, the Ahava. Nobody knows where it was.'),
        no: t('不对。找虚线圈。', 'is not the place. Look for a dashed ring.') },
      { ask: t('细线是直路。是什么挡在中间？点一点。', 'The thin line is the straight way. What lay in between? Tap it.'), tap: 'Desert', refs: ['Ezra 7:9'], view: [118, y + 17],
        yes: t('对，是沙漠。经文没有提到它，一般认为他们绕开了它。', 'Yes, the desert. The text does not mention it, but they are usually thought to have gone round it.'),
        no: t('不对。看细线的中间。', 'is not the answer. Look at the middle of the thin line.') },
    ],
    labels: [
      put(s, babylon, t('巴比伦', 'Babylon'), { side: 'b', dx: -2, knot: true, facts: [1, 3] }),
      put(s, jerusalem, t('耶路撒冷', 'Jerusalem'), { side: 'b', dx: 4, knot: true, facts: [2, 6] }),
      put(s, ahava, t('亚哈瓦？', 'Ahava?'), { side: 'l', knot: true, facts: [4], unsure: true }),
      put(s, [39.6, 32.15], t('沙漠', 'Desert'), { side: 'b', knot: true, facts: [5] }),
      put(s, [40.55, 36.7], t('幼发拉底河', 'Euphrates'), { side: 'c', kind: 'water' }),
      put(s, [44.25, 37.02], t('底格里斯河', 'Tigris'), { side: 'c', kind: 'water' }),
      word(day(0) - 7, y, '正月初一', 'Month 1, day 1', 'r', [3]),
      { ...word(day(11), y, '正月十二', 'Month 1, day 12', 't', [4]), knot: '\u00a0' },
      { ...word(day(118), y - 5, '五月初一', 'Month 5, day 1', 't', [6]), dx: 5 },
      word(day(59), y + 1, '以斯拉走的日子', 'Ezra’s journey', 'b'),
    ],
    facts: [
      { name: t('巴比伦', 'Babylon'), text: t('波斯王塞鲁士元年，他下诏准犹太人回耶路撒冷，重建圣殿。', 'In his first year King Cyrus of Persia decrees that the Jews may go back to Jerusalem and rebuild the temple.'), refs: ['Ezra 1:1-3'] },
      { name: t('耶路撒冷', 'Jerusalem'), text: t('同所罗巴伯、耶书亚等人回来的，有四万二千多人。经文没有写他们走了多久。', 'More than forty-two thousand come home with Zerubbabel, Jeshua and other leaders. The text does not say how long the journey takes.'), refs: ['Ezra 2:1-2', 'Ezra 2:64'] },
      { name: t('又从巴比伦出发', 'From Babylon again'), text: t('后来亚达薛西作波斯王。他在位第七年，以斯拉带着另一批人在正月初一日起程。', 'Later Artaxerxes is king of Persia. In his seventh year Ezra sets out with another group, on the first day of the first month.'), refs: ['Ezra 7:6-9'] },
      { name: t('亚哈瓦河边', 'By the river Ahava'), text: t('他们在河边住了三天，禁食，求神给他们平坦的路。正月十二日，他们从这里起行。', 'They camp by the river for three days, fast, and ask God for a safe road. On the twelfth day of the first month they set out from here.'), refs: ['Ezra 8:15', 'Ezra 8:21', 'Ezra 8:31'] },
      { name: t('绕开沙漠', 'Round the desert'), text: t('直线约 870 公里，要过沙漠。绕过去至少约 1,450 公里。经文没有写走哪条路，只写了起程和到达的日子。', 'Straight across the desert: about 870 km (540 miles). Round it: at least about 1,450 km (900 miles). The text names no road and gives only the days they set out and arrived.'), refs: ['Ezra 7:9'] },
      { name: t('又到耶路撒冷', 'Jerusalem again'), text: t('五月初一日，以斯拉一行人到了耶路撒冷。路上走了约四个月。', 'On the first day of the fifth month Ezra’s group reaches Jerusalem. The journey has taken about four months.'), refs: ['Ezra 7:8-9', 'Ezra 8:32'] },
    ],
  };
}

export const exileDrawings = () => [jonah(), home()];
