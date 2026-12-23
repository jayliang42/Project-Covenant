// The later maps: Joseph, the exodus, the wilderness, into Canaan, and Ruth.
// Most of these places are disputed. An unsure place gets a dashed ring, and each note says what is not known.
import type { Label, Sheet as SheetFigure } from './types.ts';
import { arrow, at, curve, dot, ink, step, stitches, thread, type P } from './pen.ts';
import { ground, PLACE, sheet, type Sheet } from './geo.ts';
import { hills, near, put, t, TAP } from './maps.ts';
import { altar, camel, house, oak, sheaf, tent, well } from './motifs.ts';

const MIDDLE = t('地中海', 'Mediterranean');
const DEAD = t('死海', 'Dead Sea');
/** A dashed ring for a place known only roughly. */
const ring = (s: Sheet, p: P, rx: number, ry = rx * 0.62) => { const [x, y] = s.to(p); return `<ellipse class="unsure" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry.toFixed(1)}"/>`; };

function joseph(): SheetFigure {
  const top = sheet(4, 4, 312, 34.42, 36.1, 31.38, 32.6);
  const y = top.y + top.h + 28;
  const low = sheet(4, y, 312, 30.7, 36.2, 29.75, 32.62);
  const C = (...p: P[]) => p.map(top.to);
  const E = (...p: P[]) => p.map(low.to);
  const { hebron, shechem, dothan, beersheba, egypt, goshen } = PLACE;
  const [ax, ay] = low.to([34.42, 32.52]);
  const [bx, by] = low.to([36.1, 31.38]);
  const lens = [[[ax, ay], [bx, ay]], [[bx, ay], [bx, by]], [[bx, by], [ax, by]], [[ax, by], [ax, ay]]].map((l) => ink(l as P[], 1.2)).join('')
    + ink([[ax, ay], [top.x, top.y + top.h]], 0.8) + ink([[bx, ay], [top.x + top.w, top.y + top.h]], 0.9);
  const a = C(hebron, [35.2, 31.78], [35.24, 32.02], shechem);
  const b = C(shechem, [35.27, 32.33], dothan);
  const c = C(dothan, [35.04, 32.33], [34.96, 32.05], [34.82, 31.74], [34.5, 31.42]);
  const sold = E([34.44, 31.38], [34.0, 31.02], [33.2, 30.86], [32.4, 30.6], [31.8, 30.36], egypt);
  const move = E([35.05, 31.5], beersheba, [34.2, 30.75], [33.3, 30.55], [32.5, 30.55], goshen);
  const art = [
    ground('joseph-near', top, { detail: true, rivers: ['jordan', 'jordanLower', 'jabbok'], gap: 3 }),
    '<g clip-path="url(#joseph-near)">', hills(top, [[35.36, 31.92], [35.1, 31.78], [35.44, 32.34], [34.98, 31.62], [35.8, 31.7], [35.9, 32.26], [35.8, 32.42], [35.3, 31.66]]),
    at(...top.to([35.02, 32.5]), well(), 0.9), at(...top.to([35.13, 32.06]), camel(true), 0.72),
    step(2, thread(a) + arrow(a, 0.5)), step(3, thread(b)), step(4, thread(c) + arrow(c, 0.55)), '</g>',
    ground('joseph-wide', low, { rivers: ['nile', 'nileEast', 'jordanLower'] }), lens,
    '<g clip-path="url(#joseph-wide)">', ring(low, goshen, 30, 19), at(...low.to([31.0, 30.42]), sheaf(), 0.6),
    step(4, thread(sold, { w: 3 }) + arrow(sold, 0.45, 6)), step(6, stitches(move.slice(0, 2), 2.8, 5, 4)), step(7, stitches(move.slice(1), 2.8, 6, 4) + arrow(move, 0.6, 6)), '</g>',
  ].join('');
  return {
    id: 'joseph-road', kind: 'sheet', w: 320, h: Math.ceil(y + low.h + 5), art, mapCredit: true, walk: TAP,
    title: t('约瑟下埃及的路', 'Joseph’s road to Egypt'),
    lead: t('实线是约瑟的路。针脚是他全家后来搬去埃及的路。', 'Solid line: Joseph’s road. Stitches: the road his family took later.'),
    note: t('圣经没有写他们走哪条路，也没有写约瑟在埃及的哪座城，所以埃及只标出大概。歌珊是一片地方，学者多半放在尼罗河三角洲东边。路线是示意。', 'The Bible does not describe the roads or name Joseph’s city in Egypt, so Egypt is marked roughly. Goshen was a region, and most scholars look for it in the east of the Nile delta. The lines are only a sketch.'),
    tasks: [
      { ask: t('点一点哥哥们卖掉约瑟的地方。', 'Tap where the brothers sold Joseph.'), tap: 'Dothan', refs: ['Genesis 37:17-28'], view: near(top),
        yes: t('对，是多坍。约瑟先到示剑，又往前走才找到他们。', 'Yes, Dothan. Joseph went to Shechem first and had to go farther to find them.'),
        no: t('不对。他从示剑又往前走了一段。', 'is not the place. He had to go on from Shechem.') },
      { ask: t('点一点约瑟和父亲重新见面的地方。', 'Tap where Joseph and his father met again.'), tap: 'Goshen', refs: ['Genesis 46:28-29'], view: near(low),
        yes: t('对，是歌珊。约瑟套车到这里来迎接父亲。', 'Yes, Goshen. Joseph came there in his chariot to meet his father.'),
        no: t('不对。要找他父亲一家在埃及住下的地方。', 'is not the place. Look for where his father’s family settled in Egypt.') },
    ],
    labels: [
      put(top, hebron, t('希伯仑', 'Hebron'), { side: 'r', knot: true, facts: [1] }),
      put(top, shechem, t('示剑', 'Shechem'), { side: 'r', knot: true, facts: [2] }),
      put(top, dothan, t('多坍', 'Dothan'), { side: 'r', knot: true, facts: [3] }),
      put(top, [35.8, 31.94], t('约旦河', 'Jordan'), { side: 'c', kind: 'water' }),
      put(low, egypt, t('埃及', 'Egypt'), { side: 'r', knot: true, facts: [4, 5], unsure: true }),
      put(low, beersheba, t('别是巴', 'Beersheba'), { side: 'b', knot: true, facts: [6] }),
      put(low, goshen, t('歌珊', 'Goshen'), { side: 't', knot: true, facts: [7], unsure: true }),
      put(low, [32.7, 32.0], MIDDLE, { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('希伯仑', 'Hebron'), text: t('哥哥们在外面放羊。雅各打发约瑟去看他们平安不平安。', 'The brothers are away with the flock. Jacob sends Joseph to see if they are well.'), refs: ['Genesis 37:12-14'] },
      { name: t('示剑', 'Shechem'), text: t('他在田野里迷了路。有人告诉他，哥哥们往多坍去了。', 'He wanders in the fields. A man tells him that his brothers have gone on to Dothan.'), refs: ['Genesis 37:14-17'] },
      { name: t('多坍', 'Dothan'), text: t('哥哥们剥下他的彩衣，把他丢在坑里，又把他卖给往埃及去的商人。', 'His brothers strip off his tunic, throw him into a pit, and sell him to traders on their way to Egypt.'), refs: ['Genesis 37:23-28'] },
      { name: t('埃及', 'Egypt'), text: t('法老的护卫长波提乏买了他。多年以后，法老派他治理埃及全地。', 'Potiphar, captain of Pharaoh’s guard, buys him. Years later Pharaoh sets him over all the land.'), refs: ['Genesis 37:2', 'Genesis 39:1', 'Genesis 41:41', 'Genesis 41:46'] },
      { name: t('哥哥们来买粮', 'The brothers come for grain'), text: t('迦南有饥荒，约瑟的十个哥哥下埃及买粮，向他下拜。', 'There is famine in Canaan. Joseph’s ten brothers come to buy grain and bow down to him.'), refs: ['Genesis 42:3-6'] },
      { name: t('别是巴', 'Beersheba'), text: t('雅各带着全家上路。神在夜里对他说，下埃及去不要害怕。', 'Jacob sets out with his whole family. At night God tells him not to be afraid to go down to Egypt.'), refs: ['Genesis 46:1-4'] },
      { name: t('歌珊', 'Goshen'), text: t('约瑟套车来迎接父亲，伏在他的颈项上哭了许久。', 'Joseph comes in his chariot to meet his father. He holds him and weeps for a long time.'), refs: ['Genesis 46:28-29'] },
    ],
  };
}

function exodus(): SheetFigure {
  const s = sheet(4, 4, 312, 31.4, 34.76, 28.02, 31.5);
  const G = (...p: P[]) => p.map(s.to);
  const { rameses, succoth, rephidim } = PLACE;
  // A touch south of Jebel Musa, so that its knot stands clear of Rephidim.
  const sinai: P = [PLACE.sinai[0] + 0.02, PLACE.sinai[1] - 0.05];
  const sea: P = [32.46, 30.2];
  const springs: P = [32.92, 29.38];
  const sin: P = [33.26, 29.05];
  const legs = [
    G(rameses, [32.05, 30.74], succoth), G(succoth, [32.3, 30.45], sea), G(sea, [32.72, 30.0], [32.82, 29.66], springs),
    G(springs, [33.14, 29.2], sin), G(sin, [33.56, 28.92], rephidim), G(rephidim, [33.95, 28.68], sinai),
  ];
  const short = G([32.18, 30.94], [32.6, 31.0], [33.1, 31.0], [33.8, 31.08], [34.3, 31.27], [34.52, 31.42]);
  const wave = (x: number, y: number) => ink([[x, y], [x + 4, y - 2.4], [x + 8, y], [x + 12, y - 2.4], [x + 16, y]], 1);
  const palm = ink([[0, 0], [1, -9], [0, -17]], 1.5) + [[-9, -14], [-7, -21], [1, -24], [8, -21], [9, -13]].map(([x, y]) => ink([[0, -17], [x * 0.6, (y - 19) / 2 - 1], [x, y]], 1.1)).join('');
  const peak = ink([[-26, 0], [-13, -17], [-7, -13], [2, -29], [12, -12], [17, -15], [28, 0]], 1.6) + ink([[2, -29], [4, -18], [1, -9]], 0.9) + ink([[-13, -17], [-11, -9]], 0.9);
  const [qx, qy] = s.to(sea);
  const art = [
    ground('exodus-map', s, { rivers: ['nile', 'nileEast'], gap: 2.4 }),
    '<g clip-path="url(#exodus-map)">', hills(s, [[33.72, 28.4], [33.5, 28.62], [34.3, 28.9], [33.5, 29.5], [34.3, 29.1], [34.35, 29.7], [33.4, 30.0], [34.0, 30.05], [34.3, 30.5], [33.7, 30.5]]),
    ring(s, sea, 25, 44), wave(qx - 20, qy - 25), wave(qx + 2, qy - 19), wave(qx - 20, qy + 27), wave(qx + 1, qy + 34), at(...s.to([34.0, 29.34]), palm, 0.95), at(...s.to([34.33, 28.32]), peak, 0.75),
    ink(short.slice(0, 3), 1.2), ink(short.slice(2, 5), 1.2), ink(short.slice(4), 1.2),
    ...legs.map((l, i) => step(i + 2, stitches(l, 3.2, 8, 4) + arrow(l, i === 5 ? 0.45 : 0.55, 7))), '</g>',
  ].join('');
  return {
    id: 'exodus-road', kind: 'sheet', w: 320, h: Math.ceil(s.y + s.h + 5), art, mapCredit: true, walk: TAP,
    title: t('从兰塞到西奈', 'From Rameses to Sinai'),
    lead: t('没有人能确定这条路。针脚只是把经文的次序连起来。', 'Nobody is sure of this road. The stitches only join the places in the order of the text.'),
    note: t('这些地方的位置多半有争议。过海的地点有好几种看法，从尼罗河三角洲边上的湖，到今天红海的北端，也有人看得更远，图上只画了一个大圈。西奈山放在传统的地点，就是西奈半岛南部的穆萨山，学者另有别的看法。红线随着这些看法走，换一个看法，线就要改。', 'Most of these sites are disputed. Scholars place the sea crossing anywhere from the lakes beside the Nile delta to the north end of the Red Sea, and some look farther off, so the map has only a wide ring. Mount Sinai is put at its traditional site, Jebel Musa in the south of the peninsula; scholars have proposed others. The red line follows these choices and would change with them.'),
    labels: [
      put(s, rameses, t('兰塞', 'Rameses'), { side: 't', knot: true, facts: [1], unsure: true }),
      put(s, succoth, t('疏割', 'Succoth'), { side: 'r', knot: true, facts: [2], unsure: true }),
      put(s, sea, t('海', 'The sea'), { side: 'c', knot: true, bare: true, facts: [3], unsure: true }),
      put(s, [32.66, 30.32], t('过海？', 'Sea crossing?'), { side: 'r', facts: [3], unsure: true }),
      put(s, springs, t('玛拉和以琳', 'Marah and Elim'), { side: 'r', narrow: true, knot: true, facts: [4], unsure: true }),
      put(s, sin, t('汛的旷野', 'Wilderness of Sin'), { side: 'l', narrow: true, knot: true, facts: [5], unsure: true }),
      put(s, rephidim, t('利非订', 'Rephidim'), { side: 't', dx: 12, knot: true, facts: [6], unsure: true }),
      put(s, sinai, t('西奈？', 'Sinai?'), { side: 'b', knot: true, facts: [7], unsure: true }),
      put(s, [33.5, 30.83], t('近路', 'The near road'), { side: 'c', kind: 'note' }),
      put(s, [32.6, 31.36], MIDDLE, { side: 'c', kind: 'water' }),
      put(s, [33.3, 28.42], t('红海', 'Red Sea'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('兰塞', 'Rameses'), text: t('法老夜里叫摩西和亚伦带百姓走。以色列人从这里往疏割去。', 'In the night Pharaoh tells Moses and Aaron to take the people and go. Israel sets out from here for Succoth.'), refs: ['Exodus 12:31', 'Exodus 12:37'] },
      { name: t('疏割和以倘', 'Succoth and Etham'), text: t('非利士地的路虽近，神却领他们绕道走旷野。日间有云柱，夜间有火柱。', 'The road by the land of the Philistines is near, but God leads them round through the wilderness. A pillar of cloud goes ahead by day, a pillar of fire by night.'), refs: ['Exodus 13:17-22'] },
      { name: t('海', 'The sea'), text: t('摩西向海伸杖，神用大东风使海水一夜退去。以色列人在海中走干地过去。', 'Moses stretches out his hand over the sea. All night God drives the sea back with a strong east wind, and Israel walks through on dry ground.'), refs: ['Exodus 14:21-22'] },
      { name: t('玛拉和以琳', 'Marah and Elim'), text: t('玛拉的水是苦的。摩西照神的指示把一棵树丢进去，水就变甜了。以琳有十二股水泉，七十棵棕树。', 'The water at Marah is bitter. God shows Moses a tree; he throws it in, and the water turns sweet. Elim has twelve springs and seventy palm trees.'), refs: ['Exodus 15:23-27'] },
      { name: t('汛的旷野', 'The wilderness of Sin'), text: t('百姓抱怨说，他们要饿死了。神使粮食从天降下，叫他们每天收每天的分。', 'The people complain that they will starve. God rains bread from the sky, and they are to gather a day’s portion every day.'), refs: ['Exodus 16:1-4', 'Exodus 16:13-15'] },
      { name: t('利非订', 'Rephidim'), text: t('百姓没有水喝。摩西照神的话击打磐石，水就流出来。', 'There is no water to drink. Moses strikes the rock as God tells him, and water comes out.'), refs: ['Exodus 17:1-6'] },
      { name: t('西奈', 'Sinai'), text: t('他们在山下安营。摩西上山，神在那里对他说话。', 'They camp in front of the mountain. Moses goes up, and God speaks to him there.'), refs: ['Exodus 19:2-3'] },
    ],
  };
}

function wilderness(): SheetFigure {
  const s = sheet(4, 4, 312, 33.0, 36.55, 28.05, 32.3);
  const G = (...p: P[]) => p.map(s.to);
  const { sinai, hazeroth, kadesh, hor } = PLACE;
  const loop: P = [35.02, 29.8];
  const south: P = [35.45, 29.42];
  const moab: P = [35.72, 31.86];
  // The bronze snake on its pole, Numbers 21:9.
  const snake = ink([[0, 0], [0.4, -17], [0, -34]], 1.5) + ink([[-7, -28], [0, -28.6], [7, -28]], 1.4) + ink([[5, -5], [-4, -8], [4.6, -13], [-4.4, -17], [4.4, -21.6], [-3.6, -25], [2, -32], [6.6, -33.4]], 1.7) + dot(7, -33.5, 1.4);
  const legs: [number, P[]][] = [
    [2, G(sinai, [34.2, 28.68], hazeroth)],
    [3, G(hazeroth, [34.42, 29.4], [34.3, 30.0], kadesh)],
    [4, G(kadesh, [34.72, 30.4], [34.98, 30.15], loop, [34.86, 29.62], [34.62, 29.78])],
    [5, G([34.62, 29.78], [34.52, 30.1], [34.42, 30.4], kadesh)],
    [6, G(kadesh, [34.9, 30.62], [35.2, 30.5], hor)],
    [7, G(hor, [35.26, 30.0], [35.24, 29.62], south)],
    [8, G(south, [35.82, 29.72], [36.0, 30.3], [36.02, 30.86], [36.08, 31.3], [36.02, 31.66], moab)],
  ];
  const art = [
    ground('wilderness-map', s, { rivers: ['jordanLower', 'zered'], gap: 2.4 }),
    '<g clip-path="url(#wilderness-map)">', hills(s, [[33.7, 28.45], [34.25, 28.4], [33.75, 28.85], [34.1, 29.3], [33.6, 29.5], [33.8, 30.1], [35.64, 30.56], [35.78, 30.32], [35.6, 29.8], [35.84, 30.72], [35.85, 31.4], [34.95, 31.75], [35.1, 31.98]]),
    at(...s.to([34.18, 30.86]), well(), 0.85), at(...s.to([36.2, 31.86]), tent(), 0.62), at(...s.to([35.98, 29.3]), snake, 0.95),
    ...legs.map(([n, l]) => step(n, stitches(l, 3, 7, 4) + arrow(l, n === 4 ? 0.3 : 0.5, 7))), '</g>',
  ].join('');
  return {
    id: 'wilderness-road', kind: 'sheet', w: 320, h: Math.ceil(s.y + s.h + 5), art, mapCredit: true, walk: TAP,
    title: t('从西奈到约旦河边', 'From Sinai to the Jordan'),
    lead: t('没有人能确定这条路。针脚只是把经文的次序连起来。', 'Nobody is sure of this road. The stitches only join the places in the order of the text.'),
    note: t('西奈、哈洗录和何珥山的位置都有争议。图上用的是传统的西奈山，何珥山也放在传统的地点，不过现在很多学者在离加低斯更近的地方找它。加低斯多半认为在今天的库代拉特泉；有人认为有两个加低斯。民数记 33 章列出了沿途的营地，可是很多营地今天找不到，所以环绕西珥山的一圈和绕过以东的路都是示意。西珥山一般认为就是以东的山地，图上的那一圈画在山地的西边。圣经没有写铜蛇立在哪一处，图上放在绕过以东的路上。', 'The sites of Sinai, Hazeroth and Mount Hor are disputed. The map uses the traditional Mount Sinai and the traditional Mount Hor, though many scholars now look for Mount Hor nearer to Kadesh. Most scholars put Kadesh at the spring now called Ain el-Qudeirat, and some think there were two places of that name. Numbers 33 lists camps along the way, but many of them cannot be found today, so the loop round Mount Seir and the way round Edom are only a sketch. Mount Seir is usually taken to be the hills of Edom, and the map draws the loop to the west of them. The Bible does not name the spot where the bronze snake stood; the map puts it on the way round Edom.'),
    labels: [
      put(s, sinai, t('西奈？', 'Sinai?'), { side: 'b', knot: true, facts: [1], unsure: true }),
      put(s, hazeroth, t('哈洗录', 'Hazeroth'), { side: 'l', knot: true, facts: [2], unsure: true }),
      put(s, kadesh, t('加低斯', 'Kadesh'), { side: 'l', knot: true, facts: [3, 5], unsure: true }),
      put(s, loop, t('西珥山附近', 'Near Mount Seir'), { side: 'c', knot: true, bare: true, facts: [4], unsure: true }),
      put(s, hor, t('何珥山', 'Mount Hor'), { side: 't', knot: true, facts: [6], unsure: true }),
      put(s, south, t('绕过以东', 'Round Edom'), { side: 'b', knot: true, facts: [7], unsure: true }),
      put(s, moab, t('摩押平原', 'Plains of Moab'), { side: 't', knot: true, facts: [8] }),
      put(s, [35.68, 30.06], t('以东', 'Edom'), { side: 'c', kind: 'land' }),
      put(s, [34.82, 31.2], t('迦南', 'Canaan'), { side: 'c', kind: 'land' }),
      put(s, [35.36, 31.5], DEAD, { side: 'l', kind: 'water' }),
      put(s, [34.62, 28.42], t('红海', 'Red Sea'), { side: 'c', kind: 'water' }),
      put(s, [35.74, 31.1], t('撒烈溪', 'Zered'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('西奈', 'Sinai'), text: t('出埃及后第二年，云彩从帐幕收上去，以色列人就起行。', 'In the second year after they left Egypt, the cloud lifts from the tabernacle, and Israel sets out.'), refs: ['Numbers 10:11-13'] },
      { name: t('哈洗录', 'Hazeroth'), text: t('米利暗在营外关锁了七天。百姓等到她回来才起行。', 'Miriam is shut out of the camp for seven days. The people wait until she is brought back.'), refs: ['Numbers 11:35', 'Numbers 12:15-16'] },
      { name: t('加低斯', 'Kadesh'), text: t('探子窥探迦南四十天，回到这里。百姓听了他们的报告就哭号，想回埃及去。', 'After forty days in Canaan the spies come back here. The people hear their report, weep, and want to go back to Egypt.'), refs: ['Numbers 13:25-26', 'Numbers 14:1-4'] },
      { name: t('绕行西珥山', 'Round Mount Seir'), text: t('他们在西珥山绕行了许多日子。从离开加低斯到过撒烈溪，共三十八年。', 'They go round Mount Seir for a long time. Thirty-eight years pass from the day they leave Kadesh until they cross the brook Zered.'), refs: ['Deuteronomy 2:1', 'Deuteronomy 2:14'] },
      { name: t('又到加低斯', 'Kadesh again'), text: t('米利暗死在这里。摩西求以东王让他们经过，以东王不肯。', 'Miriam dies here. Moses asks the king of Edom to let them pass, and he refuses.'), refs: ['Numbers 20:1', 'Numbers 20:14-21'] },
      { name: t('何珥山', 'Mount Hor'), text: t('亚伦死在山顶。百姓为他哀哭了三十天。', 'Aaron dies on the top of the mountain. The people weep for him for thirty days.'), refs: ['Numbers 20:22-29'] },
      { name: t('绕过以东', 'Round Edom'), text: t('他们往红海那条路走，要绕过以东地。百姓又抱怨神和摩西。神使火蛇进到他们中间，咬死了许多人。摩西照神的话造了一条铜蛇，挂在杆子上。', 'They take the way to the Red Sea to go round Edom, and the people speak against God and Moses again. God sends venomous snakes among them, and many die. As God tells him, Moses makes a bronze snake and sets it on a pole.'), refs: ['Numbers 21:4-9'] },
      { name: t('摩押平原', 'The plains of Moab'), text: t('他们在约旦河东、耶利哥对面安营。神在尼波山让摩西看见那地。摩西死在摩押地。', 'They camp east of the Jordan, across from Jericho. On Mount Nebo God shows Moses the land. Moses dies in Moab.'), refs: ['Numbers 22:1', 'Deuteronomy 34:1-5'] },
    ],
  };
}

function canaan(): SheetFigure {
  const s = sheet(4, 4, 312, 35.04, 35.76, 31.69, 32.33);
  const G = (...p: P[]) => p.map(s.to);
  const { shittim, gilgal, jericho, ai, bethel, shechem, ebal, gerizim } = PLACE;
  const cross = G(shittim, [35.6, 31.846], [35.555, 31.855], gilgal);
  const toJericho = G(gilgal, [35.48, 31.858], jericho);
  const up = G(jericho, [35.38, 31.888], [35.32, 31.89], ai);
  const north = G(ai, [35.3, 31.98], [35.255, 32.08], [35.29, 32.15], shechem);
  const [gx, gy] = s.to(gilgal);
  const [jx, jy] = s.to(jericho);
  // Twelve stones from the river, Joshua 4:20.
  const stones = Array.from({ length: 12 }, (_, i) => { const x = -25 + (i % 6) * 10 + (i > 5 ? 3 : 0); const y = i > 5 ? -6 : 0; return ink([[x - 4, y], [x - 3, y - 5], [x + 2, y - 5.6], [x + 4, y - 1], [x, y + 0.8]], { w: 1.2, closed: true }); }).join('');
  const wall = ink([[-22, 0], [-22, -11], [-15, -11], [-15, -7], [-9, -7], [-9, -12]], 1.4) + ink([[-7, 0], [-3, -6], [2, -3], [5, 0]], 1.3) + ink([[8, 0], [9, -9], [14, -8], [15, -13], [22, -12], [22, 0]], 1.4) + ink([[-25, 0.4], [0, 1], [26, 0]], 1.3);
  const art = [
    ground('canaan-map', s, { detail: true, rivers: ['jordanLower'], gap: 3 }),
    '<g clip-path="url(#canaan-map)">', hills(s, [[35.14, 32.05], [35.18, 32.13], [35.36, 32.06], [35.46, 32.14], [35.13, 31.82], [35.22, 31.78], [35.34, 31.79], [35.7, 32.0], [35.71, 32.14], [35.42, 31.98], [35.68, 32.26]]),
    at(...s.to([35.22, 32.285]), altar(), 0.85), at(...s.to([35.4, 32.255]), oak(), 0.7), at(gx - 44, gy + 46, stones, 0.85), at(jx - 6, jy - 43, wall, 0.95), at(...s.to([35.71, 31.8]), tent(), 0.6),
    dot(...s.to(bethel), 2.4),
    step(2, thread(cross) + arrow(cross, 0.6)), step(3, thread(toJericho, { w: 3 })), step(4, thread(up) + arrow(up, 0.55)), step(5, stitches(north) + arrow(north, 0.55)), '</g>',
  ].join('');
  const h = Math.ceil(s.y + s.h + 5);
  return {
    id: 'into-canaan', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('过约旦河，进迦南', 'Over the Jordan into Canaan'),
    lead: t('约书亚记 3 到 8 章，还有 24 章。针脚表示经文没有写他们怎样走到那里。', 'Joshua 3 to 8, and chapter 24. Stitches: the text does not say how they got there.'),
    note: t('吉甲的位置不确定。艾城多半认为在艾特泰勒（et-Tell），可是考古学家在那里没有找到约书亚时代有人住的痕迹，所以学者对这座城有不同的解释。圣经没有写他们走哪条路，路线是示意。', 'The site of Gilgal is uncertain. Ai is usually placed at et-Tell, but digs there found no sign that people lived on it in Joshua’s time, so scholars explain this city in different ways. The Bible does not describe the roads, so the lines are only a sketch.'),
    tasks: [
      { ask: t('点一点约书亚把河里取来的十二块石头立起来的地方。', 'Tap where Joshua set up the twelve stones taken from the river.'), tap: 'Gilgal', refs: ['Joshua 4:19-22'], view: [s.to([35, 32.03])[1], h - 8],
        yes: t('对，是吉甲。以后孩子会问这些石头是什么意思。', 'Yes, Gilgal. Children would later ask what the stones meant.'),
        no: t('不对。要找他们过河以后第一次安营的地方。', 'is not the place. Look for their first camp after the river.') },
      { ask: t('点一点约书亚最后召集各支派的地方。', 'Tap where Joshua gathered the tribes near the end of his life.'), tap: 'Shechem', refs: ['Joshua 24:1', 'Joshua 24:25-26'], view: [0, s.to([35, 31.79])[1]],
        yes: t('对，是示剑。他在那里与百姓立约，又立了一块大石头。', 'Yes, Shechem. He made a covenant with the people there and set up a great stone.'),
        no: t('不对。要找北边两座山中间的地方。', 'is not the place. Look in the north, between two mountains.') },
    ],
    labels: [
      put(s, shittim, t('什亭', 'Shittim'), { side: 't', knot: true, facts: [1], unsure: true }),
      put(s, gilgal, t('吉甲', 'Gilgal'), { side: 'b', knot: true, facts: [2], unsure: true }),
      put(s, jericho, t('耶利哥', 'Jericho'), { side: 't', knot: true, facts: [3] }),
      put(s, ai, t('艾城？', 'Ai?'), { side: 'b', knot: true, facts: [4], unsure: true }),
      put(s, shechem, t('示剑', 'Shechem'), { side: 'r', knot: true, facts: [5, 6] }),
      put(s, [ebal[0], ebal[1] + 0.036], t('以巴路山', 'Mount Ebal'), { side: 'l', kind: 'land', narrow: true, facts: [5] }),
      put(s, [gerizim[0], gerizim[1] - 0.05], t('基利心山', 'Mount Gerizim'), { side: 'l', kind: 'land', narrow: true, facts: [5] }),
      put(s, bethel, t('伯特利', 'Bethel'), { side: 'l', kind: 'land' }),
      put(s, [35.6, 32.08], t('约旦河', 'Jordan'), { side: 'r', kind: 'water' }),
      put(s, [35.49, 31.72], DEAD, { side: 'l', kind: 'water' }),
    ],
    facts: [
      { name: t('从什亭到约旦河', 'From Shittim to the Jordan'), text: t('抬约柜的祭司脚一入水，上游的水就停住。百姓从干地上过去。', 'When the priests with the ark step into the river, the water from above stops. The people cross on dry ground.'), refs: ['Joshua 3:1', 'Joshua 3:14-17'] },
      { name: t('吉甲', 'Gilgal'), text: t('约书亚把从河中取来的十二块石头立在这里。他们吃了迦南的出产，吗哪就止住了。', 'Joshua sets up twelve stones taken from the river. They eat the produce of Canaan, and the manna stops.'), refs: ['Joshua 4:19-24', 'Joshua 5:10-12'] },
      { name: t('耶利哥', 'Jericho'), text: t('祭司吹角，百姓大声呼喊，城墙就塌陷了。', 'The priests blow the trumpets, the people shout, and the wall falls down.'), refs: ['Joshua 6:15-20'] },
      { name: t('艾城', 'Ai'), text: t('第一次攻城，他们败退了。后来他们在城西设下伏兵，夺了城。', 'The first attack fails, and they flee. Later they set an ambush west of the city and take it.'), refs: ['Joshua 7:2-5', 'Joshua 8:9-19'] },
      { name: t('以巴路山和基利心山', 'Mount Ebal and Mount Gerizim'), text: t('约书亚在以巴路山筑坛。百姓一半对着这座山，一半对着那座山，听他宣读律法。', 'Joshua builds an altar on Mount Ebal. Half the people face one mountain and half face the other, and he reads the law aloud.'), refs: ['Joshua 8:30-35'] },
      { name: t('示剑', 'Shechem'), text: t('约书亚晚年召集各支派来到这里，叫他们选择要事奉谁。他在这里与百姓立约。', 'In his old age Joshua gathers the tribes here and tells them to choose whom they will serve. He makes a covenant with the people here.'), refs: ['Joshua 23:1-2', 'Joshua 24:1', 'Joshua 24:15', 'Joshua 24:25'] },
    ],
  };
}

function ruth(): SheetFigure {
  const s = sheet(4, 4, 312, 34.98, 36.08, 31.1, 31.98);
  const G = (...p: P[]) => p.map(s.to);
  const { bethlehem } = PLACE;
  const field: P = [35.86, 31.34];
  const way: P = [35.72, 31.72];
  const out = G(bethlehem, [35.3, 31.84], [35.52, 31.93], [35.84, 31.9], [36.03, 31.66], [35.98, 31.46], field);
  const first = G(field, [35.8, 31.5], [35.79, 31.64], way);
  const last = G(way, [35.56, 31.83], [35.36, 31.76], bethlehem);
  const base = s.y + s.h + 100;
  const xs = [46, 122, 198, 274];
  const person = (x: number, h: number) => { const k = h / 24; return `<path class="ink" d="M${curve(([[-4.6, 0], [-4, -8], [-3, -15.4], [0, -17.6], [3, -15.4], [4, -8], [4.8, 0], [0, 0.8]] as P[]).map(([a, b]): P => [x + a * k, base + b * k]), true, 2).map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}Z"/>${dot(x, base - 20.8 * k, 3 * k)}`; };
  const crown = ink([[266, base - 45], [265, base - 54], [270, base - 49], [274, base - 56], [278, base - 49], [283, base - 54], [282, base - 45]], 1.3);
  const tie = (i: number) => thread([[xs[i] + 13, base - 18], [(xs[i] + xs[i + 1]) / 2, base - 14], [xs[i + 1] - 13, base - 18]], { w: 3 });
  const [bx, by] = s.to(bethlehem);
  const art = [
    ground('ruth-map', s, { detail: true, rivers: ['jordanLower'], gap: 3 }),
    '<g clip-path="url(#ruth-map)">', hills(s, [[35.1, 31.86], [35.32, 31.6], [35.1, 31.5], [35.26, 31.38], [35.12, 31.24], [35.34, 31.22], [35.72, 31.2], [35.7, 31.46], [35.98, 31.18]]),
    at(bx - 34, by + 44, sheaf(), 0.9), at(bx - 8, by + 46, sheaf(), 0.75), at(...s.to([35.99, 31.28]), tent(), 0.6),
    step(2, stitches(out) + arrow(out, 0.42)), step(3, thread(first) + arrow(first, 0.55)), step(4, thread(last) + arrow(last, 0.5)), '</g>',
    ink([[8, base + 1], [160, base + 2], [312, base + 0.6]], 1.3), ...xs.map((x, i) => person(x, i === 1 ? 38 : 42)), crown, at(20, base, sheaf(), 0.6), at(300, base, house(), 1),
    step(6, tie(0)), step(7, tie(1) + tie(2)),
  ].join('');
  const h = Math.ceil(base + 38);
  const who = (i: number, zh: string, en: string, n: number): Label => ({ x: xs[i], y: base + 21, text: t(zh, en), side: 'c', kind: 'person', facts: [n] });
  return {
    id: 'ruth-road', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('路得的路', 'Ruth’s road'),
    lead: t('针脚是拿俄米一家去摩押的路。实线是拿俄米回来的路，下面接着这一家的家谱。', 'Stitches: Naomi’s family goes to Moab. Solid line: Naomi comes back. The family line goes on below.'),
    note: t('圣经没有写她们住在摩押的什么地方，也没有写拿俄米在哪里劝儿媳回家，所以这两处只标出大概。圣经也没有写她们走哪条路，图上画的是死海北边。', 'The Bible does not say where in Moab they lived, or where on the road Naomi told her daughters-in-law to go home, so both places are marked roughly. It does not describe the road either; the map draws it north of the Dead Sea.'),
    tasks: [
      { ask: t('点一点路得拾麦穗的地方。', 'Tap where Ruth gathered barley.'), tap: 'Bethlehem', refs: ['Ruth 1:22', 'Ruth 2:3'], view: near(s),
        yes: t('对，是伯利恒。那时候正开始割大麦。', 'Yes, Bethlehem. The barley harvest was just beginning.'),
        no: t('不对。要找拿俄米的家乡。', 'is not the place. Look for Naomi’s home town.') },
      { ask: t('大卫的祖父是谁？点他的名字。', 'Who was David’s grandfather? Tap his name.'), tap: 'Obed', refs: ['Ruth 4:17'], view: [base - 66, h],
        yes: t('对，是俄备得。他是路得和波阿斯的儿子。', 'Yes, Obed. He was the son of Ruth and Boaz.'),
        no: t('不对。从大卫往回数两代。', 'is not the answer. Count back two generations from David.') },
    ],
    labels: [
      put(s, bethlehem, t('伯利恒', 'Bethlehem'), { side: 't', knot: true, facts: [1, 4] }),
      put(s, field, t('摩押', 'Moab'), { side: 'b', knot: true, facts: [2], unsure: true }),
      put(s, way, t('路上', 'The road'), { side: 'r', knot: true, facts: [3], unsure: true }),
      put(s, [35.49, 31.42], DEAD, { side: 'c', kind: 'water' }),
      who(0, '波阿斯', 'Boaz', 5), who(1, '俄备得', 'Obed', 6), who(2, '耶西', 'Jesse', 7), who(3, '大卫', 'David', 7),
    ],
    facts: [
      { name: t('伯利恒', 'Bethlehem'), text: t('国中有饥荒。拿俄米跟着丈夫，带着两个儿子去摩押寄居。', 'There is a famine. Naomi, her husband and their two sons go to live in Moab.'), refs: ['Ruth 1:1-2'] },
      { name: t('摩押', 'Moab'), text: t('拿俄米的丈夫死了。两个儿子娶了摩押女子，后来也死了。', 'Naomi’s husband dies. Her two sons marry Moabite women, and later they die too.'), refs: ['Ruth 1:3-5'] },
      { name: t('回去的路上', 'On the road back'), text: t('拿俄米听说家乡又有粮食了，就动身回去。她在路上劝两个儿媳各回娘家。', 'Naomi hears that there is food at home again and sets out. On the way she tells her two daughters-in-law to go back to their mothers’ homes.'), refs: ['Ruth 1:6-8'] },
      { name: t('又到伯利恒', 'Bethlehem again'), text: t('拿俄米到的时候，正开始割大麦。路得去拾麦穗，恰巧到了波阿斯的田里。', 'Naomi arrives as the barley harvest begins. Ruth goes to glean and happens to come to the field of Boaz.'), refs: ['Ruth 1:22', 'Ruth 2:3'] },
      { name: t('波阿斯', 'Boaz'), text: t('他在城门口当着长老，买下以利米勒家的产业，又娶了路得。', 'At the town gate, in front of the elders, he buys what belonged to Elimelech’s family and takes Ruth as his wife.'), refs: ['Ruth 4:1-2', 'Ruth 4:9-13'] },
      { name: t('俄备得', 'Obed'), text: t('神使路得怀孕，她生了一个儿子。拿俄米把孩子抱在怀中。', 'God enables Ruth to conceive, and she has a son. Naomi holds the child in her arms.'), refs: ['Ruth 4:13-17'] },
      { name: t('耶西和大卫', 'Jesse and David'), text: t('俄备得是耶西的父亲，耶西是大卫的父亲。', 'Obed is the father of Jesse, and Jesse is the father of David.'), refs: ['Ruth 4:17', 'Ruth 4:21-22'] },
    ],
  };
}

export const laterMaps = () => [joseph(), exodus(), wilderness(), canaan(), ruth()];
