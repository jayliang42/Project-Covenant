// The maps for the first ten lessons; maps2.ts has the later ones. Roads are drawn by eye between the places the text names; the notes say so.
import type { Label, Sheet as SheetFigure, Text } from './types.ts';
import { arrow, at, ink, step, stitches, thread, type P } from './pen.ts';
import { ground, PLACE, sheet, type Sheet } from './geo.ts';
import { altar, camel, hill, jar, oak, stairway, tent, well } from './motifs.ts';

export const t = (zh: string, en: string): Text => ({ zh, en });
export const TAP = t('点地名，或按箭头', 'Tap a place or an arrow');
export const put = (s: Sheet, p: P, text: Text, o: Partial<Label> = {}): Label => { const [x, y] = s.to(p); return { x, y, text, kind: 'place', ...o }; };
export const hills = (s: Sheet, pts: P[]) => pts.map((p) => at(...s.to(p), hill())).join('');
const RANGE: P[] = [[35.0, 31.78], [35.31, 32.06], [35.05, 32.1], [35.1, 32.43], [34.95, 32.3]];
const EAST: P[] = [[35.78, 31.62], [35.86, 31.42], [35.8, 31.92], [35.92, 32.02], [35.86, 32.36], [35.74, 32.4]];

/** The wide sheet above, the close sheet below, and two lines that show which part is enlarged. */
function twoSheets(id: string, lat: [number, number], close: [number, number]) {
  const small = sheet(4, 4, 312, 27.2, 48.4, lat[0], lat[1]);
  const y = small.y + small.h + 30;
  const large = sheet(4, y, 312, 34.42, 36.2, close[0], close[1]);
  const [ax, ay] = small.to([34.42, close[1] + 0.25]);
  const [bx, by] = small.to([36.2, close[0] - 0.1]);
  const lens = ink([[ax, ay], [bx, ay]], 1.2) + ink([[bx, ay], [bx, by]], 1.2) + ink([[bx, by], [ax, by]], 1.2) + ink([[ax, by], [ax, ay]], 1.2) + ink([[ax, by], [large.x, y]], 0.8) + ink([[bx, by], [large.x + large.w, y]], 0.9);
  return { small, large, h: Math.ceil(y + large.h + 5), lens };
}

/** The close sheet, for a task. */
export const near = (s: Sheet): [number, number] => [s.y - 4, s.y + s.h + 5];

function abraham(): SheetFigure {
  const { small, large, h, lens } = twoSheets('abraham', [29, 38], [31.3, 32.5]);
  const S = (...p: P[]) => p.map(small.to);
  const L = (...p: P[]) => p.map(large.to);
  const { ur, haran, shechem, bethel, hebron, egypt } = PLACE;
  const out = S(ur, [45.2, 32.2], [43.5, 34.0], [41.0, 35.3], haran);
  const south = S(haran, [37.4, 36.0], [36.7, 34.4], [35.7, 33.0], [35.25, 32.2]);
  const down = S([35.2, 31.9], [34.7, 31.0], [33.2, 30.6], egypt);
  const l1 = L([35.62, 32.62], [35.52, 32.42], shechem);
  const l2 = L(shechem, [35.21, 32.08], bethel);
  const l3 = L(bethel, [34.96, 31.76], [34.76, 31.5], [34.55, 31.24]);
  const l4 = L([34.74, 31.24], [34.89, 31.5], [35.06, 31.74], bethel);
  const l5 = L(bethel, [35.27, 31.72], hebron);
  const art = [
    ground('abraham-wide', small, { rivers: ['euphrates', 'tigris', 'nile', 'nileEast'] }),
    step(2, thread(out, { w: 3 }) + arrow(out, 0.5, 5)), step(3, thread(south, { w: 3 }) + arrow(south, 0.45, 5)),
    step(5, thread(down, { w: 2.2 })), lens,
    ground('abraham-near', large, { detail: true, rivers: ['jordan', 'jordanLower'], gap: 3 }),
    `<g clip-path="url(#abraham-near)">`, hills(large, RANGE.concat(EAST)),
    at(...large.to([35.42, 32.2]), altar(), 0.9), at(...large.to([35.42, 31.9]), altar(), 0.9), at(...large.to([35.29, 31.49]), altar(), 0.9),
    step(3, thread(l1) + arrow(l1, 0.4)), step(4, thread(l2) + arrow(l2, 0.55)), step(5, thread(l3) + arrow(l3, 0.8)), step(6, thread(l4, { w: 2.6 }) + arrow(l4, 0.35)), step(7, thread(l5) + arrow(l5, 0.6)),
    '</g>',
  ].join('');
  return {
    id: 'abraham-journey', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    tasks: [
      { ask: t('点一点亚伯兰在迦南筑第一座坛的地方。', 'Tap where Abram built his first altar in Canaan.'), tap: 'Shechem', refs: ['Genesis 12:6-7'], view: near(large),
        yes: t('对，是示剑。神在那里说，要把这地赐给他的后裔。', 'Yes, Shechem. There God said he would give this land to Abram’s offspring.'),
        no: t('不对。要找他进迦南以后，经文写到的第一个地方。', 'is not the place. Look for the first place the text names after he enters Canaan.') },
    ],
    title: t('亚伯兰走过的路', 'The road Abram travelled'),
    lead: t('从吾珥到希伯仑，创世记 11:31 到 13:18。下面的图把迦南放大了。', 'From Ur to Hebron, Genesis 11:31 to 13:18. The lower map shows Canaan close up.'),
    note: t('吾珥在哪里有不同看法，图上用的是南部的吾珥。圣经没有写亚伯兰住在埃及的什么地方，也没有写他走哪条路，所以埃及只标出大概，路线是示意。', 'The site of Ur is debated; the map uses the southern one. The Bible does not say where in Egypt Abram stayed or which roads he took, so Egypt is marked roughly and the lines are only a sketch.'),
    labels: [
      put(small, ur, t('吾珥', 'Ur'), { side: 't', knot: true, facts: [1], unsure: true }),
      put(small, haran, t('哈兰', 'Haran'), { side: 'r', knot: true, facts: [2] }),
      put(small, egypt, t('埃及', 'Egypt'), { side: 'l', knot: true, facts: [5], unsure: true }),
      put(small, [31.1, 33.6], t('地中海', 'Mediterranean'), { side: 'c', kind: 'water' }),
      put(small, [41.3, 32.6], t('幼发拉底河', 'Euphrates'), { side: 'c', kind: 'water' }),
      put(large, shechem, t('示剑', 'Shechem'), { side: 'l', knot: true, facts: [3] }),
      put(large, bethel, t('伯特利', 'Bethel'), { side: 'l', knot: true, facts: [4, 6] }),
      put(large, hebron, t('希伯仑', 'Hebron'), { side: 'b', knot: true, facts: [7] }),
      put(large, [35.73, 31.52], t('死海', 'Dead Sea'), { side: 'c', kind: 'water' }),
      put(large, [35.78, 32.27], t('约旦河', 'Jordan'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('吾珥', 'Ur'), text: t('他拉带着亚伯兰、撒莱和罗得离开这里，要往迦南去。', 'Terah leaves with Abram, Sarai and Lot. They mean to go to Canaan.'), refs: ['Genesis 11:31'] },
      { name: t('哈兰', 'Haran'), text: t('他们走到这里就住下了。神叫亚伯兰离开，他就出发了。那年他七十五岁。', 'They stop here and settle. God tells Abram to leave, and he goes. He is seventy-five.'), refs: ['Genesis 11:31', 'Genesis 12:1-4'] },
      { name: t('示剑', 'Shechem'), text: t('神说要把这地赐给他的后裔。他在这里筑了一座坛。', 'God says he will give this land to Abram’s offspring. Abram builds an altar.'), refs: ['Genesis 12:6-7'] },
      { name: t('伯特利东边', 'East of Bethel'), text: t('他在伯特利和艾中间搭帐棚，又筑了一座坛。', 'He camps between Bethel and Ai and builds another altar.'), refs: ['Genesis 12:8'] },
      { name: t('埃及', 'Egypt'), text: t('迦南有饥荒，他就下埃及去。', 'There is a famine in Canaan, so he goes down to Egypt.'), refs: ['Genesis 12:10'] },
      { name: t('又到伯特利东边', 'East of Bethel again'), text: t('他从埃及上来，回到原来搭帐棚的地方。罗得在这里和他分开。', 'He comes up from Egypt to his old campsite. Here Lot and he part.'), refs: ['Genesis 13:3-4', 'Genesis 13:11'] },
      { name: t('希伯仑', 'Hebron'), text: t('他搬到幔利的橡树那里住，又筑了一座坛。', 'He moves to live by the oaks of Mamre and builds an altar there too.'), refs: ['Genesis 13:18'] },
    ],
  };
}

function jacob(): SheetFigure {
  const { small, large, h, lens } = twoSheets('jacob', [30.4, 37.8], [31.0, 32.5]);
  const S = (...p: P[]) => p.map(small.to);
  const L = (...p: P[]) => p.map(large.to);
  const { haran, shechem, bethel, hebron, beersheba, peniel } = PLACE;
  const goFar = S([35.2, 32.0], [35.5, 33.4], [36.1, 35.0], [37.4, 36.5], haran);
  const homeFar = S(haran, [38.2, 35.4], [37.0, 33.8], [36.1, 32.6], [35.7, 32.2]);
  const g1 = L(beersheba, [34.93, 31.5], [35.08, 31.78], bethel);
  const g2 = L(bethel, [35.12, 32.1], [35.13, 32.35], [35.24, 32.6]);
  const h1 = L([36.05, 32.62], [35.92, 32.38], peniel);
  const h2 = L(peniel, [35.6, 32.26], [35.44, 32.26], shechem);
  const h3 = L(shechem, [35.31, 32.06], bethel);
  const h4 = L(bethel, [35.3, 31.74], hebron);
  const art = [
    ground('jacob-wide', small, { rivers: ['euphrates', 'tigris', 'nile', 'nileEast'] }),
    step(3, stitches(goFar, 2.8, 6, 4) + arrow(goFar, 0.6, 5)), step(4, thread(homeFar, { w: 3 }) + arrow(homeFar, 0.5, 5)), lens,
    ground('jacob-near', large, { detail: true, rivers: ['jordan', 'jordanLower', 'jabbok'], gap: 3 }),
    '<g clip-path="url(#jacob-near)">', hills(large, RANGE.slice(2, 3).concat(EAST)),
    `<g class="clue">${at(...large.to([35.43, 31.86]), stairway(), 0.82)}</g>`, at(...large.to([35.41, 32.13]), tent(), 0.6),
    step(2, stitches(g1) + arrow(g1, 0.4)), step(3, stitches(g2) + arrow(g2, 0.55)),
    step(4, thread(h1) + arrow(h1, 0.5)), step(5, thread(h2) + arrow(h2, 0.5)), step(6, thread(h3) + arrow(h3, 0.55)), step(7, thread(h4) + arrow(h4, 0.6)),
    '</g>',
  ].join('');
  return {
    id: 'jacob-journey', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    tasks: [
      { ask: t('点一点雅各梦见梯子的地方。', 'Tap where Jacob dreamed of the stairway.'), tap: 'Bethel', refs: ['Genesis 28:12-19'], view: near(large),
        yes: t('对，是伯特利。这个名字的意思是“神的殿”。', 'Yes, Bethel. The name means “house of God.”'),
        no: t('不对。那时他刚离开别是巴，要往哈兰去。', 'is not the place. He had just left Beersheba for Haran.') },
      { ask: t('点一点他最早得名“以色列”的地方。', 'Tap where he was first given the name Israel.'), tap: 'Peniel', refs: ['Genesis 32:28-30'], view: near(large),
        yes: t('对，是毘努伊勒。这个名字的意思是“神的面”。', 'Yes, Peniel. The name means “face of God.”'),
        no: t('不对。要在约旦河东边找。', 'is not the place. Look east of the Jordan.') },
    ],
    title: t('雅各逃走，又回来', 'Jacob flees and returns'),
    lead: t('针脚是逃走的路，实线是二十年后回来的路。', 'Stitches: the road out. Solid line: the road home, twenty years later.'),
    note: t('毘努伊勒的位置是比较多人接受的看法。圣经没有写他走哪条路，路线是示意。', 'Peniel is placed where many scholars put it. The Bible does not describe the roads, so the lines are only a sketch.'),
    labels: [
      put(small, haran, t('哈兰', 'Haran'), { side: 'r', knot: true, facts: [3] }),
      put(small, [31.1, 33.6], t('地中海', 'Mediterranean'), { side: 'c', kind: 'water' }),
      put(small, [42.9, 32.4], t('幼发拉底河', 'Euphrates'), { side: 'c', kind: 'water' }),
      put(large, beersheba, t('别是巴', 'Beersheba'), { side: 'b', knot: true, facts: [1] }),
      put(large, bethel, t('伯特利', 'Bethel'), { side: 'l', knot: true, facts: [2, 6] }),
      put(large, peniel, t('毘努伊勒', 'Peniel'), { side: 'b', knot: true, facts: [4] }),
      put(large, shechem, t('示剑', 'Shechem'), { side: 't', knot: true, facts: [5] }),
      put(large, hebron, t('希伯仑', 'Hebron'), { side: 'b', dx: 2, knot: true, facts: [7] }),
      put(large, [35.76, 31.52], t('死海', 'Dead Sea'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('别是巴', 'Beersheba'), text: t('以扫想杀他，他就从这里往哈兰去。', 'Esau wants to kill him, so he sets out from here for Haran.'), refs: ['Genesis 27:41-43', 'Genesis 28:10'] },
      { name: t('伯特利', 'Bethel'), text: t('他梦见一个梯子顶着天。神说会带他回到这地。', 'He dreams of a stairway that reaches heaven. God says he will bring him back to this land.'), refs: ['Genesis 28:12-15'] },
      { name: t('哈兰', 'Haran'), text: t('他在舅舅拉班家里二十年，有了妻子、儿女和很多牲畜。', 'He spends twenty years with his uncle Laban and gains wives, children and many flocks.'), refs: ['Genesis 29:4-5', 'Genesis 30:43', 'Genesis 31:17-18', 'Genesis 31:41'] },
      { name: t('毘努伊勒', 'Peniel'), text: t('有一个人和他摔跤，直到黎明。他得了新名字，叫以色列。', 'A man wrestles with him until daybreak. He is given a new name, Israel.'), refs: ['Genesis 32:24-30'] },
      { name: t('示剑', 'Shechem'), text: t('他和以扫和好以后，先到疏割，后来到示剑，在城东搭帐棚，筑了一座坛。', 'After he and Esau make peace, he goes to Succoth first. Then he comes to Shechem, camps east of the city and builds an altar.'), refs: ['Genesis 33:4', 'Genesis 33:17-20'] },
      { name: t('又到伯特利', 'Bethel again'), text: t('神叫他回到这里。他筑了一座坛，神又向他显现，赐福给他。', 'God tells him to return here. He builds an altar, and God appears again and blesses him.'), refs: ['Genesis 35:1-7', 'Genesis 35:9'] },
      { name: t('希伯仑', 'Hebron'), text: t('他终于来到父亲以撒那里。', 'At last he comes to his father Isaac.'), refs: ['Genesis 35:27'] },
    ],
  };
}

function rebekah(): SheetFigure {
  const s = sheet(4, 4, 312, 32.3, 40.6, 29.35, 38.1);
  const G = (...p: P[]) => p.map(s.to);
  const home: P = [34.97, 31.4];
  const field: P = [34.6, 30.5];
  const city = PLACE.haran;
  const out = G(home, [35.4, 32.4], [36.1, 33.7], [36.7, 35.0], [37.6, 36.3], city);
  const back = G(city, [38.6, 35.5], [37.8, 34.0], [37.0, 32.6], [36.2, 31.3], [35.4, 30.46], field);
  const h = s.y + s.h;
  const line = Array.from({ length: 10 }, (_, i) => at(34 + i * 29.6, h + 40 + (i % 3) - 1, camel(i % 2 === 0), 0.6)).join('');
  const art = [
    ground('rebekah-map', s, { rivers: ['euphrates', 'jordan', 'jordanLower'], gap: 2.4 }),
    '<g clip-path="url(#rebekah-map)">', hills(s, [[36.6, 33.4], [35.9, 32.5], [36.9, 37.1], [37.6, 37.3], [40.0, 37.2]]),
    at(...s.to([39.75, 36.35]), well(), 1.05), at(...s.to([40.2, 36.33]), jar(), 0.95),
    step(2, stitches(out) + arrow(out, 0.5)), step(4, thread(back) + arrow(back, 0.5)), '</g>',
    line, thread([[4, h + 41], [90, h + 40], [200, h + 42], [316, h + 41]], { w: 3 }),
  ].join('');
  return {
    id: 'rebekah-journey', kind: 'sheet', w: 320, h: Math.ceil(h + 48), art, mapCredit: true, walk: TAP,
    title: t('为以撒找妻子的路', 'The road to find Isaac a wife'),
    lead: t('针脚是仆人去的路，实线是利百加来的路。仆人带了十匹骆驼。', 'The stitched line is the servant’s road. The solid line is Rebekah’s road. The servant took ten camels.'),
    note: t('虚线圈的数字表示位置不确定。这一章没有写亚伯拉罕的家在哪里，图上放在迦南南部。拿鹤的城在哪里也不确定。后来利百加说她哥哥拉班住在哈兰（创 27:43），所以图上画在哈兰一带。圣经没有写他们走哪条路，路线是示意。', 'A dashed ring round a number means that the place is uncertain. The chapter does not say where Abraham’s home was; the map puts it in the south of Canaan. The site of Nahor’s city is uncertain too. Rebekah later says that her brother Laban lives in Haran (Genesis 27:43), so the map puts it near Haran. The Bible does not describe the roads, so the lines are only a sketch.'),
    labels: [
      put(s, home, t('亚伯拉罕家', 'Abraham’s home'), { side: 'l', narrow: true, knot: true, facts: [1], unsure: true }),
      put(s, city, t('拿鹤的城', 'City of Nahor'), { side: 't', knot: true, facts: [2, 3], unsure: true }),
      put(s, field, t('南地', 'The South'), { side: 'b', knot: true, facts: [4], unsure: true }),
      put(s, [34.0, 34.0], t('地中海', 'Mediterranean'), { side: 'c', kind: 'water' }),
      put(s, [39.5, 34.9], t('幼发拉底河', 'Euphrates'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('亚伯拉罕家', 'Abraham’s home'), text: t('他叫仆人往他的本地本族去，为以撒娶妻。', 'He sends his servant to his own country and relatives to find Isaac a wife.'), refs: ['Genesis 24:2-4'] },
      { name: t('拿鹤的城', 'The city of Nahor'), text: t('仆人在城外的井旁祷告。利百加出来打水，给他喝，也给骆驼喝。', 'At a well outside the city the servant prays. Rebekah comes for water. She gives him a drink and waters the camels.'), refs: ['Genesis 24:10-20'] },
      { name: t('利百加说：“我去”', 'Rebekah says, “I will go”'), text: t('她和使女们骑上骆驼，跟着仆人走。', 'She and her young women get on the camels and follow the servant.'), refs: ['Genesis 24:58-61'] },
      { name: t('南地', 'The land of the South'), text: t('傍晚以撒在田间，看见骆驼来了。他娶了利百加，并且爱她。', 'In the evening Isaac is in the field and sees camels coming. He marries Rebekah, and he loves her.'), refs: ['Genesis 24:62-67'] },
    ],
  };
}

function hagar(): SheetFigure {
  const s = sheet(4, 4, 312, 32.35, 36.15, 28.85, 32.2);
  const G = (...p: P[]) => p.map(s.to);
  const { hebron, kadesh, shur } = PLACE;
  const spring: P = [34.3, 30.72];
  const paran: P = [34.15, 29.85];
  const first = G(hebron, [34.72, 31.45], [34.45, 31.12], spring);
  // She "wandered" here, so the thread loops round on itself.
  const lost = G([34.88, 31.14], [35.08, 30.98], [34.96, 30.8], [34.74, 30.84], [34.78, 31.0], [35.0, 30.94], [35.04, 30.7], [34.88, 30.62]);
  const south = G([34.88, 30.62], [34.82, 30.4], [34.6, 30.1], paran);
  const [sx, sy] = s.to(shur);
  const [wx, wy] = s.to(spring);
  const [px, py] = s.to(paran);
  const art = [
    ground('hagar-map', s, { rivers: ['jordanLower'], gap: 2.4 }),
    '<g clip-path="url(#hagar-map)">', hills(s, [[35.75, 31.6], [35.85, 31.3], [35.55, 30.5], [35.6, 30.25], [35.7, 30.75], [35.8, 30.45], [33.9, 29.3], [34.15, 29.2], [33.75, 29.45], [33.55, 29.25]]),
    `<ellipse class="unsure" cx="${sx}" cy="${sy}" rx="38" ry="22"/><ellipse class="unsure" cx="${px}" cy="${py + 12}" rx="62" ry="37"/>`,
    at(wx - 34, wy - 23, well(), 0.9), at(...s.to([35.36, 30.72]), well(), 0.9), ink(G([33.0, 30.54], [32.72, 30.53], [32.45, 30.5]), 1.5), ink(G([32.55, 30.57], [32.44, 30.5], [32.56, 30.44]), 1.5),
    step(2, thread(first) + arrow(first, 0.5)), step(3, stitches(lost) + arrow(lost, 0.3)), step(4, stitches(south) + arrow(south, 0.5)), '</g>',
  ].join('');
  return {
    id: 'hagar-road', kind: 'sheet', w: 320, h: Math.ceil(s.y + s.h + 5), art, mapCredit: true, walk: TAP,
    title: t('夏甲两次在旷野', 'Hagar in the wilderness, twice'),
    lead: t('实线是她怀孕时逃走的路，针脚是她带着孩子被打发走的路。', 'The solid line is her flight while she was pregnant. The stitched line is the road after she was sent away with her son.'),
    note: t('虚线圈里的地方只能标出大概。图上把亚伯兰的家放在希伯仑，因为他在那里住过（创 13:18）。圣经说那口水泉在加低斯和巴列中间（创 16:14），巴列在哪里也不清楚。路线是示意。', 'The places in dashed rings can only be marked roughly. The map puts Abram’s home at Hebron, because he had been living there (Genesis 13:18). The Bible says the spring was between Kadesh and Bered (Genesis 16:14), and the site of Bered is not known either. The lines are only a sketch.'),
    labels: [
      put(s, hebron, t('亚伯兰家', 'Abram’s home'), { side: 't', narrow: true, dx: 3.5, knot: true, facts: [1], unsure: true }),
      put(s, spring, t('水泉', 'The spring'), { side: 'l', knot: true, facts: [2], unsure: true }),
      put(s, [34.88, 31.14], t('别是巴旷野', 'Beersheba wilderness'), { side: 'r', narrow: true, knot: true, facts: [3] }),
      put(s, paran, t('巴兰的旷野', 'Wilderness of Paran'), { side: 'b', knot: true, facts: [4], unsure: true }),
      put(s, kadesh, t('加低斯', 'Kadesh'), { side: 'b', kind: 'land' }),
      put(s, shur, t('书珥？', 'Shur?'), { side: 'c', kind: 'land' }),
      put(s, [32.7, 30.71], t('往埃及', 'to Egypt'), { side: 'c', kind: 'note' }),
      put(s, [33.3, 31.6], t('地中海', 'Mediterranean'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('亚伯兰家', 'Abram’s home'), text: t('撒莱苦待夏甲，夏甲就逃走了。', 'Sarai treats Hagar harshly, and Hagar runs away.'), refs: ['Genesis 16:6'] },
      { name: t('书珥路上的水泉', 'A spring on the way to Shur'), text: t('神的使者叫她的名字，说她会生一个儿子。她称神为“看顾人的神”。', 'The angel calls her by name and says she will have a son. She calls God “a God who sees.”'), refs: ['Genesis 16:7-14'] },
      { name: t('别是巴的旷野', 'The wilderness of Beersheba'), text: t('多年以后，她和孩子在这里迷了路，水也喝完了。神听见孩子的声音，叫她看见一口水井。', 'Years later she and her son lose their way here, and the water runs out. God hears the boy and shows her a well.'), refs: ['Genesis 21:14-19'] },
      { name: t('巴兰的旷野', 'The wilderness of Paran'), text: t('神与孩子同在。他在旷野长大，成了弓箭手。', 'God is with the boy. He grows up in the wilderness and becomes an archer.'), refs: ['Genesis 21:20-21'] },
    ],
  };
}

function lot(): SheetFigure {
  const s = sheet(4, 4, 312, 34.88, 36.0, 30.8, 32.12);
  const G = (...p: P[]) => p.map(s.to);
  const { bethel, hebron, zoar } = PLACE;
  const [nx, ny] = s.to([35.71, 31.85]);
  const [sx, sy] = s.to([35.53, 31.19]);
  const abram = G(bethel, [35.27, 31.72], [35.14, 31.62], hebron);
  const trunk = G(bethel, [35.33, 31.89], [35.42, 31.87]);
  const north = G([35.42, 31.87], [35.5, 31.9], [35.56, 31.89]);
  const south = G([35.42, 31.87], [35.4, 31.72], [35.32, 31.5], [35.32, 31.32], [35.39, 31.23]);
  const flight = G([35.56, 31.155], [35.55, 31.09], zoar);
  const reed = (x: number, y: number) => at(x, y, ink([[0, 0], [-1, -5], [-4, -9]], 1) + ink([[0, 0], [0.5, -6], [0, -11]], 1) + ink([[0, 0], [2, -5], [5, -8]], 1));
  const art = [
    ground('lot-map', s, { detail: true, rivers: ['jordanLower'], gap: 3 }),
    '<g clip-path="url(#lot-map)">',
    hills(s, [[35.0, 31.98], [35.08, 31.84], [35.0, 31.7], [35.2, 31.36], [35.12, 31.22], [35.78, 31.6], [35.84, 31.4], [35.74, 31.3], [35.86, 31.74], [35.72, 31.0], [35.62, 30.9], [35.8, 31.12]]),
    ...([[35.49, 32.06], [35.6, 32.04], [35.52, 31.99], [35.5, 31.81], [35.6, 31.95]] as P[]).map((p) => reed(...s.to(p))),
    `<ellipse class="unsure" cx="${nx}" cy="${ny}" rx="37" ry="23"/><ellipse class="unsure" cx="${sx}" cy="${sy}" rx="41" ry="36"/>`,
    at(...s.to([35.36, 31.97]), tent(), 0.66), at(...s.to([34.97, 31.52]), oak(), 0.9),
    step(3, ink(abram, 2.6)), step(2, thread(trunk) + arrow(trunk, 0.6) + stitches(north, 2.6, 4, 5) + stitches(south, 2.6, 4, 5)), step(5, stitches(flight, 2.6, 4, 4)), '</g>',
  ].join('');
  return {
    id: 'lot-and-sodom', kind: 'sheet', w: 320, h: Math.ceil(s.y + s.h + 5), art, mapCredit: true, walk: TAP,
    title: t('罗得的选择', 'What Lot chose'),
    lead: t('红线是罗得，他往东走。另一条线是亚伯兰，他留在迦南。', 'The red line is Lot, who went east. The other line is Abram, who stayed in Canaan.'),
    note: t('没有人能确定所多玛在哪里。较多人认为在死海南部，也有人认为在死海北边，所以图上画了两个圈。琐珥的位置也有争议。圣经没有写他们走哪条路，路线是示意。', 'Nobody is sure where Sodom was. More scholars look near the south of the Dead Sea, and some look north of it, so the map has two rings. The site of Zoar is debated too. The Bible does not describe the roads, so the lines are only a sketch.'),
    labels: [
      put(s, bethel, t('伯特利', 'Bethel'), { side: 't', knot: true, facts: [1] }),
      put(s, [35.8, 32.045], t('约旦河平原', 'Plain of the Jordan'), { side: 'c', kind: 'land', narrow: true, facts: [2] }),
      put(s, hebron, t('希伯仑', 'Hebron'), { side: 'b', knot: true, facts: [3] }),
      put(s, [35.53, 31.2], t('所多玛？', 'Sodom?'), { side: 'c', kind: 'place', facts: [4], unsure: true }),
      put(s, [35.71, 31.85], t('所多玛？', 'Sodom?'), { side: 'c', kind: 'place', facts: [4], unsure: true }),
      put(s, zoar, t('琐珥', 'Zoar'), { side: 'l', knot: true, facts: [5], unsure: true }),
      put(s, [35.5, 31.52], t('死海', 'Dead Sea'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('伯特利东边', 'East of Bethel'), text: t('两家的牧人相争。亚伯兰让罗得先选。', 'Their herdsmen quarrel. Abram lets Lot choose first.'), refs: ['Genesis 13:3-9'] },
      { name: t('约旦河的平原', 'The plain of the Jordan'), text: t('罗得看见这里都是滋润的，就选了它。他的帐棚一直挪到所多玛。', 'Lot sees that it is well watered and chooses it. He moves his tents as far as Sodom.'), refs: ['Genesis 13:10-12'] },
      { name: t('希伯仑', 'Hebron'), text: t('亚伯兰搬到幔利的橡树那里住，筑了一座坛。', 'Abram goes to live by the oaks of Mamre and builds an altar.'), refs: ['Genesis 13:18'] },
      { name: t('所多玛', 'Sodom'), text: t('罗得迟延不走，天使就拉着他一家人的手，把他们领出城外。', 'Lot lingers, so the angels take him and his family by the hand and lead them out.'), refs: ['Genesis 19:15-16'] },
      { name: t('琐珥', 'Zoar'), text: t('罗得到了这里，日头已经出来。神就毁灭了所多玛。他的妻子回头看，变成了一根盐柱。', 'The sun is up when Lot arrives. Then God destroys Sodom. His wife looks back and becomes a pillar of salt.'), refs: ['Genesis 19:22-26'] },
    ],
  };
}

export const maps = () => [abraham(), hagar(), lot(), rebekah(), jacob()];
