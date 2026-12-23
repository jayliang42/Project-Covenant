// For the units on the parables and on the cross: the road down to Jericho, the night and morning of the trial,
// and the meetings after the resurrection. Nobody is drawn; roads, houses and things stand for what happens.
import type { Label, Sheet as SheetFigure } from './types.ts';
import { arrow, at, curve, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { ass } from './acts2.ts';
import { hill, house, jar, oak, star } from './motifs.ts';
import { t } from './maps.ts';

const spot = ([x, y]: P, zh: string, en: string, o: Partial<Label>): Label => ({ x, y, text: t(zh, en), kind: 'place', knot: true, ...o });
const word = ([x, y]: P, zh: string, en: string, o: Partial<Label> = {}): Label => ({ x, y, text: t(zh, en), kind: 'note', side: 'c', ...o });
const WALK = t('点一站，或按箭头', 'Tap a stop or an arrow');
/** Stitches in dark ink, for someone else's way. */
const steps = (pts: P[]) => stitches(pts, 2.2, 7, 5).replace('class="thread"', 'class="ink"');
const head = (pts: P[], share: number, size = 6.5) => arrow(pts, share, size).replace('class="thread"', 'class="ink"');
const disc = (x: number, y: number, r: number): P[] => Array.from({ length: 10 }, (_, i): P => [x + Math.cos((i * Math.PI) / 5) * r, y + Math.sin((i * Math.PI) / 5) * r]);
const page = (id: string, w: number, h: number, art: string[]) => `<clipPath id="${id}"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${art.join('')}</g>`;

// ==================== The road down to Jericho ====================
function jerichoRoad(): SheetFigure {
  const [w, h] = [320, 524];
  // Seen from the side: 0.084 units for a meter, sea level at y = 112.
  const land: P[] = [[-6, 60], [12, 51], [34, 50], [45, 57], [58, 45], [72, 56], [98, 66], [130, 79], [160, 92], [190, 104], [214, 113], [238, 126], [262, 133], [296, 134], [326, 137]];
  const place: P = [130, 79];
  const [left, right]: P[][] = [[[104, 206], [103, 300], [108, 400], [101, 524]], [[246, 206], [300, 256], [309, 330], [304, 420], [309, 524]]];
  const man: P[] = [[150, 200], [148, 236], [132, 268], [112, 290]];
  const priest: P[] = [[196, 200], [200, 228], [240, 262], [236, 292], [208, 336], [212, 390], [214, 446]];
  const levite: P[] = [[176, 200], [178, 272], [222, 312], [238, 336], [242, 376], [248, 446]];
  const helper: P[] = [[168, 200], [164, 262], [146, 312], [114, 346]];
  const inn: P = [142, 446];
  const ride: P[] = [[114, 346], [126, 376], [146, 408], inn, [122, 460], [98, 461]];
  const beside = ride.map(([x, y]): P => [x + 7, y - 2]);
  const coin = (x: number, y: number) => at(x, y, wash('ochre', disc(0, 0, 7)) + ink(disc(0, 0, 7), { w: 1.4, closed: true }) + ink([[-2.6, 2.6], [0, -3], [2.6, 2.6]], 0.9));
  const art = page('jericho-page', w, h, [
    wash('shade', [...land, [326, 176], [-6, 176]], false, [0, 0]), ink(land, 1.6),
    ...Array.from({ length: 27 }, (_, i) => ink([[4 + i * 12, 112], [10 + i * 12, 112]], 1)),
    step(1, thread(land.slice(2, 8), { w: 3 })),
    // The one place on the road, and the same place drawn large.
    ink(disc(...place, 9), { w: 1.5, closed: true }),
    ink([[place[0] - 7, place[1] + 6], left[0]], 0.9), ink([[place[0] + 7, place[1] + 6], right[0]], 0.9),
    wash('ochre', [...curve(left), ...curve(right).reverse()], false, [0, 0]).replace('wash ochre"', 'wash ochre" opacity="0.35"'), ink(left, 1.5), ink(right, 1.5),
    at(34, 246, hill()), at(52, 262, hill(), 1.2), at(296, 214, hill()), at(306, 232, hill(), 0.9), at(36, 398, hill()), at(24, 420, hill()), at(34, 500, hill()),
    step(2, thread(man, { w: 3 }) + arrow(man, 0.5, 7)),
    step(3, steps(priest) + head(priest, 0.97)), step(4, steps(levite) + head(levite, 0.97)),
    step(5, thread(helper, { w: 3 }) + arrow(helper, 0.4, 7) + at(150, 350, jar(), 0.6) + at(163, 351, jar(), 0.6)),
    step(6, thread(ride, { w: 3 }) + thread(beside, { w: 3 }) + arrow(ride, 0.5, 7) + at(182, 408, ass(), 0.62) + at(78, 466, house(), 1.9)),
    step(7, coin(116, 494) + coin(133, 497)),
  ]);
  return {
    id: 'jericho-road', kind: 'sheet', w, h, art, walk: WALK,
    title: t('下耶利哥的路', 'The road down to Jericho'),
    lead: t('谁从这里经过？每个人做了什么？', 'Who comes by, and what does each one do?'),
    note: t('上面是从侧面看的路，画得比实际陡得多。耶路撒冷高约 750 米，耶利哥低于海面约 250 米。事情发生在路上哪一处，耶稣没有说，小圆圈的位置是猜的。下面把这一处放大。红线是受伤的人和撒马利亚人，黑针脚是祭司和利未人。经文只说祭司从这条路下来，没有说另外两个人往哪边走，图上都画成往下。第 2 站和第 5 站是同一个地方，图上分开画，是为了看得清楚。客店在哪里，耶稣也没有说。', 'Above is the road seen from the side, drawn much steeper than it is. Jerusalem stands about 750 m above the sea (2,500 feet), Jericho about 250 m below it (800 feet). Jesus did not say where on the road this happened, so the small circle is a guess. Below, that place is drawn large. The red lines are the wounded man and the Samaritan. The dark stitches are the priest and the Levite. The text says only that the priest was going down. It does not say which way the other two were going, and here all of them go down. Stops 2 and 5 are the same place. They are drawn apart only so that both can be seen. Nor did Jesus say where the inn was.'),
    tasks: [
      { ask: t('撒马利亚人把受伤的人带到哪里去照应？点一点。', 'Where did the Samaritan take the wounded man to care for him? Tap it.'), tap: 'The inn', refs: ['Luke 10:34'], view: [330, 510],
        yes: t('对，是客店。', 'Yes, the inn.'),
        no: t('不对。找红线走到的房子。', 'is not the place. Look for the house where the red lines go.') },
      { ask: t('他哪一天把二钱银子交给店主？点一点。', 'On which day did he give the innkeeper two denarii? Tap it.'), tap: 'The next day', refs: ['Luke 10:35'], view: [340, 520],
        yes: t('对，是第二天。', 'Yes, the next day.'),
        no: t('不对。找图上的两个钱币。', 'is not the answer. Look for the two coins.') },
    ],
    labels: [
      spot([28, 50], '耶路撒冷 750 米', 'Jerusalem 750 m', { side: 't', dx: 13, facts: [1] }),
      word([318, 97], '海平面 0 米', 'Sea level 0 m', { side: 'l', kind: 'water' }),
      word([260, 134], '耶利哥 −250 米', 'Jericho −250 m', { side: 'b', kind: 'land' }),
      spot([112, 290], '强盗', 'Robbers', { side: 'l', facts: [2] }),
      spot([240, 262], '祭司', 'Priest', { side: 'r', facts: [3] }),
      spot([238, 336], '利未人', 'Levite', { side: 'r', facts: [4] }),
      spot([114, 346], '撒马利亚人', 'Samaritan', { side: 'l', facts: [5] }),
      spot(inn, '客店', 'The inn', { side: 'r', facts: [6] }),
      spot([160, 494], '第二天', 'The next day', { side: 'r', kind: 'note', facts: [7] }),
    ],
    facts: [
      { name: t('从耶路撒冷下去', 'Down from Jerusalem'), text: t('有一个人从耶路撒冷下耶利哥去。这条路一共下降约一千米。', 'A man is going down from Jerusalem to Jericho. The road drops about 1,000 m (3,300 feet) in all.'), refs: ['Luke 10:30'] },
      { name: t('落在强盗手中', 'Among robbers'), text: t('强盗把他打个半死，就丢下他走了。', 'Robbers beat him and go away, leaving him half dead.'), refs: ['Luke 10:30'] },
      { name: t('祭司', 'The priest'), text: t('一个祭司从这条路下来。他看见那人，就从那边过去了。', 'A priest is going down the road. He sees the man and passes by on the other side.'), refs: ['Luke 10:31'] },
      { name: t('利未人', 'The Levite'), text: t('一个利未人来到这地方。他看见那人，也照样从那边过去了。', 'A Levite comes to the place. He sees the man and passes by on the other side too.'), refs: ['Luke 10:32'] },
      { name: t('撒马利亚人', 'The Samaritan'), text: t('一个撒马利亚人看见他，动了慈心，走到他跟前。他用油和酒倒在伤处，包裹好了。', 'A Samaritan sees him, is moved with compassion and comes to him. He pours oil and wine on his wounds and binds them up.'), refs: ['Luke 10:33-34'] },
      { name: t('客店', 'The inn'), text: t('他扶那人骑上自己的牲口，带到店里去照应他。', 'He sets the man on his own animal, brings him to an inn and takes care of him.'), refs: ['Luke 10:34'] },
      { name: t('第二天', 'The next day'), text: t('他把二钱银子交给店主，说：“你且照应他。”如果还有花费，他回来的时候必还。', 'He gives the innkeeper two denarii and says, “Take care of him.” Whatever more it costs, he will repay when he returns.'), refs: ['Luke 10:35'] },
    ],
  };
}

// ==================== The night and the morning of the trial ====================
function trial(): SheetFigure {
  const [w, h] = [320, 440];
  const X = 88;
  const at7: P[] = [[X, 34], [X + 3, 92], [X - 2, 150], [X, 222], [X + 2, 282], [X + 26, 340], [X, 398]];
  // The sky at the left: close lines for the dark, fewer and fewer until the sun is up.
  const sky: string[] = [];
  for (let y = 8, gap = 3.4; y < 214; y += gap, gap *= 1.045) if (y < 78 || y > 106) sky.push(ink([[8, y], [32, y + 0.6], [56, y - 0.2]], y < 120 ? 1.3 : 1));
  const cock = wash('ochre', [[-9, -6], [-8, -13], [0, -11], [5, -21], [10, -19], [9, -9], [3, -3], [-5, -3]]) + ink([[-6, -4], [-10, -9], [-9, -14], [0, -11], [5, -20], [9, -22], [12, -18], [10, -9], [4, -3], [-6, -4]], 1.5)
    + ink([[-9, -13], [-16, -20], [-19, -13]], 1.4) + ink([[-9, -12], [-19, -15], [-20, -7]], 1.2) + ink([[5, -21], [5, -26], [8, -23], [10, -26], [10, -21]], 1.2) + ink([[12, -18.6], [16, -17], [12, -16]], 1.1) + ink([[-1, -3], [-1, 3], [3, 3.4]], 1.2) + ink([[3, -3], [3.4, 3], [7, 3]], 1.2) + dot(9, -18, 0.9);
  const blank = (x: number, y: number, r: number) => wash('paper', disc(x, y, r), true, [0, 0]);
  const legs = at7.slice(1).map((p, i): [number, P[]] => {
    const q = at7[i];
    return [i + 2, [q, [(q[0] + p[0]) / 2 + (i % 2 ? 4 : -4), (q[1] + p[1]) / 2], p]];
  });
  const art = page('trial-page', w, h, [
    ...sky, blank(32, 36, 15), wash('ochre', [[27, 24], [38, 29], [41, 38], [35, 47], [25, 48], [33, 41], [34, 32]]), ink([[27, 24], [38, 28], [42, 37], [36, 47], [25, 49], [32, 42], [34, 33], [27, 24]], 1.4),
    blank(15, 62, 5), star(15, 62, 3.4), blank(49, 66, 5), star(49, 66, 3.4), blank(18, 128, 5), star(18, 128, 3),
    blank(30, 182, 21), at(32, 192, cock),
    wash('ochre', disc(32, 252, 12)), ink(disc(32, 252, 12), { w: 1.6, closed: true }),
    ...Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 + 0.3; return ink([[32 + Math.cos(a) * 16, 252 + Math.sin(a) * 16], [32 + Math.cos(a) * 22, 252 + Math.sin(a) * 22]], 1.3); }),
    ink([[5, 4], [4.6, 220], [5, h - 6]], 1.4), ink([[59, 4], [59.4, 220], [59, h - 6]], 1.4),
    ...legs.map(([n, l]) => step(n, thread(l, { w: 3 }) + arrow(l, 0.56, 6.5))),
  ]);
  const books = (i: number, zh: string, en: string) => word([318, at7[i][1]], zh, en, { side: 'l' });
  return {
    id: 'trial-stations', kind: 'sheet', w, h, art, walk: WALK,
    title: t('从夜里到早晨', 'From the night to the morning'),
    lead: t('耶稣被带到谁面前？谁问了什么？右边写着哪卷福音书讲到这一站。', 'Before whom is Jesus brought, and who asks what? On the right stand the Gospels that tell of each stop.'),
    note: t('这不是地图。经文没有写这些房子在城里什么地方。左边是天色：上面是夜里，下面是天亮以后，公鸡是鸡叫的时候。太、可、路、约是四卷福音书：马太、马可、路加、约翰。只有约翰写了亚那那一站。第 3 站的问话是马太和马可写的，路加和约翰也说耶稣被带到那里，但没有写这些问话。早晨公会的问话是路加写的，马太和马可只说他们在早晨商议。', 'This is not a map. The text does not say where in the city these houses stood. At the left is the sky, with night above and day below. The rooster stands for the time when it crowed. Mt, Mk, Lk and Jn are the four Gospels: Matthew, Mark, Luke and John. Only John tells of the stop with Annas. The questions at stop 3 are in Matthew and Mark. Luke and John also say that Jesus was brought there, but they do not give these questions. The council’s questions in the morning are in Luke. Matthew and Mark say only that they took counsel in the morning.'),
    tasks: [
      { ask: t('最后下令的是谁？点一点。', 'Who gave the order in the end? Tap it.'), tap: 'Pilate’s order', refs: ['Mark 15:15'], view: [250, h],
        yes: t('对，是罗马巡抚彼拉多。', 'Yes, Pilate, the Roman governor.'),
        no: t('不对。找最后一站。', 'is not the answer. Look for the last stop.') },
      { ask: t('哪一站只有路加写了？点一点。', 'Which stop does only Luke tell of? Tap it.'), tap: 'Herod', refs: ['Luke 23:7'], view: [250, h],
        yes: t('对，是希律那里。', 'Yes, Herod.'),
        no: t('不对。看右边，找只写着“路”的那一站。', 'is not the answer. Look on the right for “Lk” alone.') },
    ],
    labels: [
      spot(at7[0], '被捕', 'The arrest', { side: 'r', facts: [1] }),
      spot(at7[1], '亚那', 'Annas', { side: 'r', facts: [2] }),
      spot(at7[2], '大祭司', 'High priest', { side: 'r', facts: [3] }),
      spot(at7[3], '公会', 'The council', { side: 'r', facts: [4] }),
      spot(at7[4], '彼拉多', 'Pilate', { side: 'r', facts: [5] }),
      spot(at7[5], '希律', 'Herod', { side: 'r', facts: [6] }),
      spot(at7[6], '彼拉多下令', 'Pilate’s order', { side: 'r', facts: [7] }),
      books(0, '太 可 路 约', 'Mt Mk Lk Jn'), books(1, '约', 'Jn'), books(2, '太 可 路 约', 'Mt Mk Lk Jn'), books(3, '太 可 路', 'Mt Mk Lk'),
      books(4, '太 可 路 约', 'Mt Mk Lk Jn'), books(5, '路', 'Lk'), books(6, '太 可 路 约', 'Mt Mk Lk Jn'),
      word([32, 92], '夜里', 'Night'), word([32, 292], '天亮', 'Day'),
    ],
    facts: [
      { name: t('在园子里被捕', 'The arrest'), text: t('夜里，一队兵同祭司长和法利赛人的差役拿住耶稣，把他捆绑了。', 'At night soldiers, with officers from the chief priests and the Pharisees, seize Jesus and bind him.'), refs: ['John 18:3', 'John 18:12'] },
      { name: t('在亚那那里', 'Before Annas'), text: t('约翰说，他们先带耶稣去见亚那。耶稣在那里被问到他的门徒和他的教训。', 'John says that Jesus is taken first to Annas. There he is asked about his disciples and his teaching.'), refs: ['John 18:13', 'John 18:19-24'] },
      { name: t('在大祭司那里', 'Before the high priest'), text: t('公会找人作证控告他。大祭司问他是不是基督，他说：“我是。”他们定他该死的罪。', 'The council looks for witnesses against him. The high priest asks if he is the Christ, and he says, “I am.” They condemn him as worthy of death.'), refs: ['Mark 14:55-64'] },
      { name: t('天亮，公会', 'Daybreak, the council'), text: t('路加说，天一亮，公会问耶稣是不是基督。他们把他带到彼拉多面前。', 'Luke says that as soon as it is day the council asks Jesus if he is the Christ. Then they bring him to Pilate.'), refs: ['Luke 22:66-67', 'Luke 23:1'] },
      { name: t('在彼拉多面前', 'Before Pilate'), text: t('罗马巡抚问：“你是犹太人的王吗？”他对祭司长和众人说，他查不出耶稣有什么罪。', 'The Roman governor asks, “Are you the King of the Jews?” He tells the chief priests and the crowd that he finds no basis for a charge.'), refs: ['Luke 23:3-4'] },
      { name: t('在希律面前', 'Before Herod'), text: t('希律问了许多话，耶稣一句也不回答。希律和他的兵丁戏弄他，把他送回去。', 'Herod asks many questions, and Jesus gives no answer. Herod and his soldiers mock him and send him back.'), refs: ['Luke 23:7-11'] },
      { name: t('彼拉多下令', 'Pilate gives the order'), text: t('祭司长挑唆在场的众人，他们喊着要钉死耶稣。彼拉多要叫众人喜悦，就把他交去钉十字架。', 'The chief priests stir up the crowd that is there, and it shouts for Jesus to be crucified. Pilate wants to please the crowd and hands him over to be crucified.'), refs: ['Mark 15:11-15'] },
    ],
  };
}

// ==================== The meetings after the resurrection ====================
function risen(): SheetFigure {
  const [w, h] = [320, 540];
  const fish = wash('paper', [[-9, 0], [-2, -5], [7, -2], [7, 2], [-2, 4]], true, [0, 0]) + ink([[-10, 0], [-3, -5], [7, -0.6], [13, -4.6], [12.4, 4], [7, 0.6], [-3, 4.6], [-10, 0]], 1.3) + dot(-6, -1, 0.8);
  const loaf = wash('ochre', [[-11, 0], [-11, -7], [-4, -11], [6, -11], [12, -6], [11, 0]]) + ink([[-11, 0], [-12, -6], [-5, -11], [6, -11], [12.4, -6], [11, 0], [-11, 0]], 1.4) + ink([[-5, -9], [-3, -5]], 1) + ink([[1, -10], [3, -5.6]], 1);
  const boat = wash('ochre', [[-24, -8], [24, -9], [16, 3], [-17, 3]], false) + ink([[-27, -12], [-18, 2], [0, 4], [17, 2], [26, -13]], 1.7) + ink([[-25, -8], [0, -6.6], [24, -9]], 1.3) + ink([[13, -7], [22, 6], [17, 16], [4, 15], [2, 4]], 1.1) + ink([[18, 4], [10, 9], [4, 15]], 0.8);
  const fire = ink([[-13, 0], [-6, 1.6], [2, 0.4], [13, 1]], 2) + ink([[-9, -1], [-4, -4], [0, -1], [5, -4], [10, -0.6]], 1.6) + wash('ochre', [[-6, -4], [-3, -13], [1, -19], [5, -11], [6, -4]]) + ink([[-6, -4], [-5, -11], [0, -20], [4, -12], [6.4, -4]], 1.3);
  const tomb = wash('shade', [[-34, 0], [-28, -22], [-8, -34], [16, -32], [32, -16], [36, 0]]) + ink([[-36, 0.6], [-29, -21], [-9, -34], [16, -33], [32, -17], [37, 0.4]], 1.7) + '<path class="door" d="M-13 0C-15 -22 7 -23 6 0Z"/>'
    + wash('paper', disc(19, -9, 10), true, [0, 0]) + ink(disc(19, -9, 10), { w: 1.5, closed: true }) + ink([[-40, 1], [0, 1.6], [40, 0.8]], 1.3);
  const shut = wash('paper', [[-30, 0], [-29, -40], [29, -41], [30, 0]], false, [0, 0]) + ink([[-30, 0], [-29.4, -20], [-29, -40]], 1.6) + ink([[30, 0], [29.6, -20], [29, -41]], 1.6) + ink([[-33, -40], [0, -41.6], [33, -41]], 1.9)
    + wash('ochre', [[-11, 0], [-10.6, -27], [10.6, -27], [11, 0]], false) + ink([[-11, 0], [-10.6, -27.4]], 1.5) + ink([[11, 0], [10.6, -27.4]], 1.5) + ink([[-11, -27], [11, -27.4]], 1.5) + ink([[-15, -14], [0, -13.4], [15, -14]], 3) + ink([[0, -26], [0, -1]], 1) + ink([[18, -30], [24, -30]], 1.4) + ink([[-34, 0.6], [34, 0.8]], 1.3);
  const cloud = wash('paper', [[-22, 0], [-18, -9], [-6, -14], [7, -13], [18, -8], [22, 0], [0, 4]], true, [0, 0]) + ink([[-20, 1], [-23, -5], [-15, -10], [-9, -15], [2, -15], [8, -13], [17, -11], [22, -4], [18, 2], [4, 3], [-8, 3], [-20, 1]], 1.3);
  const list = wash('paper', [[-22, -2], [22, -3], [21, -34], [-21, -33]], false) + ink([[-22, -1], [0, -2.4], [22, -2]], 1.4) + ink([[-21, -34], [0, -33], [22, -35]], 1.4) + ink([[-22, 2], [-23.6, -17], [-22, -37]], 2) + ink([[22, 1], [23.6, -18], [22, -38]], 2) + [-28, -23, -18, -13, -8].map((y, i) => ink([[-15, y], [0, y + 0.6], [i % 2 ? 9 : 15, y - 0.3]], 0.9)).join('');
  const lake: P[] = [[158, 82], [196, 56], [258, 50], [304, 68], [309, 104], [282, 126], [222, 122], [176, 108]];
  const [tombAt, doorAt, emmaus]: P[] = [[46, 268], [142, 268], [66, 404]];
  const road: P[] = [[262, 366], [220, 384], [176, 372], [128, 392], emmaus];
  const back = road.map(([x, y]): P => [x + 2, y + 10]);
  const line = (y: number) => ink([[4, y], [90, y + 1], [210, y - 0.6], [316, y + 0.4]], 1);
  const art = page('risen-page', w, h, [
    // Galilee
    wash('shade', [[8, 118], [34, 82], [52, 58], [64, 52], [78, 66], [96, 84], [126, 118]], false), ink([[4, 119], [32, 84], [51, 59], [62, 51], [78, 66], [96, 85], [130, 119]], 1.8), ink([[62, 52], [66, 68], [60, 82]], 1), ink([[78, 67], [84, 84], [80, 98]], 0.9), ink([[34, 84], [42, 92], [40, 104]], 0.9),
    wash('water', lake, true, [0, 0]), ink(lake, { w: 1.5, closed: true }), step(5, at(262, 84, boat, 0.95) + at(178, 134, fire, 0.9) + at(151, 136, fish) + at(204, 138, loaf, 0.8)),
    line(186),
    // Jerusalem and near it
    step(1, at(...tombAt, tomb)), step(3, at(...doorAt, shut)), step(7, ink([[212, 270], [230, 248], [254, 240], [282, 250], [304, 271]], 1.7) + at(242, 246, oak(), 0.66) + at(274, 248, oak(), 0.5) + at(262, 206, cloud, 0.8)),
    ink([[258, 368], [258, 348], [266, 348], [266, 342], [274, 342], [274, 348], [286, 348], [286, 342], [294, 342], [294, 348], [302, 348], [302, 368]], 1.4), ink([[254, 368], [280, 369], [306, 368]], 1.3), '<path class="door" d="M274 368C273 356 287 356 286 368Z"/>',
    step(2, thread(road, { w: 3 }) + arrow(road, 0.5, 7) + stitches(back, 2.4, 6, 4) + at(...([42, 384] as P), house(), 1.5) + at(98, 366, loaf, 0.9)),
    line(462), step(8, at(48, 522, list, 1.05)),
  ]);
  return {
    id: 'risen-meetings', kind: 'sheet', w, h, art, walk: t('点一个地方，或按箭头', 'Tap a place or an arrow'),
    title: t('他们在哪里遇见他', 'Where they met him'),
    lead: t('有几次在耶路撒冷和附近，有几次在加利利。', 'Some meetings are in and near Jerusalem, others in Galilee.'),
    note: t('这不是地图，只把地方分成两组。数目是看图的次序。没有一卷书把这些相遇全部写出来，所以图上没有用线把它们连起来。以马忤斯在哪里没有定论，有好几种看法，所以用虚线圈。那间屋子和加利利的那座山，经文都没有写在哪里。红线是两个门徒去以马忤斯的路，针脚是回耶路撒冷的路。图上没有画马太福音 28:9-10 妇女遇见耶稣的事，也没有画路加福音 24:34 提到的他向西门显现。路加福音 24:36-51 和马可福音 16:9-20 也写到耶稣向门徒显现，图上没有另外标出。', 'This is not a map. It only puts the places in two groups. The numbers show the order for reading the drawing. No one book tells of all these meetings, so no line joins them here. Where Emmaus lay is not settled. Several sites have been proposed, so it has a dashed ring. The text does not say where the house stood, or which mountain in Galilee it was. The red line is the way of the two disciples to Emmaus, and the stitches are their way back to Jerusalem. The drawing leaves out the women who met Jesus in Matthew 28:9-10, and his appearing to Simon, which Luke 24:34 mentions. Luke 24:36-51 and Mark 16:9-20 also tell of Jesus appearing to his disciples. The drawing does not mark these separately.'),
    tasks: [
      { ask: t('在哪里，耶稣请门徒吃早饭？点一点。', 'Where did Jesus ask the disciples to come and eat breakfast? Tap it.'), tap: 'The lake', refs: ['John 21:12'], view: [0, 180],
        yes: t('对，是在加利利海边。', 'Yes, by the Sea of Galilee.'),
        no: t('不对。找图上的火、鱼和饼。', 'is not the place. Look for the fire, the fish and the bread.') },
      { ask: t('哪个村子今天不能确定在哪里？点一点。', 'Which village can no longer be placed for certain? Tap it.'), tap: 'Emmaus?', refs: ['Luke 24:13'], view: [290, 460],
        yes: t('对，是以马忤斯。', 'Yes, Emmaus.'),
        no: t('不对。找虚线圈。', 'is not the place. Look for a dashed ring.') },
    ],
    labels: [
      word([0, 16], '加利利', 'Galilee', { side: 'r' }), word([0, 206], '耶路撒冷和附近', 'In and near Jerusalem', { side: 'r' }),
      spot([46, 282], '园子', 'The garden', { side: 'b', facts: [1] }),
      spot(emmaus, '以马忤斯？', 'Emmaus?', { side: 'b', facts: [2], unsure: true }),
      spot([142, 282], '关着门的屋子', 'Locked house', { side: 'b', facts: [3, 4] }),
      spot([234, 142], '海边', 'The lake', { side: 'r', facts: [5] }),
      spot([66, 128], '山上', 'The mountain', { side: 'b', facts: [6] }),
      spot([258, 282], '橄榄山', 'Mount of Olives', { side: 'b', facts: [7] }),
      spot([96, 502], '保罗的名单', 'Paul’s list', { side: 'r', kind: 'note', facts: [8] }),
    ],
    facts: [
      { name: t('约翰：园子', 'John: the garden'), text: t('抹大拉的马利亚站在坟墓外面哭。耶稣叫她的名字，她就认出他来，去告诉门徒。', 'Mary Magdalene stands weeping outside the tomb. Jesus says her name, and she knows him. She goes and tells the disciples.'), refs: ['John 20:11-18'] },
      { name: t('路加：去以马忤斯', 'Luke: to Emmaus'), text: t('两个门徒在路上走，耶稣和他们同行，他们没有认出他。耶稣在桌旁擘饼，他们才认出来。', 'Two disciples are on the road. Jesus walks with them, and they do not recognize him. They do when he breaks bread at the table.'), refs: ['Luke 24:13-16', 'Luke 24:30-31'] },
      { name: t('约翰：那天晚上', 'John: that evening'), text: t('门徒在屋里，门都关了。耶稣来，站在他们当中，说：“愿你们平安！”多马不在。', 'The disciples are in the house, and the doors are locked. Jesus comes and stands among them and says, “Peace be to you.” Thomas is not there.'), refs: ['John 20:19-24'] },
      { name: t('约翰：八天以后', 'John: eight days later'), text: t('门徒又在屋里，这一次多马也在。耶稣来，请他伸手来摸，又叫他要信。', 'They are in the house again, and this time Thomas is there. Jesus comes, tells him to reach out his hand, and tells him to believe.'), refs: ['John 20:26-27'] },
      { name: t('约翰：加利利海边', 'John: by the lake'), text: t('几个门徒打了一夜鱼，什么也没有打着。天亮了，耶稣站在岸上，后来请他们吃早饭。', 'Some disciples have fished all night and caught nothing. At daybreak Jesus stands on the shore, and later he asks them to come and eat breakfast.'), refs: ['John 21:1-14'] },
      { name: t('马太：加利利的山', 'Matthew: a mountain'), text: t('十一个门徒到了耶稣约定的山上。他叫他们去，使万民作他的门徒，又说他常与他们同在。', 'The eleven go to the mountain where Jesus has sent them. He tells them to make disciples of all nations, and says that he is with them always.'), refs: ['Matthew 28:16-20'] },
      { name: t('使徒行传：橄榄山', 'Acts: Mount of Olives'), text: t('耶稣在四十天里向使徒显现。后来他们看着他被接上升，有一朵云彩把他接去。', 'Over forty days Jesus appears to the apostles. Then, as they look on, he is taken up, and a cloud receives him.'), refs: ['Acts 1:3', 'Acts 1:9-12'] },
      { name: t('保罗的名单', 'Paul’s list'), text: t('保罗列出耶稣向谁显现：矶法、十二使徒、五百多弟兄、雅各、众使徒，最后是他自己。他没有写地方。', 'Paul lists those to whom Jesus appeared: Cephas, the twelve, over five hundred brothers, James, all the apostles, and last himself. He names no places.'), refs: ['1 Corinthians 15:5-8'] },
    ],
  };
}

export const crossSheets = () => [jerichoRoad(), trial(), risen()];
