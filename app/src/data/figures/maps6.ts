// For the unit that ends the story: Paul's way through Macedonia and Greece, his voyage to Rome, and the seven letters.
import type { Label, Sheet as SheetFigure } from './types.ts';
import { arrow, at, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { ground, PLACE, sheet } from './geo.ts';
import { tent } from './motifs.ts';
import { put, t, TAP } from './maps.ts';

const scroll = () => wash('paper', [[-14, -3], [14, -4], [13, -21], [-13, -20]], false) + ink([[-14, -2], [0, -3.4], [14, -3]], 1.4) + ink([[-13, -21], [0, -20], [14, -22]], 1.4)
  + ink([[-14, 1], [-15.4, -11], [-14, -24]], 2) + ink([[14, 0], [15.4, -12], [14, -25]], 2) + ink([[-9, -16.5], [0, -15.8], [9, -17]], 0.8) + ink([[-9, -12], [1, -11.6], [8, -12.4]], 0.8) + ink([[-9, -7.6], [-1, -7.2], [5, -8]], 0.8);

/** A squared altar block with lines of writing cut in the front, for Athens. */
const block = () => wash('ochre', [[-13, 0], [-13, -21], [13, -21.6], [13, 0]], false) + ink([[-16, -0.4], [0, 0.4], [16, -0.2]], 1.7) + ink([[-13, 0], [-12.6, -10], [-13, -21]], 1.5) + ink([[13, 0], [12.7, -10], [13, -21.6]], 1.5)
  + ink([[-16, -21], [0, -20.6], [16, -21.6]], 1.7) + ink([[-15, -25], [0, -24.6], [15, -25.6]], 1.4) + ink([[-16, -21], [-15, -25]], 1.3) + ink([[16, -21.6], [15, -25.6]], 1.3)
  + ink([[-8.5, -15.6], [0, -15.2], [8.5, -15.8]], 1) + ink([[-8, -11], [1, -10.7], [7.6, -11.2]], 1) + ink([[-8.5, -6.4], [-1, -6], [5, -6.5]], 1);

function secondWay(): SheetFigure {
  const s = sheet(4, 4, 312, 21.2, 27.4, 37.0, 41.78);
  const G = (...p: P[]) => p.map(s.to);
  const { troas, philippi, thessalonica, berea, athens, corinth } = PLACE;
  const legs: [number, P[]][] = [
    [2, G(troas, [25.75, 40.3], [24.95, 40.6], [24.42, 40.92], philippi)],
    [3, G(philippi, [23.85, 40.82], [23.45, 40.64], thessalonica)],
    [4, G(thessalonica, [22.55, 40.68], berea)],
    [6, G(athens, [23.35, 38.02], corinth)],
  ];
  // Acts 17:14-15 does not say whether he sailed from the coast or went on by land. The stitches keep to the sea, round Euboea, and the note says so.
  const south = G(berea, [22.66, 40.4], [22.9, 39.95], [23.4, 39.5], [24.08, 39.28], [24.36, 38.85], [24.55, 38.45], [24.76, 38.12], [24.62, 37.93], [24.4, 37.78], [24.12, 37.56], [23.82, 37.66], athens);
  const art = [
    ground('second-way-map', s, { detail: true, gap: 2.4 }),
    '<g clip-path="url(#second-way-map)">',
    at(...s.to([21.72, 40.6]), scroll(), 0.8), at(...s.to([23.62, 37.07]), block(), 0.85), at(...s.to([22.2, 37.2]), tent(), 0.78),
    ...legs.map(([n, l]) => step(n, thread(l, { w: 3 }) + arrow(l, n === 2 ? 0.45 : 0.6, 7))),
    step(5, stitches(south, 2.7, 7, 4) + arrow(south, 0.5, 7)),
    '</g>',
  ].join('');
  const h = Math.round(s.y + s.h + 6);
  return {
    id: 'paul-second-way', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('从特罗亚到哥林多', 'From Troas to Corinth'),
    lead: t('保罗过海到马其顿，再往南走到哥林多。', 'Paul crosses the sea to Macedonia, then goes south as far as Corinth.'),
    note: t('线只表示先后，不是准确的路。从庇哩亚到雅典画成针脚：经文只说弟兄们送他往海边去，又有人带他到雅典，没有说他坐船还是走陆路。图上画的是坐船的走法，这只是一种可能。图只画了使徒行传 16 至 18 章的一段。保罗在这以前走过的地方，和离开哥林多以后去的地方，都没有画。', 'The lines show the order of the stops. They are not exact roads. The way from Berea to Athens is drawn in stitches, because the text says only that the believers sent him towards the sea and that some of them brought him to Athens. It does not say whether he went by ship or by land. The map shows a way by sea, which is only one possibility. The map shows only one part of Acts 16 to 18. It leaves out where Paul had been before, and where he went after Corinth.'),
    tasks: [
      { ask: t('在哪座城里，人们天天考查圣经？点一点。', 'In which city did people examine the Scriptures daily? Tap it.'), tap: 'Berea', refs: ['Acts 17:10-11'], view: [0, 170],
        yes: t('对，是庇哩亚。', 'Yes, Berea.'),
        no: t('不对。找离开帖撒罗尼迦以后的那一站。', 'is not the place. Look for the stop after Thessalonica.') },
      { ask: t('保罗在哪座城里看见一座坛，上面写着“未识之神”？点一点。', 'In which city did Paul see an altar “to an unknown god”? Tap it.'), tap: 'Athens', refs: ['Acts 17:22-23'], view: [120, h],
        yes: t('对，是雅典。', 'Yes, Athens.'),
        no: t('不对。找哥林多的前一站。', 'is not the place. Look for the stop before Corinth.') },
      { ask: t('保罗在哪座城里住了一年零六个月？点一点。', 'In which city did Paul stay for a year and six months? Tap it.'), tap: 'Corinth', refs: ['Acts 18:1', 'Acts 18:11'], view: [120, h],
        yes: t('对，是哥林多。', 'Yes, Corinth.'),
        no: t('不对。找这条路的最后一站。', 'is not the place. Look for the last stop on this road.') },
    ],
    labels: [
      put(s, troas, t('特罗亚', 'Troas'), { side: 'b', dx: 1, knot: true, facts: [1] }),
      put(s, philippi, t('腓立比', 'Philippi'), { side: 't', dx: 3, knot: true, facts: [2] }),
      put(s, thessalonica, t('帖撒罗尼迦', 'Thessalonica'), { side: 't', dx: -1, knot: true, facts: [3] }),
      put(s, berea, t('庇哩亚', 'Berea'), { side: 'b', dx: -2, knot: true, facts: [4] }),
      put(s, athens, t('雅典', 'Athens'), { side: 't', dx: -1, knot: true, facts: [5] }),
      put(s, corinth, t('哥林多', 'Corinth'), { side: 'l', knot: true, facts: [6] }),
      put(s, [25.05, 39.18], t('爱琴海', 'Aegean Sea'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('特罗亚', 'Troas'), text: t('保罗在夜里看见异象，有一个马其顿人求他过去帮助他们。他们就坐船，经过撒摩特喇，到了尼亚坡里。', 'In a vision at night a man of Macedonia begs Paul to come over and help them. They sail by Samothrace to Neapolis.'), refs: ['Acts 16:8-11'] },
      { name: t('腓立比', 'Philippi'), text: t('卖紫色布的吕底亚和她一家受了洗。后来保罗和西拉挨了打，关进监里。那一夜，看守监狱的人也信了。', 'Lydia, who sells purple cloth, is baptized with her household. Later Paul and Silas are beaten and put in prison. That night the jailer believes too.'), refs: ['Acts 16:14-15', 'Acts 16:22-34'] },
      { name: t('帖撒罗尼迦', 'Thessalonica'), text: t('保罗三个安息日在会堂里讲论圣经。有人信了，也有人在城里闹事。弟兄们夜里送他和西拉走。', 'On three Sabbaths Paul reasons from the Scriptures in the synagogue. Some believe, and others start a riot. By night the believers send him and Silas away.'), refs: ['Acts 17:1-10'] },
      { name: t('庇哩亚', 'Berea'), text: t('这里的人天天考查圣经。有人从帖撒罗尼迦来煽动众人，弟兄们就送保罗往海边去。', 'People here examine the Scriptures daily. Then men come from Thessalonica and stir up the crowds, so the believers send Paul towards the sea.'), refs: ['Acts 17:10-14'] },
      { name: t('雅典', 'Athens'), text: t('保罗看见满城都是偶像，心里着急。他看见一座坛，上面写着“未识之神”，就从这里讲起，向他们讲神。', 'Paul is troubled to see the city full of idols. He finds an altar “to an unknown god” and starts from there to tell them about God.'), refs: ['Acts 17:15-23'] },
      { name: t('哥林多', 'Corinth'), text: t('保罗和亚居拉、百基拉同住，一起做帐棚。他在哥林多住了一年零六个月，教导神的道。', 'Paul stays with Aquila and Priscilla and makes tents with them. He lives in Corinth for a year and six months and teaches the word of God.'), refs: ['Acts 18:1-3', 'Acts 18:11'] },
    ],
  };
}

function voyage(): SheetFigure {
  const s = sheet(4, 4, 312, 11.2, 36.4, 30.2, 43.2);
  const G = (...p: P[]) => p.map(s.to);
  const { caesarea, myra, fairHavens, malta, rhegium, rome } = PLACE;
  const storm: P = [18.7, 34.9];
  const cauda: P = [24.0, 34.65];
  const legs: [number, P[], number][] = [
    [2, G(caesarea, [34.95, 33.6], [35.05, 35.2], [34.0, 36.05], [32.0, 36.0], myra), 0.5],
    [3, G(myra, [28.6, 36.05], [27.35, 36.45], [26.75, 35.6], [26.35, 34.85], fairHavens), 0.42],
    [6, G(malta, [15.4, 36.5], [15.5, 37.3], rhegium), 0.5],
    [7, G(rhegium, [15.4, 38.6], [14.7, 39.8], PLACE.puteoli, [13.4, 41.3], rome), 0.45],
  ];
  const drift = G(fairHavens, cauda, [21.8, 34.4], storm);
  const drift2 = G(storm, [16.8, 35.55], malta);
  const ship = wash('ochre', [[-27, -9], [27, -10], [18, 4], [-19, 4]], false) + ink([[-31, -15], [-20, 3], [0, 5], [19, 3], [30, -16]], 1.8) + ink([[-29, -9], [0, -7.6], [27, -10]], 1.4) + ink([[1, -8], [0.6, -28], [1, -44]], 1.7) + ink([[-14, -38], [1, -36], [16, -39]], 1.6) + ink([[-14, -37], [0, -9]], 0.8) + ink([[16, -38], [2, -9]], 0.8);
  const swell = ink([[-15, 0], [-7, -5], [0, 1], [8, -5], [15, 0]], 1.7);
  const [sx, sy] = s.to([30.9, 34.0]);
  const art = [
    ground('voyage-map', s, { detail: true, gap: 1.8 }),
    '<g clip-path="url(#voyage-map)">',
    at(sx, sy, ship, 0.5), at(sx - 9, sy + 5, swell, 0.6), at(sx + 9, sy + 5.5, swell, 0.6),
    ...legs.map(([n, l, k]) => step(n, thread(l, { w: 2.8 }) + arrow(l, k, 6.5))),
    step(4, stitches(drift, 2.7, 6, 4) + arrow(drift, 0.55, 6.5)), step(5, stitches(drift2, 2.7, 6, 4) + arrow(drift2, 0.55, 6.5)),
    '</g>',
  ].join('');
  const h = Math.round(s.y + s.h + 6);
  return {
    id: 'rome-voyage', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('保罗坐船去罗马', 'Paul’s voyage to Rome'),
    lead: t('保罗作为囚犯，从凯撒利亚坐船往罗马去。', 'Paul sails as a prisoner from Caesarea to Rome.'),
    note: t('线是照经文提到的地方画的，只是示意。经文没有写在哪个港口上船。保罗那时关在凯撒利亚，所以从那里画起。针脚是船被狂风刮走的那一段。经文只提到船经过高大岛，后来在亚得里亚海上漂，没有写走的是哪条线。第 4 站的位置是猜的，所以用虚线圈。最后一段从部丢利到罗马是走陆路。经文说的马耳他，一般认为就是今天的马耳他岛，也有人提出今天亚得里亚海里、达尔马提亚海岸边的一个岛。他们在哪个海湾上岸，经文没有写名字。船也在西顿、叙拉古和部丢利停过，图上没有写出来。', 'The lines follow the places the text names and are only a sketch. The text does not name the port where they went on board. Paul was being held in Caesarea, so the line starts there. The stitches show where the storm drove the ship along. The text says only that the ship passed the small island of Clauda and later drifted in the Adriatic Sea. It does not give the course, so stop 4 is a guess and has a dashed ring. The last part, from Puteoli to Rome, is by land. The island is generally taken to be today’s Malta, though an island off Dalmatia, in today’s Adriatic Sea, has also been proposed. The text does not name the bay where they came ashore. Stops at Sidon, Syracuse and Puteoli are not named on the map.'),
    tasks: [
      { ask: t('在哪里，百夫长找到一只要往意大利去的船？点一点。', 'Where did the centurion find a ship bound for Italy? Tap it.'), tap: 'Myra', refs: ['Acts 27:5-6'], view: [0, h],
        yes: t('对，是每拉。他们在那里换了船。', 'Yes, Myra. They changed ships there.'),
        no: t('不对。找凯撒利亚以后的那一站。', 'is not the place. Look for the stop after Caesarea.') },
      { ask: t('船搁浅以后，众人上了哪个岛？点一点。', 'The ship ran aground. On which island did they all come ashore? Tap it.'), tap: 'Malta', refs: ['Acts 27:41-44', 'Acts 28:1'], view: [0, h],
        yes: t('对，是马耳他。', 'Yes, Malta.'),
        no: t('不对。找针脚停下的地方。', 'is not the place. Look for where the stitches end.') },
    ],
    labels: [
      put(s, caesarea, t('凯撒利亚', 'Caesarea'), { side: 'l', knot: true, facts: [1] }),
      put(s, myra, t('每拉', 'Myra'), { side: 't', knot: true, facts: [2] }),
      put(s, fairHavens, t('佳澳', 'Fair Havens'), { side: 'b', knot: true, facts: [3] }),
      put(s, storm, t('风暴', 'The storm'), { side: 'b', dx: -2, kind: 'note', knot: true, facts: [4], unsure: true }),
      put(s, malta, t('马耳他', 'Malta'), { side: 'b', dx: -3, knot: true, facts: [5] }),
      put(s, rhegium, t('利基翁', 'Rhegium'), { side: 'r', knot: true, facts: [6] }),
      put(s, rome, t('罗马', 'Rome'), { side: 'r', knot: true, facts: [7] }),
    ],
    facts: [
      { name: t('凯撒利亚', 'Caesarea'), text: t('保罗和别的囚犯交给百夫长犹流，坐船出发。第二天到了西顿，犹流准保罗去看朋友。', 'Paul and other prisoners are handed over to the centurion Julius and set sail. The next day, at Sidon, Julius lets Paul visit his friends.'), refs: ['Acts 25:6', 'Acts 27:1-3'] },
      { name: t('每拉', 'Myra'), text: t('因为风不顺，船贴着塞浦路斯走。到了每拉，他们换上一只往意大利去的船。', 'The winds are against them, so they keep close to Cyprus. At Myra they change to a ship bound for Italy.'), refs: ['Acts 27:4-6'] },
      { name: t('佳澳', 'Fair Havens'), text: t('船走得很慢，才到了克里特岛的佳澳。保罗劝大家不要再往前开，他们还是开了船。', 'They sail slowly and with difficulty reach Fair Havens on Crete. Paul advises them not to go on, but they sail.'), refs: ['Acts 27:7-13'] },
      { name: t('风暴', 'The storm'), text: t('狂风把船刮走。他们多日看不见太阳和星星。到第十四天夜里，船还在使徒行传称为“亚得里亚海”的海上飘来飘去。', 'A violent wind drives the ship along. For many days they see neither sun nor stars. On the fourteenth night they are still drifting, in the sea that Acts calls the Adriatic.'), refs: ['Acts 27:14-20', 'Acts 27:27'] },
      { name: t('马耳他', 'Malta'), text: t('船搁浅了，船上的人都平安上了岸。岛上的人生火接待他们。他们在岛上住了三个月。', 'The ship runs aground, and everyone on board reaches the shore safely. The islanders light a fire for them. They stay for three months.'), refs: ['Acts 27:41-44', 'Acts 28:1-2', 'Acts 28:11'] },
      { name: t('利基翁', 'Rhegium'), text: t('他们坐另一只船，经过叙拉古，到了利基翁。再往前到了部丢利，那里的信徒请他们住了七天。', 'In another ship they sail by Syracuse to Rhegium. They go on to Puteoli, where believers ask them to stay for seven days.'), refs: ['Acts 28:11-14'] },
      { name: t('罗马', 'Rome'), text: t('罗马的信徒出城来迎接保罗，他就感谢神，放心壮胆。他可以自己住，有一个兵看守他。', 'Believers from Rome come out to meet Paul. He thanks God and takes courage. He is allowed to live by himself, with a soldier to guard him.'), refs: ['Acts 28:14-16'] },
    ],
  };
}

/** One lampstand for each church: "the seven lamp stands are seven assemblies", Revelation 1:20. */
const lampstand = () => wash('ochre', [[-7, 0], [-1.6, -4], [-1.6, -18], [-7, -22], [7, -22], [1.6, -18], [1.6, -4], [7, 0]], false) + ink([[-8, 0.4], [0, 0.8], [8, 0]], 1.5) + ink([[-6, -0.5], [-1.6, -4], [-1.5, -17], [-8, -23]], 1.3) + ink([[6, -0.5], [1.6, -4], [1.5, -17], [8, -23]], 1.3) + ink([[-8.5, -23], [0, -22], [8.5, -23.4]], 1.4)
  + wash('ochre', [[0, -25], [3.4, -29], [0, -36], [-3, -29]]) + ink([[0, -24.5], [3.6, -28.6], [0.4, -37], [-3.2, -29], [0, -24.5]], 1.1);

function letters(): SheetFigure {
  const s = sheet(4, 4, 312, 25.6, 30.2, 37.05, 39.6);
  const G = (...p: P[]) => p.map(s.to);
  const seven = [PLACE.ephesus, PLACE.smyrna, PLACE.pergamum, PLACE.thyatira, PLACE.sardis, PLACE.philadelphia, PLACE.laodicea];
  const [px, py] = s.to(PLACE.patmos);
  const art = [
    ground('letters-map', s, { detail: true, gap: 2.6 }),
    '<g clip-path="url(#letters-map)">',
    ...seven.slice(1).map((p, i) => { const l = G(seven[i], p); return step(i + 2, stitches(l, 2.5, 6, 4) + arrow(l, 0.54, 6.5)); }),
    ...seven.map((p, i) => { const [x, Y] = s.to(p); return step(i + 1, at(x + 19, Y - 11, lampstand(), 0.72)); }),
    dot(px, py, 3.2, 'thread'),
    '</g>',
  ].join('');
  const h = Math.round(s.y + s.h + 6);
  const names: [string, string, Partial<Label>][] = [['以弗所', 'Ephesus', { side: 'b', dx: 7 }], ['士每拿', 'Smyrna', { side: 'l' }], ['别迦摩', 'Pergamum', { side: 'l' }], ['推雅推喇', 'Thyatira', { side: 'r' }], ['撒狄', 'Sardis', { side: 'b', dx: -1 }], ['非拉铁非', 'Philadelphia', { side: 'r' }], ['老底嘉', 'Laodicea', { side: 'b' }]];
  return {
    id: 'seven-letters', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('七座城，七封信', 'Seven towns, seven letters'),
    lead: t('约翰在拔摩岛上，奉命写信给七个教会。每个灯台代表一个教会。', 'On Patmos John is told to write to seven churches. Each lampstand stands for one church.'),
    note: t('数目是启示录里七封信的次序。针脚把七座城照这个次序连起来，不是说信走的就是这条路，经文没有写信是怎样送去的。灯台是照启示录 1:20 画的。每封信这里只讲一两句，全文在启示录 2 至 3 章。', 'The numbers follow the order of the letters in Revelation. The stitches join the towns in that order. They do not show a road, since the text does not say how the letters were carried. The lampstands come from Revelation 1:20. Only a line or two of each letter is given here, and the whole text is in Revelation 2 to 3.'),
    tasks: [
      { ask: t('哪个教会有人快要被关进监里，耶稣叫他们不用怕？点一点。', 'Some in one church would soon be put in prison, and Jesus told them not to be afraid. Which church was it? Tap it.'), tap: 'Smyrna', refs: ['Revelation 2:10'], view: [60, 250],
        yes: t('对，是士每拿。', 'Yes, Smyrna.'),
        no: t('不对。找第二封信。', 'is not the place. Look for the second letter.') },
      { ask: t('耶稣称安提帕是他忠心的见证人。他在哪座城被杀？点一点。', 'Jesus calls Antipas his faithful witness. In which town was he killed? Tap it.'), tap: 'Pergamum', refs: ['Revelation 2:13'], view: [0, 190],
        yes: t('对，是别迦摩。', 'Yes, Pergamum.'),
        no: t('不对。找最北边的那座城。', 'is not the place. Look for the town farthest north.') },
      { ask: t('“看哪，我站在门外叩门。”这句话在写给哪个教会的信里？点一点。', '“Behold, I stand at the door and knock.” Which church’s letter holds these words? Tap it.'), tap: 'Laodicea', refs: ['Revelation 3:14', 'Revelation 3:20'], view: [90, h],
        yes: t('对，是老底嘉。', 'Yes, Laodicea.'),
        no: t('不对。找最后一封信。', 'is not the place. Look for the last letter.') },
    ],
    labels: [
      ...names.map(([zh, en, o], i) => put(s, seven[i], t(zh, en), { knot: true, facts: [i + 1], ...o })),
      { x: px + 4, y: py, text: t('拔摩岛', 'Patmos'), side: 'l', kind: 'land' },
      put(s, [26.55, 38.02], t('爱琴海', 'Aegean Sea'), { side: 'c', kind: 'water' }),
    ],
    facts: [
      { name: t('以弗所', 'Ephesus'), text: t('他们劳碌、忍耐，不容忍恶人，却离弃了起初的爱心。耶稣叫他们悔改。', 'They work hard and endure, and they do not put up with evil people. But they have left their first love, and Jesus tells them to repent.'), refs: ['Revelation 2:2-5'] },
      { name: t('士每拿', 'Smyrna'), text: t('他们受苦、贫穷，耶稣却说他们是富足的。有几个人快要被关进监里，耶稣叫他们不用怕。', 'They suffer and are poor, but Jesus says that they are rich. Some of them will soon be put in prison, and he tells them not to be afraid.'), refs: ['Revelation 2:9-10'] },
      { name: t('别迦摩', 'Pergamum'), text: t('安提帕在那里被杀，他们仍然坚守耶稣的名。可是有些人跟从错误的教训，应当悔改。', 'Antipas was killed there, and still they hold to Jesus’ name. But some follow false teaching, and they must repent.'), refs: ['Revelation 2:13-16'] },
      { name: t('推雅推喇', 'Thyatira'), text: t('他们有爱心，做的善事比起初更多，却容让一个自称先知的妇人引诱信徒行恶。', 'They are loving, and they do more good than at first. But they let a woman who calls herself a prophet lead believers into wrong.'), refs: ['Revelation 2:19-20'] },
      { name: t('撒狄', 'Sardis'), text: t('别人以为他们是活的，其实是死的。耶稣叫他们警醒。那里还有几个人没有这样。', 'People think that they are alive, but they are dead. Jesus tells them to wake up. A few people there are different.'), refs: ['Revelation 3:1-4'] },
      { name: t('非拉铁非', 'Philadelphia'), text: t('他们只有一点力量，却遵守耶稣的道。耶稣给他们一个敞开的门，没有人能关。', 'They have only a little power, but they have kept Jesus’ word. He sets before them an open door that no one can shut.'), refs: ['Revelation 3:8'] },
      { name: t('老底嘉', 'Laodicea'), text: t('他们说自己富足，却不知道自己贫穷、瞎眼。耶稣说他们像温水。他站在门外叩门，叫他们悔改。', 'They call themselves rich and do not know that they are poor and blind. Jesus says that they are lukewarm. He tells them to repent, and he stands at the door and knocks.'), refs: ['Revelation 3:16-20'] },
    ],
  };
}

export const storyEndMaps = () => [secondWay(), voyage(), letters()];
