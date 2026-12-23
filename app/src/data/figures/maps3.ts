// The maps for the unit on the kings: David on the run from Saul, and the land after Solomon.
import type { Label, Sheet as SheetFigure } from './types.ts';
import { arrow, at, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { ground, PLACE, sheet } from './geo.ts';
import { hills, put, t, TAP } from './maps.ts';

const MIDDLE = t('地中海', 'Mediterranean');
const DEAD = t('死海', 'Dead Sea');

function david(): SheetFigure {
  const s = sheet(4, 4, 312, 34.58, 35.74, 31.21, 31.95);
  const G = (...p: P[]) => p.map(s.to);
  const { nob, gath, engedi, hachilah, ziklag, ziph, maon } = PLACE;
  // Adullam and Keilah lie about four kilometres apart, and Ramah and Nob about seven. The knots stand a little farther apart than the points.
  const ramah: P = [PLACE.ramah[0] - 0.008, PLACE.ramah[1] + 0.018];
  const adullam: P = [PLACE.adullam[0] + 0.012, PLACE.adullam[1] + 0.018];
  const keilah: P = [PLACE.keilah[0] - 0.012, PLACE.keilah[1] - 0.026];
  const moab: P = [35.66, 31.42];
  const wild: P = [(ziph[0] + maon[0]) / 2 - 0.03, (ziph[1] + maon[1]) / 2];
  const legs: [number, P[]][] = [
    [2, G(ramah, [35.25, 31.825], nob)],
    [3, G(nob, [35.12, 31.785], [34.96, 31.755], gath)],
    [4, G(gath, [34.92, 31.69], adullam)],
    [6, G(adullam, [35.03, 31.63], keilah)],
    [7, G(keilah, [35.02, 31.54], wild)],
    [8, G(wild, [35.17, 31.385], [35.28, 31.385], engedi)],
    [9, G(engedi, [35.33, 31.5], [35.27, 31.505], hachilah)],
    [10, G(hachilah, [35.2, 31.36], [35.05, 31.3], [34.88, 31.36], [34.82, 31.52], gath)],
  ];
  const trip = G(adullam, [35.12, 31.7], [35.3, 31.72], [35.46, 31.8], [35.6, 31.76], [35.67, 31.6], moab);
  const last = G(gath, [34.72, 31.6], ziklag);
  const cave = ink([[-15, 0], [-13, -11], [-5, -18], [5, -17], [13, -10], [15, 0]], 1.6) + ink([[-7, 0], [-6, -8], [0, -12], [6, -8], [7, 0]], 1.3) + ink([[-19, 0.4], [0, 1], [19, 0]], 1.3);
  // A piece of the robe, 1 Samuel 24:4.
  const cloth = wash('ochre', [[-7, -9], [6, -10], [8, 0], [2, 2], [-6, 0]], false) + ink([[-7, -9], [0, -10], [6, -10]], 1.3) + ink([[-7, -9], [-6.6, -4], [-6, 1]], 1.3) + ink([[6, -10], [7, -5], [8, 1]], 1.3) + ink([[-6, 1], [-3, -1], [-1, 2], [2, 0], [5, 2], [8, 1]], 1.1);
  // The spear and the water jar, 1 Samuel 26:12.
  const spear = ink([[-6, 2], [-5.4, -14], [-5, -29]], 1.5) + ink([[-7.6, -28], [-5, -36], [-2.4, -28], [-5, -26.5]], { w: 1.3, closed: true }) + wash('ochre', [[2, 0], [1, -8], [5, -12], [9, -8], [8, 0]]) + ink([[2, 1], [0.6, -6], [3.6, -11], [3.4, -14]], 1.4) + ink([[8, 1], [9.6, -6], [6.8, -11], [7, -14]], 1.4) + ink([[2.6, -14], [7.8, -14]], 1.4) + ink([[2, 1], [8, 1]], 1.2);
  const art = [
    ground('david-map', s, { detail: true, rivers: ['jordanLower'], gap: 3 }),
    '<g clip-path="url(#david-map)">', hills(s, [[35.1, 31.86], [35.36, 31.88], [35.36, 31.68], [35.1, 31.57], [35.26, 31.29], [35.08, 31.25], [35.7, 31.56], [35.62, 31.26], [35.69, 31.84], [34.98, 31.86]]),
    '<g class="map-extra">', at(...s.to([35.33, 31.585]), cave, 0.72), at(...s.to([35.2, 31.57]), spear, 0.72), at(...s.to([35.37, 31.305]), cloth, 0.85), '</g>',
    ...legs.map(([n, l]) => step(n, thread(l, { w: 3 }) + arrow(l, n === 10 ? 0.6 : 0.55, 7))),
    step(5, stitches(trip) + arrow(trip, 0.5, 7)), step(11, thread(last, { w: 3 }) + arrow(last, 0.55, 7)), '</g>',
  ].join('');
  const h = Math.ceil(s.y + s.h + 5);
  return {
    id: 'david-runs', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('大卫躲避扫罗', 'David on the run from Saul'),
    lead: t('撒母耳记上 19 到 27 章，站的次序照经文。针脚是大卫送父母去摩押的路。', '1 Samuel 19 to 27, with the stops in the order of the text. Stitches: David’s trip to Moab with his parents.'),
    note: t('经文写到的站不止这些，例如他去见约拿单（20 章）、哈列的树林（22:5）和巴兰的旷野（25:1）。圣经没有写他走哪条路，线是示意。虚线圈的数字表示位置不确定。拉玛、挪伯、亚杜兰、哈基拉山和洗革拉的位置都不确定，单是洗革拉就有许多说法。摩押的米斯巴在哪里不清楚，图上只把它放在死海东边。7 号放在西弗和玛云两座城之间，表示那一带的旷野。拉玛和挪伯离得很近，亚杜兰和基伊拉也是，图上稍微分开了一点。', 'The text names more stops than these, such as his meeting with Jonathan (chapter 20), the forest of Hereth (22:5) and the wilderness of Paran (25:1). It does not describe his roads, so the lines are only a sketch. A dashed ring round a number means that the place is uncertain. The sites of Ramah, Nob, Adullam, the hill of Hachilah and Ziklag are uncertain, and for Ziklag alone many places have been proposed. The site of Mizpeh of Moab is not known; the map only puts it east of the Dead Sea. Number 7 stands between the towns of Ziph and Maon, for the wilderness around them. Ramah and Nob lie close together, and so do Adullam and Keilah; the map moves them slightly apart.'),
    tasks: [
      { ask: t('点一点大卫割下扫罗衣襟的地方。', 'Tap where David cut off a piece of Saul’s robe.'), tap: 'En Gedi', refs: ['1 Samuel 24:1-4'], view: [s.to([35, 31.75])[1], h],
        yes: t('对，是隐基底的旷野。扫罗进了一个洞，大卫正藏在里面。', 'Yes, the wilderness of En Gedi. Saul went into a cave, and David was hiding inside.'),
        no: t('不对。要在死海西岸找。', 'is not the place. Look on the west shore of the Dead Sea.') },
      { ask: t('点一点大卫夜里拿走扫罗的枪和水瓶的地方。', 'Tap where David took Saul’s spear and water jar at night.'), tap: 'Hachilah', refs: ['1 Samuel 26:3-12'], view: [s.to([35, 31.75])[1], h],
        yes: t('对，是哈基拉山。扫罗在那里安营，睡着了。', 'Yes, the hill of Hachilah. Saul had camped there and was asleep.'),
        no: t('不对。要找扫罗在西弗旷野安营的那座山。', 'is not the place. Look for the hill in the wilderness of Ziph where Saul camped.') },
      { ask: t('大卫两次逃到同一个非利士王那里。点一点那座城。', 'Twice David fled to the same Philistine king. Tap that king’s city.'), tap: 'Gath', refs: ['1 Samuel 21:10', '1 Samuel 27:2'], view: [0, h],
        yes: t('对，是迦特。亚吉是那里的王。', 'Yes, Gath. Achish was king there.'),
        no: t('不对。红线两次经过那座城。', 'is not the city. The red line comes to it twice.') },
    ],
    labels: [
      put(s, ramah, t('拉玛', 'Ramah'), { side: 'l', knot: true, facts: [1], unsure: true }),
      put(s, nob, t('挪伯', 'Nob'), { side: 'r', knot: true, facts: [2], unsure: true }),
      put(s, gath, t('迦特', 'Gath'), { side: 't', knot: true, facts: [3, 10] }),
      put(s, adullam, t('亚杜兰', 'Adullam'), { side: 'r', knot: true, facts: [4], unsure: true }),
      put(s, moab, t('米斯巴', 'Mizpeh'), { side: 'b', dx: -2, knot: true, facts: [5], unsure: true }),
      put(s, keilah, t('基伊拉', 'Keilah'), { side: 'l', knot: true, facts: [6] }),
      put(s, wild, t('西弗和玛云', 'Ziph and Maon'), { side: 'l', knot: true, facts: [7], narrow: true }),
      put(s, engedi, t('隐基底', 'En Gedi'), { side: 'b', knot: true, facts: [8] }),
      put(s, hachilah, t('哈基拉山', 'Hachilah'), { side: 't', knot: true, facts: [9], unsure: true }),
      put(s, ziklag, t('洗革拉', 'Ziklag'), { side: 'b', dx: 1, knot: true, facts: [11], unsure: true }),
      put(s, [35.48, 31.55], DEAD, { side: 'c', kind: 'water', narrow: true }),
      put(s, [35.66, 31.7], t('摩押', 'Moab'), { side: 'c', kind: 'land' }),
    ],
    facts: [
      { name: t('拉玛', 'Ramah'), text: t('大卫夜里逃走，到拉玛去见撒母耳。扫罗三次打发人去捉他，后来自己也去了。', 'David escapes by night and comes to Samuel at Ramah. Saul sends men after him three times, and then he goes himself.'), refs: ['1 Samuel 19:10', '1 Samuel 19:18-23'] },
      { name: t('挪伯', 'Nob'), text: t('祭司亚希米勒把圣饼给大卫吃，又把歌利亚的刀交给他。', 'Ahimelech the priest gives David holy bread and the sword of Goliath.'), refs: ['1 Samuel 21:1-9'] },
      { name: t('迦特', 'Gath'), text: t('大卫逃到迦特王亚吉那里。亚吉的臣仆认出他，他很害怕，就装疯。', 'David flees to Achish, the king of Gath. The king’s servants recognise him. He is very afraid and pretends to be insane.'), refs: ['1 Samuel 21:10-13'] },
      { name: t('亚杜兰洞', 'The cave of Adullam'), text: t('他的家人下到他那里，还有约四百人来跟随他。', 'His family comes down to him there, and about four hundred men gather round him.'), refs: ['1 Samuel 22:1-2'] },
      { name: t('摩押的米斯巴', 'Mizpeh of Moab'), text: t('大卫请摩押王让他父母住在那里。', 'David asks the king of Moab to let his father and mother stay there.'), refs: ['1 Samuel 22:3-4'] },
      { name: t('基伊拉', 'Keilah'), text: t('大卫打败非利士人，救了这座城。扫罗要来围城，大卫就带着约六百人离开。', 'David defeats the Philistines and saves the town. Saul plans to besiege it, so David leaves with about six hundred men.'), refs: ['1 Samuel 23:5', '1 Samuel 23:7-13'] },
      { name: t('西弗和玛云的旷野', 'The wilderness of Ziph and of Maon'), text: t('扫罗天天寻索大卫。在玛云，他的人四面围住大卫，忽然有人来报非利士人犯境，扫罗就回去了。', 'Saul looks for David every day. In Maon his men close in round David. Then news comes of a Philistine raid, and Saul turns back.'), refs: ['1 Samuel 23:14', '1 Samuel 23:25-28'] },
      { name: t('隐基底', 'En Gedi'), text: t('扫罗走进大卫藏身的洞。大卫割下他外袍的衣襟，没有害他。', 'Saul walks into the cave where David is hiding. David cuts off a piece of his robe and does him no harm.'), refs: ['1 Samuel 24:1-7'] },
      { name: t('哈基拉山', 'The hill of Hachilah'), text: t('夜里大卫进了扫罗的营。他拿走扫罗头旁的枪和水瓶，又一次没有害他。', 'At night David goes into Saul’s camp. He takes the spear and the water jar beside Saul’s head, and again he does him no harm.'), refs: ['1 Samuel 26:3-12'] },
      { name: t('又到迦特', 'Gath again'), text: t('大卫带着六百人投奔亚吉。扫罗听说他逃到迦特，就不再寻索他。', 'David goes over to Achish with his six hundred men. Saul hears that he has fled to Gath and stops looking for him.'), refs: ['1 Samuel 27:2-4'] },
      { name: t('洗革拉', 'Ziklag'), text: t('大卫求亚吉给他一个地方住。亚吉把洗革拉给了他。', 'David asks Achish for a place to live, and Achish gives him Ziklag.'), refs: ['1 Samuel 27:5-6'] },
    ],
  };
}

function kingdoms(): SheetFigure {
  const s = sheet(4, 4, 312, 34.12, 36.24, 31.05, 33.42);
  const G = (...p: P[]) => p.map(s.to);
  const { jerusalem, bethel, shechem, peniel, dan } = PLACE;
  const north = G([35.58, 33.36], [35.74, 33.3], [35.76, 33.0], [35.7, 32.7], [35.98, 32.55], [36.0, 32.2], [35.86, 31.95], [35.58, 31.94], [35.42, 31.925], [35.25, 31.9], [35.05, 31.93], [34.86, 31.98], [34.88, 32.3], [35.0, 32.62], [35.24, 32.8], [35.26, 33.05], [35.46, 33.18]);
  const south = G([34.86, 31.8], [35.05, 31.76], [35.2, 31.8], [35.32, 31.79], [35.43, 31.75], [35.36, 31.5], [35.3, 31.24], [35.0, 31.14], [34.74, 31.24], [34.72, 31.5]);
  const seam = G([34.82, 31.89], [35.0, 31.85], [35.1, 31.83], [35.24, 31.852], [35.4, 31.86], [35.54, 31.85]);
  // Loose threads across the space between, where the two pieces were one.
  const threads = seam.slice(0, -1).flatMap(([x, y], i) => [0.1, 0.42, 0.74].map((k, j): [P, P, P] => {
    const [X, Y] = [x + (seam[i + 1][0] - x) * k, y + (seam[i + 1][1] - y) * k];
    const lean = (i + j) % 2 ? 1.6 : -1.4;
    return [[X - lean, Y - 5.4], [X + lean * 0.7, Y - 1], [X + lean, Y + 4.6]];
  }));
  const calf = wash('ochre', [[-13, -7], [-11, -16], [2, -17], [9, -14], [8, -6], [-4, -5]])
    + ink([[-12, -6], [-14, -11], [-11, -16.6], [0, -17], [8, -19]], 1.5) + ink([[8, -19], [13, -22], [18, -18], [17, -14], [12, -12], [8, -7]], 1.5) + ink([[-12, -6], [-3, -5], [8, -7]], 1.4)
    + ink([[10, -21], [8, -26], [11, -28]], 1.2) + ink([[14, -21.6], [16, -26], [14, -28.6]], 1.2) + dot(14, -17.6, 0.9)
    + [-11, -7, 4, 7.6].map((x) => ink([[x, -6], [x - 0.4, -2], [x + 0.2, 1]], 1.4)).join('') + ink([[-13.4, -12], [-17, -8], [-16, -3]], 1.1);
  const temple = wash('ochre', [[-12, 0], [-12, -17], [12, -17], [12, 0]], false) + ink([[-12, 0], [-12, -10], [-12, -18]], 1.5) + ink([[12, 0], [12, -10], [12, -18]], 1.5) + ink([[-14, -18], [0, -18.7], [14, -18]], 1.8) + ink([[-5.4, 0], [-5.4, -14]], 1.6) + ink([[5.4, 0], [5.4, -14]], 1.6) + ink([[-7.6, -14.4], [-3.2, -14.4]], 1.3) + ink([[3.2, -14.4], [7.6, -14.4]], 1.3) + ink([[-16, 0.4], [0, 1], [16, 0]], 1.5);
  const art = [
    ground('kingdoms-map', s, { detail: true, rivers: ['jordan', 'jordanLower', 'jabbok'], gap: 3 }),
    '<g clip-path="url(#kingdoms-map)">', '<g opacity="0.62">', wash('shade', north), wash('ochre', south), '</g>',
    hills(s, [[35.3, 32.42], [35.42, 32.06], [35.4, 32.9], [35.82, 32.4], [35.84, 32.06], [35.22, 31.46], [34.84, 31.42], [35.86, 31.6], [36.0, 32.9], [36.1, 31.3]]),
    '<g class="map-seam">', ...threads.map((l) => thread(l, { w: 2.2 })), '</g>', ink(G([35.565, 31.85], [35.61, 31.847], [35.66, 31.848]), 1.1),
    at(...s.to([34.89, 31.62]), temple, 0.78), at(...s.to([35.03, 32.03]), calf, 0.78), at(...s.to([35.94, 33.2]), calf, 0.78), '</g>',
  ].join('');
  const h = Math.ceil(s.y + s.h + 5);
  const km = '●';
  const spot = (o: Partial<Label>): Partial<Label> => ({ knot: '\u00a0', ...o });
  return {
    id: 'kingdom-splits', kind: 'sheet', w: 320, h, art, mapCredit: true,
    walk: t('随便点一个地方', 'Tap any place'),
    title: t('一个国成了两个', 'One kingdom becomes two'),
    lead: t('北边是以色列，南边是犹大。列王纪上 12 章。', 'Israel in the north, Judah in the south. 1 Kings 12.'),
    note: t('列王纪上 12 章没有写出两国的界线，所以图上不画界线。红色的线头表示两国大约在这一带分开。两种颜色也只表示大概的范围。图上是列王纪里的两个古代王国，没有画今天的国界。毘努伊勒的位置不确定。', '1 Kings 12 does not say where the border ran, so the map draws no border. The red threads show roughly where the two kingdoms parted. The two colours show only the rough extent of each kingdom. These are the two ancient kingdoms in Kings; today’s borders are not drawn. The site of Penuel is uncertain.'),
    tasks: [
      { ask: t('圣殿在哪座城？点一点。', 'Which city had the temple? Tap it.'), tap: 'Jerusalem', refs: ['1 Kings 12:27'], view: [s.to([35, 32.1])[1], s.to([35, 31.3])[1]],
        yes: t('对，是耶路撒冷，在罗波安的国里。', 'Yes, Jerusalem, in Rehoboam’s kingdom.'),
        no: t('不对。要在南边的国里找。', 'is not the answer. Look in the southern kingdom.') },
      { ask: t('一个金牛犊离耶路撒冷很近。点一点它在的城。', 'One golden calf stood near Jerusalem. Tap its town.'), tap: 'Bethel', refs: ['1 Kings 12:29'], view: [s.to([35, 32.1])[1], s.to([35, 31.3])[1]],
        yes: t('对，是伯特利。在图上量，它到耶路撒冷不到 20 公里。', 'Yes, Bethel. Measured on the map, it is less than 20 km (12 miles) from Jerusalem.'),
        no: t('不对。要在红色线头北边不远的地方找。', 'is not the answer. Look just north of the red threads.') },
      { ask: t('另一个金牛犊在很远的北边。点一点它在的城。', 'The other calf stood far to the north. Tap its town.'), tap: 'Dan', refs: ['1 Kings 12:29-30'], view: [0, s.to([35, 31.9])[1]],
        yes: t('对，是但。在图上量，它到耶路撒冷大约 170 公里。', 'Yes, Dan. Measured on the map, it is about 170 km (105 miles) from Jerusalem.'),
        no: t('不对。要到图的最北边找。', 'is not the answer. Look at the very top of the map.') },
    ],
    labels: [
      put(s, [35.36, 32.7], t('以色列', 'Israel'), { side: 'c', facts: [1] }),
      put(s, [35.06, 31.3], t('犹大', 'Judah'), { side: 'c', facts: [2] }),
      put(s, [35.88, 31.845], t('两国之间', 'In between'), { side: 'c', kind: 'note', facts: [3] }),
      put(s, jerusalem, t('耶路撒冷', 'Jerusalem'), spot({ side: 'b', facts: [4] })),
      put(s, bethel, t('伯特利', 'Bethel'), spot({ side: 'l', facts: [5] })),
      put(s, shechem, t('示剑', 'Shechem'), spot({ side: 't', facts: [6] })),
      put(s, peniel, t('毘努伊勒', 'Penuel'), spot({ side: 't', dx: 5, facts: [7], unsure: true })),
      put(s, dan, t('但', 'Dan'), spot({ side: 'l', facts: [8] })),
      put(s, [34.5, 32.5], MIDDLE, { side: 'c', kind: 'water' }),
      put(s, [35.52, 31.36], DEAD, { side: 'r', kind: 'water' }),
    ],
    facts: [
      { mark: km, name: t('以色列', 'Israel'), text: t('北方的人不再跟从大卫家。他们的王是耶罗波安。', 'The people of the north no longer follow David’s house. Their king is Jeroboam.'), refs: ['1 Kings 12:19-20'] },
      { mark: km, name: t('犹大', 'Judah'), text: t('这里的王是所罗门的儿子罗波安。经文说，只有犹大支派跟从大卫家。', 'The king here is Rehoboam, Solomon’s son. The text says that only the tribe of Judah follows David’s house.'), refs: ['1 Kings 12:17', '1 Kings 12:20'] },
      { mark: km, name: t('两国之间', 'Between the two'), text: t('这一章没有写界线在哪里。罗波安的军兵里有便雅悯支派的人，耶罗波安却能在伯特利安放牛犊。约书亚记把伯特利列在便雅悯的城邑里。', 'The chapter does not say where the border is. Men of the tribe of Benjamin are in Rehoboam’s army, while Jeroboam can set up a calf in Bethel. Joshua lists Bethel among the towns of Benjamin.'), refs: ['1 Kings 12:21', '1 Kings 12:29', 'Joshua 18:21-22'] },
      { mark: km, name: t('耶路撒冷', 'Jerusalem'), text: t('耶和华的殿在这里。罗波安在这里作王。', 'Yahweh’s house is here, and Rehoboam reigns here.'), refs: ['1 Kings 12:27', '1 Kings 14:21'] },
      { mark: km, name: t('伯特利', 'Bethel'), text: t('这里有一个金牛犊。耶罗波安在这里上坛献祭。', 'One golden calf is here. Jeroboam goes up to the altar here and sacrifices.'), refs: ['1 Kings 12:29', '1 Kings 12:32-33'] },
      { mark: km, name: t('示剑', 'Shechem'), text: t('以色列人在这里聚集，和罗波安说话。耶罗波安建筑了这座城，住在这里。', 'Israel gathers here and speaks with Rehoboam. Jeroboam builds up the city and lives in it.'), refs: ['1 Kings 12:1-3', '1 Kings 12:25'] },
      { mark: km, name: t('毘努伊勒', 'Penuel'), text: t('耶罗波安也建筑了这座城。它在约旦河东边。', 'Jeroboam builds up this town too. It lies east of the Jordan.'), refs: ['1 Kings 12:25', 'Judges 8:4-8'] },
      { mark: km, name: t('但', 'Dan'), text: t('另一个金牛犊在这里。百姓往这里来拜它。', 'The other golden calf is here. The people come all this way to worship it.'), refs: ['1 Kings 12:29-30'] },
    ],
  };
}

export const kingMaps = () => [david(), kingdoms()];
