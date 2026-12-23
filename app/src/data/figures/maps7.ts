// For the unit on Jesus: his birth as Luke tells it and as Matthew tells it, and some of his miracles around the lake.
import type { Sheet as SheetFigure } from './types.ts';
import { arrow, at, dot, ink, stitches, step, thread, wash, type P } from './pen.ts';
import { ground, PLACE, sheet } from './geo.ts';
import { jar, lamb, star } from './motifs.ts';
import { hills, put, t, TAP } from './maps.ts';

/** A feeding trough with straw in it. */
const trough = () => wash('ochre', [[-15, -12], [15, -13], [11, -4], [-11, -4]], false)
  + ink([[-17, -12], [0, -11.4], [17, -13]], 1.6) + ink([[-15, -12], [-11, -4], [11, -4.4], [15, -13]], 1.5) + ink([[-10, -4], [-13, 1]], 1.6) + ink([[10, -4], [13, 0.6]], 1.6)
  + ink([[-10, -13], [-13, -17]], 0.9) + ink([[-5, -13], [-6, -18]], 0.9) + ink([[1, -13], [3, -18]], 0.9) + ink([[7, -13], [11, -17]], 0.9);

function birth(): SheetFigure {
  const { nazareth, bethlehem, jerusalem } = PLACE;
  const luke = sheet(4, 34, 312, 34.2, 36.4, 31.3, 32.92);
  const matthew = sheet(4, luke.y + luke.h + 40, 312, 31.25, 36.3, 30.0, 32.95);
  const L = (...p: P[]) => p.map(luke.to);
  const M = (...p: P[]) => p.map(matthew.to);
  const egypt: P = [32.2, 30.5];
  const [out, home] = [L(nazareth, [35.22, 32.45], [35.27, 32.2], [35.2, 31.95], bethlehem), L(jerusalem, [35.4, 31.95], [35.47, 32.25], [35.42, 32.52], nazareth)];
  const [east, flight, back] = [
    M([36.3, 31.72], [35.95, 31.8], [35.55, 31.84], jerusalem),
    M(bethlehem, [34.95, 31.32], [34.35, 30.95], [33.35, 30.62], egypt),
    M(egypt, [32.8, 30.85], [33.8, 30.98], [34.45, 31.3], [34.9, 31.9], [35.1, 32.4], nazareth),
  ];
  // Bethlehem and Jerusalem lie so close together that their rings stand beside the dots, each on a thin line.
  const beside = (p: P, dx: number, dy: number): P => [p[0] + dx, p[1] + dy];
  const [lb, lj, mb, mj] = [luke.to(bethlehem), luke.to(jerusalem), matthew.to(bethlehem), matthew.to(jerusalem)];
  const [lbRing, ljRing, mbRing] = [beside(lb, -36, 12), beside(lj, 36, 2), beside(mb, 28, 24)];
  const line = (a: P, b: P) => ink([a, b], 0.9);
  const art = [
    ground('birth-luke', luke, { detail: true, rivers: ['jordan', 'jordanLower'], gap: 3 }),
    '<g clip-path="url(#birth-luke)">',
    at(lb[0] - 24, lb[1] + 62, trough(), 0.9), at(lb[0] - 62, lb[1] + 62, lamb(), 0.72),
    step(2, thread(out, { w: 3 }) + arrow(out, 0.45, 7)), step(4, stitches(home, 2.7, 7, 4) + arrow(home, 0.5, 7)),
    line(lb, lbRing), line(lj, ljRing), dot(...lb, 3), dot(...lj, 3),
    '</g>',
    ground('birth-matthew', matthew, { detail: true, rivers: ['jordan', 'jordanLower', 'nile', 'nileEast'], gap: 2.4 }),
    '<g clip-path="url(#birth-matthew)">',
    step(5, stitches(east, 2.7, 6, 4) + arrow(east, 0.5, 6.5)),
    step(6, star(mb[0] + 1.5, mb[1] + 14, 4.5)),
    step(7, thread(flight, { w: 2.8 }) + arrow(flight, 0.55, 6.5)), step(8, stitches(back, 2.6, 6, 4) + arrow(back, 0.55, 6.5)),
    line(mb, mbRing), dot(...mb, 2.6), dot(...mj, 2.6),
    '</g>',
  ].join('');
  const word = (s: typeof luke, zh: string, en: string) => ({ x: 2, y: s.y - 19, text: t(zh, en), side: 'r' as const, kind: 'note' as const });
  return {
    id: 'birth-roads', kind: 'sheet', w: 320, h: Math.round(matthew.y + matthew.h + 6), art, mapCredit: true, walk: TAP,
    title: t('路加讲的，马太讲的', 'As Luke and Matthew tell it'),
    lead: t('上图是路加讲的，下图是马太讲的。两卷书没有说明，这些事怎样连在一起。', 'The upper map follows Luke, the lower one Matthew. Neither book explains how the events fit together.'),
    note: t('数目是看图的次序。从第 5 站起的事，不一定都发生在第 4 站以后。经文没有写走哪条路，线只是示意。连着的线是去的路，针脚是回来的路，或从东方来的路。经文没有写他们住在埃及什么地方，第 7 站的位置是猜的，所以用虚线圈。经文也没有写博士从东方哪个地方来，第 5 站只表示方向。伯利恒离耶路撒冷很近，所以圆圈画在黑点旁边，用细线连着。图没有画马利亚去犹大山地看望伊利莎白（路加福音 1:39-56），也没有画马太福音 2:16-18 的事。', 'The numbers show the order for reading the drawing. Not everything from stop 5 on need have happened after stop 4. The text names no roads, so the lines are only a sketch. The unbroken line is the way there. Stitches are the way back, or the way from the east. The text does not say where in Egypt they stayed. Stop 7 is a guess and has a dashed ring. Nor does the text say where in the east the wise men came from. Stop 5 only shows the direction. Bethlehem is very near Jerusalem, so its ring stands beside its dot, on a thin line. The drawing leaves out Mary’s visit to Elizabeth in the hills of Judah (Luke 1:39-56) and the events of Matthew 2:16-18.'),
    tasks: [
      { ask: t('路加说，父母在哪座城把孩子献给主？点一点。', 'In Luke, where is the child presented to the Lord? Tap it.'), tap: 'Jerusalem', refs: ['Luke 2:22'], view: [luke.y + 60, luke.y + luke.h + 4],
        yes: t('对，是耶路撒冷。', 'Yes, Jerusalem.'),
        no: t('不对。在上图里找伯利恒旁边的城。', 'is not the place. On the upper map, look near Bethlehem.') },
      { ask: t('马太说，天使在梦中叫约瑟带孩子和马利亚逃走。他们逃到哪里？点一点。', 'In Matthew, an angel tells Joseph in a dream to flee with the child and Mary. Where do they go? Tap it.'), tap: 'Egypt', refs: ['Matthew 2:13-14'], view: [matthew.y + 6, matthew.y + matthew.h + 4],
        yes: t('对，是埃及。', 'Yes, Egypt.'),
        no: t('不对。在下图里找虚线圈。', 'is not the place. Look on the lower map, for a dashed ring.') },
    ],
    labels: [
      word(luke, '路加福音', 'Luke'),
      word(matthew, '马太福音', 'Matthew'),
      put(luke, nazareth, t('拿撒勒', 'Nazareth'), { side: 'l', knot: true, facts: [1, 4] }),
      { x: lbRing[0], y: lbRing[1], text: t('伯利恒', 'Bethlehem'), side: 'l', kind: 'place', knot: true, facts: [2] },
      { x: ljRing[0], y: ljRing[1], text: t('耶路撒冷', 'Jerusalem'), side: 'r', kind: 'place', knot: true, facts: [3] },
      put(matthew, [35.95, 31.8], t('从东方来', 'From the east'), { side: 't', dx: -9, kind: 'note', knot: true, facts: [5] }),
      { x: mj[0] - 2, y: mj[1] + 1, text: t('耶路撒冷', 'Jerusalem'), side: 'l', kind: 'land' },
      { x: mbRing[0], y: mbRing[1], text: t('伯利恒', 'Bethlehem'), side: 'b', kind: 'place', knot: true, facts: [6] },
      put(matthew, egypt, t('埃及', 'Egypt'), { side: 'l', knot: true, facts: [7], unsure: true }),
      put(matthew, nazareth, t('拿撒勒', 'Nazareth'), { side: 'l', knot: true, facts: [8] }),
    ],
    facts: [
      { name: t('路加：拿撒勒', 'Luke: Nazareth'), text: t('马利亚住在这里。天使告诉她，她要生一个儿子，给他起名叫耶稣。', 'Mary lives here. An angel tells her that she will have a son and name him Jesus.'), refs: ['Luke 1:26-31'] },
      { name: t('路加：伯利恒', 'Luke: Bethlehem'), text: t('约瑟和马利亚来登记户口。孩子在这里出生，放在马槽里。牧羊的人来看他。', 'Joseph and Mary come to be registered. The child is born here and laid in a feeding trough. Shepherds come to see him.'), refs: ['Luke 2:4-7', 'Luke 2:15-16'] },
      { name: t('路加：耶路撒冷', 'Luke: Jerusalem'), text: t('律法所定洁净的日子满了，父母带孩子上耶路撒冷，把他献给主。', 'When the days of purification set by the law are over, his parents bring the child up to Jerusalem, to present him to the Lord.'), refs: ['Luke 2:22'] },
      { name: t('路加：回拿撒勒', 'Luke: home again'), text: t('他们照律法办完了一切的事，就回加利利，到自己的城拿撒勒。', 'When they have done everything the law asks, they return to Galilee, to their own town, Nazareth.'), refs: ['Luke 2:39'] },
      { name: t('马太：从东方来', 'Matthew: the east'), text: t('博士从东方来到耶路撒冷，问那生下来作犹太人之王的在哪里。他们看见过他的星。', 'Wise men come from the east to Jerusalem. They ask where the one born King of the Jews is, for they have seen his star.'), refs: ['Matthew 2:1-2'] },
      { name: t('马太：伯利恒', 'Matthew: Bethlehem'), text: t('那颗星在博士前头走，停在孩子所在地方的上头。他们俯伏拜他，献上礼物。', 'The star goes before the wise men and stops over the place where the child is. They bow down, worship him and give him gifts.'), refs: ['Matthew 2:8-11'] },
      { name: t('马太：埃及', 'Matthew: Egypt'), text: t('天使在梦中叫约瑟带着孩子和马利亚逃往埃及。他们住在那里，直到希律死了。', 'In a dream an angel tells Joseph to flee to Egypt with the child and Mary. They stay there until Herod dies.'), refs: ['Matthew 2:13-15'] },
      { name: t('马太：拿撒勒', 'Matthew: Nazareth'), text: t('约瑟带他们回以色列地。他怕去犹太，又在梦中得到指示，就到加利利，住在拿撒勒。', 'Joseph brings them back to the land of Israel. He is afraid to go to Judea, and after another dream he goes to Galilee and lives in Nazareth.'), refs: ['Matthew 2:19-23'] },
    ],
  };
}

/** A fishing boat with a net over its side. */
const boat = () => wash('ochre', [[-24, -8], [24, -9], [16, 3], [-17, 3]], false) + ink([[-27, -12], [-18, 2], [0, 4], [17, 2], [26, -13]], 1.8) + ink([[-25, -8], [0, -6.6], [24, -9]], 1.4)
  + ink([[-13, -7], [-20, 6], [-15, 16], [-3, 15], [-2, 4]], 1.1) + ink([[-17, 4], [-9, 9], [-3, 15]], 0.8) + ink([[-7, 4], [-11, 10], [-16, 14]], 0.8);

function lake(): SheetFigure {
  const s = sheet(4, 4, 312, 35.215, 35.845, 32.655, 32.99);
  const { cana, capernaum, gennesaret, bethsaida, kursi, nazareth } = PLACE;
  // The base map gives the lake ten points only. They are joined here with a round line, as a hand would draw it.
  const shore = ([[35.6376, 32.875], [35.6341, 32.7522], [35.5994, 32.7178], [35.577, 32.7202], [35.5664, 32.757], [35.5172, 32.8208], [35.5237, 32.852], [35.5549, 32.8806], [35.6135, 32.8959]] as P[]).map(s.to);
  const water: P = [35.595, 32.768];
  const [nx, ny] = s.to(nazareth);
  const [bx, by] = s.to([35.58, 32.832]);
  const [jx, jy] = s.to([35.24, 32.865]);
  const art = [
    ground('lake-map', s, { detail: true, rivers: ['jordan', 'jordanLower'], lakes: false }),
    '<g clip-path="url(#lake-map)">',
    wash('water', shore, true, [0, 0]), ink(shore, { w: 1.6, closed: true }),
    hills(s, [[35.4, 32.95], [35.44, 32.915], [35.43, 32.78], [35.5, 32.695], [35.79, 32.965], [35.8, 32.862], [35.75, 32.71], [35.8, 32.7]]),
    at(jx, jy, jar(), 0.62), at(jx + 12, jy + 1, jar(), 0.62), at(jx + 24, jy, jar(), 0.62),
    at(bx, by, boat(), 0.5),
    dot(nx, ny, 3),
    '</g>',
  ].join('');
  const h = Math.round(s.y + s.h + 6);
  return {
    id: 'around-the-lake', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('加利利海一带', 'Around the Sea of Galilee'),
    lead: t('这里有六处，福音书说耶稣在那里行过神迹。', 'Here are six places where the Gospels say that Jesus worked miracles.'),
    note: t('数目是看图的次序，不是事情发生的先后。虚线圈表示位置不确定。迦拿和伯赛大都有几个可能的地点，图上各选了一个。第 3 站只表示在湖上，经文没有写在哪一处。第 4 站，马可说是湖的那边，各抄本和译本写的地名不同，图上放在东岸的库尔西，这只是一个看法。湖岸画得很简单。福音书还讲了别的神迹，图上没有画。', 'The numbers show the order for reading the drawing, not the order of the events. A dashed ring means that the place is uncertain. Several sites have been proposed for Cana and for Bethsaida, and the map uses one for each. Stop 3 only means “on the lake”. The text does not say where. For stop 4 Mark says “the other side of the sea”, and manuscripts and translations give different names. The map puts it at Kursi on the east shore, which is one view. The shore is drawn very simply. The Gospels tell of other miracles that are not on this map.'),
    tasks: [
      { ask: t('约翰福音说，耶稣头一件神迹是在哪里行的？点一点。', 'Where did Jesus do the first of his signs, according to John? Tap it.'), tap: 'Cana', refs: ['John 2:11'], view: [14, 186],
        yes: t('对，是迦拿。', 'Yes, Cana.'),
        no: t('不对。找图上画的水缸。', 'is not the place. Look for the water jars on the map.') },
      { ask: t('有一个瞎子，起先看见人好像树木在行走。耶稣在哪个村外医治他？点一点。', 'A blind man first saw people like trees walking. Outside which village did Jesus heal him? Tap it.'), tap: 'Bethsaida', refs: ['Mark 8:22-25'], view: [14, 186],
        yes: t('对，是伯赛大。', 'Yes, Bethsaida.'),
        no: t('不对。找湖最北边的那一站。', 'is not the place. Look for the stop farthest north.') },
    ],
    labels: [
      put(s, cana, t('迦拿', 'Cana'), { side: 'b', knot: true, facts: [1], unsure: true }),
      put(s, capernaum, t('迦百农', 'Capernaum'), { side: 't', dx: -11, knot: true, facts: [2] }),
      put(s, water, t('加利利海', 'Sea of Galilee'), { side: 'b', kind: 'water', knot: true, facts: [3], unsure: true }),
      put(s, kursi, t('湖的那边', 'The other side'), { side: 'b', dx: 13, knot: true, facts: [4], unsure: true }),
      put(s, gennesaret, t('革尼撒勒', 'Gennesaret'), { side: 'l', knot: true, facts: [5] }),
      put(s, bethsaida, t('伯赛大', 'Bethsaida'), { side: 'r', knot: true, facts: [6], unsure: true }),
      { x: nx - 6, y: ny, text: t('拿撒勒', 'Nazareth'), side: 'r', kind: 'land' },
    ],
    facts: [
      { name: t('迦拿', 'Cana'), text: t('在一场婚宴上，酒用完了。耶稣叫用人把石缸倒满水，水变成了酒。约翰说，这是他头一件神迹。', 'At a wedding the wine runs out. Jesus tells the servants to fill stone jars with water, and it becomes wine. John calls this the first of his signs.'), refs: ['John 2:1-11'] },
      { name: t('迦百农', 'Capernaum'), text: t('西门的岳母发烧，耶稣拉着她的手扶她起来，烧就退了。晚上，全城的人聚在门前，他治好许多病人。', 'Simon’s mother-in-law has a fever. Jesus takes her hand, helps her up, and it leaves her. That evening the whole town gathers at the door, and he heals many.'), refs: ['Mark 1:21', 'Mark 1:30-34'] },
      { name: t('湖上', 'On the lake'), text: t('西门打了一夜鱼，什么也没有打着。他照耶稣的话再下网，鱼多得险些把网撑破。', 'Simon has fished all night and caught nothing. At Jesus’ word he lets down the nets again, and there are so many fish that the nets begin to break.'), refs: ['Luke 5:4-7'] },
      { name: t('湖的那边', 'The other side'), text: t('一个被污鬼附着的人住在坟墓里，没有人能捆住他。耶稣把污鬼赶出去，叫他回家，把这事告诉亲属。', 'A man with an unclean spirit lives among the tombs, and no one can bind him. Jesus drives the spirits out and sends him home to tell his own people.'), refs: ['Mark 5:1-20'] },
      { name: t('革尼撒勒', 'Gennesaret'), text: t('人们把病人抬到耶稣所到的地方，求他让他们摸一摸他的衣裳边。摸到的人就都好了。', 'People carry the sick to wherever Jesus is. They beg to touch just the fringe of his garment, and all who touch it are made well.'), refs: ['Mark 6:53-56'] },
      { name: t('伯赛大', 'Bethsaida'), text: t('有人带一个瞎子来。耶稣领他到村外，两次按手在他身上，他就样样都看清楚了。', 'People bring a blind man. Jesus leads him out of the village and lays his hands on him twice, and then he sees everything clearly.'), refs: ['Mark 8:22-25'] },
    ],
  };
}

export const jesusMaps = () => [birth(), lake()];
