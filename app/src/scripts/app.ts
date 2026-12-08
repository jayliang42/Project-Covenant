// Progressive enhancement for every page. Pages are fully readable without it;
// this adds language switching, local progress, quizzes and settings.
import * as store from './store';
import type { LangMode, State } from './store';

type Text = { zh: string; en?: string };
interface LessonInfo { id: string; title: Text; summary: Text; unit: string; minutes: number; url: string }
interface TrackInfo { id: string; color: string; title: Text; url: string; lessons: LessonInfo[]; units: { id: string; title: Text; lessons: string[] }[] }

const RELATED_BRIDGES: Record<string, { id: string; reason: Text }[]> = {
  'curious/01-a-library-of-books': [
    { id: 'seeking/05-manuscripts', reason: { zh: '想查证 · 抄本是怎样保存下来的', en: 'Checking the evidence · How the manuscripts survived' } },
    { id: 'new/01-reading-every-day', reason: { zh: '动手做 · 每天读经 15 分钟', en: 'Try it · Reading 15 minutes a day' } },
  ],
  'curious/02-many-kinds-of-writing': [
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: 'Going deeper · Reading the Old Testament through Christ' } },
    { id: 'new/01-reading-every-day', reason: { zh: '动手做 · 开始每天读经', en: 'Try it · Start reading every day' } },
  ],
  'curious/03-how-the-bible-came-to-us': [
    { id: 'seeking/05-manuscripts', reason: { zh: '读深一点 · 死海古卷和抄本比对', en: 'Going deeper · The Dead Sea Scrolls and comparing manuscripts' } },
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 考古和史料能说明什么', en: 'Checking the evidence · What archaeology and sources can show' } },
    { id: 'deeper/80-the-english-bible', reason: { zh: '读深一点 · 英文圣经的故事', en: "Going deeper · The story of the English Bible" } },
  ],
  'curious/04-one-story': [
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 贯穿全书的圣约', en: 'Going deeper · The covenants that run through the Bible' } },
    { id: 'curious/05-creation-and-fall', reason: { zh: '接着读 · 创造和堕落', en: 'Next · Creation and fall' } },
  ],
  'curious/05-creation-and-fall': [
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 世界上为什么有苦难', en: 'Related question · Why is there suffering?' } },
    { id: 'new/03-i-believe-in-god-the-father', reason: { zh: '相关一课 · 创造天地的主是谁', en: 'Related lesson · Who is the Maker of heaven and earth?' } },
    { id: 'curious/32-cain-noah-babel', reason: { zh: '接着读 · 该隐、挪亚和巴别塔：罪的扩散和神的保守', en: "Next · Cain, Noah, and Babel" } },
  ],
  'curious/06-who-is-jesus': [
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 历史学家怎样看耶稣和空坟墓', en: 'Checking the evidence · Historians on Jesus and the empty tomb' } },
    { id: 'new/04-jesus-christ-his-only-son', reason: { zh: '相关一课 · 基督是谁，做了什么', en: 'Related lesson · Who Christ is and what he did' } },
  ],
  'curious/07-what-jesus-taught': [
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '相关问题 · 恩典和道德努力有什么不同', en: 'Related question · How grace differs from moral effort' } },
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 用主祷文祷告', en: 'Try it · Praying the Lord’s Prayer' } },
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '接着读 · 登山宝训：一段一段读马太福音 5–7 章', en: "Next · The Sermon on the Mount, section by section" } },
    { id: 'curious/65-the-good-samaritan', reason: { zh: '相关一课 · 好撒马利亚人的比喻：谁是我的邻舍？', en: "Related lesson · The parable of the Good Samaritan: who is my neighbour?" } },
  ],
  'seeking/01-questions-are-welcome': [
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '最常问 · 良善的神和苦难', en: 'Most asked · A good God and suffering' } },
    { id: 'curious/01-a-library-of-books', reason: { zh: '入门 · 圣经是一本怎样的书', en: 'First look · What kind of book the Bible is' } },
  ],
  'seeking/02-why-is-there-suffering': [
    { id: 'curious/05-creation-and-fall', reason: { zh: '背景 · 世界为什么又美又痛', en: 'Background · Why the world is both beautiful and broken' } },
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 在困惑和眼泪中怎样祷告', en: 'Try it · Praying in confusion and tears' } },
  ],
  'seeking/03-does-god-exist': [
    { id: 'new/03-i-believe-in-god-the-father', reason: { zh: '相关一课 · 圣经所说的神是怎样的一位', en: 'Related lesson · Who is the God the Bible speaks of?' } },
    { id: 'seeking/31-what-is-life-for', reason: { zh: '接着想 · 人活着是为了什么？', en: "Thinking further · What is life for?" } },
    { id: 'seeking/32-why-does-god-seem-hidden', reason: { zh: '接着想 · 如果有神，为什么他好像藏起来了？', en: "Thinking further · If God exists, why does he seem hidden?" } },
    { id: 'seeking/65-who-made-god', reason: { zh: '接着读 · 如果万物都是神造的，那神是谁造的？', en: "Next · If God made everything, who made God?" } },
  ],
  'seeking/04-what-history-can-show': [
    { id: 'deeper/03-second-temple-world', reason: { zh: '背景 · 第二圣殿时期和罗马帝国', en: 'Background · The Second Temple period and the Roman Empire' } },
    { id: 'seeking/05-manuscripts', reason: { zh: '想查证 · 抄本有没有被改过', en: 'Checking the evidence · Were the manuscripts changed?' } },
    { id: 'seeking/53-did-jesus-exist', reason: { zh: '想查证 · 耶稣在历史上真的存在过吗？', en: "Checking the evidence · Did Jesus exist in history?" } },
  ],
  'seeking/05-manuscripts': [
    { id: 'curious/03-how-the-bible-came-to-us', reason: { zh: '概览 · 正典的形成和现代译本', en: 'Overview · How the canon formed, and modern translations' } },
    { id: 'seeking/53-did-jesus-exist', reason: { zh: '相关问题 · 耶稣在历史上真的存在过吗？', en: "Related question · Did Jesus exist in history?" } },
    { id: 'deeper/326-writing-in-the-bible', reason: { zh: '背景 · 圣经里的书写：石版、书卷、笔墨和皮卷', en: "Background · Writing in the Bible: stone tablets, scrolls, pen and ink, and parchments" } },
    { id: 'seeking/73-is-translation-reliable', reason: { zh: '接着读 · 圣经翻译了那么多次，意思会不会走样？', en: "Next · The Bible has been translated so many times. Hasn't the meaning drifted?" } },
  ],
  'seeking/06-what-it-means-to-believe': [
    { id: 'new/01-reading-every-day', reason: { zh: '动手做 · 怎样开始每天读圣经', en: 'Try it · How to start reading daily' } },
    { id: 'new/04-jesus-christ-his-only-son', reason: { zh: '相关一课 · 耶稣基督和他的救恩', en: 'Related lesson · Jesus Christ and his salvation' } },
    { id: 'seeking/46-what-does-born-again-mean', reason: { zh: '接着读 · “重生”是什么意思？', en: "Next · What does “born again” mean?" } },
  ],
  'new/01-reading-every-day': [
    { id: 'curious/02-many-kinds-of-writing', reason: { zh: '读经工具 · 分辨叙事、诗歌和书信', en: 'Reading tool · Telling narrative, poetry, and letters apart' } },
    { id: 'deeper/04-leading-a-study', reason: { zh: '读深一点 · 观察、解释、应用', en: 'Going deeper · Observation, interpretation, application' } },
    { id: 'deeper/155-reading-in-context', reason: { zh: '读深一点 · 读上下文：几节容易被单独拿出来读的经文', en: "Going deeper · Reading in context: verses easily lifted out of their setting" } },
  ],
  'new/02-learning-to-pray': [
    { id: 'new/03-i-believe-in-god-the-father', reason: { zh: '相关一课 · 我们祷告时呼求的天父', en: 'Related lesson · The Father we pray to' } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 神是良善的，为什么有苦难', en: 'Related question · If God is good, why is there suffering?' } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '接着读 · 用诗篇祷告', en: "Next · Praying the Psalms" } },
  ],
  'new/03-i-believe-in-god-the-father': [
    { id: 'curious/05-creation-and-fall', reason: { zh: '背景 · 创造的美善和人的堕落', en: 'Background · The goodness of creation and the fall' } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 神在历史中立的约', en: 'Going deeper · The covenants God made in history' } },
  ],
  'new/04-jesus-christ-his-only-son': [
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 旧约怎样指向基督', en: 'Going deeper · How the Old Testament points to Christ' } },
    { id: 'curious/06-who-is-jesus', reason: { zh: '相关一课 · 四福音书里的耶稣', en: 'Related lesson · Jesus in the four Gospels' } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Truly God and truly human" } },
    { id: 'new/41-ascended-and-coming-again', reason: { zh: '接着读 · 升天、坐在父的右边、将来再来：信经里耶稣的后半段', en: "Next · Ascended, seated, coming again" } },
  ],
  'new/05-baptism-and-communion': [
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · “用我血所立的新约”从哪里来', en: 'Going deeper · Where “the new covenant in my blood” comes from' } },
    { id: 'deeper/04-leading-a-study', reason: { zh: '动手做 · 和别人一起查经', en: 'Try it · Studying the Bible with others' } },
    { id: 'new/76-preparing-for-baptism', reason: { zh: '接着读 · 受洗以前：可以怎样预备', en: "Next · Before baptism: how to prepare" } },
  ],
  'deeper/01-covenant-thread': [
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '接着读 · 各个圣约怎样在基督里成全', en: 'Next · How the covenants are fulfilled in Christ' } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '相关一课 · 洗礼和圣餐', en: 'Related lesson · Baptism and the Lord’s Supper' } },
  ],
  'deeper/02-reading-the-ot-through-christ': [
    { id: 'deeper/03-second-temple-world', reason: { zh: '背景 · 第二圣殿时期', en: 'Background · The Second Temple period' } },
    { id: 'new/04-jesus-christ-his-only-son', reason: { zh: '相关一课 · 信经里的耶稣基督', en: 'Related lesson · Jesus Christ in the Creed' } },
    { id: 'deeper/187-how-the-nt-quotes-the-ot', reason: { zh: '读深一点 · 新约怎样引用旧约：应验、模式和鉴戒', en: "Going deeper · How the New Testament quotes the Old: fulfilment, pattern, and example" } },
  ],
  'deeper/03-second-temple-world': [
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 约瑟夫斯、塔西佗和考古铭文', en: 'Checking the evidence · Josephus, Tacitus, and inscriptions' } },
    { id: 'deeper/04-leading-a-study', reason: { zh: '动手做 · 用历史背景设计查经问题', en: 'Try it · Using historical background to write study questions' } },
  ],
  'deeper/04-leading-a-study': [
    { id: 'new/01-reading-every-day', reason: { zh: '相关一课 · 先养成自己每天读经的习惯', en: 'Related lesson · Build your own daily reading habit first' } },
    { id: 'curious/02-many-kinds-of-writing', reason: { zh: '读经工具 · 帮组员分清叙事和书信', en: 'Reading tool · Helping a group tell narrative from letters' } },
    { id: 'deeper/157-the-questions-jesus-asked', reason: { zh: '接着读 · 向耶稣学问问题', en: "Next · Learning to ask questions from Jesus" } },
  ],
  'curious/08-how-to-look-up-a-verse': [
    { id: 'new/01-reading-every-day', reason: { zh: '动手做 · 每天读一点圣经', en: 'Try it · Reading a little every day' } },
    { id: 'curious/02-many-kinds-of-writing', reason: { zh: '接着读 · 圣经里的不同文体', en: 'Next · The kinds of writing in the Bible' } },
  ],
  'curious/09-abraham-and-the-promise': [
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 亚伯拉罕之约和其他圣约', en: 'Going deeper · The covenant with Abraham and the others' } },
    { id: 'seeking/12-grace', reason: { zh: '相关一课 · 因信被算为义', en: 'Related lesson · Counted righteous by faith' } },
    { id: 'curious/52-hagar', reason: { zh: '接着读 · 夏甲：看顾人的神', en: "Next · Hagar: the God who sees" } },
    { id: 'deeper/352-genesis-12', reason: { zh: '读深一点 · 读创世记 12 章：你要离开本地，地上的万族都要因你得福', en: "Going deeper · Reading Genesis 12: leave your country, and all the families of the earth will be blessed through you" } },
  ],
  'curious/10-out-of-egypt': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 会幕和神的同在', en: 'Going deeper · The tabernacle and God’s presence' } },
    { id: 'deeper/11-ancient-near-east', reason: { zh: '背景 · 西奈之约和古代条约', en: 'Background · The Sinai covenant and ancient treaties' } },
    { id: 'curious/44-moses', reason: { zh: '接着读 · 摩西：从尼罗河里的篮子到尼波山顶', en: "Next · Moses: from a basket on the Nile to the top of Mount Nebo" } },
  ],
  'curious/11-kings-prophets-exile': [
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '读深一点 · 怎样读先知书', en: 'Going deeper · How to read the prophets' } },
    { id: 'deeper/05-kingdom-of-god', reason: { zh: '读深一点 · 大卫的子孙和神的国', en: 'Going deeper · David’s son and the kingdom of God' } },
    { id: 'deeper/91-guide-kings', reason: { zh: '读深一点 · 逐卷导读：列王纪', en: "Going deeper · Book guide: Kings" } },
    { id: 'curious/108-joash', reason: { zh: '接着读 · 约阿施：在圣殿里长大的王', en: "Next · Joash: the king who grew up in the temple" } },
  ],
  'curious/12-why-the-cross': [
    { id: 'seeking/11-what-is-sin', reason: { zh: '相关问题 · 圣经说的罪是什么', en: 'Related question · What the Bible means by sin' } },
    { id: 'new/04-jesus-christ-his-only-son', reason: { zh: '相关一课 · 信经里的受难和复活', en: 'Related lesson · The suffering and resurrection in the Creed' } },
    { id: 'seeking/66-why-not-just-forgive', reason: { zh: '相关问题 · 神既然有能力，为什么不直接饶恕？耶稣为什么一定要死？', en: "Related question · If God is all-powerful, why does forgiveness need the cross? Why did Jesus have to die?" } },
    { id: 'curious/168-joseph-and-nicodemus', reason: { zh: '接着读 · 亚利马太的约瑟和尼哥底母：安葬耶稣的两个人', en: "Next · Joseph of Arimathea and Nicodemus: the two men who buried Jesus" } },
  ],
  'curious/13-the-empty-tomb': [
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '想查证 · 历史学家怎样看复活', en: 'Checking the evidence · How historians see the resurrection' } },
    { id: 'curious/40-women-who-followed-jesus', reason: { zh: '背景 · 跟随耶稣的妇女：从加利利到空坟墓', en: "Background · The women who followed Jesus: from Galilee to the empty tomb" } },
    { id: 'curious/59-after-the-resurrection', reason: { zh: '接着读 · 复活以后的相遇：以马忤斯、多马和加利利海边', en: "Next · Meetings after the resurrection: Emmaus, Thomas, and the Sea of Galilee" } },
    { id: 'deeper/320-matthew-28', reason: { zh: '读深一点 · 读马太福音 28 章：他不在这里，已经复活了；你们要去，使万民作我的门徒', en: "Going deeper · Reading Matthew 28: he is not here, he has risen; go and make disciples of all nations" } },
  ],
  'curious/14-the-church-begins': [
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗去过的罗马城市', en: 'Background · The Roman cities Paul visited' } },
    { id: 'new/08-i-believe-in-the-holy-spirit', reason: { zh: '相关一课 · 圣灵是谁', en: 'Related lesson · Who the Holy Spirit is' } },
    { id: 'curious/146-the-beautiful-gate', reason: { zh: '接着读 · 美门口的瘸腿人：“只把我所有的给你”', en: "Next · The lame man at the Beautiful Gate: “what I have, that I give you”" } },
  ],
  'curious/15-new-heaven-new-earth': [
    { id: 'deeper/10-reading-revelation', reason: { zh: '读深一点 · 怎样读启示录', en: 'Going deeper · How to read Revelation' } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 神与人同住', en: 'Going deeper · God living among people' } },
    { id: 'seeking/69-what-will-heaven-be-like', reason: { zh: '相关问题 · 天堂是什么样子？永远在那里会不会很无聊？', en: "Related question · What will heaven be like? Won't forever be boring?" } },
  ],
  'seeking/07-are-all-religions-the-same': [
    { id: 'curious/06-who-is-jesus', reason: { zh: '相关一课 · 耶稣是谁', en: 'Related lesson · Who Jesus is' } },
    { id: 'seeking/12-grace', reason: { zh: '相关一课 · 恩典', en: 'Related lesson · Grace' } },
    { id: 'seeking/70-reincarnation-and-karma', reason: { zh: '相关问题 · 轮回和因果报应：圣经怎样看？', en: "Related question · Reincarnation and karma: what does the Bible say?" } },
  ],
  'seeking/08-science-and-faith': [
    { id: 'seeking/03-does-god-exist', reason: { zh: '相关问题 · 有神吗', en: 'Related question · Does God exist?' } },
    { id: 'curious/05-creation-and-fall', reason: { zh: '背景 · 创造和堕落', en: 'Background · Creation and fall' } },
    { id: 'seeking/27-can-miracles-happen', reason: { zh: '接着想 · 现代人还能相信神迹吗？', en: "Thinking further · Can a modern person believe in miracles?" } },
    { id: 'seeking/65-who-made-god', reason: { zh: '相关问题 · 如果万物都是神造的，那神是谁造的？', en: "Related question · If God made everything, who made God?" } },
    { id: 'deeper/333-genesis-1', reason: { zh: '读深一点 · 读创世记 1 章：起初，神创造天地', en: "Going deeper · Reading Genesis 1: in the beginning, God created the heavens and the earth" } },
  ],
  'seeking/09-did-jesus-rise': [
    { id: 'curious/13-the-empty-tomb', reason: { zh: '概览 · 福音书怎样记述复活', en: 'Overview · How the Gospels tell of the resurrection' } },
    { id: 'seeking/10-four-gospels', reason: { zh: '接着读 · 为什么有四本福音书', en: 'Next · Why four Gospels' } },
    { id: 'seeking/29-was-the-resurrection-borrowed', reason: { zh: '接着想 · 耶稣复活的故事，是不是从古代神话借来的？', en: "Thinking further · Was the resurrection story borrowed from ancient myths?" } },
  ],
  'seeking/10-four-gospels': [
    { id: 'seeking/05-manuscripts', reason: { zh: '想查证 · 抄本是怎样保存的', en: 'Checking the evidence · How the manuscripts were kept' } },
    { id: 'curious/08-how-to-look-up-a-verse', reason: { zh: '动手做 · 选一卷福音书开始读', en: 'Try it · Pick a Gospel and start reading' } },
    { id: 'seeking/35-other-gospels', reason: { zh: '接着想 · 其他的“福音书”呢？多马福音、犹大福音和新约正典', en: "Thinking further · What about the other “gospels”?" } },
    { id: 'seeking/42-the-virgin-birth', reason: { zh: '接着想 · 童女怀孕：圣经怎样说，学者怎样争论？', en: "Thinking further · The virgin birth: what Scripture says and what scholars debate" } },
    { id: 'seeking/77-who-wrote-the-gospels', reason: { zh: '接着读 · 福音书是谁写的？什么时候写的？', en: "Next · Who wrote the Gospels, and when?" } },
  ],
  'seeking/11-what-is-sin': [
    { id: 'seeking/12-grace', reason: { zh: '接着读 · 恩典', en: 'Next · Grace' } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 犯了错怎么办', en: 'Related lesson · What to do when you fail' } },
    { id: 'deeper/43-humanity-and-original-sin', reason: { zh: '读深一点 · 人是什么：神的形象、堕落和原罪', en: "Going deeper · Humanity, the fall, and original sin" } },
  ],
  'seeking/12-grace': [
    { id: 'curious/07-what-jesus-taught', reason: { zh: '背景 · 耶稣的比喻', en: 'Background · The parables of Jesus' } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '接着想 · “悔改”是什么意思？', en: "Thinking further · What does “repent” mean?" } },
    { id: 'seeking/66-why-not-just-forgive', reason: { zh: '接着读 · 神既然有能力，为什么不直接饶恕？耶稣为什么一定要死？', en: "Next · If God is all-powerful, why does forgiveness need the cross? Why did Jesus have to die?" } },
  ],
  'seeking/13-counting-the-cost': [
    { id: 'new/01-reading-every-day', reason: { zh: '动手做 · 开始每天读经', en: 'Try it · Start reading every day' } },
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 找一间教会', en: 'Try it · Find a church' } },
    { id: 'seeking/59-believing-with-questions', reason: { zh: '接着想 · 还有很多问题没想通，可以先信吗？', en: "Thinking further · I still have many unanswered questions. Can I believe anyway?" } },
    { id: 'seeking/71-will-life-get-better', reason: { zh: '接着读 · 信了耶稣，日子就会顺利吗？', en: "Next · If I believe in Jesus, will life go smoothly?" } },
    { id: 'new/92-first-year-roadmap', reason: { zh: '相关一课 · 信主第一年：一份简单的路线图', en: "Related lesson · Your first year of faith: a simple roadmap" } },
  ],
  'new/06-when-i-fail': [
    { id: 'new/02-learning-to-pray', reason: { zh: '相关一课 · 怎样祷告', en: 'Related lesson · How to pray' } },
    { id: 'seeking/12-grace', reason: { zh: '背景 · 为什么得救靠恩典', en: 'Background · Why salvation is by grace' } },
    { id: 'curious/106-nathan-and-david', reason: { zh: '相关一课 · “你就是那人！”拿单、大卫和诗篇 51 篇', en: "Related lesson · “You are the man!” Nathan, David, and Psalm 51" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '接着读 · 已经认罪了，心里还是不安的时候', en: "Next · When guilt lingers after confession" } },
    { id: 'new/106-when-plans-fail', reason: { zh: '相关一课 · 考试没考好、计划失败的时候', en: "Related lesson · When an exam goes badly or a plan falls through" } },
  ],
  'new/07-doubt-and-temptation': [
    { id: 'seeking/01-questions-are-welcome', reason: { zh: '相关一课 · 圣经欢迎人提问', en: 'Related lesson · The Bible welcomes questions' } },
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '读深一点 · 用诗篇祷告', en: 'Going deeper · Praying the Psalms' } },
  ],
  'new/08-i-believe-in-the-holy-spirit': [
    { id: 'new/09-one-god-three-persons', reason: { zh: '接着读 · 三位一体', en: 'Next · The Trinity' } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 恩赐和服事', en: 'Try it · Gifts and serving' } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '读深一点 · 圣灵：从创造到五旬节', en: "Going deeper · The Holy Spirit from creation to Pentecost" } },
  ],
  'new/09-one-god-three-persons': [
    { id: 'new/03-i-believe-in-god-the-father', reason: { zh: '相关一课 · 我信天父', en: 'Related lesson · I believe in the Father' } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 神与人同住', en: 'Going deeper · God living among people' } },
  ],
  'new/10-finding-a-church': [
    { id: 'new/05-baptism-and-communion', reason: { zh: '相关一课 · 基督徒为什么需要教会', en: 'Related lesson · Why Christians need the church' } },
    { id: 'deeper/13-hard-moments-in-a-group', reason: { zh: '读深一点 · 小组里的难处', en: 'Going deeper · Hard moments in a group' } },
    { id: 'new/120-changing-churches', reason: { zh: '相关一课 · 想换教会的时候：留下、离开，和怎样好好地离开', en: "Related lesson · When you think about changing churches: staying, leaving, and leaving well" } },
    { id: 'new/146-joining-a-church', reason: { zh: '接着读 · 加入一间教会：成为会友是什么意思？', en: "Next · Joining a church: what does it mean to become a member?" } },
  ],
  'new/11-gifts-and-serving': [
    { id: 'deeper/04-leading-a-study', reason: { zh: '读深一点 · 学习带查经', en: 'Going deeper · Learning to lead a study' } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '接着读 · 怎样谈自己的信仰', en: 'Next · Talking about your faith' } },
    { id: 'curious/113-jesus-washes-feet', reason: { zh: '背景 · 耶稣为门徒洗脚：“我给你们作了榜样”', en: "Background · Jesus washes his disciples' feet: “I have given you an example”" } },
    { id: 'deeper/323-1-corinthians-12', reason: { zh: '读深一点 · 读哥林多前书 12 章：一个身子，许多肢体', en: "Going deeper · Reading 1 Corinthians 12: one body, many members" } },
  ],
  'new/12-sharing-your-faith': [
    { id: 'seeking/07-are-all-religions-the-same', reason: { zh: '相关问题 · 所有宗教都一样吗', en: 'Related question · Are all religions the same?' } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '想查证 · 复活的证据', en: 'Checking the evidence · The evidence for the resurrection' } },
    { id: 'curious/111-paul-before-agrippa', reason: { zh: '相关一课 · 保罗在亚基帕王面前：讲自己遇见基督的经过', en: "Related lesson · Paul before King Agrippa: telling how he met Christ" } },
    { id: 'new/117-telling-your-story', reason: { zh: '接着读 · 怎样讲自己信主的经历：简单、真实、指向耶稣', en: "Next · How to tell the story of how you came to faith: simple, true, and pointing to Jesus" } },
    { id: 'new/124-when-mocked-for-faith', reason: { zh: '相关一课 · 因为信仰被人取笑的时候', en: "Related lesson · When you are mocked for your faith" } },
  ],
  'deeper/05-kingdom-of-god': [
    { id: 'curious/07-what-jesus-taught', reason: { zh: '背景 · 耶稣讲的神的国', en: 'Background · Jesus on the kingdom of God' } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '接着读 · 圣殿主线', en: 'Next · The temple thread' } },
    { id: 'deeper/322-the-king-thread', reason: { zh: '相关一课 · 君王的主线：从“耶和华必作王”到“万王之王”', en: "Related lesson · The king thread: from “Yahweh will reign” to “King of kings”" } },
  ],
  'deeper/06-god-dwelling-with-people': [
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '概览 · 新天新地', en: 'Overview · The new heaven and new earth' } },
    { id: 'deeper/03-second-temple-world', reason: { zh: '背景 · 第二圣殿时期', en: 'Background · The Second Temple period' } },
  ],
  'deeper/07-reading-psalms-and-wisdom': [
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 苦难和约伯记', en: 'Related question · Suffering and Job' } },
    { id: 'deeper/93-guide-ecclesiastes', reason: { zh: '读深一点 · 逐卷导读：传道书', en: "Going deeper · Book guide: Ecclesiastes" } },
    { id: 'deeper/94-guide-proverbs', reason: { zh: '读深一点 · 逐卷导读：箴言', en: "Going deeper · Book guide: Proverbs" } },
    { id: 'deeper/260-psalm-1', reason: { zh: '接着读 · 读诗篇 1 篇：两条道路，一棵栽在溪水旁的树', en: "Next · Reading Psalm 1: two ways, and a tree planted by streams of water" } },
  ],
  'deeper/08-reading-the-prophets': [
    { id: 'curious/11-kings-prophets-exile', reason: { zh: '背景 · 君王、先知和被掳', en: 'Background · Kings, prophets, and exile' } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '相关一课 · 旧约怎样指向基督', en: 'Related lesson · How the Old Testament points to Christ' } },
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '接着读 · 逐卷导读：耶利米书', en: "Next · Book guide: Jeremiah" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '接着读 · 逐卷导读：十二小先知书', en: "Next · Book guide: the Twelve" } },
    { id: 'deeper/217-isaiah-40', reason: { zh: '动手做 · 读以赛亚书 40 章：你们要安慰，安慰我的百姓', en: "Try it · Reading Isaiah 40: comfort, comfort my people" } },
    { id: 'deeper/253-isaiah-6', reason: { zh: '动手做 · 读以赛亚书 6 章：圣哉！圣哉！圣哉！我在这里，请差遣我', en: "Try it · Reading Isaiah 6: holy, holy, holy; here I am, send me" } },
  ],
  'deeper/09-reading-the-letters': [
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的城市', en: 'Background · The cities behind Paul’s letters' } },
    { id: 'deeper/411-romans-1', reason: { zh: '接着读 · 读罗马书 1 章：我不以福音为耻，神的义和神的忿怒', en: "Next · Reading Romans 1: not ashamed of the gospel; God's righteousness and God's wrath" } },
  ],
  'deeper/10-reading-revelation': [
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '概览 · 故事的结局', en: 'Overview · How the story ends' } },
    { id: 'deeper/05-kingdom-of-god', reason: { zh: '相关一课 · 已经和还没有', en: 'Related lesson · Already and not yet' } },
    { id: 'deeper/278-revelation-21-22', reason: { zh: '动手做 · 读启示录 21–22 章：看哪，神的帐幕在人间', en: "Try it · Reading Revelation 21–22: behold, God's dwelling is with people" } },
    { id: 'deeper/365-revelation-1', reason: { zh: '接着读 · 读启示录 1 章：我是首先的，我是末后的，又是那存活的', en: "Next · Reading Revelation 1: I am the first and the last, and the Living one" } },
  ],
  'deeper/11-ancient-near-east': [
    { id: 'seeking/04-what-history-can-show', reason: { zh: '相关一课 · 考古能说明什么', en: 'Related lesson · What archaeology can show' } },
    { id: 'curious/10-out-of-egypt', reason: { zh: '概览 · 出埃及和西奈之约', en: 'Overview · The exodus and the Sinai covenant' } },
    { id: 'deeper/79-guide-ezra-nehemiah', reason: { zh: '相关一课 · 逐卷导读：以斯拉记和尼希米记', en: "Related lesson · Book guide: Ezra and Nehemiah" } },
    { id: 'deeper/394-the-philistines', reason: { zh: '接着读 · 非利士人：海边的五座城、铁匠和大衮', en: "Next · The Philistines: five cities on the coast, blacksmiths, and Dagon" } },
  ],
  'deeper/12-pauls-cities': [
    { id: 'curious/14-the-church-begins', reason: { zh: '概览 · 教会是怎样开始的', en: 'Overview · How the church began' } },
    { id: 'deeper/403-roman-citizenship', reason: { zh: '接着读 · 罗马公民：保罗说“我生来就是”', en: "Next · Roman citizenship: Paul said, “I was born a Roman”" } },
  ],
  'deeper/13-hard-moments-in-a-group': [
    { id: 'deeper/04-leading-a-study', reason: { zh: '相关一课 · 怎样带查经', en: 'Related lesson · How to lead a study' } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑的时候', en: 'Related lesson · When doubts come' } },
  ],
  'deeper/14-early-church-and-creeds': [
    { id: 'new/09-one-god-three-persons', reason: { zh: '相关一课 · 三位一体', en: 'Related lesson · The Trinity' } },
    { id: 'deeper/15-the-reformation', reason: { zh: '接着读 · 宗教改革', en: 'Next · The Reformation' } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Truly God and truly human" } },
    { id: 'deeper/120-the-apostolic-fathers', reason: { zh: '接着读 · 使徒之后的第一代：革利免、伊格纳修、坡旅甲和游斯丁', en: "Next · The generation after the apostles" } },
  ],
  'deeper/15-the-reformation': [
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣', en: 'Going deeper · Justification and sanctification' } },
    { id: 'deeper/104-augustine', reason: { zh: '背景 · 奥古斯丁：《忏悔录》和《上帝之城》', en: "Background · Augustine" } },
    { id: 'deeper/247-council-of-trent', reason: { zh: '接着读 · 特兰托会议：天主教会对宗教改革的回应', en: "Next · The Council of Trent: the Catholic Church's response to the Reformation" } },
    { id: 'deeper/337-martin-luther', reason: { zh: '接着读 · 马丁·路德：雷雨中的誓言、“义人必因信得生”和德文圣经', en: "Next · Martin Luther: a vow in a thunderstorm, “the righteous shall live by faith,” and the German Bible" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
  ],
  'deeper/16-the-bible-in-chinese': [
    { id: 'curious/03-how-the-bible-came-to-us', reason: { zh: '概览 · 圣经是怎样传下来的', en: 'Overview · How the Bible came to us' } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '动手做 · 对照几个译本', en: 'Try it · Comparing translations' } },
    { id: 'deeper/80-the-english-bible', reason: { zh: '背景 · 英文圣经的故事', en: "Background · The story of the English Bible" } },
    { id: 'deeper/198-liang-fa', reason: { zh: '相关一课 · 梁发：刻字工人和第一位华人新教传道人', en: "Related lesson · Liang Fa: the woodblock carver who became the first Chinese Protestant evangelist" } },
  ],
  'deeper/17-justification-and-sanctification': [
    { id: 'seeking/12-grace', reason: { zh: '背景 · 恩典', en: 'Background · Grace' } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 犯了错怎么办', en: 'Related lesson · When you fail' } },
    { id: 'deeper/438-what-is-faith', reason: { zh: '接着读 · 信心是什么：知道、认同和信靠', en: "Next · What is faith? Knowing, agreeing, and trusting" } },
  ],
  'deeper/18-understanding-the-atonement': [
    { id: 'curious/12-why-the-cross', reason: { zh: '概览 · 耶稣为什么死在十字架上', en: 'Overview · Why Jesus died on a cross' } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 幔子裂开和神的同在', en: 'Related lesson · The torn veil and God’s presence' } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '背景 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Background · The lamb thread" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '接着读 · 在基督里：与基督联合', en: "Next · In Christ: union with Christ" } },
    { id: 'seeking/66-why-not-just-forgive', reason: { zh: '相关问题 · 神既然有能力，为什么不直接饶恕？耶稣为什么一定要死？', en: "Related question · If God is all-powerful, why does forgiveness need the cross? Why did Jesus have to die?" } },
  ],
  'deeper/19-sovereignty-and-choice': [
    { id: 'seeking/13-counting-the-cost', reason: { zh: '相关一课 · 跟随耶稣的选择', en: 'Related lesson · The choice to follow Jesus' } },
    { id: 'deeper/13-hard-moments-in-a-group', reason: { zh: '动手做 · 小组里讨论分歧', en: 'Try it · Discussing disagreements in a group' } },
    { id: 'deeper/121-providence', reason: { zh: '背景 · 神的护理：神怎样托住并引导万事', en: "Background · Providence: how God upholds and guides all things" } },
    { id: 'deeper/338-can-salvation-be-lost', reason: { zh: '相关一课 · 得救以后还会失去救恩吗？各传统的看法', en: "Related lesson · Can salvation be lost? How the traditions see it" } },
  ],
  'deeper/20-original-languages-and-tools': [
    { id: 'curious/08-how-to-look-up-a-verse', reason: { zh: '入门 · 怎样查经文', en: 'First look · How to look up a passage' } },
    { id: 'deeper/04-leading-a-study', reason: { zh: '动手做 · 用工具书预备查经', en: 'Try it · Preparing a study with tools' } },
  ],
  'new/13-the-church-and-the-communion-of-saints': [
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 找一间教会并扎根', en: "Try it · Finding a church and putting down roots" } },
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '读深一点 · 信经是怎样来的', en: "Going deeper · Where the creeds came from" } },
  ],
  'new/14-forgiveness-resurrection-and-life-everlasting': [
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了怎么办', en: "Related lesson · When I fail after believing" } },
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '相关一课 · 新天新地', en: "Related lesson · The new heaven and new earth" } },
  ],
  'new/15-assurance': [
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑、受试探的时候', en: "Related lesson · When you doubt or are tempted" } },
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '读深一点 · 神的主权和人的选择', en: "Going deeper · God's sovereignty and human choice" } },
    { id: 'deeper/82-guide-1-john', reason: { zh: '读深一点 · 逐卷导读：约翰一书', en: "Going deeper · Book guide: 1 John" } },
    { id: 'deeper/338-can-salvation-be-lost', reason: { zh: '读深一点 · 得救以后还会失去救恩吗？各传统的看法', en: "Going deeper · Can salvation be lost? How the traditions see it" } },
  ],
  'new/16-forgiving-others': [
    { id: 'new/02-learning-to-pray', reason: { zh: '相关一课 · 主祷文里的“免我们的债”', en: "Related lesson · “Forgive us our debts” in the Lord's Prayer" } },
    { id: 'deeper/13-hard-moments-in-a-group', reason: { zh: '读深一点 · 小组里遇到难处', en: "Going deeper · Handling hard moments in a small group" } },
    { id: 'new/77-making-amends', reason: { zh: '接着读 · 我得罪了别人：认错、道歉和弥补', en: "Next · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'curious/112-two-parables-of-grace', reason: { zh: '相关一课 · 葡萄园的工人和不饶恕人的仆人：两个讲恩典的比喻', en: "Related lesson · The vineyard workers and the unforgiving servant: two parables of grace" } },
  ],
  'new/17-money-and-giving': [
    { id: 'curious/07-what-jesus-taught', reason: { zh: '相关一课 · 登山宝训里的财宝和忧虑', en: "Related lesson · Treasure and worry in the Sermon on the Mount" } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '接着读 · 恩赐和服事', en: "Next · Gifts and serving" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '相关一课 · 爱邻舍：关心身边有需要的人', en: "Related lesson · Loving your neighbour" } },
    { id: 'new/45-contentment', reason: { zh: '接着读 · 知足：不再和别人比', en: "Next · Contentment: no longer comparing" } },
    { id: 'deeper/203-church-money', reason: { zh: '相关一课 · 管理教会的钱：忠心、透明和可信', en: "Related lesson · Handling the church's money: faithful, transparent, and trustworthy" } },
  ],
  'new/18-work-and-study': [
    { id: 'new/11-gifts-and-serving', reason: { zh: '相关一课 · 每个人都有用处', en: "Related lesson · Everyone has a part" } },
    { id: 'deeper/15-the-reformation', reason: { zh: '读深一点 · 宗教改革和“信徒皆祭司”', en: "Going deeper · The Reformation and the priesthood of all believers" } },
    { id: 'new/90-out-of-work', reason: { zh: '接着读 · 失业或找工作的时候', en: "Next · When you are out of work or looking for a job" } },
    { id: 'deeper/339-trades-in-the-bible', reason: { zh: '背景 · 圣经里的手艺和行业：木匠、制造帐棚的、窑匠和卖紫色布的', en: "Background · Trades in the Bible: carpenters, tentmakers, potters, and a seller of purple" } },
  ],
  'new/19-making-decisions': [
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 为这个决定祷告', en: "Try it · Pray about the decision" } },
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '读深一点 · 神的主权和人的选择', en: "Going deeper · God's sovereignty and human choice" } },
  ],
  'new/20-when-suffering-comes': [
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '想查证 · 如果神良善，为什么有苦难', en: "Checking the evidence · If God is good, why is there suffering?" } },
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '读深一点 · 诗篇里的哀歌和约伯记', en: "Going deeper · Laments in the Psalms, and Job" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '接着读 · 生病的时候：祷告，也看医生', en: "Next · When you are ill: pray, and see a doctor" } },
  ],
  'new/21-mark-1-who-is-this': [
    { id: 'curious/06-who-is-jesus', reason: { zh: '相关一课 · 耶稣是谁', en: "Related lesson · Who is Jesus?" } },
    { id: 'seeking/10-four-gospels', reason: { zh: '想查证 · 为什么有四本福音书', en: "Checking the evidence · Why four Gospels?" } },
  ],
  'new/22-mark-2-the-way-of-the-cross': [
    { id: 'seeking/13-counting-the-cost', reason: { zh: '相关一课 · 跟随耶稣意味着什么', en: "Related lesson · What following Jesus involves" } },
    { id: 'deeper/05-kingdom-of-god', reason: { zh: '读深一点 · 神的国', en: "Going deeper · The kingdom of God" } },
  ],
  'new/23-mark-3-jerusalem': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 圣殿主线', en: "Going deeper · The temple thread" } },
    { id: 'deeper/03-second-temple-world', reason: { zh: '读深一点 · 第二圣殿与罗马世界', en: "Going deeper · The Second Temple and Roman world" } },
  ],
  'new/24-mark-4-cross-and-empty-tomb': [
    { id: 'curious/12-why-the-cross', reason: { zh: '相关一课 · 耶稣为什么死在十字架上', en: "Related lesson · Why Jesus died on the cross" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '想查证 · 历史学家怎样看复活的证据', en: "Checking the evidence · How historians weigh the resurrection" } },
    { id: 'new/102-1-john-part-1', reason: { zh: '接着读 · 约翰一书（一）：在光明中行（1:1–2:27）', en: "Next · 1 John (1): Walking in the light (1:1–2:27)" } },
    { id: 'new/111-john-part-1', reason: { zh: '相关一课 · 约翰福音（一）：道成了肉身，你们来看（1–4 章）', en: "Related lesson · John (1): The Word became flesh; come and see (chapters 1–4)" } },
  ],
  'curious/16-the-birth-of-jesus': [
    { id: 'new/04-jesus-christ-his-only-son', reason: { zh: '读深一点 · 信经怎样讲耶稣', en: "Going deeper · What the creed says about Jesus" } },
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 历史和考古能说明什么', en: "Checking the evidence · What history and archaeology can show" } },
    { id: 'curious/99-zechariah-and-elizabeth', reason: { zh: '接着读 · 撒迦利亚和伊利莎白：年老的祭司夫妇', en: "Next · Zechariah and Elizabeth: an elderly priest and his wife" } },
    { id: 'deeper/325-the-star-thread', reason: { zh: '读深一点 · 星的主线：从“数算众星”到“明亮的晨星”', en: "Going deeper · The star thread: from “count the stars” to “the Bright and Morning Star”" } },
  ],
  'curious/17-miracles-of-jesus': [
    { id: 'seeking/08-science-and-faith', reason: { zh: '想查证 · 科学和信仰一定冲突吗', en: "Checking the evidence · Must science and faith conflict?" } },
    { id: 'new/21-mark-1-who-is-this', reason: { zh: '动手做 · 读马可福音前八章', en: "Try it · Read Mark 1–8" } },
    { id: 'curious/118-wedding-at-cana', reason: { zh: '接着读 · 迦拿的婚宴：耶稣行的头一件神迹', en: "Next · The wedding at Cana: the first of Jesus' signs" } },
  ],
  'curious/18-people-jesus-met': [
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '接着想 · “信”是什么意思', en: "Thinking further · What it means to believe" } },
    { id: 'seeking/12-grace', reason: { zh: '接着想 · 恩典', en: "Thinking further · Grace" } },
    { id: 'deeper/133-the-samaritans', reason: { zh: '背景 · 撒马利亚人：近邻和外人', en: "Background · The Samaritans: neighbours and outsiders" } },
    { id: 'curious/114-the-woman-at-simons-house', reason: { zh: '接着读 · 法利赛人家里的女人：赦免多的，爱也多', en: "Next · The woman in the Pharisee's house: forgiven much, she loved much" } },
  ],
  'curious/19-the-lost-son': [
    { id: 'seeking/12-grace', reason: { zh: '接着想 · 为什么得救不能靠自己挣', en: "Thinking further · Why salvation can't be earned" } },
    { id: 'seeking/11-what-is-sin', reason: { zh: '接着想 · 圣经说的“罪”', en: "Thinking further · What the Bible means by sin" } },
    { id: 'curious/112-two-parables-of-grace', reason: { zh: '接着读 · 葡萄园的工人和不饶恕人的仆人：两个讲恩典的比喻', en: "Next · The vineyard workers and the unforgiving servant: two parables of grace" } },
  ],
  'curious/20-the-last-week': [
    { id: 'new/23-mark-3-jerusalem', reason: { zh: '动手做 · 读马可福音 11–13 章', en: "Try it · Read Mark 11–13" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么', en: "Going deeper · What the cross accomplished" } },
    { id: 'curious/149-questions-in-the-temple', reason: { zh: '接着读 · 圣殿里的三个问题：凯撒的物、复活和第一要紧的诫命', en: "Next · Three questions in the temple: Caesar's coin, the resurrection, and the greatest commandment" } },
  ],
  'curious/21-david-and-the-psalms': [
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '读深一点 · 怎样读诗篇和智慧书', en: "Going deeper · Reading the Psalms and wisdom books" } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线里的大卫之约', en: "Going deeper · The covenant with David in the covenant thread" } },
    { id: 'deeper/81-guide-samuel', reason: { zh: '读深一点 · 逐卷导读：撒母耳记', en: "Going deeper · Book guide: Samuel" } },
    { id: 'curious/41-samuel-and-saul', reason: { zh: '背景 · 撒母耳和扫罗：以色列要一个王', en: "Background · Samuel and Saul: Israel asks for a king" } },
    { id: 'curious/130-mephibosheth', reason: { zh: '接着读 · 米非波设：常与王同席吃饭', en: "Next · Mephibosheth: eating at the king's table" } },
    { id: 'curious/144-david-and-goliath', reason: { zh: '相关一课 · 大卫和歌利亚：“争战的胜败全在乎耶和华”', en: "Related lesson · David and Goliath: “the battle is Yahweh’s”" } },
  ],
  'curious/22-feasts-of-israel': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 圣殿主线', en: "Going deeper · The temple thread" } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '相关一课 · 圣餐和逾越节', en: "Related lesson · Communion and Passover" } },
  ],
  'curious/23-common-words': [
    { id: 'seeking/11-what-is-sin', reason: { zh: '接着想 · 圣经说的“罪”', en: "Thinking further · What the Bible means by sin" } },
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '接着想 · “信”是什么意思', en: "Thinking further · What it means to believe" } },
  ],
  'seeking/14-old-testament-wars': [
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关一课 · 如果神良善，为什么有苦难', en: "Related lesson · If God is good, why is there suffering?" } },
    { id: 'deeper/11-ancient-near-east', reason: { zh: '读深一点 · 古代近东的背景', en: "Going deeper · The ancient Near East background" } },
    { id: 'deeper/92-guide-joshua-judges', reason: { zh: '背景 · 逐卷导读：约书亚记和士师记', en: "Background · Book guide: Joshua and Judges" } },
    { id: 'seeking/34-same-god-in-both-testaments', reason: { zh: '接着想 · 旧约的神和新约的神是同一位吗？', en: "Thinking further · Is the God of the Old Testament the same as the God of the New?" } },
  ],
  'seeking/15-wrongs-done-by-the-church': [
    { id: 'deeper/15-the-reformation', reason: { zh: '读深一点 · 宗教改革', en: "Going deeper · The Reformation" } },
    { id: 'seeking/11-what-is-sin', reason: { zh: '接着想 · 圣经说的“罪”', en: "Thinking further · What the Bible means by sin" } },
    { id: 'seeking/76-christians-who-disappoint', reason: { zh: '接着读 · 我认识的基督徒并不好，为什么还要考虑信耶稣？', en: "Next · The Christians I know are not good people. Why should I still consider Jesus?" } },
  ],
  'seeking/16-hell-and-judgment': [
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么', en: "Going deeper · What the cross accomplished" } },
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '相关一课 · 新天新地', en: "Related lesson · The new heaven and new earth" } },
    { id: 'seeking/44-those-who-never-heard', reason: { zh: '接着想 · 从来没有听过福音的人会怎样？', en: "Thinking further · What about people who never heard the gospel?" } },
  ],
  'seeking/17-does-prayer-work': [
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 学习祷告', en: "Try it · Learning to pray" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'seeking/37-why-does-god-want-worship', reason: { zh: '接着想 · 神为什么要人敬拜他？', en: "Thinking further · Why does God want to be worshipped?" } },
  ],
  'seeking/18-will-i-lose-my-freedom': [
    { id: 'seeking/13-counting-the-cost', reason: { zh: '接着想 · 跟随耶稣的代价', en: "Thinking further · The cost of following Jesus" } },
    { id: 'seeking/12-grace', reason: { zh: '接着想 · 恩典', en: "Thinking further · Grace" } },
  ],
  'seeking/19-when-family-does-not-understand': [
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕和和好', en: "Related lesson · Forgiveness and reconciliation" } },
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 找一间教会', en: "Try it · Finding a church" } },
    { id: 'new/35-honouring-ancestors', reason: { zh: '相关一课 · 清明、春节和祭祖：信徒怎样尊敬祖先', en: "Related lesson · How believers honour their ancestors" } },
  ],
  'seeking/20-the-bible-and-other-ancient-books': [
    { id: 'seeking/05-manuscripts', reason: { zh: '想查证 · 抄本和文本', en: "Checking the evidence · Manuscripts and the text" } },
    { id: 'seeking/07-are-all-religions-the-same', reason: { zh: '相关一课 · 所有宗教都一样吗', en: "Related lesson · Are all religions the same?" } },
  ],
  'seeking/21-how-do-i-become-a-christian': [
    { id: 'new/01-reading-every-day', reason: { zh: '下一步 · 每天读经', en: "Next step · Reading every day" } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '下一步 · 洗礼和圣餐', en: "Next step · Baptism and communion" } },
    { id: 'deeper/359-romans-10', reason: { zh: '读深一点 · 读罗马书 10 章：口里认耶稣为主，心里信神叫他复活', en: "Going deeper · Reading Romans 10: confess Jesus as Lord, believe God raised him from the dead" } },
  ],
  'deeper/21-guide-genesis': [
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '相关一课 · 亚伯拉罕和应许', en: "Related lesson · Abraham and the promise" } },
    { id: 'seeking/08-science-and-faith', reason: { zh: '想查证 · 科学和信仰', en: "Checking the evidence · Science and faith" } },
  ],
  'deeper/22-guide-exodus': [
    { id: 'curious/10-out-of-egypt', reason: { zh: '相关一课 · 出埃及', en: "Related lesson · Out of Egypt" } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '接着读 · 圣殿主线', en: "Next · The temple thread" } },
    { id: 'deeper/74-guide-leviticus', reason: { zh: '接着读 · 逐卷导读：利未记', en: "Next · Book guide: Leviticus" } },
  ],
  'deeper/23-guide-psalms': [
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '接着读 · 怎样读诗篇和智慧书', en: "Next · Reading the Psalms and wisdom books" } },
    { id: 'curious/21-david-and-the-psalms', reason: { zh: '相关一课 · 大卫和诗篇', en: "Related lesson · David and the Psalms" } },
  ],
  'deeper/24-guide-isaiah': [
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '接着读 · 怎样读先知书', en: "Next · Reading the prophets" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么', en: "Going deeper · What the cross accomplished" } },
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '相关一课 · 逐卷导读：耶利米书', en: "Related lesson · Book guide: Jeremiah" } },
    { id: 'curious/47-isaiah', reason: { zh: '入门 · 以赛亚：圣者的异象和受苦的仆人', en: "First look · Isaiah: a vision of the Holy One and the suffering servant" } },
  ],
  'deeper/25-guide-mark': [
    { id: 'new/21-mark-1-who-is-this', reason: { zh: '动手做 · 用四课读完马可福音', en: "Try it · Read Mark in four lessons" } },
    { id: 'seeking/10-four-gospels', reason: { zh: '相关一课 · 为什么有四本福音书', en: "Related lesson · Why four Gospels?" } },
    { id: 'deeper/69-guide-luke', reason: { zh: '相关一课 · 逐卷导读：路加福音', en: "Related lesson · Book guide: Luke" } },
    { id: 'deeper/71-guide-matthew', reason: { zh: '相关一课 · 逐卷导读：马太福音', en: "Related lesson · Book guide: Matthew" } },
  ],
  'deeper/26-guide-john': [
    { id: 'curious/18-people-jesus-met', reason: { zh: '相关一课 · 耶稣遇见的三个人', en: "Related lesson · Three people Jesus met" } },
    { id: 'curious/17-miracles-of-jesus', reason: { zh: '相关一课 · 耶稣的神迹', en: "Related lesson · The miracles of Jesus" } },
    { id: 'deeper/82-guide-1-john', reason: { zh: '接着读 · 逐卷导读：约翰一书', en: "Next · Book guide: 1 John" } },
    { id: 'new/111-john-part-1', reason: { zh: '动手做 · 约翰福音（一）：道成了肉身，你们来看（1–4 章）', en: "Try it · John (1): The Word became flesh; come and see (chapters 1–4)" } },
    { id: 'deeper/364-john-3', reason: { zh: '读深一点 · 读约翰福音 3 章：重生、神爱世人、他必兴旺', en: "Going deeper · Reading John 3: born anew, God so loved the world, he must increase" } },
  ],
  'deeper/27-guide-romans': [
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣', en: "Going deeper · Justification and sanctification" } },
    { id: 'deeper/09-reading-the-letters', reason: { zh: '接着读 · 怎样读书信', en: "Next · Reading the letters" } },
    { id: 'deeper/68-guide-galatians', reason: { zh: '相关一课 · 逐卷导读：加拉太书', en: "Related lesson · Book guide: Galatians" } },
    { id: 'deeper/336-romans-3', reason: { zh: '读深一点 · 读罗马书 3 章：世人都犯了罪，如今却白白地称义', en: "Going deeper · Reading Romans 3: all have sinned, and are justified freely" } },
  ],
  'deeper/28-guide-hebrews': [
    { id: 'new/15-assurance', reason: { zh: '相关一课 · 得救的确据', en: "Related lesson · Assurance of salvation" } },
    { id: 'curious/22-feasts-of-israel', reason: { zh: '相关一课 · 赎罪日和节期', en: "Related lesson · The Day of Atonement and the feasts" } },
    { id: 'deeper/74-guide-leviticus', reason: { zh: '背景 · 逐卷导读：利未记', en: "Background · Book guide: Leviticus" } },
    { id: 'deeper/186-melchizedek', reason: { zh: '相关一课 · 麦基洗德：从创世记到希伯来书的王和祭司', en: "Related lesson · Melchizedek: the king and priest from Genesis to Hebrews" } },
    { id: 'deeper/363-hebrews-1-2', reason: { zh: '读深一点 · 读希伯来书 1–2 章：神借着他儿子晓谕我们', en: "Going deeper · Reading Hebrews 1–2: God has spoken to us by his Son" } },
  ],
  'deeper/29-scripture-inspiration-and-canon': [
    { id: 'seeking/05-manuscripts', reason: { zh: '想查证 · 抄本和文本', en: "Checking the evidence · Manuscripts and the text" } },
    { id: 'seeking/20-the-bible-and-other-ancient-books', reason: { zh: '相关一课 · 圣经和别的古书', en: "Related lesson · The Bible and other ancient books" } },
    { id: 'deeper/343-2-timothy-3', reason: { zh: '相关一课 · 读提摩太后书 3 章：圣经都是神所默示的', en: "Related lesson · Reading 2 Timothy 3: all Scripture is God-breathed" } },
  ],
  'deeper/30-the-return-of-christ': [
    { id: 'deeper/10-reading-revelation', reason: { zh: '接着读 · 怎样读启示录', en: "Next · Reading Revelation" } },
    { id: 'new/14-forgiveness-resurrection-and-life-everlasting', reason: { zh: '相关一课 · 身体复活和永生', en: "Related lesson · The resurrection of the body and life everlasting" } },
    { id: 'deeper/90-guide-thessalonians', reason: { zh: '相关一课 · 逐卷导读：帖撒罗尼迦前后书', en: "Related lesson · Book guide: 1 and 2 Thessalonians" } },
  ],
  'deeper/31-baptism-and-the-supper-across-traditions': [
    { id: 'new/05-baptism-and-communion', reason: { zh: '先读 · 洗礼和圣餐的基本意思', en: "Read first · The basic meaning of baptism and communion" } },
    { id: 'deeper/15-the-reformation', reason: { zh: '读深一点 · 宗教改革', en: "Going deeper · The Reformation" } },
    { id: 'deeper/159-sacraments-across-traditions', reason: { zh: '接着读 · 圣礼有几件？各传统的理解', en: "Next · How many sacraments? Understandings across the traditions" } },
  ],
  'deeper/32-east-and-west': [
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '先读 · 早期教会和信经', en: "Read first · The early church and the creeds" } },
    { id: 'deeper/15-the-reformation', reason: { zh: '接着读 · 宗教改革', en: "Next · The Reformation" } },
  ],
  'deeper/33-the-modern-missionary-movement': [
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 分享你的信仰', en: "Try it · Sharing your faith" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 中文圣经的历史', en: "Related lesson · The history of the Chinese Bible" } },
    { id: 'deeper/112-christianity-in-china-before-1807', reason: { zh: '相关一课 · 福音最早来到中国：从唐朝景教到利玛窦（635–1807）', en: "Related lesson · The gospel's earliest arrivals in China" } },
    { id: 'deeper/183-hudson-taylor', reason: { zh: '读深一点 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Going deeper · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/189-george-muller', reason: { zh: '相关一课 · 慕勒：布里斯托的孤儿院和祷告', en: "Related lesson · George Müller: the orphan houses of Bristol and prayer" } },
    { id: 'deeper/191-moody', reason: { zh: '相关一课 · 慕迪：卖鞋的青年和城市布道', en: "Related lesson · D. L. Moody: the shoe salesman and city evangelism" } },
    { id: 'deeper/228-samuel-ajayi-crowther', reason: { zh: '接着读 · 克劳瑟：从被卖的奴隶少年到西非的主教', en: "Next · Samuel Ajayi Crowther: from enslaved boy to bishop in West Africa" } },
  ],
  'deeper/34-the-church-in-china-1807-1949': [
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '先读 · 中文圣经的历史', en: "Read first · The history of the Chinese Bible" } },
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '相关一课 · 祭祖和礼仪之争', en: "Related lesson · Ancestor rites and the Rites Controversy" } },
    { id: 'new/35-honouring-ancestors', reason: { zh: '相关一课 · 清明、春节和祭祖', en: "Related lesson · Qingming, New Year, and ancestral rites" } },
    { id: 'deeper/184-xi-shengmo', reason: { zh: '相关一课 · 席胜魔：山西的读书人、戒烟局和牧师', en: "Related lesson · Xi Shengmo: a Shanxi scholar, opium refuges, and a pastor" } },
    { id: 'deeper/255-robert-morrison', reason: { zh: '接着读 · 马礼逊：翻译圣经、编字典，等候第一位信徒', en: "Next · Robert Morrison: translating the Bible, compiling a dictionary, and waiting for the first believer" } },
  ],
  'deeper/35-marriage-divorce-remarriage': [
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕和和好', en: "Related lesson · Forgiveness and reconciliation" } },
    { id: 'deeper/36-sexual-ethics', reason: { zh: '接着读 · 性伦理', en: "Next · Sexual ethics" } },
  ],
  'deeper/36-sexual-ethics': [
    { id: 'deeper/35-marriage-divorce-remarriage', reason: { zh: '先读 · 婚姻、离婚和再婚', en: "Read first · Marriage, divorce, and remarriage" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 面对试探', en: "Related lesson · Facing temptation" } },
    { id: 'deeper/87-guide-song-of-songs', reason: { zh: '相关一课 · 逐卷导读：雅歌', en: "Related lesson · Book guide: the Song of Songs" } },
  ],
  'curious/24-paul': [
    { id: 'deeper/09-reading-the-letters', reason: { zh: '读深一点 · 怎样读保罗的书信', en: "Going deeper · How to read Paul's letters" } },
    { id: 'deeper/27-guide-romans', reason: { zh: '读深一点 · 保罗最系统的一封信：罗马书', en: "Going deeper · Romans, Paul's most systematic letter" } },
    { id: 'curious/55-barnabas', reason: { zh: '接着读 · 巴拿巴：劝慰子', en: "Next · Barnabas: the son of encouragement" } },
    { id: 'seeking/55-did-paul-invent-christianity', reason: { zh: '相关问题 · 基督教是保罗发明的吗？', en: "Related question · Did Paul invent Christianity?" } },
  ],
  'curious/25-where-to-go-from-here': [
    { id: 'new/01-reading-every-day', reason: { zh: '动手做 · 开始每天读一点圣经', en: "Try it · Start reading a little every day" } },
    { id: 'seeking/01-questions-are-welcome', reason: { zh: '接着想 · 还有疑问，可以认真想一想', en: "Thinking further · Still have questions? Think them through" } },
    { id: 'new/92-first-year-roadmap', reason: { zh: '接着想 · 信主第一年：一份简单的路线图', en: "Thinking further · Your first year of faith: a simple roadmap" } },
  ],
  'seeking/22-who-did-jesus-say-he-was': [
    { id: 'new/09-one-god-three-persons', reason: { zh: '接着想 · 耶稣是神，神只有一位', en: "Thinking further · Jesus is God, and God is one" } },
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会怎样用信经说明耶稣是谁', en: "Background · How the early creeds stated who Jesus is" } },
    { id: 'seeking/45-did-early-christians-worship-jesus', reason: { zh: '想查证 · 耶稣是神，是后来才有的说法吗？', en: "Checking the evidence · Was Jesus' divinity a later idea?" } },
    { id: 'seeking/51-isaiah-53', reason: { zh: '接着想 · 以赛亚书 53 章说的是谁？', en: "Thinking further · Who is Isaiah 53 about?" } },
    { id: 'curious/145-who-do-you-say-i-am', reason: { zh: '相关一课 · “你们说我是谁？”彼得的认信和背起十字架', en: "Related lesson · “Who do you say that I am?” Peter's confession and taking up the cross" } },
  ],
  'new/25-growing-in-character': [
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 各传统怎样理解成圣', en: "Going deeper · How the traditions understand sanctification" } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 跌倒以后怎样回来', en: "Related lesson · Coming back after a fall" } },
    { id: 'new/64-humility', reason: { zh: '接着读 · 谦卑：看自己合乎中道', en: "Next · Humility: thinking of yourself rightly" } },
    { id: 'deeper/197-the-seven-deadly-sins', reason: { zh: '读深一点 · 七罪宗：教会传统里的一份品格清单', en: "Going deeper · The seven deadly sins: a list of character from church tradition" } },
    { id: 'deeper/324-the-seven-virtues', reason: { zh: '读深一点 · 七德：四种枢德和信、望、爱', en: "Going deeper · The seven virtues: four cardinal virtues and faith, hope, and love" } },
  ],
  'deeper/37-reading-narrative-and-law': [
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '相关一课 · 怎样在旧约里读出基督', en: "Related lesson · Reading Christ in the Old Testament" } },
    { id: 'deeper/321-christians-and-the-law', reason: { zh: '读深一点 · 基督徒和旧约的律法：成全、不在律法以下，也要善用律法', en: "Going deeper · Christians and the Old Testament law: fulfilled, not under it, and using it rightly" } },
    { id: 'deeper/333-genesis-1', reason: { zh: '接着读 · 读创世记 1 章：起初，神创造天地', en: "Next · Reading Genesis 1: in the beginning, God created the heavens and the earth" } },
  ],
  'deeper/38-reading-the-gospels': [
    { id: 'deeper/25-guide-mark', reason: { zh: '动手做 · 用这些方法读马可福音', en: "Try it · Use these methods on Mark" } },
    { id: 'deeper/350-matthew-5-beatitudes', reason: { zh: '接着读 · 读马太福音 5:1-12：八福，谁是有福的人', en: "Next · Reading Matthew 5:1-12: the Beatitudes, who is blessed" } },
  ],
  'deeper/39-the-twentieth-century-church': [
    { id: 'deeper/40-spiritual-gifts-today', reason: { zh: '接着读 · 恩赐今天还有吗：各传统的看法', en: "Next · Are the gifts still given today?" } },
  ],
  'deeper/40-spiritual-gifts-today': [
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 用自己的恩赐服事', en: "Try it · Serve with your gifts" } },
  ],
  'deeper/41-women-in-ministry': [
    { id: 'deeper/42-church-government', reason: { zh: '接着读 · 教会的职分怎样设立', en: "Next · How church offices are arranged" } },
  ],
  'deeper/42-church-government': [
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 找教会时了解它怎样治理', en: "Try it · Ask how a church is governed when looking for one" } },
    { id: 'deeper/84-guide-pastoral-epistles', reason: { zh: '背景 · 逐卷导读：提摩太前后书和提多书', en: "Background · Book guide: 1 and 2 Timothy and Titus" } },
  ],
  'new/26-meditating-and-memorizing': [
    { id: 'new/01-reading-every-day', reason: { zh: '相关一课 · 每天读一点圣经', en: "Related lesson · Reading a little every day" } },
    { id: 'deeper/23-guide-psalms', reason: { zh: '读深一点 · 逐卷读诗篇', en: "Going deeper · A guide to the Psalms" } },
    { id: 'deeper/345-psalm-119', reason: { zh: '读深一点 · 读诗篇 119 篇：你的话是我脚前的灯', en: "Going deeper · Reading Psalm 119: your word is a lamp to my feet" } },
  ],
  'new/27-fasting': [
    { id: 'new/02-learning-to-pray', reason: { zh: '相关一课 · 怎样祷告', en: "Related lesson · How to pray" } },
  ],
  'new/28-why-gather-every-week': [
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day" } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '相关一课 · 洗礼和圣餐', en: "Related lesson · Baptism and communion" } },
    { id: 'new/79-online-and-in-person', reason: { zh: '接着读 · 网上聚会和面对面：线上崇拜可以代替去教会吗？', en: "Next · Online and in person: can online worship replace going to church?" } },
  ],
  'deeper/43-humanity-and-original-sin': [
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '接着读 · 神的主权和人的选择', en: "Next · God's sovereignty and human choice" } },
    { id: 'seeking/11-what-is-sin', reason: { zh: '入门 · 圣经说的“罪”是什么', en: "First look · What the Bible means by sin" } },
    { id: 'deeper/103-the-image-thread', reason: { zh: '读深一点 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Going deeper · The image thread" } },
    { id: 'seeking/54-body-and-soul', reason: { zh: '相关问题 · 人有灵魂吗？圣经怎样讲身体、魂和灵', en: "Related question · Do we have a soul? What the Bible says about body, soul, and spirit" } },
  ],
  'deeper/44-mary-across-traditions': [
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '背景 · 耶稣的降生和童女怀孕', en: "Background · The birth of Jesus and the virgin birth" } },
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会的信经和大公会议', en: "Background · Early creeds and councils" } },
  ],
  'deeper/45-sabbath-and-the-lords-day': [
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '背景 · 基督徒怎样读旧约律法', en: "Background · How Christians read Old Testament law" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
    { id: 'curious/148-lord-of-the-sabbath', reason: { zh: '相关一课 · 安息日的主：麦穗、枯干的手和直不起腰的女人', en: "Related lesson · Lord of the Sabbath: grain, a withered hand, and a woman bent double" } },
  ],
  'deeper/46-war-and-peace': [
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争', en: "Related question · War in the Old Testament" } },
  ],
  'deeper/47-walking-with-those-who-suffer': [
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'deeper/13-hard-moments-in-a-group', reason: { zh: '相关一课 · 小组里遇到难处时', en: "Related lesson · Hard moments in a group" } },
  ],
  'deeper/48-the-medieval-church': [
    { id: 'seeking/15-wrongs-done-by-the-church', reason: { zh: '相关问题 · 教会做过的错事', en: "Related question · Wrongs done by the church" } },
    { id: 'deeper/262-francis-of-assisi', reason: { zh: '接着读 · 亚西西的方济各：布商的儿子选择贫穷', en: "Next · Francis of Assisi: the cloth merchant's son who chose poverty" } },
  ],
  'deeper/49-pietism-and-the-awakenings': [
    { id: 'deeper/317-john-wesley', reason: { zh: '接着读 · 约翰·卫斯理：“心里异样地温暖”和马背上的传道人', en: "Next · John Wesley: a heart “strangely warmed” and a preacher on horseback" } },
  ],
  'seeking/23-does-the-bible-contradict-itself': [
    { id: 'seeking/10-four-gospels', reason: { zh: '相关问题 · 四本福音书说法不一样怎么办', en: "Related question · Why the four Gospels differ" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 各传统怎样看圣经的权威', en: "Going deeper · How the traditions see Scripture's authority" } },
    { id: 'seeking/72-flawed-heroes', reason: { zh: '相关问题 · 圣经里的“英雄”为什么都有那么多毛病？', en: "Related question · Why do the Bible's “heroes” have so many flaws?" } },
  ],
  'seeking/24-is-christianity-western': [
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '读深一点 · 圣经怎样来到中文世界', en: "Going deeper · How the Bible came to the Chinese world" } },
    { id: 'deeper/39-the-twentieth-century-church', reason: { zh: '背景 · 20 世纪基督徒分布的变化', en: "Background · How the Christian map changed in the twentieth century" } },
    { id: 'seeking/79-confucius-and-jesus', reason: { zh: '接着读 · 孔子和耶稣：儒家传统和福音有什么相通、有什么不同？', en: "Next · Confucius and Jesus: where do the Confucian tradition and the gospel meet, and where do they differ?" } },
  ],
  'deeper/50-guide-job': [
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难', en: "Related question · Why is there suffering?" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人', en: "Try it · Walking with those who suffer" } },
    { id: 'deeper/340-job-38-42', reason: { zh: '读深一点 · 读约伯记 38–42 章：耶和华从旋风中回答约伯', en: "Going deeper · Reading Job 38–42: Yahweh answers Job out of the whirlwind" } },
  ],
  'deeper/51-guide-acts': [
    { id: 'curious/14-the-church-begins', reason: { zh: '入门 · 教会的开始', en: "First look · The church begins" } },
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
    { id: 'deeper/69-guide-luke', reason: { zh: '背景 · 逐卷导读：路加福音', en: "Background · Book guide: Luke" } },
  ],
  'deeper/52-guide-ephesians': [
    { id: 'deeper/09-reading-the-letters', reason: { zh: '相关一课 · 怎样读新约书信', en: "Related lesson · How to read the New Testament letters" } },
    { id: 'deeper/70-guide-philippians', reason: { zh: '相关一课 · 逐卷导读：腓立比书', en: "Related lesson · Book guide: Philippians" } },
    { id: 'deeper/85-guide-colossians-philemon', reason: { zh: '相关一课 · 逐卷导读：歌罗西书和腓利门书', en: "Related lesson · Book guide: Colossians and Philemon" } },
    { id: 'new/122-ephesians-part-1', reason: { zh: '相关一课 · 以弗所书（一）：在基督里的福气，本乎恩也因着信（1–3 章）', en: "Related lesson · Ephesians (1): Blessings in Christ, saved by grace through faith (chapters 1–3)" } },
  ],
  'deeper/53-guide-james': [
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣', en: "Going deeper · Justification and sanctification" } },
    { id: 'deeper/68-guide-galatians', reason: { zh: '相关一课 · 逐卷导读：加拉太书', en: "Related lesson · Book guide: Galatians" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '读深一点 · 说话的伦理', en: "Going deeper · The ethics of speech" } },
  ],
  'deeper/54-the-attributes-of-god': [
    { id: 'new/09-one-god-three-persons', reason: { zh: '相关一课 · 三位一体', en: "Related lesson · The Trinity" } },
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '相关一课 · 神的主权和人的选择', en: "Related lesson · God's sovereignty and human choice" } },
    { id: 'deeper/315-the-holiness-of-god', reason: { zh: '接着读 · 神的圣洁：“圣哉！圣哉！圣哉！”和“你们要圣洁”', en: "Next · The holiness of God: “Holy, holy, holy” and “You shall be holy”" } },
  ],
  'new/29-small-groups': [
    { id: 'deeper/04-leading-a-study', reason: { zh: '读深一点 · 怎样带一次查经', en: "Going deeper · How to lead a Bible study" } },
    { id: 'new/28-why-gather-every-week', reason: { zh: '相关一课 · 为什么每周聚会', en: "Related lesson · Why gather every week" } },
    { id: 'new/43-friendship', reason: { zh: '相关一课 · 朋友：圣经怎样讲友谊', en: "Related lesson · Friends: what the Bible says about friendship" } },
    { id: 'new/88-generations-in-church', reason: { zh: '相关一课 · 教会是一个大家庭：老年人和年轻人一起', en: "Related lesson · The church as a family: old and young together" } },
  ],
  'new/30-worry-and-anxiety': [
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 怎样祷告', en: "Try it · How to pray" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
    { id: 'new/80-courage', reason: { zh: '接着读 · 害怕的时候：“当刚强壮胆”', en: "Next · When you are afraid: “Be strong and courageous”" } },
    { id: 'new/90-out-of-work', reason: { zh: '相关一课 · 失业或找工作的时候', en: "Related lesson · When you are out of work or looking for a job" } },
  ],
  'deeper/55-dead-sea-scrolls': [
    { id: 'seeking/05-manuscripts', reason: { zh: '背景 · 抄本是怎样保存下来的', en: "Background · How the manuscripts survived" } },
    { id: 'deeper/03-second-temple-world', reason: { zh: '相关一课 · 新约背后的第二圣殿世界', en: "Related lesson · The Second Temple world behind the New Testament" } },
    { id: 'deeper/105-the-land-of-the-bible', reason: { zh: '接着读 · 圣经的地理：山地、谷地、湖和沙漠', en: "Next · The geography of the Bible" } },
  ],
  'deeper/56-saints-icons-and-intercession': [
    { id: 'deeper/44-mary-across-traditions', reason: { zh: '相关一课 · 各传统怎样看马利亚', en: "Related lesson · How the traditions see Mary" } },
    { id: 'new/13-the-church-and-the-communion-of-saints', reason: { zh: '入门 · 我信圣徒相通', en: "First look · The communion of saints" } },
    { id: 'deeper/147-confession-across-traditions', reason: { zh: '接着读 · 认罪：各传统怎样做', en: "Next · Confession: how the traditions practise it" } },
  ],
  'deeper/57-giving-a-short-talk': [
    { id: 'deeper/04-leading-a-study', reason: { zh: '相关一课 · 怎样带一次查经', en: "Related lesson · How to lead a Bible study" } },
  ],
  'deeper/58-leading-prayer-together': [
    { id: 'new/02-learning-to-pray', reason: { zh: '入门 · 怎样祷告', en: "First look · How to pray" } },
    { id: 'deeper/342-leading-singing', reason: { zh: '接着读 · 带大家一起唱诗：怎样选歌，怎样带领', en: "Next · Leading people in song: choosing songs and leading them" } },
  ],
  'curious/26-the-promised-land': [
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争', en: "Related question · War in the Old Testament" } },
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '读深一点 · 怎样读旧约的叙事', en: "Going deeper · How to read Old Testament narrative" } },
    { id: 'deeper/86-guide-ruth-esther', reason: { zh: '读深一点 · 逐卷导读：路得记和以斯帖记', en: "Going deeper · Book guide: Ruth and Esther" } },
    { id: 'deeper/92-guide-joshua-judges', reason: { zh: '读深一点 · 逐卷导读：约书亚记和士师记', en: "Going deeper · Book guide: Joshua and Judges" } },
    { id: 'curious/69-rahab', reason: { zh: '接着读 · 喇合：窗户上的朱红线绳', en: "Next · Rahab: the scarlet cord in the window" } },
  ],
  'deeper/59-the-exodus-theme': [
    { id: 'curious/10-out-of-egypt', reason: { zh: '入门 · 出埃及的故事', en: "First look · The story of the exodus" } },
    { id: 'deeper/22-guide-exodus', reason: { zh: '相关一课 · 逐卷读出埃及记', en: "Related lesson · A guide to Exodus" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '接着读 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Next · The lamb thread" } },
  ],
  'deeper/60-reading-the-parables': [
    { id: 'curious/19-the-lost-son', reason: { zh: '动手做 · 读浪子的比喻', en: "Try it · Read the parable of the lost son" } },
  ],
  'deeper/61-the-prosperity-gospel': [
    { id: 'new/17-money-and-giving', reason: { zh: '入门 · 金钱和奉献', en: "First look · Money and giving" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'seeking/71-will-life-get-better', reason: { zh: '相关问题 · 信了耶稣，日子就会顺利吗？', en: "Related question · If I believe in Jesus, will life go smoothly?" } },
  ],
  'seeking/25-what-happens-after-death': [
    { id: 'new/14-forgiveness-resurrection-and-life-everlasting', reason: { zh: '读深一点 · 我信身体复活，我信永生', en: "Going deeper · The resurrection of the body and life everlasting" } },
    { id: 'seeking/16-hell-and-judgment', reason: { zh: '相关问题 · 地狱和审判', en: "Related question · Hell and judgment" } },
    { id: 'seeking/54-body-and-soul', reason: { zh: '接着想 · 人有灵魂吗？圣经怎样讲身体、魂和灵', en: "Thinking further · Do we have a soul? What the Bible says about body, soul, and spirit" } },
    { id: 'seeking/70-reincarnation-and-karma', reason: { zh: '接着读 · 轮回和因果报应：圣经怎样看？', en: "Next · Reincarnation and karma: what does the Bible say?" } },
  ],
  'deeper/62-the-three-great-traditions': [
    { id: 'deeper/32-east-and-west', reason: { zh: '背景 · 1054 年的东西分裂', en: "Background · The East-West schism of 1054" } },
    { id: 'deeper/15-the-reformation', reason: { zh: '背景 · 宗教改革：回到圣经，回到恩典', en: "Background · The Reformation: back to Scripture, back to grace" } },
  ],
  'deeper/63-creation-and-new-creation': [
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '入门 · 故事的结局：新天新地', en: "First look · How the story ends: a new heaven and earth" } },
    { id: 'deeper/21-guide-genesis', reason: { zh: '相关一课 · 逐卷读创世记', en: "Related lesson · A guide to Genesis" } },
    { id: 'deeper/201-the-dust-thread', reason: { zh: '相关一课 · 尘土的主线：从“你本是尘土”到“属天的形状”', en: "Related lesson · The dust thread: from “you are dust” to “the image of the heavenly”" } },
  ],
  'deeper/64-guide-daniel': [
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '相关一课 · 基督再来和几种末世观', en: "Related lesson · Christ's return and views of the end" } },
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '相关问题 · 耶稣自己说他是谁', en: "Related question · Who did Jesus say he was?" } },
    { id: 'curious/109-two-kings-of-babylon', reason: { zh: '相关一课 · 巴比伦的两个王：尼布甲尼撒举目望天，伯沙撒看见墙上的字', en: "Related lesson · Two kings of Babylon: Nebuchadnezzar looks up, Belshazzar sees the writing on the wall" } },
  ],
  'deeper/65-alcohol': [
    { id: 'new/19-making-decisions', reason: { zh: '相关一课 · 怎样做决定', en: "Related lesson · Making decisions" } },
  ],
  'seeking/26-why-so-many-denominations': [
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '读深一点 · 三大传统概览', en: "Going deeper · The three great traditions" } },
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 怎样找一间教会', en: "Try it · How to find a church" } },
    { id: 'seeking/28-is-faith-wishful-thinking', reason: { zh: '相关问题 · 信仰是不是一种心理安慰？', en: "Related question · Is faith just wishful thinking?" } },
  ],
  'deeper/66-early-christians-under-rome': [
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 历史和考古能说明什么', en: "Checking the evidence · What history and archaeology can show" } },
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会和信经', en: "Background · The early church and the creeds" } },
    { id: 'deeper/73-guide-1-peter', reason: { zh: '相关一课 · 逐卷导读：彼得前书', en: "Related lesson · Book guide: 1 Peter" } },
    { id: 'deeper/252-perpetua-and-felicity', reason: { zh: '接着读 · 佩蓓图阿和菲丽西塔斯：迦太基的两位女殉道者', en: "Next · Perpetua and Felicity: two women martyrs of Carthage" } },
  ],
  'new/31-marriage-family-and-singleness': [
    { id: 'deeper/35-marriage-divorce-remarriage', reason: { zh: '读深一点 · 婚姻、离婚和再婚', en: "Going deeper · Marriage, divorce, and remarriage" } },
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '相关问题 · 家人不理解怎么办', en: "Related question · When family does not understand" } },
    { id: 'new/36-reading-and-praying-at-home', reason: { zh: '动手做 · 在家里一起读经祷告', en: "Try it · Reading the Bible and praying together at home" } },
    { id: 'new/58-honouring-parents', reason: { zh: '接着读 · 孝敬父母：成年以后怎样尊敬和照顾父母', en: "Next · Honouring parents: respecting and caring for them as an adult" } },
    { id: 'curious/107-absalom', reason: { zh: '相关一课 · 押沙龙：大卫家里的伤痛', en: "Related lesson · Absalom: grief in David's household" } },
    { id: 'new/99-being-a-parent', reason: { zh: '相关一课 · 做父母的时候：爱、教导和交托', en: "Related lesson · When you are a parent: love, teaching, and entrusting" } },
  ],
  'curious/27-peter': [
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了怎么办', en: "Related lesson · When I fail after coming to faith" } },
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '读深一点 · 三大传统怎样看教会的权柄', en: "Going deeper · How the traditions see church authority" } },
    { id: 'deeper/73-guide-1-peter', reason: { zh: '读深一点 · 逐卷导读：彼得前书', en: "Going deeper · Book guide: 1 Peter" } },
    { id: 'curious/36-the-twelve', reason: { zh: '背景 · 十二使徒：耶稣选了什么样的人', en: "Background · The twelve apostles: the kind of people Jesus chose" } },
    { id: 'curious/95-peter-and-cornelius', reason: { zh: '接着读 · 彼得和哥尼流：神不偏待人', en: "Next · Peter and Cornelius: God shows no favouritism" } },
  ],
  'deeper/67-guide-1-corinthians': [
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '相关问题 · 耶稣真的复活了吗', en: "Related question · Did Jesus really rise?" } },
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
    { id: 'deeper/88-guide-2-corinthians', reason: { zh: '接着读 · 逐卷导读：哥林多后书', en: "Next · Book guide: 2 Corinthians" } },
  ],
  'new/32-the-church-year': [
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '背景 · 圣诞节在纪念什么', en: "Background · What Christmas celebrates" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day" } },
  ],
  'new/33-recognizing-false-teaching': [
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会怎样用信经分辨真道', en: "Background · How the early church used creeds to discern" } },
    { id: 'new/10-finding-a-church', reason: { zh: '相关一课 · 怎样找一间健康的教会', en: "Related lesson · How to find a healthy church" } },
    { id: 'new/38-conflict-in-church', reason: { zh: '接着读 · 教会里有矛盾的时候', en: "Next · When there is conflict in the church" } },
  ],
  'deeper/68-guide-galatians': [
    { id: 'deeper/27-guide-romans', reason: { zh: '相关一课 · 逐卷导读：罗马书', en: "Related lesson · Book guide: Romans" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣', en: "Going deeper · Justification and sanctification" } },
    { id: 'deeper/51-guide-acts', reason: { zh: '背景 · 逐卷导读：使徒行传', en: "Background · Book guide: Acts" } },
    { id: 'deeper/53-guide-james', reason: { zh: '相关一课 · 雅各书怎样讲信心和行为', en: "Related lesson · How James speaks of faith and works" } },
    { id: 'deeper/70-guide-philippians', reason: { zh: '相关一课 · 逐卷导读：腓立比书', en: "Related lesson · Book guide: Philippians" } },
    { id: 'deeper/366-galatians-2', reason: { zh: '读深一点 · 读加拉太书 2 章：当面抵挡彼得，与基督同钉十字架', en: "Going deeper · Reading Galatians 2: opposing Peter to his face, crucified with Christ" } },
  ],
  'deeper/69-guide-luke': [
    { id: 'deeper/51-guide-acts', reason: { zh: '接着读 · 逐卷导读：使徒行传', en: "Next · Book guide: Acts" } },
    { id: 'deeper/60-reading-the-parables', reason: { zh: '读深一点 · 怎样读耶稣的比喻', en: "Going deeper · How to read Jesus' parables" } },
    { id: 'deeper/38-reading-the-gospels', reason: { zh: '背景 · 怎样读四福音', en: "Background · How to read the four Gospels" } },
    { id: 'deeper/25-guide-mark', reason: { zh: '相关一课 · 逐卷导读：马可福音', en: "Related lesson · Book guide: Mark" } },
    { id: 'deeper/71-guide-matthew', reason: { zh: '相关一课 · 逐卷导读：马太福音', en: "Related lesson · Book guide: Matthew" } },
  ],
  'deeper/70-guide-philippians': [
    { id: 'deeper/51-guide-acts', reason: { zh: '背景 · 逐卷导读：使徒行传', en: "Background · Book guide: Acts" } },
    { id: 'deeper/09-reading-the-letters', reason: { zh: '背景 · 怎样读新约书信', en: "Background · How to read the New Testament letters" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '动手做 · 忧虑的时候', en: "Try it · When you are anxious" } },
    { id: 'deeper/52-guide-ephesians', reason: { zh: '相关一课 · 逐卷导读：以弗所书', en: "Related lesson · Book guide: Ephesians" } },
    { id: 'new/115-philippians-part-1', reason: { zh: '动手做 · 腓立比书（一）：活着就是基督，以基督的心为心（1–2 章）', en: "Try it · Philippians (1): To live is Christ; have the mind of Christ (chapters 1–2)" } },
  ],
  'deeper/71-guide-matthew': [
    { id: 'deeper/38-reading-the-gospels', reason: { zh: '背景 · 怎样读四福音', en: "Background · How to read the four Gospels" } },
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '读深一点 · 怎样读先知书', en: "Going deeper · How to read the prophets" } },
    { id: 'deeper/05-kingdom-of-god', reason: { zh: '读深一点 · 神的国', en: "Going deeper · The kingdom of God" } },
    { id: 'deeper/25-guide-mark', reason: { zh: '相关一课 · 逐卷导读：马可福音', en: "Related lesson · Book guide: Mark" } },
  ],
  'curious/28-jonah': [
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '读深一点 · 怎样读先知书', en: "Going deeper · How to read the prophets" } },
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son: a father and two sons" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve" } },
    { id: 'curious/78-nahum', reason: { zh: '接着读 · 那鸿：尼尼微的第二个故事', en: "Next · Nahum: the second story of Nineveh" } },
  ],
  'deeper/72-guide-jeremiah': [
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '背景 · 怎样读先知书', en: "Background · How to read the prophets" } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线：从挪亚到新约', en: "Going deeper · The covenant thread from Noah to the new covenant" } },
    { id: 'deeper/28-guide-hebrews', reason: { zh: '相关一课 · 逐卷导读：希伯来书', en: "Related lesson · Book guide: Hebrews" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '相关一课 · 陪伴受苦的人：探访、倾听和关怀', en: "Related lesson · Walking with those who suffer" } },
    { id: 'deeper/89-guide-ezekiel', reason: { zh: '接着读 · 逐卷导读：以西结书', en: "Next · Book guide: Ezekiel" } },
    { id: 'deeper/96-guide-lamentations', reason: { zh: '相关一课 · 逐卷导读：耶利米哀歌', en: "Related lesson · Book guide: Lamentations" } },
    { id: 'curious/46-jeremiah', reason: { zh: '入门 · 耶利米：流泪的先知和新约的应许', en: "First look · Jeremiah: the weeping prophet and the promise of a new covenant" } },
  ],
  'deeper/73-guide-1-peter': [
    { id: 'curious/27-peter', reason: { zh: '背景 · 彼得：跌倒又被挽回的门徒', en: "Background · Peter: the disciple who fell and was restored" } },
    { id: 'deeper/66-early-christians-under-rome', reason: { zh: '背景 · 罗马帝国里的早期基督徒', en: "Background · Early Christians in the Roman Empire" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '相关一课 · 陪伴受苦的人：探访、倾听和关怀', en: "Related lesson · Walking with those who suffer" } },
    { id: 'deeper/95-guide-2-peter-jude', reason: { zh: '接着读 · 逐卷导读：彼得后书和犹大书', en: "Next · Book guide: 2 Peter and Jude" } },
    { id: 'new/107-1-peter-part-1', reason: { zh: '动手做 · 彼得前书（一）：活泼的盼望，被拣选的子民（1:1–2:10）', en: "Try it · 1 Peter (1): A living hope, a chosen people (1:1–2:10)" } },
  ],
  'deeper/74-guide-leviticus': [
    { id: 'deeper/22-guide-exodus', reason: { zh: '背景 · 逐卷导读：出埃及记', en: "Background · Book guide: Exodus" } },
    { id: 'deeper/28-guide-hebrews', reason: { zh: '读深一点 · 逐卷导读：希伯来书', en: "Going deeper · Book guide: Hebrews" } },
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '背景 · 怎样读旧约的叙事和律法', en: "Background · How to read Old Testament narrative and law" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？', en: "Going deeper · What did the cross accomplish?" } },
    { id: 'deeper/78-guide-deuteronomy', reason: { zh: '相关一课 · 逐卷导读：申命记', en: "Related lesson · Book guide: Deuteronomy" } },
    { id: 'deeper/97-guide-numbers', reason: { zh: '接着读 · 逐卷导读：民数记', en: "Next · Book guide: Numbers" } },
  ],
  'new/34-loving-your-neighbour': [
    { id: 'deeper/66-early-christians-under-rome', reason: { zh: '读深一点 · 罗马帝国里的早期基督徒', en: "Going deeper · Early Christians in the Roman Empire" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer" } },
    { id: 'new/17-money-and-giving', reason: { zh: '相关一课 · 金钱和奉献', en: "Related lesson · Money and giving" } },
    { id: 'curious/65-the-good-samaritan', reason: { zh: '背景 · 好撒马利亚人的比喻：谁是我的邻舍？', en: "Background · The parable of the Good Samaritan: who is my neighbour?" } },
  ],
  'curious/29-joseph': [
    { id: 'curious/10-out-of-egypt', reason: { zh: '接着读 · 出埃及：神先拯救，再立约', en: "Next · Out of Egypt" } },
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'deeper/21-guide-genesis', reason: { zh: '读深一点 · 逐卷导读：创世记', en: "Going deeper · Book guide: Genesis" } },
    { id: 'curious/39-jacob', reason: { zh: '背景 · 雅各：抓住脚跟的人，后来叫以色列', en: "Background · Jacob: the heel-grabber who became Israel" } },
  ],
  'new/35-honouring-ancestors': [
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '相关问题 · 家人不理解怎么办？', en: "Related question · What if my family does not understand?" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · The church in China, 1807–1949" } },
    { id: 'new/32-the-church-year', reason: { zh: '相关一课 · 教会年历', en: "Related lesson · The church year" } },
    { id: 'seeking/44-those-who-never-heard', reason: { zh: '相关问题 · 从来没有听过福音的人会怎样？', en: "Related question · What about people who never heard the gospel?" } },
    { id: 'new/67-fortune-and-luck', reason: { zh: '接着读 · 算命、风水和运气：信徒怎样看', en: "Next · Fortune-telling, feng shui, and luck: how believers see them" } },
  ],
  'deeper/75-the-person-of-christ': [
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会和信经', en: "Background · The early church and the creeds" } },
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '入门 · 耶稣自己说他是谁？', en: "First look · Who did Jesus say he was?" } },
    { id: 'new/04-jesus-christ-his-only-son', reason: { zh: '入门 · 我信耶稣基督，上帝的独生子', en: "First look · I believe in Jesus Christ, his only Son" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '接着读 · 十字架成就了什么？', en: "Next · What did the cross accomplish?" } },
  ],
  'deeper/76-speech-truth-and-the-tongue': [
    { id: 'deeper/53-guide-james', reason: { zh: '相关一课 · 逐卷导读：雅各书', en: "Related lesson · Book guide: James" } },
    { id: 'deeper/13-hard-moments-in-a-group', reason: { zh: '动手做 · 小组里遇到难处时怎么办', en: "Try it · Handling hard moments in a small group" } },
    { id: 'deeper/142-honesty-in-work-and-business', reason: { zh: '接着读 · 工作和生意中的诚实：公道的天平', en: "Next · Honesty in work and business: just balances" } },
    { id: 'deeper/327-is-lying-ever-right', reason: { zh: '读深一点 · 说谎有时候是对的吗？收生婆、喇合和诚实的难题', en: "Going deeper · Is lying ever right? The midwives, Rahab, and a hard question about truthfulness" } },
  ],
  'deeper/77-guide-the-twelve': [
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '背景 · 怎样读先知书', en: "Background · How to read the prophets" } },
    { id: 'curious/28-jonah', reason: { zh: '入门 · 约拿：一个不愿意去的先知', en: "First look · Jonah" } },
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '相关一课 · 逐卷导读：耶利米书', en: "Related lesson · Book guide: Jeremiah" } },
  ],
  'deeper/78-guide-deuteronomy': [
    { id: 'deeper/74-guide-leviticus', reason: { zh: '背景 · 逐卷导读：利未记', en: "Background · Book guide: Leviticus" } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线：从挪亚到新约', en: "Going deeper · The covenant thread from Noah to the new covenant" } },
    { id: 'curious/26-the-promised-land', reason: { zh: '接着读 · 进入应许之地：约书亚、士师和路得', en: "Next · Into the promised land: Joshua, the judges, and Ruth" } },
  ],
  'deeper/79-guide-ezra-nehemiah': [
    { id: 'deeper/11-ancient-near-east', reason: { zh: '背景 · 旧约的世界：古代近东背景', en: "Background · The world of the Old Testament: the ancient Near East" } },
    { id: 'deeper/03-second-temple-world', reason: { zh: '接着读 · 新约背后的第二圣殿与罗马世界', en: "Next · The Second Temple and Roman world behind the New Testament" } },
    { id: 'curious/11-kings-prophets-exile', reason: { zh: '入门 · 君王、先知和被掳：以色列在等什么？', en: "First look · Kings, prophets, and exile: what was Israel waiting for?" } },
  ],
  'deeper/80-the-english-bible': [
    { id: 'deeper/15-the-reformation', reason: { zh: '背景 · 宗教改革：回到圣经，回到恩典', en: "Background · The Reformation: back to Scripture, back to grace" } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '相关一课 · 原文和工具书：不懂原文也能用的方法', en: "Related lesson · Original languages and study tools" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'deeper/229-pascal', reason: { zh: '接着读 · 帕斯卡：数学家、科学家和《思想录》', en: "Next · Blaise Pascal: mathematician, scientist, and the Pensées" } },
  ],
  'deeper/81-guide-samuel': [
    { id: 'curious/21-david-and-the-psalms', reason: { zh: '入门 · 大卫和诗篇', en: "First look · David and the Psalms" } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线：从挪亚到新约', en: "Going deeper · The covenant thread from Noah to the new covenant" } },
    { id: 'deeper/23-guide-psalms', reason: { zh: '相关一课 · 逐卷导读：诗篇', en: "Related lesson · Book guide: Psalms" } },
    { id: 'deeper/91-guide-kings', reason: { zh: '接着读 · 逐卷导读：列王纪', en: "Next · Book guide: Kings" } },
    { id: 'curious/41-samuel-and-saul', reason: { zh: '相关一课 · 撒母耳和扫罗：以色列要一个王', en: "Related lesson · Samuel and Saul: Israel asks for a king" } },
  ],
  'deeper/82-guide-1-john': [
    { id: 'deeper/26-guide-john', reason: { zh: '相关一课 · 逐卷导读：约翰福音', en: "Related lesson · Book guide: John" } },
    { id: 'new/15-assurance', reason: { zh: '入门 · 我怎么知道自己得救了？', en: "First look · How can I know that I am saved?" } },
    { id: 'seeking/05-manuscripts', reason: { zh: '背景 · 新旧约抄本是怎么保存下来的', en: "Background · How biblical manuscripts were preserved" } },
    { id: 'deeper/101-guide-2-3-john', reason: { zh: '接着读 · 逐卷导读：约翰二书和约翰三书', en: "Next · Book guide: 2 John and 3 John" } },
  ],
  'new/36-reading-and-praying-at-home': [
    { id: 'new/01-reading-every-day', reason: { zh: '背景 · 怎样开始每天读一点圣经', en: "Background · How to read a little every day" } },
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
    { id: 'deeper/78-guide-deuteronomy', reason: { zh: '读深一点 · 逐卷导读：申命记', en: "Going deeper · Book guide: Deuteronomy" } },
    { id: 'new/39-giving-thanks', reason: { zh: '接着读 · 感恩：不可忘记他的一切恩惠', en: "Next · Giving thanks: do not forget all his benefits" } },
    { id: 'deeper/125-teaching-children', reason: { zh: '读深一点 · 带孩子认识圣经：在家里和在教会', en: "Going deeper · Helping children know the Bible: at home and at church" } },
    { id: 'new/110-thanks-at-meals', reason: { zh: '动手做 · 吃饭以前的感谢：一天三次想起神的供应', en: "Try it · Giving thanks before meals: remembering God's provision three times a day" } },
  ],
  'deeper/83-the-holy-spirit-through-scripture': [
    { id: 'new/08-i-believe-in-the-holy-spirit', reason: { zh: '入门 · 我信圣灵', en: "First look · I believe in the Holy Spirit" } },
    { id: 'deeper/40-spiritual-gifts-today', reason: { zh: '读深一点 · 属灵恩赐今天还有吗？', en: "Going deeper · Are the spiritual gifts still given today?" } },
    { id: 'deeper/32-east-and-west', reason: { zh: '背景 · 东方和西方：1054 年的大分裂', en: "Background · East and West: the great schism of 1054" } },
  ],
  'deeper/84-guide-pastoral-epistles': [
    { id: 'deeper/42-church-government', reason: { zh: '读深一点 · 教会怎样治理', en: "Going deeper · How churches are governed" } },
    { id: 'deeper/41-women-in-ministry', reason: { zh: '相关一课 · 女性在教会中的服事', en: "Related lesson · Women in church ministry" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '相关一课 · 圣经的默示、权威和正典', en: "Related lesson · Inspiration, authority, and canon" } },
    { id: 'deeper/343-2-timothy-3', reason: { zh: '读深一点 · 读提摩太后书 3 章：圣经都是神所默示的', en: "Going deeper · Reading 2 Timothy 3: all Scripture is God-breathed" } },
  ],
  'deeper/85-guide-colossians-philemon': [
    { id: 'deeper/52-guide-ephesians', reason: { zh: '相关一课 · 逐卷导读：以弗所书', en: "Related lesson · Book guide: Ephesians" } },
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Truly God and truly human" } },
  ],
  'deeper/86-guide-ruth-esther': [
    { id: 'curious/26-the-promised-land', reason: { zh: '入门 · 进入应许之地：约书亚、士师和路得', en: "First look · Into the promised land: Joshua, the judges, and Ruth" } },
    { id: 'curious/22-feasts-of-israel', reason: { zh: '背景 · 圣经里的节期：以色列人一年怎样过', en: "Background · The feasts of the Bible: Israel's year" } },
    { id: 'deeper/79-guide-ezra-nehemiah', reason: { zh: '相关一课 · 逐卷导读：以斯拉记和尼希米记', en: "Related lesson · Book guide: Ezra and Nehemiah" } },
    { id: 'curious/38-ruth', reason: { zh: '相关一课 · 路得：外族寡妇和大卫的家谱', en: "Related lesson · Ruth: a foreign widow in David's family tree" } },
  ],
  'deeper/87-guide-song-of-songs': [
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
    { id: 'deeper/36-sexual-ethics', reason: { zh: '读深一点 · 性伦理', en: "Going deeper · Sexual ethics" } },
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '背景 · 怎样读诗篇和智慧书', en: "Background · How to read the Psalms and the wisdom books" } },
  ],
  'deeper/88-guide-2-corinthians': [
    { id: 'deeper/67-guide-1-corinthians', reason: { zh: '背景 · 逐卷导读：哥林多前书', en: "Background · Book guide: 1 Corinthians" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer" } },
    { id: 'new/17-money-and-giving', reason: { zh: '相关一课 · 金钱和奉献', en: "Related lesson · Money and giving" } },
  ],
  'deeper/89-guide-ezekiel': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 圣殿主线：神要与人同住', en: "Going deeper · The temple thread" } },
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '相关一课 · 逐卷导读：耶利米书', en: "Related lesson · Book guide: Jeremiah" } },
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '背景 · 怎样读先知书', en: "Background · How to read the prophets" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread" } },
    { id: 'curious/67-ezekiel', reason: { zh: '入门 · 以西结：被掳之地的异象和枯骨复活', en: "First look · Ezekiel: visions in exile and dry bones that live" } },
  ],
  'deeper/90-guide-thessalonians': [
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '读深一点 · 基督再来和“千禧年”：几种末世观', en: "Going deeper · The return of Christ and the millennium" } },
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '相关问题 · 人死了以后会怎样？', en: "Related question · What happens after death?" } },
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
  ],
  'deeper/91-guide-kings': [
    { id: 'deeper/81-guide-samuel', reason: { zh: '背景 · 逐卷导读：撒母耳记', en: "Background · Book guide: Samuel" } },
    { id: 'curious/11-kings-prophets-exile', reason: { zh: '入门 · 君王、先知和被掳：以色列在等什么？', en: "First look · Kings, prophets, and exile" } },
    { id: 'deeper/11-ancient-near-east', reason: { zh: '想查证 · 旧约的世界：古代近东背景', en: "Checking the evidence · The world of the Old Testament" } },
    { id: 'deeper/98-guide-chronicles', reason: { zh: '相关一课 · 逐卷导读：历代志', en: "Related lesson · Book guide: Chronicles" } },
  ],
  'deeper/92-guide-joshua-judges': [
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament" } },
    { id: 'curious/26-the-promised-land', reason: { zh: '入门 · 进入应许之地：约书亚、士师和路得', en: "First look · Into the promised land" } },
    { id: 'deeper/81-guide-samuel', reason: { zh: '接着读 · 逐卷导读：撒母耳记', en: "Next · Book guide: Samuel" } },
  ],
  'deeper/93-guide-ecclesiastes': [
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '背景 · 怎样读诗篇和智慧书', en: "Background · How to read the Psalms and the wisdom books" } },
    { id: 'deeper/50-guide-job', reason: { zh: '相关一课 · 逐卷导读：约伯记', en: "Related lesson · Book guide: Job" } },
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '相关问题 · 人死了以后会怎样？', en: "Related question · What happens after death?" } },
    { id: 'seeking/31-what-is-life-for', reason: { zh: '相关问题 · 人活着是为了什么？', en: "Related question · What is life for?" } },
  ],
  'deeper/94-guide-proverbs': [
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '背景 · 怎样读诗篇和智慧书', en: "Background · How to read the Psalms and the wisdom books" } },
    { id: 'deeper/93-guide-ecclesiastes', reason: { zh: '接着读 · 逐卷导读：传道书', en: "Next · Book guide: Ecclesiastes" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '相关一课 · 说话的伦理', en: "Related lesson · The ethics of speech" } },
    { id: 'new/93-reading-proverbs', reason: { zh: '动手做 · 每天一章箴言：日常生活的智慧', en: "Try it · A chapter of Proverbs a day: wisdom for everyday life" } },
  ],
  'deeper/95-guide-2-peter-jude': [
    { id: 'deeper/73-guide-1-peter', reason: { zh: '背景 · 逐卷导读：彼得前书', en: "Background · Book guide: 1 Peter" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典', en: "Going deeper · Inspiration, authority, and canon" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '动手做 · 怎样分辨异端和有害的团体', en: "Try it · How to recognise false teaching and harmful groups" } },
  ],
  'deeper/96-guide-lamentations': [
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '背景 · 逐卷导读：耶利米书', en: "Background · Book guide: Jeremiah" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
  ],
  'deeper/97-guide-numbers': [
    { id: 'deeper/74-guide-leviticus', reason: { zh: '背景 · 逐卷导读：利未记', en: "Background · Book guide: Leviticus" } },
    { id: 'deeper/78-guide-deuteronomy', reason: { zh: '接着读 · 逐卷导读：申命记', en: "Next · Book guide: Deuteronomy" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '读深一点 · 出埃及：贯穿全本圣经的救赎图画', en: "Going deeper · The exodus: a picture of redemption across the whole Bible" } },
  ],
  'deeper/98-guide-chronicles': [
    { id: 'deeper/91-guide-kings', reason: { zh: '背景 · 逐卷导读：列王纪', en: "Background · Book guide: Kings" } },
    { id: 'deeper/79-guide-ezra-nehemiah', reason: { zh: '接着读 · 逐卷导读：以斯拉记和尼希米记', en: "Next · Book guide: Ezra and Nehemiah" } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 圣殿主线：神要与人同住', en: "Going deeper · The temple thread" } },
    { id: 'curious/100-manasseh', reason: { zh: '相关一课 · 玛拿西：最坏的王也能悔改吗？', en: "Related lesson · Manasseh: can even the worst king repent?" } },
    { id: 'curious/108-joash', reason: { zh: '相关一课 · 约阿施：在圣殿里长大的王', en: "Related lesson · Joash: the king who grew up in the temple" } },
  ],
  'deeper/99-the-lamb-thread': [
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '背景 · 出埃及：贯穿全本圣经的救赎图画', en: "Background · The exodus: a picture of redemption" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？', en: "Going deeper · What did the cross accomplish?" } },
    { id: 'deeper/74-guide-leviticus', reason: { zh: '相关一课 · 逐卷导读：利未记', en: "Related lesson · Book guide: Leviticus" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '接着读 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Next · The shepherd thread" } },
    { id: 'deeper/202-the-blood-thread', reason: { zh: '相关一课 · 血的主线：从亚伯的血到“说的比亚伯的血更美”', en: "Related lesson · The blood thread: from Abel's blood to blood that “speaks better than that of Abel”" } },
  ],
  'deeper/100-the-shepherd-thread': [
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '接着读 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Next · The lamb thread" } },
    { id: 'deeper/89-guide-ezekiel', reason: { zh: '相关一课 · 逐卷导读：以西结书', en: "Related lesson · Book guide: Ezekiel" } },
    { id: 'deeper/23-guide-psalms', reason: { zh: '相关一课 · 逐卷导读：诗篇', en: "Related lesson · Book guide: Psalms" } },
    { id: 'deeper/103-the-image-thread', reason: { zh: '接着读 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Next · The image thread" } },
    { id: 'deeper/346-shepherds-in-the-bible', reason: { zh: '背景 · 圣经里的牧羊人：日晒夜寒、狮子和熊、按名叫羊', en: "Background · Shepherds in the Bible: heat and frost, lions and bears, calling sheep by name" } },
  ],
  'deeper/101-guide-2-3-john': [
    { id: 'deeper/82-guide-1-john', reason: { zh: '背景 · 逐卷导读：约翰一书', en: "Background · Book guide: 1 John" } },
    { id: 'deeper/102-guide-revelation', reason: { zh: '接着读 · 逐卷导读：启示录', en: "Next · Book guide: Revelation" } },
  ],
  'deeper/102-guide-revelation': [
    { id: 'deeper/10-reading-revelation', reason: { zh: '背景 · 怎样读启示录', en: "Background · How to read Revelation" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '读深一点 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Going deeper · The lamb thread" } },
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '相关一课 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Related lesson · Creation and new creation" } },
  ],
  'seeking/27-can-miracles-happen': [
    { id: 'seeking/03-does-god-exist', reason: { zh: '背景 · 有神吗？可以从哪里开始想这个问题', en: "Background · Does God exist? Where to start thinking about it" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '接着读 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Next · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'seeking/08-science-and-faith', reason: { zh: '相关一课 · 科学和信仰一定有冲突吗？', en: "Related lesson · Must science and faith be in conflict?" } },
  ],
  'deeper/103-the-image-thread': [
    { id: 'deeper/43-humanity-and-original-sin', reason: { zh: '背景 · 人是什么：神的形象、堕落和原罪', en: "Background · What is a human being?" } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Who is Jesus? Truly God and truly human" } },
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '相关一课 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Related lesson · Creation and new creation" } },
    { id: 'deeper/106-exile-and-homecoming', reason: { zh: '接着读 · 离家和回家：从伊甸园东边到新耶路撒冷', en: "Next · Exile and homecoming" } },
  ],
  'new/37-the-ten-commandments': [
    { id: 'new/02-learning-to-pray', reason: { zh: '相关一课 · 怎样祷告：从耶稣教的主祷文开始', en: "Related lesson · How to pray, starting with the Lord's Prayer" } },
    { id: 'new/16-forgiving-others', reason: { zh: '接着读 · 饶恕得罪我的人', en: "Next · Forgiving those who wrong me" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day" } },
    { id: 'deeper/321-christians-and-the-law', reason: { zh: '读深一点 · 基督徒和旧约的律法：成全、不在律法以下，也要善用律法', en: "Going deeper · Christians and the Old Testament law: fulfilled, not under it, and using it rightly" } },
  ],
  'curious/30-daniel': [
    { id: 'curious/11-kings-prophets-exile', reason: { zh: '背景 · 君王、先知和被掳：以色列在等什么？', en: "Background · Kings, prophets, and exile" } },
    { id: 'deeper/64-guide-daniel', reason: { zh: '读深一点 · 逐卷导读：但以理书', en: "Going deeper · Book guide: Daniel" } },
    { id: 'curious/109-two-kings-of-babylon', reason: { zh: '接着读 · 巴比伦的两个王：尼布甲尼撒举目望天，伯沙撒看见墙上的字', en: "Next · Two kings of Babylon: Nebuchadnezzar looks up, Belshazzar sees the writing on the wall" } },
  ],
  'seeking/28-is-faith-wishful-thinking': [
    { id: 'seeking/03-does-god-exist', reason: { zh: '想查证 · 有神吗？可以从哪里开始想这个问题', en: "Checking the evidence · Does God exist? Where to start thinking about it" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '想查证 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Checking the evidence · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'seeking/13-counting-the-cost', reason: { zh: '相关问题 · 跟随耶稣意味着什么？还没准备好怎么办？', en: "Related question · What does following Jesus involve?" } },
    { id: 'seeking/33-good-without-god', reason: { zh: '接着想 · 不信神也能做好人吗？', en: "Thinking further · Can people be good without God?" } },
  ],
  'curious/31-elijah': [
    { id: 'deeper/91-guide-kings', reason: { zh: '读深一点 · 逐卷导读：列王纪', en: "Going deeper · Book guide: Kings" } },
    { id: 'curious/37-john-the-baptist', reason: { zh: '接着读 · 施洗约翰：为耶稣预备道路的人', en: "Next · John the Baptist: the one who prepared the way for Jesus" } },
    { id: 'curious/133-the-widow-of-zarephath', reason: { zh: '接着读 · 撒勒法的寡妇：一把面和一点油', en: "Next · The widow of Zarephath: a handful of meal and a little oil" } },
  ],
  'deeper/104-augustine': [
    { id: 'deeper/66-early-christians-under-rome', reason: { zh: '背景 · 罗马帝国里的早期基督徒：逼迫、殉道和爱邻舍', en: "Background · Early Christians in the Roman Empire" } },
    { id: 'deeper/43-humanity-and-original-sin', reason: { zh: '读深一点 · 人是什么：神的形象、堕落和原罪', en: "Going deeper · What is a human being?" } },
    { id: 'deeper/123-the-desert-fathers', reason: { zh: '背景 · 旷野教父：安东尼、帕科米乌和修道生活的开始', en: "Background · The Desert Fathers" } },
    { id: 'deeper/127-patrick', reason: { zh: '接着读 · 帕特里克：被掳的奴隶，回去向掳他的人传福音', en: "Next · Patrick: the captive slave who returned to preach to his captors" } },
  ],
  'deeper/105-the-land-of-the-bible': [
    { id: 'deeper/11-ancient-near-east', reason: { zh: '背景 · 旧约的世界：古代近东背景', en: "Background · The world of the Old Testament" } },
    { id: 'curious/26-the-promised-land', reason: { zh: '相关一课 · 进入应许之地：约书亚、士师和路得', en: "Related lesson · Into the promised land" } },
    { id: 'curious/31-elijah', reason: { zh: '相关一课 · 以利亚：迦密山上的火和微小的声音', en: "Related lesson · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'deeper/109-the-cross-in-the-roman-world', reason: { zh: '接着读 · 十字架在罗马世界里意味着什么', en: "Next · What the cross meant in the Roman world" } },
  ],
  'deeper/106-exile-and-homecoming': [
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '背景 · 出埃及：贯穿全本圣经的救赎图画', en: "Background · The exodus: a picture of redemption" } },
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son: a father and two sons" } },
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '接着读 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Next · Creation and new creation" } },
    { id: 'deeper/111-the-wisdom-thread', reason: { zh: '接着读 · 智慧主线：从“敬畏耶和华”到“基督是神的智慧”', en: "Next · The wisdom thread" } },
  ],
  'deeper/107-welcoming-newcomers': [
    { id: 'curious/23-common-words', reason: { zh: '相关一课 · 十个常听到的词：福音、恩典、罪、信……', en: "Related lesson · Ten words you keep hearing" } },
    { id: 'new/29-small-groups', reason: { zh: '相关一课 · 小组和团契：在几个人中间成长', en: "Related lesson · Small groups and fellowship: growing among a few" } },
    { id: 'deeper/125-teaching-children', reason: { zh: '接着读 · 带孩子认识圣经：在家里和在教会', en: "Next · Helping children know the Bible: at home and at church" } },
  ],
  'deeper/108-union-with-christ': [
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '背景 · 十字架成就了什么？教会历史上的几种理解', en: "Background · What did the cross accomplish?" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '接着读 · 称义和成圣：神的宣告和一生的改变', en: "Next · Justification and sanctification" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '相关一课 · 洗礼和圣餐：各传统的理解', en: "Related lesson · Baptism and the Lord's Supper across the traditions" } },
    { id: 'deeper/311-romans-6', reason: { zh: '相关一课 · 读罗马书 6 章：向罪死，向神活', en: "Related lesson · Reading Romans 6: dead to sin, alive to God" } },
  ],
  'new/38-conflict-in-church': [
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'deeper/13-hard-moments-in-a-group', reason: { zh: '读深一点 · 小组里遇到难处时怎么办', en: "Going deeper · Handling hard moments in a small group" } },
    { id: 'new/68-praying-for-leaders', reason: { zh: '接着读 · 为教会的带领者祷告', en: "Next · Praying for church leaders" } },
  ],
  'new/39-giving-thanks': [
    { id: 'new/30-worry-and-anxiety', reason: { zh: '相关一课 · 忧虑的时候', en: "Related lesson · When you are anxious" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'new/125-praise', reason: { zh: '接着读 · 赞美：为神是谁而称颂他', en: "Next · Praise: honoring God for who he is" } },
  ],
  'curious/32-cain-noah-babel': [
    { id: 'deeper/11-ancient-near-east', reason: { zh: '读深一点 · 旧约的世界：古代近东背景', en: "Going deeper · The world of the Old Testament" } },
    { id: 'deeper/21-guide-genesis', reason: { zh: '读深一点 · 逐卷导读：创世记', en: "Going deeper · Book guide: Genesis" } },
    { id: 'curious/167-enoch', reason: { zh: '接着读 · 以诺：与神同行，神将他取去', en: "Next · Enoch: he walked with God, and God took him" } },
  ],
  'deeper/109-the-cross-in-the-roman-world': [
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish?" } },
    { id: 'deeper/03-second-temple-world', reason: { zh: '背景 · 新约背后的第二圣殿与罗马世界', en: "Background · The Second Temple and Roman world behind the New Testament" } },
    { id: 'curious/20-the-last-week', reason: { zh: '相关一课 · 耶稣的最后一周：从进城到空坟墓', en: "Related lesson · The last week of Jesus" } },
    { id: 'deeper/110-the-synagogue', reason: { zh: '接着读 · 会堂：耶稣和保罗讲道的地方', en: "Next · The synagogue: where Jesus and Paul taught" } },
  ],
  'seeking/29-was-the-resurrection-borrowed': [
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '背景 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Background · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'deeper/11-ancient-near-east', reason: { zh: '读深一点 · 旧约的世界：古代近东背景', en: "Going deeper · The world of the Old Testament" } },
  ],
  'deeper/110-the-synagogue': [
    { id: 'deeper/03-second-temple-world', reason: { zh: '背景 · 新约背后的第二圣殿与罗马世界', en: "Background · The Second Temple and Roman world behind the New Testament" } },
    { id: 'new/28-why-gather-every-week', reason: { zh: '相关一课 · 为什么每周聚会：主日崇拜里有什么', en: "Related lesson · Why gather every week: what happens in Sunday worship" } },
    { id: 'deeper/188-pharisees-and-sadducees', reason: { zh: '相关一课 · 法利赛人和撒都该人：福音书里的几群人', en: "Related lesson · Pharisees and Sadducees: groups we meet in the Gospels" } },
    { id: 'curious/142-cyprus-and-pisidian-antioch', reason: { zh: '相关一课 · 塞浦路斯和彼西底的安提阿：第一次出去传福音', en: "Related lesson · Cyprus and Pisidian Antioch: the first journey out" } },
    { id: 'deeper/412-god-fearers', reason: { zh: '接着读 · 敬畏神的外邦人：哥尼流、吕底亚和会堂里的“敬拜神的人”', en: "Next · God-fearing Gentiles: Cornelius, Lydia, and the “worshipers of God” in the synagogue" } },
  ],
  'deeper/111-the-wisdom-thread': [
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '背景 · 怎样读诗篇和智慧书', en: "Background · Reading the Psalms and wisdom books" } },
    { id: 'deeper/94-guide-proverbs', reason: { zh: '相关一课 · 逐卷导读：箴言', en: "Related lesson · Book guide: Proverbs" } },
    { id: 'new/19-making-decisions', reason: { zh: '动手做 · 怎样做决定：寻求神的带领', en: "Try it · Making decisions: seeking God's leading" } },
    { id: 'deeper/118-the-bread-thread', reason: { zh: '接着读 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Next · The bread thread" } },
    { id: 'curious/42-solomon', reason: { zh: '背景 · 所罗门：智慧的王和他偏离的心', en: "Background · Solomon: the wise king and his wandering heart" } },
  ],
  'deeper/112-christianity-in-china-before-1807': [
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '接着读 · 圣经怎样来到中文世界', en: "Next · How the Bible came into Chinese" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '接着读 · 中国教会的一段历史：1807–1949', en: "Next · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'new/35-honouring-ancestors', reason: { zh: '相关一课 · 清明、春节和祭祖：信徒怎样尊敬祖先', en: "Related lesson · Honouring ancestors" } },
  ],
  'new/40-praying-the-psalms': [
    { id: 'new/02-learning-to-pray', reason: { zh: '背景 · 怎样祷告：从耶稣教的主祷文开始', en: "Background · How to pray, starting with the Lord's Prayer" } },
    { id: 'deeper/23-guide-psalms', reason: { zh: '读深一点 · 逐卷导读：诗篇', en: "Going deeper · Book guide: Psalms" } },
    { id: 'new/52-praying-for-others', reason: { zh: '接着读 · 为别人祷告', en: "Next · Praying for others" } },
    { id: 'seeking/52-imprecatory-psalms', reason: { zh: '相关问题 · 诗篇里求神报应的祷告，怎么读？', en: "Related question · How should we read the psalms that call down judgment?" } },
    { id: 'new/86-pauls-prayers', reason: { zh: '相关一课 · 跟着保罗为人祷告：书信里的几段祷告', en: "Related lesson · Praying with Paul: the prayers in his letters" } },
  ],
  'deeper/113-greek-philosophy-and-the-gospel': [
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'deeper/114-coins-in-the-new-testament', reason: { zh: '接着读 · 新约里的钱：一钱银子、他连得和寡妇的两个小钱', en: "Next · Money in the New Testament" } },
  ],
  'curious/33-esther': [
    { id: 'deeper/86-guide-ruth-esther', reason: { zh: '读深一点 · 逐卷导读：路得记和以斯帖记', en: "Going deeper · Book guide: Ruth and Esther" } },
    { id: 'curious/29-joseph', reason: { zh: '相关一课 · 约瑟：被卖的弟弟和神的安排', en: "Related lesson · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'curious/48-the-return', reason: { zh: '接着读 · 回到耶路撒冷：重建圣殿、城墙和信仰', en: "Next · Returning to Jerusalem: rebuilding the temple, the walls, and faith" } },
  ],
  'curious/34-sermon-on-the-mount': [
    { id: 'curious/07-what-jesus-taught', reason: { zh: '背景 · 耶稣教导了什么：登山宝训与比喻', en: "Background · What Jesus taught" } },
    { id: 'deeper/71-guide-matthew', reason: { zh: '读深一点 · 逐卷导读：马太福音', en: "Going deeper · Book guide: Matthew" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '相关一课 · 十诫：神给蒙救之民的十句话', en: "Related lesson · The Ten Commandments" } },
    { id: 'deeper/350-matthew-5-beatitudes', reason: { zh: '读深一点 · 读马太福音 5:1-12：八福，谁是有福的人', en: "Going deeper · Reading Matthew 5:1-12: the Beatitudes, who is blessed" } },
  ],
  'deeper/114-coins-in-the-new-testament': [
    { id: 'new/17-money-and-giving', reason: { zh: '相关一课 · 金钱和奉献', en: "Related lesson · Money and giving" } },
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'deeper/60-reading-the-parables', reason: { zh: '读深一点 · 怎样读耶稣的比喻', en: "Going deeper · How to read Jesus' parables" } },
    { id: 'deeper/115-telling-time-in-the-bible', reason: { zh: '接着读 · 圣经里的时间：巳初、午正、四更天', en: "Next · Telling time in the Bible" } },
  ],
  'deeper/115-telling-time-in-the-bible': [
    { id: 'deeper/114-coins-in-the-new-testament', reason: { zh: '相关一课 · 新约里的钱：一钱银子、他连得和寡妇的两个小钱', en: "Related lesson · Money in the New Testament" } },
    { id: 'seeking/23-does-the-bible-contradict-itself', reason: { zh: '相关问题 · 圣经有没有自相矛盾？', en: "Related question · Does the Bible contradict itself?" } },
    { id: 'deeper/116-weights-and-measures', reason: { zh: '接着读 · 圣经里的长度和容量：肘、里和伊法', en: "Next · Measures in the Bible" } },
  ],
  'deeper/116-weights-and-measures': [
    { id: 'deeper/114-coins-in-the-new-testament', reason: { zh: '相关一课 · 新约里的钱：一钱银子、他连得和寡妇的两个小钱', en: "Related lesson · Money in the New Testament" } },
    { id: 'deeper/105-the-land-of-the-bible', reason: { zh: '相关一课 · 圣经的地理：山地、谷地、湖和沙漠', en: "Related lesson · The geography of the Bible" } },
    { id: 'deeper/124-the-farming-year', reason: { zh: '接着读 · 农夫的一年：圣经里的耕种和收割', en: "Next · The farmer's year: sowing and harvest in the Bible" } },
  ],
  'deeper/117-the-names-of-god': [
    { id: 'deeper/54-the-attributes-of-god', reason: { zh: '背景 · 神是怎样的神：神的属性和几场争论', en: "Background · What is God like?" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 怎样祷告：从耶稣教的主祷文开始', en: "Try it · How to pray, starting with the Lord's Prayer" } },
  ],
  'deeper/118-the-bread-thread': [
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '背景 · 出埃及：贯穿全本圣经的救赎图画', en: "Background · The exodus: a picture of redemption" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '相关一课 · 洗礼和圣餐：各传统的理解', en: "Related lesson · Baptism and the Lord's Supper across the traditions" } },
    { id: 'deeper/119-the-light-thread', reason: { zh: '接着读 · 光的主线：从“要有光”到“不再有黑夜”', en: "Next · The light thread" } },
    { id: 'deeper/193-food-in-the-bible', reason: { zh: '背景 · 圣经里的饮食：饼、鱼、油和酒', en: "Background · Food in the Bible: bread, fish, oil, and wine" } },
  ],
  'deeper/119-the-light-thread': [
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '相关一课 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Related lesson · Creation and new creation" } },
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '相关一课 · 登山宝训：一段一段读马太福音 5–7 章', en: "Related lesson · The Sermon on the Mount, section by section" } },
    { id: 'deeper/122-the-water-thread', reason: { zh: '接着读 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Next · The water thread" } },
    { id: 'deeper/319-lamps-in-the-bible', reason: { zh: '背景 · 圣经里的灯：橄榄油、灯台和夜里不灭的灯', en: "Background · Lamps in the Bible: olive oil, lampstands, and lamps that burn through the night" } },
    { id: 'deeper/353-isaiah-9', reason: { zh: '读深一点 · 读以赛亚书 9 章：在黑暗中行走的百姓看见了大光', en: "Going deeper · Reading Isaiah 9: the people who walked in darkness have seen a great light" } },
  ],
  'new/41-ascended-and-coming-again': [
    { id: 'new/04-jesus-christ-his-only-son', reason: { zh: '背景 · 我信耶稣基督，上帝的独生子', en: "Background · I believe in Jesus Christ, his only Son" } },
    { id: 'new/08-i-believe-in-the-holy-spirit', reason: { zh: '接着读 · 我信圣灵', en: "Next · I believe in the Holy Spirit" } },
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '读深一点 · 基督再来和“千禧年”：几种末世观', en: "Going deeper · The return of Christ and the millennium" } },
  ],
  'curious/35-stephen-and-philip': [
    { id: 'curious/14-the-church-begins', reason: { zh: '背景 · 从耶路撒冷到地极：教会是怎样开始的', en: "Background · From Jerusalem to the ends of the earth" } },
    { id: 'curious/24-paul', reason: { zh: '接着读 · 保罗：从逼迫教会的人到使徒', en: "Next · Paul: from persecutor of the church to apostle" } },
    { id: 'deeper/51-guide-acts', reason: { zh: '读深一点 · 逐卷导读：使徒行传', en: "Going deeper · Book guide: Acts" } },
  ],
  'seeking/30-what-is-repentance': [
    { id: 'seeking/12-grace', reason: { zh: '背景 · 恩典：为什么得救不能靠自己挣？', en: "Background · Grace: why salvation can't be earned" } },
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son" } },
    { id: 'seeking/57-too-bad-to-be-forgiven', reason: { zh: '接着想 · 我做过很坏的事，神还会接纳我吗？', en: "Thinking further · I have done terrible things. Will God still accept me?" } },
  ],
  'deeper/120-the-apostolic-fathers': [
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会和信经：教会怎样说清楚“耶稣是谁”', en: "Background · The early church and the creeds" } },
    { id: 'new/28-why-gather-every-week', reason: { zh: '相关一课 · 为什么每周聚会：主日崇拜里有什么', en: "Related lesson · Why gather every week" } },
    { id: 'deeper/167-irenaeus', reason: { zh: '接着读 · 里昂的爱任纽：《驳异端》、四福音和“同归于一”', en: "Next · Irenaeus of Lyon: Against Heresies, the four Gospels, and “summing up all things”" } },
  ],
  'curious/36-the-twelve': [
    { id: 'curious/18-people-jesus-met', reason: { zh: '相关一课 · 耶稣遇见的三个人', en: "Related lesson · Three people Jesus met" } },
    { id: 'curious/40-women-who-followed-jesus', reason: { zh: '相关一课 · 跟随耶稣的妇女：从加利利到空坟墓', en: "Related lesson · The women who followed Jesus: from Galilee to the empty tomb" } },
    { id: 'curious/50-the-transfiguration', reason: { zh: '接着读 · 登山变像：三个门徒看见的荣耀', en: "Next · The transfiguration: the glory three disciples saw" } },
    { id: 'curious/27-peter', reason: { zh: '接着读 · 彼得：跌倒又被挽回的门徒', en: "Next · Peter: the disciple who fell and was restored" } },
    { id: 'curious/145-who-do-you-say-i-am', reason: { zh: '相关一课 · “你们说我是谁？”彼得的认信和背起十字架', en: "Related lesson · “Who do you say that I am?” Peter's confession and taking up the cross" } },
  ],
  'new/42-rest-and-sabbath': [
    { id: 'new/18-work-and-study', reason: { zh: '相关一课 · 工作和学业也是事奉', en: "Related lesson · Work and study are service too" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '背景 · 十诫：神给蒙救之民的十句话', en: "Background · The Ten Commandments: ten words for a rescued people" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day" } },
    { id: 'new/121-caring-for-the-body', reason: { zh: '接着读 · 身体是圣灵的殿：照顾身体，也不被外貌捆绑', en: "Next · The body is a temple of the Holy Spirit: caring for the body without being ruled by appearance" } },
  ],
  'curious/37-john-the-baptist': [
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '相关问题 · “悔改”是什么意思？', en: "Related question · What does “repent” mean?" } },
    { id: 'curious/49-temptation-in-the-wilderness', reason: { zh: '接着读 · 旷野四十天：耶稣受试探', en: "Next · Forty days in the wilderness: the temptation of Jesus" } },
    { id: 'curious/99-zechariah-and-elizabeth', reason: { zh: '背景 · 撒迦利亚和伊利莎白：年老的祭司夫妇', en: "Background · Zechariah and Elizabeth: an elderly priest and his wife" } },
  ],
  'curious/38-ruth': [
    { id: 'deeper/86-guide-ruth-esther', reason: { zh: '读深一点 · 逐卷导读：路得记和以斯帖记', en: "Going deeper · Book guide: Ruth and Esther" } },
    { id: 'deeper/124-the-farming-year', reason: { zh: '背景 · 农夫的一年：圣经里的耕种和收割', en: "Background · The farmer's year: sowing and harvest in the Bible" } },
    { id: 'curious/129-hannah', reason: { zh: '接着读 · 哈拿：在耶和华面前倾心吐意', en: "Next · Hannah: pouring out her soul before Yahweh" } },
  ],
  'seeking/31-what-is-life-for': [
    { id: 'deeper/103-the-image-thread', reason: { zh: '读深一点 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Going deeper · The image thread" } },
    { id: 'deeper/93-guide-ecclesiastes', reason: { zh: '读深一点 · 逐卷导读：传道书', en: "Going deeper · Book guide: Ecclesiastes" } },
  ],
  'deeper/121-providence': [
    { id: 'curious/29-joseph', reason: { zh: '背景 · 约瑟：被卖的弟弟和神的安排', en: "Background · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'deeper/128-angels-and-spiritual-powers', reason: { zh: '相关一课 · 天使、魔鬼和属灵的争战：圣经说了什么', en: "Related lesson · Angels, the devil, and spiritual warfare: what the Bible says" } },
    { id: 'deeper/440-common-grace', reason: { zh: '接着读 · 神善待万民：阳光、雨水和所有人身上的恩赐', en: "Next · God is good to all: sun, rain, and gifts given to every person" } },
  ],
  'new/43-friendship': [
    { id: 'new/29-small-groups', reason: { zh: '相关一课 · 小组和团契：在几个人中间成长', en: "Related lesson · Small groups and fellowship: growing among a few" } },
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '相关问题 · 家人不理解怎么办？', en: "Related question · What if my family does not understand?" } },
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
    { id: 'curious/72-david-and-jonathan', reason: { zh: '相关一课 · 大卫和约拿单：立约的友谊', en: "Related lesson · David and Jonathan: a covenant friendship" } },
    { id: 'new/100-encouraging-one-another', reason: { zh: '接着读 · 彼此劝勉：怎样坚固别人', en: "Next · Encouraging one another: how to strengthen others" } },
  ],
  'deeper/122-the-water-thread': [
    { id: 'curious/22-feasts-of-israel', reason: { zh: '背景 · 圣经里的节期：以色列人一年怎样过', en: "Background · The feasts of the Bible: Israel's year" } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '相关一课 · 洗礼、圣餐与教会生活', en: "Related lesson · Baptism, Communion, and life in the church" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '相关一课 · 圣灵：从创造到五旬节', en: "Related lesson · The Holy Spirit: from creation to Pentecost" } },
    { id: 'deeper/126-the-mountain-thread', reason: { zh: '接着读 · 山的主线：从摩利亚山到“一座高大的山”', en: "Next · The mountain thread" } },
  ],
  'deeper/123-the-desert-fathers': [
    { id: 'deeper/48-the-medieval-church', reason: { zh: '相关一课 · 中世纪的教会：修道院、托钵修会和经院神学', en: "Related lesson · The medieval church: monasteries, friars, and scholastic theology" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '动手做 · 停下来：安息、休息和睡觉', en: "Try it · Stopping: Sabbath, rest, and sleep" } },
    { id: 'deeper/161-the-cappadocians', reason: { zh: '接着读 · 卡帕多西亚教父：巴西尔、两位贵格利和玛克丽娜', en: "Next · The Cappadocian Fathers: Basil, the two Gregorys, and Macrina" } },
  ],
  'curious/39-jacob': [
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '背景 · 亚伯拉罕：一个家族和一个应许', en: "Background · Abraham: one family and one promise" } },
    { id: 'curious/155-leah-and-rachel', reason: { zh: '接着读 · 利亚和拉结：一个家里的两姐妹', en: "Next · Leah and Rachel: two sisters in one household" } },
  ],
  'seeking/32-why-does-god-seem-hidden': [
    { id: 'seeking/31-what-is-life-for', reason: { zh: '接着想 · 人活着是为了什么？', en: "Thinking further · What is life for?" } },
    { id: 'seeking/27-can-miracles-happen', reason: { zh: '相关问题 · 现代人还能相信神迹吗？', en: "Related question · Can a modern person believe in miracles?" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'seeking/63-does-god-care-about-small-things', reason: { zh: '接着读 · 神这么大，会在乎我生活里的小事吗？', en: "Next · God is so great. Does he care about the small things in my life?" } },
  ],
  'deeper/124-the-farming-year': [
    { id: 'curious/22-feasts-of-israel', reason: { zh: '相关一课 · 圣经里的节期：以色列人一年怎样过', en: "Related lesson · The feasts of the Bible: Israel's year" } },
    { id: 'deeper/60-reading-the-parables', reason: { zh: '相关一课 · 怎样读耶稣的比喻', en: "Related lesson · How to read Jesus' parables" } },
    { id: 'curious/38-ruth', reason: { zh: '相关一课 · 路得：外族寡妇和大卫的家谱', en: "Related lesson · Ruth: a foreign widow in David's family tree" } },
    { id: 'deeper/200-the-harvest-thread', reason: { zh: '读深一点 · 收割的主线：从“稼穑不停息”到“地上的庄稼已经熟透”', en: "Going deeper · The harvest thread: from “seed time and harvest” to “the harvest of the earth is ripe”" } },
    { id: 'deeper/346-shepherds-in-the-bible', reason: { zh: '接着读 · 圣经里的牧羊人：日晒夜寒、狮子和熊、按名叫羊', en: "Next · Shepherds in the Bible: heat and frost, lions and bears, calling sheep by name" } },
  ],
  'curious/40-women-who-followed-jesus': [
    { id: 'curious/13-the-empty-tomb', reason: { zh: '接着读 · 第三天的早晨：耶稣复活了', en: "Next · The morning of the third day: Jesus is risen" } },
    { id: 'curious/36-the-twelve', reason: { zh: '相关一课 · 十二使徒：耶稣选了什么样的人', en: "Related lesson · The twelve apostles: the kind of people Jesus chose" } },
  ],
  'deeper/125-teaching-children': [
    { id: 'new/36-reading-and-praying-at-home', reason: { zh: '动手做 · 在家里一起读经祷告', en: "Try it · Reading the Bible and praying together at home" } },
    { id: 'deeper/107-welcoming-newcomers', reason: { zh: '相关一课 · 接待新朋友：让第一次来的人觉得被欢迎', en: "Related lesson · Welcoming newcomers: helping first-time visitors feel at home" } },
    { id: 'deeper/294-keeping-the-vulnerable-safe', reason: { zh: '接着读 · 保护孩子和弱势的人：让教会成为安全的地方', en: "Next · Keeping children and vulnerable people safe: making church a safe place" } },
    { id: 'deeper/313-children-in-bible-times', reason: { zh: '背景 · 圣经时代的孩子：断奶、提问和长大', en: "Background · Children in Bible times: weaning, questions, and growing up" } },
  ],
  'curious/41-samuel-and-saul': [
    { id: 'deeper/81-guide-samuel', reason: { zh: '读深一点 · 逐卷导读：撒母耳记', en: "Going deeper · Book guide: Samuel" } },
    { id: 'curious/105-eli', reason: { zh: '背景 · 以利：教导撒母耳听神声音的老祭司', en: "Background · Eli: the old priest who taught Samuel to listen" } },
    { id: 'curious/137-jonathan-at-michmash', reason: { zh: '接着读 · 约拿单在密抹：耶和华使人得胜，不在乎人多人少', en: "Next · Jonathan at Michmash: Yahweh can save by many or by few" } },
  ],
  'curious/42-solomon': [
    { id: 'deeper/111-the-wisdom-thread', reason: { zh: '读深一点 · 智慧主线：从“敬畏耶和华”到“基督是神的智慧”', en: "Going deeper · The wisdom thread" } },
    { id: 'deeper/91-guide-kings', reason: { zh: '读深一点 · 逐卷导读：列王纪', en: "Going deeper · Book guide: Kings" } },
    { id: 'curious/134-the-kingdom-divided', reason: { zh: '接着读 · 国分为二：罗波安的严厉回答和耶罗波安的金牛犊', en: "Next · The kingdom divided: Rehoboam's harsh answer and Jeroboam's golden calves" } },
    { id: 'deeper/355-1-kings-8', reason: { zh: '读深一点 · 读列王纪上 8 章：所罗门献殿的祷告', en: "Going deeper · Reading 1 Kings 8: Solomon's prayer at the dedication of the temple" } },
  ],
  'new/44-listening-to-a-sermon': [
    { id: 'new/28-why-gather-every-week', reason: { zh: '背景 · 为什么每周聚会：主日崇拜里有什么', en: "Background · Why gather every week: what happens in Sunday worship" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
    { id: 'new/46-singing-together', reason: { zh: '接着读 · 为什么唱诗：一起歌唱的信仰', en: "Next · Why we sing: a faith that sings together" } },
  ],
  'deeper/126-the-mountain-thread': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 圣殿主线：神要与人同住', en: "Related lesson · The temple thread: God wants to live among his people" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '相关一课 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Related lesson · The lamb thread" } },
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '相关一课 · 登山宝训：一段一段读马太福音 5–7 章', en: "Related lesson · The Sermon on the Mount: reading Matthew 5–7 section by section" } },
    { id: 'deeper/129-the-bride-thread', reason: { zh: '接着读 · 新郎和新妇的主线：从伊甸的婚姻到羔羊的婚筵', en: "Next · The bridegroom and bride thread" } },
  ],
  'seeking/33-good-without-god': [
    { id: 'seeking/12-grace', reason: { zh: '接着想 · 恩典：为什么得救不能靠自己挣？', en: "Thinking further · Grace: why salvation can't be earned" } },
    { id: 'seeking/03-does-god-exist', reason: { zh: '背景 · 有神吗？可以从哪里开始想这个问题', en: "Background · Does God exist? Where to start thinking about it" } },
    { id: 'seeking/11-what-is-sin', reason: { zh: '相关问题 · 圣经说的“罪”是什么意思？', en: "Related question · What does the Bible mean by “sin”?" } },
    { id: 'seeking/52-imprecatory-psalms', reason: { zh: '接着想 · 诗篇里求神报应的祷告，怎么读？', en: "Thinking further · How should we read the psalms that call down judgment?" } },
  ],
  'deeper/127-patrick': [
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '相关一课 · 近代宣教运动：福音怎样传到世界各地', en: "Related lesson · The modern missionary movement: how the gospel reached the world" } },
    { id: 'curious/29-joseph', reason: { zh: '相关一课 · 约瑟：被卖的弟弟和神的安排', en: "Related lesson · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'deeper/246-benedict', reason: { zh: '接着读 · 本笃和他的会规：祷告、工作、读书和接待', en: "Next · Benedict and his Rule: prayer, work, reading, and hospitality" } },
  ],
  'new/45-contentment': [
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'new/17-money-and-giving', reason: { zh: '背景 · 金钱和奉献', en: "Background · Money and giving" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '相关一课 · 十诫：神给蒙救之民的十句话', en: "Related lesson · The Ten Commandments: ten words for a rescued people" } },
    { id: 'new/127-when-things-go-well', reason: { zh: '接着读 · 日子顺利的时候：吃得饱足，不要忘记神', en: "Next · When life goes well: full, and still remembering God" } },
  ],
  'curious/43-gideon-and-samson': [
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
    { id: 'deeper/92-guide-joshua-judges', reason: { zh: '读深一点 · 逐卷导读：约书亚记和士师记', en: "Going deeper · Book guide: Joshua and Judges" } },
    { id: 'curious/156-jephthah', reason: { zh: '接着读 · 耶弗他：被赶出家门的勇士和一个轻率的誓言', en: "Next · Jephthah: the warrior driven from home and a rash vow" } },
  ],
  'deeper/128-angels-and-spiritual-powers': [
    { id: 'new/07-doubt-and-temptation', reason: { zh: '入门 · 有疑惑、受试探的时候', en: "First look · When doubts and temptations come" } },
    { id: 'deeper/52-guide-ephesians', reason: { zh: '相关一课 · 逐卷导读：以弗所书', en: "Related lesson · Book guide: Ephesians" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'deeper/144-the-church', reason: { zh: '接着读 · 教会是什么？“独一、神圣、大公、使徒的教会”', en: "Next · What is the church? “One, holy, catholic, and apostolic”" } },
  ],
  'curious/44-moses': [
    { id: 'curious/10-out-of-egypt', reason: { zh: '背景 · 出埃及：神先拯救，再立约', en: "Background · Out of Egypt: God rescues first, then makes a covenant" } },
    { id: 'deeper/22-guide-exodus', reason: { zh: '读深一点 · 逐卷导读：出埃及记', en: "Going deeper · Book guide: Exodus" } },
    { id: 'deeper/117-the-names-of-god', reason: { zh: '相关一课 · 神的名字：神、耶和华、全能者和阿爸父', en: "Related lesson · The names of God: Elohim, Yahweh, the Almighty, and Abba" } },
    { id: 'curious/163-the-plagues-and-passover', reason: { zh: '接着读 · 十样灾和逾越节：“容我的百姓去”', en: "Next · The ten plagues and the Passover: “Let my people go”" } },
  ],
  'seeking/34-same-god-in-both-testaments': [
    { id: 'seeking/16-hell-and-judgment', reason: { zh: '接着想 · 地狱和审判：慈爱的神怎么会定人的罪？', en: "Thinking further · Hell and judgment: how could a loving God condemn anyone?" } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: "Going deeper · How to read the Old Testament through Christ" } },
    { id: 'curious/28-jonah', reason: { zh: '相关一课 · 约拿：一个不愿意去的先知', en: "Related lesson · Jonah: the prophet who did not want to go" } },
    { id: 'seeking/36-the-bible-and-slavery', reason: { zh: '接着想 · 圣经支持奴隶制吗？', en: "Thinking further · Does the Bible support slavery?" } },
  ],
  'new/46-singing-together': [
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/28-why-gather-every-week', reason: { zh: '背景 · 为什么每周聚会：主日崇拜里有什么', en: "Background · Why gather every week: what happens in Sunday worship" } },
    { id: 'deeper/49-pietism-and-the-awakenings', reason: { zh: '读深一点 · 敬虔运动和大觉醒：重生、小组和复兴', en: "Going deeper · Pietism and the Great Awakening: new birth, small groups, and revival" } },
    { id: 'deeper/195-music-in-the-bible', reason: { zh: '背景 · 圣经里的音乐：琴、鼓、号和歌唱', en: "Background · Music in the Bible: harps, tambourines, trumpets, and song" } },
    { id: 'deeper/312-the-song-thread', reason: { zh: '读深一点 · 歌的主线：从“我要向耶和华歌唱”到“唱新歌”', en: "Going deeper · The song thread: from “I will sing to Yahweh” to “a new song”" } },
    { id: 'deeper/342-leading-singing', reason: { zh: '读深一点 · 带大家一起唱诗：怎样选歌，怎样带领', en: "Going deeper · Leading people in song: choosing songs and leading them" } },
  ],
  'seeking/35-other-gospels': [
    { id: 'seeking/10-four-gospels', reason: { zh: '背景 · 为什么有四本福音书？它们说法不一样怎么办？', en: "Background · Why four Gospels, and what about the differences?" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典：各传统怎样看', en: "Going deeper · Inspiration, authority, and canon: how the traditions see Scripture" } },
    { id: 'deeper/120-the-apostolic-fathers', reason: { zh: '相关一课 · 使徒之后的第一代：革利免、伊格纳修、坡旅甲和游斯丁', en: "Related lesson · The generation after the apostles" } },
    { id: 'seeking/40-did-constantine-choose-the-bible', reason: { zh: '接着想 · 新约的书卷是君士坦丁定的吗？', en: "Thinking further · Did Constantine decide which books are in the New Testament?" } },
  ],
  'deeper/129-the-bride-thread': [
    { id: 'deeper/87-guide-song-of-songs', reason: { zh: '相关一课 · 逐卷导读：雅歌', en: "Related lesson · Book guide: the Song of Songs" } },
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
    { id: 'deeper/118-the-bread-thread', reason: { zh: '相关一课 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Related lesson · The bread thread" } },
    { id: 'deeper/130-the-anointed-thread', reason: { zh: '接着读 · 受膏者的主线：祭司、君王、先知和“基督”', en: "Next · The anointed thread" } },
  ],
  'deeper/130-the-anointed-thread': [
    { id: 'curious/23-common-words', reason: { zh: '入门 · 十个常听到的词：福音、恩典、罪、信……', en: "First look · Ten words you keep hearing: gospel, grace, sin, faith..." } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Who is Jesus? Truly God and truly human" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '相关一课 · 圣灵：从创造到五旬节', en: "Related lesson · The Holy Spirit: from creation to Pentecost" } },
    { id: 'deeper/132-the-tree-thread', reason: { zh: '接着读 · 树的主线：从伊甸园的生命树到新耶路撒冷的生命树', en: "Next · The tree thread" } },
    { id: 'deeper/186-melchizedek', reason: { zh: '读深一点 · 麦基洗德：从创世记到希伯来书的王和祭司', en: "Going deeper · Melchizedek: the king and priest from Genesis to Hebrews" } },
  ],
  'new/47-hope': [
    { id: 'new/20-when-suffering-comes', reason: { zh: '背景 · 受苦的时候', en: "Background · When suffering comes" } },
    { id: 'new/14-forgiveness-resurrection-and-life-everlasting', reason: { zh: '相关一课 · 我信罪得赦免，我信身体复活，我信永生', en: "Related lesson · I believe in the forgiveness of sins, the resurrection of the body, and the life everlasting" } },
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '读深一点 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Going deeper · Creation and new creation: from Eden to the New Jerusalem" } },
    { id: 'new/83-joy', reason: { zh: '接着读 · 喜乐：在难处中也能喜乐吗？', en: "Next · Joy: can we rejoice even in hard times?" } },
  ],
  'curious/45-early-believers': [
    { id: 'curious/24-paul', reason: { zh: '背景 · 保罗：从逼迫教会的人到使徒', en: "Background · Paul: from persecutor of the church to apostle" } },
    { id: 'deeper/41-women-in-ministry', reason: { zh: '读深一点 · 女性在教会中的服事：几种看法', en: "Going deeper · Women in church ministry: several views" } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 恩赐和服事：每个人都有用处', en: "Try it · Gifts and serving: everyone has a part" } },
    { id: 'curious/102-pauls-co-workers', reason: { zh: '接着读 · 保罗身边的同工：以巴弗提、以巴弗、阿尼色弗、马可和底马', en: "Next · Paul's co-workers: Epaphroditus, Epaphras, Onesiphorus, Mark, and Demas" } },
  ],
  'curious/46-jeremiah': [
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '读深一点 · 逐卷导读：耶利米书', en: "Going deeper · Book guide: Jeremiah" } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线：从挪亚、亚伯拉罕、西奈、大卫到新约', en: "Going deeper · The Covenant Thread: Noah, Abraham, Sinai, David, and the New Covenant" } },
    { id: 'curious/79-obadiah', reason: { zh: '接着读 · 俄巴底亚：兄弟遭难的日子', en: "Next · Obadiah: the day of a brother's disaster" } },
  ],
  'curious/47-isaiah': [
    { id: 'deeper/24-guide-isaiah', reason: { zh: '读深一点 · 逐卷导读：以赛亚书', en: "Going deeper · Book guide: Isaiah" } },
    { id: 'curious/12-why-the-cross', reason: { zh: '相关一课 · 耶稣为什么死在十字架上？', en: "Related lesson · Why did Jesus die on a cross?" } },
    { id: 'curious/68-hezekiah-and-josiah', reason: { zh: '接着读 · 希西家和约西亚：两位归向神的王', en: "Next · Hezekiah and Josiah: two kings who turned to God" } },
  ],
  'curious/48-the-return': [
    { id: 'deeper/79-guide-ezra-nehemiah', reason: { zh: '读深一点 · 逐卷导读：以斯拉记和尼希米记', en: "Going deeper · Book guide: Ezra and Nehemiah" } },
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '接着读 · 耶稣的降生：圣诞节在纪念什么？', en: "Next · The birth of Jesus: what does Christmas remember?" } },
    { id: 'deeper/106-exile-and-homecoming', reason: { zh: '读深一点 · 离家和回家：从伊甸园东边到新耶路撒冷', en: "Going deeper · Exile and homecoming: from east of Eden to the new Jerusalem" } },
    { id: 'curious/81-haggai-zechariah-malachi', reason: { zh: '接着读 · 哈该、撒迦利亚和玛拉基：归回以后的三位先知', en: "Next · Haggai, Zechariah, and Malachi: three prophets after the return" } },
  ],
  'deeper/131-the-anabaptists': [
    { id: 'deeper/15-the-reformation', reason: { zh: '背景 · 宗教改革：回到圣经，回到恩典', en: "Background · The Reformation: back to Scripture, back to grace" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '读深一点 · 洗礼和圣餐：各传统的理解', en: "Going deeper · Baptism and the Lord's Supper across the traditions" } },
    { id: 'deeper/46-war-and-peace', reason: { zh: '相关一课 · 战争、暴力与和平：正义战争论和和平主义', en: "Related lesson · War, violence, and peace: just war and pacifism" } },
  ],
  'deeper/132-the-tree-thread': [
    { id: 'deeper/122-the-water-thread', reason: { zh: '相关一课 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Related lesson · The water thread" } },
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '相关一课 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Related lesson · Creation and new creation: from Eden to the New Jerusalem" } },
    { id: 'curious/05-creation-and-fall', reason: { zh: '入门 · 世界为什么又美又痛', en: "First look · Why the world is both beautiful and broken" } },
    { id: 'deeper/135-the-stone-thread', reason: { zh: '接着读 · 磐石主线：从“他是磐石”到“活石”', en: "Next · The rock thread: from “the Rock” to “living stones”" } },
    { id: 'deeper/332-the-garden-thread', reason: { zh: '相关一课 · 园子的主线：从伊甸园到客西马尼园和空坟墓的园子', en: "Related lesson · The garden thread: from Eden to Gethsemane and the garden of the empty tomb" } },
  ],
  'curious/49-temptation-in-the-wilderness': [
    { id: 'new/07-doubt-and-temptation', reason: { zh: '动手做 · 有疑惑、受试探的时候', en: "Try it · When doubts and temptations come" } },
    { id: 'deeper/78-guide-deuteronomy', reason: { zh: '读深一点 · 逐卷导读：申命记', en: "Going deeper · Book guide: Deuteronomy" } },
    { id: 'curious/147-the-synagogue-at-nazareth', reason: { zh: '接着读 · 拿撒勒的会堂：“主的灵在我身上”', en: "Next · The synagogue at Nazareth: “The Spirit of the Lord is on me”" } },
  ],
  'curious/50-the-transfiguration': [
    { id: 'curious/20-the-last-week', reason: { zh: '接着读 · 耶稣的最后一周：从进城到空坟墓', en: "Next · The last week of Jesus: from the entry to the empty tomb" } },
    { id: 'deeper/126-the-mountain-thread', reason: { zh: '读深一点 · 山的主线：从摩利亚山到“一座高大的山”', en: "Going deeper · The mountain thread" } },
    { id: 'curious/44-moses', reason: { zh: '相关一课 · 摩西：从尼罗河里的篮子到尼波山顶', en: "Related lesson · Moses: from a basket on the Nile to the top of Mount Nebo" } },
  ],
  'deeper/133-the-samaritans': [
    { id: 'curious/18-people-jesus-met', reason: { zh: '入门 · 耶稣遇见的三个人', en: "First look · Three people Jesus met" } },
    { id: 'curious/35-stephen-and-philip', reason: { zh: '相关一课 · 司提反和腓利：福音走出耶路撒冷', en: "Related lesson · Stephen and Philip: the gospel moves beyond Jerusalem" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'curious/65-the-good-samaritan', reason: { zh: '相关一课 · 好撒马利亚人的比喻：谁是我的邻舍？', en: "Related lesson · The parable of the Good Samaritan: who is my neighbour?" } },
    { id: 'deeper/245-tax-collectors', reason: { zh: '接着读 · 税吏：被看作罪人的同胞', en: "Next · Tax collectors: neighbours counted as sinners" } },
  ],
  'deeper/134-walking-with-a-new-believer': [
    { id: 'new/21-mark-1-who-is-this', reason: { zh: '动手做 · 马可福音（一）：这到底是谁？（1:1–8:26）', en: "Try it · Mark (1): Who then is this? (1:1–8:26)" } },
    { id: 'deeper/107-welcoming-newcomers', reason: { zh: '相关一课 · 接待新朋友：让第一次来的人觉得被欢迎', en: "Related lesson · Welcoming newcomers: helping first-time visitors feel at home" } },
    { id: 'curious/45-early-believers', reason: { zh: '背景 · 早期教会里的普通人：多加、吕底亚、百基拉和亚居拉', en: "Background · Ordinary people in the early church" } },
    { id: 'deeper/139-reading-scripture-aloud', reason: { zh: '接着读 · 在聚会中读经：怎样把圣经念给大家听', en: "Next · Reading Scripture aloud: how to read the Bible to a gathering" } },
  ],
  'curious/51-elisha-and-naaman': [
    { id: 'deeper/133-the-samaritans', reason: { zh: '相关一课 · 撒马利亚人：近邻和外人', en: "Related lesson · The Samaritans: neighbours and outsiders" } },
    { id: 'deeper/91-guide-kings', reason: { zh: '读深一点 · 逐卷导读：列王纪', en: "Going deeper · Book guide: Kings" } },
    { id: 'curious/152-the-shunammite-woman', reason: { zh: '接着读 · 书念的妇人：墙上的小楼和“平安”', en: "Next · The woman of Shunem: a room on the roof and “It is well”" } },
  ],
  'new/48-hurt-in-church': [
    { id: 'new/38-conflict-in-church', reason: { zh: '背景 · 教会里有矛盾的时候', en: "Background · When there is conflict in the church" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'seeking/15-wrongs-done-by-the-church', reason: { zh: '相关问题 · 教会做过很多错事，基督教还可信吗？', en: "Related question · The church has done great wrong. Can Christianity still be believed?" } },
    { id: 'new/120-changing-churches', reason: { zh: '接着读 · 想换教会的时候：留下、离开，和怎样好好地离开', en: "Next · When you think about changing churches: staying, leaving, and leaving well" } },
  ],
  'seeking/36-the-bible-and-slavery': [
    { id: 'seeking/15-wrongs-done-by-the-church', reason: { zh: '接着想 · 教会做过很多错事，基督教还可信吗？', en: "Thinking further · The church has done great wrong. Can Christianity still be believed?" } },
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '读深一点 · 怎样读旧约的叙事和律法', en: "Going deeper · How to read Old Testament narrative and law" } },
    { id: 'curious/45-early-believers', reason: { zh: '相关一课 · 早期教会里的普通人：多加、吕底亚、百基拉和亚居拉', en: "Related lesson · Ordinary people in the early church" } },
    { id: 'seeking/47-polygamy-in-the-old-testament', reason: { zh: '接着想 · 旧约里的一夫多妻：圣经赞成吗？', en: "Thinking further · Polygamy in the Old Testament: does the Bible approve?" } },
  ],
  'new/49-hospitality': [
    { id: 'new/34-loving-your-neighbour', reason: { zh: '接着读 · 爱邻舍：关心身边有需要的人', en: "Next · Loving your neighbour: caring for people in need around you" } },
    { id: 'deeper/107-welcoming-newcomers', reason: { zh: '读深一点 · 接待新朋友：让第一次来的人觉得被欢迎', en: "Going deeper · Welcoming newcomers: helping first-time visitors feel at home" } },
    { id: 'new/43-friendship', reason: { zh: '相关一课 · 朋友：圣经怎样讲友谊', en: "Related lesson · Friends: what the Bible says about friendship" } },
    { id: 'deeper/192-houses-in-the-bible', reason: { zh: '背景 · 圣经里的房子：房顶、楼房和院子', en: "Background · Houses in the Bible: roofs, upper rooms, and courtyards" } },
    { id: 'curious/152-the-shunammite-woman', reason: { zh: '相关一课 · 书念的妇人：墙上的小楼和“平安”', en: "Related lesson · The woman of Shunem: a room on the roof and “It is well”" } },
  ],
  'curious/52-hagar': [
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '背景 · 亚伯拉罕：一个家族和一个应许', en: "Background · Abraham: one family and one promise" } },
    { id: 'deeper/117-the-names-of-god', reason: { zh: '读深一点 · 神的名字：神、耶和华、全能者和阿爸父', en: "Going deeper · The names of God: Elohim, Yahweh, the Almighty, and Abba" } },
    { id: 'curious/86-abraham-pleads', reason: { zh: '接着读 · 亚伯拉罕为所多玛求情：“审判全地的主岂不行公义吗？”', en: "Next · Abraham pleads for Sodom: “Shouldn't the Judge of all the earth do right?”" } },
  ],
  'new/50-grief': [
    { id: 'new/47-hope', reason: { zh: '背景 · 盼望：灵魂的锚', en: "Background · Hope: an anchor for the soul" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '相关问题 · 人死了以后会怎样？', en: "Related question · What happens after we die?" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '读深一点 · 陪伴受苦的人：探访、倾听和关怀', en: "Going deeper · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'new/82-funerals', reason: { zh: '接着读 · 参加丧礼：陪伴哀哭的人，也带着盼望', en: "Next · At a funeral: staying with those who mourn, and holding on to hope" } },
    { id: 'seeking/68-when-a-child-dies', reason: { zh: '相关问题 · 婴孩或年幼的孩子死了，会去哪里？', en: "Related question · When a baby or young child dies, where do they go?" } },
  ],
  'new/51-anger': [
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'new/38-conflict-in-church', reason: { zh: '相关一课 · 教会里有矛盾的时候', en: "Related lesson · When there is conflict in the church" } },
    { id: 'new/25-growing-in-character', reason: { zh: '背景 · 品格的成长：圣灵所结的果子', en: "Background · Growing in character: the fruit of the Spirit" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '读深一点 · 说话的伦理：诚实、传闲话和舌头', en: "Going deeper · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '相关一课 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Related lesson · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
    { id: 'new/97-complaining-and-lament', reason: { zh: '相关一课 · 想抱怨的时候：发怨言和向神倾诉有什么分别？', en: "Related lesson · When you want to complain: grumbling and pouring out your heart to God" } },
    { id: 'new/101-patience', reason: { zh: '接着读 · 学习忍耐：对人、对事，也对自己', en: "Next · Learning patience: with people, with circumstances, and with ourselves" } },
  ],
  'curious/53-i-am-sayings': [
    { id: 'deeper/26-guide-john', reason: { zh: '读深一点 · 逐卷导读：约翰福音', en: "Going deeper · Book guide: John" } },
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '相关问题 · 耶稣自己说他是谁？', en: "Related question · Who did Jesus say he was?" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
    { id: 'curious/121-pool-of-bethesda', reason: { zh: '接着读 · 毕士大池边：你要痊愈吗？', en: "Next · At the pool of Bethesda: do you want to be made well?" } },
  ],
  'seeking/37-why-does-god-want-worship': [
    { id: 'new/28-why-gather-every-week', reason: { zh: '动手做 · 为什么每周聚会：主日崇拜里有什么', en: "Try it · Why gather every week: what happens in Sunday worship" } },
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
    { id: 'seeking/31-what-is-life-for', reason: { zh: '接着想 · 人活着是为了什么？', en: "Thinking further · What is life for?" } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 圣殿主线：神要与人同住', en: "Going deeper · The temple thread: God wants to live among his people" } },
    { id: 'seeking/41-is-god-male', reason: { zh: '接着想 · 神是男性吗？', en: "Thinking further · Is God male?" } },
  ],
  'deeper/135-the-stone-thread': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 圣殿主线：神要与人同住', en: "Related lesson · The temple thread: God wants to live among his people" } },
    { id: 'deeper/05-kingdom-of-god', reason: { zh: '相关一课 · 神的国：从旧约的盼望到“已经”和“还没有”', en: "Related lesson · The kingdom of God: from Old Testament hope to “already” and “not yet”" } },
    { id: 'deeper/122-the-water-thread', reason: { zh: '相关一课 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Related lesson · The water thread" } },
    { id: 'curious/27-peter', reason: { zh: '入门 · 彼得：跌倒又被挽回的门徒', en: "First look · Peter: the disciple who fell and was restored" } },
    { id: 'deeper/140-the-seed-thread', reason: { zh: '接着读 · 后裔主线：从“女人的后裔”到“一粒麦子”', en: "Next · The offspring thread: from “her offspring” to “a grain of wheat”" } },
  ],
  'curious/54-job': [
    { id: 'curious/31-elijah', reason: { zh: '接着读 · 以利亚：迦密山上的火和微小的声音', en: "Next · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难？', en: "Related question · If God is good, why is there suffering?" } },
    { id: 'deeper/50-guide-job', reason: { zh: '读深一点 · 逐卷导读：约伯记', en: "Going deeper · Book guide: Job" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'deeper/340-job-38-42', reason: { zh: '读深一点 · 读约伯记 38–42 章：耶和华从旋风中回答约伯', en: "Going deeper · Reading Job 38–42: Yahweh answers Job out of the whirlwind" } },
  ],
  'deeper/136-bunyan': [
    { id: 'deeper/49-pietism-and-the-awakenings', reason: { zh: '接着读 · 敬虔运动和大觉醒：重生、小组和复兴', en: "Next · Pietism and the Great Awakening: new birth, small groups, and revival" } },
    { id: 'deeper/15-the-reformation', reason: { zh: '背景 · 宗教改革：回到圣经，回到恩典', en: "Background · The Reformation: back to Scripture, back to grace" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '相关一课 · 中国教会的一段历史：1807–1949', en: "Related lesson · A chapter in the history of the church in China: 1807–1949" } },
  ],
  'new/52-praying-for-others': [
    { id: 'new/02-learning-to-pray', reason: { zh: '背景 · 怎样祷告：从耶稣教的主祷文开始', en: "Background · How to pray, starting with the Lord's Prayer" } },
    { id: 'new/29-small-groups', reason: { zh: '动手做 · 小组和团契：在几个人中间成长', en: "Try it · Small groups and fellowship: growing among a few" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '相关一课 · 说话的伦理：诚实、传闲话和舌头', en: "Related lesson · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'deeper/58-leading-prayer-together', reason: { zh: '读深一点 · 怎样带领大家一起祷告', en: "Going deeper · How to lead a group in prayer" } },
    { id: 'new/86-pauls-prayers', reason: { zh: '接着读 · 跟着保罗为人祷告：书信里的几段祷告', en: "Next · Praying with Paul: the prayers in his letters" } },
  ],
  'seeking/38-why-animal-sacrifices': [
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '读深一点 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Going deeper · The lamb thread: from Abel's offering to the Lamb of Revelation" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish? Views from church history" } },
    { id: 'deeper/74-guide-leviticus', reason: { zh: '背景 · 逐卷导读：利未记', en: "Background · Book guide: Leviticus" } },
    { id: 'curious/12-why-the-cross', reason: { zh: '入门 · 耶稣为什么死在十字架上？', en: "First look · Why did Jesus die on a cross?" } },
    { id: 'seeking/43-abraham-and-isaac', reason: { zh: '接着想 · 神为什么叫亚伯拉罕献以撒？', en: "Thinking further · Why did God tell Abraham to offer Isaac?" } },
  ],
  'curious/55-barnabas': [
    { id: 'curious/24-paul', reason: { zh: '背景 · 保罗：从逼迫教会的人到使徒', en: "Background · Paul: from persecutor of the church to apostle" } },
    { id: 'deeper/134-walking-with-a-new-believer', reason: { zh: '动手做 · 陪伴一位初信的人：一对一的门徒训练', en: "Try it · Walking with a new believer: one-to-one discipleship" } },
    { id: 'deeper/51-guide-acts', reason: { zh: '读深一点 · 逐卷导读：使徒行传', en: "Going deeper · Book guide: Acts" } },
    { id: 'curious/102-pauls-co-workers', reason: { zh: '相关一课 · 保罗身边的同工：以巴弗提、以巴弗、阿尼色弗、马可和底马', en: "Related lesson · Paul's co-workers: Epaphroditus, Epaphras, Onesiphorus, Mark, and Demas" } },
    { id: 'curious/142-cyprus-and-pisidian-antioch', reason: { zh: '接着读 · 塞浦路斯和彼西底的安提阿：第一次出去传福音', en: "Next · Cyprus and Pisidian Antioch: the first journey out" } },
  ],
  'deeper/137-adoption': [
    { id: 'deeper/121-providence', reason: { zh: '接着读 · 神的护理：神怎样托住并引导万事', en: "Next · Providence: how God upholds and guides all things" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '背景 · 在基督里：与基督联合', en: "Background · In Christ: union with Christ" } },
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 怎样祷告：从耶稣教的主祷文开始', en: "Try it · How to pray, starting with the Lord's Prayer" } },
    { id: 'new/15-assurance', reason: { zh: '相关一课 · 我怎么知道自己得救了？', en: "Related lesson · How can I know that I am saved?" } },
  ],
  'new/53-phones-and-screens': [
    { id: 'new/19-making-decisions', reason: { zh: '接着读 · 怎样做决定：寻求神的带领', en: "Next · Making decisions: seeking God's leading" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
    { id: 'new/45-contentment', reason: { zh: '相关一课 · 知足：不再和别人比', en: "Related lesson · Contentment: no longer comparing" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '读深一点 · 说话的伦理：诚实、传闲话和舌头', en: "Going deeper · The ethics of speech: truthfulness, gossip, and the tongue" } },
  ],
  'deeper/138-the-herods': [
    { id: 'deeper/03-second-temple-world', reason: { zh: '背景 · 新约背后的第二圣殿与罗马世界', en: "Background · The Second Temple and Roman world behind the New Testament" } },
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '入门 · 耶稣的降生：圣诞节在纪念什么？', en: "First look · The birth of Jesus: what does Christmas remember?" } },
    { id: 'curious/37-john-the-baptist', reason: { zh: '相关一课 · 施洗约翰：为耶稣预备道路的人', en: "Related lesson · John the Baptist: the one who prepared the way for Jesus" } },
    { id: 'deeper/51-guide-acts', reason: { zh: '读深一点 · 逐卷导读：使徒行传', en: "Going deeper · Book guide: Acts" } },
    { id: 'deeper/156-pontius-pilate', reason: { zh: '接着读 · 本丢·彼拉多：审判耶稣的罗马巡抚', en: "Next · Pontius Pilate: the Roman governor who tried Jesus" } },
  ],
  'seeking/39-the-unforgivable-sin': [
    { id: 'new/15-assurance', reason: { zh: '相关一课 · 我怎么知道自己得救了？', en: "Related lesson · How can I know that I am saved?" } },
    { id: 'new/06-when-i-fail', reason: { zh: '动手做 · 信主以后又犯错了，怎么办？', en: "Try it · What if I fail after coming to faith?" } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '接着想 · “悔改”是什么意思？', en: "Thinking further · What does “repent” mean?" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '读深一点 · 圣灵：从创造到五旬节', en: "Going deeper · The Holy Spirit: from creation to Pentecost" } },
  ],
  'deeper/139-reading-scripture-aloud': [
    { id: 'deeper/57-giving-a-short-talk', reason: { zh: '相关一课 · 怎样预备一次简短的分享', en: "Related lesson · How to prepare a short talk on a passage" } },
    { id: 'deeper/04-leading-a-study', reason: { zh: '相关一课 · 怎样带一次尊重经文、也尊重人的查经', en: "Related lesson · How to lead a Bible study that respects both the text and the people" } },
    { id: 'deeper/110-the-synagogue', reason: { zh: '背景 · 会堂：耶稣和保罗讲道的地方', en: "Background · The synagogue: where Jesus and Paul taught" } },
    { id: 'new/44-listening-to-a-sermon', reason: { zh: '相关一课 · 怎样听讲道', en: "Related lesson · How to listen to a sermon" } },
    { id: 'deeper/151-walking-with-doubters', reason: { zh: '接着读 · 陪伴有疑问的人', en: "Next · Walking with people who have doubts" } },
  ],
  'curious/56-children-and-the-rich-man': [
    { id: 'new/17-money-and-giving', reason: { zh: '动手做 · 金钱和奉献', en: "Try it · Money and giving" } },
    { id: 'seeking/12-grace', reason: { zh: '接着想 · 恩典：为什么得救不能靠自己挣？', en: "Thinking further · Grace: why salvation can't be earned" } },
    { id: 'deeper/125-teaching-children', reason: { zh: '相关一课 · 带孩子认识圣经：在家里和在教会', en: "Related lesson · Helping children know the Bible: at home and at church" } },
    { id: 'curious/120-bartimaeus', reason: { zh: '接着读 · 瞎子巴底买：大卫的子孙啊，可怜我吧！', en: "Next · Blind Bartimaeus: Son of David, have mercy on me!" } },
  ],
  'deeper/140-the-seed-thread': [
    { id: 'deeper/01-covenant-thread', reason: { zh: '背景 · 圣约主线：从挪亚、亚伯拉罕、西奈、大卫到新约', en: "Background · The Covenant Thread: Noah, Abraham, Sinai, David, and the New Covenant" } },
    { id: 'deeper/60-reading-the-parables', reason: { zh: '相关一课 · 怎样读耶稣的比喻', en: "Related lesson · How to read Jesus' parables" } },
    { id: 'curious/05-creation-and-fall', reason: { zh: '入门 · 世界为什么又美又痛', en: "First look · Why the world is both beautiful and broken" } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: "Going deeper · How to read the Old Testament through Christ" } },
    { id: 'deeper/146-the-city-thread', reason: { zh: '接着读 · 城的主线：从巴别城到新耶路撒冷', en: "Next · The city thread: from Babel to the New Jerusalem" } },
  ],
  'new/54-silence-and-solitude': [
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'deeper/123-the-desert-fathers', reason: { zh: '读深一点 · 旷野教父：安东尼、帕科米乌和修道生活的开始', en: "Going deeper · The Desert Fathers: Antony, Pachomius, and the beginnings of monastic life" } },
    { id: 'new/94-distracted-in-prayer', reason: { zh: '接着读 · 祷告的时候总是分心，怎么办？', en: "Next · What if my mind keeps wandering when I pray?" } },
  ],
  'seeking/40-did-constantine-choose-the-bible': [
    { id: 'seeking/35-other-gospels', reason: { zh: '背景 · 其他的“福音书”呢？多马福音、犹大福音和新约正典', en: "Background · What about the other “gospels”? Thomas, Judas, and the New Testament canon" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典：各传统怎样看', en: "Going deeper · Inspiration, authority, and canon: how the traditions see Scripture" } },
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '相关一课 · 早期教会和信经：教会怎样说清楚“耶稣是谁”', en: "Related lesson · The early church and the creeds: how the church put “who Jesus is” into words" } },
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '接着想 · 耶稣自己说他是谁？', en: "Thinking further · Who did Jesus say he was?" } },
    { id: 'seeking/75-who-wrote-pauls-letters', reason: { zh: '相关问题 · 保罗书信都是保罗写的吗？学者怎样讨论作者问题', en: "Related question · Did Paul write all the letters under his name? How scholars discuss authorship" } },
  ],
  'deeper/141-reading-genealogies': [
    { id: 'deeper/140-the-seed-thread', reason: { zh: '相关一课 · 后裔主线：从“女人的后裔”到“一粒麦子”', en: "Related lesson · The offspring thread: from “her offspring” to “a grain of wheat”" } },
    { id: 'curious/38-ruth', reason: { zh: '入门 · 路得：外族寡妇和大卫的家谱', en: "First look · Ruth: a foreign widow in David's family tree" } },
    { id: 'deeper/71-guide-matthew', reason: { zh: '读深一点 · 逐卷导读：马太福音', en: "Going deeper · Book guide: Matthew" } },
    { id: 'deeper/175-numbers-in-the-bible', reason: { zh: '接着读 · 圣经里的数字：七、十二、四十和六百六十六', en: "Next · Numbers in the Bible: seven, twelve, forty, and six hundred sixty-six" } },
  ],
  'curious/57-hosea': [
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve" } },
    { id: 'deeper/129-the-bride-thread', reason: { zh: '读深一点 · 新郎和新妇的主线：从伊甸的婚姻到羔羊的婚筵', en: "Going deeper · The bridegroom and bride thread" } },
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son: a father and two sons" } },
    { id: 'curious/64-amos-and-micah', reason: { zh: '接着读 · 阿摩司和弥迦：神向你所要的是什么', en: "Next · Amos and Micah: what God requires of you" } },
  ],
  'deeper/142-honesty-in-work-and-business': [
    { id: 'new/18-work-and-study', reason: { zh: '入门 · 工作和学业也是事奉', en: "First look · Work and study are service too" } },
    { id: 'new/17-money-and-giving', reason: { zh: '相关一课 · 金钱和奉献', en: "Related lesson · Money and giving" } },
    { id: 'deeper/61-the-prosperity-gospel', reason: { zh: '相关一课 · 成功神学：信心会带来健康和财富吗？', en: "Related lesson · The prosperity gospel: does faith bring health and wealth?" } },
    { id: 'deeper/116-weights-and-measures', reason: { zh: '背景 · 圣经里的长度和容量：肘、里和伊法', en: "Background · Measures in the Bible: cubits, stadia, and ephahs" } },
    { id: 'deeper/401-employers-and-workers', reason: { zh: '接着读 · 雇主和员工：按时给工价，从心里做工', en: "Next · Employers and workers: pay wages on time, work from the heart" } },
  ],
  'curious/58-paul-to-rome': [
    { id: 'curious/24-paul', reason: { zh: '背景 · 保罗：从逼迫教会的人到使徒', en: "Background · Paul: from persecutor of the church to apostle" } },
    { id: 'deeper/138-the-herods', reason: { zh: '相关一课 · 新约里的几个希律', en: "Related lesson · The Herods of the New Testament" } },
    { id: 'deeper/51-guide-acts', reason: { zh: '读深一点 · 逐卷导读：使徒行传', en: "Going deeper · Book guide: Acts" } },
    { id: 'curious/157-philemon-and-onesimus', reason: { zh: '接着读 · 腓利门和阿尼西谋：保罗在捆锁中写的一封短信', en: "Next · Philemon and Onesimus: a short letter Paul wrote in chains" } },
  ],
  'deeper/143-creation-and-stewardship': [
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '读深一点 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Going deeper · Creation and new creation: from Eden to the New Jerusalem" } },
    { id: 'curious/05-creation-and-fall', reason: { zh: '入门 · 世界为什么又美又痛', en: "First look · Why the world is both beautiful and broken" } },
    { id: 'deeper/124-the-farming-year', reason: { zh: '背景 · 农夫的一年：圣经里的耕种和收割', en: "Background · The farmer's year: sowing and harvest in the Bible" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '相关一课 · 安息日和主日：基督徒怎样守第四条诫命', en: "Related lesson · The Sabbath and the Lord's Day: how Christians keep the fourth commandment" } },
    { id: 'deeper/310-prejudice-and-partiality', reason: { zh: '接着读 · 偏见和偏待人：在基督里合而为一', en: "Next · Prejudice and partiality: made one in Christ" } },
    { id: 'deeper/316-animals-in-gods-world', reason: { zh: '相关一课 · 动物：圣经怎样看神所造的活物', en: "Related lesson · Animals: how the Bible sees the creatures God made" } },
  ],
  'new/55-loneliness': [
    { id: 'new/43-friendship', reason: { zh: '背景 · 朋友：圣经怎样讲友谊', en: "Background · Friends: what the Bible says about friendship" } },
    { id: 'new/29-small-groups', reason: { zh: '动手做 · 小组和团契：在几个人中间成长', en: "Try it · Small groups and fellowship: growing among a few" } },
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '相关问题 · 家人不理解怎么办？', en: "Related question · What if my family does not understand?" } },
    { id: 'new/145-when-rejected', reason: { zh: '接着读 · 被拒绝的时候：“我父母离弃我，耶和华必收留我”', en: "Next · When you are rejected: “When my father and my mother forsake me, then Yahweh will take me up”" } },
  ],
  'deeper/144-the-church': [
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '读深一点 · 天主教、东正教和新教：三大传统概览', en: "Going deeper · Catholic, Orthodox, and Protestant: an overview of the three great traditions" } },
    { id: 'seeking/26-why-so-many-denominations', reason: { zh: '相关问题 · 基督教为什么有那么多宗派？', en: "Related question · Why are there so many Christian denominations?" } },
    { id: 'new/13-the-church-and-the-communion-of-saints', reason: { zh: '入门 · 我信圣而公之教会，我信圣徒相通', en: "First look · I believe in the holy catholic church, the communion of saints" } },
    { id: 'deeper/42-church-government', reason: { zh: '相关一课 · 教会怎样治理：主教制、长老制和会众制', en: "Related lesson · How churches are governed: episcopal, presbyterian, and congregational" } },
    { id: 'deeper/439-the-mission-of-the-church', reason: { zh: '接着读 · 教会的使命：敬拜、作门徒、作见证和服事', en: "Next · The mission of the church: worship, discipleship, witness, and service" } },
  ],
  'seeking/41-is-god-male': [
    { id: 'deeper/137-adoption', reason: { zh: '读深一点 · 得儿子的名分：成为神的儿女', en: "Going deeper · Adoption: becoming children of God" } },
    { id: 'deeper/117-the-names-of-god', reason: { zh: '读深一点 · 神的名字：神、耶和华、全能者和阿爸父', en: "Going deeper · The names of God: Elohim, Yahweh, the Almighty, and Abba" } },
    { id: 'deeper/103-the-image-thread', reason: { zh: '相关一课 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Related lesson · The image thread: from “in God's image” to “transformed into the same image”" } },
    { id: 'new/03-i-believe-in-god-the-father', reason: { zh: '入门 · 我信上帝，全能的父', en: "First look · I believe in God, the Father Almighty" } },
  ],
  'new/56-disagreeing-in-love': [
    { id: 'new/48-hurt-in-church', reason: { zh: '接着读 · 在教会里受了伤怎么办？', en: "Next · What if you have been hurt in church?" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'deeper/65-alcohol', reason: { zh: '读深一点 · 喝酒：节制还是禁戒？', en: "Going deeper · Alcohol: moderation or abstinence?" } },
    { id: 'seeking/26-why-so-many-denominations', reason: { zh: '相关问题 · 基督教为什么有那么多宗派？', en: "Related question · Why are there so many Christian denominations?" } },
  ],
  'deeper/145-athanasius': [
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会和信经：教会怎样说清楚“耶稣是谁”', en: "Background · The early church and the creeds" } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Who is Jesus? Truly God and truly human" } },
    { id: 'seeking/40-did-constantine-choose-the-bible', reason: { zh: '相关问题 · 新约的书卷是君士坦丁定的吗？', en: "Related question · Did Constantine decide which books are in the New Testament?" } },
    { id: 'deeper/227-ethiopian-church', reason: { zh: '接着读 · 埃塞俄比亚的古老教会：弗鲁门修和阿克苏姆王国', en: "Next · The ancient church of Ethiopia: Frumentius and the kingdom of Aksum" } },
  ],
  'seeking/42-the-virgin-birth': [
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '入门 · 耶稣的降生：圣诞节在纪念什么？', en: "First look · The birth of Jesus: what does Christmas remember?" } },
    { id: 'seeking/27-can-miracles-happen', reason: { zh: '相关问题 · 现代人还能相信神迹吗？', en: "Related question · Can a modern person believe in miracles?" } },
    { id: 'deeper/44-mary-across-traditions', reason: { zh: '读深一点 · 马利亚：各传统怎样看耶稣的母亲', en: "Going deeper · Mary: how the traditions see the mother of Jesus" } },
    { id: 'seeking/49-what-did-jesus-look-like', reason: { zh: '接着想 · 耶稣长什么样？', en: "Thinking further · What did Jesus look like?" } },
  ],
  'new/57-keeping-a-journal': [
    { id: 'new/39-giving-thanks', reason: { zh: '相关一课 · 感恩：不可忘记他的一切恩惠', en: "Related lesson · Giving thanks: do not forget all his benefits" } },
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
    { id: 'new/01-reading-every-day', reason: { zh: '背景 · 怎样开始每天读一点圣经（观察 · 解释 · 应用）', en: "Background · How to read a little every day (observe, interpret, apply)" } },
    { id: 'deeper/135-the-stone-thread', reason: { zh: '读深一点 · 磐石主线：从“他是磐石”到“活石”', en: "Going deeper · The rock thread: from “the Rock” to “living stones”" } },
    { id: 'new/85-morning-prayer', reason: { zh: '接着读 · 一天开始的时候：早晨的祷告', en: "Next · At the start of the day: morning prayer" } },
  ],
  'deeper/146-the-city-thread': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 圣殿主线：神要与人同住', en: "Related lesson · The temple thread: God wants to live among his people" } },
    { id: 'deeper/132-the-tree-thread', reason: { zh: '相关一课 · 树的主线：从伊甸园的生命树到新耶路撒冷的生命树', en: "Related lesson · The tree thread" } },
    { id: 'deeper/106-exile-and-homecoming', reason: { zh: '背景 · 离家和回家：从伊甸园东边到新耶路撒冷', en: "Background · Exile and homecoming: from east of Eden to the new Jerusalem" } },
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '入门 · 故事的结局：新天新地', en: "First look · How the story ends: a new heaven and a new earth" } },
    { id: 'deeper/150-the-wilderness-thread', reason: { zh: '接着读 · 旷野主线：试验、供应和相遇的地方', en: "Next · The wilderness thread: a place of testing, provision, and meeting" } },
    { id: 'deeper/196-the-city-gate', reason: { zh: '背景 · 城门：审判、买卖和聚会的地方', en: "Background · The city gate: a place of justice, trade, and gathering" } },
  ],
  'curious/59-after-the-resurrection': [
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '想查证 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Checking the evidence · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '动手做 · 有疑惑、受试探的时候', en: "Try it · When doubts and temptations come" } },
    { id: 'curious/14-the-church-begins', reason: { zh: '接着读 · 从耶路撒冷到地极：教会是怎样开始的', en: "Next · From Jerusalem to the ends of the earth: how the church began" } },
    { id: 'deeper/361-john-20', reason: { zh: '读深一点 · 读约翰福音 20 章：“马利亚”“愿你们平安”“我的主！我的神！”', en: "Going deeper · Reading John 20: “Mary,” “Peace be to you,” “My Lord and my God!”" } },
  ],
  'new/58-honouring-parents': [
    { id: 'new/37-the-ten-commandments', reason: { zh: '背景 · 十诫：神给蒙救之民的十句话', en: "Background · The Ten Commandments: ten words for a rescued people" } },
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '相关问题 · 家人不理解怎么办？', en: "Related question · What if my family does not understand?" } },
    { id: 'new/35-honouring-ancestors', reason: { zh: '相关一课 · 清明、春节和祭祖：信徒怎样尊敬祖先', en: "Related lesson · Qingming, New Year, and ancestral rites: how believers honour their ancestors" } },
    { id: 'new/88-generations-in-church', reason: { zh: '相关一课 · 教会是一个大家庭：老年人和年轻人一起', en: "Related lesson · The church as a family: old and young together" } },
    { id: 'new/89-growing-old', reason: { zh: '相关一课 · 年老的时候：神说“我仍怀搋”', en: "Related lesson · Growing old: God says, “I will carry you”" } },
    { id: 'new/126-brothers-and-sisters', reason: { zh: '接着读 · 兄弟姊妹之间：从该隐和亚伯到“弟兄和睦同居”', en: "Next · Between brothers and sisters: from Cain and Abel to “brothers living together in unity”" } },
  ],
  'seeking/43-abraham-and-isaac': [
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '入门 · 亚伯拉罕：一个家族和一个应许', en: "First look · Abraham: one family and one promise" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '读深一点 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Going deeper · The lamb thread: from Abel's offering to the Lamb of Revelation" } },
    { id: 'deeper/21-guide-genesis', reason: { zh: '读深一点 · 逐卷导读：创世记', en: "Going deeper · Book guide: Genesis" } },
  ],
  'new/59-shame': [
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
    { id: 'deeper/137-adoption', reason: { zh: '读深一点 · 得儿子的名分：成为神的儿女', en: "Going deeper · Adoption: becoming children of God" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'new/61-dating', reason: { zh: '接着读 · 恋爱和找对象：信徒可以怎样想', en: "Next · Dating and looking for a partner: how believers can think about it" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'new/149-regret', reason: { zh: '相关一课 · 后悔的时候：过去的事，神还能用吗？', en: "Related lesson · When you live with regret: can God still use what is past?" } },
  ],
  'new/60-love': [
    { id: 'new/30-worry-and-anxiety', reason: { zh: '接着读 · 忧虑的时候', en: "Next · When you are anxious" } },
    { id: 'new/25-growing-in-character', reason: { zh: '背景 · 品格的成长：圣灵所结的果子', en: "Background · Growing in character: the fruit of the Spirit" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'deeper/67-guide-1-corinthians', reason: { zh: '读深一点 · 逐卷导读：哥林多前书', en: "Going deeper · Book guide: 1 Corinthians" } },
  ],
  'deeper/147-confession-across-traditions': [
    { id: 'new/06-when-i-fail', reason: { zh: '入门 · 信主以后又犯错了，怎么办？', en: "First look · What if I fail after coming to faith?" } },
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '背景 · 天主教、东正教和新教：三大传统概览', en: "Background · Catholic, Orthodox, and Protestant: an overview of the three great traditions" } },
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
    { id: 'deeper/197-the-seven-deadly-sins', reason: { zh: '接着读 · 七罪宗：教会传统里的一份品格清单', en: "Next · The seven deadly sins: a list of character from church tradition" } },
  ],
  'new/61-dating': [
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '接着读 · 婚姻、家庭和单身', en: "Next · Marriage, family, and singleness" } },
    { id: 'deeper/36-sexual-ethics', reason: { zh: '读深一点 · 性伦理：教会共同的教导和今天的分歧', en: "Going deeper · Sexual ethics: common teaching and today's disagreements" } },
    { id: 'new/43-friendship', reason: { zh: '相关一课 · 朋友：圣经怎样讲友谊', en: "Related lesson · Friends: what the Bible says about friendship" } },
    { id: 'deeper/129-the-bride-thread', reason: { zh: '读深一点 · 新郎和新妇的主线：从伊甸的婚姻到羔羊的婚筵', en: "Going deeper · The bridegroom and bride thread" } },
  ],
  'deeper/148-the-burial-of-jesus': [
    { id: 'deeper/109-the-cross-in-the-roman-world', reason: { zh: '背景 · 十字架在罗马世界里意味着什么', en: "Background · What the cross meant in the Roman world" } },
    { id: 'curious/13-the-empty-tomb', reason: { zh: '入门 · 第三天的早晨：耶稣复活了', en: "First look · The morning of the third day: Jesus is risen" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '想查证 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Checking the evidence · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'curious/20-the-last-week', reason: { zh: '相关一课 · 耶稣的最后一周：从进城到空坟墓', en: "Related lesson · The last week of Jesus: from the entry to the empty tomb" } },
  ],
  'deeper/149-songs-of-ascents': [
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'deeper/126-the-mountain-thread', reason: { zh: '相关一课 · 山的主线：从摩利亚山到“一座高大的山”', en: "Related lesson · The mountain thread: from Mount Moriah to “a great and high mountain”" } },
    { id: 'deeper/23-guide-psalms', reason: { zh: '读深一点 · 逐卷导读：诗篇', en: "Going deeper · Book guide: Psalms" } },
    { id: 'deeper/194-travel-in-the-bible', reason: { zh: '背景 · 圣经时代怎样出门：结伴步行、驴、车和船', en: "Background · Travel in biblical times: walking together, donkeys, chariots, and ships" } },
    { id: 'deeper/514-psalm-121', reason: { zh: '接着读 · 读诗篇 121 篇：我的帮助从造天地的耶和华而来', en: "Next · Reading Psalm 121: my help comes from the Lord, who made heaven and earth" } },
  ],
  'curious/60-the-man-born-blind': [
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难？', en: "Related question · If God is good, why is there suffering?" } },
    { id: 'curious/17-miracles-of-jesus', reason: { zh: '背景 · 耶稣的神迹：这些故事想说明什么？', en: "Background · The miracles of Jesus: what are these stories for?" } },
    { id: 'deeper/119-the-light-thread', reason: { zh: '读深一点 · 光的主线：从“要有光”到“不再有黑夜”', en: "Going deeper · The light thread: from “Let there be light” to “There will be no night”" } },
    { id: 'curious/77-lazarus', reason: { zh: '接着读 · 拉撒路：耶稣哭了，又叫死人出来', en: "Next · Lazarus: Jesus wept, and called the dead man out" } },
  ],
  'curious/61-habakkuk': [
    { id: 'curious/30-daniel', reason: { zh: '接着读 · 但以理：在异乡忠心的人', en: "Next · Daniel: faithful in a foreign land" } },
    { id: 'seeking/32-why-does-god-seem-hidden', reason: { zh: '相关问题 · 如果有神，为什么他好像藏起来了？', en: "Related question · If God exists, why does he seem hidden?" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve" } },
  ],
  'deeper/150-the-wilderness-thread': [
    { id: 'curious/49-temptation-in-the-wilderness', reason: { zh: '入门 · 旷野四十天：耶稣受试探', en: "First look · Forty days in the wilderness: the temptation of Jesus" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '相关一课 · 出埃及：贯穿全本圣经的救赎图画', en: "Related lesson · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'deeper/118-the-bread-thread', reason: { zh: '相关一课 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Related lesson · The bread thread" } },
    { id: 'deeper/123-the-desert-fathers', reason: { zh: '读深一点 · 旷野教父：安东尼、帕科米乌和修道生活的开始', en: "Going deeper · The Desert Fathers" } },
    { id: 'deeper/154-the-garment-thread', reason: { zh: '接着读 · 衣服的主线：从无花果树叶到洁白的细麻衣', en: "Next · The garment thread: from fig leaves to fine white linen" } },
    { id: 'deeper/314-psalm-63', reason: { zh: '相关一课 · 读诗篇 63 篇：在干旱疲乏无水之地，我渴想你', en: "Related lesson · Reading Psalm 63: my soul thirsts for you in a dry and weary land" } },
  ],
  'new/62-reading-the-whole-bible': [
    { id: 'new/01-reading-every-day', reason: { zh: '背景 · 怎样开始每天读一点圣经（观察 · 解释 · 应用）', en: "Background · How to read a little every day (observe, interpret, apply)" } },
    { id: 'curious/04-one-story', reason: { zh: '入门 · 一个故事，分成六幕', en: "First look · One story in six acts" } },
    { id: 'deeper/141-reading-genealogies', reason: { zh: '读深一点 · 怎样读圣经里的家谱', en: "Going deeper · How to read the genealogies in the Bible" } },
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '读深一点 · 怎样读旧约的叙事和律法', en: "Going deeper · How to read Old Testament narrative and law" } },
    { id: 'new/93-reading-proverbs', reason: { zh: '接着读 · 每天一章箴言：日常生活的智慧', en: "Next · A chapter of Proverbs a day: wisdom for everyday life" } },
  ],
  'new/63-when-you-feel-down': [
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/55-loneliness', reason: { zh: '相关一课 · 孤单的时候', en: "Related lesson · When you feel lonely" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '读深一点 · 陪伴受苦的人：探访、倾听和关怀', en: "Going deeper · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'deeper/190-spurgeon', reason: { zh: '相关一课 · 司布真：伦敦的讲道人和他的忧郁', en: "Related lesson · Charles Spurgeon: London's preacher and his darkness" } },
    { id: 'new/131-when-you-are-worn-out', reason: { zh: '接着读 · 累垮了的时候：罗腾树下的以利亚', en: "Next · When you are worn out: Elijah under the broom tree" } },
  ],
  'deeper/151-walking-with-doubters': [
    { id: 'seeking/01-questions-are-welcome', reason: { zh: '入门 · 圣经欢迎人提问', en: "First look · The Bible welcomes questions" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑、受试探的时候', en: "Related lesson · When doubts and temptations come" } },
    { id: 'deeper/134-walking-with-a-new-believer', reason: { zh: '相关一课 · 陪伴一位初信的人：一对一的门徒训练', en: "Related lesson · Walking with a new believer: one-to-one discipleship" } },
    { id: 'curious/59-after-the-resurrection', reason: { zh: '背景 · 复活以后的相遇：以马忤斯、多马和加利利海边', en: "Background · Meetings after the resurrection: Emmaus, Thomas, and the Sea of Galilee" } },
    { id: 'deeper/373-when-you-dont-know', reason: { zh: '接着读 · 被问倒的时候：可以说“我不知道”', en: "Next · When you are stumped: it is fine to say “I don't know”" } },
  ],
  'curious/62-seven-churches': [
    { id: 'deeper/10-reading-revelation', reason: { zh: '读深一点 · 怎样读启示录', en: "Going deeper · How to read Revelation" } },
    { id: 'deeper/102-guide-revelation', reason: { zh: '读深一点 · 逐卷导读：启示录', en: "Going deeper · Book guide: Revelation" } },
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 怎样找一间教会，并在那里扎根', en: "Try it · How to find a church and put down roots" } },
    { id: 'curious/76-the-throne-and-the-lamb', reason: { zh: '接着读 · 宝座和羔羊：启示录 4–5 章', en: "Next · The throne and the Lamb: Revelation 4–5" } },
  ],
  'deeper/152-the-wrath-of-god': [
    { id: 'seeking/16-hell-and-judgment', reason: { zh: '相关问题 · 地狱和审判：慈爱的神怎么会定人的罪？', en: "Related question · Hell and judgment: how could a loving God condemn anyone?" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish? Views from church history" } },
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
    { id: 'deeper/347-the-love-of-god', reason: { zh: '相关一课 · 神的爱：“神就是爱”是什么意思', en: "Related lesson · The love of God: what “God is love” means" } },
    { id: 'deeper/381-the-mercy-of-god', reason: { zh: '接着读 · 神的怜悯：有怜悯有恩典，不轻易发怒', en: "Next · The mercy of God: merciful and gracious, slow to anger" } },
  ],
  'curious/63-isaac-and-rebekah': [
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '背景 · 亚伯拉罕：一个家族和一个应许', en: "Background · Abraham: one family and one promise" } },
    { id: 'curious/39-jacob', reason: { zh: '接着读 · 雅各：抓住脚跟的人，后来叫以色列', en: "Next · Jacob: the heel-grabber who became Israel" } },
    { id: 'new/19-making-decisions', reason: { zh: '相关一课 · 怎样做决定：寻求神的带领', en: "Related lesson · Making decisions: seeking God's leading" } },
    { id: 'deeper/21-guide-genesis', reason: { zh: '读深一点 · 逐卷导读：创世记', en: "Going deeper · Book guide: Genesis" } },
  ],
  'seeking/44-those-who-never-heard': [
    { id: 'seeking/16-hell-and-judgment', reason: { zh: '背景 · 地狱和审判：慈爱的神怎么会定人的罪？', en: "Background · Hell and judgment: how could a loving God condemn anyone?" } },
    { id: 'new/35-honouring-ancestors', reason: { zh: '相关一课 · 清明、春节和祭祖：信徒怎样尊敬祖先', en: "Related lesson · Qingming, New Year, and ancestral rites: how believers honour their ancestors" } },
    { id: 'seeking/07-are-all-religions-the-same', reason: { zh: '相关问题 · 所有宗教不都差不多吗？', en: "Related question · Aren't all religions basically the same?" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'seeking/56-why-jesus-came-when-he-did', reason: { zh: '相关问题 · 神为什么等了那么久，才差耶稣来？', en: "Related question · Why did God wait so long to send Jesus?" } },
    { id: 'seeking/60-why-did-god-choose-israel', reason: { zh: '接着想 · 神为什么拣选以色列？这对别的民族公平吗？', en: "Thinking further · Why did God choose Israel? Is that fair to other peoples?" } },
  ],
  'curious/64-amos-and-micah': [
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve Minor Prophets" } },
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '背景 · 怎样读先知书', en: "Background · How to read the prophets" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '相关一课 · 耶稣的降生：圣诞节在纪念什么？', en: "Related lesson · The birth of Jesus: what does Christmas remember?" } },
    { id: 'curious/75-joel', reason: { zh: '接着读 · 约珥：蝗灾、撕裂心肠和圣灵浇灌', en: "Next · Joel: locusts, torn hearts, and the Spirit poured out" } },
  ],
  'new/64-humility': [
    { id: 'new/25-growing-in-character', reason: { zh: '背景 · 品格的成长：圣灵所结的果子', en: "Background · Growing in character: the fruit of the Spirit" } },
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
    { id: 'curious/101-uzziah', reason: { zh: '相关一课 · 乌西雅：强盛以后心高气傲的王', en: "Related lesson · Uzziah: the king whose heart was lifted up when he grew strong" } },
    { id: 'new/119-judging-others', reason: { zh: '接着读 · 论断人的时候：先去掉自己眼中的梁木', en: "Next · When we judge others: first remove the beam from your own eye" } },
  ],
  'deeper/153-chrysostom': [
    { id: 'deeper/145-athanasius', reason: { zh: '相关一课 · 亚他那修：五次被流放的主教', en: "Related lesson · Athanasius: the bishop exiled five times" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'deeper/57-giving-a-short-talk', reason: { zh: '动手做 · 怎样预备一次简短的分享', en: "Try it · How to prepare a short talk on a passage" } },
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '背景 · 天主教、东正教和新教：三大传统概览', en: "Background · Catholic, Orthodox, and Protestant: an overview of the three great traditions" } },
    { id: 'deeper/179-jerome', reason: { zh: '接着读 · 耶柔米：把圣经译成拉丁文的人', en: "Next · Jerome: the man who translated the Bible into Latin" } },
  ],
  'curious/65-the-good-samaritan': [
    { id: 'curious/07-what-jesus-taught', reason: { zh: '背景 · 耶稣教导了什么：登山宝训与比喻', en: "Background · What Jesus taught: the Sermon on the Mount and parables" } },
    { id: 'deeper/133-the-samaritans', reason: { zh: '读深一点 · 撒马利亚人：近邻和外人', en: "Going deeper · The Samaritans: neighbours and outsiders" } },
    { id: 'deeper/60-reading-the-parables', reason: { zh: '读深一点 · 怎样读耶稣的比喻', en: "Going deeper · How to read Jesus' parables" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'curious/70-parables-of-the-kingdom', reason: { zh: '接着读 · 天国的比喻：种子、面酵、宝贝和珠子', en: "Next · Parables of the kingdom: seeds, yeast, treasure, and a pearl" } },
  ],
  'deeper/154-the-garment-thread': [
    { id: 'curious/05-creation-and-fall', reason: { zh: '入门 · 世界为什么又美又痛', en: "First look · Why the world is both beautiful and broken" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '相关一课 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Related lesson · The lamb thread" } },
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '读深一点 · 在基督里：与基督联合', en: "Going deeper · In Christ: union with Christ" } },
    { id: 'deeper/160-the-rest-thread', reason: { zh: '接着读 · 安息的主线：从第七日到神的子民的安息', en: "Next · The rest thread: from the seventh day to the rest of God's people" } },
  ],
  'new/65-waiting-on-god': [
    { id: 'new/47-hope', reason: { zh: '背景 · 盼望：灵魂的锚', en: "Background · Hope: an anchor for the soul" } },
    { id: 'new/50-grief', reason: { zh: '接着读 · 失去亲人的时候', en: "Next · When someone you love dies" } },
    { id: 'new/19-making-decisions', reason: { zh: '相关一课 · 怎样做决定：寻求神的带领', en: "Related lesson · Making decisions: seeking God's leading" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'curious/61-habakkuk', reason: { zh: '相关一课 · 哈巴谷：一个向神抱怨、最后歌唱的先知', en: "Related lesson · Habakkuk: a prophet who complained to God and ended up singing" } },
    { id: 'deeper/348-psalm-40', reason: { zh: '读深一点 · 读诗篇 40 篇：他从祸坑里把我拉上来', en: "Going deeper · Reading Psalm 40: he brought me up out of a horrible pit" } },
  ],
  'curious/66-timothy': [
    { id: 'curious/24-paul', reason: { zh: '背景 · 保罗：从逼迫教会的人到使徒', en: "Background · Paul: from persecutor of the church to apostle" } },
    { id: 'deeper/84-guide-pastoral-epistles', reason: { zh: '读深一点 · 逐卷导读：提摩太前后书和提多书', en: "Going deeper · Book guide: 1 and 2 Timothy and Titus" } },
    { id: 'deeper/134-walking-with-a-new-believer', reason: { zh: '动手做 · 陪伴一位初信的人：一对一的门徒训练', en: "Try it · Walking with a new believer: one-to-one discipleship" } },
    { id: 'new/36-reading-and-praying-at-home', reason: { zh: '动手做 · 在家里一起读经祷告', en: "Try it · Reading the Bible and praying together at home" } },
    { id: 'curious/71-philippi', reason: { zh: '接着读 · 腓立比：一个城里的三个人', en: "Next · Philippi: three people in one city" } },
    { id: 'deeper/318-raising-new-leaders', reason: { zh: '动手做 · 培养接班的人：摩西和约书亚，以利亚和以利沙，保罗和提摩太', en: "Try it · Raising up new leaders: Moses and Joshua, Elijah and Elisha, Paul and Timothy" } },
  ],
  'deeper/155-reading-in-context': [
    { id: 'new/01-reading-every-day', reason: { zh: '入门 · 怎样开始每天读一点圣经（观察 · 解释 · 应用）', en: "First look · How to read a little every day (observe, interpret, apply)" } },
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '接着读 · 怎样读旧约的叙事和律法', en: "Next · How to read Old Testament narrative and law" } },
    { id: 'curious/46-jeremiah', reason: { zh: '相关一课 · 耶利米：流泪的先知和新约的应许', en: "Related lesson · Jeremiah: the weeping prophet and the promise of a new covenant" } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '读深一点 · 原文和工具书：不懂希伯来文、希腊文也能用的方法', en: "Going deeper · Original languages and tools" } },
    { id: 'deeper/187-how-the-nt-quotes-the-ot', reason: { zh: '相关一课 · 新约怎样引用旧约：应验、模式和鉴戒', en: "Related lesson · How the New Testament quotes the Old: fulfilment, pattern, and example" } },
  ],
  'seeking/45-did-early-christians-worship-jesus': [
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '背景 · 耶稣自己说他是谁？', en: "Background · Who did Jesus say he was?" } },
    { id: 'seeking/40-did-constantine-choose-the-bible', reason: { zh: '相关问题 · 新约的书卷是君士坦丁定的吗？', en: "Related question · Did Constantine decide which books are in the New Testament?" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '接着想 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Thinking further · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Who is Jesus? Truly God and truly human" } },
    { id: 'deeper/66-early-christians-under-rome', reason: { zh: '背景 · 罗马帝国里的早期基督徒：逼迫、殉道和爱邻舍', en: "Background · Early Christians in the Roman Empire: persecution, martyrdom, and love of neighbour" } },
    { id: 'seeking/55-did-paul-invent-christianity', reason: { zh: '相关问题 · 基督教是保罗发明的吗？', en: "Related question · Did Paul invent Christianity?" } },
  ],
  'curious/67-ezekiel': [
    { id: 'curious/61-habakkuk', reason: { zh: '接着读 · 哈巴谷：一个向神抱怨、最后歌唱的先知', en: "Next · Habakkuk: a prophet who complained to God and ended up singing" } },
    { id: 'deeper/89-guide-ezekiel', reason: { zh: '读深一点 · 逐卷导读：以西结书', en: "Going deeper · Book guide: Ezekiel" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
    { id: 'deeper/106-exile-and-homecoming', reason: { zh: '相关一课 · 离家和回家：从伊甸园东边到新耶路撒冷', en: "Related lesson · Exile and homecoming: from east of Eden to the new Jerusalem" } },
  ],
  'curious/68-hezekiah-and-josiah': [
    { id: 'curious/11-kings-prophets-exile', reason: { zh: '背景 · 君王、先知和被掳：以色列在等什么？', en: "Background · Kings, prophets, and exile: what was Israel waiting for?" } },
    { id: 'deeper/91-guide-kings', reason: { zh: '读深一点 · 逐卷导读：列王纪', en: "Going deeper · Book guide: Kings" } },
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 历史与考古能说明什么、不能说明什么', en: "Checking the evidence · What history and archaeology can and cannot show" } },
    { id: 'curious/100-manasseh', reason: { zh: '接着读 · 玛拿西：最坏的王也能悔改吗？', en: "Next · Manasseh: can even the worst king repent?" } },
  ],
  'seeking/46-what-does-born-again-mean': [
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '背景 · “信”是什么意思？', en: "Background · What does it mean to \"believe\"?" } },
    { id: 'seeking/21-how-do-i-become-a-christian', reason: { zh: '接着想 · 怎样才算信了？', en: "Thinking further · How does someone become a Christian?" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '读深一点 · 洗礼和圣餐：各传统的理解', en: "Going deeper · Baptism and the Lord's Supper across the traditions" } },
    { id: 'curious/18-people-jesus-met', reason: { zh: '相关一课 · 耶稣遇见的三个人', en: "Related lesson · Three people Jesus met" } },
  ],
  'deeper/156-pontius-pilate': [
    { id: 'deeper/138-the-herods', reason: { zh: '背景 · 新约里的几个希律', en: "Background · The Herods of the New Testament" } },
    { id: 'deeper/109-the-cross-in-the-roman-world', reason: { zh: '相关一课 · 十字架在罗马世界里意味着什么', en: "Related lesson · What the cross meant in the Roman world" } },
    { id: 'curious/12-why-the-cross', reason: { zh: '相关一课 · 耶稣为什么死在十字架上？', en: "Related lesson · Why did Jesus die on a cross?" } },
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 历史与考古能说明什么、不能说明什么', en: "Checking the evidence · What history and archaeology can and cannot show" } },
    { id: 'deeper/256-centurions', reason: { zh: '接着读 · 百夫长：新约里的罗马军官', en: "Next · Centurions: Roman officers in the New Testament" } },
    { id: 'deeper/334-the-council', reason: { zh: '背景 · 公会：审问耶稣和使徒的议会', en: "Background · The council: the assembly that questioned Jesus and the apostles" } },
  ],
  'deeper/157-the-questions-jesus-asked': [
    { id: 'deeper/04-leading-a-study', reason: { zh: '背景 · 怎样带一次尊重经文、也尊重人的查经', en: "Background · How to lead a Bible study that respects both the text and the people" } },
    { id: 'deeper/13-hard-moments-in-a-group', reason: { zh: '接着读 · 小组里遇到难处时怎么办', en: "Next · Handling hard moments in a small group" } },
    { id: 'deeper/151-walking-with-doubters', reason: { zh: '相关一课 · 陪伴有疑问的人', en: "Related lesson · Walking with people who have doubts" } },
    { id: 'curious/59-after-the-resurrection', reason: { zh: '相关一课 · 复活以后的相遇：以马忤斯、多马和加利利海边', en: "Related lesson · Meetings after the resurrection: Emmaus, Thomas, and the Sea of Galilee" } },
  ],
  'curious/69-rahab': [
    { id: 'curious/26-the-promised-land', reason: { zh: '背景 · 进入应许之地：约书亚、士师和路得', en: "Background · Into the promised land: Joshua, the judges, and Ruth" } },
    { id: 'deeper/141-reading-genealogies', reason: { zh: '读深一点 · 怎样读圣经里的家谱', en: "Going deeper · How to read the genealogies in the Bible" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '读深一点 · 说话的伦理：诚实、传闲话和舌头', en: "Going deeper · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'curious/170-achan', reason: { zh: '接着读 · 亚干：藏在帐棚里的东西和“指望的门”', en: "Next · Achan: what was hidden in the tent, and “a door of hope”" } },
  ],
  'new/66-evening-review': [
    { id: 'new/62-reading-the-whole-bible', reason: { zh: '接着读 · 读完整本圣经：几种读经计划', en: "Next · Reading the whole Bible: several reading plans" } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
    { id: 'new/39-giving-thanks', reason: { zh: '相关一课 · 感恩：不可忘记他的一切恩惠', en: "Related lesson · Giving thanks: do not forget all his benefits" } },
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
    { id: 'deeper/147-confession-across-traditions', reason: { zh: '读深一点 · 认罪：各传统怎样做', en: "Going deeper · Confession: how the traditions practise it" } },
  ],
  'deeper/158-keeping-your-word': [
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '背景 · 说话的伦理：诚实、传闲话和舌头', en: "Background · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '入门 · 登山宝训：一段一段读马太福音 5–7 章', en: "First look · The Sermon on the Mount: reading Matthew 5–7 section by section" } },
    { id: 'deeper/131-the-anabaptists', reason: { zh: '相关一课 · 重洗派：宗教改革里的另一支', en: "Related lesson · The Anabaptists: another branch of the Reformation" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '接着读 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Next · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
  ],
  'curious/70-parables-of-the-kingdom': [
    { id: 'curious/07-what-jesus-taught', reason: { zh: '背景 · 耶稣教导了什么：登山宝训与比喻', en: "Background · What Jesus taught: the Sermon on the Mount and parables" } },
    { id: 'deeper/05-kingdom-of-god', reason: { zh: '读深一点 · 神的国：从旧约的盼望到“已经”和“还没有”', en: "Going deeper · The kingdom of God: from Old Testament hope to “already” and “not yet”" } },
    { id: 'deeper/60-reading-the-parables', reason: { zh: '读深一点 · 怎样读耶稣的比喻', en: "Going deeper · How to read Jesus' parables" } },
    { id: 'deeper/124-the-farming-year', reason: { zh: '背景 · 农夫的一年：圣经里的耕种和收割', en: "Background · The farmer's year: sowing and harvest in the Bible" } },
    { id: 'curious/161-the-great-banquet', reason: { zh: '接着读 · 大筵席的比喻：“请来吧！样样都齐备了”', en: "Next · The parable of the great banquet: “Come, for everything is ready now”" } },
  ],
  'new/67-fortune-and-luck': [
    { id: 'new/35-honouring-ancestors', reason: { zh: '背景 · 清明、春节和祭祖：信徒怎样尊敬祖先', en: "Background · Qingming, New Year, and ancestral rites: how believers honour their ancestors" } },
    { id: 'new/19-making-decisions', reason: { zh: '动手做 · 怎样做决定：寻求神的带领', en: "Try it · Making decisions: seeking God's leading" } },
    { id: 'deeper/121-providence', reason: { zh: '读深一点 · 神的护理：神怎样托住并引导万事', en: "Going deeper · Providence: how God upholds and guides all things" } },
    { id: 'deeper/128-angels-and-spiritual-powers', reason: { zh: '读深一点 · 天使、魔鬼和属灵的争战：圣经说了什么', en: "Going deeper · Angels, the devil, and spiritual warfare: what the Bible says" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '相关一课 · 忧虑的时候', en: "Related lesson · When you are anxious" } },
  ],
  'deeper/159-sacraments-across-traditions': [
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '背景 · 洗礼和圣餐：各传统的理解', en: "Background · Baptism and the Lord's Supper across the traditions" } },
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '背景 · 天主教、东正教和新教：三大传统概览', en: "Background · Catholic, Orthodox, and Protestant: an overview of the three great traditions" } },
    { id: 'deeper/147-confession-across-traditions', reason: { zh: '相关一课 · 认罪：各传统怎样做', en: "Related lesson · Confession: how the traditions practise it" } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '入门 · 洗礼、圣餐与教会生活', en: "First look · Baptism, Communion, and life in the church" } },
    { id: 'deeper/40-spiritual-gifts-today', reason: { zh: '接着读 · 属灵恩赐今天还有吗？方言、预言和医病', en: "Next · Are the spiritual gifts still given today? Tongues, prophecy, and healing" } },
  ],
  'deeper/160-the-rest-thread': [
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day: how Christians keep the fourth commandment" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '动手做 · 停下来：安息、休息和睡觉', en: "Try it · Stopping: Sabbath, rest, and sleep" } },
    { id: 'deeper/28-guide-hebrews', reason: { zh: '读深一点 · 逐卷导读：希伯来书', en: "Going deeper · Book guide: Hebrews" } },
    { id: 'deeper/150-the-wilderness-thread', reason: { zh: '相关一课 · 旷野主线：试验、供应和相遇的地方', en: "Related lesson · The wilderness thread: a place of testing, provision, and meeting" } },
    { id: 'deeper/163-the-firstborn-thread', reason: { zh: '接着读 · 长子的主线：从“以色列是我的长子”到“诸长子之会”', en: "Next · The firstborn thread: from “Israel is my firstborn” to “the assembly of the firstborn”" } },
  ],
  'curious/71-philippi': [
    { id: 'deeper/70-guide-philippians', reason: { zh: '读深一点 · 逐卷导读：腓立比书', en: "Going deeper · Book guide: Philippians" } },
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
    { id: 'new/67-fortune-and-luck', reason: { zh: '相关一课 · 算命、风水和运气：信徒怎样看', en: "Related lesson · Fortune-telling, feng shui, and luck: how believers see them" } },
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
    { id: 'curious/127-thessalonica-and-berea', reason: { zh: '接着读 · 帖撒罗尼迦和庇哩亚：天天考查圣经', en: "Next · Thessalonica and Berea: examining the Scriptures daily" } },
  ],
  'new/68-praying-for-leaders': [
    { id: 'new/56-disagreeing-in-love', reason: { zh: '接着读 · 在次要的事上意见不同：罗马书 14 章', en: "Next · Disagreeing on secondary matters: Romans 14" } },
    { id: 'new/52-praying-for-others', reason: { zh: '背景 · 为别人祷告', en: "Background · Praying for others" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'deeper/42-church-government', reason: { zh: '读深一点 · 教会怎样治理：主教制、长老制和会众制', en: "Going deeper · How churches are governed: episcopal, presbyterian, and congregational" } },
  ],
  'curious/72-david-and-jonathan': [
    { id: 'curious/41-samuel-and-saul', reason: { zh: '背景 · 撒母耳和扫罗：以色列要一个王', en: "Background · Samuel and Saul: Israel asks for a king" } },
    { id: 'new/43-friendship', reason: { zh: '动手做 · 朋友：圣经怎样讲友谊', en: "Try it · Friends: what the Bible says about friendship" } },
    { id: 'deeper/81-guide-samuel', reason: { zh: '读深一点 · 逐卷导读：撒母耳记', en: "Going deeper · Book guide: Samuel" } },
    { id: 'curious/154-david-spares-saul', reason: { zh: '接着读 · 大卫在洞里：饶了要杀他的扫罗', en: "Next · David in the cave: sparing the king who wanted him dead" } },
  ],
  'deeper/161-the-cappadocians': [
    { id: 'deeper/153-chrysostom', reason: { zh: '接着读 · 金口约翰：讲道的人和穷人的朋友', en: "Next · John Chrysostom: preacher and friend of the poor" } },
    { id: 'deeper/145-athanasius', reason: { zh: '背景 · 亚他那修：五次被流放的主教', en: "Background · Athanasius: the bishop exiled five times" } },
    { id: 'new/09-one-god-three-persons', reason: { zh: '相关一课 · 一位神，三个位格：怎样理解三位一体', en: "Related lesson · One God in three persons: understanding the Trinity" } },
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '读深一点 · 早期教会和信经：教会怎样说清楚“耶稣是谁”', en: "Going deeper · The early church and the creeds: how the church put “who Jesus is” into words" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
  ],
  'new/69-praying-aloud': [
    { id: 'new/02-learning-to-pray', reason: { zh: '背景 · 怎样祷告：从耶稣教的主祷文开始', en: "Background · How to pray, starting with the Lord's Prayer" } },
    { id: 'new/29-small-groups', reason: { zh: '相关一课 · 小组和团契：在几个人中间成长', en: "Related lesson · Small groups and fellowship: growing among a few" } },
    { id: 'deeper/58-leading-prayer-together', reason: { zh: '读深一点 · 怎样带领大家一起祷告', en: "Going deeper · How to lead a group in prayer" } },
    { id: 'new/78-short-prayers', reason: { zh: '接着读 · 简短的祷告：“主啊，救我！”', en: "Next · Short prayers: “Lord, save me!”" } },
  ],
  'curious/73-jerusalem-council': [
    { id: 'curious/66-timothy', reason: { zh: '接着读 · 提摩太：年轻的同工', en: "Next · Timothy: a young co-worker" } },
    { id: 'deeper/68-guide-galatians', reason: { zh: '读深一点 · 逐卷导读：加拉太书', en: "Going deeper · Book guide: Galatians" } },
    { id: 'new/56-disagreeing-in-love', reason: { zh: '相关一课 · 在次要的事上意见不同：罗马书 14 章', en: "Related lesson · Disagreeing on secondary matters: Romans 14" } },
    { id: 'seeking/12-grace', reason: { zh: '背景 · 恩典：为什么得救不能靠自己挣？', en: "Background · Grace: why salvation can't be earned" } },
    { id: 'curious/64-amos-and-micah', reason: { zh: '相关一课 · 阿摩司和弥迦：神向你所要的是什么', en: "Related lesson · Amos and Micah: what God requires of you" } },
  ],
  'new/70-using-time': [
    { id: 'new/42-rest-and-sabbath', reason: { zh: '接着读 · 停下来：安息、休息和睡觉', en: "Next · Stopping: Sabbath, rest, and sleep" } },
    { id: 'new/18-work-and-study', reason: { zh: '背景 · 工作和学业也是事奉', en: "Background · Work and study are service too" } },
    { id: 'new/53-phones-and-screens', reason: { zh: '相关一课 · 手机和网络：在屏幕前跟随耶稣', en: "Related lesson · Phones and the internet: following Jesus in front of a screen" } },
    { id: 'deeper/160-the-rest-thread', reason: { zh: '读深一点 · 安息的主线：从第七日到神的子民的安息', en: "Going deeper · The rest thread: from the seventh day to the rest of God's people" } },
  ],
  'deeper/162-the-resurrection-of-the-body': [
    { id: 'new/14-forgiveness-resurrection-and-life-everlasting', reason: { zh: '入门 · 我信罪得赦免，我信身体复活，我信永生', en: "First look · I believe in the forgiveness of sins, the resurrection of the body, and the life everlasting" } },
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '相关问题 · 人死了以后会怎样？', en: "Related question · What happens after we die?" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '想查证 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Checking the evidence · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'deeper/67-guide-1-corinthians', reason: { zh: '读深一点 · 逐卷导读：哥林多前书', en: "Going deeper · Book guide: 1 Corinthians" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/165-how-god-reveals-himself', reason: { zh: '接着读 · 神怎样让人认识他：受造之物、良心、圣经和基督', en: "Next · How God makes himself known: creation, conscience, Scripture, and Christ" } },
    { id: 'deeper/463-1-corinthians-15', reason: { zh: '相关一课 · 读哥林多前书 15 章：基督已经从死里复活', en: "Related lesson · Reading 1 Corinthians 15: Christ has been raised from the dead" } },
  ],
  'seeking/47-polygamy-in-the-old-testament': [
    { id: 'seeking/38-why-animal-sacrifices', reason: { zh: '接着想 · 旧约为什么要杀动物献祭？', en: "Thinking further · Why did the Old Testament require animal sacrifices?" } },
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '读深一点 · 怎样读旧约的叙事和律法', en: "Going deeper · How to read Old Testament narrative and law" } },
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
    { id: 'deeper/35-marriage-divorce-remarriage', reason: { zh: '读深一点 · 婚姻、离婚和再婚：各传统的教导', en: "Going deeper · Marriage, divorce, and remarriage: what the traditions teach" } },
    { id: 'curious/39-jacob', reason: { zh: '相关一课 · 雅各：抓住脚跟的人，后来叫以色列', en: "Related lesson · Jacob: the heel-grabber who became Israel" } },
    { id: 'seeking/64-how-does-the-bible-see-women', reason: { zh: '接着读 · 圣经轻看女性吗？', en: "Next · Does the Bible look down on women?" } },
  ],
  'curious/74-wilderness-years': [
    { id: 'deeper/97-guide-numbers', reason: { zh: '读深一点 · 逐卷导读：民数记', en: "Going deeper · Book guide: Numbers" } },
    { id: 'deeper/150-the-wilderness-thread', reason: { zh: '读深一点 · 旷野主线：试验、供应和相遇的地方', en: "Going deeper · The wilderness thread: a place of testing, provision, and meeting" } },
    { id: 'seeking/46-what-does-born-again-mean', reason: { zh: '相关问题 · “重生”是什么意思？', en: "Related question · What does “born again” mean?" } },
    { id: 'deeper/354-the-wilderness-thread', reason: { zh: '读深一点 · 旷野的主线：从夏甲的水泉到“在旷野预备耶和华的路”', en: "Going deeper · The wilderness thread: from Hagar's spring to “Prepare the way of Yahweh in the wilderness”" } },
    { id: 'curious/171-korah', reason: { zh: '接着读 · 可拉的背叛，和后来写诗的可拉后裔', en: "Next · Korah's rebellion, and the sons of Korah who later wrote psalms" } },
  ],
  'curious/75-joel': [
    { id: 'curious/46-jeremiah', reason: { zh: '接着读 · 耶利米：流泪的先知和新约的应许', en: "Next · Jeremiah: the weeping prophet and the promise of a new covenant" } },
    { id: 'curious/14-the-church-begins', reason: { zh: '相关一课 · 从耶路撒冷到地极：教会是怎样开始的', en: "Related lesson · From Jerusalem to the ends of the earth: how the church began" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve Minor Prophets" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '读深一点 · 圣灵：从创造到五旬节', en: "Going deeper · The Holy Spirit: from creation to Pentecost" } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '相关问题 · “悔改”是什么意思？', en: "Related question · What does “repent” mean?" } },
  ],
  'new/71-preparing-for-communion': [
    { id: 'new/05-baptism-and-communion', reason: { zh: '背景 · 洗礼、圣餐与教会生活', en: "Background · Baptism, Communion, and life in the church" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '读深一点 · 洗礼和圣餐：各传统的理解', en: "Going deeper · Baptism and the Lord's Supper across the traditions" } },
    { id: 'new/38-conflict-in-church', reason: { zh: '相关一课 · 教会里有矛盾的时候', en: "Related lesson · When there is conflict in the church" } },
    { id: 'new/66-evening-review', reason: { zh: '动手做 · 一天结束的时候：感恩、省察和交托', en: "Try it · At the end of the day: thanks, reflection, and rest" } },
    { id: 'new/10-finding-a-church', reason: { zh: '接着读 · 怎样找一间教会，并在那里扎根', en: "Next · How to find a church and put down roots" } },
  ],
  'deeper/163-the-firstborn-thread': [
    { id: 'deeper/137-adoption', reason: { zh: '读深一点 · 得儿子的名分：成为神的儿女', en: "Going deeper · Adoption: becoming children of God" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '相关一课 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Related lesson · The lamb thread" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '相关一课 · 出埃及：贯穿全本圣经的救赎图画', en: "Related lesson · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'curious/39-jacob', reason: { zh: '入门 · 雅各：抓住脚跟的人，后来叫以色列', en: "First look · Jacob: the heel-grabber who became Israel" } },
    { id: 'deeper/166-the-cup-thread', reason: { zh: '接着读 · 杯的主线：从“福杯满溢”到“新约的杯”', en: "Next · The cup thread: from “my cup runs over” to “the cup of the new covenant”" } },
  ],
  'new/72-when-you-are-ill': [
    { id: 'new/20-when-suffering-comes', reason: { zh: '背景 · 受苦的时候', en: "Background · When suffering comes" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'deeper/40-spiritual-gifts-today', reason: { zh: '读深一点 · 属灵恩赐今天还有吗？方言、预言和医病', en: "Going deeper · Are the spiritual gifts still given today? Tongues, prophecy, and healing" } },
    { id: 'curious/60-the-man-born-blind', reason: { zh: '相关一课 · 生来瞎眼的人：从看不见到看见', en: "Related lesson · The man born blind: from blindness to sight" } },
    { id: 'deeper/185-mary-stone-and-ida-kahn', reason: { zh: '相关一课 · 石美玉和康成：九江的两位女医生', en: "Related lesson · Mary Stone and Ida Kahn: two women doctors from Jiujiang" } },
    { id: 'curious/103-jairus-and-the-woman', reason: { zh: '相关一课 · 睚鲁的女儿和患血漏的女人：路上被打断的神迹', en: "Related lesson · Jairus's daughter and the woman who touched his cloak: an interrupted miracle" } },
    { id: 'new/89-growing-old', reason: { zh: '接着读 · 年老的时候：神说“我仍怀搋”', en: "Next · Growing old: God says, “I will carry you”" } },
    { id: 'new/91-caregiving', reason: { zh: '相关一课 · 照顾家人的时候：担当重担，也让别人帮你担', en: "Related lesson · When you are caring for family: bearing burdens, and letting others help" } },
    { id: 'seeking/67-why-not-heal-everyone', reason: { zh: '相关问题 · 神既然能医治，为什么没有医好每一个人？', en: "Related question · If God can heal, why doesn't he heal everyone?" } },
    { id: 'deeper/351-illness-and-healing', reason: { zh: '背景 · 圣经时代的疾病和医治：医生、膏油和“大麻风”', en: "Background · Illness and healing in Bible times: physicians, oil, and “leprosy”" } },
  ],
  'curious/76-the-throne-and-the-lamb': [
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '接着读 · 故事的结局：新天新地', en: "Next · How the story ends: a new heaven and a new earth" } },
    { id: 'deeper/10-reading-revelation', reason: { zh: '读深一点 · 怎样读启示录', en: "Going deeper · How to read Revelation" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '读深一点 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Going deeper · The lamb thread" } },
    { id: 'new/46-singing-together', reason: { zh: '动手做 · 为什么唱诗：一起歌唱的信仰', en: "Try it · Why we sing: a faith that sings together" } },
    { id: 'seeking/37-why-does-god-want-worship', reason: { zh: '相关问题 · 神为什么要人敬拜他？', en: "Related question · Why does God want to be worshipped?" } },
  ],
  'deeper/164-the-poor-and-the-stranger': [
    { id: 'deeper/143-creation-and-stewardship', reason: { zh: '接着读 · 受造的世界：管理、看守和顾惜', en: "Next · The created world: rule, keeping, and care" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'curious/38-ruth', reason: { zh: '入门 · 路得：外族寡妇和大卫的家谱', en: "First look · Ruth: a foreign widow in David's family tree" } },
    { id: 'curious/64-amos-and-micah', reason: { zh: '相关一课 · 阿摩司和弥迦：神向你所要的是什么', en: "Related lesson · Amos and Micah: what God requires of you" } },
    { id: 'deeper/124-the-farming-year', reason: { zh: '背景 · 农夫的一年：圣经里的耕种和收割', en: "Background · The farmer's year: sowing and harvest in the Bible" } },
    { id: 'deeper/310-prejudice-and-partiality', reason: { zh: '相关一课 · 偏见和偏待人：在基督里合而为一', en: "Related lesson · Prejudice and partiality: made one in Christ" } },
  ],
  'new/73-where-worth-comes-from': [
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
    { id: 'deeper/103-the-image-thread', reason: { zh: '读深一点 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Going deeper · The image thread: from “in God's image” to “transformed into the same image”" } },
    { id: 'seeking/31-what-is-life-for', reason: { zh: '相关问题 · 人活着是为了什么？', en: "Related question · What is life for?" } },
    { id: 'new/53-phones-and-screens', reason: { zh: '相关一课 · 手机和网络：在屏幕前跟随耶稣', en: "Related lesson · Phones and the internet: following Jesus in front of a screen" } },
    { id: 'new/75-inside-and-outside', reason: { zh: '接着读 · 表里如一：人前和暗中一样', en: "Next · The same inside and out: in public and in secret" } },
    { id: 'new/106-when-plans-fail', reason: { zh: '相关一课 · 考试没考好、计划失败的时候', en: "Related lesson · When an exam goes badly or a plan falls through" } },
    { id: 'new/121-caring-for-the-body', reason: { zh: '相关一课 · 身体是圣灵的殿：照顾身体，也不被外貌捆绑', en: "Related lesson · The body is a temple of the Holy Spirit: caring for the body without being ruled by appearance" } },
  ],
  'curious/77-lazarus': [
    { id: 'curious/53-i-am-sayings', reason: { zh: '相关一课 · 耶稣说“我是……”：约翰福音里的七句话', en: "Related lesson · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'deeper/26-guide-john', reason: { zh: '读深一点 · 逐卷导读：约翰福音', en: "Going deeper · Book guide: John" } },
    { id: 'curious/92-mary-and-martha', reason: { zh: '接着读 · 马大和马利亚：忙着伺候和坐在脚前', en: "Next · Martha and Mary: busy serving and sitting at his feet" } },
  ],
  'seeking/48-why-do-the-wicked-prosper': [
    { id: 'seeking/39-the-unforgivable-sin', reason: { zh: '接着想 · 什么是“不得赦免的罪”？我会不会犯了？', en: "Thinking further · What is the “unforgivable sin”? Could I have committed it?" } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '背景 · 如果神是良善的，为什么有苦难？', en: "Background · If God is good, why is there suffering?" } },
    { id: 'curious/61-habakkuk', reason: { zh: '相关一课 · 哈巴谷：一个向神抱怨、最后歌唱的先知', en: "Related lesson · Habakkuk: a prophet who complained to God and ended up singing" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'deeper/152-the-wrath-of-god', reason: { zh: '读深一点 · 神的忿怒：慈爱的神为什么会发怒？', en: "Going deeper · The wrath of God: why would a loving God be angry?" } },
    { id: 'deeper/328-psalm-37', reason: { zh: '读深一点 · 读诗篇 37 篇：不要心怀不平，当将你的事交托耶和华', en: "Going deeper · Reading Psalm 37: don't fret; commit your way to Yahweh" } },
  ],
  'new/74-when-reading-feels-dry': [
    { id: 'new/01-reading-every-day', reason: { zh: '背景 · 怎样开始每天读一点圣经（观察 · 解释 · 应用）', en: "Background · How to read a little every day (observe, interpret, apply)" } },
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
    { id: 'deeper/139-reading-scripture-aloud', reason: { zh: '动手做 · 在聚会中读经：怎样把圣经念给大家听', en: "Try it · Reading Scripture aloud: how to read the Bible to a gathering" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑、受试探的时候', en: "Related lesson · When doubts and temptations come" } },
    { id: 'new/98-when-you-dont-understand', reason: { zh: '相关一课 · 读经遇到看不懂的地方，怎么办？', en: "Related lesson · What to do when you don't understand a passage" } },
  ],
  'curious/78-nahum': [
    { id: 'curious/57-hosea', reason: { zh: '接着读 · 何西阿：不肯放手的爱', en: "Next · Hosea: a love that will not let go" } },
    { id: 'curious/28-jonah', reason: { zh: '背景 · 约拿：一个不愿意去的先知', en: "Background · Jonah: the prophet who did not want to go" } },
    { id: 'deeper/152-the-wrath-of-god', reason: { zh: '读深一点 · 神的忿怒：慈爱的神为什么会发怒？', en: "Going deeper · The wrath of God: why would a loving God be angry?" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve Minor Prophets" } },
    { id: 'seeking/48-why-do-the-wicked-prosper', reason: { zh: '相关问题 · 为什么恶人亨通，好人受苦？', en: "Related question · Why do the wicked prosper while good people suffer?" } },
  ],
  'curious/79-obadiah': [
    { id: 'curious/67-ezekiel', reason: { zh: '接着读 · 以西结：被掳之地的异象和枯骨复活', en: "Next · Ezekiel: visions in exile and dry bones that live" } },
    { id: 'curious/39-jacob', reason: { zh: '背景 · 雅各：抓住脚跟的人，后来叫以色列', en: "Background · Jacob: the heel-grabber who became Israel" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'curious/65-the-good-samaritan', reason: { zh: '相关一课 · 好撒马利亚人的比喻：谁是我的邻舍？', en: "Related lesson · The parable of the Good Samaritan: who is my neighbour?" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve Minor Prophets" } },
  ],
  'curious/80-zephaniah': [
    { id: 'curious/28-jonah', reason: { zh: '接着读 · 约拿：一个不愿意去的先知', en: "Next · Jonah: the prophet who did not want to go" } },
    { id: 'curious/68-hezekiah-and-josiah', reason: { zh: '背景 · 希西家和约西亚：两位归向神的王', en: "Background · Hezekiah and Josiah: two kings who turned to God" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve Minor Prophets" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
  ],
  'curious/81-haggai-zechariah-malachi': [
    { id: 'curious/48-the-return', reason: { zh: '背景 · 回到耶路撒冷：重建圣殿、城墙和信仰', en: "Background · Returning to Jerusalem: rebuilding the temple, the walls, and faith" } },
    { id: 'curious/37-john-the-baptist', reason: { zh: '接着读 · 施洗约翰：为耶稣预备道路的人', en: "Next · John the Baptist: the one who prepared the way for Jesus" } },
    { id: 'curious/20-the-last-week', reason: { zh: '相关一课 · 耶稣的最后一周：从进城到空坟墓', en: "Related lesson · The last week of Jesus: from the entry to the empty tomb" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '读深一点 · 逐卷导读：十二小先知书', en: "Going deeper · Book guide: the Twelve Minor Prophets" } },
    { id: 'deeper/03-second-temple-world', reason: { zh: '读深一点 · 新约背后的第二圣殿与罗马世界', en: "Going deeper · The Second Temple and Roman world behind the New Testament" } },
  ],
  'new/75-inside-and-outside': [
    { id: 'new/60-love', reason: { zh: '接着读 · 爱是恒久忍耐：读哥林多前书 13 章', en: "Next · Love is patient: reading 1 Corinthians 13" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'new/66-evening-review', reason: { zh: '动手做 · 一天结束的时候：感恩、省察和交托', en: "Try it · At the end of the day: thanks, reflection, and rest" } },
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '背景 · 登山宝训：一段一段读马太福音 5–7 章', en: "Background · The Sermon on the Mount: reading Matthew 5–7 section by section" } },
    { id: 'new/53-phones-and-screens', reason: { zh: '相关一课 · 手机和网络：在屏幕前跟随耶稣', en: "Related lesson · Phones and the internet: following Jesus in front of a screen" } },
    { id: 'curious/110-ananias-and-sapphira', reason: { zh: '相关一课 · 亚拿尼亚和撒非喇：在奉献上说谎', en: "Related lesson · Ananias and Sapphira: lying about a gift" } },
  ],
  'deeper/165-how-god-reveals-himself': [
    { id: 'seeking/03-does-god-exist', reason: { zh: '入门 · 有神吗？可以从哪里开始想这个问题', en: "First look · Does God exist? Where to start thinking about it" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典：各传统怎样看', en: "Going deeper · Inspiration, authority, and canon: how the traditions see Scripture" } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: "Going deeper · How to read the Old Testament through Christ" } },
    { id: 'seeking/44-those-who-never-heard', reason: { zh: '相关问题 · 从来没有听过福音的人会怎样？', en: "Related question · What about people who never heard the gospel?" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
  ],
  'new/76-preparing-for-baptism': [
    { id: 'new/71-preparing-for-communion', reason: { zh: '接着读 · 领圣餐以前：怎样预备自己', en: "Next · Before communion: how to prepare yourself" } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '背景 · 洗礼、圣餐与教会生活', en: "Background · Baptism, Communion, and life in the church" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '读深一点 · 洗礼和圣餐：各传统的理解', en: "Going deeper · Baptism and the Lord's Supper across the traditions" } },
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '相关问题 · 家人不理解怎么办？', en: "Related question · What if my family does not understand?" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '读深一点 · 在基督里：与基督联合', en: "Going deeper · In Christ: union with Christ" } },
  ],
  'deeper/166-the-cup-thread': [
    { id: 'deeper/118-the-bread-thread', reason: { zh: '相关一课 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Related lesson · The bread thread: from manna in the wilderness to “the bread of life”" } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '背景 · 圣约主线：从挪亚、亚伯拉罕、西奈、大卫到新约', en: "Background · The Covenant Thread: Noah, Abraham, Sinai, David, and the New Covenant" } },
    { id: 'new/71-preparing-for-communion', reason: { zh: '动手做 · 领圣餐以前：怎样预备自己', en: "Try it · Before communion: how to prepare yourself" } },
    { id: 'curious/20-the-last-week', reason: { zh: '入门 · 耶稣的最后一周：从进城到空坟墓', en: "First look · The last week of Jesus: from the entry to the empty tomb" } },
    { id: 'deeper/172-the-vine-thread', reason: { zh: '接着读 · 葡萄树的主线：从“葡萄园之歌”到“我是真葡萄树”', en: "Next · The vine thread: from “the song of the vineyard” to “I am the true vine”" } },
    { id: 'curious/141-gethsemane', reason: { zh: '相关一课 · 客西马尼园：“愿你的意旨成全”', en: "Related lesson · Gethsemane: “your desire be done”" } },
  ],
  'deeper/167-irenaeus': [
    { id: 'deeper/66-early-christians-under-rome', reason: { zh: '接着读 · 罗马帝国里的早期基督徒：逼迫、殉道和爱邻舍', en: "Next · Early Christians in the Roman Empire: persecution, martyrdom, and love of neighbour" } },
    { id: 'deeper/120-the-apostolic-fathers', reason: { zh: '背景 · 使徒之后的第一代：革利免、伊格纳修、坡旅甲和游斯丁', en: "Background · The generation after the apostles: Clement, Ignatius, Polycarp, and Justin" } },
    { id: 'seeking/10-four-gospels', reason: { zh: '相关问题 · 为什么有四本福音书？它们说法不一样怎么办？', en: "Related question · Why are there four Gospels? Why four Gospels, and what about the differences?" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish? Views from church history" } },
  ],
  'new/77-making-amends': [
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'new/06-when-i-fail', reason: { zh: '背景 · 信主以后又犯错了，怎么办？', en: "Background · What if I fail after coming to faith?" } },
    { id: 'new/38-conflict-in-church', reason: { zh: '相关一课 · 教会里有矛盾的时候', en: "Related lesson · When there is conflict in the church" } },
    { id: 'curious/19-the-lost-son', reason: { zh: '入门 · 浪子的比喻：一位父亲和两个儿子', en: "First look · The parable of the lost son: a father and two sons" } },
    { id: 'new/118-receiving-criticism', reason: { zh: '相关一课 · 被批评的时候：受教的心，也不被话压垮', en: "Related lesson · When you are criticized: a teachable heart that is not crushed" } },
  ],
  'curious/82-balaam': [
    { id: 'curious/26-the-promised-land', reason: { zh: '接着读 · 进入应许之地：约书亚、士师和路得', en: "Next · Into the promised land: Joshua, the judges, and Ruth" } },
    { id: 'deeper/97-guide-numbers', reason: { zh: '读深一点 · 逐卷导读：民数记', en: "Going deeper · Book guide: Numbers" } },
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 历史与考古能说明什么、不能说明什么', en: "Checking the evidence · What history and archaeology can and cannot show" } },
    { id: 'deeper/128-angels-and-spiritual-powers', reason: { zh: '相关一课 · 天使、魔鬼和属灵的争战：圣经说了什么', en: "Related lesson · Angels, the devil, and spiritual warfare: what the Bible says" } },
  ],
  'seeking/49-what-did-jesus-look-like': [
    { id: 'seeking/35-other-gospels', reason: { zh: '接着想 · 其他的“福音书”呢？多马福音、犹大福音和新约正典', en: "Thinking further · What about the other “gospels”? Thomas, Judas, and the New Testament canon" } },
    { id: 'curious/06-who-is-jesus', reason: { zh: '入门 · 耶稣是谁：一个历史人物，还是更多？', en: "First look · Who is Jesus: a historical figure, or more?" } },
    { id: 'deeper/112-christianity-in-china-before-1807', reason: { zh: '背景 · 福音最早来到中国：从唐朝景教到利玛窦（635–1807）', en: "Background · The gospel's earliest arrivals in China: from the Tang dynasty to Matteo Ricci (635–1807)" } },
    { id: 'seeking/04-what-history-can-show', reason: { zh: '想查证 · 历史与考古能说明什么、不能说明什么', en: "Checking the evidence · What history and archaeology can and cannot show" } },
  ],
  'deeper/168-fishing-on-galilee': [
    { id: 'deeper/105-the-land-of-the-bible', reason: { zh: '背景 · 圣经的地理：山地、谷地、湖和沙漠', en: "Background · The geography of the Bible: hills, valleys, a lake, and the wilderness" } },
    { id: 'curious/27-peter', reason: { zh: '入门 · 彼得：跌倒又被挽回的门徒', en: "First look · Peter: the disciple who fell and was restored" } },
    { id: 'deeper/124-the-farming-year', reason: { zh: '相关一课 · 农夫的一年：圣经里的耕种和收割', en: "Related lesson · The farmer's year: sowing and harvest in the Bible" } },
    { id: 'deeper/339-trades-in-the-bible', reason: { zh: '接着读 · 圣经里的手艺和行业：木匠、制造帐棚的、窑匠和卖紫色布的', en: "Next · Trades in the Bible: carpenters, tentmakers, potters, and a seller of purple" } },
  ],
  'deeper/169-sharing-the-load': [
    { id: 'new/11-gifts-and-serving', reason: { zh: '相关一课 · 恩赐和服事：每个人都有用处', en: "Related lesson · Gifts and serving: everyone has a part" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
    { id: 'deeper/134-walking-with-a-new-believer', reason: { zh: '动手做 · 陪伴一位初信的人：一对一的门徒训练', en: "Try it · Walking with a new believer: one-to-one discipleship" } },
    { id: 'curious/44-moses', reason: { zh: '入门 · 摩西：从尼罗河里的篮子到尼波山顶', en: "First look · Moses: from a basket on the Nile to the top of Mount Nebo" } },
    { id: 'deeper/249-when-leaders-are-tired', reason: { zh: '接着读 · 带领的人也会累：休息、界限和求助', en: "Next · Leaders get tired too: rest, limits, and asking for help" } },
    { id: 'deeper/318-raising-new-leaders', reason: { zh: '相关一课 · 培养接班的人：摩西和约书亚，以利亚和以利沙，保罗和提摩太', en: "Related lesson · Raising up new leaders: Moses and Joshua, Elijah and Elisha, Paul and Timothy" } },
  ],
  'deeper/170-borrowing-and-lending': [
    { id: 'new/17-money-and-giving', reason: { zh: '入门 · 金钱和奉献', en: "First look · Money and giving" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '相关一课 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Related lesson · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'deeper/61-the-prosperity-gospel', reason: { zh: '相关一课 · 成功神学：信心会带来健康和财富吗？', en: "Related lesson · The prosperity gospel: does faith bring health and wealth?" } },
    { id: 'deeper/177-gambling', reason: { zh: '接着读 · 赌博和彩票：信徒怎样看', en: "Next · Gambling and the lottery: how believers see it" } },
  ],
  'new/78-short-prayers': [
    { id: 'new/02-learning-to-pray', reason: { zh: '背景 · 怎样祷告：从耶稣教的主祷文开始', en: "Background · How to pray, starting with the Lord's Prayer" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '相关一课 · 用诗篇祷告', en: "Related lesson · Praying the Psalms" } },
    { id: 'deeper/123-the-desert-fathers', reason: { zh: '读深一点 · 旷野教父：安东尼、帕科米乌和修道生活的开始', en: "Going deeper · The Desert Fathers: Antony, Pachomius, and the beginnings of monastic life" } },
    { id: 'curious/104-walking-on-the-water', reason: { zh: '背景 · 耶稣在海面上走：彼得的一步和“主啊，救我！”', en: "Background · Jesus walks on the sea: Peter's step and “Lord, save me!”" } },
    { id: 'new/95-unanswered-prayer', reason: { zh: '接着读 · 祷告好像没有回应的时候', en: "Next · When prayer seems to go unanswered" } },
  ],
  'deeper/171-descended-to-the-dead': [
    { id: 'deeper/14-early-church-and-creeds', reason: { zh: '背景 · 早期教会和信经：教会怎样说清楚“耶稣是谁”', en: "Background · The early church and the creeds: how the church put “who Jesus is” into words" } },
    { id: 'deeper/148-the-burial-of-jesus', reason: { zh: '相关一课 · 耶稣的埋葬：第一世纪的殡葬背景', en: "Related lesson · The burial of Jesus: first-century burial background" } },
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '背景 · 天主教、东正教和新教：三大传统概览', en: "Background · Catholic, Orthodox, and Protestant: an overview of the three great traditions" } },
    { id: 'curious/13-the-empty-tomb', reason: { zh: '入门 · 第三天的早晨：耶稣复活了', en: "First look · The morning of the third day: Jesus is risen" } },
    { id: 'deeper/396-purgatory-across-traditions', reason: { zh: '接着读 · 炼狱：各传统怎样看死后的洁净', en: "Next · Purgatory: how the traditions view purification after death" } },
  ],
  'curious/83-matthew-25': [
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '读深一点 · 基督再来和“千禧年”：几种末世观', en: "Going deeper · The return of Christ and the “millennium”: views of the end" } },
    { id: 'deeper/71-guide-matthew', reason: { zh: '读深一点 · 逐卷导读：马太福音', en: "Going deeper · Book guide: Matthew" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'curious/113-jesus-washes-feet', reason: { zh: '接着读 · 耶稣为门徒洗脚：“我给你们作了榜样”', en: "Next · Jesus washes his disciples' feet: “I have given you an example”" } },
    { id: 'deeper/319-lamps-in-the-bible', reason: { zh: '背景 · 圣经里的灯：橄榄油、灯台和夜里不灭的灯', en: "Background · Lamps in the Bible: olive oil, lampstands, and lamps that burn through the night" } },
  ],
  'new/79-online-and-in-person': [
    { id: 'new/44-listening-to-a-sermon', reason: { zh: '接着读 · 怎样听讲道', en: "Next · How to listen to a sermon" } },
    { id: 'new/53-phones-and-screens', reason: { zh: '相关一课 · 手机和网络：在屏幕前跟随耶稣', en: "Related lesson · Phones and the internet: following Jesus in front of a screen" } },
    { id: 'new/29-small-groups', reason: { zh: '相关一课 · 小组和团契：在几个人中间成长', en: "Related lesson · Small groups and fellowship: growing among a few" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer: visiting, listening, and care" } },
  ],
  'new/80-courage': [
    { id: 'new/63-when-you-feel-down', reason: { zh: '接着读 · 心情低落的时候', en: "Next · When you feel low" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '相关一课 · 忧虑的时候', en: "Related lesson · When you are anxious" } },
    { id: 'curious/33-esther', reason: { zh: '入门 · 以斯帖：没有提到神名字的书', en: "First look · Esther: the book that never names God" } },
    { id: 'curious/26-the-promised-land', reason: { zh: '背景 · 进入应许之地：约书亚、士师和路得', en: "Background · Into the promised land: Joshua, the judges, and Ruth" } },
    { id: 'deeper/205-psalm-46', reason: { zh: '读深一点 · 读诗篇 46 篇：神是我们的避难所', en: "Going deeper · Reading Psalm 46: God is our refuge" } },
  ],
  'deeper/172-the-vine-thread': [
    { id: 'deeper/166-the-cup-thread', reason: { zh: '相关一课 · 杯的主线：从“福杯满溢”到“新约的杯”', en: "Related lesson · The cup thread: from “my cup runs over” to “the cup of the new covenant”" } },
    { id: 'curious/53-i-am-sayings', reason: { zh: '入门 · 耶稣说“我是……”：约翰福音里的七句话', en: "First look · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '读深一点 · 在基督里：与基督联合', en: "Going deeper · In Christ: union with Christ" } },
    { id: 'new/25-growing-in-character', reason: { zh: '动手做 · 品格的成长：圣灵所结的果子', en: "Try it · Growing in character: the fruit of the Spirit" } },
    { id: 'deeper/174-the-fire-thread', reason: { zh: '接着读 · 火的主线：从烧着的荆棘到“舌头如火焰”', en: "Next · The fire thread: from the burning bush to “tongues like fire”" } },
  ],
  'seeking/50-praying-before-believing': [
    { id: 'seeking/21-how-do-i-become-a-christian', reason: { zh: '接着想 · 怎样才算信了？', en: "Thinking further · How does someone become a Christian?" } },
    { id: 'seeking/03-does-god-exist', reason: { zh: '相关问题 · 有神吗？可以从哪里开始想这个问题', en: "Related question · Does God exist? Where to start thinking about it" } },
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 怎样祷告：从耶稣教的主祷文开始', en: "Try it · How to pray, starting with the Lord's Prayer" } },
    { id: 'seeking/61-must-i-go-to-church', reason: { zh: '接着想 · 信耶稣一定要去教会吗？我自己信不行吗？', en: "Thinking further · Do I have to go to church to follow Jesus? Can't I believe on my own?" } },
  ],
  'deeper/173-john-sung': [
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/49-pietism-and-the-awakenings', reason: { zh: '相关一课 · 敬虔运动和大觉醒：重生、小组和复兴', en: "Related lesson · Pietism and the Great Awakening: new birth, small groups, and revival" } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '相关问题 · “悔改”是什么意思？', en: "Related question · What does “repent” mean?" } },
    { id: 'deeper/199-dora-yu', reason: { zh: '相关一课 · 余慈度：从医生到奋兴布道家', en: "Related lesson · Dora Yu: from doctor to revival preacher" } },
    { id: 'deeper/271-eric-liddell', reason: { zh: '接着读 · 利德尔：奥运冠军回到中国教书', en: "Next · Eric Liddell: the Olympic champion who returned to China to teach" } },
  ],
  'deeper/174-the-fire-thread': [
    { id: 'deeper/119-the-light-thread', reason: { zh: '相关一课 · 光的主线：从“要有光”到“不再有黑夜”', en: "Related lesson · The light thread: from “Let there be light” to “There will be no night”" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '读深一点 · 圣灵：从创造到五旬节', en: "Going deeper · The Holy Spirit: from creation to Pentecost" } },
    { id: 'curious/31-elijah', reason: { zh: '入门 · 以利亚：迦密山上的火和微小的声音', en: "First look · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'deeper/126-the-mountain-thread', reason: { zh: '相关一课 · 山的主线：从摩利亚山到“一座高大的山”', en: "Related lesson · The mountain thread: from Mount Moriah to “a great and high mountain”" } },
    { id: 'deeper/176-the-sea-thread', reason: { zh: '接着读 · 海的主线：从“渊面黑暗”到“海也不再有了”', en: "Next · The sea thread: from “darkness on the surface of the deep” to “the sea is no more”" } },
  ],
  'new/81-far-from-home': [
    { id: 'new/49-hospitality', reason: { zh: '接着读 · 接待：打开家门和饭桌', en: "Next · Hospitality: opening your door and your table" } },
    { id: 'new/55-loneliness', reason: { zh: '相关一课 · 孤单的时候', en: "Related lesson · When you feel lonely" } },
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 怎样找一间教会，并在那里扎根', en: "Try it · How to find a church and put down roots" } },
    { id: 'curious/30-daniel', reason: { zh: '入门 · 但以理：在异乡忠心的人', en: "First look · Daniel: faithful in a foreign land" } },
    { id: 'deeper/329-jeremiah-29', reason: { zh: '读深一点 · 读耶利米书 29 章：在异乡盖房、栽种，为那城求平安', en: "Going deeper · Reading Jeremiah 29: build, plant, and seek the peace of the city" } },
  ],
  'curious/84-ephesus': [
    { id: 'deeper/52-guide-ephesians', reason: { zh: '读深一点 · 逐卷导读：以弗所书', en: "Going deeper · Book guide: Ephesians" } },
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
    { id: 'new/67-fortune-and-luck', reason: { zh: '相关一课 · 算命、风水和运气：信徒怎样看', en: "Related lesson · Fortune-telling, feng shui, and luck: how believers see them" } },
    { id: 'curious/132-troas-and-miletus', reason: { zh: '接着读 · 特罗亚和米利都：讲到半夜的聚会和一场告别', en: "Next · Troas and Miletus: a meeting that ran past midnight, and a farewell" } },
  ],
  'deeper/175-numbers-in-the-bible': [
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '接着读 · 怎样读诗篇和智慧书', en: "Next · How to read the Psalms and the wisdom books" } },
    { id: 'deeper/10-reading-revelation', reason: { zh: '读深一点 · 怎样读启示录', en: "Going deeper · How to read Revelation" } },
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '相关一课 · 基督再来和“千禧年”：几种末世观', en: "Related lesson · The return of Christ and the “millennium”: views of the end" } },
    { id: 'deeper/116-weights-and-measures', reason: { zh: '背景 · 圣经里的长度和容量：肘、里和伊法', en: "Background · Measures in the Bible: cubits, stadia, and ephahs" } },
  ],
  'seeking/51-isaiah-53': [
    { id: 'seeking/45-did-early-christians-worship-jesus', reason: { zh: '接着想 · 耶稣是神，是后来才有的说法吗？', en: "Thinking further · Was Jesus' divinity a later idea?" } },
    { id: 'curious/47-isaiah', reason: { zh: '入门 · 以赛亚：圣者的异象和受苦的仆人', en: "First look · Isaiah: a vision of the Holy One and the suffering servant" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '相关一课 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Related lesson · The lamb thread: from Abel's offering to the Lamb of Revelation" } },
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '读深一点 · 怎样读先知书', en: "Going deeper · How to read the prophets" } },
  ],
  'curious/85-parables-of-prayer': [
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 怎样祷告：从耶稣教的主祷文开始', en: "Try it · How to pray, starting with the Lord's Prayer" } },
    { id: 'new/78-short-prayers', reason: { zh: '动手做 · 简短的祷告：“主啊，救我！”', en: "Try it · Short prayers: “Lord, save me!”" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '相关一课 · 等候神：还没有答案的时候', en: "Related lesson · Waiting on God: when the answer has not come" } },
    { id: 'curious/96-two-rich-men', reason: { zh: '接着读 · 耶稣讲的两个财主：无知的财主、财主和拉撒路', en: "Next · Two rich men in Jesus' parables: the rich fool, and the rich man and Lazarus" } },
  ],
  'deeper/176-the-sea-thread': [
    { id: 'deeper/122-the-water-thread', reason: { zh: '相关一课 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Related lesson · The water thread: from “the Spirit hovering over the waters” to “a river of water of life”" } },
    { id: 'deeper/168-fishing-on-galilee', reason: { zh: '背景 · 加利利海上打鱼：门徒原来的行业', en: "Background · Fishing on the Sea of Galilee: the disciples' first trade" } },
    { id: 'curious/28-jonah', reason: { zh: '入门 · 约拿：一个不愿意去的先知', en: "First look · Jonah: the prophet who did not want to go" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '相关一课 · 出埃及：贯穿全本圣经的救赎图画', en: "Related lesson · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'deeper/178-the-yoke-thread', reason: { zh: '接着读 · 轭的主线：从“折断你们所负的轭”到“我的轭是容易的”', en: "Next · The yoke thread: from “I have broken the bars of your yoke” to “my yoke is easy”" } },
  ],
  'new/82-funerals': [
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'new/35-honouring-ancestors', reason: { zh: '相关一课 · 清明、春节和祭祖：信徒怎样尊敬祖先', en: "Related lesson · Qingming, New Year, and ancestral rites: how believers honour their ancestors" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '读深一点 · 陪伴受苦的人：探访、倾听和关怀', en: "Going deeper · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'curious/77-lazarus', reason: { zh: '入门 · 拉撒路：耶稣哭了，又叫死人出来', en: "First look · Lazarus: Jesus wept, and called the dead man out" } },
  ],
  'curious/86-abraham-pleads': [
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '背景 · 亚伯拉罕：一个家族和一个应许', en: "Background · Abraham: one family and one promise" } },
    { id: 'seeking/16-hell-and-judgment', reason: { zh: '相关问题 · 地狱和审判：慈爱的神怎么会定人的罪？', en: "Related question · Hell and judgment: how could a loving God condemn anyone?" } },
    { id: 'curious/165-lot', reason: { zh: '接着读 · 罗得：选了滋润的平原，又被拉出所多玛', en: "Next · Lot: choosing the well-watered plain, and being pulled out of Sodom" } },
  ],
  'deeper/177-gambling': [
    { id: 'deeper/158-keeping-your-word', reason: { zh: '接着读 · 说话算话：誓言、承诺和守信', en: "Next · Keeping your word: oaths, promises, and faithfulness" } },
    { id: 'new/45-contentment', reason: { zh: '入门 · 知足：不再和别人比', en: "First look · Contentment: no longer comparing" } },
    { id: 'new/67-fortune-and-luck', reason: { zh: '相关一课 · 算命、风水和运气：信徒怎样看', en: "Related lesson · Fortune-telling, feng shui, and luck: how believers see them" } },
    { id: 'deeper/170-borrowing-and-lending', reason: { zh: '相关一课 · 借钱、欠债和利息：圣经怎样说', en: "Related lesson · Borrowing, debt, and interest: what Scripture says" } },
  ],
  'curious/87-abigail': [
    { id: 'curious/21-david-and-the-psalms', reason: { zh: '接着读 · 大卫和诗篇：一个牧童、一位君王和他的诗', en: "Next · David and the Psalms: a shepherd, a king, and his songs" } },
    { id: 'new/51-anger', reason: { zh: '动手做 · 生气的时候', en: "Try it · When you are angry" } },
    { id: 'deeper/81-guide-samuel', reason: { zh: '读深一点 · 逐卷导读：撒母耳记', en: "Going deeper · Book guide: Samuel" } },
    { id: 'curious/40-women-who-followed-jesus', reason: { zh: '相关一课 · 跟随耶稣的妇女：从加利利到空坟墓', en: "Related lesson · The women who followed Jesus: from Galilee to the empty tomb" } },
  ],
  'curious/88-apollos': [
    { id: 'curious/84-ephesus', reason: { zh: '接着读 · 以弗所：焚烧邪术书和一场骚乱', en: "Next · Ephesus: burning magic books and a riot" } },
    { id: 'curious/45-early-believers', reason: { zh: '相关一课 · 早期教会里的普通人：多加、吕底亚、百基拉和亚居拉', en: "Related lesson · Ordinary people in the early church: Dorcas, Lydia, Priscilla, and Aquila" } },
    { id: 'deeper/67-guide-1-corinthians', reason: { zh: '读深一点 · 逐卷导读：哥林多前书', en: "Going deeper · Book guide: 1 Corinthians" } },
    { id: 'new/64-humility', reason: { zh: '动手做 · 谦卑：看自己合乎中道', en: "Try it · Humility: thinking of yourself rightly" } },
    { id: 'new/118-receiving-criticism', reason: { zh: '动手做 · 被批评的时候：受教的心，也不被话压垮', en: "Try it · When you are criticized: a teachable heart that is not crushed" } },
  ],
  'curious/89-jehoshaphat': [
    { id: 'deeper/98-guide-chronicles', reason: { zh: '读深一点 · 逐卷导读：历代志', en: "Going deeper · Book guide: Chronicles" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'new/27-fasting', reason: { zh: '动手做 · 禁食：为什么，怎样做', en: "Try it · Fasting: why and how" } },
    { id: 'curious/150-micaiah', reason: { zh: '接着读 · 米该雅：四百个先知和一个说实话的先知', en: "Next · Micaiah: four hundred prophets and one who told the truth" } },
  ],
  'curious/90-naboth': [
    { id: 'curious/89-jehoshaphat', reason: { zh: '接着读 · 约沙法：“我们的眼目单仰望你”', en: "Next · Jehoshaphat: “our eyes are on you”" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '相关一课 · 十诫：神给蒙救之民的十句话', en: "Related lesson · The Ten Commandments: ten words for a rescued people" } },
    { id: 'new/45-contentment', reason: { zh: '动手做 · 知足：不再和别人比', en: "Try it · Contentment: no longer comparing" } },
    { id: 'deeper/91-guide-kings', reason: { zh: '读深一点 · 逐卷导读：列王纪', en: "Going deeper · Book guide: Kings" } },
  ],
  'curious/91-miriam': [
    { id: 'curious/44-moses', reason: { zh: '背景 · 摩西：从尼罗河里的篮子到尼波山顶', en: "Background · Moses: from a basket on the Nile to the top of Mount Nebo" } },
    { id: 'new/46-singing-together', reason: { zh: '动手做 · 为什么唱诗：一起歌唱的信仰', en: "Try it · Why we sing: a faith that sings together" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'curious/143-the-golden-calf', reason: { zh: '接着读 · 金牛犊和摩西的代求：有怜悯有恩典的神', en: "Next · The golden calf and Moses' prayer: a merciful and gracious God" } },
  ],
  'deeper/178-the-yoke-thread': [
    { id: 'deeper/160-the-rest-thread', reason: { zh: '相关一课 · 安息的主线：从第七日到神的子民的安息', en: "Related lesson · The rest thread: from the seventh day to the rest of God's people" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '相关一课 · 出埃及：贯穿全本圣经的救赎图画', en: "Related lesson · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'curious/73-jerusalem-council', reason: { zh: '背景 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Background · The Jerusalem council: must Gentiles keep the law first?" } },
    { id: 'deeper/169-sharing-the-load', reason: { zh: '动手做 · 分担服事：叶忒罗给摩西的建议', en: "Try it · Sharing the load: Jethro's advice to Moses" } },
    { id: 'deeper/180-the-inheritance-thread', reason: { zh: '接着读 · 产业的主线：从应许之地到“存留在天上的基业”', en: "Next · The inheritance thread: from the promised land to “an inheritance reserved in heaven”" } },
  ],
  'new/83-joy': [
    { id: 'new/65-waiting-on-god', reason: { zh: '接着读 · 等候神：还没有答案的时候', en: "Next · Waiting on God: when the answer has not come" } },
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'curious/71-philippi', reason: { zh: '背景 · 腓立比：一个城里的三个人', en: "Background · Philippi: three people in one city" } },
  ],
  'deeper/179-jerome': [
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'deeper/80-the-english-bible', reason: { zh: '相关一课 · 英文圣经的故事：从威克里夫到钦定本', en: "Related lesson · The story of the English Bible: from Wycliffe to the King James Version" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典：各传统怎样看', en: "Going deeper · Inspiration, authority, and canon: how the traditions see Scripture" } },
    { id: 'deeper/408-ambrose', reason: { zh: '接着读 · 安波罗修：米兰的主教、诗歌和一位悔罪的皇帝', en: "Next · Ambrose: bishop of Milan, hymns, and an emperor who did penance" } },
  ],
  'curious/92-mary-and-martha': [
    { id: 'curious/18-people-jesus-met', reason: { zh: '接着读 · 耶稣遇见的三个人', en: "Next · Three people Jesus met" } },
    { id: 'new/70-using-time', reason: { zh: '动手做 · 爱惜光阴：勤劳，也不被忙碌吞没', en: "Try it · Making the most of time: diligent, without being swallowed by busyness" } },
    { id: 'new/54-silence-and-solitude', reason: { zh: '动手做 · 安静和独处：在神面前静下来', en: "Try it · Silence and solitude: becoming still before God" } },
    { id: 'curious/40-women-who-followed-jesus', reason: { zh: '相关一课 · 跟随耶稣的妇女：从加利利到空坟墓', en: "Related lesson · The women who followed Jesus: from Galilee to the empty tomb" } },
  ],
  'deeper/180-the-inheritance-thread': [
    { id: 'deeper/137-adoption', reason: { zh: '读深一点 · 得儿子的名分：成为神的儿女', en: "Going deeper · Adoption: becoming children of God" } },
    { id: 'deeper/163-the-firstborn-thread', reason: { zh: '相关一课 · 长子的主线：从“以色列是我的长子”到“诸长子之会”', en: "Related lesson · The firstborn thread: from “Israel is my firstborn” to “the assembly of the firstborn”" } },
    { id: 'curious/90-naboth', reason: { zh: '入门 · 拿伯的葡萄园：贪心、假见证和神的公义', en: "First look · Naboth's vineyard: greed, false witness, and God's justice" } },
    { id: 'curious/26-the-promised-land', reason: { zh: '背景 · 进入应许之地：约书亚、士师和路得', en: "Background · Into the promised land: Joshua, the judges, and Ruth" } },
  ],
  'curious/93-caleb': [
    { id: 'curious/74-wilderness-years', reason: { zh: '背景 · 旷野四十年：十二个探子和铜蛇', en: "Background · Forty years in the wilderness: twelve spies and a bronze serpent" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'deeper/180-the-inheritance-thread', reason: { zh: '读深一点 · 产业的主线：从应许之地到“存留在天上的基业”', en: "Going deeper · The inheritance thread: from the promised land to “an inheritance reserved in heaven”" } },
    { id: 'curious/159-joshua', reason: { zh: '接着读 · 约书亚：从摩西的帮手到“我和我家必定事奉耶和华”', en: "Next · Joshua: from Moses' assistant to “as for me and my house”" } },
  ],
  'new/84-betrayed': [
    { id: 'new/16-forgiving-others', reason: { zh: '动手做 · 饶恕得罪我的人', en: "Try it · Forgiving those who wrong me" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '接着读 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Next · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
  ],
  'curious/94-outsiders-faith': [
    { id: 'curious/17-miracles-of-jesus', reason: { zh: '背景 · 耶稣的神迹：这些故事想说明什么？', en: "Background · The miracles of Jesus: what are these stories for?" } },
    { id: 'curious/85-parables-of-prayer', reason: { zh: '相关一课 · 耶稣讲祷告的三个比喻：半夜借饼、寡妇和官、法利赛人和税吏', en: "Related lesson · Three parables Jesus told about prayer: the friend at midnight, the widow and the judge, the Pharisee and the tax collector" } },
    { id: 'seeking/24-is-christianity-western', reason: { zh: '相关问题 · 基督教是西方的宗教吗？', en: "Related question · Is Christianity a Western religion?" } },
    { id: 'curious/139-ephphatha', reason: { zh: '接着读 · 耳聋舌结的人：“以法大！”就是“开了吧！”', en: "Next · The deaf man: “Ephphatha!” that is, “Be opened!”" } },
  ],
  'deeper/181-cyril-and-methodius': [
    { id: 'deeper/32-east-and-west', reason: { zh: '接着读 · 东方和西方：1054 年的大分裂', en: "Next · East and West: the great schism of 1054" } },
    { id: 'deeper/179-jerome', reason: { zh: '相关一课 · 耶柔米：把圣经译成拉丁文的人', en: "Related lesson · Jerome: the man who translated the Bible into Latin" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '相关一课 · 近代宣教运动：福音怎样传到世界各地', en: "Related lesson · The modern missionary movement: how the gospel reached the world" } },
  ],
  'curious/95-peter-and-cornelius': [
    { id: 'curious/73-jerusalem-council', reason: { zh: '读深一点 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Going deeper · The Jerusalem council: must Gentiles keep the law first?" } },
    { id: 'seeking/50-praying-before-believing', reason: { zh: '相关问题 · 还没信，可以祷告吗？', en: "Related question · Can I pray before I believe?" } },
    { id: 'curious/94-outsiders-faith', reason: { zh: '相关一课 · 两个外族人的信心：百夫长和迦南妇人', en: "Related lesson · The faith of two outsiders: the centurion and the Canaanite woman" } },
    { id: 'curious/115-peter-freed-from-prison', reason: { zh: '接着读 · 彼得出监：教会为他切切地祷告', en: "Next · Peter freed from prison: the church prayed earnestly for him" } },
    { id: 'deeper/310-prejudice-and-partiality', reason: { zh: '相关一课 · 偏见和偏待人：在基督里合而为一', en: "Related lesson · Prejudice and partiality: made one in Christ" } },
  ],
  'curious/96-two-rich-men': [
    { id: 'curious/83-matthew-25', reason: { zh: '接着读 · 等候主再来的三个比喻：十个童女、按才受托、绵羊和山羊', en: "Next · Three parables about waiting for the Lord: the ten virgins, the talents, and the sheep and goats" } },
    { id: 'new/17-money-and-giving', reason: { zh: '动手做 · 金钱和奉献', en: "Try it · Money and giving" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '读深一点 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Going deeper · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'seeking/16-hell-and-judgment', reason: { zh: '相关问题 · 地狱和审判：慈爱的神怎么会定人的罪？', en: "Related question · Hell and judgment: how could a loving God condemn anyone?" } },
  ],
  'new/85-morning-prayer': [
    { id: 'new/66-evening-review', reason: { zh: '接着读 · 一天结束的时候：感恩、省察和交托', en: "Next · At the end of the day: thanks, reflection, and rest" } },
    { id: 'new/01-reading-every-day', reason: { zh: '动手做 · 怎样开始每天读一点圣经（观察 · 解释 · 应用）', en: "Try it · How to read a little every day (observe, interpret, apply)" } },
    { id: 'new/78-short-prayers', reason: { zh: '相关一课 · 简短的祷告：“主啊，救我！”', en: "Related lesson · Short prayers: “Lord, save me!”" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
  ],
  'curious/97-joseph-of-nazareth': [
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '背景 · 耶稣的降生：圣诞节在纪念什么？', en: "Background · The birth of Jesus: what does Christmas remember?" } },
    { id: 'seeking/42-the-virgin-birth', reason: { zh: '相关问题 · 童女怀孕：圣经怎样说，学者怎样争论？', en: "Related question · The virgin birth: what Scripture says and what scholars debate" } },
    { id: 'deeper/138-the-herods', reason: { zh: '背景 · 新约里的几个希律', en: "Background · The Herods of the New Testament" } },
    { id: 'curious/98-simeon-and-anna', reason: { zh: '接着读 · 西面和亚拿：在圣殿里等候的两位老人', en: "Next · Simeon and Anna: two old people waiting in the temple" } },
  ],
  'curious/98-simeon-and-anna': [
    { id: 'curious/37-john-the-baptist', reason: { zh: '接着读 · 施洗约翰：为耶稣预备道路的人', en: "Next · John the Baptist: the one who prepared the way for Jesus" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '动手做 · 等候神：还没有答案的时候', en: "Try it · Waiting on God: when the answer has not come" } },
    { id: 'curious/97-joseph-of-nazareth', reason: { zh: '背景 · 拿撒勒的约瑟：一个安静顺服的义人', en: "Background · Joseph of Nazareth: a quiet, obedient, righteous man" } },
    { id: 'deeper/69-guide-luke', reason: { zh: '读深一点 · 逐卷导读：路加福音', en: "Going deeper · Book guide: Luke" } },
  ],
  'deeper/182-how-paul-wrote-letters': [
    { id: 'deeper/09-reading-the-letters', reason: { zh: '读深一点 · 怎样读新约书信', en: "Going deeper · How to read the New Testament letters" } },
    { id: 'deeper/12-pauls-cities', reason: { zh: '背景 · 保罗书信背后的罗马城市', en: "Background · The Roman cities behind Paul's letters" } },
    { id: 'deeper/139-reading-scripture-aloud', reason: { zh: '动手做 · 在聚会中读经：怎样把圣经念给大家听', en: "Try it · Reading Scripture aloud: how to read the Bible to a gathering" } },
    { id: 'deeper/326-writing-in-the-bible', reason: { zh: '接着读 · 圣经里的书写：石版、书卷、笔墨和皮卷', en: "Next · Writing in the Bible: stone tablets, scrolls, pen and ink, and parchments" } },
  ],
  'seeking/52-imprecatory-psalms': [
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/16-forgiving-others', reason: { zh: '接着想 · 饶恕得罪我的人', en: "Thinking further · Forgiving those who wrong me" } },
    { id: 'seeking/56-why-jesus-came-when-he-did', reason: { zh: '接着想 · 神为什么等了那么久，才差耶稣来？', en: "Thinking further · Why did God wait so long to send Jesus?" } },
  ],
  'curious/99-zechariah-and-elizabeth': [
    { id: 'curious/97-joseph-of-nazareth', reason: { zh: '接着读 · 拿撒勒的约瑟：一个安静顺服的义人', en: "Next · Joseph of Nazareth: a quiet, obedient, righteous man" } },
    { id: 'curious/37-john-the-baptist', reason: { zh: '相关一课 · 施洗约翰：为耶稣预备道路的人', en: "Related lesson · John the Baptist: the one who prepared the way for Jesus" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '相关一课 · 等候神：还没有答案的时候', en: "Related lesson · Waiting on God: when the answer has not come" } },
  ],
  'deeper/183-hudson-taylor': [
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '背景 · 近代宣教运动：福音怎样传到世界各地', en: "Background · The modern missionary movement: how the gospel reached the world" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/189-george-muller', reason: { zh: '相关一课 · 慕勒：布里斯托的孤儿院和祷告', en: "Related lesson · George Müller: the orphan houses of Bristol and prayer" } },
    { id: 'deeper/436-timothy-richard', reason: { zh: '接着读 · 李提摩太：赈灾、办报和一场关于宣教方法的争论', en: "Next · Timothy Richard: famine relief, publishing, and a debate over mission methods" } },
  ],
  'deeper/184-xi-shengmo': [
    { id: 'deeper/183-hudson-taylor', reason: { zh: '背景 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Background · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/177-gambling', reason: { zh: '相关一课 · 赌博和彩票：信徒怎样看', en: "Related lesson · Gambling and the lottery: how believers see it" } },
    { id: 'deeper/295-lottie-moon', reason: { zh: '接着读 · 洛蒂·穆恩：在山东乡间挨家挨户讲福音的女教师', en: "Next · Lottie Moon: the teacher who went house to house in rural Shandong" } },
  ],
  'deeper/185-mary-stone-and-ida-kahn': [
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
    { id: 'deeper/230-ding-limei', reason: { zh: '接着读 · 丁立美：山东的牧师和学生中的奋兴布道', en: "Next · Ding Limei: a Shandong pastor and revival among students" } },
  ],
  'seeking/53-did-jesus-exist': [
    { id: 'seeking/04-what-history-can-show', reason: { zh: '背景 · 历史与考古能说明什么、不能说明什么', en: "Background · What history and archaeology can and cannot show" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '接着想 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Thinking further · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'deeper/156-pontius-pilate', reason: { zh: '相关一课 · 本丢·彼拉多：审判耶稣的罗马巡抚', en: "Related lesson · Pontius Pilate: the Roman governor who tried Jesus" } },
  ],
  'deeper/186-melchizedek': [
    { id: 'deeper/130-the-anointed-thread', reason: { zh: '背景 · 受膏者的主线：祭司、君王、先知和“基督”', en: "Background · The anointed thread: priest, king, prophet, and “Christ”" } },
    { id: 'deeper/28-guide-hebrews', reason: { zh: '读深一点 · 逐卷导读：希伯来书', en: "Going deeper · Book guide: Hebrews" } },
    { id: 'deeper/200-the-harvest-thread', reason: { zh: '接着读 · 收割的主线：从“稼穑不停息”到“地上的庄稼已经熟透”', en: "Next · The harvest thread: from “seed time and harvest” to “the harvest of the earth is ripe”" } },
  ],
  'curious/100-manasseh': [
    { id: 'curious/80-zephaniah', reason: { zh: '接着读 · 西番雅：耶和华的大日和因你欢呼的神', en: "Next · Zephaniah: the great day of Yahweh and the God who sings over you" } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '相关问题 · “悔改”是什么意思？', en: "Related question · What does “repent” mean?" } },
    { id: 'new/77-making-amends', reason: { zh: '动手做 · 我得罪了别人：认错、道歉和弥补', en: "Try it · When I have wronged someone: admitting it, apologising, and making amends" } },
  ],
  'curious/101-uzziah': [
    { id: 'curious/47-isaiah', reason: { zh: '接着读 · 以赛亚：圣者的异象和受苦的仆人', en: "Next · Isaiah: a vision of the Holy One and the suffering servant" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'curious/60-the-man-born-blind', reason: { zh: '相关一课 · 生来瞎眼的人：从看不见到看见', en: "Related lesson · The man born blind: from blindness to sight" } },
  ],
  'deeper/187-how-the-nt-quotes-the-ot': [
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '背景 · 怎样在旧约里读出基督', en: "Background · How to read the Old Testament through Christ" } },
    { id: 'deeper/155-reading-in-context', reason: { zh: '相关一课 · 读上下文：几节容易被单独拿出来读的经文', en: "Related lesson · Reading in context: verses easily lifted out of their setting" } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '动手做 · 原文和工具书：不懂希伯来文、希腊文也能用的方法', en: "Try it · Original languages and study tools: methods you can use without Hebrew or Greek" } },
  ],
  'deeper/188-pharisees-and-sadducees': [
    { id: 'deeper/03-second-temple-world', reason: { zh: '背景 · 新约背后的第二圣殿与罗马世界', en: "Background · The Second Temple and Roman world behind the New Testament" } },
    { id: 'deeper/55-dead-sea-scrolls', reason: { zh: '相关一课 · 死海古卷和昆兰：耶稣时代以前的一个犹太群体', en: "Related lesson · The Dead Sea Scrolls and Qumran: a Jewish community before Jesus" } },
    { id: 'deeper/334-the-council', reason: { zh: '接着读 · 公会：审问耶稣和使徒的议会', en: "Next · The council: the assembly that questioned Jesus and the apostles" } },
    { id: 'curious/149-questions-in-the-temple', reason: { zh: '相关一课 · 圣殿里的三个问题：凯撒的物、复活和第一要紧的诫命', en: "Related lesson · Three questions in the temple: Caesar's coin, the resurrection, and the greatest commandment" } },
  ],
  'new/86-pauls-prayers': [
    { id: 'new/69-praying-aloud', reason: { zh: '接着读 · 第一次在别人面前开口祷告', en: "Next · Praying aloud with others for the first time" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '相关一课 · 用诗篇祷告', en: "Related lesson · Praying the Psalms" } },
    { id: 'deeper/52-guide-ephesians', reason: { zh: '读深一点 · 逐卷导读：以弗所书', en: "Going deeper · Book guide: Ephesians" } },
  ],
  'deeper/189-george-muller': [
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '相关一课 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Related lesson · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
    { id: 'deeper/190-spurgeon', reason: { zh: '接着读 · 司布真：伦敦的讲道人和他的忧郁', en: "Next · Charles Spurgeon: London's preacher and his darkness" } },
    { id: 'deeper/183-hudson-taylor', reason: { zh: '相关一课 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Related lesson · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
  ],
  'curious/102-pauls-co-workers': [
    { id: 'curious/55-barnabas', reason: { zh: '相关一课 · 巴拿巴：劝慰子', en: "Related lesson · Barnabas: the son of encouragement" } },
    { id: 'curious/45-early-believers', reason: { zh: '背景 · 早期教会里的普通人：多加、吕底亚、百基拉和亚居拉', en: "Background · Ordinary people in the early church: Dorcas, Lydia, Priscilla, and Aquila" } },
    { id: 'curious/136-paul-arrested-in-jerusalem', reason: { zh: '接着读 · 保罗在耶路撒冷被捕：“放心吧！”和一个报信的外甥', en: "Next · Paul arrested in Jerusalem: “Cheer up!” and a nephew who brought word" } },
  ],
  'deeper/190-spurgeon': [
    { id: 'deeper/189-george-muller', reason: { zh: '相关一课 · 慕勒：布里斯托的孤儿院和祷告', en: "Related lesson · George Müller: the orphan houses of Bristol and prayer" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'deeper/183-hudson-taylor', reason: { zh: '相关一课 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Related lesson · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/191-moody', reason: { zh: '接着读 · 慕迪：卖鞋的青年和城市布道', en: "Next · D. L. Moody: the shoe salesman and city evangelism" } },
  ],
  'curious/103-jairus-and-the-woman': [
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'curious/119-the-paralysed-man', reason: { zh: '接着读 · 从房顶缒下来的瘫子：朋友的信心和赦罪的权柄', en: "Next · The paralysed man let down through the roof: friends' faith and the authority to forgive" } },
  ],
  'curious/104-walking-on-the-water': [
    { id: 'new/78-short-prayers', reason: { zh: '动手做 · 简短的祷告：“主啊，救我！”', en: "Try it · Short prayers: “Lord, save me!”" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'curious/126-calming-the-storm', reason: { zh: '接着读 · 平静风和海：夫子，我们丧命，你不顾吗？', en: "Next · Jesus calms the storm: Teacher, don't you care that we are dying?" } },
  ],
  'seeking/54-body-and-soul': [
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '背景 · 人死了以后会怎样？', en: "Background · What happens after we die?" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'deeper/43-humanity-and-original-sin', reason: { zh: '读深一点 · 人是什么：神的形象、堕落和原罪', en: "Going deeper · What is a human being? God's image, the fall, and original sin" } },
    { id: 'seeking/58-foreknowledge-and-freedom', reason: { zh: '接着想 · 神如果预先知道一切，人还有自由吗？', en: "Thinking further · If God knows everything in advance, are we still free?" } },
  ],
  'new/87-treated-unfairly': [
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
    { id: 'new/16-forgiving-others', reason: { zh: '接着想 · 饶恕得罪我的人', en: "Thinking further · Forgiving those who wrong me" } },
    { id: 'new/124-when-mocked-for-faith', reason: { zh: '接着读 · 因为信仰被人取笑的时候', en: "Next · When you are mocked for your faith" } },
  ],
  'deeper/191-moody': [
    { id: 'deeper/190-spurgeon', reason: { zh: '相关一课 · 司布真：伦敦的讲道人和他的忧郁', en: "Related lesson · Charles Spurgeon: London's preacher and his darkness" } },
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '背景 · 近代宣教运动：福音怎样传到世界各地', en: "Background · The modern missionary movement: how the gospel reached the world" } },
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
    { id: 'deeper/416-fanny-crosby', reason: { zh: '接着读 · 芬妮·克罗斯比：看不见的诗人和几千首诗歌', en: "Next · Fanny Crosby: the blind poet and her thousands of hymns" } },
  ],
  'deeper/192-houses-in-the-bible': [
    { id: 'deeper/105-the-land-of-the-bible', reason: { zh: '背景 · 圣经的地理：山地、谷地、湖和沙漠', en: "Background · The geography of the Bible: hills, valleys, a lake, and the wilderness" } },
    { id: 'new/49-hospitality', reason: { zh: '相关一课 · 接待：打开家门和饭桌', en: "Related lesson · Hospitality: opening your door and your table" } },
    { id: 'deeper/319-lamps-in-the-bible', reason: { zh: '接着读 · 圣经里的灯：橄榄油、灯台和夜里不灭的灯', en: "Next · Lamps in the Bible: olive oil, lampstands, and lamps that burn through the night" } },
  ],
  'deeper/193-food-in-the-bible': [
    { id: 'deeper/118-the-bread-thread', reason: { zh: '读深一点 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Going deeper · The bread thread: from manna in the wilderness to “the bread of life”" } },
    { id: 'new/49-hospitality', reason: { zh: '相关一课 · 接待：打开家门和饭桌', en: "Related lesson · Hospitality: opening your door and your table" } },
    { id: 'deeper/299-clothing-in-the-bible', reason: { zh: '接着读 · 圣经里的衣着：里衣、外衣、腰带和鞋', en: "Next · Clothing in the Bible: tunic, cloak, belt, and sandals" } },
  ],
  'deeper/194-travel-in-the-bible': [
    { id: 'deeper/149-songs-of-ascents', reason: { zh: '相关一课 · 上行之诗：诗篇 120–134 篇', en: "Related lesson · The Songs of Ascents: Psalms 120–134" } },
    { id: 'curious/58-paul-to-rome', reason: { zh: '相关一课 · 保罗到罗马：风暴、船难和一个敞开的结尾', en: "Related lesson · Paul to Rome: storm, shipwreck, and an open ending" } },
    { id: 'deeper/195-music-in-the-bible', reason: { zh: '接着读 · 圣经里的音乐：琴、鼓、号和歌唱', en: "Next · Music in the Bible: harps, tambourines, trumpets, and song" } },
  ],
  'deeper/195-music-in-the-bible': [
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
    { id: 'curious/21-david-and-the-psalms', reason: { zh: '相关一课 · 大卫和诗篇：一个牧童、一位君王和他的诗', en: "Related lesson · David and the Psalms: a shepherd, a king, and his songs" } },
    { id: 'deeper/196-the-city-gate', reason: { zh: '接着读 · 城门：审判、买卖和聚会的地方', en: "Next · The city gate: a place of justice, trade, and gathering" } },
  ],
  'deeper/196-the-city-gate': [
    { id: 'deeper/168-fishing-on-galilee', reason: { zh: '接着读 · 加利利海上打鱼：门徒原来的行业', en: "Next · Fishing on the Sea of Galilee: the disciples' first trade" } },
    { id: 'curious/38-ruth', reason: { zh: '相关一课 · 路得：外族寡妇和大卫的家谱', en: "Related lesson · Ruth: a foreign widow in David's family tree" } },
    { id: 'deeper/146-the-city-thread', reason: { zh: '读深一点 · 城的主线：从巴别城到新耶路撒冷', en: "Going deeper · The city thread: from Babel to the New Jerusalem" } },
    { id: 'deeper/204-the-door-thread', reason: { zh: '读深一点 · 门的主线：从方舟的门到“我站在门外叩门”', en: "Going deeper · The door thread: from the ark's door to “I stand at the door and knock”" } },
  ],
  'seeking/55-did-paul-invent-christianity': [
    { id: 'seeking/45-did-early-christians-worship-jesus', reason: { zh: '背景 · 耶稣是神，是后来才有的说法吗？', en: "Background · Was Jesus' divinity a later idea?" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '接着想 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Thinking further · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'curious/24-paul', reason: { zh: '相关一课 · 保罗：从逼迫教会的人到使徒', en: "Related lesson · Paul: from persecutor of the church to apostle" } },
  ],
  'curious/105-eli': [
    { id: 'curious/41-samuel-and-saul', reason: { zh: '接着读 · 撒母耳和扫罗：以色列要一个王', en: "Next · Samuel and Saul: Israel asks for a king" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
  ],
  'curious/106-nathan-and-david': [
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
    { id: 'new/77-making-amends', reason: { zh: '动手做 · 我得罪了别人：认错、道歉和弥补', en: "Try it · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'curious/107-absalom', reason: { zh: '接着读 · 押沙龙：大卫家里的伤痛', en: "Next · Absalom: grief in David's household" } },
  ],
  'new/88-generations-in-church': [
    { id: 'new/29-small-groups', reason: { zh: '相关一课 · 小组和团契：在几个人中间成长', en: "Related lesson · Small groups and fellowship: growing among a few" } },
    { id: 'deeper/134-walking-with-a-new-believer', reason: { zh: '动手做 · 陪伴一位初信的人：一对一的门徒训练', en: "Try it · Walking with a new believer: one-to-one discipleship" } },
    { id: 'new/58-honouring-parents', reason: { zh: '相关一课 · 孝敬父母：成年以后怎样尊敬和照顾父母', en: "Related lesson · Honouring parents: respecting and caring for them as an adult" } },
  ],
  'curious/107-absalom': [
    { id: 'curious/42-solomon', reason: { zh: '接着读 · 所罗门：智慧的王和他偏离的心', en: "Next · Solomon: the wise king and his wandering heart" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
  ],
  'curious/108-joash': [
    { id: 'curious/101-uzziah', reason: { zh: '接着读 · 乌西雅：强盛以后心高气傲的王', en: "Next · Uzziah: the king whose heart was lifted up when he grew strong" } },
    { id: 'curious/105-eli', reason: { zh: '相关一课 · 以利：教导撒母耳听神声音的老祭司', en: "Related lesson · Eli: the old priest who taught Samuel to listen" } },
    { id: 'new/88-generations-in-church', reason: { zh: '相关一课 · 教会是一个大家庭：老年人和年轻人一起', en: "Related lesson · The church as a family: old and young together" } },
  ],
  'curious/109-two-kings-of-babylon': [
    { id: 'curious/101-uzziah', reason: { zh: '相关一课 · 乌西雅：强盛以后心高气傲的王', en: "Related lesson · Uzziah: the king whose heart was lifted up when he grew strong" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'curious/166-cyrus', reason: { zh: '接着读 · 古列（塞鲁士）：神所膏的波斯王', en: "Next · Cyrus: the Persian king whom God called his anointed" } },
  ],
  'curious/110-ananias-and-sapphira': [
    { id: 'curious/35-stephen-and-philip', reason: { zh: '接着读 · 司提反和腓利：福音走出耶路撒冷', en: "Next · Stephen and Philip" } },
    { id: 'new/17-money-and-giving', reason: { zh: '相关一课 · 金钱和奉献', en: "Related lesson · Money and giving" } },
    { id: 'new/75-inside-and-outside', reason: { zh: '相关一课 · 表里如一：人前和暗中一样', en: "Related lesson · The same inside and out: in public and in secret" } },
  ],
  'curious/111-paul-before-agrippa': [
    { id: 'curious/58-paul-to-rome', reason: { zh: '接着读 · 保罗到罗马：风暴、船难和一个敞开的结尾', en: "Next · Paul to Rome: storm, shipwreck, and an open ending" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'deeper/138-the-herods', reason: { zh: '背景 · 新约里的几个希律', en: "Background · The Herods of the New Testament" } },
    { id: 'new/117-telling-your-story', reason: { zh: '动手做 · 怎样讲自己信主的经历：简单、真实、指向耶稣', en: "Try it · How to tell the story of how you came to faith: simple, true, and pointing to Jesus" } },
  ],
  'deeper/197-the-seven-deadly-sins': [
    { id: 'new/25-growing-in-character', reason: { zh: '相关一课 · 品格的成长：圣灵所结的果子', en: "Related lesson · Growing in character: the fruit of the Spirit" } },
    { id: 'new/66-evening-review', reason: { zh: '动手做 · 一天结束的时候：感恩、省察和交托', en: "Try it · At the end of the day: thanks, reflection, and rest" } },
    { id: 'deeper/324-the-seven-virtues', reason: { zh: '接着读 · 七德：四种枢德和信、望、爱', en: "Next · The seven virtues: four cardinal virtues and faith, hope, and love" } },
  ],
  'deeper/198-liang-fa': [
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/437-william-burns', reason: { zh: '接着读 · 宾惠廉：苏格兰的奋兴布道家和戴德生的老师', en: "Next · William Chalmers Burns: the Scottish revival preacher who taught Hudson Taylor" } },
  ],
  'deeper/199-dora-yu': [
    { id: 'deeper/185-mary-stone-and-ida-kahn', reason: { zh: '相关一课 · 石美玉和康成：九江的两位女医生', en: "Related lesson · Mary Stone and Ida Kahn: two women doctors from Jiujiang" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/400-cheng-jingyi', reason: { zh: '接着读 · 诚静怡：在爱丁堡发言的中国牧师和教会合一的盼望', en: "Next · Cheng Jingyi: the Chinese pastor who spoke at Edinburgh and his hope for church unity" } },
  ],
  'deeper/200-the-harvest-thread': [
    { id: 'deeper/124-the-farming-year', reason: { zh: '背景 · 农夫的一年：圣经里的耕种和收割', en: "Background · The farmer's year: sowing and harvest in the Bible" } },
    { id: 'curious/38-ruth', reason: { zh: '相关一课 · 路得：外族寡妇和大卫的家谱', en: "Related lesson · Ruth: a foreign widow in David's family tree" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '相关一课 · 身体的复活：读哥林多前书 15 章', en: "Related lesson · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'deeper/201-the-dust-thread', reason: { zh: '接着读 · 尘土的主线：从“你本是尘土”到“属天的形状”', en: "Next · The dust thread: from “you are dust” to “the image of the heavenly”" } },
  ],
  'deeper/201-the-dust-thread': [
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '背景 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Background · Creation and new creation: from Eden to the New Jerusalem" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/202-the-blood-thread', reason: { zh: '接着读 · 血的主线：从亚伯的血到“说的比亚伯的血更美”', en: "Next · The blood thread: from Abel's blood to blood that “speaks better than that of Abel”" } },
  ],
  'deeper/202-the-blood-thread': [
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '相关一课 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Related lesson · The lamb thread: from Abel's offering to the Lamb of Revelation" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish? Views from church history" } },
    { id: 'new/71-preparing-for-communion', reason: { zh: '动手做 · 领圣餐以前：怎样预备自己', en: "Try it · Before communion: how to prepare yourself" } },
    { id: 'deeper/204-the-door-thread', reason: { zh: '接着读 · 门的主线：从方舟的门到“我站在门外叩门”', en: "Next · The door thread: from the ark's door to “I stand at the door and knock”" } },
  ],
  'new/89-growing-old': [
    { id: 'new/58-honouring-parents', reason: { zh: '相关一课 · 孝敬父母：成年以后怎样尊敬和照顾父母', en: "Related lesson · Honouring parents: respecting and caring for them as an adult" } },
    { id: 'curious/98-simeon-and-anna', reason: { zh: '相关一课 · 西面和亚拿：在圣殿里等候的两位老人', en: "Related lesson · Simeon and Anna: two old people waiting in the temple" } },
    { id: 'new/91-caregiving', reason: { zh: '接着读 · 照顾家人的时候：担当重担，也让别人帮你担', en: "Next · When you are caring for family: bearing burdens, and letting others help" } },
  ],
  'new/90-out-of-work': [
    { id: 'new/30-worry-and-anxiety', reason: { zh: '相关一课 · 忧虑的时候', en: "Related lesson · When you are anxious" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'new/106-when-plans-fail', reason: { zh: '接着读 · 考试没考好、计划失败的时候', en: "Next · When an exam goes badly or a plan falls through" } },
  ],
  'new/91-caregiving': [
    { id: 'new/47-hope', reason: { zh: '接着读 · 盼望：灵魂的锚', en: "Next · Hope: an anchor for the soul" } },
    { id: 'deeper/169-sharing-the-load', reason: { zh: '相关一课 · 分担服事：叶忒罗给摩西的建议', en: "Related lesson · Sharing the load: Jethro's advice to Moses" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
  ],
  'new/92-first-year-roadmap': [
    { id: 'new/01-reading-every-day', reason: { zh: '接着读 · 怎样开始每天读一点圣经（观察 · 解释 · 应用）', en: "Next · How to read a little every day (observe, interpret, apply)" } },
    { id: 'new/10-finding-a-church', reason: { zh: '相关一课 · 怎样找一间教会，并在那里扎根', en: "Related lesson · How to find a church and put down roots" } },
    { id: 'new/76-preparing-for-baptism', reason: { zh: '相关一课 · 受洗以前：可以怎样预备', en: "Related lesson · Before baptism: how to prepare" } },
  ],
  'seeking/56-why-jesus-came-when-he-did': [
    { id: 'seeking/44-those-who-never-heard', reason: { zh: '相关问题 · 从来没有听过福音的人会怎样？', en: "Related question · What about people who never heard the gospel?" } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: "Going deeper · How to read the Old Testament through Christ" } },
    { id: 'seeking/67-why-not-heal-everyone', reason: { zh: '接着读 · 神既然能医治，为什么没有医好每一个人？', en: "Next · If God can heal, why doesn't he heal everyone?" } },
  ],
  'deeper/203-church-money': [
    { id: 'new/17-money-and-giving', reason: { zh: '相关一课 · 金钱和奉献', en: "Related lesson · Money and giving" } },
    { id: 'deeper/142-honesty-in-work-and-business', reason: { zh: '相关一课 · 工作和生意中的诚实：公道的天平', en: "Related lesson · Honesty in work and business: just balances" } },
    { id: 'curious/108-joash', reason: { zh: '背景 · 约阿施：在圣殿里长大的王', en: "Background · Joash: the king who grew up in the temple" } },
    { id: 'deeper/397-the-character-of-leaders', reason: { zh: '接着读 · 带领者的品格：提摩太前书 3 章和提多书 1 章', en: "Next · The character of leaders: 1 Timothy 3 and Titus 1" } },
  ],
  'deeper/204-the-door-thread': [
    { id: 'deeper/196-the-city-gate', reason: { zh: '背景 · 城门：审判、买卖和聚会的地方', en: "Background · The city gate: a place of justice, trade, and gathering" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '相关一课 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Related lesson · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '相关一课 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Related lesson · The lamb thread: from Abel's offering to the Lamb of Revelation" } },
    { id: 'deeper/258-the-cloud-thread', reason: { zh: '接着读 · 云的主线：从云柱到驾云降临', en: "Next · The cloud thread: from the pillar of cloud to coming with the clouds" } },
  ],
  'curious/112-two-parables-of-grace': [
    { id: 'curious/85-parables-of-prayer', reason: { zh: '接着读 · 耶稣讲祷告的三个比喻：半夜借饼、寡妇和官、法利赛人和税吏', en: "Next · Three parables Jesus told about prayer: the friend at midnight, the widow and the judge, the Pharisee and the tax collector" } },
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'seeking/12-grace', reason: { zh: '相关问题 · 恩典：为什么得救不能靠自己挣？', en: "Related question · Grace: why salvation can't be earned" } },
  ],
  'curious/113-jesus-washes-feet': [
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 恩赐和服事：每个人都有用处', en: "Try it · Gifts and serving: everyone has a part" } },
    { id: 'curious/164-anointing-at-bethany', reason: { zh: '接着读 · 伯大尼的香膏：“她在我身上做的是一件美事”', en: "Next · The anointing at Bethany: “She has done a good work for me”" } },
  ],
  'new/93-reading-proverbs': [
    { id: 'new/74-when-reading-feels-dry', reason: { zh: '接着读 · 读经觉得枯燥的时候', en: "Next · When Bible reading feels dry" } },
    { id: 'deeper/94-guide-proverbs', reason: { zh: '读深一点 · 逐卷导读：箴言', en: "Going deeper · Book guide: Proverbs" } },
    { id: 'deeper/07-reading-psalms-and-wisdom', reason: { zh: '读深一点 · 怎样读诗篇和智慧书', en: "Going deeper · How to read the Psalms and the wisdom books" } },
  ],
  'deeper/205-psalm-46': [
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'deeper/281-psalm-84', reason: { zh: '接着读 · 读诗篇 84 篇：你的居所何等可爱', en: "Next · Reading Psalm 84: how lovely are your dwellings" } },
  ],
  'deeper/206-psalm-139': [
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'seeking/52-imprecatory-psalms', reason: { zh: '相关问题 · 诗篇里求神报应的祷告，怎么读？', en: "Related question · How should we read the psalms that call down judgment?" } },
    { id: 'deeper/207-psalm-23', reason: { zh: '接着读 · 读诗篇 23 篇：耶和华是我的牧者', en: "Next · Reading Psalm 23: Yahweh is my shepherd" } },
  ],
  'deeper/207-psalm-23': [
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'deeper/282-psalm-16', reason: { zh: '接着读 · 读诗篇 16 篇：你必将生命的道路指示我', en: "Next · Reading Psalm 16: you will show me the path of life" } },
  ],
  'deeper/208-psalm-103': [
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'deeper/201-the-dust-thread', reason: { zh: '读深一点 · 尘土的主线：从“你本是尘土”到“属天的形状”', en: "Going deeper · The dust thread: from “you are dust” to “the image of the heavenly”" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
    { id: 'curious/143-the-golden-calf', reason: { zh: '背景 · 金牛犊和摩西的代求：有怜悯有恩典的神', en: "Background · The golden calf and Moses' prayer: a merciful and gracious God" } },
    { id: 'deeper/488-psalm-116', reason: { zh: '接着读 · 读诗篇 116 篇：我爱耶和华，因为他听了我的声音', en: "Next · Reading Psalm 116: I love the Lord, because he listens to my voice" } },
  ],
  'deeper/209-psalm-90': [
    { id: 'new/70-using-time', reason: { zh: '动手做 · 爱惜光阴：勤劳，也不被忙碌吞没', en: "Try it · Making the most of time: diligent, without being swallowed by busyness" } },
    { id: 'new/89-growing-old', reason: { zh: '相关一课 · 年老的时候：神说“我仍怀搋”', en: "Related lesson · Growing old: God says, “I will carry you”" } },
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '相关问题 · 人死了以后会怎样？', en: "Related question · What happens after we die?" } },
    { id: 'deeper/398-psalm-13', reason: { zh: '接着读 · 读诗篇 13 篇：耶和华啊，你忘记我要到几时呢？', en: "Next · Reading Psalm 13: How long, Yahweh? Will you forget me forever?" } },
  ],
  'deeper/210-psalms-42-43': [
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'new/47-hope', reason: { zh: '相关一课 · 盼望：灵魂的锚', en: "Related lesson · Hope: an anchor for the soul" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'deeper/279-psalm-73', reason: { zh: '接着读 · 读诗篇 73 篇：等我进了神的圣所', en: "Next · Reading Psalm 73: until I entered God's sanctuary" } },
  ],
  'deeper/211-psalm-32': [
    { id: 'curious/106-nathan-and-david', reason: { zh: '相关一课 · “你就是那人！”拿单、大卫和诗篇 51 篇', en: "Related lesson · “You are the man!” Nathan, David, and Psalm 51" } },
    { id: 'deeper/147-confession-across-traditions', reason: { zh: '读深一点 · 认罪：各传统怎样做', en: "Going deeper · Confession: how the traditions practise it" } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
    { id: 'deeper/250-psalm-51', reason: { zh: '接着读 · 读诗篇 51 篇：神啊，求你为我造清洁的心', en: "Next · Reading Psalm 51: create in me a clean heart, O God" } },
  ],
  'deeper/212-psalm-22': [
    { id: 'curious/12-why-the-cross', reason: { zh: '相关问题 · 耶稣为什么死在十字架上？', en: "Related question · Why did Jesus die on a cross?" } },
    { id: 'seeking/32-why-does-god-seem-hidden', reason: { zh: '相关问题 · 如果有神，为什么他好像藏起来了？', en: "Related question · If God exists, why does he seem hidden?" } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: "Going deeper · How to read the Old Testament through Christ" } },
    { id: 'deeper/213-psalm-8', reason: { zh: '接着读 · 读诗篇 8 篇：人算什么，你竟顾念他？', en: "Next · Reading Psalm 8: what is man, that you think of him?" } },
  ],
  'deeper/213-psalm-8': [
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'deeper/103-the-image-thread', reason: { zh: '读深一点 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Going deeper · The image thread: from “in God's image” to “transformed into the same image”" } },
    { id: 'deeper/143-creation-and-stewardship', reason: { zh: '相关一课 · 受造的世界：管理、看守和顾惜', en: "Related lesson · The created world: rule, keeping, and care" } },
    { id: 'deeper/214-psalm-19', reason: { zh: '接着读 · 读诗篇 19 篇：诸天述说神的荣耀', en: "Next · Reading Psalm 19: the heavens declare the glory of God" } },
  ],
  'deeper/214-psalm-19': [
    { id: 'deeper/165-how-god-reveals-himself', reason: { zh: '读深一点 · 神怎样让人认识他：受造之物、良心、圣经和基督', en: "Going deeper · How God makes himself known: creation, conscience, Scripture, and Christ" } },
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
    { id: 'new/66-evening-review', reason: { zh: '动手做 · 一天结束的时候：感恩、省察和交托', en: "Try it · At the end of the day: thanks, reflection, and rest" } },
    { id: 'deeper/345-psalm-119', reason: { zh: '接着读 · 读诗篇 119 篇：你的话是我脚前的灯', en: "Next · Reading Psalm 119: your word is a lamp to my feet" } },
  ],
  'deeper/215-romans-8': [
    { id: 'deeper/137-adoption', reason: { zh: '读深一点 · 得儿子的名分：成为神的儿女', en: "Going deeper · Adoption: becoming children of God" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'new/15-assurance', reason: { zh: '相关问题 · 我怎么知道自己得救了？', en: "Related question · How can I know that I am saved?" } },
    { id: 'deeper/422-romans-9', reason: { zh: '接着读 · 读罗马书 9 章：保罗的忧愁和神的怜悯', en: "Next · Reading Romans 9: Paul's sorrow and God's mercy" } },
  ],
  'deeper/216-john-17': [
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
    { id: 'new/86-pauls-prayers', reason: { zh: '相关一课 · 跟着保罗为人祷告：书信里的几段祷告', en: "Related lesson · Praying with Paul: the prayers in his letters" } },
    { id: 'seeking/26-why-so-many-denominations', reason: { zh: '相关问题 · 基督教为什么有那么多宗派？', en: "Related question · Why are there so many Christian denominations?" } },
    { id: 'deeper/538-john-19', reason: { zh: '接着读 · 读约翰福音 19 章：你们看这个人，成了', en: "Next · Reading John 19: behold the man; it is finished" } },
  ],
  'deeper/217-isaiah-40': [
    { id: 'deeper/24-guide-isaiah', reason: { zh: '背景 · 逐卷导读：以赛亚书', en: "Background · Book guide: Isaiah" } },
    { id: 'curious/37-john-the-baptist', reason: { zh: '相关一课 · 施洗约翰：为耶稣预备道路的人', en: "Related lesson · John the Baptist: the one who prepared the way for Jesus" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '动手做 · 等候神：还没有答案的时候', en: "Try it · Waiting on God: when the answer has not come" } },
    { id: 'deeper/483-isaiah-41', reason: { zh: '接着读 · 读以赛亚书 41 章：你不要害怕，因为我与你同在', en: "Next · Reading Isaiah 41: do not be afraid, for I am with you" } },
  ],
  'deeper/218-philippians-2': [
    { id: 'deeper/70-guide-philippians', reason: { zh: '背景 · 逐卷导读：腓立比书', en: "Background · Book guide: Philippians" } },
    { id: 'new/64-humility', reason: { zh: '动手做 · 谦卑：看自己合乎中道', en: "Try it · Humility: thinking of yourself rightly" } },
    { id: 'seeking/45-did-early-christians-worship-jesus', reason: { zh: '相关问题 · 耶稣是神，是后来才有的说法吗？', en: "Related question · Was Jesus' divinity a later idea?" } },
    { id: 'deeper/291-philippians-3', reason: { zh: '接着读 · 读腓立比书 3 章：忘记背后，努力面前，向着标竿直跑', en: "Next · Reading Philippians 3: forgetting what is behind, I press on toward the goal" } },
  ],
  'deeper/219-ephesians-2': [
    { id: 'deeper/52-guide-ephesians', reason: { zh: '背景 · 逐卷导读：以弗所书', en: "Background · Book guide: Ephesians" } },
    { id: 'seeking/12-grace', reason: { zh: '相关问题 · 恩典：为什么得救不能靠自己挣？', en: "Related question · Grace: why salvation can't be earned" } },
    { id: 'curious/73-jerusalem-council', reason: { zh: '相关一课 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Related lesson · The Jerusalem council: must Gentiles keep the law first?" } },
    { id: 'deeper/423-ephesians-3', reason: { zh: '接着读 · 读以弗所书 3 章：福音的奥秘和基督长阔高深的爱', en: "Next · Reading Ephesians 3: the mystery of the gospel and the breadth and depth of Christ's love" } },
  ],
  'deeper/220-hebrews-11': [
    { id: 'deeper/28-guide-hebrews', reason: { zh: '背景 · 逐卷导读：希伯来书', en: "Background · Book guide: Hebrews" } },
    { id: 'seeking/43-abraham-and-isaac', reason: { zh: '相关问题 · 神为什么叫亚伯拉罕献以撒？', en: "Related question · Why did God tell Abraham to offer Isaac?" } },
    { id: 'deeper/61-the-prosperity-gospel', reason: { zh: '相关一课 · 成功神学：信心会带来健康和财富吗？', en: "Related lesson · The prosperity gospel: does faith bring health and wealth?" } },
    { id: 'deeper/264-hebrews-12', reason: { zh: '接着读 · 读希伯来书 12 章：存心忍耐，仰望耶稣', en: "Next · Reading Hebrews 12: running with perseverance, looking to Jesus" } },
  ],
  'deeper/221-1-john-4': [
    { id: 'deeper/82-guide-1-john', reason: { zh: '背景 · 逐卷导读：约翰一书', en: "Background · Book guide: 1 John" } },
    { id: 'new/60-love', reason: { zh: '相关一课 · 爱是恒久忍耐：读哥林多前书 13 章', en: "Related lesson · Love is patient: reading 1 Corinthians 13" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'deeper/462-1-john-5', reason: { zh: '接着读 · 读约翰一书 5 章：胜过世界的信心，叫你们知道自己有永生', en: "Next · Reading 1 John 5: the faith that overcomes the world, that you may know you have eternal life" } },
  ],
  'deeper/222-2-corinthians-4': [
    { id: 'deeper/88-guide-2-corinthians', reason: { zh: '背景 · 逐卷导读：哥林多后书', en: "Background · Book guide: 2 Corinthians" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'deeper/358-2-corinthians-5', reason: { zh: '接着读 · 读哥林多后书 5 章：新造的人，劝人与神和好', en: "Next · Reading 2 Corinthians 5: a new creation, and the ministry of reconciliation" } },
  ],
  'deeper/223-james-1': [
    { id: 'deeper/53-guide-james', reason: { zh: '背景 · 逐卷导读：雅各书', en: "Background · Book guide: James" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑、受试探的时候', en: "Related lesson · When doubts and temptations come" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '读深一点 · 说话的伦理：诚实、传闲话和舌头', en: "Going deeper · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'deeper/379-james-2', reason: { zh: '接着读 · 读雅各书 2 章：不可按外貌待人，信心没有行为是死的', en: "Next · Reading James 2: show no partiality; faith without works is dead" } },
  ],
  'seeking/57-too-bad-to-be-forgiven': [
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '接着想 · “信”是什么意思？', en: "Thinking further · What does it mean to believe?" } },
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son" } },
    { id: 'seeking/39-the-unforgivable-sin', reason: { zh: '相关问题 · 什么是“不得赦免的罪”？我会不会犯了？', en: "Related question · What is the “unforgivable sin”? Could I have committed it?" } },
  ],
  'seeking/58-foreknowledge-and-freedom': [
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '读深一点 · 神的主权和人的选择', en: "Going deeper · God's sovereignty and human choice" } },
    { id: 'deeper/121-providence', reason: { zh: '读深一点 · 神的护理：神怎样托住并引导万事', en: "Going deeper · Providence: how God upholds and guides all things" } },
    { id: 'deeper/54-the-attributes-of-god', reason: { zh: '相关一课 · 神是怎样的神：神的属性和几场争论', en: "Related lesson · What is God like? God's attributes and some debates" } },
    { id: 'seeking/78-does-god-change-his-mind', reason: { zh: '接着读 · 圣经说神“后悔”，神会改变心意吗？', en: "Next · The Bible says God “relented.” Does God change his mind?" } },
  ],
  'seeking/59-believing-with-questions': [
    { id: 'seeking/50-praying-before-believing', reason: { zh: '接着想 · 还没信，可以祷告吗？', en: "Thinking further · Can I pray before I believe?" } },
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '背景 · “信”是什么意思？', en: "Background · What does it mean to believe?" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '相关问题 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Related question · Did Jesus really rise? How historians look at the evidence" } },
  ],
  'deeper/224-pandita-ramabai': [
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '背景 · 近代宣教运动：福音怎样传到世界各地', en: "Background · The modern missionary movement: how the gospel reached the world" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '相关一课 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Related lesson · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'deeper/330-amy-carmichael', reason: { zh: '接着读 · 艾米·卡迈克尔：杜纳威的“阿妈”', en: "Next · Amy Carmichael: “Amma” of Dohnavur" } },
  ],
  'deeper/225-wilberforce': [
    { id: 'seeking/36-the-bible-and-slavery', reason: { zh: '相关问题 · 圣经支持奴隶制吗？', en: "Related question · Does the Bible support slavery?" } },
    { id: 'seeking/15-wrongs-done-by-the-church', reason: { zh: '相关问题 · 教会做过很多错事，基督教还可信吗？', en: "Related question · The church has done great wrong. Can Christianity still be believed?" } },
    { id: 'deeper/286-william-carey', reason: { zh: '接着读 · 克理威廉：鞋匠、塞兰坡和一场烧毁译稿的大火', en: "Next · William Carey: a shoemaker, Serampore, and the fire that burned the translations" } },
    { id: 'deeper/317-john-wesley', reason: { zh: '相关一课 · 约翰·卫斯理：“心里异样地温暖”和马背上的传道人', en: "Related lesson · John Wesley: a heart “strangely warmed” and a preacher on horseback" } },
  ],
  'deeper/226-jan-hus': [
    { id: 'deeper/80-the-english-bible', reason: { zh: '相关一课 · 英文圣经的故事：从威克里夫到钦定本', en: "Related lesson · The story of the English Bible: from Wycliffe to the King James Version" } },
    { id: 'seeking/15-wrongs-done-by-the-church', reason: { zh: '相关问题 · 教会做过很多错事，基督教还可信吗？', en: "Related question · The church has done great wrong. Can Christianity still be believed?" } },
    { id: 'deeper/367-thomas-a-kempis', reason: { zh: '接着读 · 托马斯·厄·肯培：修道院里的抄经人和《效法基督》', en: "Next · Thomas à Kempis: the copyist in the monastery and The Imitation of Christ" } },
  ],
  'deeper/227-ethiopian-church': [
    { id: 'deeper/123-the-desert-fathers', reason: { zh: '接着读 · 旷野教父：安东尼、帕科米乌和修道生活的开始', en: "Next · The Desert Fathers" } },
    { id: 'seeking/24-is-christianity-western', reason: { zh: '相关问题 · 基督教是西方的宗教吗？', en: "Related question · Is Christianity a Western religion?" } },
    { id: 'curious/35-stephen-and-philip', reason: { zh: '相关一课 · 司提反和腓利：福音走出耶路撒冷', en: "Related lesson · Stephen and Philip: the gospel moves beyond Jerusalem" } },
  ],
  'deeper/228-samuel-ajayi-crowther': [
    { id: 'deeper/189-george-muller', reason: { zh: '接着读 · 慕勒：布里斯托的孤儿院和祷告', en: "Next · George Müller: the orphan houses of Bristol and prayer" } },
    { id: 'deeper/225-wilberforce', reason: { zh: '背景 · 威伯福斯：一位议员和废除奴隶贸易的漫长努力', en: "Background · William Wilberforce: a member of Parliament and the long fight against the slave trade" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
  ],
  'deeper/229-pascal': [
    { id: 'seeking/08-science-and-faith', reason: { zh: '相关问题 · 科学和信仰一定有冲突吗？', en: "Related question · Must science and faith be in conflict?" } },
    { id: 'seeking/32-why-does-god-seem-hidden', reason: { zh: '相关问题 · 如果有神，为什么他好像藏起来了？', en: "Related question · If God exists, why does he seem hidden?" } },
    { id: 'deeper/303-brother-lawrence', reason: { zh: '接着读 · 劳伦斯弟兄：在厨房里操练与神同在', en: "Next · Brother Lawrence: practising the presence of God in the kitchen" } },
  ],
  'deeper/230-ding-limei': [
    { id: 'deeper/199-dora-yu', reason: { zh: '接着读 · 余慈度：从医生到奋兴布道家', en: "Next · Dora Yu: from doctor to revival preacher" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/173-john-sung', reason: { zh: '相关一课 · 宋尚节：一位布道家的十七年', en: "Related lesson · John Sung: an evangelist's seventeen years" } },
  ],
  'new/94-distracted-in-prayer': [
    { id: 'new/57-keeping-a-journal', reason: { zh: '接着读 · 写灵修笔记：记下神的作为', en: "Next · Keeping a journal: recording what God has done" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '相关一课 · 忧虑的时候', en: "Related lesson · When you are anxious" } },
  ],
  'new/95-unanswered-prayer': [
    { id: 'new/54-silence-and-solitude', reason: { zh: '接着读 · 安静和独处：在神面前静下来', en: "Next · Silence and solitude: becoming still before God" } },
    { id: 'seeking/17-does-prayer-work', reason: { zh: '相关问题 · 祷告有用吗？', en: "Related question · Does prayer work?" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '相关一课 · 等候神：还没有答案的时候', en: "Related lesson · Waiting on God: when the answer has not come" } },
    { id: 'curious/85-parables-of-prayer', reason: { zh: '背景 · 耶稣讲祷告的三个比喻：半夜借饼、寡妇和官、法利赛人和税吏', en: "Background · Three parables Jesus told about prayer: the friend at midnight, the widow and the judge, the Pharisee and the tax collector" } },
    { id: 'curious/141-gethsemane', reason: { zh: '相关一课 · 客西马尼园：“愿你的意旨成全”', en: "Related lesson · Gethsemane: “your desire be done”" } },
  ],
  'deeper/231-deuteronomy-6': [
    { id: 'new/37-the-ten-commandments', reason: { zh: '相关一课 · 十诫：神给蒙救之民的十句话', en: "Related lesson · The Ten Commandments: ten words for a rescued people" } },
    { id: 'new/36-reading-and-praying-at-home', reason: { zh: '动手做 · 在家里一起读经祷告', en: "Try it · Reading the Bible and praying together at home" } },
    { id: 'deeper/506-deuteronomy-30', reason: { zh: '接着读 · 读申命记 30 章：你要拣选生命', en: "Next · Reading Deuteronomy 30: choose life" } },
  ],
  'deeper/232-jeremiah-31': [
    { id: 'curious/46-jeremiah', reason: { zh: '背景 · 耶利米：流泪的先知和新约的应许', en: "Background · Jeremiah: the weeping prophet and the promise of a new covenant" } },
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线：从挪亚、亚伯拉罕、西奈、大卫到新约', en: "Going deeper · The Covenant Thread: Noah, Abraham, Sinai, David, and the New Covenant" } },
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '背景 · 逐卷导读：耶利米书', en: "Background · Book guide: Jeremiah" } },
    { id: 'deeper/548-jeremiah-32', reason: { zh: '接着读 · 读耶利米书 32 章：在被围困的城里买一块地', en: "Next · Reading Jeremiah 32: buying a field in a besieged city" } },
  ],
  'deeper/233-colossians-1': [
    { id: 'deeper/85-guide-colossians-philemon', reason: { zh: '背景 · 逐卷导读：歌罗西书和腓利门书', en: "Background · Book guide: Colossians and Philemon" } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Who is Jesus? Truly God and truly human" } },
    { id: 'deeper/431-colossians-2', reason: { zh: '接着读 · 读歌罗西书 2 章：在他里面生根建造，在他里面得了丰盛', en: "Next · Reading Colossians 2: rooted and built up in him, made full in him" } },
  ],
  'deeper/234-micah-6': [
    { id: 'curious/64-amos-and-micah', reason: { zh: '背景 · 阿摩司和弥迦：神向你所要的是什么', en: "Background · Amos and Micah: what God requires of you" } },
    { id: 'deeper/142-honesty-in-work-and-business', reason: { zh: '相关一课 · 工作和生意中的诚实：公道的天平', en: "Related lesson · Honesty in work and business: just balances" } },
    { id: 'curious/82-balaam', reason: { zh: '相关一课 · 巴兰和他的驴：想咒诅，却说出了祝福', en: "Related lesson · Balaam and his donkey: hired to curse, he spoke blessing" } },
    { id: 'deeper/481-micah-7', reason: { zh: '接着读 · 读弥迦书 7 章：我虽跌倒，却要起来；有何神像你', en: "Next · Reading Micah 7: when I fall, I will arise; who is a God like you?" } },
  ],
  'deeper/235-habakkuk-3': [
    { id: 'curious/61-habakkuk', reason: { zh: '背景 · 哈巴谷：一个向神抱怨、最后歌唱的先知', en: "Background · Habakkuk: a prophet who complained to God and ended up singing" } },
    { id: 'new/95-unanswered-prayer', reason: { zh: '相关一课 · 祷告好像没有回应的时候', en: "Related lesson · When prayer seems to go unanswered" } },
    { id: 'new/83-joy', reason: { zh: '相关一课 · 喜乐：在难处中也能喜乐吗？', en: "Related lesson · Joy: can we rejoice even in hard times?" } },
    { id: 'deeper/478-zechariah-4', reason: { zh: '接着读 · 读撒迦利亚书 4 章：不是倚靠势力，乃是倚靠我的灵', en: "Next · Reading Zechariah 4: by my Spirit, says the Lord" } },
  ],
  'deeper/236-lamentations-3': [
    { id: 'deeper/96-guide-lamentations', reason: { zh: '背景 · 逐卷导读：耶利米哀歌', en: "Background · Book guide: Lamentations" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'new/85-morning-prayer', reason: { zh: '动手做 · 一天开始的时候：早晨的祷告', en: "Try it · At the start of the day: morning prayer" } },
    { id: 'deeper/443-ezekiel-34', reason: { zh: '接着读 · 读以西结书 34 章：祸哉，只知牧养自己的牧人；我必亲自寻找我的羊', en: "Next · Reading Ezekiel 34: woe to the shepherds who feed themselves; I myself will seek my sheep" } },
  ],
  'deeper/237-isaiah-55': [
    { id: 'deeper/122-the-water-thread', reason: { zh: '读深一点 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Going deeper · The water thread: from “the Spirit hovering over the waters” to “a river of water of life”" } },
    { id: 'seeking/12-grace', reason: { zh: '相关问题 · 恩典：为什么得救不能靠自己挣？', en: "Related question · Grace: why salvation can't be earned" } },
    { id: 'deeper/404-isaiah-58', reason: { zh: '接着读 · 读以赛亚书 58 章：神所拣选的禁食', en: "Next · Reading Isaiah 58: the fast that God has chosen" } },
  ],
  'deeper/238-ephesians-6': [
    { id: 'deeper/128-angels-and-spiritual-powers', reason: { zh: '读深一点 · 天使、魔鬼和属灵的争战：圣经说了什么', en: "Going deeper · Angels, the devil, and spiritual warfare: what the Bible says" } },
    { id: 'deeper/52-guide-ephesians', reason: { zh: '背景 · 逐卷导读：以弗所书', en: "Background · Book guide: Ephesians" } },
    { id: 'deeper/360-philippians-1', reason: { zh: '接着读 · 读腓立比书 1 章：我活着就是基督', en: "Next · Reading Philippians 1: for me to live is Christ" } },
  ],
  'deeper/239-1-peter-1': [
    { id: 'deeper/73-guide-1-peter', reason: { zh: '背景 · 逐卷导读：彼得前书', en: "Background · Book guide: 1 Peter" } },
    { id: 'new/47-hope', reason: { zh: '相关一课 · 盼望：灵魂的锚', en: "Related lesson · Hope: an anchor for the soul" } },
    { id: 'deeper/454-1-peter-2', reason: { zh: '接着读 · 读彼得前书 2 章：活石、君尊的祭司和跟随他的脚踪', en: "Next · Reading 1 Peter 2: living stones, a royal priesthood, and following in his steps" } },
  ],
  'deeper/240-romans-12': [
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 恩赐和服事：每个人都有用处', en: "Try it · Gifts and serving: everyone has a part" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '相关一课 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Related lesson · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
    { id: 'deeper/27-guide-romans', reason: { zh: '背景 · 逐卷导读：罗马书', en: "Background · Book guide: Romans" } },
    { id: 'deeper/491-romans-15', reason: { zh: '接着读 · 读罗马书 15 章：彼此接纳，愿使人有盼望的神', en: "Next · Reading Romans 15: accept one another, and the God of hope" } },
  ],
  'deeper/241-john-15': [
    { id: 'deeper/172-the-vine-thread', reason: { zh: '读深一点 · 葡萄树的主线：从“葡萄园之歌”到“我是真葡萄树”', en: "Going deeper · The vine thread: from “the song of the vineyard” to “I am the true vine”" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '读深一点 · 在基督里：与基督联合', en: "Going deeper · In Christ: union with Christ" } },
    { id: 'deeper/475-john-16', reason: { zh: '接着读 · 读约翰福音 16 章：保惠师要来，忧愁要变为喜乐', en: "Next · Reading John 16: the Counselor will come, and sorrow will turn into joy" } },
  ],
  'deeper/242-luke-24-emmaus': [
    { id: 'curious/59-after-the-resurrection', reason: { zh: '背景 · 复活以后的相遇：以马忤斯、多马和加利利海边', en: "Background · Meetings after the resurrection: Emmaus, Thomas, and the Sea of Galilee" } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: "Going deeper · How to read the Old Testament through Christ" } },
    { id: 'deeper/187-how-the-nt-quotes-the-ot', reason: { zh: '读深一点 · 新约怎样引用旧约：应验、模式和鉴戒', en: "Going deeper · How the New Testament quotes the Old: fulfilment, pattern, and example" } },
    { id: 'deeper/254-john-1', reason: { zh: '接着读 · 读约翰福音 1 章：太初有道，道成了肉身', en: "Next · Reading John 1: in the beginning was the Word, and the Word became flesh" } },
  ],
  'deeper/243-clean-and-unclean': [
    { id: 'deeper/113-greek-philosophy-and-the-gospel', reason: { zh: '接着读 · 保罗在雅典：斯多亚派、伊壁鸠鲁派和福音', en: "Next · Paul in Athens: Stoics, Epicureans, and the gospel" } },
    { id: 'curious/103-jairus-and-the-woman', reason: { zh: '相关一课 · 睚鲁的女儿和患血漏的女人：路上被打断的神迹', en: "Related lesson · Jairus's daughter and the woman who touched his cloak: an interrupted miracle" } },
    { id: 'curious/95-peter-and-cornelius', reason: { zh: '相关一课 · 彼得和哥尼流：神不偏待人', en: "Related lesson · Peter and Cornelius: God shows no favouritism" } },
  ],
  'deeper/244-weddings-in-the-bible': [
    { id: 'deeper/129-the-bride-thread', reason: { zh: '读深一点 · 新郎和新妇的主线：从伊甸的婚姻到羔羊的婚筵', en: "Going deeper · The bridegroom and bride thread: from the marriage in Eden to the wedding supper of the Lamb" } },
    { id: 'curious/83-matthew-25', reason: { zh: '相关一课 · 等候主再来的三个比喻：十个童女、按才受托、绵羊和山羊', en: "Related lesson · Three parables about waiting for the Lord: the ten virgins, the talents, and the sheep and goats" } },
    { id: 'deeper/313-children-in-bible-times', reason: { zh: '接着读 · 圣经时代的孩子：断奶、提问和长大', en: "Next · Children in Bible times: weaning, questions, and growing up" } },
  ],
  'deeper/245-tax-collectors': [
    { id: 'deeper/188-pharisees-and-sadducees', reason: { zh: '接着读 · 法利赛人和撒都该人：福音书里的几群人', en: "Next · Pharisees and Sadducees: groups we meet in the Gospels" } },
    { id: 'curious/18-people-jesus-met', reason: { zh: '相关一课 · 耶稣遇见的三个人', en: "Related lesson · Three people Jesus met" } },
    { id: 'curious/85-parables-of-prayer', reason: { zh: '相关一课 · 耶稣讲祷告的三个比喻：半夜借饼、寡妇和官、法利赛人和税吏', en: "Related lesson · Three parables Jesus told about prayer: the friend at midnight, the widow and the judge, the Pharisee and the tax collector" } },
  ],
  'deeper/246-benedict': [
    { id: 'deeper/123-the-desert-fathers', reason: { zh: '背景 · 旷野教父：安东尼、帕科米乌和修道生活的开始', en: "Background · The Desert Fathers: Antony, Pachomius, and the beginnings of monastic life" } },
    { id: 'new/49-hospitality', reason: { zh: '动手做 · 接待：打开家门和饭桌', en: "Try it · Hospitality: opening your door and your table" } },
    { id: 'deeper/248-iconoclasm', reason: { zh: '接着读 · 圣像之争：教会里可以有图像吗？', en: "Next · The iconoclast controversy: may the church use images?" } },
  ],
  'deeper/247-council-of-trent': [
    { id: 'deeper/131-the-anabaptists', reason: { zh: '接着读 · 重洗派：宗教改革里的另一支', en: "Next · The Anabaptists: another branch of the Reformation" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'seeking/26-why-so-many-denominations', reason: { zh: '相关问题 · 基督教为什么有那么多宗派？', en: "Related question · Why are there so many Christian denominations?" } },
  ],
  'deeper/248-iconoclasm': [
    { id: 'deeper/181-cyril-and-methodius', reason: { zh: '接着读 · 西里尔和美多德：为斯拉夫人造字译经', en: "Next · Cyril and Methodius: an alphabet and a Bible for the Slavs" } },
    { id: 'deeper/32-east-and-west', reason: { zh: '相关一课 · 东方和西方：1054 年的大分裂', en: "Related lesson · East and West: the great schism of 1054" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '相关一课 · 十诫：神给蒙救之民的十句话', en: "Related lesson · The Ten Commandments: ten words for a rescued people" } },
  ],
  'deeper/249-when-leaders-are-tired': [
    { id: 'deeper/203-church-money', reason: { zh: '接着读 · 管理教会的钱：忠心、透明和可信', en: "Next · Handling the church's money: faithful, transparent, and trustworthy" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '相关一课 · 停下来：安息、休息和睡觉', en: "Related lesson · Stopping: Sabbath, rest, and sleep" } },
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'deeper/169-sharing-the-load', reason: { zh: '相关一课 · 分担服事：叶忒罗给摩西的建议', en: "Related lesson · Sharing the load: Jethro's advice to Moses" } },
  ],
  'deeper/250-psalm-51': [
    { id: 'curious/106-nathan-and-david', reason: { zh: '背景 · “你就是那人！”拿单、大卫和诗篇 51 篇', en: "Background · “You are the man!” Nathan, David, and Psalm 51" } },
    { id: 'deeper/147-confession-across-traditions', reason: { zh: '读深一点 · 认罪：各传统怎样做', en: "Going deeper · Confession: how the traditions practise it" } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
    { id: 'deeper/280-psalm-130', reason: { zh: '接着读 · 读诗篇 130 篇：我从深处向你求告', en: "Next · Reading Psalm 130: out of the depths I have cried to you" } },
  ],
  'deeper/251-the-temple-in-jesus-day': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 圣殿主线：神要与人同住', en: "Going deeper · The temple thread: God wants to live among his people" } },
    { id: 'curious/48-the-return', reason: { zh: '背景 · 回到耶路撒冷：重建圣殿、城墙和信仰', en: "Background · Returning to Jerusalem: rebuilding the temple, the walls, and faith" } },
    { id: 'curious/98-simeon-and-anna', reason: { zh: '相关一课 · 西面和亚拿：在圣殿里等候的两位老人', en: "Related lesson · Simeon and Anna: two old people waiting in the temple" } },
    { id: 'deeper/382-priests-and-levites', reason: { zh: '接着读 · 祭司和利未人：会幕和圣殿里的服事', en: "Next · Priests and Levites: serving in the tabernacle and the temple" } },
  ],
  'new/96-when-guilt-lingers': [
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
    { id: 'new/77-making-amends', reason: { zh: '动手做 · 我得罪了别人：认错、道歉和弥补', en: "Try it · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'new/15-assurance', reason: { zh: '相关一课 · 我怎么知道自己得救了？', en: "Related lesson · How can I know that I am saved?" } },
    { id: 'deeper/250-psalm-51', reason: { zh: '读深一点 · 读诗篇 51 篇：神啊，求你为我造清洁的心', en: "Going deeper · Reading Psalm 51: create in me a clean heart, O God" } },
    { id: 'new/149-regret', reason: { zh: '相关一课 · 后悔的时候：过去的事，神还能用吗？', en: "Related lesson · When you live with regret: can God still use what is past?" } },
  ],
  'deeper/252-perpetua-and-felicity': [
    { id: 'deeper/145-athanasius', reason: { zh: '接着读 · 亚他那修：五次被流放的主教', en: "Next · Athanasius: the bishop exiled five times" } },
    { id: 'deeper/120-the-apostolic-fathers', reason: { zh: '背景 · 使徒之后的第一代：革利免、伊格纳修、坡旅甲和游斯丁', en: "Background · The generation after the apostles: Clement, Ignatius, Polycarp, and Justin" } },
    { id: 'deeper/104-augustine', reason: { zh: '相关一课 · 奥古斯丁：《忏悔录》和《上帝之城》', en: "Related lesson · Augustine: the Confessions and the City of God" } },
  ],
  'seeking/60-why-did-god-choose-israel': [
    { id: 'seeking/48-why-do-the-wicked-prosper', reason: { zh: '接着想 · 为什么恶人亨通，好人受苦？', en: "Thinking further · Why do the wicked prosper while good people suffer?" } },
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '背景 · 亚伯拉罕：一个家族和一个应许', en: "Background · Abraham: one family and one promise" } },
    { id: 'curious/28-jonah', reason: { zh: '相关一课 · 约拿：一个不愿意去的先知', en: "Related lesson · Jonah: the prophet who did not want to go" } },
    { id: 'curious/38-ruth', reason: { zh: '相关一课 · 路得：外族寡妇和大卫的家谱', en: "Related lesson · Ruth: a foreign widow in David's family tree" } },
  ],
  'deeper/253-isaiah-6': [
    { id: 'curious/47-isaiah', reason: { zh: '入门 · 以赛亚：圣者的异象和受苦的仆人', en: "First look · Isaiah: a vision of the Holy One and the suffering servant" } },
    { id: 'curious/101-uzziah', reason: { zh: '背景 · 乌西雅：强盛以后心高气傲的王', en: "Background · Uzziah: the king whose heart was lifted up when he grew strong" } },
    { id: 'deeper/174-the-fire-thread', reason: { zh: '读深一点 · 火的主线：从烧着的荆棘到“舌头如火焰”', en: "Going deeper · The fire thread: from the burning bush to “tongues like fire”" } },
    { id: 'deeper/315-the-holiness-of-god', reason: { zh: '相关一课 · 神的圣洁：“圣哉！圣哉！圣哉！”和“你们要圣洁”', en: "Related lesson · The holiness of God: “Holy, holy, holy” and “You shall be holy”" } },
    { id: 'deeper/353-isaiah-9', reason: { zh: '接着读 · 读以赛亚书 9 章：在黑暗中行走的百姓看见了大光', en: "Next · Reading Isaiah 9: the people who walked in darkness have seen a great light" } },
  ],
  'deeper/254-john-1': [
    { id: 'deeper/26-guide-john', reason: { zh: '背景 · 逐卷导读：约翰福音', en: "Background · Book guide: John" } },
    { id: 'curious/53-i-am-sayings', reason: { zh: '相关一课 · 耶稣说“我是……”：约翰福音里的七句话', en: "Related lesson · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'deeper/75-the-person-of-christ', reason: { zh: '读深一点 · 耶稣是谁：真神，也是真人', en: "Going deeper · Who is Jesus? Truly God and truly human" } },
    { id: 'deeper/364-john-3', reason: { zh: '接着读 · 读约翰福音 3 章：重生、神爱世人、他必兴旺', en: "Next · Reading John 3: born anew, God so loved the world, he must increase" } },
  ],
  'deeper/255-robert-morrison': [
    { id: 'deeper/198-liang-fa', reason: { zh: '接着读 · 梁发：刻字工人和第一位华人新教传道人', en: "Next · Liang Fa: the woodblock carver who became the first Chinese Protestant evangelist" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '背景 · 圣经怎样来到中文世界', en: "Background · How the Bible came into Chinese" } },
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '背景 · 近代宣教运动：福音怎样传到世界各地', en: "Background · The modern missionary movement: how the gospel reached the world" } },
  ],
  'deeper/256-centurions': [
    { id: 'deeper/148-the-burial-of-jesus', reason: { zh: '接着读 · 耶稣的埋葬：第一世纪的殡葬背景', en: "Next · The burial of Jesus: first-century burial background" } },
    { id: 'curious/94-outsiders-faith', reason: { zh: '相关一课 · 两个外族人的信心：百夫长和迦南妇人', en: "Related lesson · The faith of two outsiders: the centurion and the Canaanite woman" } },
    { id: 'curious/95-peter-and-cornelius', reason: { zh: '相关一课 · 彼得和哥尼流：神不偏待人', en: "Related lesson · Peter and Cornelius: God shows no favouritism" } },
    { id: 'deeper/109-the-cross-in-the-roman-world', reason: { zh: '背景 · 十字架在罗马世界里意味着什么', en: "Background · What the cross meant in the Roman world" } },
  ],
  'new/97-complaining-and-lament': [
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/39-giving-thanks', reason: { zh: '相关一课 · 感恩：不可忘记他的一切恩惠', en: "Related lesson · Giving thanks: do not forget all his benefits" } },
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
    { id: 'deeper/150-the-wilderness-thread', reason: { zh: '读深一点 · 旷野主线：试验、供应和相遇的地方', en: "Going deeper · The wilderness thread: a place of testing, provision, and meeting" } },
  ],
  'deeper/257-ezekiel-37': [
    { id: 'curious/67-ezekiel', reason: { zh: '入门 · 以西结：被掳之地的异象和枯骨复活', en: "First look · Ezekiel: visions in exile and dry bones that live" } },
    { id: 'deeper/89-guide-ezekiel', reason: { zh: '背景 · 逐卷导读：以西结书', en: "Background · Book guide: Ezekiel" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '读深一点 · 圣灵：从创造到五旬节', en: "Going deeper · The Holy Spirit: from creation to Pentecost" } },
    { id: 'deeper/486-ezekiel-47', reason: { zh: '接着读 · 读以西结书 47 章：从圣所流出来的河', en: "Next · Reading Ezekiel 47: the river flowing from the sanctuary" } },
  ],
  'curious/114-the-woman-at-simons-house': [
    { id: 'curious/40-women-who-followed-jesus', reason: { zh: '相关一课 · 跟随耶稣的妇女：从加利利到空坟墓', en: "Related lesson · The women who followed Jesus: from Galilee to the empty tomb" } },
    { id: 'curious/112-two-parables-of-grace', reason: { zh: '相关一课 · 葡萄园的工人和不饶恕人的仆人：两个讲恩典的比喻', en: "Related lesson · The vineyard workers and the unforgiving servant: two parables of grace" } },
    { id: 'seeking/12-grace', reason: { zh: '接着想 · 恩典：为什么得救不能靠自己挣？', en: "Thinking further · Grace: why salvation can't be earned" } },
    { id: 'curious/140-the-woman-caught-in-adultery', reason: { zh: '接着读 · 行淫时被拿的妇人：我也不定你的罪', en: "Next · The woman caught in adultery: neither do I condemn you" } },
  ],
  'deeper/258-the-cloud-thread': [
    { id: 'deeper/174-the-fire-thread', reason: { zh: '相关一课 · 火的主线：从烧着的荆棘到“舌头如火焰”', en: "Related lesson · The fire thread: from the burning bush to “tongues like fire”" } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 圣殿主线：神要与人同住', en: "Related lesson · The temple thread: God wants to live among his people" } },
    { id: 'curious/50-the-transfiguration', reason: { zh: '相关一课 · 登山变像：三个门徒看见的荣耀', en: "Related lesson · The transfiguration: the glory three disciples saw" } },
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '读深一点 · 基督再来和“千禧年”：几种末世观', en: "Going deeper · The return of Christ and the “millennium”: views of the end" } },
    { id: 'deeper/259-the-remnant-thread', reason: { zh: '接着读 · 余民的主线：神总为自己留下一些人', en: "Next · The remnant thread: God always keeps some for himself" } },
  ],
  'deeper/259-the-remnant-thread': [
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'curious/73-jerusalem-council', reason: { zh: '相关一课 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Related lesson · The Jerusalem council: must Gentiles keep the law first?" } },
    { id: 'seeking/60-why-did-god-choose-israel', reason: { zh: '相关问题 · 神为什么拣选以色列？这对别的民族公平吗？', en: "Related question · Why did God choose Israel? Is that fair to other peoples?" } },
    { id: 'deeper/106-exile-and-homecoming', reason: { zh: '相关一课 · 离家和回家：从伊甸园东边到新耶路撒冷', en: "Related lesson · Exile and homecoming: from east of Eden to the new Jerusalem" } },
    { id: 'deeper/263-the-way-thread', reason: { zh: '接着读 · 道路的主线：从生命树的道路到“我就是道路”', en: "Next · The way thread: from the way to the tree of life to “I am the way”" } },
  ],
  'deeper/260-psalm-1': [
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
    { id: 'deeper/132-the-tree-thread', reason: { zh: '读深一点 · 树的主线：从伊甸园的生命树到新耶路撒冷的生命树', en: "Going deeper · The tree thread: from the tree of life in Eden to the tree of life in the new Jerusalem" } },
    { id: 'deeper/23-guide-psalms', reason: { zh: '背景 · 逐卷导读：诗篇', en: "Background · Book guide: Psalms" } },
    { id: 'deeper/372-psalm-2', reason: { zh: '接着读 · 读诗篇 2 篇：外邦为什么争闹？你是我的儿子', en: "Next · Reading Psalm 2: why do the nations rage? You are my Son" } },
  ],
  'new/98-when-you-dont-understand': [
    { id: 'new/01-reading-every-day', reason: { zh: '先读 · 怎样开始每天读一点圣经（观察 · 解释 · 应用）', en: "Read first · How to read a little every day (observe, interpret, apply)" } },
    { id: 'deeper/155-reading-in-context', reason: { zh: '读深一点 · 读上下文：几节容易被单独拿出来读的经文', en: "Going deeper · Reading in context: verses easily lifted out of their setting" } },
    { id: 'new/74-when-reading-feels-dry', reason: { zh: '相关一课 · 读经觉得枯燥的时候', en: "Related lesson · When Bible reading feels dry" } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '读深一点 · 原文和工具书：不懂希伯来文、希腊文也能用的方法', en: "Going deeper · Original languages and study tools: methods you can use without Hebrew or Greek" } },
    { id: 'new/142-when-faith-grows-cold', reason: { zh: '接着读 · 信心变冷淡的时候：回想、悔改，行起初所行的事', en: "Next · When your faith grows cold: remember, repent, and do the first works" } },
  ],
  'deeper/261-exodus-3': [
    { id: 'curious/44-moses', reason: { zh: '入门 · 摩西：从尼罗河里的篮子到尼波山顶', en: "First look · Moses: from a basket on the Nile to the top of Mount Nebo" } },
    { id: 'deeper/117-the-names-of-god', reason: { zh: '读深一点 · 神的名字：神、耶和华、全能者和阿爸父', en: "Going deeper · The names of God: Elohim, Yahweh, the Almighty, and Abba" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '读深一点 · 出埃及：贯穿全本圣经的救赎图画', en: "Going deeper · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'deeper/413-exodus-14-15', reason: { zh: '接着读 · 读出埃及记 14–15 章：过红海和摩西的歌', en: "Next · Reading Exodus 14–15: crossing the sea and the song of Moses" } },
  ],
  'deeper/262-francis-of-assisi': [
    { id: 'deeper/226-jan-hus', reason: { zh: '接着读 · 扬·胡斯：布拉格的讲道人和康斯坦茨会议', en: "Next · Jan Hus: the preacher of Prague and the Council of Constance" } },
    { id: 'deeper/246-benedict', reason: { zh: '相关一课 · 本笃和他的会规：祷告、工作、读书和接待', en: "Related lesson · Benedict and his Rule: prayer, work, reading, and hospitality" } },
    { id: 'new/17-money-and-giving', reason: { zh: '相关一课 · 金钱和奉献', en: "Related lesson · Money and giving" } },
    { id: 'curious/56-children-and-the-rich-man', reason: { zh: '相关一课 · 小孩子和有钱的人：谁能进神的国？', en: "Related lesson · The children and the rich man: who can enter God's kingdom?" } },
  ],
  'deeper/263-the-way-thread': [
    { id: 'deeper/106-exile-and-homecoming', reason: { zh: '相关一课 · 离家和回家：从伊甸园东边到新耶路撒冷', en: "Related lesson · Exile and homecoming: from east of Eden to the new Jerusalem" } },
    { id: 'deeper/260-psalm-1', reason: { zh: '相关一课 · 读诗篇 1 篇：两条道路，一棵栽在溪水旁的树', en: "Related lesson · Reading Psalm 1: two ways, and a tree planted by streams of water" } },
    { id: 'curious/53-i-am-sayings', reason: { zh: '相关一课 · 耶稣说“我是……”：约翰福音里的七句话', en: "Related lesson · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'deeper/217-isaiah-40', reason: { zh: '相关一课 · 读以赛亚书 40 章：你们要安慰，安慰我的百姓', en: "Related lesson · Reading Isaiah 40: comfort, comfort my people" } },
    { id: 'deeper/265-the-name-thread', reason: { zh: '接着读 · 名字的主线：神给人起新名', en: "Next · The name thread: God gives new names" } },
  ],
  'seeking/61-must-i-go-to-church': [
    { id: 'seeking/19-when-family-does-not-understand', reason: { zh: '接着想 · 家人不理解怎么办？', en: "Thinking further · What if my family does not understand?" } },
    { id: 'new/10-finding-a-church', reason: { zh: '动手做 · 怎样找一间教会，并在那里扎根', en: "Try it · How to find a church and put down roots" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'seeking/15-wrongs-done-by-the-church', reason: { zh: '相关问题 · 教会做过很多错事，基督教还可信吗？', en: "Related question · The church has done great wrong. Can Christianity still be believed?" } },
  ],
  'deeper/264-hebrews-12': [
    { id: 'deeper/28-guide-hebrews', reason: { zh: '背景 · 逐卷导读：希伯来书', en: "Background · Book guide: Hebrews" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'deeper/258-the-cloud-thread', reason: { zh: '相关一课 · 云的主线：从云柱到驾云降临', en: "Related lesson · The cloud thread: from the pillar of cloud to coming with the clouds" } },
    { id: 'deeper/455-hebrews-13', reason: { zh: '接着读 · 读希伯来书 13 章：耶稣基督昨日、今日、一直到永远是一样的', en: "Next · Reading Hebrews 13: Jesus Christ is the same yesterday, today, and forever" } },
  ],
  'curious/115-peter-freed-from-prison': [
    { id: 'curious/24-paul', reason: { zh: '接着读 · 保罗：从逼迫教会的人到使徒', en: "Next · Paul: from persecutor of the church to apostle" } },
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'deeper/138-the-herods', reason: { zh: '背景 · 新约里的几个希律', en: "Background · The Herods of the New Testament" } },
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
  ],
  'curious/116-lystra': [
    { id: 'curious/73-jerusalem-council', reason: { zh: '接着读 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Next · The Jerusalem council: must Gentiles keep the law first?" } },
    { id: 'curious/66-timothy', reason: { zh: '相关一课 · 提摩太：年轻的同工', en: "Related lesson · Timothy: a young co-worker" } },
    { id: 'deeper/165-how-god-reveals-himself', reason: { zh: '读深一点 · 神怎样让人认识他：受造之物、良心、圣经和基督', en: "Going deeper · How God makes himself known: creation, conscience, Scripture, and Christ" } },
    { id: 'deeper/113-greek-philosophy-and-the-gospel', reason: { zh: '相关一课 · 保罗在雅典：斯多亚派、伊壁鸠鲁派和福音', en: "Related lesson · Paul in Athens: Stoics, Epicureans, and the gospel" } },
  ],
  'deeper/265-the-name-thread': [
    { id: 'deeper/117-the-names-of-god', reason: { zh: '相关一课 · 神的名字：神、耶和华、全能者和阿爸父', en: "Related lesson · The names of God: Elohim, Yahweh, the Almighty, and Abba" } },
    { id: 'curious/39-jacob', reason: { zh: '相关一课 · 雅各：抓住脚跟的人，后来叫以色列', en: "Related lesson · Jacob: the heel-grabber who became Israel" } },
    { id: 'curious/55-barnabas', reason: { zh: '相关一课 · 巴拿巴：劝慰子', en: "Related lesson · Barnabas: the son of encouragement" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'deeper/273-the-feast-thread', reason: { zh: '接着读 · 筵席的主线：从西奈山上的吃喝到羔羊的婚筵', en: "Next · The feast thread: from eating on Sinai to the wedding supper of the Lamb" } },
  ],
  'new/99-being-a-parent': [
    { id: 'deeper/125-teaching-children', reason: { zh: '动手做 · 带孩子认识圣经：在家里和在教会', en: "Try it · Helping children know the Bible: at home and at church" } },
    { id: 'new/36-reading-and-praying-at-home', reason: { zh: '动手做 · 在家里一起读经祷告', en: "Try it · Reading the Bible and praying together at home" } },
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son: a father and two sons" } },
    { id: 'deeper/313-children-in-bible-times', reason: { zh: '背景 · 圣经时代的孩子：断奶、提问和长大', en: "Background · Children in Bible times: weaning, questions, and growing up" } },
  ],
  'deeper/266-romans-5': [
    { id: 'deeper/27-guide-romans', reason: { zh: '背景 · 逐卷导读：罗马书', en: "Background · Book guide: Romans" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'deeper/43-humanity-and-original-sin', reason: { zh: '读深一点 · 人是什么：神的形象、堕落和原罪', en: "Going deeper · What is a human being? God's image, the fall, and original sin" } },
    { id: 'deeper/311-romans-6', reason: { zh: '接着读 · 读罗马书 6 章：向罪死，向神活', en: "Next · Reading Romans 6: dead to sin, alive to God" } },
  ],
  'deeper/267-genesis-3': [
    { id: 'curious/05-creation-and-fall', reason: { zh: '入门 · 世界为什么又美又痛', en: "First look · Why the world is both beautiful and broken" } },
    { id: 'deeper/43-humanity-and-original-sin', reason: { zh: '读深一点 · 人是什么：神的形象、堕落和原罪', en: "Going deeper · What is a human being? God's image, the fall, and original sin" } },
    { id: 'deeper/154-the-garment-thread', reason: { zh: '相关一课 · 衣服的主线：从无花果树叶到洁白的细麻衣', en: "Related lesson · The garment thread: from fig leaves to fine white linen" } },
    { id: 'deeper/352-genesis-12', reason: { zh: '接着读 · 读创世记 12 章：你要离开本地，地上的万族都要因你得福', en: "Next · Reading Genesis 12: leave your country, and all the families of the earth will be blessed through you" } },
  ],
  'deeper/268-galatians-5': [
    { id: 'deeper/68-guide-galatians', reason: { zh: '背景 · 逐卷导读：加拉太书', en: "Background · Book guide: Galatians" } },
    { id: 'new/25-growing-in-character', reason: { zh: '动手做 · 品格的成长：圣灵所结的果子', en: "Try it · Growing in character: the fruit of the Spirit" } },
    { id: 'curious/73-jerusalem-council', reason: { zh: '背景 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Background · The Jerusalem council: must Gentiles keep the law first?" } },
    { id: 'deeper/430-galatians-6', reason: { zh: '接着读 · 读加拉太书 6 章：互相担当重担，只夸十字架', en: "Next · Reading Galatians 6: bear one another's burdens, boast only in the cross" } },
  ],
  'deeper/269-philippians-4': [
    { id: 'deeper/233-colossians-1', reason: { zh: '接着读 · 读歌罗西书 1 章：爱子是那不能看见之神的像', en: "Next · Reading Colossians 1: the image of the invisible God" } },
    { id: 'deeper/70-guide-philippians', reason: { zh: '背景 · 逐卷导读：腓立比书', en: "Background · Book guide: Philippians" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '动手做 · 忧虑的时候', en: "Try it · When you are anxious" } },
    { id: 'new/45-contentment', reason: { zh: '相关一课 · 知足：不再和别人比', en: "Related lesson · Contentment: no longer comparing" } },
  ],
  'deeper/270-1-thessalonians-4': [
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'deeper/90-guide-thessalonians', reason: { zh: '背景 · 逐卷导读：帖撒罗尼迦前后书', en: "Background · Book guide: 1 and 2 Thessalonians" } },
    { id: 'deeper/427-1-thessalonians-5', reason: { zh: '接着读 · 读帖撒罗尼迦前书 5 章：要常常喜乐，不住地祷告，凡事谢恩', en: "Next · Reading 1 Thessalonians 5: always rejoice, pray without ceasing, in everything give thanks" } },
  ],
  'deeper/271-eric-liddell': [
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'new/18-work-and-study', reason: { zh: '相关一课 · 工作和学业也是事奉', en: "Related lesson · Work and study are service too" } },
    { id: 'deeper/264-hebrews-12', reason: { zh: '相关一课 · 读希伯来书 12 章：存心忍耐，仰望耶稣', en: "Related lesson · Reading Hebrews 12: running with perseverance, looking to Jesus" } },
    { id: 'deeper/349-gladys-aylward', reason: { zh: '接着读 · 艾伟德：伦敦的女佣、阳城的客栈和带孩子们翻山越岭', en: "Next · Gladys Aylward: a London housemaid, an inn in Yangcheng, and children led over the mountains" } },
  ],
  'curious/117-elisha-at-dothan': [
    { id: 'curious/11-kings-prophets-exile', reason: { zh: '接着读 · 君王、先知和被掳：以色列在等什么？', en: "Next · Kings, prophets, and exile: what was Israel waiting for?" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'deeper/240-romans-12', reason: { zh: '相关一课 · 读罗马书 12 章：献上活祭，以善胜恶', en: "Related lesson · Reading Romans 12: a living sacrifice, and overcoming evil with good" } },
    { id: 'deeper/128-angels-and-spiritual-powers', reason: { zh: '读深一点 · 天使、魔鬼和属灵的争战：圣经说了什么', en: "Going deeper · Angels, the devil, and spiritual warfare: what the Bible says" } },
  ],
  'deeper/272-cyrus': [
    { id: 'deeper/03-second-temple-world', reason: { zh: '接着读 · 新约背后的第二圣殿与罗马世界', en: "Next · The Second Temple and Roman world behind the New Testament" } },
    { id: 'curious/48-the-return', reason: { zh: '相关一课 · 回到耶路撒冷：重建圣殿、城墙和信仰', en: "Related lesson · Returning to Jerusalem: rebuilding the temple, the walls, and faith" } },
    { id: 'deeper/24-guide-isaiah', reason: { zh: '相关一课 · 逐卷导读：以赛亚书', en: "Related lesson · Book guide: Isaiah" } },
    { id: 'curious/109-two-kings-of-babylon', reason: { zh: '背景 · 巴比伦的两个王：尼布甲尼撒举目望天，伯沙撒看见墙上的字', en: "Background · Two kings of Babylon: Nebuchadnezzar looks up, Belshazzar sees the writing on the wall" } },
  ],
  'deeper/273-the-feast-thread': [
    { id: 'deeper/118-the-bread-thread', reason: { zh: '相关一课 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Related lesson · The bread thread: from manna in the wilderness to “the bread of life”" } },
    { id: 'deeper/166-the-cup-thread', reason: { zh: '相关一课 · 杯的主线：从“福杯满溢”到“新约的杯”', en: "Related lesson · The cup thread: from “my cup runs over” to “the cup of the new covenant”" } },
    { id: 'new/49-hospitality', reason: { zh: '动手做 · 接待：打开家门和饭桌', en: "Try it · Hospitality: opening your door and your table" } },
    { id: 'deeper/129-the-bride-thread', reason: { zh: '相关一课 · 新郎和新妇的主线：从伊甸的婚姻到羔羊的婚筵', en: "Related lesson · The bridegroom and bride thread: from the marriage in Eden to the wedding supper of the Lamb" } },
    { id: 'deeper/287-the-heart-thread', reason: { zh: '接着读 · 心的主线：从“石心”到“写在心上”', en: "Next · The heart thread: from “the stony heart” to “written in their heart”" } },
  ],
  'deeper/274-matthew-6': [
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '背景 · 登山宝训：一段一段读马太福音 5–7 章', en: "Background · The Sermon on the Mount: reading Matthew 5–7 section by section" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '动手做 · 忧虑的时候', en: "Try it · When you are anxious" } },
    { id: 'new/75-inside-and-outside', reason: { zh: '相关一课 · 表里如一：人前和暗中一样', en: "Related lesson · The same inside and out: in public and in secret" } },
    { id: 'deeper/374-matthew-7', reason: { zh: '接着读 · 读马太福音 7 章：先去掉自己眼中的梁木，把房子盖在磐石上', en: "Next · Reading Matthew 7: first remove the beam from your own eye; build your house on the rock" } },
  ],
  'deeper/275-ecclesiastes-3': [
    { id: 'deeper/93-guide-ecclesiastes', reason: { zh: '背景 · 逐卷导读：传道书', en: "Background · Book guide: Ecclesiastes" } },
    { id: 'new/70-using-time', reason: { zh: '动手做 · 爱惜光阴：勤劳，也不被忙碌吞没', en: "Try it · Making the most of time: diligent, without being swallowed by busyness" } },
    { id: 'seeking/31-what-is-life-for', reason: { zh: '相关问题 · 人活着是为了什么？', en: "Related question · What is life for?" } },
    { id: 'deeper/479-ecclesiastes-12', reason: { zh: '接着读 · 读传道书 12 章：趁着年幼，当记念造你的主', en: "Next · Reading Ecclesiastes 12: remember your Creator in the days of your youth" } },
  ],
  'deeper/276-nehemiah-1-2': [
    { id: 'deeper/79-guide-ezra-nehemiah', reason: { zh: '背景 · 逐卷导读：以斯拉记和尼希米记', en: "Background · Book guide: Ezra and Nehemiah" } },
    { id: 'curious/48-the-return', reason: { zh: '入门 · 回到耶路撒冷：重建圣殿、城墙和信仰', en: "First look · Returning to Jerusalem: rebuilding the temple, the walls, and faith" } },
    { id: 'new/78-short-prayers', reason: { zh: '相关一课 · 简短的祷告：“主啊，救我！”', en: "Related lesson · Short prayers: “Lord, save me!”" } },
    { id: 'deeper/546-nehemiah-4', reason: { zh: '接着读 · 读尼希米记 4 章：一手做工，一手拿兵器', en: "Next · Reading Nehemiah 4: working with one hand, armed with the other" } },
  ],
  'deeper/277-john-newton': [
    { id: 'deeper/225-wilberforce', reason: { zh: '接着读 · 威伯福斯：一位议员和废除奴隶贸易的漫长努力', en: "Next · William Wilberforce: a member of Parliament and the long fight against the slave trade" } },
    { id: 'seeking/36-the-bible-and-slavery', reason: { zh: '相关问题 · 圣经支持奴隶制吗？', en: "Related question · Does the Bible support slavery?" } },
    { id: 'new/77-making-amends', reason: { zh: '相关一课 · 我得罪了别人：认错、道歉和弥补', en: "Related lesson · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'seeking/57-too-bad-to-be-forgiven', reason: { zh: '相关问题 · 我做过很坏的事，神还会接纳我吗？', en: "Related question · I have done terrible things. Will God still accept me?" } },
  ],
  'deeper/278-revelation-21-22': [
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '入门 · 故事的结局：新天新地', en: "First look · How the story ends: a new heaven and a new earth" } },
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '读深一点 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Going deeper · Creation and new creation: from Eden to the New Jerusalem" } },
    { id: 'deeper/10-reading-revelation', reason: { zh: '背景 · 怎样读启示录', en: "Background · How to read Revelation" } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 圣殿主线：神要与人同住', en: "Related lesson · The temple thread: God wants to live among his people" } },
  ],
  'deeper/279-psalm-73': [
    { id: 'seeking/48-why-do-the-wicked-prosper', reason: { zh: '相关问题 · 为什么恶人亨通，好人受苦？', en: "Related question · Why do the wicked prosper while good people suffer?" } },
    { id: 'new/45-contentment', reason: { zh: '相关一课 · 知足：不再和别人比', en: "Related lesson · Contentment: no longer comparing" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'new/109-envy', reason: { zh: '动手做 · 嫉妒的时候：看见别人比我好', en: "Try it · When envy rises: seeing others doing better than me" } },
    { id: 'deeper/466-psalm-77', reason: { zh: '接着读 · 读诗篇 77 篇：难道主要永远丢弃我吗？', en: "Next · Reading Psalm 77: will the Lord reject us forever?" } },
  ],
  'deeper/280-psalm-130': [
    { id: 'deeper/149-songs-of-ascents', reason: { zh: '背景 · 上行之诗：诗篇 120–134 篇', en: "Background · The Songs of Ascents: Psalms 120–134" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '相关一课 · 等候神：还没有答案的时候', en: "Related lesson · Waiting on God: when the answer has not come" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '相关一课 · 已经认罪了，心里还是不安的时候', en: "Related lesson · When guilt lingers after confession" } },
    { id: 'deeper/425-psalm-86', reason: { zh: '接着读 · 读诗篇 86 篇：求你使我专心敬畏你的名', en: "Next · Reading Psalm 86: make my heart undivided to fear your name" } },
  ],
  'deeper/281-psalm-84': [
    { id: 'deeper/206-psalm-139', reason: { zh: '接着读 · 读诗篇 139 篇：你已经鉴察我，认识我', en: "Next · Reading Psalm 139: you have searched me, and you know me" } },
    { id: 'deeper/149-songs-of-ascents', reason: { zh: '相关一课 · 上行之诗：诗篇 120–134 篇', en: "Related lesson · The Songs of Ascents: Psalms 120–134" } },
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '读深一点 · 圣殿主线：神要与人同住', en: "Going deeper · The temple thread: God wants to live among his people" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
  ],
  'deeper/282-psalm-16': [
    { id: 'deeper/180-the-inheritance-thread', reason: { zh: '读深一点 · 产业的主线：从应许之地到“存留在天上的基业”', en: "Going deeper · The inheritance thread: from the promised land to “an inheritance reserved in heaven”" } },
    { id: 'curious/13-the-empty-tomb', reason: { zh: '相关一课 · 第三天的早晨：耶稣复活了', en: "Related lesson · The morning of the third day: Jesus is risen" } },
    { id: 'deeper/187-how-the-nt-quotes-the-ot', reason: { zh: '读深一点 · 新约怎样引用旧约：应验、模式和鉴戒', en: "Going deeper · How the New Testament quotes the Old: fulfilment, pattern, and example" } },
    { id: 'deeper/284-psalm-27', reason: { zh: '接着读 · 读诗篇 27 篇：耶和华是我的亮光', en: "Next · Reading Psalm 27: Yahweh is my light" } },
  ],
  'deeper/283-2-corinthians-12': [
    { id: 'deeper/88-guide-2-corinthians', reason: { zh: '背景 · 逐卷导读：哥林多后书', en: "Background · Book guide: 2 Corinthians" } },
    { id: 'new/95-unanswered-prayer', reason: { zh: '相关一课 · 祷告好像没有回应的时候', en: "Related lesson · When prayer seems to go unanswered" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'deeper/527-galatians-1', reason: { zh: '接着读 · 读加拉太书 1 章：没有别的福音，神施恩召我', en: "Next · Reading Galatians 1: no other gospel; God called me by his grace" } },
  ],
  'deeper/284-psalm-27': [
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '相关一课 · 等候神：还没有答案的时候', en: "Related lesson · Waiting on God: when the answer has not come" } },
    { id: 'deeper/119-the-light-thread', reason: { zh: '读深一点 · 光的主线：从“要有光”到“不再有黑夜”', en: "Going deeper · The light thread: from “Let there be light” to “There will be no night”" } },
    { id: 'deeper/487-psalm-30', reason: { zh: '接着读 · 读诗篇 30 篇：一宿虽然有哭泣，早晨便必欢呼', en: "Next · Reading Psalm 30: weeping may stay for the night, but joy comes in the morning" } },
  ],
  'curious/118-wedding-at-cana': [
    { id: 'deeper/244-weddings-in-the-bible', reason: { zh: '背景 · 圣经里的婚礼：许配、七日筵席和半夜迎接新郎', en: "Background · Weddings in the Bible: betrothal, seven-day feasts, and meeting the bridegroom at midnight" } },
    { id: 'deeper/172-the-vine-thread', reason: { zh: '读深一点 · 葡萄树的主线：从“葡萄园之歌”到“我是真葡萄树”', en: "Going deeper · The vine thread: from “the song of the vineyard” to “I am the true vine”" } },
    { id: 'deeper/26-guide-john', reason: { zh: '读深一点 · 逐卷导读：约翰福音', en: "Going deeper · Book guide: John" } },
    { id: 'curious/124-cleansing-the-temple', reason: { zh: '接着读 · 耶稣洁净圣殿：不要将我父的殿当作买卖的地方', en: "Next · Jesus clears the temple: don't make my Father's house a marketplace" } },
  ],
  'curious/119-the-paralysed-man': [
    { id: 'deeper/192-houses-in-the-bible', reason: { zh: '背景 · 圣经里的房子：房顶、楼房和院子', en: "Background · Houses in the Bible: roofs, upper rooms, and courtyards" } },
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
    { id: 'curious/17-miracles-of-jesus', reason: { zh: '相关一课 · 耶稣的神迹：这些故事想说明什么？', en: "Related lesson · The miracles of Jesus: what are these stories for?" } },
    { id: 'curious/148-lord-of-the-sabbath', reason: { zh: '接着读 · 安息日的主：麦穗、枯干的手和直不起腰的女人', en: "Next · Lord of the Sabbath: grain, a withered hand, and a woman bent double" } },
  ],
  'curious/120-bartimaeus': [
    { id: 'curious/60-the-man-born-blind', reason: { zh: '相关一课 · 生来瞎眼的人：从看不见到看见', en: "Related lesson · The man born blind: from blindness to sight" } },
    { id: 'curious/20-the-last-week', reason: { zh: '相关一课 · 耶稣的最后一周：从进城到空坟墓', en: "Related lesson · The last week of Jesus: from the entry to the empty tomb" } },
    { id: 'new/78-short-prayers', reason: { zh: '动手做 · 简短的祷告：“主啊，救我！”', en: "Try it · Short prayers: “Lord, save me!”" } },
    { id: 'curious/122-ten-lepers', reason: { zh: '接着读 · 十个长大麻风的：那九个在哪里呢？', en: "Next · Ten lepers: where are the nine?" } },
  ],
  'curious/121-pool-of-bethesda': [
    { id: 'curious/60-the-man-born-blind', reason: { zh: '接着读 · 生来瞎眼的人：从看不见到看见', en: "Next · The man born blind: from blindness to sight" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day: how Christians keep the fourth commandment" } },
    { id: 'seeking/05-manuscripts', reason: { zh: '相关问题 · 新旧约抄本是怎么保存下来的', en: "Related question · How biblical manuscripts were preserved" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
  ],
  'curious/122-ten-lepers': [
    { id: 'curious/36-the-twelve', reason: { zh: '接着读 · 十二使徒：耶稣选了什么样的人', en: "Next · The twelve apostles: the kind of people Jesus chose" } },
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'deeper/243-clean-and-unclean', reason: { zh: '背景 · 洁净和不洁净：耶稣摸了谁', en: "Background · Clean and unclean: whom Jesus touched" } },
    { id: 'deeper/133-the-samaritans', reason: { zh: '背景 · 撒马利亚人：近邻和外人', en: "Background · The Samaritans: neighbours and outsiders" } },
  ],
  'curious/123-the-man-among-the-tombs': [
    { id: 'curious/94-outsiders-faith', reason: { zh: '接着读 · 两个外族人的信心：百夫长和迦南妇人', en: "Next · The faith of two outsiders: the centurion and the Canaanite woman" } },
    { id: 'deeper/128-angels-and-spiritual-powers', reason: { zh: '读深一点 · 天使、魔鬼和属灵的争战：圣经说了什么', en: "Going deeper · Angels, the devil, and spiritual warfare: what the Bible says" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
  ],
  'curious/124-cleansing-the-temple': [
    { id: 'deeper/251-the-temple-in-jesus-day', reason: { zh: '背景 · 耶稣时代的圣殿：外院、栏杆和所罗门的廊下', en: "Background · The temple in Jesus' day: the outer court, the barrier, and Solomon's porch" } },
    { id: 'curious/20-the-last-week', reason: { zh: '相关一课 · 耶稣的最后一周：从进城到空坟墓', en: "Related lesson · The last week of Jesus: from the entry to the empty tomb" } },
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
    { id: 'curious/135-the-officials-son', reason: { zh: '接着读 · 大臣的儿子：回去吧，你的儿子活了！', en: "Next · The official's son: go your way, your son lives" } },
  ],
  'curious/125-feeding-the-five-thousand': [
    { id: 'curious/104-walking-on-the-water', reason: { zh: '接着读 · 耶稣在海面上走：彼得的一步和“主啊，救我！”', en: "Next · Jesus walks on the sea: Peter's step and “Lord, save me!”" } },
    { id: 'curious/53-i-am-sayings', reason: { zh: '相关一课 · 耶稣说“我是……”：约翰福音里的七句话', en: "Related lesson · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'deeper/118-the-bread-thread', reason: { zh: '读深一点 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Going deeper · The bread thread: from manna in the wilderness to “the bread of life”" } },
  ],
  'deeper/285-psalm-91': [
    { id: 'curious/49-temptation-in-the-wilderness', reason: { zh: '相关一课 · 旷野四十天：耶稣受试探', en: "Related lesson · Forty days in the wilderness: the temptation of Jesus" } },
    { id: 'deeper/205-psalm-46', reason: { zh: '相关一课 · 读诗篇 46 篇：神是我们的避难所', en: "Related lesson · Reading Psalm 46: God is our refuge" } },
    { id: 'deeper/215-romans-8', reason: { zh: '读深一点 · 读罗马书 8 章：没有定罪，也没有隔绝', en: "Going deeper · Reading Romans 8: no condemnation, and no separation" } },
    { id: 'deeper/523-psalm-100', reason: { zh: '接着读 · 读诗篇 100 篇：当称谢进入他的门', en: "Next · Reading Psalm 100: enter his gates with thanksgiving" } },
  ],
  'deeper/286-william-carey': [
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '接着读 · 近代宣教运动', en: "Next · The modern missionary movement" } },
    { id: 'deeper/255-robert-morrison', reason: { zh: '相关一课 · 马礼逊：翻译圣经、编字典，等候第一位信徒', en: "Related lesson · Robert Morrison: translating the Bible, compiling a dictionary, and waiting for the first believer" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
  ],
  'curious/126-calming-the-storm': [
    { id: 'curious/123-the-man-among-the-tombs', reason: { zh: '接着读 · 住在坟茔里的人：将主为你所做的告诉他们', en: "Next · The man among the tombs: tell them what the Lord has done for you" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'new/97-complaining-and-lament', reason: { zh: '相关一课 · 想抱怨的时候：发怨言和向神倾诉有什么分别？', en: "Related lesson · When you want to complain: grumbling and pouring out your heart to God" } },
    { id: 'new/21-mark-1-who-is-this', reason: { zh: '读深一点 · 马可福音（一）：这到底是谁？（1:1–8:26）', en: "Going deeper · Mark (1): Who then is this? (1:1–8:26)" } },
  ],
  'deeper/287-the-heart-thread': [
    { id: 'deeper/232-jeremiah-31', reason: { zh: '读深一点 · 读耶利米书 31 章：我以永远的爱爱你，要另立新约', en: "Going deeper · Reading Jeremiah 31: an everlasting love and a new covenant" } },
    { id: 'deeper/257-ezekiel-37', reason: { zh: '读深一点 · 读以西结书 37 章：这些骸骨能复活吗？', en: "Going deeper · Reading Ezekiel 37: can these bones live?" } },
    { id: 'deeper/250-psalm-51', reason: { zh: '相关一课 · 读诗篇 51 篇：神啊，求你为我造清洁的心', en: "Related lesson · Reading Psalm 51: create in me a clean heart, O God" } },
    { id: 'deeper/103-the-image-thread', reason: { zh: '相关一课 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Related lesson · The image thread: from “in God's image” to “transformed into the same image”" } },
    { id: 'deeper/292-the-trumpet-thread', reason: { zh: '接着读 · 角声的主线：从西奈山的角声到“号筒末次吹响”', en: "Next · The trumpet thread: from the trumpet at Sinai to “the last trumpet”" } },
  ],
  'curious/127-thessalonica-and-berea': [
    { id: 'deeper/155-reading-in-context', reason: { zh: '动手做 · 读上下文：几节容易被单独拿出来读的经文', en: "Try it · Reading in context: verses easily lifted out of their setting" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'deeper/90-guide-thessalonians', reason: { zh: '读深一点 · 逐卷导读：帖撒罗尼迦前后书', en: "Going deeper · Book guide: 1 and 2 Thessalonians" } },
    { id: 'curious/162-the-unknown-god', reason: { zh: '接着读 · 亚略巴古的讲论：保罗向雅典人讲“未识之神”', en: "Next · The speech at the Areopagus: Paul tells the Athenians about the “unknown god”" } },
  ],
  'curious/128-corinth': [
    { id: 'curious/88-apollos', reason: { zh: '接着读 · 亚波罗：有口才、也肯受教的传道人', en: "Next · Apollos: an eloquent preacher who was willing to learn" } },
    { id: 'curious/45-early-believers', reason: { zh: '相关一课 · 早期教会里的普通人：多加、吕底亚、百基拉和亚居拉', en: "Related lesson · Ordinary people in the early church: Dorcas, Lydia, Priscilla, and Aquila" } },
    { id: 'deeper/67-guide-1-corinthians', reason: { zh: '读深一点 · 逐卷导读：哥林多前书', en: "Going deeper · Book guide: 1 Corinthians" } },
    { id: 'new/18-work-and-study', reason: { zh: '相关一课 · 工作和学业也是事奉', en: "Related lesson · Work and study are service too" } },
  ],
  'deeper/288-john-14': [
    { id: 'deeper/241-john-15', reason: { zh: '接着读 · 读约翰福音 15 章：我是葡萄树，你们是枝子', en: "Next · Reading John 15: I am the vine, you are the branches" } },
    { id: 'curious/113-jesus-washes-feet', reason: { zh: '先读 · 耶稣为门徒洗脚：“我给你们作了榜样”', en: "Read first · Jesus washes his disciples' feet: “I have given you an example”" } },
    { id: 'deeper/263-the-way-thread', reason: { zh: '读深一点 · 道路的主线：从生命树的道路到“我就是道路”', en: "Going deeper · The way thread: from the way to the tree of life to “I am the way”" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '相关一课 · 圣灵：从创造到五旬节', en: "Related lesson · The Holy Spirit: from creation to Pentecost" } },
  ],
  'curious/129-hannah': [
    { id: 'curious/105-eli', reason: { zh: '接着读 · 以利：教导撒母耳听神声音的老祭司', en: "Next · Eli: the old priest who taught Samuel to listen" } },
    { id: 'new/95-unanswered-prayer', reason: { zh: '相关一课 · 祷告好像没有回应的时候', en: "Related lesson · When prayer seems to go unanswered" } },
    { id: 'seeking/47-polygamy-in-the-old-testament', reason: { zh: '相关问题 · 旧约里的一夫多妻：圣经赞成吗？', en: "Related question · Polygamy in the Old Testament: does the Bible approve?" } },
  ],
  'curious/130-mephibosheth': [
    { id: 'curious/106-nathan-and-david', reason: { zh: '接着读 · “你就是那人！”拿单、大卫和诗篇 51 篇', en: "Next · “You are the man!” Nathan, David, and Psalm 51" } },
    { id: 'curious/72-david-and-jonathan', reason: { zh: '先读 · 大卫和约拿单：立约的友谊', en: "Read first · David and Jonathan: a covenant friendship" } },
    { id: 'curious/107-absalom', reason: { zh: '相关一课 · 押沙龙：大卫家里的伤痛', en: "Related lesson · Absalom: grief in David's household" } },
  ],
  'new/100-encouraging-one-another': [
    { id: 'new/84-betrayed', reason: { zh: '接着读 · 被朋友背叛的时候', en: "Next · When a friend betrays you" } },
    { id: 'curious/55-barnabas', reason: { zh: '相关一课 · 巴拿巴：劝慰子', en: "Related lesson · Barnabas: the son of encouragement" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '读深一点 · 说话的伦理：诚实、传闲话和舌头', en: "Going deeper · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
  ],
  'deeper/289-mourning-in-the-bible': [
    { id: 'deeper/194-travel-in-the-bible', reason: { zh: '接着读 · 圣经时代怎样出门：结伴步行、驴、车和船', en: "Next · Travel in biblical times: walking together, donkeys, chariots, and ships" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'new/82-funerals', reason: { zh: '动手做 · 参加丧礼：陪伴哀哭的人，也带着盼望', en: "Try it · At a funeral: staying with those who mourn, and holding on to hope" } },
    { id: 'deeper/148-the-burial-of-jesus', reason: { zh: '背景 · 耶稣的埋葬：第一世纪的殡葬背景', en: "Background · The burial of Jesus: first-century burial background" } },
  ],
  'seeking/62-grace-and-continuing-in-sin': [
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '接着读 · “信”是什么意思', en: "Next · What it means to believe' } }," } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'curious/114-the-woman-at-simons-house', reason: { zh: '相关一课 · 法利赛人家里的女人：赦免多的，爱也多', en: "Related lesson · The woman in the Pharisee's house: forgiven much, she loved much" } },
    { id: 'deeper/311-romans-6', reason: { zh: '读深一点 · 读罗马书 6 章：向罪死，向神活', en: "Going deeper · Reading Romans 6: dead to sin, alive to God" } },
  ],
  'deeper/290-cable-and-the-french-sisters': [
    { id: 'deeper/173-john-sung', reason: { zh: '接着读 · 宋尚节：一位布道家的十七年', en: "Next · John Sung: an evangelist's seventeen years" } },
    { id: 'deeper/183-hudson-taylor', reason: { zh: '背景 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Background · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
  ],
  'curious/131-widow-of-nain': [
    { id: 'curious/53-i-am-sayings', reason: { zh: '接着读 · 耶稣说“我是……”：约翰福音里的七句话', en: "Next · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'curious/77-lazarus', reason: { zh: '相关一课 · 拉撒路：耶稣哭了，又叫死人出来', en: "Related lesson · Lazarus: Jesus wept, and called the dead man out" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '背景 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Background · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
  ],
  'deeper/291-philippians-3': [
    { id: 'deeper/269-philippians-4', reason: { zh: '接着读 · 读腓立比书 4 章：靠主常常喜乐，一无挂虑', en: "Next · Reading Philippians 4: rejoice in the Lord always, be anxious for nothing" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '相关一课 · 身体的复活：读哥林多前书 15 章', en: "Related lesson · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'curious/24-paul', reason: { zh: '背景 · 保罗：从逼迫教会的人到使徒', en: "Background · Paul: from persecutor of the church to apostle" } },
  ],
  'deeper/292-the-trumpet-thread': [
    { id: 'deeper/195-music-in-the-bible', reason: { zh: '背景 · 圣经里的音乐：琴、鼓、号和歌唱', en: "Background · Music in the Bible: harps, tambourines, trumpets, and song" } },
    { id: 'curious/22-feasts-of-israel', reason: { zh: '背景 · 圣经里的节期：以色列人一年怎样过', en: "Background · The feasts of the Bible: Israel's year" } },
    { id: 'deeper/270-1-thessalonians-4', reason: { zh: '读深一点 · 读帖撒罗尼迦前书 4 章：不要像没有指望的人一样忧伤', en: "Going deeper · Reading 1 Thessalonians 4: do not grieve like those who have no hope" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'deeper/293-the-salt-thread', reason: { zh: '接着读 · 盐的主线：从“立约的盐”到“你们是世上的盐”', en: "Next · The salt thread: from “the salt of the covenant” to “you are the salt of the earth”" } },
  ],
  'curious/132-troas-and-miletus': [
    { id: 'curious/45-early-believers', reason: { zh: '接着读 · 早期教会里的普通人：多加、吕底亚、百基拉和亚居拉', en: "Next · Ordinary people in the early church: Dorcas, Lydia, Priscilla, and Aquila" } },
    { id: 'deeper/42-church-government', reason: { zh: '读深一点 · 教会怎样治理：主教制、长老制和会众制', en: "Going deeper · How churches are governed: episcopal, presbyterian, and congregational" } },
    { id: 'new/28-why-gather-every-week', reason: { zh: '相关一课 · 为什么每周聚会：主日崇拜里有什么', en: "Related lesson · Why gather every week: what happens in Sunday worship" } },
  ],
  'curious/133-the-widow-of-zarephath': [
    { id: 'curious/90-naboth', reason: { zh: '接着读 · 拿伯的葡萄园：贪心、假见证和神的公义', en: "Next · Naboth's vineyard: greed, false witness, and God's justice" } },
    { id: 'curious/131-widow-of-nain', reason: { zh: '相关一课 · 拿因城的寡妇：主看见她，就怜悯她', en: "Related lesson · The widow of Nain: when the Lord saw her, he had compassion" } },
    { id: 'curious/51-elisha-and-naaman', reason: { zh: '相关一课 · 以利沙和乃缦：在约旦河里沐浴七回', en: "Related lesson · Elisha and Naaman: washing seven times in the Jordan" } },
  ],
  'new/101-patience': [
    { id: 'new/59-shame', reason: { zh: '接着读 · 羞耻感：神怎样遮盖和医治', en: "Next · Shame: how God covers and heals" } },
    { id: 'new/25-growing-in-character', reason: { zh: '相关一课 · 品格的成长：圣灵所结的果子', en: "Related lesson · Growing in character: the fruit of the Spirit" } },
    { id: 'new/60-love', reason: { zh: '相关一课 · 爱是恒久忍耐：读哥林多前书 13 章', en: "Related lesson · Love is patient: reading 1 Corinthians 13" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '相关一课 · 等候神：还没有答案的时候', en: "Related lesson · Waiting on God: when the answer has not come" } },
  ],
  'deeper/293-the-salt-thread': [
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线：从挪亚、亚伯拉罕、西奈、大卫到新约', en: "Going deeper · The Covenant Thread: Noah, Abraham, Sinai, David, and the New Covenant" } },
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '相关一课 · 登山宝训：一段一段读马太福音 5–7 章', en: "Related lesson · The Sermon on the Mount: reading Matthew 5–7 section by section" } },
    { id: 'deeper/122-the-water-thread', reason: { zh: '相关一课 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Related lesson · The water thread: from “the Spirit hovering over the waters” to “a river of water of life”" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '动手做 · 说话的伦理：诚实、传闲话和舌头', en: "Try it · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'deeper/301-the-wings-thread', reason: { zh: '接着读 · 翅膀的主线：从“如鹰将你们背在翅膀上”到“好像母鸡把小鸡聚集在翅膀底下”', en: "Next · The wings thread: from “I bore you on eagles’ wings” to “as a hen gathers her chicks under her wings”" } },
  ],
  'deeper/294-keeping-the-vulnerable-safe': [
    { id: 'deeper/134-walking-with-a-new-believer', reason: { zh: '接着读 · 陪伴一位初信的人：一对一的门徒训练', en: "Next · Walking with a new believer: one-to-one discipleship" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'deeper/169-sharing-the-load', reason: { zh: '相关一课 · 分担服事：叶忒罗给摩西的建议', en: "Related lesson · Sharing the load: Jethro's advice to Moses" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '背景 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Background · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
  ],
  'curious/134-the-kingdom-divided': [
    { id: 'curious/11-kings-prophets-exile', reason: { zh: '读深一点 · 君王、先知和被掳：以色列在等什么？', en: "Going deeper · Kings, prophets, and exile: what was Israel waiting for?" } },
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '相关一课 · 说话的伦理：诚实、传闲话和舌头', en: "Related lesson · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'curious/160-asa', reason: { zh: '接着读 · 亚撒：起初仰赖耶和华，后来却仰赖亚兰王', en: "Next · Asa: a king who first relied on Yahweh, and later on the king of Syria" } },
  ],
  'deeper/295-lottie-moon': [
    { id: 'deeper/183-hudson-taylor', reason: { zh: '相关一课 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Related lesson · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/249-when-leaders-are-tired', reason: { zh: '相关一课 · 带领的人也会累：休息、界限和求助', en: "Related lesson · Leaders get tired too: rest, limits, and asking for help" } },
    { id: 'deeper/377-william-soothill', reason: { zh: '接着读 · 苏慧廉：在温州学方言、译圣经的宣教士', en: "Next · William Soothill: the missionary who learned the Wenzhou dialect and translated the Bible" } },
  ],
  'deeper/296-psalm-62': [
    { id: 'new/54-silence-and-solitude', reason: { zh: '动手做 · 安静和独处：在神面前静下来', en: "Try it · Silence and solitude: becoming still before God" } },
    { id: 'deeper/210-psalms-42-43', reason: { zh: '相关一课 · 读诗篇 42–43 篇：我的心哪，你为何忧闷？', en: "Related lesson · Reading Psalms 42–43: why are you in despair, my soul?" } },
    { id: 'curious/129-hannah', reason: { zh: '相关一课 · 哈拿：在耶和华面前倾心吐意', en: "Related lesson · Hannah: pouring out her soul before Yahweh" } },
    { id: 'deeper/314-psalm-63', reason: { zh: '接着读 · 读诗篇 63 篇：在干旱疲乏无水之地，我渴想你', en: "Next · Reading Psalm 63: my soul thirsts for you in a dry and weary land" } },
  ],
  'seeking/63-does-god-care-about-small-things': [
    { id: 'seeking/31-what-is-life-for', reason: { zh: '接着读 · 人活着是为了什么？', en: "Next · What is life for?" } },
    { id: 'deeper/213-psalm-8', reason: { zh: '读深一点 · 读诗篇 8 篇：人算什么，你竟顾念他？', en: "Going deeper · Reading Psalm 8: what is man, that you think of him?" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '动手做 · 忧虑的时候', en: "Try it · When you are anxious" } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难？', en: "Related question · If God is good, why is there suffering?" } },
  ],
  'curious/135-the-officials-son': [
    { id: 'curious/103-jairus-and-the-woman', reason: { zh: '接着读 · 睚鲁的女儿和患血漏的女人：路上被打断的神迹', en: "Next · Jairus's daughter and the woman who touched his cloak: an interrupted miracle" } },
    { id: 'curious/118-wedding-at-cana', reason: { zh: '先读 · 迦拿的婚宴：耶稣行的头一件神迹', en: "Read first · The wedding at Cana: the first of Jesus' signs" } },
    { id: 'deeper/115-telling-time-in-the-bible', reason: { zh: '背景 · 圣经里的时间：巳初、午正、四更天', en: "Background · Telling time in the Bible: the third hour, the sixth hour, the fourth watch" } },
    { id: 'deeper/26-guide-john', reason: { zh: '读深一点 · 逐卷导读：约翰福音', en: "Going deeper · Book guide: John" } },
  ],
  'curious/136-paul-arrested-in-jerusalem': [
    { id: 'curious/111-paul-before-agrippa', reason: { zh: '接着读 · 保罗在亚基帕王面前：讲自己遇见基督的经过', en: "Next · Paul before King Agrippa: telling how he met Christ" } },
    { id: 'deeper/256-centurions', reason: { zh: '背景 · 百夫长：新约里的罗马军官', en: "Background · Centurions: Roman officers in the New Testament" } },
    { id: 'deeper/251-the-temple-in-jesus-day', reason: { zh: '背景 · 耶稣时代的圣殿：外院、栏杆和所罗门的廊下', en: "Background · The temple in Jesus' day: the outer court, the barrier, and Solomon's porch" } },
  ],
  'curious/137-jonathan-at-michmash': [
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'curious/144-david-and-goliath', reason: { zh: '接着读 · 大卫和歌利亚：“争战的胜败全在乎耶和华”', en: "Next · David and Goliath: “the battle is Yahweh’s”" } },
  ],
  'deeper/297-isaiah-43': [
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '读深一点 · 出埃及：贯穿全本圣经的救赎图画', en: "Going deeper · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'deeper/467-isaiah-49', reason: { zh: '接着读 · 读以赛亚书 49 章：妇人焉能忘记她吃奶的婴孩', en: "Next · Reading Isaiah 49: can a woman forget her nursing child?" } },
  ],
  'deeper/298-matthew-11': [
    { id: 'curious/37-john-the-baptist', reason: { zh: '背景 · 施洗约翰：为耶稣预备道路的人', en: "Background · John the Baptist: the one who prepared the way for Jesus" } },
    { id: 'deeper/178-the-yoke-thread', reason: { zh: '读深一点 · 轭的主线：从“折断你们所负的轭”到“我的轭是容易的”', en: "Going deeper · The yoke thread: from “I have broken the bars of your yoke” to “my yoke is easy”" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑、受试探的时候', en: "Related lesson · When doubts and temptations come" } },
    { id: 'deeper/415-matthew-13', reason: { zh: '接着读 · 读马太福音 13 章：撒种的比喻和天国的七个比喻', en: "Next · Reading Matthew 13: the parable of the sower and seven parables of the kingdom" } },
  ],
  'curious/138-sayings-from-the-cross': [
    { id: 'curious/12-why-the-cross', reason: { zh: '接着读 · 耶稣为什么死在十字架上？', en: "Next · Why did Jesus die on a cross?" } },
    { id: 'deeper/212-psalm-22', reason: { zh: '读深一点 · 读诗篇 22 篇：我的神，我的神！为什么离弃我？', en: "Going deeper · Reading Psalm 22: my God, my God, why have you forsaken me?" } },
  ],
  'deeper/299-clothing-in-the-bible': [
    { id: 'deeper/244-weddings-in-the-bible', reason: { zh: '接着读 · 圣经里的婚礼：许配、七日筵席和半夜迎接新郎', en: "Next · Weddings in the Bible: betrothal, seven-day feasts, and meeting the bridegroom at midnight" } },
    { id: 'deeper/154-the-garment-thread', reason: { zh: '读深一点 · 衣服的主线：从无花果树叶到洁白的细麻衣', en: "Going deeper · The garment thread: from fig leaves to fine white linen" } },
    { id: 'deeper/170-borrowing-and-lending', reason: { zh: '相关一课 · 借钱、欠债和利息：圣经怎样说', en: "Related lesson · Borrowing, debt, and interest: what Scripture says" } },
  ],
  'deeper/300-hebrews-4': [
    { id: 'deeper/160-the-rest-thread', reason: { zh: '读深一点 · 安息的主线：从第七日到神的子民的安息', en: "Going deeper · The rest thread: from the seventh day to the rest of God's people" } },
    { id: 'deeper/28-guide-hebrews', reason: { zh: '背景 · 逐卷导读：希伯来书', en: "Background · Book guide: Hebrews" } },
    { id: 'curious/74-wilderness-years', reason: { zh: '先读 · 旷野四十年：十二个探子和铜蛇', en: "Read first · Forty years in the wilderness: twelve spies and a bronze serpent" } },
    { id: 'deeper/497-hebrews-6', reason: { zh: '接着读 · 读希伯来书 6 章：如同灵魂的锚，又坚固又牢靠', en: "Next · Reading Hebrews 6: an anchor of the soul, sure and steadfast" } },
  ],
  'seeking/64-how-does-the-bible-see-women': [
    { id: 'seeking/38-why-animal-sacrifices', reason: { zh: '接着读 · 旧约为什么要杀动物献祭？', en: "Next · Why did the Old Testament require animal sacrifices?" } },
    { id: 'deeper/41-women-in-ministry', reason: { zh: '读深一点 · 女性在教会中的服事：几种看法', en: "Going deeper · Women in church ministry: several views" } },
    { id: 'curious/40-women-who-followed-jesus', reason: { zh: '相关一课 · 跟随耶稣的妇女：从加利利到空坟墓', en: "Related lesson · The women who followed Jesus: from Galilee to the empty tomb" } },
    { id: 'seeking/41-is-god-male', reason: { zh: '相关问题 · 神是男性吗？', en: "Related question · Is God male?" } },
  ],
  'deeper/301-the-wings-thread': [
    { id: 'deeper/285-psalm-91', reason: { zh: '读深一点 · 读诗篇 91 篇：住在至高者隐密处的', en: "Going deeper · Reading Psalm 91: he who dwells in the secret place of the Most High" } },
    { id: 'deeper/217-isaiah-40', reason: { zh: '读深一点 · 读以赛亚书 40 章：你们要安慰，安慰我的百姓', en: "Going deeper · Reading Isaiah 40: comfort, comfort my people" } },
    { id: 'curious/38-ruth', reason: { zh: '相关一课 · 路得：外族寡妇和大卫的家谱', en: "Related lesson · Ruth: a foreign widow in David's family tree" } },
    { id: 'deeper/306-the-tears-thread', reason: { zh: '接着读 · 眼泪的主线：从夏甲的哭声到“神要擦去他们一切的眼泪”', en: "Next · The tears thread: from Hagar's weeping to “he will wipe away every tear”" } },
  ],
  'curious/139-ephphatha': [
    { id: 'curious/131-widow-of-nain', reason: { zh: '接着读 · 拿因城的寡妇：主看见她，就怜悯她', en: "Next · The widow of Nain: when the Lord saw her, he had compassion" } },
    { id: 'curious/123-the-man-among-the-tombs', reason: { zh: '相关一课 · 住在坟茔里的人：将主为你所做的告诉他们', en: "Related lesson · The man among the tombs: tell them what the Lord has done for you" } },
    { id: 'curious/17-miracles-of-jesus', reason: { zh: '背景 · 耶稣的神迹：这些故事想说明什么？', en: "Background · The miracles of Jesus: what are these stories for?" } },
  ],
  'deeper/302-ephesians-1': [
    { id: 'deeper/219-ephesians-2', reason: { zh: '接着读 · 读以弗所书 2 章：本乎恩，也因着信；拆毁了中间隔断的墙', en: "Next · Reading Ephesians 2: saved by grace through faith; the dividing wall broken down" } },
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '读深一点 · 神的主权和人的选择', en: "Going deeper · God's sovereignty and human choice" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '读深一点 · 在基督里：与基督联合', en: "Going deeper · In Christ: union with Christ" } },
    { id: 'new/86-pauls-prayers', reason: { zh: '动手做 · 跟着保罗为人祷告：书信里的几段祷告', en: "Try it · Praying with Paul: the prayers in his letters" } },
  ],
  'new/102-1-john-part-1': [
    { id: 'new/103-1-john-part-2', reason: { zh: '接着读 · 约翰一书（二）：神就是爱（2:28–5:21）', en: "Next · 1 John (2): God is love (2:28–5:21)" } },
    { id: 'deeper/82-guide-1-john', reason: { zh: '背景 · 逐卷导读：约翰一书', en: "Background · Book guide: 1 John" } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'deeper/362-1-john-3', reason: { zh: '读深一点 · 读约翰一书 3 章：我们现在是神的儿女', en: "Going deeper · Reading 1 John 3: now we are children of God" } },
  ],
  'new/103-1-john-part-2': [
    { id: 'deeper/221-1-john-4', reason: { zh: '读深一点 · 读约翰一书 4 章：神就是爱', en: "Going deeper · Reading 1 John 4: God is love" } },
    { id: 'new/15-assurance', reason: { zh: '相关一课 · 我怎么知道自己得救了？', en: "Related lesson · How can I know that I am saved?" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '相关一课 · 已经认罪了，心里还是不安的时候', en: "Related lesson · When guilt lingers after confession" } },
    { id: 'deeper/137-adoption', reason: { zh: '读深一点 · 得儿子的名分：成为神的儿女', en: "Going deeper · Adoption: becoming children of God" } },
    { id: 'new/104-james-part-1', reason: { zh: '接着读 · 雅各书（一）：在试炼中喜乐，行道的人（1–2 章）', en: "Next · James (1): Joy in trials, doers of the word (chapters 1–2)" } },
  ],
  'deeper/303-brother-lawrence': [
    { id: 'deeper/136-bunyan', reason: { zh: '接着读 · 班扬和《天路历程》', en: "Next · John Bunyan and The Pilgrim's Progress" } },
    { id: 'new/18-work-and-study', reason: { zh: '相关一课 · 工作和学业也是事奉', en: "Related lesson · Work and study are service too" } },
    { id: 'new/78-short-prayers', reason: { zh: '动手做 · 简短的祷告：“主啊，救我！”', en: "Try it · Short prayers: “Lord, save me!”" } },
    { id: 'new/54-silence-and-solitude', reason: { zh: '动手做 · 安静和独处：在神面前静下来', en: "Try it · Silence and solitude: becoming still before God" } },
  ],
  'deeper/304-colossians-3': [
    { id: 'deeper/270-1-thessalonians-4', reason: { zh: '接着读 · 读帖撒罗尼迦前书 4 章：不要像没有指望的人一样忧伤', en: "Next · Reading 1 Thessalonians 4: do not grieve like those who have no hope" } },
    { id: 'deeper/103-the-image-thread', reason: { zh: '读深一点 · 形像主线：从“照着神的形像”到“变成主的形状”', en: "Going deeper · The image thread: from “in God's image” to “transformed into the same image”" } },
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
  ],
  'deeper/305-psalm-34': [
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'curious/41-samuel-and-saul', reason: { zh: '背景 · 撒母耳和扫罗：以色列要一个王', en: "Background · Samuel and Saul: Israel asks for a king" } },
    { id: 'deeper/328-psalm-37', reason: { zh: '接着读 · 读诗篇 37 篇：不要心怀不平，当将你的事交托耶和华', en: "Next · Reading Psalm 37: don't fret; commit your way to Yahweh" } },
  ],
  'new/104-james-part-1': [
    { id: 'new/105-james-part-2', reason: { zh: '接着读 · 雅各书（二）：舌头、从上头来的智慧和忍耐（3–5 章）', en: "Next · James (2): The tongue, wisdom from above, and patience (chapters 3–5)" } },
    { id: 'deeper/53-guide-james', reason: { zh: '背景 · 逐卷导读：雅各书', en: "Background · Book guide: James" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
  ],
  'new/105-james-part-2': [
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '读深一点 · 说话的伦理：诚实、传闲话和舌头', en: "Going deeper · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'new/101-patience', reason: { zh: '相关一课 · 学习忍耐：对人、对事，也对自己', en: "Related lesson · Learning patience: with people, with circumstances, and with ourselves" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
    { id: 'new/107-1-peter-part-1', reason: { zh: '接着读 · 彼得前书（一）：活泼的盼望，被拣选的子民（1:1–2:10）', en: "Next · 1 Peter (1): A living hope, a chosen people (1:1–2:10)" } },
  ],
  'deeper/306-the-tears-thread': [
    { id: 'new/97-complaining-and-lament', reason: { zh: '相关一课 · 想抱怨的时候：发怨言和向神倾诉有什么分别？', en: "Related lesson · When you want to complain: grumbling and pouring out your heart to God" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'curious/52-hagar', reason: { zh: '相关一课 · 夏甲：看顾人的神', en: "Related lesson · Hagar: the God who sees" } },
    { id: 'deeper/309-the-breath-thread', reason: { zh: '接着读 · 气息的主线：从“将生气吹在他鼻孔里”到“你们受圣灵”', en: "Next · The breath thread: from “breathed into his nostrils the breath of life” to “Receive the Holy Spirit”" } },
  ],
  'deeper/307-nehemiah-8': [
    { id: 'deeper/139-reading-scripture-aloud', reason: { zh: '动手做 · 在聚会中读经：怎样把圣经念给大家听', en: "Try it · Reading Scripture aloud: how to read the Bible to a gathering" } },
    { id: 'deeper/04-leading-a-study', reason: { zh: '动手做 · 怎样带一次尊重经文、也尊重人的查经', en: "Try it · How to lead a Bible study that respects both the text and the people" } },
    { id: 'new/83-joy', reason: { zh: '相关一课 · 喜乐：在难处中也能喜乐吗？', en: "Related lesson · Joy: can we rejoice even in hard times?" } },
    { id: 'deeper/540-esther-4', reason: { zh: '接着读 · 读以斯帖记 4 章：焉知你不是为现今的机会', en: "Next · Reading Esther 4: for such a time as this" } },
  ],
  'deeper/308-water-in-a-dry-land': [
    { id: 'deeper/192-houses-in-the-bible', reason: { zh: '接着读 · 圣经里的房子：房顶、楼房和院子', en: "Next · Houses in the Bible: roofs, upper rooms, and courtyards" } },
    { id: 'deeper/122-the-water-thread', reason: { zh: '读深一点 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Going deeper · The water thread: from “the Spirit hovering over the waters” to “a river of water of life”" } },
    { id: 'curious/18-people-jesus-met', reason: { zh: '相关一课 · 耶稣遇见的三个人', en: "Related lesson · Three people Jesus met" } },
  ],
  'curious/140-the-woman-caught-in-adultery': [
    { id: 'curious/56-children-and-the-rich-man', reason: { zh: '接着读 · 小孩子和有钱的人：谁能进神的国？', en: "Next · The children and the rich man: who can enter God's kingdom?" } },
    { id: 'seeking/05-manuscripts', reason: { zh: '背景 · 新旧约抄本是怎么保存下来的', en: "Background · How biblical manuscripts were preserved" } },
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
  ],
  'deeper/309-the-breath-thread': [
    { id: 'deeper/201-the-dust-thread', reason: { zh: '相关一课 · 尘土的主线：从“你本是尘土”到“属天的形状”', en: "Related lesson · The dust thread: from “you are dust” to “the image of the heavenly”" } },
    { id: 'deeper/257-ezekiel-37', reason: { zh: '读深一点 · 读以西结书 37 章：这些骸骨能复活吗？', en: "Going deeper · Reading Ezekiel 37: can these bones live?" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '读深一点 · 圣灵：从创造到五旬节', en: "Going deeper · The Holy Spirit: from creation to Pentecost" } },
    { id: 'seeking/46-what-does-born-again-mean', reason: { zh: '相关问题 · “重生”是什么意思？', en: "Related question · What does “born again” mean?" } },
    { id: 'deeper/312-the-song-thread', reason: { zh: '接着读 · 歌的主线：从“我要向耶和华歌唱”到“唱新歌”', en: "Next · The song thread: from “I will sing to Yahweh” to “a new song”" } },
  ],
  'deeper/310-prejudice-and-partiality': [
    { id: 'curious/95-peter-and-cornelius', reason: { zh: '相关一课 · 彼得和哥尼流：神不偏待人', en: "Related lesson · Peter and Cornelius: God shows no favouritism" } },
    { id: 'deeper/219-ephesians-2', reason: { zh: '读深一点 · 读以弗所书 2 章：本乎恩，也因着信；拆毁了中间隔断的墙', en: "Going deeper · Reading Ephesians 2: saved by grace through faith; the dividing wall broken down" } },
    { id: 'deeper/133-the-samaritans', reason: { zh: '背景 · 撒马利亚人：近邻和外人', en: "Background · The Samaritans: neighbours and outsiders" } },
    { id: 'deeper/316-animals-in-gods-world', reason: { zh: '接着读 · 动物：圣经怎样看神所造的活物', en: "Next · Animals: how the Bible sees the creatures God made" } },
  ],
  'curious/141-gethsemane': [
    { id: 'deeper/166-the-cup-thread', reason: { zh: '读深一点 · 杯的主线：从“福杯满溢”到“新约的杯”', en: "Going deeper · The cup thread: from “my cup runs over” to “the cup of the new covenant”" } },
    { id: 'new/95-unanswered-prayer', reason: { zh: '相关一课 · 祷告好像没有回应的时候', en: "Related lesson · When prayer seems to go unanswered" } },
    { id: 'curious/158-jesus-on-trial', reason: { zh: '接着读 · 耶稣受审：在大祭司、彼拉多和希律面前', en: "Next · Jesus on trial: before the high priest, Pilate, and Herod" } },
  ],
  'curious/142-cyprus-and-pisidian-antioch': [
    { id: 'curious/116-lystra', reason: { zh: '接着读 · 路司得：被当作神，又被石头打', en: "Next · Lystra: hailed as gods, then stoned" } },
    { id: 'deeper/110-the-synagogue', reason: { zh: '背景 · 会堂：耶稣和保罗讲道的地方', en: "Background · The synagogue: where Jesus and Paul taught" } },
    { id: 'curious/24-paul', reason: { zh: '相关一课 · 保罗：从逼迫教会的人到使徒', en: "Related lesson · Paul: from persecutor of the church to apostle" } },
  ],
  'deeper/311-romans-6': [
    { id: 'seeking/62-grace-and-continuing-in-sin', reason: { zh: '相关问题 · 恩典既然白白赐下，那我可以继续犯罪吗？', en: "Related question · If grace is free, can I just keep on sinning?" } },
    { id: 'deeper/108-union-with-christ', reason: { zh: '读深一点 · 在基督里：与基督联合', en: "Going deeper · In Christ: union with Christ" } },
    { id: 'deeper/465-romans-7', reason: { zh: '接着读 · 读罗马书 7 章：我所愿意的善，我反不做', en: "Next · Reading Romans 7: the good I want to do, I do not do" } },
  ],
  'new/106-when-plans-fail': [
    { id: 'new/70-using-time', reason: { zh: '接着读 · 爱惜光阴：勤劳，也不被忙碌吞没', en: "Next · Making the most of time: diligent, without being swallowed by busyness" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关一课 · 信主以后又犯错了，怎么办？', en: "Related lesson · What if I fail after coming to faith?" } },
  ],
  'seeking/65-who-made-god': [
    { id: 'seeking/04-what-history-can-show', reason: { zh: '接着读 · 历史能说明什么', en: "Next · What history can show" } },
    { id: 'seeking/08-science-and-faith', reason: { zh: '相关问题 · 科学和信仰一定有冲突吗？', en: "Related question · Must science and faith be in conflict?" } },
    { id: 'deeper/117-the-names-of-god', reason: { zh: '读深一点 · 神的名字：神、耶和华、全能者和阿爸父', en: "Going deeper · The names of God: Elohim, Yahweh, the Almighty, and Abba" } },
  ],
  'curious/143-the-golden-calf': [
    { id: 'curious/74-wilderness-years', reason: { zh: '接着读 · 旷野四十年：十二个探子和铜蛇', en: "Next · Forty years in the wilderness: twelve spies and a bronze serpent" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '相关一课 · 十诫：神给蒙救之民的十句话', en: "Related lesson · The Ten Commandments: ten words for a rescued people" } },
    { id: 'deeper/208-psalm-103', reason: { zh: '读深一点 · 读诗篇 103 篇：我的心哪，你要称颂耶和华', en: "Going deeper · Reading Psalm 103: praise Yahweh, my soul" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
  ],
  'deeper/312-the-song-thread': [
    { id: 'new/46-singing-together', reason: { zh: '动手做 · 为什么唱诗：一起歌唱的信仰', en: "Try it · Why we sing: a faith that sings together" } },
    { id: 'curious/91-miriam', reason: { zh: '相关一课 · 米利暗：河边的姊姊、海边的歌者', en: "Related lesson · Miriam: the sister by the river and the singer by the sea" } },
    { id: 'curious/76-the-throne-and-the-lamb', reason: { zh: '相关一课 · 宝座和羔羊：启示录 4–5 章', en: "Related lesson · The throne and the Lamb: Revelation 4–5" } },
    { id: 'deeper/322-the-king-thread', reason: { zh: '接着读 · 君王的主线：从“耶和华必作王”到“万王之王”', en: "Next · The king thread: from “Yahweh will reign” to “King of kings”" } },
  ],
  'deeper/313-children-in-bible-times': [
    { id: 'deeper/125-teaching-children', reason: { zh: '动手做 · 带孩子认识圣经：在家里和在教会', en: "Try it · Helping children know the Bible: at home and at church" } },
    { id: 'new/99-being-a-parent', reason: { zh: '相关一课 · 做父母的时候：爱、教导和交托', en: "Related lesson · When you are a parent: love, teaching, and entrusting" } },
    { id: 'deeper/351-illness-and-healing', reason: { zh: '接着读 · 圣经时代的疾病和医治：医生、膏油和“大麻风”', en: "Next · Illness and healing in Bible times: physicians, oil, and “leprosy”" } },
  ],
  'deeper/314-psalm-63': [
    { id: 'deeper/305-psalm-34', reason: { zh: '接着读 · 读诗篇 34 篇：你们要尝尝主恩的滋味', en: "Next · Reading Psalm 34: taste and see that Yahweh is good" } },
    { id: 'deeper/150-the-wilderness-thread', reason: { zh: '读深一点 · 旷野主线：试验、供应和相遇的地方', en: "Going deeper · The wilderness thread: a place of testing, provision, and meeting" } },
    { id: 'new/74-when-reading-feels-dry', reason: { zh: '动手做 · 读经觉得枯燥的时候', en: "Try it · When Bible reading feels dry" } },
  ],
  'deeper/315-the-holiness-of-god': [
    { id: 'deeper/253-isaiah-6', reason: { zh: '读深一点 · 读以赛亚书 6 章：圣哉！圣哉！圣哉！我在这里，请差遣我', en: "Going deeper · Reading Isaiah 6: holy, holy, holy; here I am, send me" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '相关一课 · 称义和成圣：神的宣告和一生的改变', en: "Related lesson · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'deeper/243-clean-and-unclean', reason: { zh: '背景 · 洁净和不洁净：耶稣摸了谁', en: "Background · Clean and unclean: whom Jesus touched" } },
    { id: 'deeper/347-the-love-of-god', reason: { zh: '接着读 · 神的爱：“神就是爱”是什么意思', en: "Next · The love of God: what “God is love” means" } },
  ],
  'deeper/316-animals-in-gods-world': [
    { id: 'deeper/143-creation-and-stewardship', reason: { zh: '相关一课 · 受造的世界：管理、看守和顾惜', en: "Related lesson · The created world: rule, keeping, and care" } },
    { id: 'curious/28-jonah', reason: { zh: '相关一课 · 约拿：一个不愿意去的先知', en: "Related lesson · Jonah: the prophet who did not want to go" } },
    { id: 'deeper/327-is-lying-ever-right', reason: { zh: '接着读 · 说谎有时候是对的吗？收生婆、喇合和诚实的难题', en: "Next · Is lying ever right? The midwives, Rahab, and a hard question about truthfulness" } },
  ],
  'new/107-1-peter-part-1': [
    { id: 'new/108-1-peter-part-2', reason: { zh: '接着读 · 彼得前书（二）：在苦难中行善（2:11–5:14）', en: "Next · 1 Peter (2): Doing good in suffering (2:11–5:14)" } },
    { id: 'deeper/239-1-peter-1', reason: { zh: '读深一点 · 读彼得前书 1 章：活泼的盼望，在世寄居', en: "Going deeper · Reading 1 Peter 1: a living hope for those living as foreigners" } },
    { id: 'deeper/73-guide-1-peter', reason: { zh: '背景 · 逐卷导读：彼得前书', en: "Background · Book guide: 1 Peter" } },
  ],
  'new/108-1-peter-part-2': [
    { id: 'new/87-treated-unfairly', reason: { zh: '相关一课 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Related lesson · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'new/115-philippians-part-1', reason: { zh: '接着读 · 腓立比书（一）：活着就是基督，以基督的心为心（1–2 章）', en: "Next · Philippians (1): To live is Christ; have the mind of Christ (chapters 1–2)" } },
  ],
  'deeper/317-john-wesley': [
    { id: 'deeper/277-john-newton', reason: { zh: '接着读 · 约翰·牛顿：贩奴船长、牧师和《奇异恩典》', en: "Next · John Newton: slave-ship captain, pastor, and “Amazing Grace”" } },
    { id: 'deeper/225-wilberforce', reason: { zh: '相关一课 · 威伯福斯：一位议员和废除奴隶贸易的漫长努力', en: "Related lesson · William Wilberforce: a member of Parliament and the long fight against the slave trade" } },
    { id: 'new/29-small-groups', reason: { zh: '动手做 · 小组和团契：在几个人中间成长', en: "Try it · Small groups and fellowship: growing among a few" } },
  ],
  'seeking/66-why-not-just-forgive': [
    { id: 'seeking/62-grace-and-continuing-in-sin', reason: { zh: '接着读 · 恩典既然白白赐下，那我可以继续犯罪吗？', en: "Next · If grace is free, can I just keep on sinning?" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish? Views from church history" } },
    { id: 'curious/12-why-the-cross', reason: { zh: '相关一课 · 耶稣为什么死在十字架上？', en: "Related lesson · Why did Jesus die on a cross?" } },
  ],
  'deeper/318-raising-new-leaders': [
    { id: 'deeper/134-walking-with-a-new-believer', reason: { zh: '相关一课 · 陪伴一位初信的人：一对一的门徒训练', en: "Related lesson · Walking with a new believer: one-to-one discipleship" } },
    { id: 'deeper/169-sharing-the-load', reason: { zh: '相关一课 · 分担服事：叶忒罗给摩西的建议', en: "Related lesson · Sharing the load: Jethro's advice to Moses" } },
    { id: 'curious/66-timothy', reason: { zh: '背景 · 提摩太：年轻的同工', en: "Background · Timothy: a young co-worker" } },
  ],
  'curious/144-david-and-goliath': [
    { id: 'curious/72-david-and-jonathan', reason: { zh: '接着读 · 大卫和约拿单：立约的友谊', en: "Next · David and Jonathan: a covenant friendship" } },
    { id: 'curious/21-david-and-the-psalms', reason: { zh: '相关一课 · 大卫和诗篇：一个牧童、一位君王和他的诗', en: "Related lesson · David and the Psalms: a shepherd, a king, and his songs" } },
    { id: 'curious/89-jehoshaphat', reason: { zh: '相关一课 · 约沙法：“我们的眼目单仰望你”', en: "Related lesson · Jehoshaphat: “our eyes are on you”" } },
  ],
  'deeper/319-lamps-in-the-bible': [
    { id: 'deeper/193-food-in-the-bible', reason: { zh: '接着读 · 圣经里的饮食：饼、鱼、油和酒', en: "Next · Food in the Bible: bread, fish, oil, and wine" } },
    { id: 'deeper/119-the-light-thread', reason: { zh: '读深一点 · 光的主线：从“要有光”到“不再有黑夜”', en: "Going deeper · The light thread: from “Let there be light” to “There will be no night”" } },
    { id: 'curious/83-matthew-25', reason: { zh: '相关一课 · 等候主再来的三个比喻：十个童女、按才受托、绵羊和山羊', en: "Related lesson · Three parables about waiting for the Lord: the ten virgins, the talents, and the sheep and goats" } },
  ],
  'new/109-envy': [
    { id: 'new/18-work-and-study', reason: { zh: '接着读 · 工作和学业也是事奉', en: "Next · Work and study are service too" } },
    { id: 'deeper/279-psalm-73', reason: { zh: '读深一点 · 读诗篇 73 篇：等我进了神的圣所', en: "Going deeper · Reading Psalm 73: until I entered God's sanctuary" } },
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
  ],
  'deeper/320-matthew-28': [
    { id: 'curious/13-the-empty-tomb', reason: { zh: '相关一课 · 第三天的早晨：耶稣复活了', en: "Related lesson · The morning of the third day: Jesus is risen" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'deeper/474-mark-1', reason: { zh: '接着读 · 读马可福音 1 章：日期满了，神的国近了', en: "Next · Reading Mark 1: the time is fulfilled, God's Kingdom is at hand" } },
  ],
  'deeper/321-christians-and-the-law': [
    { id: 'deeper/137-adoption', reason: { zh: '接着读 · 得儿子的名分：成为神的儿女', en: "Next · Adoption: becoming children of God" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '动手做 · 十诫：神给蒙救之民的十句话', en: "Try it · The Ten Commandments: ten words for a rescued people" } },
    { id: 'deeper/37-reading-narrative-and-law', reason: { zh: '背景 · 怎样读旧约的叙事和律法', en: "Background · How to read Old Testament narrative and law" } },
    { id: 'curious/73-jerusalem-council', reason: { zh: '相关一课 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Related lesson · The Jerusalem council: must Gentiles keep the law first?" } },
  ],
  'curious/145-who-do-you-say-i-am': [
    { id: 'curious/50-the-transfiguration', reason: { zh: '接着读 · 登山变像：三个门徒看见的荣耀', en: "Next · The transfiguration: the glory three disciples saw" } },
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '相关问题 · 耶稣自己说他是谁？', en: "Related question · Who did Jesus say he was?" } },
    { id: 'seeking/13-counting-the-cost', reason: { zh: '相关问题 · 跟随耶稣意味着什么？还没准备好怎么办？', en: "Related question · What does following Jesus involve, and what if I'm not ready?" } },
    { id: 'deeper/341-the-stone-thread', reason: { zh: '读深一点 · 石头和磐石的主线：从伯特利的柱子到“活石”', en: "Going deeper · The stone thread: from the pillar at Bethel to “living stones”" } },
  ],
  'deeper/322-the-king-thread': [
    { id: 'deeper/05-kingdom-of-god', reason: { zh: '读深一点 · 神的国：从旧约的盼望到“已经”和“还没有”', en: "Going deeper · The kingdom of God: from Old Testament hope to “already” and “not yet”" } },
    { id: 'curious/41-samuel-and-saul', reason: { zh: '相关一课 · 撒母耳和扫罗：以色列要一个王', en: "Related lesson · Samuel and Saul: Israel asks for a king" } },
    { id: 'deeper/156-pontius-pilate', reason: { zh: '背景 · 本丢·彼拉多：审判耶稣的罗马巡抚', en: "Background · Pontius Pilate: the Roman governor who tried Jesus" } },
    { id: 'deeper/325-the-star-thread', reason: { zh: '接着读 · 星的主线：从“数算众星”到“明亮的晨星”', en: "Next · The star thread: from “count the stars” to “the Bright and Morning Star”" } },
    { id: 'deeper/335-psalm-145', reason: { zh: '读深一点 · 读诗篇 145 篇：我的神我的王啊，我要尊崇你', en: "Going deeper · Reading Psalm 145: I will exalt you, my God, the King" } },
  ],
  'new/110-thanks-at-meals': [
    { id: 'new/40-praying-the-psalms', reason: { zh: '接着读 · 用诗篇祷告', en: "Next · Praying the Psalms" } },
    { id: 'curious/125-feeding-the-five-thousand', reason: { zh: '相关一课 · 五个饼两条鱼：分给这许多人还算什么呢？', en: "Related lesson · Five loaves and two fish: what are these among so many?" } },
    { id: 'new/36-reading-and-praying-at-home', reason: { zh: '相关一课 · 在家里一起读经祷告', en: "Related lesson · Reading the Bible and praying together at home" } },
  ],
  'deeper/323-1-corinthians-12': [
    { id: 'new/60-love', reason: { zh: '读深一点 · 爱是恒久忍耐：读哥林多前书 13 章', en: "Going deeper · Love is patient: reading 1 Corinthians 13" } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 恩赐和服事：每个人都有用处', en: "Try it · Gifts and serving: everyone has a part" } },
    { id: 'deeper/40-spiritual-gifts-today', reason: { zh: '相关一课 · 属灵恩赐今天还有吗？方言、预言和医病', en: "Related lesson · Are the spiritual gifts still given today? Tongues, prophecy, and healing" } },
    { id: 'deeper/463-1-corinthians-15', reason: { zh: '接着读 · 读哥林多前书 15 章：基督已经从死里复活', en: "Next · Reading 1 Corinthians 15: Christ has been raised from the dead" } },
  ],
  'deeper/324-the-seven-virtues': [
    { id: 'deeper/171-descended-to-the-dead', reason: { zh: '接着读 · “降在阴间”：使徒信经里一句有争议的话', en: "Next · “He descended to the dead”: a disputed line in the Apostles' Creed" } },
    { id: 'new/25-growing-in-character', reason: { zh: '动手做 · 品格的成长：圣灵所结的果子', en: "Try it · Growing in character: the fruit of the Spirit" } },
    { id: 'new/60-love', reason: { zh: '相关一课 · 爱是恒久忍耐：读哥林多前书 13 章', en: "Related lesson · Love is patient: reading 1 Corinthians 13" } },
  ],
  'new/111-john-part-1': [
    { id: 'deeper/254-john-1', reason: { zh: '读深一点 · 读约翰福音 1 章：太初有道，道成了肉身', en: "Going deeper · Reading John 1: in the beginning was the Word, and the Word became flesh" } },
    { id: 'deeper/26-guide-john', reason: { zh: '背景 · 逐卷导读：约翰福音', en: "Background · Book guide: John" } },
    { id: 'seeking/46-what-does-born-again-mean', reason: { zh: '相关问题 · “重生”是什么意思？', en: "Related question · What does “born again” mean?" } },
    { id: 'new/112-john-part-2', reason: { zh: '接着读 · 约翰福音（二）：生命的粮，世界的光，好牧人（5–10 章）', en: "Next · John (2): The bread of life, the light of the world, the good shepherd (chapters 5–10)" } },
  ],
  'new/112-john-part-2': [
    { id: 'curious/53-i-am-sayings', reason: { zh: '相关一课 · 耶稣说“我是……”：约翰福音里的七句话', en: "Related lesson · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
    { id: 'curious/60-the-man-born-blind', reason: { zh: '相关一课 · 生来瞎眼的人：从看不见到看见', en: "Related lesson · The man born blind: from blindness to sight" } },
    { id: 'new/113-john-part-3', reason: { zh: '接着读 · 约翰福音（三）：复活在我，彼此相爱，我留下平安（11–17 章）', en: "Next · John (3): I am the resurrection; love one another; my peace I give you (chapters 11–17)" } },
  ],
  'new/113-john-part-3': [
    { id: 'deeper/288-john-14', reason: { zh: '读深一点 · 读约翰福音 14 章：你们心里不要忧愁', en: "Going deeper · Reading John 14: don't let your heart be troubled" } },
    { id: 'deeper/216-john-17', reason: { zh: '读深一点 · 读约翰福音 17 章：耶稣为门徒，也为我们祷告', en: "Going deeper · Reading John 17: Jesus prays for his disciples, and for us" } },
    { id: 'curious/77-lazarus', reason: { zh: '相关一课 · 拉撒路：耶稣哭了，又叫死人出来', en: "Related lesson · Lazarus: Jesus wept, and called the dead man out" } },
    { id: 'new/114-john-part-4', reason: { zh: '接着读 · 约翰福音（四）：成了！我的主，我的神！你跟从我吧！（18–21 章）', en: "Next · John (4): It is finished! My Lord and my God! Follow me! (chapters 18–21)" } },
  ],
  'new/114-john-part-4': [
    { id: 'curious/59-after-the-resurrection', reason: { zh: '相关一课 · 复活以后的相遇：以马忤斯、多马和加利利海边', en: "Related lesson · Meetings after the resurrection: Emmaus, Thomas, and the Sea of Galilee" } },
    { id: 'curious/138-sayings-from-the-cross', reason: { zh: '相关一课 · 十字架上的七句话：从“父啊，赦免他们”到“成了”', en: "Related lesson · Seven sayings from the cross: from “Father, forgive them” to “It is finished”" } },
    { id: 'deeper/26-guide-john', reason: { zh: '读深一点 · 逐卷导读：约翰福音', en: "Going deeper · Book guide: John" } },
  ],
  'new/115-philippians-part-1': [
    { id: 'new/116-philippians-part-2', reason: { zh: '接着读 · 腓立比书（二）：向着标竿直跑，靠主常常喜乐（3–4 章）', en: "Next · Philippians (2): Press on toward the goal; rejoice in the Lord always (chapters 3–4)" } },
    { id: 'deeper/218-philippians-2', reason: { zh: '读深一点 · 读腓立比书 2 章：以基督耶稣的心为心', en: "Going deeper · Reading Philippians 2: have this mind, which was also in Christ Jesus" } },
    { id: 'curious/71-philippi', reason: { zh: '背景 · 腓立比：一个城里的三个人', en: "Background · Philippi: three people in one city" } },
  ],
  'new/116-philippians-part-2': [
    { id: 'deeper/269-philippians-4', reason: { zh: '读深一点 · 读腓立比书 4 章：靠主常常喜乐，一无挂虑', en: "Going deeper · Reading Philippians 4: rejoice in the Lord always, be anxious for nothing" } },
    { id: 'new/45-contentment', reason: { zh: '相关一课 · 知足：不再和别人比', en: "Related lesson · Contentment: no longer comparing" } },
    { id: 'new/38-conflict-in-church', reason: { zh: '相关一课 · 教会里有矛盾的时候', en: "Related lesson · When there is conflict in the church" } },
    { id: 'new/122-ephesians-part-1', reason: { zh: '接着读 · 以弗所书（一）：在基督里的福气，本乎恩也因着信（1–3 章）', en: "Next · Ephesians (1): Blessings in Christ, saved by grace through faith (chapters 1–3)" } },
  ],
  'seeking/67-why-not-heal-everyone': [
    { id: 'new/72-when-you-are-ill', reason: { zh: '动手做 · 生病的时候：祷告，也看医生', en: "Try it · When you are ill: pray, and see a doctor" } },
    { id: 'deeper/283-2-corinthians-12', reason: { zh: '读深一点 · 读哥林多后书 12 章：我的恩典够你用的', en: "Going deeper · Reading 2 Corinthians 12: my grace is sufficient for you" } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难？', en: "Related question · If God is good, why is there suffering?" } },
    { id: 'seeking/68-when-a-child-dies', reason: { zh: '接着读 · 婴孩或年幼的孩子死了，会去哪里？', en: "Next · When a baby or young child dies, where do they go?" } },
  ],
  'deeper/325-the-star-thread': [
    { id: 'deeper/119-the-light-thread', reason: { zh: '相关一课 · 光的主线：从“要有光”到“不再有黑夜”', en: "Related lesson · The light thread: from “Let there be light” to “There will be no night”" } },
    { id: 'deeper/213-psalm-8', reason: { zh: '读深一点 · 读诗篇 8 篇：人算什么，你竟顾念他？', en: "Going deeper · Reading Psalm 8: what is man, that you think of him?" } },
    { id: 'new/67-fortune-and-luck', reason: { zh: '相关一课 · 算命、风水和运气：信徒怎样看', en: "Related lesson · Fortune-telling, feng shui, and luck: how believers see them" } },
    { id: 'deeper/332-the-garden-thread', reason: { zh: '接着读 · 园子的主线：从伊甸园到客西马尼园和空坟墓的园子', en: "Next · The garden thread: from Eden to Gethsemane and the garden of the empty tomb" } },
  ],
  'curious/146-the-beautiful-gate': [
    { id: 'curious/110-ananias-and-sapphira', reason: { zh: '接着读 · 亚拿尼亚和撒非喇：在奉献上说谎', en: "Next · Ananias and Sapphira: lying about a gift" } },
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'deeper/334-the-council', reason: { zh: '背景 · 公会：审问耶稣和使徒的议会', en: "Background · The council: the assembly that questioned Jesus and the apostles" } },
  ],
  'deeper/326-writing-in-the-bible': [
    { id: 'seeking/05-manuscripts', reason: { zh: '相关问题 · 新旧约抄本是怎么保存下来的', en: "Related question · How biblical manuscripts were preserved" } },
    { id: 'curious/46-jeremiah', reason: { zh: '相关一课 · 耶利米：流泪的先知和新约的应许', en: "Related lesson · Jeremiah: the weeping prophet and the promise of a new covenant" } },
    { id: 'deeper/370-languages-in-the-bible', reason: { zh: '接着读 · 圣经时代的语言：希伯来文、亚兰文、希腊文和拉丁文', en: "Next · Languages in Bible times: Hebrew, Aramaic, Greek, and Latin" } },
  ],
  'deeper/327-is-lying-ever-right': [
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '相关一课 · 说话的伦理：诚实、传闲话和舌头', en: "Related lesson · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'curious/69-rahab', reason: { zh: '背景 · 喇合：窗户上的朱红线绳', en: "Background · Rahab: the scarlet cord in the window" } },
    { id: 'new/77-making-amends', reason: { zh: '动手做 · 我得罪了别人：认错、道歉和弥补', en: "Try it · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'deeper/375-going-to-court', reason: { zh: '接着读 · 打官司：信徒可以上法庭吗？', en: "Next · Going to court: may Christians take legal action?" } },
  ],
  'deeper/328-psalm-37': [
    { id: 'seeking/48-why-do-the-wicked-prosper', reason: { zh: '相关问题 · 为什么恶人亨通，好人受苦？', en: "Related question · Why do the wicked prosper while good people suffer?" } },
    { id: 'deeper/279-psalm-73', reason: { zh: '相关一课 · 读诗篇 73 篇：等我进了神的圣所', en: "Related lesson · Reading Psalm 73: until I entered God's sanctuary" } },
    { id: 'deeper/348-psalm-40', reason: { zh: '接着读 · 读诗篇 40 篇：他从祸坑里把我拉上来', en: "Next · Reading Psalm 40: he brought me up out of a horrible pit" } },
  ],
  'new/117-telling-your-story': [
    { id: 'curious/111-paul-before-agrippa', reason: { zh: '相关一课 · 保罗在亚基帕王面前：讲自己遇见基督的经过', en: "Related lesson · Paul before King Agrippa: telling how he met Christ" } },
    { id: 'curious/123-the-man-among-the-tombs', reason: { zh: '相关一课 · 住在坟茔里的人：将主为你所做的告诉他们', en: "Related lesson · The man among the tombs: tell them what the Lord has done for you" } },
    { id: 'new/130-inviting-friends', reason: { zh: '接着读 · 邀请朋友认识耶稣：“你来看！”', en: "Next · Inviting friends to meet Jesus: “Come and see”" } },
  ],
  'deeper/329-jeremiah-29': [
    { id: 'deeper/232-jeremiah-31', reason: { zh: '接着读 · 读耶利米书 31 章：我以永远的爱爱你，要另立新约', en: "Next · Reading Jeremiah 31: an everlasting love and a new covenant" } },
    { id: 'deeper/155-reading-in-context', reason: { zh: '相关一课 · 读上下文：几节容易被单独拿出来读的经文', en: "Related lesson · Reading in context: verses easily lifted out of their setting" } },
    { id: 'new/81-far-from-home', reason: { zh: '动手做 · 离家在外：在异乡跟随耶稣', en: "Try it · Far from home: following Jesus in a new place" } },
  ],
  'deeper/330-amy-carmichael': [
    { id: 'deeper/112-christianity-in-china-before-1807', reason: { zh: '接着读 · 福音最早来到中国：从唐朝景教到利玛窦（635–1807）', en: "Next · The gospel's earliest arrivals in China: from the Tang dynasty to Matteo Ricci (635–1807)" } },
    { id: 'deeper/294-keeping-the-vulnerable-safe', reason: { zh: '相关一课 · 保护孩子和弱势的人：让教会成为安全的地方', en: "Related lesson · Keeping children and vulnerable people safe: making church a safe place" } },
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '背景 · 近代宣教运动：福音怎样传到世界各地', en: "Background · The modern missionary movement: how the gospel reached the world" } },
  ],
  'deeper/331-ephesians-4': [
    { id: 'new/16-forgiving-others', reason: { zh: '动手做 · 饶恕得罪我的人', en: "Try it · Forgiving those who wrong me" } },
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
    { id: 'deeper/494-ephesians-5', reason: { zh: '接着读 · 读以弗所书 5 章：凭爱心行事，像光明的子女', en: "Next · Reading Ephesians 5: walk in love, as children of light" } },
  ],
  'deeper/332-the-garden-thread': [
    { id: 'deeper/132-the-tree-thread', reason: { zh: '相关一课 · 树的主线：从伊甸园的生命树到新耶路撒冷的生命树', en: "Related lesson · The tree thread: from the tree of life in Eden to the tree of life in the new Jerusalem" } },
    { id: 'curious/141-gethsemane', reason: { zh: '相关一课 · 客西马尼园：“愿你的意旨成全”', en: "Related lesson · Gethsemane: “your desire be done”" } },
    { id: 'deeper/143-creation-and-stewardship', reason: { zh: '相关一课 · 受造的世界：管理、看守和顾惜', en: "Related lesson · The created world: rule, keeping, and care" } },
    { id: 'deeper/341-the-stone-thread', reason: { zh: '接着读 · 石头和磐石的主线：从伯特利的柱子到“活石”', en: "Next · The stone thread: from the pillar at Bethel to “living stones”" } },
  ],
  'seeking/68-when-a-child-dies': [
    { id: 'new/50-grief', reason: { zh: '动手做 · 失去亲人的时候', en: "Try it · When someone you love dies" } },
    { id: 'seeking/44-those-who-never-heard', reason: { zh: '相关问题 · 从来没有听过福音的人会怎样？', en: "Related question · What about people who never heard the gospel?" } },
    { id: 'seeking/72-flawed-heroes', reason: { zh: '接着读 · 圣经里的“英雄”为什么都有那么多毛病？', en: "Next · Why do the Bible's “heroes” have so many flaws?" } },
  ],
  'curious/147-the-synagogue-at-nazareth': [
    { id: 'deeper/110-the-synagogue', reason: { zh: '背景 · 会堂：耶稣和保罗讲道的地方', en: "Background · The synagogue: where Jesus and Paul taught" } },
    { id: 'curious/133-the-widow-of-zarephath', reason: { zh: '相关一课 · 撒勒法的寡妇：一把面和一点油', en: "Related lesson · The widow of Zarephath: a handful of meal and a little oil" } },
    { id: 'curious/151-a-day-in-capernaum', reason: { zh: '接着读 · 迦百农的一天：打鱼的人、会堂、彼得的岳母和清早的祷告', en: "Next · A day in Capernaum: fishermen, the synagogue, Peter's mother-in-law, and prayer before dawn" } },
  ],
  'deeper/333-genesis-1': [
    { id: 'deeper/267-genesis-3', reason: { zh: '接着读 · 读创世记 3 章：蛇、果子和“你在哪里？”', en: "Next · Reading Genesis 3: the serpent, the fruit, and “Where are you?”" } },
    { id: 'seeking/08-science-and-faith', reason: { zh: '相关问题 · 科学和信仰一定有冲突吗？', en: "Related question · Must science and faith be in conflict?" } },
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '读深一点 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Going deeper · Creation and new creation: from Eden to the New Jerusalem" } },
  ],
  'seeking/69-what-will-heaven-be-like': [
    { id: 'seeking/54-body-and-soul', reason: { zh: '接着读 · 人有灵魂吗？圣经怎样讲身体、魂和灵', en: "Next · Do we have a soul? What the Bible says about body, soul, and spirit" } },
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '相关一课 · 故事的结局：新天新地', en: "Related lesson · How the story ends: a new heaven and a new earth" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
  ],
  'deeper/334-the-council': [
    { id: 'deeper/138-the-herods', reason: { zh: '接着读 · 新约里的几个希律', en: "Next · The Herods of the New Testament" } },
    { id: 'deeper/156-pontius-pilate', reason: { zh: '相关一课 · 本丢·彼拉多：审判耶稣的罗马巡抚', en: "Related lesson · Pontius Pilate: the Roman governor who tried Jesus" } },
    { id: 'curious/35-stephen-and-philip', reason: { zh: '相关一课 · 司提反和腓利：福音走出耶路撒冷', en: "Related lesson · Stephen and Philip: the gospel moves beyond Jerusalem" } },
  ],
  'deeper/335-psalm-145': [
    { id: 'deeper/208-psalm-103', reason: { zh: '相关一课 · 读诗篇 103 篇：我的心哪，你要称颂耶和华', en: "Related lesson · Reading Psalm 103: praise Yahweh, my soul" } },
    { id: 'new/110-thanks-at-meals', reason: { zh: '动手做 · 吃饭以前的感谢：一天三次想起神的供应', en: "Try it · Giving thanks before meals: remembering God's provision three times a day" } },
    { id: 'new/125-praise', reason: { zh: '动手做 · 赞美：为神是谁而称颂他', en: "Try it · Praise: honoring God for who he is" } },
    { id: 'deeper/434-psalm-146', reason: { zh: '接着读 · 读诗篇 146 篇：不要倚靠世人，以雅各的神为帮助', en: "Next · Reading Psalm 146: do not trust in mortals, make the God of Jacob your help" } },
  ],
  'deeper/336-romans-3': [
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '相关一课 · 称义和成圣：神的宣告和一生的改变', en: "Related lesson · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish? Views from church history" } },
    { id: 'deeper/337-martin-luther', reason: { zh: '相关一课 · 马丁·路德：雷雨中的誓言、“义人必因信得生”和德文圣经', en: "Related lesson · Martin Luther: a vow in a thunderstorm, “the righteous shall live by faith,” and the German Bible" } },
    { id: 'deeper/464-romans-4', reason: { zh: '接着读 · 读罗马书 4 章：亚伯拉罕信神，这就算为他的义', en: "Next · Reading Romans 4: Abraham believed God, and it was credited to him as righteousness" } },
  ],
  'new/118-receiving-criticism': [
    { id: 'new/77-making-amends', reason: { zh: '相关一课 · 我得罪了别人：认错、道歉和弥补', en: "Related lesson · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'curious/88-apollos', reason: { zh: '背景 · 亚波罗：有口才、也肯受教的传道人', en: "Background · Apollos: an eloquent preacher who was willing to learn" } },
    { id: 'new/119-judging-others', reason: { zh: '相关一课 · 论断人的时候：先去掉自己眼中的梁木', en: "Related lesson · When we judge others: first remove the beam from your own eye" } },
  ],
  'seeking/70-reincarnation-and-karma': [
    { id: 'seeking/12-grace', reason: { zh: '相关问题 · 恩典：为什么得救不能靠自己挣？', en: "Related question · Grace: why salvation can't be earned" } },
    { id: 'seeking/07-are-all-religions-the-same', reason: { zh: '相关问题 · 所有宗教不都差不多吗？', en: "Related question · Aren't all religions basically the same?" } },
    { id: 'seeking/80-buddhism-and-suffering', reason: { zh: '接着读 · 佛教和基督教怎样看人生的苦？', en: "Next · How do Buddhism and Christianity see the suffering of life?" } },
  ],
  'deeper/337-martin-luther': [
    { id: 'deeper/336-romans-3', reason: { zh: '相关一课 · 读罗马书 3 章：世人都犯了罪，如今却白白地称义', en: "Related lesson · Reading Romans 3: all have sinned, and are justified freely" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'deeper/344-john-calvin', reason: { zh: '接着读 · 加尔文：《基督教要义》、日内瓦和一段不能回避的历史', en: "Next · John Calvin: the Institutes, Geneva, and a history that cannot be ignored" } },
  ],
  'deeper/338-can-salvation-be-lost': [
    { id: 'new/15-assurance', reason: { zh: '相关一课 · 我怎么知道自己得救了？', en: "Related lesson · How can I know that I am saved?" } },
    { id: 'seeking/39-the-unforgivable-sin', reason: { zh: '相关问题 · 什么是“不得赦免的罪”？我会不会犯了？', en: "Related question · What is the “unforgivable sin”? Could I have committed it?" } },
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '读深一点 · 神的主权和人的选择', en: "Going deeper · God's sovereignty and human choice" } },
    { id: 'deeper/384-forms-of-worship', reason: { zh: '接着读 · 崇拜的方式：礼仪传统和比较自由的敬拜', en: "Next · Ways of worship: liturgical traditions and freer forms" } },
  ],
  'deeper/339-trades-in-the-bible': [
    { id: 'deeper/133-the-samaritans', reason: { zh: '接着读 · 撒马利亚人：近邻和外人', en: "Next · The Samaritans: neighbours and outsiders" } },
    { id: 'new/18-work-and-study', reason: { zh: '动手做 · 工作和学业也是事奉', en: "Try it · Work and study are service too" } },
    { id: 'curious/97-joseph-of-nazareth', reason: { zh: '相关一课 · 拿撒勒的约瑟：一个安静顺服的义人', en: "Related lesson · Joseph of Nazareth: a quiet, obedient, righteous man" } },
  ],
  'curious/148-lord-of-the-sabbath': [
    { id: 'curious/125-feeding-the-five-thousand', reason: { zh: '接着读 · 五个饼两条鱼：分给这许多人还算什么呢？', en: "Next · Five loaves and two fish: what are these among so many?" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day: how Christians keep the fourth commandment" } },
    { id: 'new/42-rest-and-sabbath', reason: { zh: '动手做 · 停下来：安息、休息和睡觉', en: "Try it · Stopping: Sabbath, rest, and sleep" } },
  ],
  'curious/149-questions-in-the-temple': [
    { id: 'deeper/188-pharisees-and-sadducees', reason: { zh: '背景 · 法利赛人和撒都该人：福音书里的几群人', en: "Background · Pharisees and Sadducees: groups we meet in the Gospels" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'curious/169-the-widows-offering', reason: { zh: '接着读 · 寡妇的两个小钱：她比众人投得更多', en: "Next · The widow's two small coins: she gave more than all the others" } },
  ],
  'new/119-judging-others': [
    { id: 'new/73-where-worth-comes-from', reason: { zh: '接着读 · 我的价值从哪里来？', en: "Next · Where does my worth come from?" } },
    { id: 'new/56-disagreeing-in-love', reason: { zh: '相关一课 · 在次要的事上意见不同：罗马书 14 章', en: "Related lesson · Disagreeing on secondary matters: Romans 14" } },
    { id: 'new/118-receiving-criticism', reason: { zh: '相关一课 · 被批评的时候：受教的心，也不被话压垮', en: "Related lesson · When you are criticized: a teachable heart that is not crushed" } },
  ],
  'deeper/340-job-38-42': [
    { id: 'curious/54-job', reason: { zh: '相关一课 · 约伯：一个向神发问的义人', en: "Related lesson · Job: a righteous man who questioned God" } },
    { id: 'deeper/50-guide-job', reason: { zh: '读深一点 · 逐卷导读：约伯记', en: "Going deeper · Book guide: Job" } },
    { id: 'deeper/383-proverbs-3', reason: { zh: '接着读 · 读箴言 3 章：你要专心仰赖耶和华', en: "Next · Reading Proverbs 3: trust in Yahweh with all your heart" } },
  ],
  'seeking/71-will-life-get-better': [
    { id: 'seeking/59-believing-with-questions', reason: { zh: '接着读 · 还有很多问题没想通，可以先信吗？', en: "Next · I still have many unanswered questions. Can I believe anyway?" } },
    { id: 'deeper/61-the-prosperity-gospel', reason: { zh: '读深一点 · 成功神学：信心会带来健康和财富吗？', en: "Going deeper · The prosperity gospel: does faith bring health and wealth?" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
  ],
  'deeper/341-the-stone-thread': [
    { id: 'deeper/122-the-water-thread', reason: { zh: '相关一课 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Related lesson · The water thread: from “the Spirit hovering over the waters” to “a river of water of life”" } },
    { id: 'curious/145-who-do-you-say-i-am', reason: { zh: '相关一课 · “你们说我是谁？”彼得的认信和背起十字架', en: "Related lesson · “Who do you say that I am?” Peter's confession and taking up the cross" } },
    { id: 'deeper/354-the-wilderness-thread', reason: { zh: '接着读 · 旷野的主线：从夏甲的水泉到“在旷野预备耶和华的路”', en: "Next · The wilderness thread: from Hagar's spring to “Prepare the way of Yahweh in the wilderness”" } },
  ],
  'new/120-changing-churches': [
    { id: 'new/10-finding-a-church', reason: { zh: '相关一课 · 怎样找一间教会，并在那里扎根', en: "Related lesson · How to find a church and put down roots" } },
    { id: 'new/38-conflict-in-church', reason: { zh: '相关一课 · 教会里有矛盾的时候', en: "Related lesson · When there is conflict in the church" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
  ],
  'deeper/342-leading-singing': [
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
    { id: 'deeper/414-leading-a-gathering', reason: { zh: '接着读 · 怎样主持一次聚会：预备、次序和祝福', en: "Next · How to lead a gathering: preparation, order, and blessing" } },
  ],
  'curious/150-micaiah': [
    { id: 'curious/51-elisha-and-naaman', reason: { zh: '接着读 · 以利沙和乃缦：在约旦河里沐浴七回', en: "Next · Elisha and Naaman: washing seven times in the Jordan" } },
    { id: 'curious/90-naboth', reason: { zh: '相关一课 · 拿伯的葡萄园：贪心、假见证和神的公义', en: "Related lesson · Naboth's vineyard: greed, false witness, and God's justice" } },
    { id: 'new/118-receiving-criticism', reason: { zh: '动手做 · 被批评的时候：受教的心，也不被话压垮', en: "Try it · When you are criticized: a teachable heart that is not crushed" } },
  ],
  'deeper/343-2-timothy-3': [
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典：各传统怎样看', en: "Going deeper · Inspiration, authority, and canon: how the traditions see Scripture" } },
    { id: 'curious/66-timothy', reason: { zh: '背景 · 提摩太：年轻的同工', en: "Background · Timothy: a young co-worker" } },
    { id: 'deeper/426-2-timothy-4', reason: { zh: '接着读 · 读提摩太后书 4 章：那美好的仗我已经打过了', en: "Next · Reading 2 Timothy 4: I have fought the good fight" } },
  ],
  'deeper/344-john-calvin': [
    { id: 'deeper/247-council-of-trent', reason: { zh: '接着读 · 特兰托会议：天主教会对宗教改革的回应', en: "Next · The Council of Trent: the Catholic Church's response to the Reformation" } },
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '相关一课 · 神的主权和人的选择', en: "Related lesson · God's sovereignty and human choice" } },
    { id: 'deeper/15-the-reformation', reason: { zh: '背景 · 宗教改革：回到圣经，回到恩典', en: "Background · The Reformation: back to Scripture, back to grace" } },
  ],
  'deeper/345-psalm-119': [
    { id: 'deeper/335-psalm-145', reason: { zh: '接着读 · 读诗篇 145 篇：我的神我的王啊，我要尊崇你', en: "Next · Reading Psalm 145: I will exalt you, my God, the King" } },
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
  ],
  'new/121-caring-for-the-body': [
    { id: 'new/53-phones-and-screens', reason: { zh: '接着读 · 手机和网络：在屏幕前跟随耶稣', en: "Next · Phones and the internet: following Jesus in front of a screen" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
  ],
  'deeper/346-shepherds-in-the-bible': [
    { id: 'deeper/308-water-in-a-dry-land', reason: { zh: '接着读 · 干旱之地的水：井、池子和秋雨春雨', en: "Next · Water in a dry land: wells, cisterns, and the early and latter rain" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
  ],
  'seeking/72-flawed-heroes': [
    { id: 'seeking/57-too-bad-to-be-forgiven', reason: { zh: '相关问题 · 我做过很坏的事，神还会接纳我吗？', en: "Related question · I have done terrible things. Will God still accept me?" } },
    { id: 'curious/106-nathan-and-david', reason: { zh: '相关一课 · “你就是那人！”拿单、大卫和诗篇 51 篇', en: "Related lesson · “You are the man!” Nathan, David, and Psalm 51" } },
  ],
  'curious/151-a-day-in-capernaum': [
    { id: 'curious/07-what-jesus-taught', reason: { zh: '接着读 · 耶稣教导了什么：登山宝训与比喻', en: "Next · What Jesus taught: the Sermon on the Mount and parables" } },
    { id: 'deeper/168-fishing-on-galilee', reason: { zh: '背景 · 加利利海上打鱼：门徒原来的行业', en: "Background · Fishing on the Sea of Galilee: the disciples' first trade" } },
    { id: 'curious/36-the-twelve', reason: { zh: '相关一课 · 十二使徒：耶稣选了什么样的人', en: "Related lesson · The twelve apostles: the kind of people Jesus chose" } },
  ],
  'deeper/347-the-love-of-god': [
    { id: 'curious/57-hosea', reason: { zh: '相关一课 · 何西阿：不肯放手的爱', en: "Related lesson · Hosea: a love that will not let go" } },
    { id: 'new/60-love', reason: { zh: '动手做 · 爱是恒久忍耐：读哥林多前书 13 章', en: "Try it · Love is patient: reading 1 Corinthians 13" } },
    { id: 'deeper/356-the-faithfulness-of-god', reason: { zh: '接着读 · 神的信实：他应许的，一句也没有落空', en: "Next · The faithfulness of God: not one of his promises has failed" } },
  ],
  'new/122-ephesians-part-1': [
    { id: 'new/123-ephesians-part-2', reason: { zh: '接着读 · 以弗所书（二）：行事为人与蒙召的恩相称（4–6 章）', en: "Next · Ephesians (2): Walk worthily of your calling (chapters 4–6)" } },
    { id: 'deeper/52-guide-ephesians', reason: { zh: '读深一点 · 逐卷导读：以弗所书', en: "Going deeper · Book guide: Ephesians" } },
    { id: 'deeper/219-ephesians-2', reason: { zh: '读深一点 · 读以弗所书 2 章：本乎恩，也因着信；拆毁了中间隔断的墙', en: "Going deeper · Reading Ephesians 2: saved by grace through faith; the dividing wall broken down" } },
  ],
  'new/123-ephesians-part-2': [
    { id: 'deeper/331-ephesians-4', reason: { zh: '读深一点 · 读以弗所书 4 章：竭力保守合一，脱去旧人，穿上新人', en: "Going deeper · Reading Ephesians 4: keep the unity, put off the old self, put on the new" } },
    { id: 'deeper/238-ephesians-6', reason: { zh: '读深一点 · 读以弗所书 6 章：穿戴神所赐的全副军装', en: "Going deeper · Reading Ephesians 6: put on the whole armor of God" } },
    { id: 'new/128-colossians-part-1', reason: { zh: '接着读 · 歌罗西书（一）：基督在万有之先，在他里面生根建造（1–2 章）', en: "Next · Colossians (1): Christ before all things; rooted and built up in him (chapters 1–2)" } },
  ],
  'curious/152-the-shunammite-woman': [
    { id: 'curious/117-elisha-at-dothan', reason: { zh: '接着读 · 以利沙在多坍：求你开他的眼目', en: "Next · Elisha at Dothan: open his eyes" } },
    { id: 'new/49-hospitality', reason: { zh: '动手做 · 接待：打开家门和饭桌', en: "Try it · Hospitality: opening your door and your table" } },
    { id: 'seeking/68-when-a-child-dies', reason: { zh: '相关问题 · 婴孩或年幼的孩子死了，会去哪里？', en: "Related question · When a baby or young child dies, where do they go?" } },
  ],
  'deeper/348-psalm-40': [
    { id: 'deeper/208-psalm-103', reason: { zh: '接着读 · 读诗篇 103 篇：我的心哪，你要称颂耶和华', en: "Next · Reading Psalm 103: praise Yahweh, my soul" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '动手做 · 等候神：还没有答案的时候', en: "Try it · Waiting on God: when the answer has not come" } },
    { id: 'new/117-telling-your-story', reason: { zh: '相关一课 · 怎样讲自己信主的经历：简单、真实、指向耶稣', en: "Related lesson · How to tell the story of how you came to faith: simple, true, and pointing to Jesus" } },
  ],
  'deeper/349-gladys-aylward': [
    { id: 'deeper/39-the-twentieth-century-church', reason: { zh: '接着读 · 20 世纪的教会：五旬节运动、合一运动和南方的增长', en: "Next · The church in the twentieth century: Pentecostalism, ecumenism, and growth in the South" } },
    { id: 'deeper/183-hudson-taylor', reason: { zh: '相关一课 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Related lesson · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
  ],
  'deeper/350-matthew-5-beatitudes': [
    { id: 'deeper/274-matthew-6', reason: { zh: '接着读 · 读马太福音 6 章：在暗中察看的父', en: "Next · Reading Matthew 6: the Father who sees in secret" } },
    { id: 'curious/34-sermon-on-the-mount', reason: { zh: '相关一课 · 登山宝训：一段一段读马太福音 5–7 章', en: "Related lesson · The Sermon on the Mount: reading Matthew 5–7 section by section" } },
  ],
  'new/124-when-mocked-for-faith': [
    { id: 'new/55-loneliness', reason: { zh: '接着读 · 孤单的时候', en: "Next · When you feel lonely" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '相关一课 · 怎样和别人谈自己的信仰', en: "Related lesson · How to talk with others about your faith" } },
  ],
  'deeper/351-illness-and-healing': [
    { id: 'deeper/289-mourning-in-the-bible', reason: { zh: '接着读 · 圣经里的哀哭：撕裂衣服、麻衣和灰尘', en: "Next · Mourning in the Bible: torn clothes, sackcloth, and ashes" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '动手做 · 生病的时候：祷告，也看医生', en: "Try it · When you are ill: pray, and see a doctor" } },
    { id: 'deeper/243-clean-and-unclean', reason: { zh: '相关一课 · 洁净和不洁净：耶稣摸了谁', en: "Related lesson · Clean and unclean: whom Jesus touched" } },
  ],
  'new/125-praise': [
    { id: 'new/110-thanks-at-meals', reason: { zh: '接着读 · 吃饭以前的感谢：一天三次想起神的供应', en: "Next · Giving thanks before meals: remembering God's provision three times a day" } },
    { id: 'deeper/335-psalm-145', reason: { zh: '读深一点 · 读诗篇 145 篇：我的神我的王啊，我要尊崇你', en: "Going deeper · Reading Psalm 145: I will exalt you, my God, the King" } },
    { id: 'seeking/37-why-does-god-want-worship', reason: { zh: '相关问题 · 神为什么要人敬拜他？', en: "Related question · Why does God want to be worshipped?" } },
  ],
  'deeper/352-genesis-12': [
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '相关一课 · 亚伯拉罕：一个家族和一个应许', en: "Related lesson · Abraham: one family and one promise" } },
    { id: 'deeper/402-genesis-15', reason: { zh: '接着读 · 读创世记 15 章：亚伯兰信耶和华，耶和华就以此为他的义', en: "Next · Reading Genesis 15: Abram believed Yahweh, who credited it to him for righteousness" } },
  ],
  'deeper/353-isaiah-9': [
    { id: 'deeper/119-the-light-thread', reason: { zh: '相关一课 · 光的主线：从“要有光”到“不再有黑夜”', en: "Related lesson · The light thread: from “Let there be light” to “There will be no night”" } },
    { id: 'seeking/51-isaiah-53', reason: { zh: '相关问题 · 以赛亚书 53 章说的是谁？', en: "Related question · Who is Isaiah 53 about?" } },
    { id: 'deeper/445-isaiah-11', reason: { zh: '接着读 · 读以赛亚书 11 章：从耶西的本必发一条，豺狼必与绵羊羔同居', en: "Next · Reading Isaiah 11: a shoot from the stock of Jesse, the wolf living with the lamb" } },
  ],
  'deeper/354-the-wilderness-thread': [
    { id: 'curious/74-wilderness-years', reason: { zh: '相关一课 · 旷野四十年：十二个探子和铜蛇', en: "Related lesson · Forty years in the wilderness: twelve spies and a bronze serpent" } },
    { id: 'curious/49-temptation-in-the-wilderness', reason: { zh: '相关一课 · 旷野四十天：耶稣受试探', en: "Related lesson · Forty days in the wilderness: the temptation of Jesus" } },
    { id: 'deeper/357-the-seal-thread', reason: { zh: '接着读 · 印的主线：从法老的戒指到“受了所应许的圣灵为印记”', en: "Next · The seal thread: from Pharaoh's ring to “sealed with the promised Holy Spirit”" } },
  ],
  'curious/153-judas-iscariot': [
    { id: 'curious/141-gethsemane', reason: { zh: '接着读 · 客西马尼园：“愿你的意旨成全”', en: "Next · Gethsemane: “your desire be done”" } },
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'seeking/57-too-bad-to-be-forgiven', reason: { zh: '相关问题 · 我做过很坏的事，神还会接纳我吗？', en: "Related question · I have done terrible things. Will God still accept me?" } },
  ],
  'deeper/355-1-kings-8': [
    { id: 'curious/42-solomon', reason: { zh: '背景 · 所罗门：智慧的王和他偏离的心', en: "Background · Solomon: the wise king and his wandering heart" } },
    { id: 'deeper/535-1-kings-18', reason: { zh: '接着读 · 读列王纪上 18 章：迦密山上的火', en: "Next · Reading 1 Kings 18: fire on Mount Carmel" } },
  ],
  'deeper/356-the-faithfulness-of-god': [
    { id: 'new/96-when-guilt-lingers', reason: { zh: '动手做 · 已经认罪了，心里还是不安的时候', en: "Try it · When guilt lingers after confession" } },
    { id: 'new/47-hope', reason: { zh: '相关一课 · 盼望：灵魂的锚', en: "Related lesson · Hope: an anchor for the soul" } },
    { id: 'deeper/368-the-justice-of-god', reason: { zh: '接着读 · 神的公义：审判全地的主岂不行公义吗？', en: "Next · The justice of God: shall not the Judge of all the earth do right?" } },
  ],
  'deeper/357-the-seal-thread': [
    { id: 'new/08-i-believe-in-the-holy-spirit', reason: { zh: '相关一课 · 我信圣灵', en: "Related lesson · I believe in the Holy Spirit" } },
    { id: 'curious/76-the-throne-and-the-lamb', reason: { zh: '相关一课 · 宝座和羔羊：启示录 4–5 章', en: "Related lesson · The throne and the Lamb: Revelation 4–5" } },
    { id: 'deeper/371-the-incense-thread', reason: { zh: '接着读 · 香的主线：从会幕的香坛到“众圣徒的祈祷”', en: "Next · The incense thread: from the altar of incense to “the prayers of the saints”" } },
  ],
  'new/126-brothers-and-sisters': [
    { id: 'curious/29-joseph', reason: { zh: '背景 · 约瑟：被卖的弟弟和神的安排', en: "Background · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'new/109-envy', reason: { zh: '相关一课 · 嫉妒的时候：看见别人比我好', en: "Related lesson · When envy rises: seeing others doing better than me" } },
    { id: 'new/148-only-believer-at-home', reason: { zh: '接着读 · 家里只有我信主的时候：爱、尊重和耐心等候', en: "Next · When you are the only believer at home: love, respect, and patient waiting" } },
  ],
  'curious/154-david-spares-saul': [
    { id: 'curious/87-abigail', reason: { zh: '接着读 · 亚比该：拦阻大卫报仇的聪明妇人', en: "Next · Abigail: the wise woman who stopped David's revenge" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '动手做 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Try it · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
  ],
  'deeper/358-2-corinthians-5': [
    { id: 'deeper/63-creation-and-new-creation', reason: { zh: '相关一课 · 创造和新创造：从伊甸园到新耶路撒冷', en: "Related lesson · Creation and new creation: from Eden to the New Jerusalem" } },
    { id: 'deeper/18-understanding-the-atonement', reason: { zh: '读深一点 · 十字架成就了什么？教会历史上的几种理解', en: "Going deeper · What did the cross accomplish? Views from church history" } },
    { id: 'deeper/429-2-corinthians-8-9', reason: { zh: '接着读 · 读哥林多后书 8–9 章：捐得乐意的人是神所喜爱的', en: "Next · Reading 2 Corinthians 8–9: God loves a cheerful giver" } },
  ],
  'deeper/359-romans-10': [
    { id: 'deeper/240-romans-12', reason: { zh: '接着读 · 读罗马书 12 章：献上活祭，以善胜恶', en: "Next · Reading Romans 12: a living sacrifice, and overcoming evil with good" } },
    { id: 'seeking/21-how-do-i-become-a-christian', reason: { zh: '相关问题 · 怎样才算信了？', en: "Related question · How does someone become a Christian?" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
  ],
  'deeper/360-philippians-1': [
    { id: 'deeper/218-philippians-2', reason: { zh: '接着读 · 读腓立比书 2 章：以基督耶稣的心为心', en: "Next · Reading Philippians 2: have this mind, which was also in Christ Jesus" } },
    { id: 'new/115-philippians-part-1', reason: { zh: '相关一课 · 腓立比书（一）：活着就是基督，以基督的心为心（1–2 章）', en: "Related lesson · Philippians (1): To live is Christ; have the mind of Christ (chapters 1–2)" } },
  ],
  'deeper/361-john-20': [
    { id: 'curious/59-after-the-resurrection', reason: { zh: '相关一课 · 复活以后的相遇：以马忤斯、多马和加利利海边', en: "Related lesson · Meetings after the resurrection: Emmaus, Thomas, and the Sea of Galilee" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '相关问题 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Related question · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'deeper/507-john-21', reason: { zh: '接着读 · 读约翰福音 21 章：你爱我吗？你跟从我吧', en: "Next · Reading John 21: do you love me? Follow me" } },
  ],
  'deeper/362-1-john-3': [
    { id: 'deeper/221-1-john-4', reason: { zh: '接着读 · 读约翰一书 4 章：神就是爱', en: "Next · Reading 1 John 4: God is love" } },
    { id: 'deeper/137-adoption', reason: { zh: '相关一课 · 得儿子的名分：成为神的儿女', en: "Related lesson · Adoption: becoming children of God" } },
    { id: 'new/06-when-i-fail', reason: { zh: '动手做 · 信主以后又犯错了，怎么办？', en: "Try it · What if I fail after coming to faith?" } },
  ],
  'deeper/363-hebrews-1-2': [
    { id: 'deeper/300-hebrews-4', reason: { zh: '接着读 · 读希伯来书 4 章：进入安息，坦然来到施恩的宝座前', en: "Next · Reading Hebrews 4: entering God's rest, and coming boldly to the throne of grace" } },
    { id: 'deeper/28-guide-hebrews', reason: { zh: '读深一点 · 逐卷导读：希伯来书', en: "Going deeper · Book guide: Hebrews" } },
  ],
  'deeper/364-john-3': [
    { id: 'seeking/46-what-does-born-again-mean', reason: { zh: '相关问题 · “重生”是什么意思？', en: "Related question · What does “born again” mean?" } },
    { id: 'deeper/393-john-4', reason: { zh: '接着读 · 读约翰福音 4 章：井旁的撒马利亚妇人和活水', en: "Next · Reading John 4: the Samaritan woman at the well and living water" } },
  ],
  'deeper/365-revelation-1': [
    { id: 'deeper/102-guide-revelation', reason: { zh: '读深一点 · 逐卷导读：启示录', en: "Going deeper · Book guide: Revelation" } },
    { id: 'curious/62-seven-churches', reason: { zh: '相关一课 · 启示录里的七封信：写给七个教会', en: "Related lesson · The seven letters of Revelation: to seven churches" } },
    { id: 'deeper/502-revelation-7', reason: { zh: '接着读 · 读启示录 7 章：从各国各族来的许多人', en: "Next · Reading Revelation 7: a great multitude from every nation" } },
  ],
  'deeper/366-galatians-2': [
    { id: 'deeper/108-union-with-christ', reason: { zh: '读深一点 · 在基督里：与基督联合', en: "Going deeper · In Christ: union with Christ" } },
    { id: 'curious/73-jerusalem-council', reason: { zh: '背景 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Background · The Jerusalem council: must Gentiles keep the law first?" } },
    { id: 'deeper/495-galatians-3', reason: { zh: '接着读 · 读加拉太书 3 章：因信称义，在基督里都成为一', en: "Next · Reading Galatians 3: justified by faith, all one in Christ" } },
  ],
  'curious/155-leah-and-rachel': [
    { id: 'curious/29-joseph', reason: { zh: '接着读 · 约瑟：被卖的弟弟和神的安排', en: "Next · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'seeking/47-polygamy-in-the-old-testament', reason: { zh: '相关问题 · 旧约里的一夫多妻：圣经赞成吗？', en: "Related question · Polygamy in the Old Testament: does the Bible approve?" } },
    { id: 'curious/129-hannah', reason: { zh: '相关一课 · 哈拿：在耶和华面前倾心吐意', en: "Related lesson · Hannah: pouring out her soul before Yahweh" } },
  ],
  'new/127-when-things-go-well': [
    { id: 'new/109-envy', reason: { zh: '接着读 · 嫉妒的时候：看见别人比我好', en: "Next · When envy rises: seeing others doing better than me" } },
    { id: 'curious/101-uzziah', reason: { zh: '相关一课 · 乌西雅：强盛以后心高气傲的王', en: "Related lesson · Uzziah: the king whose heart was lifted up when he grew strong" } },
    { id: 'deeper/61-the-prosperity-gospel', reason: { zh: '读深一点 · 成功神学：信心会带来健康和财富吗？', en: "Going deeper · The prosperity gospel: does faith bring health and wealth?" } },
  ],
  'seeking/73-is-translation-reliable': [
    { id: 'seeking/06-what-it-means-to-believe', reason: { zh: '接着读 · “信”是什么意思？', en: "Next · What does it mean to \"believe\"?" } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '动手做 · 原文和工具书：不懂希伯来文、希腊文也能用的方法', en: "Try it · Original languages and study tools: methods you can use without Hebrew or Greek" } },
    { id: 'deeper/80-the-english-bible', reason: { zh: '读深一点 · 英文圣经的故事：从威克里夫到钦定本', en: "Going deeper · The story of the English Bible: from Wycliffe to the King James Version" } },
  ],
  'deeper/367-thomas-a-kempis': [
    { id: 'deeper/15-the-reformation', reason: { zh: '接着读 · 宗教改革：回到圣经，回到恩典', en: "Next · The Reformation: back to Scripture, back to grace" } },
    { id: 'deeper/246-benedict', reason: { zh: '相关一课 · 本笃和他的会规：祷告、工作、读书和接待', en: "Related lesson · Benedict and his Rule: prayer, work, reading, and hospitality" } },
    { id: 'new/54-silence-and-solitude', reason: { zh: '动手做 · 安静和独处：在神面前静下来', en: "Try it · Silence and solitude: becoming still before God" } },
  ],
  'deeper/368-the-justice-of-god': [
    { id: 'deeper/152-the-wrath-of-god', reason: { zh: '接着读 · 神的忿怒：慈爱的神为什么会发怒？', en: "Next · The wrath of God: why would a loving God be angry?" } },
    { id: 'seeking/48-why-do-the-wicked-prosper', reason: { zh: '相关问题 · 为什么恶人亨通，好人受苦？', en: "Related question · Why do the wicked prosper while good people suffer?" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '动手做 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Try it · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
  ],
  'deeper/369-luke-15': [
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son: a father and two sons" } },
    { id: 'deeper/245-tax-collectors', reason: { zh: '背景 · 税吏：被看作罪人的同胞', en: "Background · Tax collectors: neighbours counted as sinners" } },
    { id: 'deeper/418-luke-19', reason: { zh: '接着读 · 读路加福音 19 章：撒该、十锭银子和为城哀哭', en: "Next · Reading Luke 19: Zacchaeus, the ten minas, and weeping over the city" } },
  ],
  'curious/156-jephthah': [
    { id: 'curious/38-ruth', reason: { zh: '接着读 · 路得：外族寡妇和大卫的家谱', en: "Next · Ruth: a foreign widow in David's family tree" } },
    { id: 'deeper/158-keeping-your-word', reason: { zh: '相关一课 · 说话算话：誓言、承诺和守信', en: "Related lesson · Keeping your word: oaths, promises, and faithfulness" } },
    { id: 'seeking/72-flawed-heroes', reason: { zh: '相关问题 · 圣经里的“英雄”为什么都有那么多毛病？', en: "Related question · Why do the Bible's “heroes” have so many flaws?" } },
  ],
  'new/128-colossians-part-1': [
    { id: 'new/129-colossians-part-2', reason: { zh: '接着读 · 歌罗西书（二）：思念上面的事，无论做什么都为主做（3–4 章）', en: "Next · Colossians (2): Set your mind on things above; whatever you do, do it for the Lord (chapters 3–4)" } },
    { id: 'deeper/233-colossians-1', reason: { zh: '读深一点 · 读歌罗西书 1 章：爱子是那不能看见之神的像', en: "Going deeper · Reading Colossians 1: the image of the invisible God" } },
  ],
  'new/129-colossians-part-2': [
    { id: 'deeper/304-colossians-3', reason: { zh: '读深一点 · 读歌罗西书 3 章：思念上面的事，脱去旧人，穿上新人', en: "Going deeper · Reading Colossians 3: set your mind on things above; put off the old, put on the new" } },
    { id: 'new/132-romans-part-1', reason: { zh: '接着读 · 罗马书（一）：我不以福音为耻，因信称义（1–5 章）', en: "Next · Romans (1): Not ashamed of the gospel; justified by faith (chapters 1–5)" } },
  ],
  'deeper/370-languages-in-the-bible': [
    { id: 'deeper/55-dead-sea-scrolls', reason: { zh: '接着读 · 死海古卷和昆兰：耶稣时代以前的一个犹太群体', en: "Next · The Dead Sea Scrolls and Qumran: a Jewish community before Jesus" } },
    { id: 'seeking/73-is-translation-reliable', reason: { zh: '相关问题 · 圣经翻译了那么多次，意思会不会走样？', en: "Related question · The Bible has been translated so many times. Hasn't the meaning drifted?" } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '动手做 · 原文和工具书：不懂希伯来文、希腊文也能用的方法', en: "Try it · Original languages and study tools: methods you can use without Hebrew or Greek" } },
  ],
  'deeper/371-the-incense-thread': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 圣殿主线：神要与人同住', en: "Related lesson · The temple thread: God wants to live among his people" } },
    { id: 'new/40-praying-the-psalms', reason: { zh: '动手做 · 用诗篇祷告', en: "Try it · Praying the Psalms" } },
    { id: 'curious/76-the-throne-and-the-lamb', reason: { zh: '相关一课 · 宝座和羔羊：启示录 4–5 章', en: "Related lesson · The throne and the Lamb: Revelation 4–5" } },
    { id: 'deeper/385-the-ark-thread', reason: { zh: '接着读 · 约柜的主线：从施恩座到“在他殿中现出他的约柜”', en: "Next · The ark thread: from the mercy seat to “the ark of the Lord's covenant was seen in his temple”" } },
  ],
  'curious/157-philemon-and-onesimus': [
    { id: 'curious/62-seven-churches', reason: { zh: '接着读 · 启示录里的七封信：写给七个教会', en: "Next · The seven letters of Revelation: to seven churches" } },
    { id: 'seeking/36-the-bible-and-slavery', reason: { zh: '相关问题 · 圣经支持奴隶制吗？', en: "Related question · Does the Bible support slavery?" } },
    { id: 'deeper/85-guide-colossians-philemon', reason: { zh: '读深一点 · 逐卷导读：歌罗西书和腓利门书', en: "Going deeper · Book guide: Colossians and Philemon" } },
  ],
  'new/130-inviting-friends': [
    { id: 'new/29-small-groups', reason: { zh: '接着读 · 小组和团契：在几个人中间成长', en: "Next · Small groups and fellowship: growing among a few" } },
    { id: 'deeper/151-walking-with-doubters', reason: { zh: '读深一点 · 陪伴有疑问的人', en: "Going deeper · Walking with people who have doubts" } },
    { id: 'new/52-praying-for-others', reason: { zh: '动手做 · 为别人祷告', en: "Try it · Praying for others" } },
  ],
  'deeper/372-psalm-2': [
    { id: 'deeper/149-songs-of-ascents', reason: { zh: '接着读 · 上行之诗：诗篇 120–134 篇', en: "Next · The Songs of Ascents: Psalms 120–134" } },
    { id: 'deeper/130-the-anointed-thread', reason: { zh: '读深一点 · 受膏者的主线：祭司、君王、先知和“基督”', en: "Going deeper · The anointed thread: priest, king, prophet, and “Christ”" } },
    { id: 'deeper/363-hebrews-1-2', reason: { zh: '相关一课 · 读希伯来书 1–2 章：神借着他儿子晓谕我们', en: "Related lesson · Reading Hebrews 1–2: God has spoken to us by his Son" } },
  ],
  'deeper/373-when-you-dont-know': [
    { id: 'deeper/169-sharing-the-load', reason: { zh: '接着读 · 分担服事：叶忒罗给摩西的建议', en: "Next · Sharing the load: Jethro's advice to Moses" } },
    { id: 'curious/88-apollos', reason: { zh: '相关一课 · 亚波罗：有口才、也肯受教的传道人', en: "Related lesson · Apollos: an eloquent preacher who was willing to learn" } },
    { id: 'deeper/20-original-languages-and-tools', reason: { zh: '动手做 · 原文和工具书：不懂希伯来文、希腊文也能用的方法', en: "Try it · Original languages and study tools: methods you can use without Hebrew or Greek" } },
  ],
  'curious/158-jesus-on-trial': [
    { id: 'curious/138-sayings-from-the-cross', reason: { zh: '接着读 · 十字架上的七句话：从“父啊，赦免他们”到“成了”', en: "Next · Seven sayings from the cross: from “Father, forgive them” to “It is finished”" } },
    { id: 'deeper/334-the-council', reason: { zh: '背景 · 公会：审问耶稣和使徒的议会', en: "Background · The council: the assembly that questioned Jesus and the apostles" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '动手做 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Try it · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
  ],
  'seeking/74-is-god-punishing-me': [
    { id: 'seeking/69-what-will-heaven-be-like', reason: { zh: '接着读 · 天堂是什么样子？永远在那里会不会很无聊？', en: "Next · What will heaven be like? Won't forever be boring?" } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难？', en: "Related question · If God is good, why is there suffering?" } },
    { id: 'curious/60-the-man-born-blind', reason: { zh: '相关一课 · 生来瞎眼的人：从看不见到看见', en: "Related lesson · The man born blind: from blindness to sight" } },
  ],
  'deeper/374-matthew-7': [
    { id: 'deeper/298-matthew-11', reason: { zh: '接着读 · 读马太福音 11 章：那将要来的是你吗？凡劳苦担重担的人可以到我这里来', en: "Next · Reading Matthew 11: are you the one who comes? Come to me, all who labour" } },
    { id: 'new/119-judging-others', reason: { zh: '动手做 · 论断人的时候：先去掉自己眼中的梁木', en: "Try it · When we judge others: first remove the beam from your own eye" } },
    { id: 'curious/85-parables-of-prayer', reason: { zh: '相关一课 · 耶稣讲祷告的三个比喻：半夜借饼、寡妇和官、法利赛人和税吏', en: "Related lesson · Three parables Jesus told about prayer: the friend at midnight, the widow and the judge, the Pharisee and the tax collector" } },
  ],
  'deeper/375-going-to-court': [
    { id: 'new/38-conflict-in-church', reason: { zh: '动手做 · 教会里有矛盾的时候', en: "Try it · When there is conflict in the church" } },
    { id: 'deeper/294-keeping-the-vulnerable-safe', reason: { zh: '相关一课 · 保护孩子和弱势的人：让教会成为安全的地方', en: "Related lesson · Keeping children and vulnerable people safe: making church a safe place" } },
    { id: 'deeper/368-the-justice-of-god', reason: { zh: '读深一点 · 神的公义：审判全地的主岂不行公义吗？', en: "Going deeper · The justice of God: shall not the Judge of all the earth do right?" } },
  ],
  'deeper/376-2-samuel-7': [
    { id: 'deeper/322-the-king-thread', reason: { zh: '读深一点 · 君王的主线：从“耶和华必作王”到“万王之王”', en: "Going deeper · The king thread: from “Yahweh will reign” to “King of kings”" } },
    { id: 'curious/21-david-and-the-psalms', reason: { zh: '相关一课 · 大卫和诗篇：一个牧童、一位君王和他的诗', en: "Related lesson · David and the Psalms: a shepherd, a king, and his songs" } },
    { id: 'deeper/542-2-samuel-11-12', reason: { zh: '接着读 · 读撒母耳记下 11–12 章：你就是那人', en: "Next · Reading 2 Samuel 11–12: you are the man" } },
  ],
  'new/131-when-you-are-worn-out': [
    { id: 'new/51-anger', reason: { zh: '接着读 · 生气的时候', en: "Next · When you are angry" } },
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'deeper/249-when-leaders-are-tired', reason: { zh: '相关一课 · 带领的人也会累：休息、界限和求助', en: "Related lesson · Leaders get tired too: rest, limits, and asking for help" } },
  ],
  'deeper/377-william-soothill': [
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '相关一课 · 圣经怎样来到中文世界', en: "Related lesson · How the Bible came into Chinese" } },
    { id: 'deeper/370-languages-in-the-bible', reason: { zh: '背景 · 圣经时代的语言：希伯来文、亚兰文、希腊文和拉丁文', en: "Background · Languages in Bible times: Hebrew, Aramaic, Greek, and Latin" } },
    { id: 'deeper/435-samuel-pollard', reason: { zh: '接着读 · 柏格理：为苗族同胞创制文字的宣教士', en: "Next · Samuel Pollard: the missionary who devised a script for the A-Hmao" } },
  ],
  'deeper/378-acts-2': [
    { id: 'curious/14-the-church-begins', reason: { zh: '相关一课 · 从耶路撒冷到地极：教会是怎样开始的', en: "Related lesson · From Jerusalem to the ends of the earth: how the church began" } },
    { id: 'deeper/83-the-holy-spirit-through-scripture', reason: { zh: '读深一点 · 圣灵：从创造到五旬节', en: "Going deeper · The Holy Spirit: from creation to Pentecost" } },
    { id: 'deeper/449-acts-4', reason: { zh: '接着读 · 读使徒行传 4 章：除他以外，别无拯救；我们所看见所听见的，不能不说', en: "Next · Reading Acts 4: salvation in no one else; we can't help telling what we saw and heard" } },
  ],
  'deeper/379-james-2': [
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'deeper/310-prejudice-and-partiality', reason: { zh: '相关一课 · 偏见和偏待人：在基督里合而为一', en: "Related lesson · Prejudice and partiality: made one in Christ" } },
    { id: 'deeper/407-james-3', reason: { zh: '接着读 · 读雅各书 3 章：舌头是火，从上头来的智慧', en: "Next · Reading James 3: the tongue is a fire; the wisdom from above" } },
  ],
  'deeper/380-1-peter-5': [
    { id: 'new/30-worry-and-anxiety', reason: { zh: '动手做 · 忧虑的时候', en: "Try it · When you are anxious" } },
    { id: 'deeper/318-raising-new-leaders', reason: { zh: '相关一课 · 培养接班的人：摩西和约书亚，以利亚和以利沙，保罗和提摩太', en: "Related lesson · Raising up new leaders: Moses and Joshua, Elijah and Elisha, Paul and Timothy" } },
    { id: 'deeper/458-2-peter-1', reason: { zh: '接着读 · 读彼得后书 1 章：有了信心，又要加上德行', en: "Next · Reading 2 Peter 1: add to your faith moral excellence" } },
  ],
  'deeper/381-the-mercy-of-god': [
    { id: 'curious/143-the-golden-calf', reason: { zh: '相关一课 · 金牛犊和摩西的代求：有怜悯有恩典的神', en: "Related lesson · The golden calf and Moses' prayer: a merciful and gracious God" } },
    { id: 'curious/28-jonah', reason: { zh: '相关一课 · 约拿：一个不愿意去的先知', en: "Related lesson · Jonah: the prophet who did not want to go" } },
    { id: 'deeper/392-the-wisdom-of-god', reason: { zh: '接着读 · 神的智慧：“深哉，神丰富的智慧和知识！”', en: "Next · The wisdom of God: “Oh the depth of the riches both of the wisdom and the knowledge of God!”" } },
  ],
  'deeper/382-priests-and-levites': [
    { id: 'deeper/243-clean-and-unclean', reason: { zh: '接着读 · 洁净和不洁净：耶稣摸了谁', en: "Next · Clean and unclean: whom Jesus touched" } },
    { id: 'deeper/186-melchizedek', reason: { zh: '读深一点 · 麦基洗德：从创世记到希伯来书的王和祭司', en: "Going deeper · Melchizedek: the king and priest from Genesis to Hebrews" } },
    { id: 'curious/65-the-good-samaritan', reason: { zh: '相关一课 · 好撒马利亚人的比喻：谁是我的邻舍？', en: "Related lesson · The parable of the Good Samaritan: who is my neighbour?" } },
  ],
  'new/132-romans-part-1': [
    { id: 'new/133-romans-part-2', reason: { zh: '接着读 · 罗马书（二）：在基督里的新生命，没有定罪，也没有隔绝（6–8 章）', en: "Next · Romans (2): New life in Christ; no condemnation, no separation (chapters 6–8)" } },
    { id: 'deeper/336-romans-3', reason: { zh: '读深一点 · 读罗马书 3 章：世人都犯了罪，如今却白白地称义', en: "Going deeper · Reading Romans 3: all have sinned, and are justified freely" } },
  ],
  'new/133-romans-part-2': [
    { id: 'new/134-romans-part-3', reason: { zh: '接着读 · 罗马书（三）：以色列和外邦人，献上活祭（9–16 章）', en: "Next · Romans (3): Israel and the Gentiles; a living sacrifice (chapters 9–16)" } },
    { id: 'deeper/215-romans-8', reason: { zh: '读深一点 · 读罗马书 8 章：没有定罪，也没有隔绝', en: "Going deeper · Reading Romans 8: no condemnation, and no separation" } },
  ],
  'new/134-romans-part-3': [
    { id: 'deeper/240-romans-12', reason: { zh: '读深一点 · 读罗马书 12 章：献上活祭，以善胜恶', en: "Going deeper · Reading Romans 12: a living sacrifice, and overcoming evil with good" } },
    { id: 'new/143-1-corinthians-part-1', reason: { zh: '接着读 · 哥林多前书（一）：十字架的道理，你们是神的殿（1–7 章）', en: "Next · 1 Corinthians (1): the message of the cross; you are God's temple (chapters 1–7)" } },
  ],
  'new/135-galatians-part-1': [
    { id: 'new/136-galatians-part-2', reason: { zh: '接着读 · 加拉太书（二）：儿子的名分，在自由中顺着圣灵而行（4–6 章）', en: "Next · Galatians (2): Adopted as children; walking by the Spirit in freedom (chapters 4–6)" } },
    { id: 'deeper/366-galatians-2', reason: { zh: '读深一点 · 读加拉太书 2 章：当面抵挡彼得，与基督同钉十字架', en: "Going deeper · Reading Galatians 2: opposing Peter to his face, crucified with Christ" } },
  ],
  'new/136-galatians-part-2': [
    { id: 'deeper/268-galatians-5', reason: { zh: '读深一点 · 读加拉太书 5 章：在自由中顺着圣灵而行', en: "Going deeper · Reading Galatians 5: walking by the Spirit in freedom" } },
    { id: 'new/137-1-thessalonians', reason: { zh: '接着读 · 帖撒罗尼迦前书：信心的工夫，爱心的劳苦，盼望的忍耐（1–5 章）', en: "Next · 1 Thessalonians: work of faith, labor of love, perseverance of hope (chapters 1–5)" } },
  ],
  'new/137-1-thessalonians': [
    { id: 'deeper/270-1-thessalonians-4', reason: { zh: '读深一点 · 读帖撒罗尼迦前书 4 章：不要像没有指望的人一样忧伤', en: "Going deeper · Reading 1 Thessalonians 4: do not grieve like those who have no hope" } },
    { id: 'curious/127-thessalonica-and-berea', reason: { zh: '背景 · 帖撒罗尼迦和庇哩亚：天天考查圣经', en: "Background · Thessalonica and Berea: examining the Scriptures daily" } },
    { id: 'new/138-2-timothy', reason: { zh: '接着读 · 提摩太后书：在恩典上刚强，美好的仗已经打过（1–4 章）', en: "Next · 2 Timothy: be strong in grace; the good fight fought (chapters 1–4)" } },
  ],
  'new/138-2-timothy': [
    { id: 'deeper/343-2-timothy-3', reason: { zh: '读深一点 · 读提摩太后书 3 章：圣经都是神所默示的', en: "Going deeper · Reading 2 Timothy 3: all Scripture is God-breathed" } },
    { id: 'curious/66-timothy', reason: { zh: '背景 · 提摩太：年轻的同工', en: "Background · Timothy: a young co-worker" } },
    { id: 'new/139-hebrews-part-1', reason: { zh: '接着读 · 希伯来书（一）：神借着他儿子说话，坦然来到施恩的宝座前（1–6 章）', en: "Next · Hebrews (1): God has spoken by his Son; come boldly to the throne of grace (chapters 1–6)" } },
  ],
  'new/139-hebrews-part-1': [
    { id: 'new/140-hebrews-part-2', reason: { zh: '接着读 · 希伯来书（二）：更美的大祭司，一次永远的献祭（7–10 章）', en: "Next · Hebrews (2): A better high priest; a once-for-all sacrifice (chapters 7–10)" } },
    { id: 'deeper/300-hebrews-4', reason: { zh: '读深一点 · 读希伯来书 4 章：进入安息，坦然来到施恩的宝座前', en: "Going deeper · Reading Hebrews 4: entering God's rest, and coming boldly to the throne of grace" } },
  ],
  'new/140-hebrews-part-2': [
    { id: 'new/141-hebrews-part-3', reason: { zh: '接着读 · 希伯来书（三）：信心的云彩，奔那摆在前头的路程（11–13 章）', en: "Next · Hebrews (3): A cloud of witnesses; running the race set before us (chapters 11–13)" } },
    { id: 'deeper/186-melchizedek', reason: { zh: '读深一点 · 麦基洗德：从创世记到希伯来书的王和祭司', en: "Going deeper · Melchizedek: the king and priest from Genesis to Hebrews" } },
  ],
  'new/141-hebrews-part-3': [
    { id: 'new/111-john-part-1', reason: { zh: '接着读 · 约翰福音（一）：道成了肉身，你们来看（1–4 章）', en: "Next · John (1): The Word became flesh; come and see (chapters 1–4)" } },
    { id: 'deeper/220-hebrews-11', reason: { zh: '读深一点 · 读希伯来书 11 章：信就是所望之事的实底', en: "Going deeper · Reading Hebrews 11: faith is assurance of things hoped for" } },
  ],
  'deeper/383-proverbs-3': [
    { id: 'new/93-reading-proverbs', reason: { zh: '动手做 · 每天一章箴言：日常生活的智慧', en: "Try it · A chapter of Proverbs a day: wisdom for everyday life" } },
    { id: 'deeper/111-the-wisdom-thread', reason: { zh: '读深一点 · 智慧主线：从“敬畏耶和华”到“基督是神的智慧”', en: "Going deeper · The wisdom thread: from “the fear of Yahweh” to “Christ, the wisdom of God”" } },
    { id: 'deeper/505-proverbs-4', reason: { zh: '接着读 · 读箴言 4 章：你要保守你心，胜过保守一切', en: "Next · Reading Proverbs 4: keep your heart with all diligence" } },
  ],
  'deeper/384-forms-of-worship': [
    { id: 'deeper/62-the-three-great-traditions', reason: { zh: '背景 · 天主教、东正教和新教：三大传统概览', en: "Background · Catholic, Orthodox, and Protestant: an overview of the three great traditions" } },
    { id: 'new/28-why-gather-every-week', reason: { zh: '动手做 · 为什么每周聚会：主日崇拜里有什么', en: "Try it · Why gather every week: what happens in Sunday worship" } },
    { id: 'deeper/195-music-in-the-bible', reason: { zh: '相关一课 · 圣经里的音乐：琴、鼓、号和歌唱', en: "Related lesson · Music in the Bible: harps, tambourines, trumpets, and song" } },
  ],
  'seeking/75-who-wrote-pauls-letters': [
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '接着读 · 耶稣自己说他是谁？', en: "Next · Who did Jesus say he was?" } },
    { id: 'deeper/182-how-paul-wrote-letters', reason: { zh: '背景 · 保罗怎样写信：代笔、亲笔、送信和读信', en: "Background · How Paul wrote letters: scribes, signatures, couriers, and public reading" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典：各传统怎样看', en: "Going deeper · Inspiration, authority, and canon: how the traditions see Scripture" } },
  ],
  'curious/159-joshua': [
    { id: 'curious/43-gideon-and-samson', reason: { zh: '接着读 · 士师：底波拉、基甸和参孙', en: "Next · The judges: Deborah, Gideon, and Samson" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
    { id: 'deeper/318-raising-new-leaders', reason: { zh: '相关一课 · 培养接班的人：摩西和约书亚，以利亚和以利沙，保罗和提摩太', en: "Related lesson · Raising up new leaders: Moses and Joshua, Elijah and Elisha, Paul and Timothy" } },
  ],
  'deeper/385-the-ark-thread': [
    { id: 'deeper/06-god-dwelling-with-people', reason: { zh: '相关一课 · 圣殿主线：神要与人同住', en: "Related lesson · The temple thread: God wants to live among his people" } },
    { id: 'curious/105-eli', reason: { zh: '相关一课 · 以利：教导撒母耳听神声音的老祭司', en: "Related lesson · Eli: the old priest who taught Samuel to listen" } },
    { id: 'deeper/278-revelation-21-22', reason: { zh: '读深一点 · 读启示录 21–22 章：看哪，神的帐幕在人间', en: "Going deeper · Reading Revelation 21–22: behold, God's dwelling is with people" } },
    { id: 'deeper/395-the-serpent-thread', reason: { zh: '接着读 · 蛇的主线：从伊甸园的古蛇到“人子也必照样被举起来”', en: "Next · The serpent thread: from the ancient serpent in Eden to “even so must the Son of Man be lifted up”" } },
  ],
  'deeper/386-1-corinthians-1-2': [
    { id: 'deeper/67-guide-1-corinthians', reason: { zh: '背景 · 逐卷导读：哥林多前书', en: "Background · Book guide: 1 Corinthians" } },
    { id: 'curious/88-apollos', reason: { zh: '相关一课 · 亚波罗：有口才、也肯受教的传道人', en: "Related lesson · Apollos: an eloquent preacher who was willing to learn" } },
    { id: 'deeper/428-1-corinthians-10', reason: { zh: '接着读 · 读哥林多前书 10 章：神是信实的，总要给你们开一条出路', en: "Next · Reading 1 Corinthians 10: God is faithful and will make the way of escape" } },
  ],
  'deeper/387-luke-2': [
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '相关一课 · 耶稣的降生：圣诞节在纪念什么？', en: "Related lesson · The birth of Jesus: what does Christmas remember?" } },
    { id: 'curious/98-simeon-and-anna', reason: { zh: '相关一课 · 西面和亚拿：在圣殿里等候的两位老人', en: "Related lesson · Simeon and Anna: two old people waiting in the temple" } },
    { id: 'deeper/517-luke-5', reason: { zh: '接着读 · 读路加福音 5 章：把船开到水深之处，我来召罪人悔改', en: "Next · Reading Luke 5: put out into the deep; calling sinners to repentance" } },
  ],
  'deeper/388-john-10': [
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
    { id: 'curious/60-the-man-born-blind', reason: { zh: '背景 · 生来瞎眼的人：从看不见到看见', en: "Background · The man born blind: from blindness to sight" } },
    { id: 'deeper/503-john-11', reason: { zh: '接着读 · 读约翰福音 11 章：复活在我，生命也在我', en: "Next · Reading John 11: I am the resurrection and the life" } },
  ],
  'deeper/389-isaiah-61': [
    { id: 'curious/147-the-synagogue-at-nazareth', reason: { zh: '相关一课 · 拿撒勒的会堂：“主的灵在我身上”', en: "Related lesson · The synagogue at Nazareth: “The Spirit of the Lord is on me”" } },
    { id: 'deeper/130-the-anointed-thread', reason: { zh: '读深一点 · 受膏者的主线：祭司、君王、先知和“基督”', en: "Going deeper · The anointed thread: priest, king, prophet, and “Christ”" } },
    { id: 'deeper/471-jeremiah-1', reason: { zh: '接着读 · 读耶利米书 1 章：我未将你造在腹中，我已晓得你', en: "Next · Reading Jeremiah 1: before I formed you in the womb, I knew you" } },
  ],
  'deeper/390-john-6': [
    { id: 'curious/125-feeding-the-five-thousand', reason: { zh: '相关一课 · 五个饼两条鱼：分给这许多人还算什么呢？', en: "Related lesson · Five loaves and two fish: what are these among so many?" } },
    { id: 'deeper/118-the-bread-thread', reason: { zh: '读深一点 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Going deeper · The bread thread: from manna in the wilderness to “the bread of life”" } },
    { id: 'deeper/531-john-9', reason: { zh: '接着读 · 读约翰福音 9 章：从前我是眼瞎的，如今能看见了', en: "Next · Reading John 9: I was blind, now I see" } },
  ],
  'deeper/391-calvin-mateer': [
    { id: 'deeper/185-mary-stone-and-ida-kahn', reason: { zh: '接着读 · 石美玉和康成：九江的两位女医生', en: "Next · Mary Stone and Ida Kahn: two women doctors from Jiujiang" } },
    { id: 'deeper/230-ding-limei', reason: { zh: '相关一课 · 丁立美：山东的牧师和学生中的奋兴布道', en: "Related lesson · Ding Limei: a Shandong pastor and revival among students" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '背景 · 圣经怎样来到中文世界', en: "Background · How the Bible came into Chinese" } },
  ],
  'new/142-when-faith-grows-cold': [
    { id: 'curious/19-the-lost-son', reason: { zh: '相关一课 · 浪子的比喻：一位父亲和两个儿子', en: "Related lesson · The parable of the lost son: a father and two sons" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'curious/62-seven-churches', reason: { zh: '背景 · 启示录里的七封信：写给七个教会', en: "Background · The seven letters of Revelation: to seven churches" } },
  ],
  'curious/160-asa': [
    { id: 'curious/54-job', reason: { zh: '接着读 · 约伯：一个向神发问的义人', en: "Next · Job: a righteous man who questioned God" } },
    { id: 'curious/89-jehoshaphat', reason: { zh: '相关一课 · 约沙法：“我们的眼目单仰望你”', en: "Related lesson · Jehoshaphat: “our eyes are on you”" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关问题 · 生病的时候：祷告，也看医生', en: "Related question · When you are ill: pray, and see a doctor" } },
  ],
  'seeking/76-christians-who-disappoint': [
    { id: 'seeking/18-will-i-lose-my-freedom', reason: { zh: '接着读 · 信了会不会失去自由？', en: "Next · Will I lose my freedom if I believe?" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'seeking/22-who-did-jesus-say-he-was', reason: { zh: '相关问题 · 耶稣自己说他是谁？', en: "Related question · Who did Jesus say he was?" } },
  ],
  'deeper/392-the-wisdom-of-god': [
    { id: 'deeper/121-providence', reason: { zh: '相关一课 · 神的护理：神怎样托住并引导万事', en: "Related lesson · Providence: how God upholds and guides all things" } },
    { id: 'deeper/386-1-corinthians-1-2', reason: { zh: '读深一点 · 读哥林多前书 1–2 章：十字架的道理，神的愚拙比人智慧', en: "Going deeper · Reading 1 Corinthians 1–2: the message of the cross; God's foolishness is wiser than men" } },
    { id: 'deeper/409-the-presence-of-god', reason: { zh: '接着读 · 神的同在：“我往哪里逃、躲避你的面？”和“以马内利”', en: "Next · The presence of God: “Where could I flee from your presence?” and “Immanuel”" } },
  ],
  'deeper/393-john-4': [
    { id: 'deeper/390-john-6', reason: { zh: '接着读 · 读约翰福音 6 章：我就是生命的粮，你有永生之道', en: "Next · Reading John 6: I am the bread of life; you have the words of eternal life" } },
    { id: 'deeper/133-the-samaritans', reason: { zh: '背景 · 撒马利亚人：近邻和外人', en: "Background · The Samaritans: neighbours and outsiders" } },
    { id: 'new/130-inviting-friends', reason: { zh: '动手做 · 邀请朋友认识耶稣：“你来看！”', en: "Try it · Inviting friends to meet Jesus: “Come and see”" } },
  ],
  'deeper/394-the-philistines': [
    { id: 'deeper/272-cyrus', reason: { zh: '接着读 · 波斯王塞鲁士：被掳的人得以回家', en: "Next · Cyrus king of Persia: the exiles go home" } },
    { id: 'curious/144-david-and-goliath', reason: { zh: '相关一课 · 大卫和歌利亚：“争战的胜败全在乎耶和华”', en: "Related lesson · David and Goliath: “the battle is Yahweh’s”" } },
    { id: 'deeper/385-the-ark-thread', reason: { zh: '读深一点 · 约柜的主线：从施恩座到“在他殿中现出他的约柜”', en: "Going deeper · The ark thread: from the mercy seat to “the ark of the Lord's covenant was seen in his temple”" } },
  ],
  'new/143-1-corinthians-part-1': [
    { id: 'new/144-1-corinthians-part-2', reason: { zh: '接着读 · 哥林多前书（二）：爱心造就人，基督已经复活（8–16 章）', en: "Next · 1 Corinthians (2): love builds up; Christ has been raised (chapters 8–16)" } },
    { id: 'deeper/386-1-corinthians-1-2', reason: { zh: '读深一点 · 读哥林多前书 1–2 章：十字架的道理，神的愚拙比人智慧', en: "Going deeper · Reading 1 Corinthians 1–2: the message of the cross; God's foolishness is wiser than men" } },
  ],
  'new/144-1-corinthians-part-2': [
    { id: 'new/60-love', reason: { zh: '相关一课 · 爱是恒久忍耐：读哥林多前书 13 章', en: "Related lesson · Love is patient: reading 1 Corinthians 13" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'new/147-2-corinthians', reason: { zh: '接着读 · 哥林多后书：瓦器里的宝贝，软弱中的能力（1–13 章）', en: "Next · 2 Corinthians: treasure in clay jars, power in weakness (chapters 1–13)" } },
  ],
  'curious/161-the-great-banquet': [
    { id: 'curious/19-the-lost-son', reason: { zh: '接着读 · 浪子的比喻：一位父亲和两个儿子', en: "Next · The parable of the lost son: a father and two sons" } },
    { id: 'deeper/273-the-feast-thread', reason: { zh: '读深一点 · 筵席的主线：从西奈山上的吃喝到羔羊的婚筵', en: "Going deeper · The feast thread: from eating on Sinai to the wedding supper of the Lamb" } },
    { id: 'new/49-hospitality', reason: { zh: '动手做 · 接待：打开家门和饭桌', en: "Try it · Hospitality: opening your door and your table" } },
  ],
  'deeper/395-the-serpent-thread': [
    { id: 'deeper/140-the-seed-thread', reason: { zh: '相关一课 · 后裔主线：从“女人的后裔”到“一粒麦子”', en: "Related lesson · The offspring thread: from “her offspring” to “a grain of wheat”" } },
    { id: 'deeper/364-john-3', reason: { zh: '读深一点 · 读约翰福音 3 章：重生、神爱世人、他必兴旺', en: "Going deeper · Reading John 3: born anew, God so loved the world, he must increase" } },
    { id: 'deeper/128-angels-and-spiritual-powers', reason: { zh: '相关问题 · 天使、魔鬼和属灵的争战：圣经说了什么', en: "Related question · Angels, the devil, and spiritual warfare: what the Bible says" } },
    { id: 'deeper/405-the-altar-thread', reason: { zh: '接着读 · 祭坛的主线：从挪亚筑坛到“我们有一祭坛”', en: "Next · The altar thread: from Noah's altar to “We have an altar”" } },
  ],
  'deeper/396-purgatory-across-traditions': [
    { id: 'deeper/338-can-salvation-be-lost', reason: { zh: '接着读 · 得救以后还会失去救恩吗？各传统的看法', en: "Next · Can salvation be lost? How the traditions see it" } },
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '相关问题 · 人死了以后会怎样？', en: "Related question · What happens after we die?" } },
    { id: 'deeper/15-the-reformation', reason: { zh: '背景 · 宗教改革：回到圣经，回到恩典', en: "Background · The Reformation: back to Scripture, back to grace" } },
  ],
  'deeper/397-the-character-of-leaders': [
    { id: 'deeper/318-raising-new-leaders', reason: { zh: '接着读 · 培养接班的人：摩西和约书亚，以利亚和以利沙，保罗和提摩太', en: "Next · Raising up new leaders: Moses and Joshua, Elijah and Elisha, Paul and Timothy" } },
    { id: 'deeper/84-guide-pastoral-epistles', reason: { zh: '背景 · 逐卷导读：提摩太前后书和提多书', en: "Background · Book guide: 1 and 2 Timothy and Titus" } },
    { id: 'deeper/42-church-government', reason: { zh: '相关一课 · 教会怎样治理：主教制、长老制和会众制', en: "Related lesson · How churches are governed: episcopal, presbyterian, and congregational" } },
  ],
  'deeper/398-psalm-13': [
    { id: 'new/97-complaining-and-lament', reason: { zh: '相关一课 · 想抱怨的时候：发怨言和向神倾诉有什么分别？', en: "Related lesson · When you want to complain: grumbling and pouring out your heart to God" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关问题 · 心情低落的时候', en: "Related question · When you feel low" } },
    { id: 'deeper/482-psalm-56', reason: { zh: '接着读 · 读诗篇 56 篇：我惧怕的时候要倚靠你', en: "Next · Reading Psalm 56: when I am afraid, I will trust in you" } },
  ],
  'curious/162-the-unknown-god': [
    { id: 'curious/128-corinth', reason: { zh: '接着读 · 哥林多：不要怕，只管讲，在这城里我有许多的百姓', en: "Next · Corinth: don't be afraid, speak, for I have many people in this city" } },
    { id: 'deeper/113-greek-philosophy-and-the-gospel', reason: { zh: '读深一点 · 保罗在雅典：斯多亚派、伊壁鸠鲁派和福音', en: "Going deeper · Paul in Athens: Stoics, Epicureans, and the gospel" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
  ],
  'seeking/77-who-wrote-the-gospels': [
    { id: 'seeking/42-the-virgin-birth', reason: { zh: '接着读 · 童女怀孕：圣经怎样说，学者怎样争论？', en: "Next · The virgin birth: what Scripture says and what scholars debate" } },
    { id: 'seeking/04-what-history-can-show', reason: { zh: '背景 · 历史与考古能说明什么、不能说明什么', en: "Background · What history and archaeology can and cannot show" } },
    { id: 'seeking/75-who-wrote-pauls-letters', reason: { zh: '相关问题 · 保罗书信都是保罗写的吗？学者怎样讨论作者问题', en: "Related question · Did Paul write all the letters under his name? How scholars discuss authorship" } },
  ],
  'new/145-when-rejected': [
    { id: 'new/81-far-from-home', reason: { zh: '接着读 · 离家在外：在异乡跟随耶稣', en: "Next · Far from home: following Jesus in a new place" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关一课 · 我的价值从哪里来？', en: "Related lesson · Where does my worth come from?" } },
    { id: 'curious/52-hagar', reason: { zh: '相关一课 · 夏甲：看顾人的神', en: "Related lesson · Hagar: the God who sees" } },
  ],
  'deeper/399-ezekiel-36': [
    { id: 'deeper/257-ezekiel-37', reason: { zh: '接着读 · 读以西结书 37 章：这些骸骨能复活吗？', en: "Next · Reading Ezekiel 37: can these bones live?" } },
    { id: 'deeper/287-the-heart-thread', reason: { zh: '读深一点 · 心的主线：从“石心”到“写在心上”', en: "Going deeper · The heart thread: from “the stony heart” to “written in their heart”" } },
    { id: 'deeper/364-john-3', reason: { zh: '相关一课 · 读约翰福音 3 章：重生、神爱世人、他必兴旺', en: "Related lesson · Reading John 3: born anew, God so loved the world, he must increase" } },
  ],
  'deeper/400-cheng-jingyi': [
    { id: 'deeper/290-cable-and-the-french-sisters', reason: { zh: '接着读 · 盖群英和冯氏姐妹：赶着马车带圣经穿越戈壁的三位女宣教士', en: "Next · Mildred Cable and the French sisters: three women who carried the Bible across the Gobi" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
    { id: 'deeper/39-the-twentieth-century-church', reason: { zh: '相关一课 · 20 世纪的教会：五旬节运动、合一运动和南方的增长', en: "Related lesson · The church in the twentieth century: Pentecostalism, ecumenism, and growth in the South" } },
  ],
  'curious/163-the-plagues-and-passover': [
    { id: 'curious/91-miriam', reason: { zh: '接着读 · 米利暗：河边的姊姊、海边的歌者', en: "Next · Miriam: the sister by the river and the singer by the sea" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '读深一点 · 出埃及：贯穿全本圣经的救赎图画', en: "Going deeper · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
  ],
  'deeper/401-employers-and-workers': [
    { id: 'deeper/170-borrowing-and-lending', reason: { zh: '接着读 · 借钱、欠债和利息：圣经怎样说', en: "Next · Borrowing, debt, and interest: what Scripture says" } },
    { id: 'new/18-work-and-study', reason: { zh: '相关一课 · 工作和学业也是事奉', en: "Related lesson · Work and study are service too" } },
    { id: 'seeking/36-the-bible-and-slavery', reason: { zh: '相关问题 · 圣经支持奴隶制吗？', en: "Related question · Does the Bible support slavery?" } },
  ],
  'new/146-joining-a-church': [
    { id: 'new/28-why-gather-every-week', reason: { zh: '接着读 · 为什么每周聚会：主日崇拜里有什么', en: "Next · Why gather every week: what happens in Sunday worship" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'deeper/42-church-government', reason: { zh: '读深一点 · 教会怎样治理：主教制、长老制和会众制', en: "Going deeper · How churches are governed: episcopal, presbyterian, and congregational" } },
  ],
  'deeper/402-genesis-15': [
    { id: 'deeper/01-covenant-thread', reason: { zh: '读深一点 · 圣约主线：从挪亚、亚伯拉罕、西奈、大卫到新约', en: "Going deeper · The Covenant Thread: Noah, Abraham, Sinai, David, and the New Covenant" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '相关一课 · 称义和成圣：神的宣告和一生的改变', en: "Related lesson · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'deeper/516-genesis-22', reason: { zh: '接着读 · 读创世记 22 章：神必自己预备', en: "Next · Reading Genesis 22: God will provide" } },
  ],
  'deeper/403-roman-citizenship': [
    { id: 'deeper/182-how-paul-wrote-letters', reason: { zh: '接着读 · 保罗怎样写信：代笔、亲笔、送信和读信', en: "Next · How Paul wrote letters: scribes, signatures, couriers, and public reading" } },
    { id: 'curious/136-paul-arrested-in-jerusalem', reason: { zh: '相关一课 · 保罗在耶路撒冷被捕：“放心吧！”和一个报信的外甥', en: "Related lesson · Paul arrested in Jerusalem: “Cheer up!” and a nephew who brought word" } },
    { id: 'deeper/291-philippians-3', reason: { zh: '读深一点 · 读腓立比书 3 章：忘记背后，努力面前，向着标竿直跑', en: "Going deeper · Reading Philippians 3: forgetting what is behind, I press on toward the goal" } },
  ],
  'deeper/404-isaiah-58': [
    { id: 'deeper/389-isaiah-61', reason: { zh: '接着读 · 读以赛亚书 61 章：主耶和华的灵在我身上，喜乐油代替悲哀', en: "Next · Reading Isaiah 61: the Spirit of the Lord is on me; the oil of joy for mourning" } },
    { id: 'new/27-fasting', reason: { zh: '相关一课 · 禁食：为什么，怎样做', en: "Related lesson · Fasting: why and how" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '读深一点 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Going deeper · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
  ],
  'curious/164-anointing-at-bethany': [
    { id: 'curious/20-the-last-week', reason: { zh: '接着读 · 耶稣的最后一周：从进城到空坟墓', en: "Next · The last week of Jesus: from the entry to the empty tomb" } },
    { id: 'curious/92-mary-and-martha', reason: { zh: '相关一课 · 马大和马利亚：忙着伺候和坐在脚前', en: "Related lesson · Martha and Mary: busy serving and sitting at his feet" } },
    { id: 'deeper/114-coins-in-the-new-testament', reason: { zh: '背景 · 新约里的钱：一钱银子、他连得和寡妇的两个小钱', en: "Background · Money in the New Testament: the denarius, the talent, and the widow's two coins" } },
  ],
  'deeper/405-the-altar-thread': [
    { id: 'deeper/202-the-blood-thread', reason: { zh: '相关一课 · 血的主线：从亚伯的血到“说的比亚伯的血更美”', en: "Related lesson · The blood thread: from Abel's blood to blood that “speaks better than that of Abel”" } },
    { id: 'deeper/371-the-incense-thread', reason: { zh: '相关一课 · 香的主线：从会幕的香坛到“众圣徒的祈祷”', en: "Related lesson · The incense thread: from the altar of incense to “the prayers of the saints”" } },
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'deeper/410-the-crown-thread', reason: { zh: '接着读 · 冠冕的主线：从“荣耀尊贵为冠冕”到荆棘冠冕和生命的冠冕', en: "Next · The crown thread: from “crowned with glory and honor” to the crown of thorns and the crown of life" } },
  ],
  'deeper/406-1-timothy-6': [
    { id: 'new/45-contentment', reason: { zh: '相关一课 · 知足：不再和别人比', en: "Related lesson · Contentment: no longer comparing" } },
    { id: 'deeper/61-the-prosperity-gospel', reason: { zh: '相关问题 · 成功神学：信心会带来健康和财富吗？', en: "Related question · The prosperity gospel: does faith bring health and wealth?" } },
    { id: 'deeper/476-2-timothy-1', reason: { zh: '接着读 · 读提摩太后书 1 章：不是胆怯的心，乃是刚强、仁爱、谨守的心', en: "Next · Reading 2 Timothy 1: a spirit of power, love, and self-control" } },
  ],
  'deeper/407-james-3': [
    { id: 'deeper/76-speech-truth-and-the-tongue', reason: { zh: '相关一课 · 说话的伦理：诚实、传闲话和舌头', en: "Related lesson · The ethics of speech: truthfulness, gossip, and the tongue" } },
    { id: 'deeper/392-the-wisdom-of-god', reason: { zh: '读深一点 · 神的智慧：“深哉，神丰富的智慧和知识！”', en: "Going deeper · The wisdom of God: “Oh the depth of the riches both of the wisdom and the knowledge of God!”" } },
    { id: 'deeper/453-james-4', reason: { zh: '接着读 · 读雅各书 4 章：你们亲近神，神就必亲近你们；主若愿意', en: "Next · Reading James 4: draw near to God, and he will draw near to you; if the Lord wills" } },
  ],
  'seeking/78-does-god-change-his-mind': [
    { id: 'curious/28-jonah', reason: { zh: '相关一课 · 约拿：一个不愿意去的先知', en: "Related lesson · Jonah: the prophet who did not want to go" } },
    { id: 'deeper/356-the-faithfulness-of-god', reason: { zh: '读深一点 · 神的信实：他应许的，一句也没有落空', en: "Going deeper · The faithfulness of God: not one of his promises has failed" } },
  ],
  'deeper/408-ambrose': [
    { id: 'deeper/104-augustine', reason: { zh: '接着读 · 奥古斯丁：《忏悔录》和《上帝之城》', en: "Next · Augustine: the Confessions and the City of God" } },
    { id: 'deeper/145-athanasius', reason: { zh: '背景 · 亚他那修：五次被流放的主教', en: "Background · Athanasius: the bishop exiled five times" } },
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
  ],
  'new/147-2-corinthians': [
    { id: 'new/135-galatians-part-1', reason: { zh: '接着读 · 加拉太书（一）：别的福音，因信称义，在基督里都成为一（1–3 章）', en: "Next · Galatians (1): A different gospel, justified by faith, all one in Christ (chapters 1–3)" } },
    { id: 'deeper/222-2-corinthians-4', reason: { zh: '读深一点 · 读哥林多后书 4 章：宝贝放在瓦器里', en: "Going deeper · Reading 2 Corinthians 4: treasure in clay vessels" } },
    { id: 'deeper/283-2-corinthians-12', reason: { zh: '读深一点 · 读哥林多后书 12 章：我的恩典够你用的', en: "Going deeper · Reading 2 Corinthians 12: my grace is sufficient for you" } },
  ],
  'deeper/409-the-presence-of-god': [
    { id: 'deeper/117-the-names-of-god', reason: { zh: '接着读 · 神的名字：神、耶和华、全能者和阿爸父', en: "Next · The names of God: Elohim, Yahweh, the Almighty, and Abba" } },
    { id: 'seeking/32-why-does-god-seem-hidden', reason: { zh: '相关问题 · 如果有神，为什么他好像藏起来了？', en: "Related question · If God exists, why does he seem hidden?" } },
    { id: 'deeper/303-brother-lawrence', reason: { zh: '动手做 · 劳伦斯弟兄：在厨房里操练与神同在', en: "Try it · Brother Lawrence: practising the presence of God in the kitchen" } },
  ],
  'deeper/410-the-crown-thread': [
    { id: 'deeper/322-the-king-thread', reason: { zh: '相关一课 · 君王的主线：从“耶和华必作王”到“万王之王”', en: "Related lesson · The king thread: from “Yahweh will reign” to “King of kings”" } },
    { id: 'deeper/213-psalm-8', reason: { zh: '读深一点 · 读诗篇 8 篇：人算什么，你竟顾念他？', en: "Going deeper · Reading Psalm 8: what is man, that you think of him?" } },
    { id: 'curious/76-the-throne-and-the-lamb', reason: { zh: '相关一课 · 宝座和羔羊：启示录 4–5 章', en: "Related lesson · The throne and the Lamb: Revelation 4–5" } },
    { id: 'deeper/419-the-dream-thread', reason: { zh: '接着读 · 梦的主线：从雅各的梯子到“老年人要做异梦”', en: "Next · The dream thread: from Jacob's stairway to “your old men will dream dreams”" } },
  ],
  'deeper/411-romans-1': [
    { id: 'deeper/336-romans-3', reason: { zh: '接着读 · 读罗马书 3 章：世人都犯了罪，如今却白白地称义', en: "Next · Reading Romans 3: all have sinned, and are justified freely" } },
    { id: 'deeper/165-how-god-reveals-himself', reason: { zh: '相关一课 · 神怎样让人认识他：受造之物、良心、圣经和基督', en: "Related lesson · How God makes himself known: creation, conscience, Scripture, and Christ" } },
    { id: 'deeper/27-guide-romans', reason: { zh: '背景 · 逐卷导读：罗马书', en: "Background · Book guide: Romans" } },
  ],
  'deeper/412-god-fearers': [
    { id: 'deeper/251-the-temple-in-jesus-day', reason: { zh: '接着读 · 耶稣时代的圣殿：外院、栏杆和所罗门的廊下', en: "Next · The temple in Jesus' day: the outer court, the barrier, and Solomon's porch" } },
    { id: 'curious/95-peter-and-cornelius', reason: { zh: '相关一课 · 彼得和哥尼流：神不偏待人', en: "Related lesson · Peter and Cornelius: God shows no favouritism" } },
    { id: 'curious/73-jerusalem-council', reason: { zh: '相关一课 · 耶路撒冷会议：外邦人要先守律法吗？', en: "Related lesson · The Jerusalem council: must Gentiles keep the law first?" } },
  ],
  'deeper/413-exodus-14-15': [
    { id: 'curious/163-the-plagues-and-passover', reason: { zh: '背景 · 十样灾和逾越节：“容我的百姓去”', en: "Background · The ten plagues and the Passover: “Let my people go”" } },
    { id: 'deeper/59-the-exodus-theme', reason: { zh: '读深一点 · 出埃及：贯穿全本圣经的救赎图画', en: "Going deeper · The exodus: a picture of redemption across the whole Bible" } },
    { id: 'deeper/544-exodus-16', reason: { zh: '接着读 · 读出埃及记 16 章：天上降下的吗哪', en: "Next · Reading Exodus 16: manna from heaven" } },
  ],
  'deeper/414-leading-a-gathering': [
    { id: 'deeper/107-welcoming-newcomers', reason: { zh: '接着读 · 接待新朋友：让第一次来的人觉得被欢迎', en: "Next · Welcoming newcomers: helping first-time visitors feel at home" } },
    { id: 'deeper/384-forms-of-worship', reason: { zh: '背景 · 崇拜的方式：礼仪传统和比较自由的敬拜', en: "Background · Ways of worship: liturgical traditions and freer forms" } },
    { id: 'deeper/139-reading-scripture-aloud', reason: { zh: '动手做 · 在聚会中读经：怎样把圣经念给大家听', en: "Try it · Reading Scripture aloud: how to read the Bible to a gathering" } },
  ],
  'deeper/415-matthew-13': [
    { id: 'curious/70-parables-of-the-kingdom', reason: { zh: '相关一课 · 天国的比喻：种子、面酵、宝贝和珠子', en: "Related lesson · Parables of the kingdom: seeds, yeast, treasure, and a pearl" } },
    { id: 'deeper/60-reading-the-parables', reason: { zh: '背景 · 怎样读耶稣的比喻', en: "Background · How to read Jesus' parables" } },
    { id: 'deeper/524-matthew-14', reason: { zh: '接着读 · 读马太福音 14 章：五饼二鱼，是我，不要怕', en: "Next · Reading Matthew 14: five loaves and two fish; it is I, don't be afraid" } },
  ],
  'deeper/416-fanny-crosby': [
    { id: 'deeper/224-pandita-ramabai', reason: { zh: '接着读 · 拉玛拜：为寡妇和孤儿开学校、把圣经译成马拉地语的人', en: "Next · Pandita Ramabai: schools for widows and orphans, and a Marathi Bible" } },
    { id: 'deeper/277-john-newton', reason: { zh: '相关一课 · 约翰·牛顿：贩奴船长、牧师和《奇异恩典》', en: "Related lesson · John Newton: slave-ship captain, pastor, and “Amazing Grace”" } },
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
  ],
  'deeper/417-psalm-104': [
    { id: 'deeper/209-psalm-90', reason: { zh: '接着读 · 读诗篇 90 篇：求你指教我们怎样数算自己的日子', en: "Next · Reading Psalm 90: teach us to count our days" } },
    { id: 'deeper/143-creation-and-stewardship', reason: { zh: '相关一课 · 受造的世界：管理、看守和顾惜', en: "Related lesson · The created world: rule, keeping, and care" } },
    { id: 'new/110-thanks-at-meals', reason: { zh: '动手做 · 吃饭以前的感谢：一天三次想起神的供应', en: "Try it · Giving thanks before meals: remembering God's provision three times a day" } },
  ],
  'deeper/418-luke-19': [
    { id: 'deeper/245-tax-collectors', reason: { zh: '背景 · 税吏：被看作罪人的同胞', en: "Background · Tax collectors: neighbours counted as sinners" } },
    { id: 'new/77-making-amends', reason: { zh: '动手做 · 我得罪了别人：认错、道歉和弥补', en: "Try it · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'deeper/536-luke-23', reason: { zh: '接着读 · 读路加福音 23 章：父啊，赦免他们；今日你要同我在乐园里', en: "Next · Reading Luke 23: Father, forgive them; today you will be with me in Paradise" } },
  ],
  'deeper/419-the-dream-thread': [
    { id: 'curious/29-joseph', reason: { zh: '相关一课 · 约瑟：被卖的弟弟和神的安排', en: "Related lesson · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'new/67-fortune-and-luck', reason: { zh: '相关问题 · 算命、风水和运气：信徒怎样看', en: "Related question · Fortune-telling, feng shui, and luck: how believers see them" } },
  ],
  'deeper/420-conscience': [
    { id: 'deeper/35-marriage-divorce-remarriage', reason: { zh: '接着读 · 婚姻、离婚和再婚：各传统的教导', en: "Next · Marriage, divorce, and remarriage: what the traditions teach" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '相关一课 · 已经认罪了，心里还是不安的时候', en: "Related lesson · When guilt lingers after confession" } },
    { id: 'new/56-disagreeing-in-love', reason: { zh: '相关一课 · 在次要的事上意见不同：罗马书 14 章', en: "Related lesson · Disagreeing on secondary matters: Romans 14" } },
    { id: 'deeper/165-how-god-reveals-himself', reason: { zh: '背景 · 神怎样让人认识他：受造之物、良心、圣经和基督', en: "Background · How God makes himself known: creation, conscience, Scripture, and Christ" } },
  ],
  'deeper/421-isaiah-53': [
    { id: 'deeper/237-isaiah-55', reason: { zh: '接着读 · 读以赛亚书 55 章：你们一切干渴的都当就近水来', en: "Next · Reading Isaiah 55: come, everyone who thirsts" } },
    { id: 'curious/12-why-the-cross', reason: { zh: '相关问题 · 耶稣为什么死在十字架上？', en: "Related question · Why did Jesus die on a cross?" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '读深一点 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Going deeper · The lamb thread: from Abel's offering to the Lamb of Revelation" } },
    { id: 'curious/35-stephen-and-philip', reason: { zh: '相关一课 · 司提反和腓利：福音走出耶路撒冷', en: "Related lesson · Stephen and Philip: the gospel moves beyond Jerusalem" } },
    { id: 'deeper/02-reading-the-ot-through-christ', reason: { zh: '读深一点 · 怎样在旧约里读出基督', en: "Going deeper · How to read the Old Testament through Christ" } },
    { id: 'curious/47-isaiah', reason: { zh: '背景 · 以赛亚：圣者的异象和受苦的仆人', en: "Background · Isaiah: a vision of the Holy One and the suffering servant" } },
  ],
  'deeper/422-romans-9': [
    { id: 'deeper/359-romans-10', reason: { zh: '接着读 · 读罗马书 10 章：口里认耶稣为主，心里信神叫他复活', en: "Next · Reading Romans 10: confess Jesus as Lord, believe God raised him from the dead" } },
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '读深一点 · 神的主权和人的选择', en: "Going deeper · God's sovereignty and human choice" } },
    { id: 'deeper/259-the-remnant-thread', reason: { zh: '相关一课 · 余民的主线：神总为自己留下一些人', en: "Related lesson · The remnant thread: God always keeps some for himself" } },
  ],
  'deeper/423-ephesians-3': [
    { id: 'deeper/331-ephesians-4', reason: { zh: '接着读 · 读以弗所书 4 章：竭力保守合一，脱去旧人，穿上新人', en: "Next · Reading Ephesians 4: keep the unity, put off the old self, put on the new" } },
    { id: 'new/86-pauls-prayers', reason: { zh: '动手做 · 跟着保罗为人祷告：书信里的几段祷告', en: "Try it · Praying with Paul: the prayers in his letters" } },
    { id: 'deeper/347-the-love-of-god', reason: { zh: '读深一点 · 神的爱：“神就是爱”是什么意思', en: "Going deeper · The love of God: what “God is love” means" } },
    { id: 'curious/24-paul', reason: { zh: '背景 · 保罗：从逼迫教会的人到使徒', en: "Background · Paul: from persecutor of the church to apostle" } },
  ],
  'deeper/424-hosea-11': [
    { id: 'curious/57-hosea', reason: { zh: '背景 · 何西阿：不肯放手的爱', en: "Background · Hosea: a love that will not let go" } },
    { id: 'deeper/347-the-love-of-god', reason: { zh: '读深一点 · 神的爱：“神就是爱”是什么意思', en: "Going deeper · The love of God: what “God is love” means" } },
    { id: 'seeking/34-same-god-in-both-testaments', reason: { zh: '相关问题 · 旧约的神和新约的神是同一位吗？', en: "Related question · Is the God of the Old Testament the same as the God of the New?" } },
    { id: 'deeper/520-joel-2', reason: { zh: '接着读 · 读约珥书 2 章：撕裂心肠，我要将我的灵浇灌', en: "Next · Reading Joel 2: tear your heart; I will pour out my Spirit" } },
  ],
  'deeper/425-psalm-86': [
    { id: 'deeper/212-psalm-22', reason: { zh: '接着读 · 读诗篇 22 篇：我的神，我的神！为什么离弃我？', en: "Next · Reading Psalm 22: my God, my God, why have you forsaken me?" } },
    { id: 'curious/143-the-golden-calf', reason: { zh: '背景 · 金牛犊和摩西的代求：有怜悯有恩典的神', en: "Background · The golden calf and Moses' prayer: a merciful and gracious God" } },
    { id: 'deeper/208-psalm-103', reason: { zh: '相关一课 · 读诗篇 103 篇：我的心哪，你要称颂耶和华', en: "Related lesson · Reading Psalm 103: praise Yahweh, my soul" } },
    { id: 'new/94-distracted-in-prayer', reason: { zh: '动手做 · 祷告的时候总是分心，怎么办？', en: "Try it · What if my mind keeps wandering when I pray?" } },
  ],
  'deeper/426-2-timothy-4': [
    { id: 'curious/102-pauls-co-workers', reason: { zh: '背景 · 保罗身边的同工：以巴弗提、以巴弗、阿尼色弗、马可和底马', en: "Background · Paul's co-workers: Epaphroditus, Epaphras, Onesiphorus, Mark, and Demas" } },
    { id: 'curious/66-timothy', reason: { zh: '背景 · 提摩太：年轻的同工', en: "Background · Timothy: a young co-worker" } },
    { id: 'deeper/410-the-crown-thread', reason: { zh: '读深一点 · 冠冕的主线：从“荣耀尊贵为冠冕”到荆棘冠冕和生命的冠冕', en: "Going deeper · The crown thread: from “crowned with glory and honor” to the crown of thorns and the crown of life" } },
    { id: 'new/55-loneliness', reason: { zh: '相关一课 · 孤单的时候', en: "Related lesson · When you feel lonely" } },
    { id: 'deeper/452-titus-2-3', reason: { zh: '接着读 · 读提多书 2–3 章：神救众人的恩典显明出来', en: "Next · Reading Titus 2–3: the grace of God has appeared" } },
  ],
  'deeper/427-1-thessalonians-5': [
    { id: 'new/100-encouraging-one-another', reason: { zh: '动手做 · 彼此劝勉：怎样坚固别人', en: "Try it · Encouraging one another: how to strengthen others" } },
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'deeper/493-2-thessalonians-3', reason: { zh: '接着读 · 读帖撒罗尼迦后书 3 章：主是信实的，行善不可丧志', en: "Next · Reading 2 Thessalonians 3: the Lord is faithful; do not grow weary in doing good" } },
  ],
  'deeper/428-1-corinthians-10': [
    { id: 'deeper/323-1-corinthians-12', reason: { zh: '接着读 · 读哥林多前书 12 章：一个身子，许多肢体', en: "Next · Reading 1 Corinthians 12: one body, many members" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑、受试探的时候', en: "Related lesson · When doubts and temptations come" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '读深一点 · 洗礼和圣餐：各传统的理解', en: "Going deeper · Baptism and the Lord's Supper across the traditions" } },
    { id: 'new/56-disagreeing-in-love', reason: { zh: '相关一课 · 在次要的事上意见不同：罗马书 14 章', en: "Related lesson · Disagreeing on secondary matters: Romans 14" } },
    { id: 'curious/143-the-golden-calf', reason: { zh: '背景 · 金牛犊和摩西的代求：有怜悯有恩典的神', en: "Background · The golden calf and Moses' prayer: a merciful and gracious God" } },
  ],
  'deeper/429-2-corinthians-8-9': [
    { id: 'deeper/283-2-corinthians-12', reason: { zh: '接着读 · 读哥林多后书 12 章：我的恩典够你用的', en: "Next · Reading 2 Corinthians 12: my grace is sufficient for you" } },
    { id: 'new/17-money-and-giving', reason: { zh: '动手做 · 金钱和奉献', en: "Try it · Money and giving" } },
    { id: 'deeper/203-church-money', reason: { zh: '相关一课 · 管理教会的钱：忠心、透明和可信', en: "Related lesson · Handling the church's money: faithful, transparent, and trustworthy" } },
    { id: 'deeper/218-philippians-2', reason: { zh: '相关一课 · 读腓立比书 2 章：以基督耶稣的心为心', en: "Related lesson · Reading Philippians 2: have this mind, which was also in Christ Jesus" } },
  ],
  'deeper/430-galatians-6': [
    { id: 'deeper/302-ephesians-1', reason: { zh: '接着读 · 读以弗所书 1 章：在基督里，天上各样属灵的福气', en: "Next · Reading Ephesians 1: every spiritual blessing in Christ" } },
    { id: 'new/100-encouraging-one-another', reason: { zh: '动手做 · 彼此劝勉：怎样坚固别人', en: "Try it · Encouraging one another: how to strengthen others" } },
    { id: 'deeper/182-how-paul-wrote-letters', reason: { zh: '背景 · 保罗怎样写信：代笔、亲笔、送信和读信', en: "Background · How Paul wrote letters: scribes, signatures, couriers, and public reading" } },
    { id: 'seeking/70-reincarnation-and-karma', reason: { zh: '相关问题 · 轮回和因果报应：圣经怎样看？', en: "Related question · Reincarnation and karma: what does the Bible say?" } },
  ],
  'deeper/431-colossians-2': [
    { id: 'deeper/304-colossians-3', reason: { zh: '接着读 · 读歌罗西书 3 章：思念上面的事，脱去旧人，穿上新人', en: "Next · Reading Colossians 3: set your mind on things above; put off the old, put on the new" } },
    { id: 'deeper/113-greek-philosophy-and-the-gospel', reason: { zh: '背景 · 保罗在雅典：斯多亚派、伊壁鸠鲁派和福音', en: "Background · Paul in Athens: Stoics, Epicureans, and the gospel" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day: how Christians keep the fourth commandment" } },
    { id: 'new/121-caring-for-the-body', reason: { zh: '相关一课 · 身体是圣灵的殿：照顾身体，也不被外貌捆绑', en: "Related lesson · The body is a temple of the Holy Spirit: caring for the body without being ruled by appearance" } },
  ],
  'deeper/432-joshua-1': [
    { id: 'curious/159-joshua', reason: { zh: '背景 · 约书亚：从摩西的帮手到“我和我家必定事奉耶和华”', en: "Background · Joshua: from Moses' assistant to “as for me and my house”" } },
    { id: 'new/26-meditating-and-memorizing', reason: { zh: '动手做 · 默想和背诵经文', en: "Try it · Meditating on and memorising Scripture" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
    { id: 'deeper/318-raising-new-leaders', reason: { zh: '相关一课 · 培养接班的人：摩西和约书亚，以利亚和以利沙，保罗和提摩太', en: "Related lesson · Raising up new leaders: Moses and Joshua, Elijah and Elisha, Paul and Timothy" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'deeper/534-joshua-24', reason: { zh: '接着读 · 读约书亚记 24 章：至于我和我家，我们必定事奉耶和华', en: "Next · Reading Joshua 24: as for me and my house, we will serve the Lord" } },
  ],
  'deeper/433-genesis-50': [
    { id: 'deeper/261-exodus-3', reason: { zh: '接着读 · 读出埃及记 3 章：烧着的荆棘和“我是自有永有的”', en: "Next · Reading Exodus 3: the burning bush and “I AM WHO I AM”" } },
    { id: 'curious/29-joseph', reason: { zh: '背景 · 约瑟：被卖的弟弟和神的安排', en: "Background · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'new/16-forgiving-others', reason: { zh: '动手做 · 饶恕得罪我的人', en: "Try it · Forgiving those who wrong me" } },
    { id: 'deeper/121-providence', reason: { zh: '读深一点 · 神的护理：神怎样托住并引导万事', en: "Going deeper · Providence: how God upholds and guides all things" } },
    { id: 'new/126-brothers-and-sisters', reason: { zh: '相关一课 · 兄弟姊妹之间：从该隐和亚伯到“弟兄和睦同居”', en: "Related lesson · Between brothers and sisters: from Cain and Abel to “brothers living together in unity”" } },
  ],
  'deeper/434-psalm-146': [
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '读深一点 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Going deeper · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'deeper/490-psalm-136', reason: { zh: '接着读 · 读诗篇 136 篇：他的慈爱永远长存', en: "Next · Reading Psalm 136: his loving kindness endures forever" } },
  ],
  'deeper/435-samuel-pollard': [
    { id: 'deeper/391-calvin-mateer', reason: { zh: '接着读 · 狄考文：登州的教书先生和官话《和合本》的翻译', en: "Next · Calvin Mateer: the teacher of Dengzhou and the Mandarin Union Version" } },
    { id: 'deeper/16-the-bible-in-chinese', reason: { zh: '背景 · 圣经怎样来到中文世界', en: "Background · How the Bible came into Chinese" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
  ],
  'deeper/436-timothy-richard': [
    { id: 'deeper/184-xi-shengmo', reason: { zh: '接着读 · 席胜魔：山西的读书人、戒烟局和牧师', en: "Next · Xi Shengmo: a Shanxi scholar, opium refuges, and a pastor" } },
    { id: 'deeper/183-hudson-taylor', reason: { zh: '相关一课 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Related lesson · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/391-calvin-mateer', reason: { zh: '相关一课 · 狄考文：登州的教书先生和官话《和合本》的翻译', en: "Related lesson · Calvin Mateer: the teacher of Dengzhou and the Mandarin Union Version" } },
    { id: 'deeper/34-the-church-in-china-1807-1949', reason: { zh: '背景 · 中国教会的一段历史：1807–1949', en: "Background · A chapter in the history of the church in China: 1807–1949" } },
  ],
  'deeper/437-william-burns': [
    { id: 'deeper/183-hudson-taylor', reason: { zh: '接着读 · 戴德生：穿中国衣服的宣教士和中国内地会', en: "Next · Hudson Taylor: the missionary in Chinese dress and the China Inland Mission" } },
    { id: 'deeper/136-bunyan', reason: { zh: '相关一课 · 班扬和《天路历程》', en: "Related lesson · John Bunyan and The Pilgrim's Progress" } },
    { id: 'deeper/49-pietism-and-the-awakenings', reason: { zh: '背景 · 敬虔运动和大觉醒：重生、小组和复兴', en: "Background · Pietism and the Great Awakening: new birth, small groups, and revival" } },
  ],
  'new/148-only-believer-at-home': [
    { id: 'new/43-friendship', reason: { zh: '接着读 · 朋友：圣经怎样讲友谊', en: "Next · Friends: what the Bible says about friendship" } },
    { id: 'new/35-honouring-ancestors', reason: { zh: '动手做 · 清明、春节和祭祖：信徒怎样尊敬祖先', en: "Try it · Qingming, New Year, and ancestral rites: how believers honour their ancestors" } },
    { id: 'new/58-honouring-parents', reason: { zh: '相关一课 · 孝敬父母：成年以后怎样尊敬和照顾父母', en: "Related lesson · Honouring parents: respecting and caring for them as an adult" } },
    { id: 'new/124-when-mocked-for-faith', reason: { zh: '相关一课 · 因为信仰被人取笑的时候', en: "Related lesson · When you are mocked for your faith" } },
  ],
  'curious/165-lot': [
    { id: 'curious/63-isaac-and-rebekah', reason: { zh: '接着读 · 以撒和利百加：井旁的祷告', en: "Next · Isaac and Rebekah: a prayer at the well" } },
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '背景 · 亚伯拉罕：一个家族和一个应许', en: "Background · Abraham: one family and one promise" } },
  ],
  'curious/166-cyrus': [
    { id: 'curious/33-esther', reason: { zh: '接着读 · 以斯帖：没有提到神名字的书', en: "Next · Esther: the book that never names God" } },
    { id: 'curious/48-the-return', reason: { zh: '相关一课 · 回到耶路撒冷：重建圣殿、城墙和信仰', en: "Related lesson · Returning to Jerusalem: rebuilding the temple, the walls, and faith" } },
    { id: 'deeper/24-guide-isaiah', reason: { zh: '读深一点 · 逐卷导读：以赛亚书', en: "Going deeper · Book guide: Isaiah" } },
  ],
  'curious/167-enoch': [
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '接着读 · 亚伯拉罕：一个家族和一个应许', en: "Next · Abraham: one family and one promise" } },
    { id: 'deeper/141-reading-genealogies', reason: { zh: '读深一点 · 怎样读圣经里的家谱', en: "Going deeper · How to read the genealogies in the Bible" } },
    { id: 'deeper/234-micah-6', reason: { zh: '相关一课 · 读弥迦书 6 章：神向你所要的是什么', en: "Related lesson · Reading Micah 6: what does God require of you?" } },
  ],
  'curious/168-joseph-and-nicodemus': [
    { id: 'curious/13-the-empty-tomb', reason: { zh: '接着读 · 第三天的早晨：耶稣复活了', en: "Next · The morning of the third day: Jesus is risen" } },
    { id: 'deeper/364-john-3', reason: { zh: '相关一课 · 读约翰福音 3 章：重生、神爱世人、他必兴旺', en: "Related lesson · Reading John 3: born anew, God so loved the world, he must increase" } },
    { id: 'deeper/421-isaiah-53', reason: { zh: '读深一点 · 读以赛亚书 53 章：他为我们的过犯受害', en: "Going deeper · Reading Isaiah 53: he was pierced for our transgressions" } },
  ],
  'curious/169-the-widows-offering': [
    { id: 'curious/153-judas-iscariot', reason: { zh: '接着读 · 加略人犹大：跟随耶稣三年，却出卖了他', en: "Next · Judas Iscariot: three years with Jesus, then betrayal" } },
    { id: 'deeper/114-coins-in-the-new-testament', reason: { zh: '背景 · 新约里的钱：一钱银子、他连得和寡妇的两个小钱', en: "Background · Money in the New Testament: the denarius, the talent, and the widow's two coins" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '读深一点 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Going deeper · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'deeper/429-2-corinthians-8-9', reason: { zh: '相关一课 · 读哥林多后书 8–9 章：捐得乐意的人是神所喜爱的', en: "Related lesson · Reading 2 Corinthians 8–9: God loves a cheerful giver" } },
  ],
  'curious/170-achan': [
    { id: 'curious/93-caleb', reason: { zh: '接着读 · 迦勒：八十五岁还说“求你将这山地给我”', en: "Next · Caleb: at eighty-five, still saying “give me this hill country”" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
    { id: 'curious/57-hosea', reason: { zh: '相关一课 · 何西阿：不肯放手的爱', en: "Related lesson · Hosea: a love that will not let go" } },
  ],
  'curious/171-korah': [
    { id: 'curious/82-balaam', reason: { zh: '接着读 · 巴兰和他的驴：想咒诅，却说出了祝福', en: "Next · Balaam and his donkey: hired to curse, he spoke blessing" } },
    { id: 'deeper/281-psalm-84', reason: { zh: '读深一点 · 读诗篇 84 篇：你的居所何等可爱', en: "Going deeper · Reading Psalm 84: how lovely are your dwellings" } },
    { id: 'deeper/210-psalms-42-43', reason: { zh: '读深一点 · 读诗篇 42–43 篇：我的心哪，你为何忧闷？', en: "Going deeper · Reading Psalms 42–43: why are you in despair, my soul?" } },
  ],
  'deeper/438-what-is-faith': [
    { id: 'deeper/321-christians-and-the-law', reason: { zh: '接着读 · 基督徒和旧约的律法：成全、不在律法以下，也要善用律法', en: "Next · Christians and the Old Testament law: fulfilled, not under it, and using it rightly" } },
    { id: 'deeper/379-james-2', reason: { zh: '相关一课 · 读雅各书 2 章：不可按外貌待人，信心没有行为是死的', en: "Related lesson · Reading James 2: show no partiality; faith without works is dead" } },
    { id: 'new/15-assurance', reason: { zh: '相关问题 · 我怎么知道自己得救了？', en: "Related question · How can I know that I am saved?" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关一课 · 有疑惑、受试探的时候', en: "Related lesson · When doubts and temptations come" } },
  ],
  'deeper/439-the-mission-of-the-church': [
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '接着读 · 身体的复活：读哥林多前书 15 章', en: "Next · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'deeper/320-matthew-28', reason: { zh: '读深一点 · 读马太福音 28 章：他不在这里，已经复活了；你们要去，使万民作我的门徒', en: "Going deeper · Reading Matthew 28: he is not here, he has risen; go and make disciples of all nations" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
    { id: 'deeper/33-the-modern-missionary-movement', reason: { zh: '背景 · 近代宣教运动：福音怎样传到世界各地', en: "Background · The modern missionary movement: how the gospel reached the world" } },
  ],
  'deeper/440-common-grace': [
    { id: 'deeper/19-sovereignty-and-choice', reason: { zh: '接着读 · 神的主权和人的选择', en: "Next · God's sovereignty and human choice" } },
    { id: 'curious/116-lystra', reason: { zh: '背景 · 路司得：被当作神，又被石头打', en: "Background · Lystra: hailed as gods, then stoned" } },
    { id: 'new/18-work-and-study', reason: { zh: '动手做 · 工作和学业也是事奉', en: "Try it · Work and study are service too" } },
    { id: 'seeking/07-are-all-religions-the-same', reason: { zh: '相关问题 · 所有宗教不都差不多吗？', en: "Related question · Aren't all religions basically the same?" } },
  ],
  'seeking/79-confucius-and-jesus': [
    { id: 'seeking/26-why-so-many-denominations', reason: { zh: '接着读 · 基督教为什么有那么多宗派？', en: "Next · Why are there so many Christian denominations?" } },
    { id: 'new/58-honouring-parents', reason: { zh: '相关一课 · 孝敬父母：成年以后怎样尊敬和照顾父母', en: "Related lesson · Honouring parents: respecting and caring for them as an adult" } },
    { id: 'deeper/420-conscience', reason: { zh: '读深一点 · 良心：心里的是非之心，可以信靠到什么程度？', en: "Going deeper · Conscience: the inner sense of right and wrong, and how far to trust it" } },
    { id: 'deeper/112-christianity-in-china-before-1807', reason: { zh: '背景 · 福音最早来到中国：从唐朝景教到利玛窦（635–1807）', en: "Background · The gospel's earliest arrivals in China: from the Tang dynasty to Matteo Ricci (635–1807)" } },
  ],
  'seeking/80-buddhism-and-suffering': [
    { id: 'seeking/74-is-god-punishing-me', reason: { zh: '接着读 · 遇到不好的事，是不是神在惩罚我？', en: "Next · When bad things happen, is God punishing me?" } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难？', en: "Related question · If God is good, why is there suffering?" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
  ],
  'deeper/441-leviticus-16': [
    { id: 'deeper/74-guide-leviticus', reason: { zh: '背景 · 逐卷导读：利未记', en: "Background · Book guide: Leviticus" } },
    { id: 'seeking/38-why-animal-sacrifices', reason: { zh: '相关问题 · 旧约为什么要杀动物献祭？', en: "Related question · Why did the Old Testament require animal sacrifices?" } },
    { id: 'deeper/99-the-lamb-thread', reason: { zh: '读深一点 · 羔羊主线：从亚伯的献祭到启示录的羔羊', en: "Going deeper · The lamb thread: from Abel's offering to the Lamb of Revelation" } },
    { id: 'deeper/385-the-ark-thread', reason: { zh: '相关一课 · 约柜的主线：从施恩座到“在他殿中现出他的约柜”', en: "Related lesson · The ark thread: from the mercy seat to “the ark of the Lord's covenant was seen in his temple”" } },
    { id: 'deeper/547-leviticus-19', reason: { zh: '接着读 · 读利未记 19 章：你们要圣洁，要爱人如己', en: "Next · Reading Leviticus 19: be holy; love your neighbor as yourself" } },
  ],
  'deeper/442-numbers-6': [
    { id: 'deeper/97-guide-numbers', reason: { zh: '背景 · 逐卷导读：民数记', en: "Background · Book guide: Numbers" } },
    { id: 'deeper/382-priests-and-levites', reason: { zh: '背景 · 祭司和利未人：会幕和圣殿里的服事', en: "Background · Priests and Levites: serving in the tabernacle and the temple" } },
    { id: 'deeper/414-leading-a-gathering', reason: { zh: '动手做 · 怎样主持一次聚会：预备、次序和祝福', en: "Try it · How to lead a gathering: preparation, order, and blessing" } },
    { id: 'deeper/545-numbers-13-14', reason: { zh: '接着读 · 读民数记 13–14 章：十二个探子和迦勒的另一个心志', en: "Next · Reading Numbers 13–14: the twelve spies and Caleb's different spirit" } },
  ],
  'deeper/443-ezekiel-34': [
    { id: 'deeper/399-ezekiel-36', reason: { zh: '接着读 · 读以西结书 36 章：我要赐给你们一个新心，将新灵放在你们里面', en: "Next · Reading Ezekiel 36: I will give you a new heart and put a new spirit within you" } },
    { id: 'deeper/100-the-shepherd-thread', reason: { zh: '读深一点 · 牧人主线：从“耶和华是我的牧者”到“好牧人”', en: "Going deeper · The shepherd thread: from “Yahweh is my shepherd” to “the good shepherd”" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关一课 · 在教会里受了伤怎么办？', en: "Related lesson · What if you have been hurt in church?" } },
    { id: 'deeper/397-the-character-of-leaders', reason: { zh: '相关一课 · 带领者的品格：提摩太前书 3 章和提多书 1 章', en: "Related lesson · The character of leaders: 1 Timothy 3 and Titus 1" } },
    { id: 'curious/67-ezekiel', reason: { zh: '背景 · 以西结：被掳之地的异象和枯骨复活', en: "Background · Ezekiel: visions in exile and dry bones that live" } },
  ],
  'deeper/444-amos-5': [
    { id: 'curious/64-amos-and-micah', reason: { zh: '背景 · 阿摩司和弥迦：神向你所要的是什么', en: "Background · Amos and Micah: what God requires of you" } },
    { id: 'deeper/196-the-city-gate', reason: { zh: '背景 · 城门：审判、买卖和聚会的地方', en: "Background · The city gate: a place of justice, trade, and gathering" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '读深一点 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Going deeper · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'deeper/519-jonah-4', reason: { zh: '接着读 · 读约拿书 4 章：我岂能不爱惜呢？', en: "Next · Reading Jonah 4: should I not be concerned?" } },
  ],
  'deeper/445-isaiah-11': [
    { id: 'deeper/130-the-anointed-thread', reason: { zh: '读深一点 · 受膏者的主线：祭司、君王、先知和“基督”', en: "Going deeper · The anointed thread: priest, king, prophet, and “Christ”" } },
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '相关一课 · 故事的结局：新天新地', en: "Related lesson · How the story ends: a new heaven and a new earth" } },
    { id: 'deeper/472-isaiah-25-26', reason: { zh: '接着读 · 读以赛亚书 25–26 章：山上的筵席，坚心倚赖你的', en: "Next · Reading Isaiah 25–26: a feast on the mountain, and perfect peace" } },
  ],
  'deeper/446-isaiah-42': [
    { id: 'deeper/297-isaiah-43', reason: { zh: '接着读 · 读以赛亚书 43 章：你从水中经过，我必与你同在', en: "Next · Reading Isaiah 43: when you pass through the waters, I will be with you" } },
    { id: 'deeper/421-isaiah-53', reason: { zh: '读深一点 · 读以赛亚书 53 章：他为我们的过犯受害', en: "Going deeper · Reading Isaiah 53: he was pierced for our transgressions" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
  ],
  'deeper/447-jeremiah-17': [
    { id: 'curious/46-jeremiah', reason: { zh: '背景 · 耶利米：流泪的先知和新约的应许', en: "Background · Jeremiah: the weeping prophet and the promise of a new covenant" } },
    { id: 'deeper/260-psalm-1', reason: { zh: '相关一课 · 读诗篇 1 篇：两条道路，一棵栽在溪水旁的树', en: "Related lesson · Reading Psalm 1: two ways, and a tree planted by streams of water" } },
    { id: 'deeper/287-the-heart-thread', reason: { zh: '读深一点 · 心的主线：从“石心”到“写在心上”', en: "Going deeper · The heart thread: from “the stony heart” to “written in their heart”" } },
    { id: 'deeper/484-jeremiah-18', reason: { zh: '接着读 · 读耶利米书 18 章：泥在窑匠的手中', en: "Next · Reading Jeremiah 18: clay in the potter's hand" } },
  ],
  'deeper/448-malachi-3': [
    { id: 'deeper/38-reading-the-gospels', reason: { zh: '接着读 · 怎样读四福音', en: "Next · How to read the four Gospels" } },
    { id: 'curious/81-haggai-zechariah-malachi', reason: { zh: '背景 · 哈该、撒迦利亚和玛拉基：归回以后的三位先知', en: "Background · Haggai, Zechariah, and Malachi: three prophets after the return" } },
    { id: 'deeper/61-the-prosperity-gospel', reason: { zh: '相关问题 · 成功神学：信心会带来健康和财富吗？', en: "Related question · The prosperity gospel: does faith bring health and wealth?" } },
    { id: 'deeper/356-the-faithfulness-of-god', reason: { zh: '读深一点 · 神的信实：他应许的，一句也没有落空', en: "Going deeper · The faithfulness of God: not one of his promises has failed" } },
  ],
  'deeper/449-acts-4': [
    { id: 'curious/146-the-beautiful-gate', reason: { zh: '背景 · 美门口的瘸腿人：“只把我所有的给你”', en: "Background · The lame man at the Beautiful Gate: “what I have, that I give you”" } },
    { id: 'seeking/44-those-who-never-heard', reason: { zh: '相关问题 · 从来没有听过福音的人会怎样？', en: "Related question · What about people who never heard the gospel?" } },
    { id: 'curious/55-barnabas', reason: { zh: '相关一课 · 巴拿巴：劝慰子', en: "Related lesson · Barnabas: the son of encouragement" } },
    { id: 'deeper/372-psalm-2', reason: { zh: '读深一点 · 读诗篇 2 篇：外邦为什么争闹？你是我的儿子', en: "Going deeper · Reading Psalm 2: why do the nations rage? You are my Son" } },
    { id: 'deeper/468-acts-9', reason: { zh: '接着读 · 读使徒行传 9 章：扫罗遇见主，亚拿尼亚和巴拿巴接纳他', en: "Next · Reading Acts 9: Saul meets the Lord, and Ananias and Barnabas take him in" } },
  ],
  'deeper/450-2-corinthians-1': [
    { id: 'deeper/88-guide-2-corinthians', reason: { zh: '背景 · 逐卷导读：哥林多后书', en: "Background · Book guide: 2 Corinthians" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'deeper/492-2-corinthians-3', reason: { zh: '接着读 · 读哥林多后书 3 章：新约的执事，荣上加荣', en: "Next · Reading 2 Corinthians 3: ministers of a new covenant, from glory to glory" } },
  ],
  'deeper/451-1-john-1': [
    { id: 'deeper/82-guide-1-john', reason: { zh: '背景 · 逐卷导读：约翰一书', en: "Background · Book guide: 1 John" } },
    { id: 'deeper/147-confession-across-traditions', reason: { zh: '读深一点 · 认罪：各传统怎样做', en: "Going deeper · Confession: how the traditions practise it" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '相关一课 · 已经认罪了，心里还是不安的时候', en: "Related lesson · When guilt lingers after confession" } },
    { id: 'deeper/461-1-john-2', reason: { zh: '接着读 · 读约翰一书 2 章：照主所行的去行，不要爱世界', en: "Next · Reading 1 John 2: walk as he walked, do not love the world" } },
  ],
  'deeper/452-titus-2-3': [
    { id: 'deeper/363-hebrews-1-2', reason: { zh: '接着读 · 读希伯来书 1–2 章：神借着他儿子晓谕我们', en: "Next · Reading Hebrews 1–2: God has spoken to us by his Son" } },
    { id: 'deeper/84-guide-pastoral-epistles', reason: { zh: '背景 · 逐卷导读：提摩太前后书和提多书', en: "Background · Book guide: 1 and 2 Timothy and Titus" } },
    { id: 'seeking/12-grace', reason: { zh: '相关问题 · 恩典：为什么得救不能靠自己挣？', en: "Related question · Grace: why salvation can't be earned" } },
    { id: 'seeking/46-what-does-born-again-mean', reason: { zh: '相关问题 · “重生”是什么意思？', en: "Related question · What does “born again” mean?" } },
  ],
  'deeper/453-james-4': [
    { id: 'new/64-humility', reason: { zh: '相关一课 · 谦卑：看自己合乎中道', en: "Related lesson · Humility: thinking of yourself rightly" } },
    { id: 'new/119-judging-others', reason: { zh: '相关一课 · 论断人的时候：先去掉自己眼中的梁木', en: "Related lesson · When we judge others: first remove the beam from your own eye" } },
    { id: 'new/19-making-decisions', reason: { zh: '动手做 · 怎样做决定：寻求神的带领', en: "Try it · Making decisions: seeking God's leading" } },
    { id: 'deeper/456-james-5', reason: { zh: '接着读 · 读雅各书 5 章：忍耐等候主来，出于信心的祈祷', en: "Next · Reading James 5: patient waiting for the Lord, and the prayer of faith" } },
  ],
  'deeper/454-1-peter-2': [
    { id: 'deeper/341-the-stone-thread', reason: { zh: '读深一点 · 石头和磐石的主线：从伯特利的柱子到“活石”', en: "Going deeper · The stone thread: from the pillar at Bethel to “living stones”" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '相关一课 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Related lesson · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
    { id: 'seeking/36-the-bible-and-slavery', reason: { zh: '相关问题 · 圣经支持奴隶制吗？', en: "Related question · Does the Bible support slavery?" } },
    { id: 'deeper/439-the-mission-of-the-church', reason: { zh: '相关一课 · 教会的使命：敬拜、作门徒、作见证和服事', en: "Related lesson · The mission of the church: worship, discipleship, witness, and service" } },
    { id: 'deeper/498-1-peter-3', reason: { zh: '接着读 · 读彼得前书 3 章：常作准备，回答心中盼望的缘由', en: "Next · Reading 1 Peter 3: always ready to give a reason for your hope" } },
  ],
  'deeper/455-hebrews-13': [
    { id: 'deeper/223-james-1', reason: { zh: '接着读 · 读雅各书 1 章：在试炼中喜乐，要行道', en: "Next · Reading James 1: joy in trials, and doing the word" } },
    { id: 'new/49-hospitality', reason: { zh: '动手做 · 接待：打开家门和饭桌', en: "Try it · Hospitality: opening your door and your table" } },
    { id: 'new/45-contentment', reason: { zh: '相关一课 · 知足：不再和别人比', en: "Related lesson · Contentment: no longer comparing" } },
    { id: 'deeper/443-ezekiel-34', reason: { zh: '相关一课 · 读以西结书 34 章：祸哉，只知牧养自己的牧人；我必亲自寻找我的羊', en: "Related lesson · Reading Ezekiel 34: woe to the shepherds who feed themselves; I myself will seek my sheep" } },
  ],
  'deeper/456-james-5': [
    { id: 'deeper/239-1-peter-1', reason: { zh: '接着读 · 读彼得前书 1 章：活泼的盼望，在世寄居', en: "Next · Reading 1 Peter 1: a living hope for those living as foreigners" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
    { id: 'seeking/67-why-not-heal-everyone', reason: { zh: '相关问题 · 神既然能医治，为什么没有医好每一个人？', en: "Related question · If God can heal, why doesn't he heal everyone?" } },
    { id: 'deeper/401-employers-and-workers', reason: { zh: '相关一课 · 雇主和员工：按时给工价，从心里做工', en: "Related lesson · Employers and workers: pay wages on time, work from the heart" } },
  ],
  'deeper/457-1-peter-4': [
    { id: 'deeper/380-1-peter-5', reason: { zh: '接着读 · 读彼得前书 5 章：牧养群羊，将一切忧虑卸给神', en: "Next · Reading 1 Peter 5: shepherd the flock; cast all your worries on him" } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 恩赐和服事：每个人都有用处', en: "Try it · Gifts and serving: everyone has a part" } },
    { id: 'new/124-when-mocked-for-faith', reason: { zh: '相关一课 · 因为信仰被人取笑的时候', en: "Related lesson · When you are mocked for your faith" } },
  ],
  'deeper/458-2-peter-1': [
    { id: 'deeper/95-guide-2-peter-jude', reason: { zh: '背景 · 逐卷导读：彼得后书和犹大书', en: "Background · Book guide: 2 Peter and Jude" } },
    { id: 'new/25-growing-in-character', reason: { zh: '相关一课 · 品格的成长：圣灵所结的果子', en: "Related lesson · Growing in character: the fruit of the Spirit" } },
    { id: 'deeper/324-the-seven-virtues', reason: { zh: '读深一点 · 七德：四种枢德和信、望、爱', en: "Going deeper · The seven virtues: four cardinal virtues and faith, hope, and love" } },
    { id: 'new/15-assurance', reason: { zh: '相关问题 · 我怎么知道自己得救了？', en: "Related question · How can I know that I am saved?" } },
    { id: 'curious/50-the-transfiguration', reason: { zh: '相关一课 · 登山变像：三个门徒看见的荣耀', en: "Related lesson · The transfiguration: the glory three disciples saw" } },
    { id: 'deeper/29-scripture-inspiration-and-canon', reason: { zh: '读深一点 · 圣经的默示、权威和正典：各传统怎样看', en: "Going deeper · Inspiration, authority, and canon: how the traditions see Scripture" } },
    { id: 'deeper/459-2-peter-3', reason: { zh: '接着读 · 读彼得后书 3 章：主看一日如千年', en: "Next · Reading 2 Peter 3: with the Lord one day is as a thousand years" } },
  ],
  'deeper/459-2-peter-3': [
    { id: 'deeper/95-guide-2-peter-jude', reason: { zh: '背景 · 逐卷导读：彼得后书和犹大书', en: "Background · Book guide: 2 Peter and Jude" } },
    { id: 'curious/15-new-heaven-new-earth', reason: { zh: '相关一课 · 故事的结局：新天新地', en: "Related lesson · How the story ends: a new heaven and a new earth" } },
    { id: 'curious/83-matthew-25', reason: { zh: '相关一课 · 等候主再来的三个比喻：十个童女、按才受托、绵羊和山羊', en: "Related lesson · Three parables about waiting for the Lord: the ten virgins, the talents, and the sheep and goats" } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '相关问题 · “悔改”是什么意思？', en: "Related question · What does “repent” mean?" } },
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '读深一点 · 基督再来和“千禧年”：几种末世观', en: "Going deeper · The return of Christ and the “millennium”: views of the end" } },
    { id: 'deeper/460-jude', reason: { zh: '接着读 · 读犹大书：为真道竭力争辩，在神的爱中保守自己', en: "Next · Reading Jude: contend for the faith, keep yourselves in God's love" } },
  ],
  'deeper/460-jude': [
    { id: 'deeper/451-1-john-1', reason: { zh: '接着读 · 读约翰一书 1 章：神就是光；我们若认自己的罪', en: "Next · Reading 1 John 1: God is light; if we confess our sins" } },
    { id: 'deeper/95-guide-2-peter-jude', reason: { zh: '背景 · 逐卷导读：彼得后书和犹大书', en: "Background · Book guide: 2 Peter and Jude" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
    { id: 'new/07-doubt-and-temptation', reason: { zh: '相关问题 · 有疑惑、受试探的时候', en: "Related question · When doubts and temptations come" } },
    { id: 'curious/82-balaam', reason: { zh: '相关一课 · 巴兰和他的驴：想咒诅，却说出了祝福', en: "Related lesson · Balaam and his donkey: hired to curse, he spoke blessing" } },
    { id: 'curious/171-korah', reason: { zh: '相关一课 · 可拉的背叛，和后来写诗的可拉后裔', en: "Related lesson · Korah's rebellion, and the sons of Korah who later wrote psalms" } },
  ],
  'deeper/461-1-john-2': [
    { id: 'deeper/362-1-john-3', reason: { zh: '接着读 · 读约翰一书 3 章：我们现在是神的儿女', en: "Next · Reading 1 John 3: now we are children of God" } },
    { id: 'deeper/82-guide-1-john', reason: { zh: '背景 · 逐卷导读：约翰一书', en: "Background · Book guide: 1 John" } },
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关问题 · 怎样分辨异端和有害的团体', en: "Related question · How to recognise false teaching and harmful groups" } },
    { id: 'deeper/241-john-15', reason: { zh: '相关一课 · 读约翰福音 15 章：我是葡萄树，你们是枝子', en: "Related lesson · Reading John 15: I am the vine, you are the branches" } },
    { id: 'new/17-money-and-giving', reason: { zh: '动手做 · 金钱和奉献', en: "Try it · Money and giving" } },
  ],
  'deeper/462-1-john-5': [
    { id: 'deeper/10-reading-revelation', reason: { zh: '接着读 · 怎样读启示录', en: "Next · How to read Revelation" } },
    { id: 'deeper/82-guide-1-john', reason: { zh: '背景 · 逐卷导读：约翰一书', en: "Background · Book guide: 1 John" } },
    { id: 'new/15-assurance', reason: { zh: '相关问题 · 我怎么知道自己得救了？', en: "Related question · How can I know that I am saved?" } },
    { id: 'seeking/39-the-unforgivable-sin', reason: { zh: '相关问题 · 什么是“不得赦免的罪”？我会不会犯了？', en: "Related question · What is the “unforgivable sin”? Could I have committed it?" } },
    { id: 'new/95-unanswered-prayer', reason: { zh: '相关一课 · 祷告好像没有回应的时候', en: "Related lesson · When prayer seems to go unanswered" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '相关一课 · 已经认罪了，心里还是不安的时候', en: "Related lesson · When guilt lingers after confession" } },
  ],
  'new/149-regret': [
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '相关一课 · 已经认罪了，心里还是不安的时候', en: "Related lesson · When guilt lingers after confession" } },
    { id: 'new/77-making-amends', reason: { zh: '动手做 · 我得罪了别人：认错、道歉和弥补', en: "Try it · When I have wronged someone: admitting it, apologising, and making amends" } },
    { id: 'curious/29-joseph', reason: { zh: '相关一课 · 约瑟：被卖的弟弟和神的安排', en: "Related lesson · Joseph: the brother who was sold, and God's purpose" } },
    { id: 'new/59-shame', reason: { zh: '相关一课 · 羞耻感：神怎样遮盖和医治', en: "Related lesson · Shame: how God covers and heals" } },
  ],
  'deeper/463-1-corinthians-15': [
    { id: 'deeper/450-2-corinthians-1', reason: { zh: '接着读 · 读哥林多后书 1 章：赐各样安慰的神', en: "Next · Reading 2 Corinthians 1: the God of all comfort" } },
    { id: 'deeper/67-guide-1-corinthians', reason: { zh: '背景 · 逐卷导读：哥林多前书', en: "Background · Book guide: 1 Corinthians" } },
    { id: 'seeking/09-did-jesus-rise', reason: { zh: '相关问题 · 耶稣真的复活了吗？历史学家怎样看证据', en: "Related question · Did Jesus really rise? How historians look at the evidence" } },
    { id: 'new/14-forgiveness-resurrection-and-life-everlasting', reason: { zh: '相关一课 · 我信罪得赦免，我信身体复活，我信永生', en: "Related lesson · I believe in the forgiveness of sins, the resurrection of the body, and the life everlasting" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/266-romans-5', reason: { zh: '读深一点 · 读罗马书 5 章：因信称义，就得与神相和', en: "Going deeper · Reading Romans 5: justified by faith, we have peace with God" } },
    { id: 'seeking/25-what-happens-after-death', reason: { zh: '相关问题 · 人死了以后会怎样？', en: "Related question · What happens after we die?" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
  ],
  'deeper/464-romans-4': [
    { id: 'deeper/266-romans-5', reason: { zh: '接着读 · 读罗马书 5 章：因信称义，就得与神相和', en: "Next · Reading Romans 5: justified by faith, we have peace with God" } },
    { id: 'deeper/402-genesis-15', reason: { zh: '背景 · 读创世记 15 章：亚伯兰信耶和华，耶和华就以此为他的义', en: "Background · Reading Genesis 15: Abram believed Yahweh, who credited it to him for righteousness" } },
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '相关一课 · 亚伯拉罕：一个家族和一个应许', en: "Related lesson · Abraham: one family and one promise" } },
    { id: 'seeking/12-grace', reason: { zh: '相关问题 · 恩典：为什么得救不能靠自己挣？', en: "Related question · Grace: why salvation can't be earned" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'deeper/211-psalm-32', reason: { zh: '相关一课 · 读诗篇 32 篇：得赦免其过的，这人是有福的', en: "Related lesson · Reading Psalm 32: blessed is he whose disobedience is forgiven" } },
  ],
  'deeper/465-romans-7': [
    { id: 'deeper/215-romans-8', reason: { zh: '接着读 · 读罗马书 8 章：没有定罪，也没有隔绝', en: "Next · Reading Romans 8: no condemnation, and no separation" } },
    { id: 'new/06-when-i-fail', reason: { zh: '相关问题 · 信主以后又犯错了，怎么办？', en: "Related question · What if I fail after coming to faith?" } },
    { id: 'new/37-the-ten-commandments', reason: { zh: '相关一课 · 十诫：神给蒙救之民的十句话', en: "Related lesson · The Ten Commandments: ten words for a rescued people" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
  ],
  'deeper/466-psalm-77': [
    { id: 'deeper/211-psalm-32', reason: { zh: '接着读 · 读诗篇 32 篇：得赦免其过的，这人是有福的', en: "Next · Reading Psalm 32: blessed is he whose disobedience is forgiven" } },
    { id: 'deeper/413-exodus-14-15', reason: { zh: '背景 · 读出埃及记 14–15 章：过红海和摩西的歌', en: "Background · Reading Exodus 14–15: crossing the sea and the song of Moses" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'deeper/210-psalms-42-43', reason: { zh: '相关一课 · 读诗篇 42–43 篇：我的心哪，你为何忧闷？', en: "Related lesson · Reading Psalms 42–43: why are you in despair, my soul?" } },
    { id: 'deeper/398-psalm-13', reason: { zh: '相关一课 · 读诗篇 13 篇：耶和华啊，你忘记我要到几时呢？', en: "Related lesson · Reading Psalm 13: How long, Yahweh? Will you forget me forever?" } },
  ],
  'deeper/467-isaiah-49': [
    { id: 'deeper/421-isaiah-53', reason: { zh: '接着读 · 读以赛亚书 53 章：他为我们的过犯受害', en: "Next · Reading Isaiah 53: he was pierced for our transgressions" } },
    { id: 'deeper/446-isaiah-42', reason: { zh: '相关一课 · 读以赛亚书 42 章：压伤的芦苇，他不折断', en: "Related lesson · Reading Isaiah 42: a bruised reed he will not break" } },
    { id: 'seeking/51-isaiah-53', reason: { zh: '相关问题 · 以赛亚书 53 章说的是谁？', en: "Related question · Who is Isaiah 53 about?" } },
    { id: 'new/145-when-rejected', reason: { zh: '相关一课 · 被拒绝的时候：“我父母离弃我，耶和华必收留我”', en: "Related lesson · When you are rejected: “When my father and my mother forsake me, then Yahweh will take me up”" } },
    { id: 'new/55-loneliness', reason: { zh: '相关一课 · 孤单的时候', en: "Related lesson · When you feel lonely" } },
  ],
  'deeper/468-acts-9': [
    { id: 'curious/24-paul', reason: { zh: '背景 · 保罗：从逼迫教会的人到使徒', en: "Background · Paul: from persecutor of the church to apostle" } },
    { id: 'curious/55-barnabas', reason: { zh: '相关一课 · 巴拿巴：劝慰子', en: "Related lesson · Barnabas: the son of encouragement" } },
    { id: 'curious/111-paul-before-agrippa', reason: { zh: '相关一课 · 保罗在亚基帕王面前：讲自己遇见基督的经过', en: "Related lesson · Paul before King Agrippa: telling how he met Christ" } },
    { id: 'deeper/533-acts-10', reason: { zh: '接着读 · 读使徒行传 10 章：神是不偏待人', en: "Next · Reading Acts 10: God shows no favoritism" } },
  ],
  'deeper/469-hebrews-10': [
    { id: 'deeper/220-hebrews-11', reason: { zh: '接着读 · 读希伯来书 11 章：信就是所望之事的实底', en: "Next · Reading Hebrews 11: faith is assurance of things hoped for" } },
    { id: 'new/140-hebrews-part-2', reason: { zh: '背景 · 希伯来书（二）：更美的大祭司，一次永远的献祭（7–10 章）', en: "Background · Hebrews (2): A better high priest; a once-for-all sacrifice (chapters 7–10)" } },
    { id: 'deeper/441-leviticus-16', reason: { zh: '相关一课 · 读利未记 16 章：赎罪日和两只山羊', en: "Related lesson · Reading Leviticus 16: the Day of Atonement and the two goats" } },
    { id: 'new/28-why-gather-every-week', reason: { zh: '动手做 · 为什么每周聚会：主日崇拜里有什么', en: "Try it · Why gather every week: what happens in Sunday worship" } },
    { id: 'seeking/39-the-unforgivable-sin', reason: { zh: '相关问题 · 什么是“不得赦免的罪”？我会不会犯了？', en: "Related question · What is the “unforgivable sin”? Could I have committed it?" } },
    { id: 'deeper/232-jeremiah-31', reason: { zh: '相关一课 · 读耶利米书 31 章：我以永远的爱爱你，要另立新约', en: "Related lesson · Reading Jeremiah 31: an everlasting love and a new covenant" } },
  ],
  'deeper/470-luke-1': [
    { id: 'deeper/387-luke-2', reason: { zh: '接着读 · 读路加福音 2 章：马槽、牧羊人、西面和殿里的少年耶稣', en: "Next · Reading Luke 2: the manger, the shepherds, Simeon, and the boy Jesus in the temple" } },
    { id: 'deeper/69-guide-luke', reason: { zh: '背景 · 逐卷导读：路加福音', en: "Background · Book guide: Luke" } },
    { id: 'curious/99-zechariah-and-elizabeth', reason: { zh: '相关一课 · 撒迦利亚和伊利莎白：年老的祭司夫妇', en: "Related lesson · Zechariah and Elizabeth: an elderly priest and his wife" } },
    { id: 'seeking/42-the-virgin-birth', reason: { zh: '相关问题 · 童女怀孕：圣经怎样说，学者怎样争论？', en: "Related question · The virgin birth: what Scripture says and what scholars debate" } },
    { id: 'curious/129-hannah', reason: { zh: '相关一课 · 哈拿：在耶和华面前倾心吐意', en: "Related lesson · Hannah: pouring out her soul before Yahweh" } },
    { id: 'curious/16-the-birth-of-jesus', reason: { zh: '相关一课 · 耶稣的降生：圣诞节在纪念什么？', en: "Related lesson · The birth of Jesus: what does Christmas remember?" } },
  ],
  'deeper/471-jeremiah-1': [
    { id: 'deeper/447-jeremiah-17', reason: { zh: '接着读 · 读耶利米书 17 章：栽于水旁的树，和比万物都诡诈的心', en: "Next · Reading Jeremiah 17: a tree planted by the waters, and a heart deceitful above all things" } },
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '背景 · 逐卷导读：耶利米书', en: "Background · Book guide: Jeremiah" } },
    { id: 'curious/46-jeremiah', reason: { zh: '相关一课 · 耶利米：流泪的先知和新约的应许', en: "Related lesson · Jeremiah: the weeping prophet and the promise of a new covenant" } },
    { id: 'deeper/206-psalm-139', reason: { zh: '相关一课 · 读诗篇 139 篇：你已经鉴察我，认识我', en: "Related lesson · Reading Psalm 139: you have searched me, and you know me" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
  ],
  'deeper/472-isaiah-25-26': [
    { id: 'deeper/24-guide-isaiah', reason: { zh: '背景 · 逐卷导读：以赛亚书', en: "Background · Book guide: Isaiah" } },
    { id: 'curious/161-the-great-banquet', reason: { zh: '相关一课 · 大筵席的比喻：“请来吧！样样都齐备了”', en: "Related lesson · The parable of the great banquet: “Come, for everything is ready now”" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '相关一课 · 忧虑的时候', en: "Related lesson · When you are anxious" } },
    { id: 'deeper/463-1-corinthians-15', reason: { zh: '读深一点 · 读哥林多前书 15 章：基督已经从死里复活', en: "Going deeper · Reading 1 Corinthians 15: Christ has been raised from the dead" } },
    { id: 'deeper/518-isaiah-35', reason: { zh: '接着读 · 读以赛亚书 35 章：旷野开花，圣路上的归回', en: "Next · Reading Isaiah 35: the desert in bloom, the return on the Holy Way" } },
  ],
  'deeper/473-matthew-18': [
    { id: 'deeper/71-guide-matthew', reason: { zh: '背景 · 逐卷导读：马太福音', en: "Background · Book guide: Matthew" } },
    { id: 'new/16-forgiving-others', reason: { zh: '相关一课 · 饶恕得罪我的人', en: "Related lesson · Forgiving those who wrong me" } },
    { id: 'new/38-conflict-in-church', reason: { zh: '动手做 · 教会里有矛盾的时候', en: "Try it · When there is conflict in the church" } },
    { id: 'new/48-hurt-in-church', reason: { zh: '相关问题 · 在教会里受了伤怎么办？', en: "Related question · What if you have been hurt in church?" } },
    { id: 'curious/112-two-parables-of-grace', reason: { zh: '相关一课 · 葡萄园的工人和不饶恕人的仆人：两个讲恩典的比喻', en: "Related lesson · The vineyard workers and the unforgiving servant: two parables of grace" } },
    { id: 'deeper/369-luke-15', reason: { zh: '相关一课 · 读路加福音 15 章：失羊、失钱、失儿子，天上的欢喜', en: "Related lesson · Reading Luke 15: the lost sheep, the lost coin, the lost son, and joy in heaven" } },
    { id: 'deeper/512-matthew-25', reason: { zh: '接着读 · 读马太福音 25 章：警醒、忠心，做在最小的一个身上', en: "Next · Reading Matthew 25: watchful, faithful, done to the least of these" } },
  ],
  'deeper/474-mark-1': [
    { id: 'deeper/25-guide-mark', reason: { zh: '背景 · 逐卷导读：马可福音和“对观福音”', en: "Background · Book guide: Mark and the Synoptic Gospels" } },
    { id: 'new/21-mark-1-who-is-this', reason: { zh: '相关一课 · 马可福音（一）：这到底是谁？（1:1–8:26）', en: "Related lesson · Mark (1): Who then is this? (1:1–8:26)" } },
    { id: 'curious/151-a-day-in-capernaum', reason: { zh: '相关一课 · 迦百农的一天：打鱼的人、会堂、彼得的岳母和清早的祷告', en: "Related lesson · A day in Capernaum: fishermen, the synagogue, Peter's mother-in-law, and prayer before dawn" } },
    { id: 'seeking/30-what-is-repentance', reason: { zh: '相关问题 · “悔改”是什么意思？', en: "Related question · What does “repent” mean?" } },
    { id: 'curious/49-temptation-in-the-wilderness', reason: { zh: '相关一课 · 旷野四十天：耶稣受试探', en: "Related lesson · Forty days in the wilderness: the temptation of Jesus" } },
    { id: 'deeper/521-mark-10', reason: { zh: '接着读 · 读马可福音 10 章：小孩子、富有的人和人子来服事人', en: "Next · Reading Mark 10: little children, a rich man, and the Son of Man who came to serve" } },
  ],
  'deeper/475-john-16': [
    { id: 'deeper/216-john-17', reason: { zh: '接着读 · 读约翰福音 17 章：耶稣为门徒，也为我们祷告', en: "Next · Reading John 17: Jesus prays for his disciples, and for us" } },
    { id: 'new/08-i-believe-in-the-holy-spirit', reason: { zh: '相关一课 · 我信圣灵', en: "Related lesson · I believe in the Holy Spirit" } },
    { id: 'new/83-joy', reason: { zh: '相关一课 · 喜乐：在难处中也能喜乐吗？', en: "Related lesson · Joy: can we rejoice even in hard times?" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
    { id: 'deeper/288-john-14', reason: { zh: '背景 · 读约翰福音 14 章：你们心里不要忧愁', en: "Background · Reading John 14: don't let your heart be troubled" } },
  ],
  'deeper/476-2-timothy-1': [
    { id: 'new/138-2-timothy', reason: { zh: '背景 · 提摩太后书：在恩典上刚强，美好的仗已经打过（1–4 章）', en: "Background · 2 Timothy: be strong in grace; the good fight fought (chapters 1–4)" } },
    { id: 'curious/66-timothy', reason: { zh: '相关一课 · 提摩太：年轻的同工', en: "Related lesson · Timothy: a young co-worker" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'new/99-being-a-parent', reason: { zh: '相关一课 · 做父母的时候：爱、教导和交托', en: "Related lesson · When you are a parent: love, teaching, and entrusting" } },
    { id: 'curious/102-pauls-co-workers', reason: { zh: '相关一课 · 保罗身边的同工：以巴弗提、以巴弗、阿尼色弗、马可和底马', en: "Related lesson · Paul's co-workers: Epaphroditus, Epaphras, Onesiphorus, Mark, and Demas" } },
    { id: 'deeper/501-2-timothy-2', reason: { zh: '接着读 · 读提摩太后书 2 章：在恩典上刚强，作无愧的工人', en: "Next · Reading 2 Timothy 2: strong in grace, a workman unashamed" } },
  ],
  'deeper/477-genesis-28': [
    { id: 'curious/39-jacob', reason: { zh: '背景 · 雅各：抓住脚跟的人，后来叫以色列', en: "Background · Jacob: the heel-grabber who became Israel" } },
    { id: 'deeper/341-the-stone-thread', reason: { zh: '读深一点 · 石头和磐石的主线：从伯特利的柱子到“活石”', en: "Going deeper · The stone thread: from the pillar at Bethel to “living stones”" } },
    { id: 'new/81-far-from-home', reason: { zh: '相关一课 · 离家在外：在异乡跟随耶稣', en: "Related lesson · Far from home: following Jesus in a new place" } },
    { id: 'deeper/254-john-1', reason: { zh: '相关一课 · 读约翰福音 1 章：太初有道，道成了肉身', en: "Related lesson · Reading John 1: in the beginning was the Word, and the Word became flesh" } },
    { id: 'deeper/530-genesis-32', reason: { zh: '接着读 · 读创世记 32 章：雅各在毗努伊勒摔跤', en: "Next · Reading Genesis 32: Jacob wrestles at Peniel" } },
  ],
  'deeper/478-zechariah-4': [
    { id: 'deeper/448-malachi-3', reason: { zh: '接着读 · 读玛拉基书 3 章：炼金之人的火和我是不改变的', en: "Next · Reading Malachi 3: the refiner's fire and “I, Yahweh, don’t change”" } },
    { id: 'curious/81-haggai-zechariah-malachi', reason: { zh: '背景 · 哈该、撒迦利亚和玛拉基：归回以后的三位先知', en: "Background · Haggai, Zechariah, and Malachi: three prophets after the return" } },
    { id: 'curious/48-the-return', reason: { zh: '相关一课 · 回到耶路撒冷：重建圣殿、城墙和信仰', en: "Related lesson · Returning to Jerusalem: rebuilding the temple, the walls, and faith" } },
    { id: 'deeper/319-lamps-in-the-bible', reason: { zh: '读深一点 · 圣经里的灯：橄榄油、灯台和夜里不灭的灯', en: "Going deeper · Lamps in the Bible: olive oil, lampstands, and lamps that burn through the night" } },
    { id: 'new/08-i-believe-in-the-holy-spirit', reason: { zh: '相关一课 · 我信圣灵', en: "Related lesson · I believe in the Holy Spirit" } },
  ],
  'deeper/479-ecclesiastes-12': [
    { id: 'deeper/08-reading-the-prophets', reason: { zh: '接着读 · 怎样读先知书', en: "Next · How to read the prophets" } },
    { id: 'deeper/93-guide-ecclesiastes', reason: { zh: '背景 · 逐卷导读：传道书', en: "Background · Book guide: Ecclesiastes" } },
    { id: 'new/89-growing-old', reason: { zh: '相关一课 · 年老的时候：神说“我仍怀搋”', en: "Related lesson · Growing old: God says, “I will carry you”" } },
    { id: 'seeking/31-what-is-life-for', reason: { zh: '相关问题 · 人活着是为了什么？', en: "Related question · What is life for?" } },
    { id: 'new/70-using-time', reason: { zh: '动手做 · 爱惜光阴：勤劳，也不被忙碌吞没', en: "Try it · Making the most of time: diligent, without being swallowed by busyness" } },
  ],
  'deeper/480-daniel-3': [
    { id: 'deeper/64-guide-daniel', reason: { zh: '背景 · 逐卷导读：但以理书', en: "Background · Book guide: Daniel" } },
    { id: 'curious/30-daniel', reason: { zh: '相关一课 · 但以理：在异乡忠心的人', en: "Related lesson · Daniel: faithful in a foreign land" } },
    { id: 'new/124-when-mocked-for-faith', reason: { zh: '相关一课 · 因为信仰被人取笑的时候', en: "Related lesson · When you are mocked for your faith" } },
    { id: 'deeper/220-hebrews-11', reason: { zh: '读深一点 · 读希伯来书 11 章：信就是所望之事的实底', en: "Going deeper · Reading Hebrews 11: faith is assurance of things hoped for" } },
    { id: 'deeper/528-daniel-6', reason: { zh: '接着读 · 读但以理书 6 章：狮子坑里的但以理', en: "Next · Reading Daniel 6: Daniel in the lions' den" } },
  ],
  'deeper/481-micah-7': [
    { id: 'deeper/235-habakkuk-3', reason: { zh: '接着读 · 读哈巴谷书 3 章：虽然无花果树不发旺', en: "Next · Reading Habakkuk 3: though the fig tree does not flourish" } },
    { id: 'curious/64-amos-and-micah', reason: { zh: '背景 · 阿摩司和弥迦：神向你所要的是什么', en: "Background · Amos and Micah: what God requires of you" } },
    { id: 'new/148-only-believer-at-home', reason: { zh: '相关一课 · 家里只有我信主的时候：爱、尊重和耐心等候', en: "Related lesson · When you are the only believer at home: love, respect, and patient waiting" } },
    { id: 'new/96-when-guilt-lingers', reason: { zh: '相关一课 · 已经认罪了，心里还是不安的时候', en: "Related lesson · When guilt lingers after confession" } },
    { id: 'new/65-waiting-on-god', reason: { zh: '相关一课 · 等候神：还没有答案的时候', en: "Related lesson · Waiting on God: when the answer has not come" } },
  ],
  'deeper/482-psalm-56': [
    { id: 'deeper/210-psalms-42-43', reason: { zh: '接着读 · 读诗篇 42–43 篇：我的心哪，你为何忧闷？', en: "Next · Reading Psalms 42–43: why are you in despair, my soul?" } },
    { id: 'curious/154-david-spares-saul', reason: { zh: '背景 · 大卫在洞里：饶了要杀他的扫罗', en: "Background · David in the cave: sparing the king who wanted him dead" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'new/30-worry-and-anxiety', reason: { zh: '相关一课 · 忧虑的时候', en: "Related lesson · When you are anxious" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '相关一课 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Related lesson · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
  ],
  'deeper/483-isaiah-41': [
    { id: 'deeper/446-isaiah-42', reason: { zh: '接着读 · 读以赛亚书 42 章：压伤的芦苇，他不折断', en: "Next · Reading Isaiah 42: a bruised reed he will not break" } },
    { id: 'curious/166-cyrus', reason: { zh: '背景 · 古列（塞鲁士）：神所膏的波斯王', en: "Background · Cyrus: the Persian king whom God called his anointed" } },
    { id: 'new/80-courage', reason: { zh: '相关一课 · 害怕的时候：“当刚强壮胆”', en: "Related lesson · When you are afraid: “Be strong and courageous”" } },
    { id: 'deeper/308-water-in-a-dry-land', reason: { zh: '读深一点 · 干旱之地的水：井、池子和秋雨春雨', en: "Going deeper · Water in a dry land: wells, cisterns, and the early and latter rain" } },
    { id: 'deeper/24-guide-isaiah', reason: { zh: '背景 · 逐卷导读：以赛亚书', en: "Background · Book guide: Isaiah" } },
  ],
  'deeper/484-jeremiah-18': [
    { id: 'deeper/329-jeremiah-29', reason: { zh: '接着读 · 读耶利米书 29 章：在异乡盖房、栽种，为那城求平安', en: "Next · Reading Jeremiah 29: build, plant, and seek the peace of the city" } },
    { id: 'seeking/78-does-god-change-his-mind', reason: { zh: '相关问题 · 圣经说神“后悔”，神会改变心意吗？', en: "Related question · The Bible says God “relented.” Does God change his mind?" } },
    { id: 'deeper/222-2-corinthians-4', reason: { zh: '相关一课 · 读哥林多后书 4 章：宝贝放在瓦器里', en: "Related lesson · Reading 2 Corinthians 4: treasure in clay vessels" } },
    { id: 'deeper/422-romans-9', reason: { zh: '读深一点 · 读罗马书 9 章：保罗的忧愁和神的怜悯', en: "Going deeper · Reading Romans 9: Paul's sorrow and God's mercy" } },
    { id: 'deeper/339-trades-in-the-bible', reason: { zh: '背景 · 圣经里的手艺和行业：木匠、制造帐棚的、窑匠和卖紫色布的', en: "Background · Trades in the Bible: carpenters, tentmakers, potters, and a seller of purple" } },
  ],
  'deeper/485-hosea-6': [
    { id: 'deeper/424-hosea-11', reason: { zh: '接着读 · 读何西阿书 11 章：以法莲哪，我怎能舍弃你？', en: "Next · Reading Hosea 11: how can I give you up, Ephraim?" } },
    { id: 'curious/57-hosea', reason: { zh: '背景 · 何西阿：不肯放手的爱', en: "Background · Hosea: a love that will not let go" } },
    { id: 'new/142-when-faith-grows-cold', reason: { zh: '相关一课 · 信心变冷淡的时候：回想、悔改，行起初所行的事', en: "Related lesson · When your faith grows cold: remember, repent, and do the first works" } },
    { id: 'deeper/77-guide-the-twelve', reason: { zh: '背景 · 逐卷导读：十二小先知书', en: "Background · Book guide: the Twelve Minor Prophets" } },
  ],
  'deeper/486-ezekiel-47': [
    { id: 'deeper/480-daniel-3', reason: { zh: '接着读 · 读但以理书 3 章：即或不然', en: "Next · Reading Daniel 3: but if not" } },
    { id: 'deeper/89-guide-ezekiel', reason: { zh: '背景 · 逐卷导读：以西结书', en: "Background · Book guide: Ezekiel" } },
    { id: 'deeper/122-the-water-thread', reason: { zh: '读深一点 · 水的主线：从“神的灵运行在水面上”到“生命水的河”', en: "Going deeper · The water thread: from “the Spirit hovering over the waters” to “a river of water of life”" } },
    { id: 'deeper/278-revelation-21-22', reason: { zh: '相关一课 · 读启示录 21–22 章：看哪，神的帐幕在人间', en: "Related lesson · Reading Revelation 21–22: behold, God's dwelling is with people" } },
    { id: 'deeper/260-psalm-1', reason: { zh: '相关一课 · 读诗篇 1 篇：两条道路，一棵栽在溪水旁的树', en: "Related lesson · Reading Psalm 1: two ways, and a tree planted by streams of water" } },
  ],
  'deeper/487-psalm-30': [
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'new/127-when-things-go-well', reason: { zh: '相关一课 · 日子顺利的时候：吃得饱足，不要忘记神', en: "Related lesson · When life goes well: full, and still remembering God" } },
    { id: 'deeper/489-psalm-31', reason: { zh: '接着读 · 读诗篇 31 篇：我将我的灵魂交在你手里', en: "Next · Reading Psalm 31: into your hand I commit my spirit" } },
  ],
  'deeper/488-psalm-116': [
    { id: 'deeper/417-psalm-104', reason: { zh: '接着读 · 读诗篇 104 篇：耶和华啊，你所造的何其多', en: "Next · Reading Psalm 104: Yahweh, how many are your works" } },
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/222-2-corinthians-4', reason: { zh: '相关一课 · 读哥林多后书 4 章：宝贝放在瓦器里', en: "Related lesson · Reading 2 Corinthians 4: treasure in clay vessels" } },
  ],
  'deeper/489-psalm-31': [
    { id: 'deeper/285-psalm-91', reason: { zh: '接着读 · 读诗篇 91 篇：住在至高者隐密处的', en: "Next · Reading Psalm 91: he who dwells in the secret place of the Most High" } },
    { id: 'curious/138-sayings-from-the-cross', reason: { zh: '相关一课 · 十字架上的七句话：从“父啊，赦免他们”到“成了”', en: "Related lesson · Seven sayings from the cross: from “Father, forgive them” to “It is finished”" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'new/55-loneliness', reason: { zh: '相关一课 · 孤单的时候', en: "Related lesson · When you feel lonely" } },
  ],
  'deeper/490-psalm-136': [
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'seeking/14-old-testament-wars', reason: { zh: '相关问题 · 旧约里的战争和审判：神为什么下这样的命令？', en: "Related question · War and judgment in the Old Testament: why would God command this?" } },
    { id: 'deeper/413-exodus-14-15', reason: { zh: '背景 · 读出埃及记 14–15 章：过红海和摩西的歌', en: "Background · Reading Exodus 14–15: crossing the sea and the song of Moses" } },
    { id: 'deeper/347-the-love-of-god', reason: { zh: '读深一点 · 神的爱：“神就是爱”是什么意思', en: "Going deeper · The love of God: what “God is love” means" } },
    { id: 'deeper/541-job-1-2', reason: { zh: '接着读 · 读约伯记 1–2 章：赏赐的是耶和华，收取的也是耶和华', en: "Next · Reading Job 1–2: the Lord gave, and the Lord has taken away" } },
  ],
  'deeper/491-romans-15': [
    { id: 'deeper/386-1-corinthians-1-2', reason: { zh: '接着读 · 读哥林多前书 1–2 章：十字架的道理，神的愚拙比人智慧', en: "Next · Reading 1 Corinthians 1–2: the message of the cross; God's foolishness is wiser than men" } },
    { id: 'new/56-disagreeing-in-love', reason: { zh: '背景 · 在次要的事上意见不同：罗马书 14 章', en: "Background · Disagreeing on secondary matters: Romans 14" } },
    { id: 'new/47-hope', reason: { zh: '相关一课 · 盼望：灵魂的锚', en: "Related lesson · Hope: an anchor for the soul" } },
    { id: 'deeper/429-2-corinthians-8-9', reason: { zh: '相关一课 · 读哥林多后书 8–9 章：捐得乐意的人是神所喜爱的', en: "Related lesson · Reading 2 Corinthians 8–9: God loves a cheerful giver" } },
  ],
  'deeper/492-2-corinthians-3': [
    { id: 'deeper/222-2-corinthians-4', reason: { zh: '接着读 · 读哥林多后书 4 章：宝贝放在瓦器里', en: "Next · Reading 2 Corinthians 4: treasure in clay vessels" } },
    { id: 'deeper/232-jeremiah-31', reason: { zh: '背景 · 读耶利米书 31 章：我以永远的爱爱你，要另立新约', en: "Background · Reading Jeremiah 31: an everlasting love and a new covenant" } },
    { id: 'curious/143-the-golden-calf', reason: { zh: '相关一课 · 金牛犊和摩西的代求：有怜悯有恩典的神', en: "Related lesson · The golden calf and Moses' prayer: a merciful and gracious God" } },
    { id: 'new/25-growing-in-character', reason: { zh: '相关一课 · 品格的成长：圣灵所结的果子', en: "Related lesson · Growing in character: the fruit of the Spirit" } },
  ],
  'deeper/493-2-thessalonians-3': [
    { id: 'deeper/90-guide-thessalonians', reason: { zh: '背景 · 逐卷导读：帖撒罗尼迦前后书', en: "Background · Book guide: 1 and 2 Thessalonians" } },
    { id: 'new/18-work-and-study', reason: { zh: '相关一课 · 工作和学业也是事奉', en: "Related lesson · Work and study are service too" } },
    { id: 'new/90-out-of-work', reason: { zh: '相关一课 · 失业或找工作的时候', en: "Related lesson · When you are out of work or looking for a job" } },
    { id: 'deeper/182-how-paul-wrote-letters', reason: { zh: '读深一点 · 保罗怎样写信：代笔、亲笔、送信和读信', en: "Going deeper · How Paul wrote letters: scribes, signatures, couriers, and public reading" } },
    { id: 'deeper/500-1-timothy-1', reason: { zh: '接着读 · 读提摩太前书 1 章：基督耶稣降世，为要拯救罪人', en: "Next · Reading 1 Timothy 1: Christ Jesus came into the world to save sinners" } },
  ],
  'deeper/494-ephesians-5': [
    { id: 'deeper/238-ephesians-6', reason: { zh: '接着读 · 读以弗所书 6 章：穿戴神所赐的全副军装', en: "Next · Reading Ephesians 6: put on the whole armor of God" } },
    { id: 'deeper/52-guide-ephesians', reason: { zh: '背景 · 逐卷导读：以弗所书', en: "Background · Book guide: Ephesians" } },
    { id: 'deeper/41-women-in-ministry', reason: { zh: '读深一点 · 女性在教会中的服事：几种看法', en: "Going deeper · Women in church ministry: several views" } },
    { id: 'new/31-marriage-family-and-singleness', reason: { zh: '相关一课 · 婚姻、家庭和单身', en: "Related lesson · Marriage, family, and singleness" } },
    { id: 'new/46-singing-together', reason: { zh: '相关一课 · 为什么唱诗：一起歌唱的信仰', en: "Related lesson · Why we sing: a faith that sings together" } },
    { id: 'deeper/294-keeping-the-vulnerable-safe', reason: { zh: '相关一课 · 保护孩子和弱势的人：让教会成为安全的地方', en: "Related lesson · Keeping children and vulnerable people safe: making church a safe place" } },
  ],
  'deeper/495-galatians-3': [
    { id: 'deeper/268-galatians-5', reason: { zh: '接着读 · 读加拉太书 5 章：在自由中顺着圣灵而行', en: "Next · Reading Galatians 5: walking by the Spirit in freedom" } },
    { id: 'new/135-galatians-part-1', reason: { zh: '背景 · 加拉太书（一）：别的福音，因信称义，在基督里都成为一（1–3 章）', en: "Background · Galatians (1): A different gospel, justified by faith, all one in Christ (chapters 1–3)" } },
    { id: 'deeper/464-romans-4', reason: { zh: '相关一课 · 读罗马书 4 章：亚伯拉罕信神，这就算为他的义', en: "Related lesson · Reading Romans 4: Abraham believed God, and it was credited to him as righteousness" } },
    { id: 'deeper/17-justification-and-sanctification', reason: { zh: '读深一点 · 称义和成圣：神的宣告和一生的改变', en: "Going deeper · Justification and sanctification: God's verdict and a lifetime of change" } },
    { id: 'seeking/12-grace', reason: { zh: '相关问题 · 恩典：为什么得救不能靠自己挣？', en: "Related question · Grace: why salvation can't be earned" } },
  ],
  'deeper/496-acts-1': [
    { id: 'deeper/378-acts-2', reason: { zh: '接着读 · 读使徒行传 2 章：五旬节、彼得的讲道和最早的教会', en: "Next · Reading Acts 2: Pentecost, Peter's sermon, and the first church" } },
    { id: 'deeper/51-guide-acts', reason: { zh: '背景 · 逐卷导读：使徒行传', en: "Background · Book guide: Acts" } },
    { id: 'curious/14-the-church-begins', reason: { zh: '相关一课 · 从耶路撒冷到地极：教会是怎样开始的', en: "Related lesson · From Jerusalem to the ends of the earth: how the church began" } },
    { id: 'new/41-ascended-and-coming-again', reason: { zh: '相关一课 · 升天、坐在父的右边、将来再来：信经里耶稣的后半段', en: "Related lesson · Ascended, seated at the Father's right hand, coming again: the rest of the Creed's lines on Jesus" } },
    { id: 'new/19-making-decisions', reason: { zh: '相关一课 · 怎样做决定：寻求神的带领', en: "Related lesson · Making decisions: seeking God's leading" } },
  ],
  'deeper/497-hebrews-6': [
    { id: 'deeper/469-hebrews-10', reason: { zh: '接着读 · 读希伯来书 10 章：一次献祭，又新又活的路', en: "Next · Reading Hebrews 10: one sacrifice, and a new and living way" } },
    { id: 'new/47-hope', reason: { zh: '相关一课 · 盼望：灵魂的锚', en: "Related lesson · Hope: an anchor for the soul" } },
    { id: 'deeper/186-melchizedek', reason: { zh: '读深一点 · 麦基洗德：从创世记到希伯来书的王和祭司', en: "Going deeper · Melchizedek: the king and priest from Genesis to Hebrews" } },
    { id: 'new/15-assurance', reason: { zh: '相关问题 · 我怎么知道自己得救了？', en: "Related question · How can I know that I am saved?" } },
    { id: 'seeking/39-the-unforgivable-sin', reason: { zh: '相关问题 · 什么是“不得赦免的罪”？我会不会犯了？', en: "Related question · What is the “unforgivable sin”? Could I have committed it?" } },
  ],
  'deeper/498-1-peter-3': [
    { id: 'deeper/457-1-peter-4', reason: { zh: '接着读 · 读彼得前书 4 章：彼此切实相爱，火炼的试验不要以为奇怪', en: "Next · Reading 1 Peter 4: love one another earnestly; do not be surprised at the fiery trial" } },
    { id: 'new/12-sharing-your-faith', reason: { zh: '动手做 · 怎样和别人谈自己的信仰', en: "Try it · How to talk with others about your faith" } },
    { id: 'deeper/41-women-in-ministry', reason: { zh: '读深一点 · 女性在教会中的服事：几种看法', en: "Going deeper · Women in church ministry: several views" } },
    { id: 'new/87-treated-unfairly', reason: { zh: '相关一课 · 受了冤屈的时候：交托、不报复，也可以说话', en: "Related lesson · When you are treated unfairly: entrusting, not retaliating, and speaking up" } },
    { id: 'new/05-baptism-and-communion', reason: { zh: '相关一课 · 洗礼、圣餐与教会生活', en: "Related lesson · Baptism, Communion, and life in the church" } },
  ],
  'deeper/499-1-timothy-4': [
    { id: 'deeper/406-1-timothy-6', reason: { zh: '接着读 · 读提摩太前书 6 章：敬虔加上知足的心便是大利', en: "Next · Reading 1 Timothy 6: godliness with contentment is great gain" } },
    { id: 'curious/66-timothy', reason: { zh: '背景 · 提摩太：年轻的同工', en: "Background · Timothy: a young co-worker" } },
    { id: 'new/121-caring-for-the-body', reason: { zh: '相关一课 · 身体是圣灵的殿：照顾身体，也不被外貌捆绑', en: "Related lesson · The body is a temple of the Holy Spirit: caring for the body without being ruled by appearance" } },
    { id: 'new/110-thanks-at-meals', reason: { zh: '动手做 · 吃饭以前的感谢：一天三次想起神的供应', en: "Try it · Giving thanks before meals: remembering God's provision three times a day" } },
    { id: 'new/33-recognizing-false-teaching', reason: { zh: '相关一课 · 怎样分辨异端和有害的团体', en: "Related lesson · How to recognise false teaching and harmful groups" } },
  ],
  'deeper/500-1-timothy-1': [
    { id: 'deeper/499-1-timothy-4', reason: { zh: '接着读 · 读提摩太前书 4 章：不可叫人小看你年轻', en: "Next · Reading 1 Timothy 4: let no one despise your youth" } },
    { id: 'curious/24-paul', reason: { zh: '相关一课 · 保罗：从逼迫教会的人到使徒', en: "Related lesson · Paul: from persecutor of the church to apostle" } },
    { id: 'seeking/57-too-bad-to-be-forgiven', reason: { zh: '相关问题 · 我做过很坏的事，神还会接纳我吗？', en: "Related question · I have done terrible things. Will God still accept me?" } },
    { id: 'curious/66-timothy', reason: { zh: '背景 · 提摩太：年轻的同工', en: "Background · Timothy: a young co-worker" } },
  ],
  'deeper/501-2-timothy-2': [
    { id: 'deeper/343-2-timothy-3', reason: { zh: '接着读 · 读提摩太后书 3 章：圣经都是神所默示的', en: "Next · Reading 2 Timothy 3: all Scripture is God-breathed" } },
    { id: 'new/138-2-timothy', reason: { zh: '背景 · 提摩太后书：在恩典上刚强，美好的仗已经打过（1–4 章）', en: "Background · 2 Timothy: be strong in grace; the good fight fought (chapters 1–4)" } },
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'new/98-when-you-dont-understand', reason: { zh: '动手做 · 读经遇到看不懂的地方，怎么办？', en: "Try it · What to do when you don't understand a passage" } },
  ],
  'deeper/502-revelation-7': [
    { id: 'deeper/278-revelation-21-22', reason: { zh: '接着读 · 读启示录 21–22 章：看哪，神的帐幕在人间', en: "Next · Reading Revelation 21–22: behold, God's dwelling is with people" } },
    { id: 'deeper/10-reading-revelation', reason: { zh: '背景 · 怎样读启示录', en: "Background · How to read Revelation" } },
    { id: 'curious/76-the-throne-and-the-lamb', reason: { zh: '相关一课 · 宝座和羔羊：启示录 4–5 章', en: "Related lesson · The throne and the Lamb: Revelation 4–5" } },
    { id: 'deeper/175-numbers-in-the-bible', reason: { zh: '读深一点 · 圣经里的数字：七、十二、四十和六百六十六', en: "Going deeper · Numbers in the Bible: seven, twelve, forty, and six hundred sixty-six" } },
  ],
  'deeper/503-john-11': [
    { id: 'curious/77-lazarus', reason: { zh: '背景 · 拉撒路：耶稣哭了，又叫死人出来', en: "Background · Lazarus: Jesus wept, and called the dead man out" } },
    { id: 'curious/53-i-am-sayings', reason: { zh: '相关一课 · 耶稣说“我是……”：约翰福音里的七句话', en: "Related lesson · Jesus said “I am ...”: seven sayings in John's Gospel" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
    { id: 'deeper/162-the-resurrection-of-the-body', reason: { zh: '读深一点 · 身体的复活：读哥林多前书 15 章', en: "Going deeper · The resurrection of the body: reading 1 Corinthians 15" } },
    { id: 'deeper/510-john-13', reason: { zh: '接着读 · 读约翰福音 13 章：爱他们到底，彼此洗脚', en: "Next · Reading John 13: loved to the end, washing one another's feet" } },
  ],
  'deeper/504-1-samuel-16': [
    { id: 'curious/41-samuel-and-saul', reason: { zh: '背景 · 撒母耳和扫罗：以色列要一个王', en: "Background · Samuel and Saul: Israel asks for a king" } },
    { id: 'curious/21-david-and-the-psalms', reason: { zh: '相关一课 · 大卫和诗篇：一个牧童、一位君王和他的诗', en: "Related lesson · David and the Psalms: a shepherd, a king, and his songs" } },
    { id: 'new/73-where-worth-comes-from', reason: { zh: '相关问题 · 我的价值从哪里来？', en: "Related question · Where does my worth come from?" } },
    { id: 'deeper/287-the-heart-thread', reason: { zh: '读深一点 · 心的主线：从“石心”到“写在心上”', en: "Going deeper · The heart thread: from “the stony heart” to “written in their heart”" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
    { id: 'deeper/525-1-samuel-17', reason: { zh: '接着读 · 读撒母耳记上 17 章：大卫和歌利亚', en: "Next · Reading 1 Samuel 17: David and Goliath" } },
  ],
  'deeper/505-proverbs-4': [
    { id: 'deeper/275-ecclesiastes-3', reason: { zh: '接着读 · 读传道书 3 章：凡事都有定期', en: "Next · Reading Ecclesiastes 3: for everything there is a season" } },
    { id: 'deeper/94-guide-proverbs', reason: { zh: '背景 · 逐卷导读：箴言', en: "Background · Book guide: Proverbs" } },
    { id: 'new/93-reading-proverbs', reason: { zh: '动手做 · 每天一章箴言：日常生活的智慧', en: "Try it · A chapter of Proverbs a day: wisdom for everyday life" } },
    { id: 'new/53-phones-and-screens', reason: { zh: '相关一课 · 手机和网络：在屏幕前跟随耶稣', en: "Related lesson · Phones and the internet: following Jesus in front of a screen" } },
    { id: 'deeper/287-the-heart-thread', reason: { zh: '读深一点 · 心的主线：从“石心”到“写在心上”', en: "Going deeper · The heart thread: from “the stony heart” to “written in their heart”" } },
  ],
  'deeper/506-deuteronomy-30': [
    { id: 'deeper/432-joshua-1', reason: { zh: '接着读 · 读约书亚记 1 章：你当刚强壮胆，耶和华必与你同在', en: "Next · Reading Joshua 1: be strong and courageous, for Yahweh is with you" } },
    { id: 'deeper/78-guide-deuteronomy', reason: { zh: '背景 · 逐卷导读：申命记', en: "Background · Book guide: Deuteronomy" } },
    { id: 'deeper/359-romans-10', reason: { zh: '相关一课 · 读罗马书 10 章：口里认耶稣为主，心里信神叫他复活', en: "Related lesson · Reading Romans 10: confess Jesus as Lord, believe God raised him from the dead" } },
    { id: 'seeking/58-foreknowledge-and-freedom', reason: { zh: '相关问题 · 神如果预先知道一切，人还有自由吗？', en: "Related question · If God knows everything in advance, are we still free?" } },
  ],
  'deeper/507-john-21': [
    { id: 'deeper/496-acts-1', reason: { zh: '接着读 · 读使徒行传 1 章：你们要作我的见证，直到地极', en: "Next · Reading Acts 1: you will be my witnesses to the ends of the earth" } },
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'curious/59-after-the-resurrection', reason: { zh: '背景 · 复活以后的相遇：以马忤斯、多马和加利利海边', en: "Background · Meetings after the resurrection: Emmaus, Thomas, and the Sea of Galilee" } },
    { id: 'new/109-envy', reason: { zh: '相关一课 · 嫉妒的时候：看见别人比我好', en: "Related lesson · When envy rises: seeing others doing better than me" } },
  ],
  'deeper/508-1-kings-19': [
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'new/131-when-you-are-worn-out', reason: { zh: '相关一课 · 累垮了的时候：罗腾树下的以利亚', en: "Related lesson · When you are worn out: Elijah under the broom tree" } },
    { id: 'new/54-silence-and-solitude', reason: { zh: '动手做 · 安静和独处：在神面前静下来', en: "Try it · Silence and solitude: becoming still before God" } },
    { id: 'deeper/522-2-kings-5', reason: { zh: '接着读 · 读列王纪下 5 章：乃缦在约旦河里沐浴七回', en: "Next · Reading 2 Kings 5: Naaman washes seven times in the Jordan" } },
  ],
  'deeper/509-luke-10': [
    { id: 'deeper/369-luke-15', reason: { zh: '接着读 · 读路加福音 15 章：失羊、失钱、失儿子，天上的欢喜', en: "Next · Reading Luke 15: the lost sheep, the lost coin, the lost son, and joy in heaven" } },
    { id: 'curious/65-the-good-samaritan', reason: { zh: '相关一课 · 好撒马利亚人的比喻：谁是我的邻舍？', en: "Related lesson · The parable of the Good Samaritan: who is my neighbour?" } },
    { id: 'curious/92-mary-and-martha', reason: { zh: '相关一课 · 马大和马利亚：忙着伺候和坐在脚前', en: "Related lesson · Martha and Mary: busy serving and sitting at his feet" } },
    { id: 'new/34-loving-your-neighbour', reason: { zh: '动手做 · 爱邻舍：关心身边有需要的人', en: "Try it · Loving your neighbour: caring for people in need around you" } },
  ],
  'deeper/510-john-13': [
    { id: 'deeper/288-john-14', reason: { zh: '接着读 · 读约翰福音 14 章：你们心里不要忧愁', en: "Next · Reading John 14: don't let your heart be troubled" } },
    { id: 'curious/113-jesus-washes-feet', reason: { zh: '相关一课 · 耶稣为门徒洗脚：“我给你们作了榜样”', en: "Related lesson · Jesus washes his disciples' feet: “I have given you an example”" } },
    { id: 'curious/153-judas-iscariot', reason: { zh: '相关一课 · 加略人犹大：跟随耶稣三年，却出卖了他', en: "Related lesson · Judas Iscariot: three years with Jesus, then betrayal" } },
    { id: 'new/113-john-part-3', reason: { zh: '背景 · 约翰福音（三）：复活在我，彼此相爱，我留下平安（11–17 章）', en: "Background · John (3): I am the resurrection; love one another; my peace I give you (chapters 11–17)" } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '动手做 · 恩赐和服事：每个人都有用处', en: "Try it · Gifts and serving: everyone has a part" } },
  ],
  'deeper/511-ruth-1': [
    { id: 'deeper/504-1-samuel-16', reason: { zh: '接着读 · 读撒母耳记上 16 章：人是看外貌，耶和华是看内心', en: "Next · Reading 1 Samuel 16: man looks at the outward appearance, but the Lord looks at the heart" } },
    { id: 'curious/38-ruth', reason: { zh: '相关一课 · 路得：外族寡妇和大卫的家谱', en: "Related lesson · Ruth: a foreign widow in David's family tree" } },
    { id: 'deeper/86-guide-ruth-esther', reason: { zh: '背景 · 逐卷导读：路得记和以斯帖记', en: "Background · Book guide: Ruth and Esther" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
  ],
  'deeper/512-matthew-25': [
    { id: 'deeper/320-matthew-28', reason: { zh: '接着读 · 读马太福音 28 章：他不在这里，已经复活了；你们要去，使万民作我的门徒', en: "Next · Reading Matthew 28: he is not here, he has risen; go and make disciples of all nations" } },
    { id: 'curious/83-matthew-25', reason: { zh: '相关一课 · 等候主再来的三个比喻：十个童女、按才受托、绵羊和山羊', en: "Related lesson · Three parables about waiting for the Lord: the ten virgins, the talents, and the sheep and goats" } },
    { id: 'deeper/30-the-return-of-christ', reason: { zh: '相关问题 · 基督再来和“千禧年”：几种末世观', en: "Related question · The return of Christ and the “millennium”: views of the end" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '读深一点 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Going deeper · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
  ],
  'deeper/513-acts-16': [
    { id: 'curious/71-philippi', reason: { zh: '相关一课 · 腓立比：一个城里的三个人', en: "Related lesson · Philippi: three people in one city" } },
    { id: 'deeper/360-philippians-1', reason: { zh: '读深一点 · 读腓立比书 1 章：我活着就是基督', en: "Going deeper · Reading Philippians 1: for me to live is Christ" } },
    { id: 'new/125-praise', reason: { zh: '动手做 · 赞美：为神是谁而称颂他', en: "Try it · Praise: honoring God for who he is" } },
    { id: 'deeper/526-acts-17', reason: { zh: '接着读 · 读使徒行传 17 章：天天考查圣经，未识之神', en: "Next · Reading Acts 17: examining the Scriptures daily; the unknown god" } },
  ],
  'deeper/514-psalm-121': [
    { id: 'deeper/205-psalm-46', reason: { zh: '接着读 · 读诗篇 46 篇：神是我们的避难所', en: "Next · Reading Psalm 46: God is our refuge" } },
    { id: 'deeper/149-songs-of-ascents', reason: { zh: '背景 · 上行之诗：诗篇 120–134 篇', en: "Background · The Songs of Ascents: Psalms 120–134" } },
    { id: 'deeper/285-psalm-91', reason: { zh: '相关一课 · 读诗篇 91 篇：住在至高者隐密处的', en: "Related lesson · Reading Psalm 91: he who dwells in the secret place of the Most High" } },
    { id: 'new/20-when-suffering-comes', reason: { zh: '相关一课 · 受苦的时候', en: "Related lesson · When suffering comes" } },
  ],
  'deeper/515-exodus-20': [
    { id: 'new/37-the-ten-commandments', reason: { zh: '背景 · 十诫：神给蒙救之民的十句话', en: "Background · The Ten Commandments: ten words for a rescued people" } },
    { id: 'deeper/321-christians-and-the-law', reason: { zh: '相关问题 · 基督徒和旧约的律法：成全、不在律法以下，也要善用律法', en: "Related question · Christians and the Old Testament law: fulfilled, not under it, and using it rightly" } },
    { id: 'deeper/45-sabbath-and-the-lords-day', reason: { zh: '读深一点 · 安息日和主日：基督徒怎样守第四条诫命', en: "Going deeper · The Sabbath and the Lord's Day: how Christians keep the fourth commandment" } },
    { id: 'deeper/529-exodus-33-34', reason: { zh: '接着读 · 读出埃及记 33–34 章：求你显出你的荣耀给我看', en: "Next · Reading Exodus 33–34: please show me your glory" } },
  ],
  'deeper/516-genesis-22': [
    { id: 'deeper/477-genesis-28', reason: { zh: '接着读 · 读创世记 28 章：伯特利的梯子，我也与你同在', en: "Next · Reading Genesis 28: the stairway at Bethel, and “I am with you”" } },
    { id: 'seeking/43-abraham-and-isaac', reason: { zh: '相关问题 · 神为什么叫亚伯拉罕献以撒？', en: "Related question · Why did God tell Abraham to offer Isaac?" } },
    { id: 'curious/09-abraham-and-the-promise', reason: { zh: '背景 · 亚伯拉罕：一个家族和一个应许', en: "Background · Abraham: one family and one promise" } },
    { id: 'deeper/126-the-mountain-thread', reason: { zh: '读深一点 · 山的主线：从摩利亚山到“一座高大的山”', en: "Going deeper · The mountain thread: from Mount Moriah to “a great and high mountain”" } },
  ],
  'deeper/517-luke-5': [
    { id: 'curious/27-peter', reason: { zh: '相关一课 · 彼得：跌倒又被挽回的门徒', en: "Related lesson · Peter: the disciple who fell and was restored" } },
    { id: 'curious/119-the-paralysed-man', reason: { zh: '相关一课 · 从房顶缒下来的瘫子：朋友的信心和赦罪的权柄', en: "Related lesson · The paralysed man let down through the roof: friends' faith and the authority to forgive" } },
    { id: 'deeper/245-tax-collectors', reason: { zh: '背景 · 税吏：被看作罪人的同胞', en: "Background · Tax collectors: neighbours counted as sinners" } },
    { id: 'deeper/532-luke-7', reason: { zh: '接着读 · 读路加福音 7 章：百夫长的信心，拿因城的寡妇，用眼泪湿脚的女人', en: "Next · Reading Luke 7: the centurion's faith, the widow of Nain, the woman who wet his feet with tears" } },
  ],
  'deeper/518-isaiah-35': [
    { id: 'deeper/217-isaiah-40', reason: { zh: '接着读 · 读以赛亚书 40 章：你们要安慰，安慰我的百姓', en: "Next · Reading Isaiah 40: comfort, comfort my people" } },
    { id: 'deeper/298-matthew-11', reason: { zh: '相关一课 · 读马太福音 11 章：那将要来的是你吗？凡劳苦担重担的人可以到我这里来', en: "Related lesson · Reading Matthew 11: are you the one who comes? Come to me, all who labour" } },
    { id: 'deeper/24-guide-isaiah', reason: { zh: '背景 · 逐卷导读：以赛亚书', en: "Background · Book guide: Isaiah" } },
  ],
  'deeper/519-jonah-4': [
    { id: 'curious/28-jonah', reason: { zh: '背景 · 约拿：一个不愿意去的先知', en: "Background · Jonah: the prophet who did not want to go" } },
    { id: 'deeper/381-the-mercy-of-god', reason: { zh: '读深一点 · 神的怜悯：有怜悯有恩典，不轻易发怒', en: "Going deeper · The mercy of God: merciful and gracious, slow to anger" } },
    { id: 'new/51-anger', reason: { zh: '相关一课 · 生气的时候', en: "Related lesson · When you are angry" } },
    { id: 'deeper/549-micah-5', reason: { zh: '接着读 · 读弥迦书 5 章：伯利恒的以法他啊，你在犹大诸城中为小', en: "Next · Reading Micah 5: Bethlehem Ephrathah, small among the clans of Judah" } },
  ],
  'deeper/520-joel-2': [
    { id: 'deeper/444-amos-5', reason: { zh: '接着读 · 读阿摩司书 5 章：惟愿公平如大水滚滚', en: "Next · Reading Amos 5: let justice roll on like rivers" } },
    { id: 'curious/75-joel', reason: { zh: '背景 · 约珥：蝗灾、撕裂心肠和圣灵浇灌', en: "Background · Joel: locusts, torn hearts, and the Spirit poured out" } },
    { id: 'deeper/378-acts-2', reason: { zh: '相关一课 · 读使徒行传 2 章：五旬节、彼得的讲道和最早的教会', en: "Related lesson · Reading Acts 2: Pentecost, Peter's sermon, and the first church" } },
    { id: 'deeper/519-jonah-4', reason: { zh: '相关一课 · 读约拿书 4 章：我岂能不爱惜呢？', en: "Related lesson · Reading Jonah 4: should I not be concerned?" } },
  ],
  'deeper/521-mark-10': [
    { id: 'curious/56-children-and-the-rich-man', reason: { zh: '相关一课 · 小孩子和有钱的人：谁能进神的国？', en: "Related lesson · The children and the rich man: who can enter God's kingdom?" } },
    { id: 'curious/120-bartimaeus', reason: { zh: '相关一课 · 瞎子巴底买：大卫的子孙啊，可怜我吧！', en: "Related lesson · Blind Bartimaeus: Son of David, have mercy on me!" } },
    { id: 'new/17-money-and-giving', reason: { zh: '动手做 · 金钱和奉献', en: "Try it · Money and giving" } },
    { id: 'deeper/537-mark-14', reason: { zh: '接着读 · 读马可福音 14 章：香膏、最后的晚餐和客西马尼', en: "Next · Reading Mark 14: the ointment, the Last Supper, and Gethsemane" } },
  ],
  'deeper/522-2-kings-5': [
    { id: 'deeper/141-reading-genealogies', reason: { zh: '接着读 · 怎样读圣经里的家谱', en: "Next · How to read the genealogies in the Bible" } },
    { id: 'curious/51-elisha-and-naaman', reason: { zh: '相关一课 · 以利沙和乃缦：在约旦河里沐浴七回', en: "Related lesson · Elisha and Naaman: washing seven times in the Jordan" } },
    { id: 'deeper/91-guide-kings', reason: { zh: '背景 · 逐卷导读：列王纪', en: "Background · Book guide: Kings" } },
  ],
  'deeper/523-psalm-100': [
    { id: 'deeper/296-psalm-62', reason: { zh: '接着读 · 读诗篇 62 篇：我的心默默无声，专等候神', en: "Next · Reading Psalm 62: my soul rests in God alone" } },
    { id: 'new/39-giving-thanks', reason: { zh: '动手做 · 感恩：不可忘记他的一切恩惠', en: "Try it · Giving thanks: do not forget all his benefits" } },
    { id: 'deeper/207-psalm-23', reason: { zh: '相关一课 · 读诗篇 23 篇：耶和华是我的牧者', en: "Related lesson · Reading Psalm 23: Yahweh is my shepherd" } },
  ],
  'deeper/524-matthew-14': [
    { id: 'deeper/473-matthew-18', reason: { zh: '接着读 · 读马太福音 18 章：像小孩子，找迷羊，饶恕七十个七次', en: "Next · Reading Matthew 18: like a child, seeking the lost sheep, forgiving seventy times seven" } },
    { id: 'curious/125-feeding-the-five-thousand', reason: { zh: '相关一课 · 五个饼两条鱼：分给这许多人还算什么呢？', en: "Related lesson · Five loaves and two fish: what are these among so many?" } },
    { id: 'curious/104-walking-on-the-water', reason: { zh: '相关一课 · 耶稣在海面上走：彼得的一步和“主啊，救我！”', en: "Related lesson · Jesus walks on the sea: Peter's step and “Lord, save me!”" } },
    { id: 'new/80-courage', reason: { zh: '动手做 · 害怕的时候：“当刚强壮胆”', en: "Try it · When you are afraid: “Be strong and courageous”" } },
  ],
  'deeper/525-1-samuel-17': [
    { id: 'deeper/376-2-samuel-7', reason: { zh: '接着读 · 读撒母耳记下 7 章：你要为我建殿吗？我要为你建立家室', en: "Next · Reading 2 Samuel 7: will you build me a house? I will build you a house" } },
    { id: 'curious/144-david-and-goliath', reason: { zh: '相关一课 · 大卫和歌利亚：“争战的胜败全在乎耶和华”', en: "Related lesson · David and Goliath: “the battle is Yahweh’s”" } },
    { id: 'new/80-courage', reason: { zh: '动手做 · 害怕的时候：“当刚强壮胆”', en: "Try it · When you are afraid: “Be strong and courageous”" } },
  ],
  'deeper/526-acts-17': [
    { id: 'curious/162-the-unknown-god', reason: { zh: '相关一课 · 亚略巴古的讲论：保罗向雅典人讲“未识之神”', en: "Related lesson · The speech at the Areopagus: Paul tells the Athenians about the “unknown god”" } },
    { id: 'deeper/113-greek-philosophy-and-the-gospel', reason: { zh: '背景 · 保罗在雅典：斯多亚派、伊壁鸠鲁派和福音', en: "Background · Paul in Athens: Stoics, Epicureans, and the gospel" } },
    { id: 'curious/127-thessalonica-and-berea', reason: { zh: '相关一课 · 帖撒罗尼迦和庇哩亚：天天考查圣经', en: "Related lesson · Thessalonica and Berea: examining the Scriptures daily" } },
    { id: 'deeper/539-acts-27', reason: { zh: '接着读 · 读使徒行传 27 章：风浪中的船，我信神', en: "Next · Reading Acts 27: a ship in the storm; I believe God" } },
  ],
  'deeper/527-galatians-1': [
    { id: 'deeper/366-galatians-2', reason: { zh: '接着读 · 读加拉太书 2 章：当面抵挡彼得，与基督同钉十字架', en: "Next · Reading Galatians 2: opposing Peter to his face, crucified with Christ" } },
    { id: 'deeper/68-guide-galatians', reason: { zh: '背景 · 逐卷导读：加拉太书', en: "Background · Book guide: Galatians" } },
    { id: 'curious/24-paul', reason: { zh: '相关一课 · 保罗：从逼迫教会的人到使徒', en: "Related lesson · Paul: from persecutor of the church to apostle" } },
  ],
  'deeper/528-daniel-6': [
    { id: 'deeper/276-nehemiah-1-2', reason: { zh: '接着读 · 读尼希米记 1–2 章：先祷告，再起来建造', en: "Next · Reading Nehemiah 1–2: praying first, then rising to build" } },
    { id: 'curious/30-daniel', reason: { zh: '背景 · 但以理：在异乡忠心的人', en: "Background · Daniel: faithful in a foreign land" } },
    { id: 'new/02-learning-to-pray', reason: { zh: '动手做 · 怎样祷告：从耶稣教的主祷文开始', en: "Try it · How to pray, starting with the Lord's Prayer" } },
    { id: 'deeper/64-guide-daniel', reason: { zh: '读深一点 · 逐卷导读：但以理书', en: "Going deeper · Book guide: Daniel" } },
  ],
  'deeper/529-exodus-33-34': [
    { id: 'deeper/441-leviticus-16', reason: { zh: '接着读 · 读利未记 16 章：赎罪日和两只山羊', en: "Next · Reading Leviticus 16: the Day of Atonement and the two goats" } },
    { id: 'curious/143-the-golden-calf', reason: { zh: '背景 · 金牛犊和摩西的代求：有怜悯有恩典的神', en: "Background · The golden calf and Moses' prayer: a merciful and gracious God" } },
    { id: 'deeper/381-the-mercy-of-god', reason: { zh: '读深一点 · 神的怜悯：有怜悯有恩典，不轻易发怒', en: "Going deeper · The mercy of God: merciful and gracious, slow to anger" } },
  ],
  'deeper/530-genesis-32': [
    { id: 'deeper/433-genesis-50', reason: { zh: '接着读 · 读创世记 50 章：你们的意思是要害我，但神的意思原是好的', en: "Next · Reading Genesis 50: you meant evil against me, but God meant it for good" } },
    { id: 'curious/39-jacob', reason: { zh: '背景 · 雅各：抓住脚跟的人，后来叫以色列', en: "Background · Jacob: the heel-grabber who became Israel" } },
    { id: 'new/16-forgiving-others', reason: { zh: '动手做 · 饶恕得罪我的人', en: "Try it · Forgiving those who wrong me" } },
  ],
  'deeper/531-john-9': [
    { id: 'deeper/388-john-10', reason: { zh: '接着读 · 读约翰福音 10 章：我是好牧人，我的羊听我的声音', en: "Next · Reading John 10: I am the good shepherd; my sheep hear my voice" } },
    { id: 'curious/60-the-man-born-blind', reason: { zh: '相关一课 · 生来瞎眼的人：从看不见到看见', en: "Related lesson · The man born blind: from blindness to sight" } },
    { id: 'new/72-when-you-are-ill', reason: { zh: '相关一课 · 生病的时候：祷告，也看医生', en: "Related lesson · When you are ill: pray, and see a doctor" } },
  ],
  'deeper/532-luke-7': [
    { id: 'deeper/509-luke-10', reason: { zh: '接着读 · 读路加福音 10 章：谁是我的邻舍？不可少的只有一件', en: "Next · Reading Luke 10: who is my neighbor? One thing is needed" } },
    { id: 'curious/131-widow-of-nain', reason: { zh: '相关一课 · 拿因城的寡妇：主看见她，就怜悯她', en: "Related lesson · The widow of Nain: when the Lord saw her, he had compassion" } },
    { id: 'curious/94-outsiders-faith', reason: { zh: '相关一课 · 两个外族人的信心：百夫长和迦南妇人', en: "Related lesson · The faith of two outsiders: the centurion and the Canaanite woman" } },
    { id: 'new/50-grief', reason: { zh: '相关一课 · 失去亲人的时候', en: "Related lesson · When someone you love dies" } },
  ],
  'deeper/533-acts-10': [
    { id: 'deeper/513-acts-16', reason: { zh: '接着读 · 读使徒行传 16 章：过到马其顿来，半夜唱诗', en: "Next · Reading Acts 16: come over to Macedonia, singing at midnight" } },
    { id: 'curious/95-peter-and-cornelius', reason: { zh: '相关一课 · 彼得和哥尼流：神不偏待人', en: "Related lesson · Peter and Cornelius: God shows no favouritism" } },
    { id: 'deeper/412-god-fearers', reason: { zh: '背景 · 敬畏神的外邦人：哥尼流、吕底亚和会堂里的“敬拜神的人”', en: "Background · God-fearing Gentiles: Cornelius, Lydia, and the “worshipers of God” in the synagogue" } },
    { id: 'deeper/310-prejudice-and-partiality', reason: { zh: '读深一点 · 偏见和偏待人：在基督里合而为一', en: "Going deeper · Prejudice and partiality: made one in Christ" } },
  ],
  'deeper/534-joshua-24': [
    { id: 'deeper/506-deuteronomy-30', reason: { zh: '相关一课 · 读申命记 30 章：你要拣选生命', en: "Related lesson · Reading Deuteronomy 30: choose life" } },
    { id: 'deeper/92-guide-joshua-judges', reason: { zh: '背景 · 逐卷导读：约书亚记和士师记', en: "Background · Book guide: Joshua and Judges" } },
    { id: 'deeper/543-judges-6-7', reason: { zh: '接着读 · 读士师记 6–7 章：大能的勇士啊，耶和华与你同在', en: "Next · Reading Judges 6–7: the Lord is with you, mighty man of valor" } },
  ],
  'deeper/535-1-kings-18': [
    { id: 'deeper/508-1-kings-19', reason: { zh: '接着读 · 读列王纪上 19 章：罗腾树下和何烈山上', en: "Next · Reading 1 Kings 19: under the broom tree and on Mount Horeb" } },
    { id: 'curious/31-elijah', reason: { zh: '背景 · 以利亚：迦密山上的火和微小的声音', en: "Background · Elijah: fire on Mount Carmel and a still small voice" } },
    { id: 'deeper/174-the-fire-thread', reason: { zh: '读深一点 · 火的主线：从烧着的荆棘到“舌头如火焰”', en: "Going deeper · The fire thread: from the burning bush to “tongues like fire”" } },
  ],
  'deeper/536-luke-23': [
    { id: 'deeper/242-luke-24-emmaus', reason: { zh: '接着读 · 读路加福音 24 章：以马忤斯路上，他给我们讲解圣经', en: "Next · Reading Luke 24: on the road to Emmaus, he opened the Scriptures" } },
    { id: 'curious/138-sayings-from-the-cross', reason: { zh: '相关一课 · 十字架上的七句话：从“父啊，赦免他们”到“成了”', en: "Related lesson · Seven sayings from the cross: from “Father, forgive them” to “It is finished”" } },
    { id: 'curious/12-why-the-cross', reason: { zh: '相关问题 · 耶稣为什么死在十字架上？', en: "Related question · Why did Jesus die on a cross?" } },
    { id: 'deeper/156-pontius-pilate', reason: { zh: '背景 · 本丢·彼拉多：审判耶稣的罗马巡抚', en: "Background · Pontius Pilate: the Roman governor who tried Jesus" } },
  ],
  'deeper/537-mark-14': [
    { id: 'deeper/470-luke-1', reason: { zh: '接着读 · 读路加福音 1 章：马利亚的顺服和两首赞美诗', en: "Next · Reading Luke 1: Mary's yes and two songs of praise" } },
    { id: 'curious/141-gethsemane', reason: { zh: '相关一课 · 客西马尼园：“愿你的意旨成全”', en: "Related lesson · Gethsemane: “your desire be done”" } },
    { id: 'curious/164-anointing-at-bethany', reason: { zh: '相关一课 · 伯大尼的香膏：“她在我身上做的是一件美事”', en: "Related lesson · The anointing at Bethany: “She has done a good work for me”" } },
    { id: 'deeper/31-baptism-and-the-supper-across-traditions', reason: { zh: '相关问题 · 洗礼和圣餐：各传统的理解', en: "Related question · Baptism and the Lord's Supper across the traditions" } },
  ],
  'deeper/538-john-19': [
    { id: 'deeper/361-john-20', reason: { zh: '接着读 · 读约翰福音 20 章：“马利亚”“愿你们平安”“我的主！我的神！”', en: "Next · Reading John 20: “Mary,” “Peace be to you,” “My Lord and my God!”" } },
    { id: 'curious/12-why-the-cross', reason: { zh: '相关问题 · 耶稣为什么死在十字架上？', en: "Related question · Why did Jesus die on a cross?" } },
    { id: 'curious/168-joseph-and-nicodemus', reason: { zh: '相关一课 · 亚利马太的约瑟和尼哥底母：安葬耶稣的两个人', en: "Related lesson · Joseph of Arimathea and Nicodemus: the two men who buried Jesus" } },
    { id: 'new/114-john-part-4', reason: { zh: '背景 · 约翰福音（四）：成了！我的主，我的神！你跟从我吧！（18–21 章）', en: "Background · John (4): It is finished! My Lord and my God! Follow me! (chapters 18–21)" } },
  ],
  'deeper/539-acts-27': [
    { id: 'deeper/60-reading-the-parables', reason: { zh: '接着读 · 怎样读耶稣的比喻', en: "Next · How to read Jesus' parables" } },
    { id: 'curious/58-paul-to-rome', reason: { zh: '相关一课 · 保罗到罗马：风暴、船难和一个敞开的结尾', en: "Related lesson · Paul to Rome: storm, shipwreck, and an open ending" } },
    { id: 'deeper/194-travel-in-the-bible', reason: { zh: '背景 · 圣经时代怎样出门：结伴步行、驴、车和船', en: "Background · Travel in biblical times: walking together, donkeys, chariots, and ships" } },
    { id: 'new/63-when-you-feel-down', reason: { zh: '相关一课 · 心情低落的时候', en: "Related lesson · When you feel low" } },
  ],
  'deeper/540-esther-4': [
    { id: 'deeper/485-hosea-6', reason: { zh: '接着读 · 读何西阿书 6 章：我们务要认识耶和华', en: "Next · Reading Hosea 6: let us press on to know the Lord" } },
    { id: 'curious/33-esther', reason: { zh: '背景 · 以斯帖：没有提到神名字的书', en: "Background · Esther: the book that never names God" } },
    { id: 'new/27-fasting', reason: { zh: '动手做 · 禁食：为什么，怎样做', en: "Try it · Fasting: why and how" } },
    { id: 'deeper/86-guide-ruth-esther', reason: { zh: '读深一点 · 逐卷导读：路得记和以斯帖记', en: "Going deeper · Book guide: Ruth and Esther" } },
  ],
  'deeper/541-job-1-2': [
    { id: 'deeper/340-job-38-42', reason: { zh: '接着读 · 读约伯记 38–42 章：耶和华从旋风中回答约伯', en: "Next · Reading Job 38–42: Yahweh answers Job out of the whirlwind" } },
    { id: 'curious/54-job', reason: { zh: '背景 · 约伯：一个向神发问的义人', en: "Background · Job: a righteous man who questioned God" } },
    { id: 'deeper/47-walking-with-those-who-suffer', reason: { zh: '动手做 · 陪伴受苦的人：探访、倾听和关怀', en: "Try it · Walking with those who suffer: visiting, listening, and care" } },
    { id: 'seeking/02-why-is-there-suffering', reason: { zh: '相关问题 · 如果神是良善的，为什么有苦难？', en: "Related question · If God is good, why is there suffering?" } },
  ],
  'deeper/542-2-samuel-11-12': [
    { id: 'deeper/355-1-kings-8', reason: { zh: '接着读 · 读列王纪上 8 章：所罗门献殿的祷告', en: "Next · Reading 1 Kings 8: Solomon's prayer at the dedication of the temple" } },
    { id: 'curious/106-nathan-and-david', reason: { zh: '相关一课 · “你就是那人！”拿单、大卫和诗篇 51 篇', en: "Related lesson · “You are the man!” Nathan, David, and Psalm 51" } },
    { id: 'deeper/250-psalm-51', reason: { zh: '读深一点 · 读诗篇 51 篇：神啊，求你为我造清洁的心', en: "Going deeper · Reading Psalm 51: create in me a clean heart, O God" } },
  ],
  'deeper/543-judges-6-7': [
    { id: 'deeper/511-ruth-1', reason: { zh: '接着读 · 读路得记 1 章：你的神就是我的神', en: "Next · Reading Ruth 1: your God will be my God" } },
    { id: 'curious/43-gideon-and-samson', reason: { zh: '背景 · 士师：底波拉、基甸和参孙', en: "Background · The judges: Deborah, Gideon, and Samson" } },
    { id: 'new/19-making-decisions', reason: { zh: '相关一课 · 怎样做决定：寻求神的带领', en: "Related lesson · Making decisions: seeking God's leading" } },
    { id: 'deeper/92-guide-joshua-judges', reason: { zh: '读深一点 · 逐卷导读：约书亚记和士师记', en: "Going deeper · Book guide: Joshua and Judges" } },
  ],
  'deeper/544-exodus-16': [
    { id: 'deeper/515-exodus-20', reason: { zh: '接着读 · 读出埃及记 20 章：西奈山上的十诫', en: "Next · Reading Exodus 20: the Ten Commandments at Sinai" } },
    { id: 'deeper/118-the-bread-thread', reason: { zh: '读深一点 · 饼的主线：从旷野的吗哪到“生命的粮”', en: "Going deeper · The bread thread: from manna in the wilderness to “the bread of life”" } },
    { id: 'new/97-complaining-and-lament', reason: { zh: '相关一课 · 想抱怨的时候：发怨言和向神倾诉有什么分别？', en: "Related lesson · When you want to complain: grumbling and pouring out your heart to God" } },
  ],
  'deeper/545-numbers-13-14': [
    { id: 'deeper/231-deuteronomy-6', reason: { zh: '接着读 · 读申命记 6 章：以色列啊，你要听', en: "Next · Reading Deuteronomy 6: hear, Israel" } },
    { id: 'curious/93-caleb', reason: { zh: '相关一课 · 迦勒：八十五岁还说“求你将这山地给我”', en: "Related lesson · Caleb: at eighty-five, still saying “give me this hill country”" } },
    { id: 'curious/74-wilderness-years', reason: { zh: '背景 · 旷野四十年：十二个探子和铜蛇', en: "Background · Forty years in the wilderness: twelve spies and a bronze serpent" } },
    { id: 'new/80-courage', reason: { zh: '动手做 · 害怕的时候：“当刚强壮胆”', en: "Try it · When you are afraid: “Be strong and courageous”" } },
  ],
  'deeper/546-nehemiah-4': [
    { id: 'deeper/307-nehemiah-8', reason: { zh: '接着读 · 读尼希米记 8 章：清清楚楚地念，讲明意思', en: "Next · Reading Nehemiah 8: reading distinctly and giving the sense" } },
    { id: 'new/11-gifts-and-serving', reason: { zh: '相关一课 · 恩赐和服事：每个人都有用处', en: "Related lesson · Gifts and serving: everyone has a part" } },
  ],
  'deeper/547-leviticus-19': [
    { id: 'deeper/442-numbers-6', reason: { zh: '接着读 · 读民数记 6 章：拿细耳人的愿和亚伦的祝福', en: "Next · Reading Numbers 6: the Nazirite vow and Aaron's blessing" } },
    { id: 'deeper/164-the-poor-and-the-stranger', reason: { zh: '读深一点 · 孤儿、寡妇和寄居的：圣经怎样关心穷人', en: "Going deeper · The fatherless, the widow, and the foreigner: how Scripture cares for the poor" } },
    { id: 'deeper/509-luke-10', reason: { zh: '相关一课 · 读路加福音 10 章：谁是我的邻舍？不可少的只有一件', en: "Related lesson · Reading Luke 10: who is my neighbor? One thing is needed" } },
    { id: 'deeper/74-guide-leviticus', reason: { zh: '背景 · 逐卷导读：利未记', en: "Background · Book guide: Leviticus" } },
  ],
  'deeper/548-jeremiah-32': [
    { id: 'deeper/236-lamentations-3', reason: { zh: '接着读 · 读耶利米哀歌 3 章：每早晨，这都是新的', en: "Next · Reading Lamentations 3: new every morning" } },
    { id: 'deeper/72-guide-jeremiah', reason: { zh: '背景 · 逐卷导读：耶利米书', en: "Background · Book guide: Jeremiah" } },
  ],
  'deeper/549-micah-5': [
    { id: 'deeper/234-micah-6', reason: { zh: '接着读 · 读弥迦书 6 章：神向你所要的是什么', en: "Next · Reading Micah 6: what does God require of you?" } },
    { id: 'deeper/387-luke-2', reason: { zh: '相关一课 · 读路加福音 2 章：马槽、牧羊人、西面和殿里的少年耶稣', en: "Related lesson · Reading Luke 2: the manger, the shepherds, Simeon, and the boy Jesus in the temple" } },
  ],
};

const data: { tracks: TrackInfo[] } = JSON.parse(document.getElementById('app-data')?.textContent || '{"tracks":[]}');
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T & Element>(sel)) as T[];
const esc = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const ui = (zh: string, en: string) => `<span data-ui="zh">${esc(zh)}</span><span data-ui="en">${esc(en)}</span>`;
const bi = (t: Text) =>
  t.en ? `<span data-lang="zh" class="bi-zh">${esc(t.zh)}</span><span data-lang="en" class="bi-en">${esc(t.en)}</span>` : `<span data-lang="both">${esc(t.zh)}</span>`;
const trackById = (id?: string) => data.tracks.find((t) => t.id === id);
const doneIn = (t: TrackInfo, s: State) => t.lessons.filter((l) => s.completed[l.id]).length;
const nextIn = (t: TrackInfo, s: State) => t.lessons.find((l) => !s.completed[l.id]);

// ---------- toast ----------
let toastTimer: number | undefined;
function toast(zh: string, en: string) {
  const el = document.querySelector<HTMLElement>('[data-toast]');
  if (!el) return;
  el.innerHTML = ui(zh, en);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------- settings ----------
const LANG_LABEL: Record<LangMode, string> = { zh: '中文', both: '中英', en: 'EN' };
function applySettings(s: State) {
  const d = document.documentElement;
  d.dataset.langMode = s.settings.lang;
  d.dataset.theme = s.settings.theme;
  d.dataset.size = s.settings.size;
  d.dataset.hasTrack = s.track ? 'yes' : 'no';
  if (s.track) d.dataset.track = s.track;
  else delete d.dataset.track;
  d.lang = s.settings.lang === 'en' ? 'en' : 'zh-Hans';
  $$('[data-lang-label]').forEach((el) => (el.textContent = LANG_LABEL[s.settings.lang]));
  $$('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === s.settings.lang)));
  $$('[data-set-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === s.settings.theme)));
  $$('[data-set-size]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setSize === s.settings.size)));
}

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  const lang = target.closest<HTMLElement>('[data-set-lang]');
  if (lang) store.update((s) => (s.settings.lang = lang.dataset.setLang as LangMode));
  if (target.closest('[data-cycle-lang]')) {
    const order: LangMode[] = ['zh', 'both', 'en'];
    store.update((s) => (s.settings.lang = order[(order.indexOf(s.settings.lang) + 1) % 3]));
  }
  const theme = target.closest<HTMLElement>('[data-set-theme]');
  if (theme) store.update((s) => (s.settings.theme = theme.dataset.setTheme as State['settings']['theme']));
  const size = target.closest<HTMLElement>('[data-set-size]');
  if (size) store.update((s) => (s.settings.size = size.dataset.setSize as State['settings']['size']));

  const choose = target.closest<HTMLElement>('[data-choose-track], [data-set-track]');
  if (choose) {
    const id = choose.dataset.chooseTrack || choose.dataset.setTrack!;
    store.update((s) => (s.track = id));
    if (choose.dataset.setTrack) toast('已设为我的路径', 'Set as my path');
  }
});

// ---------- progress everywhere ----------
function renderProgress(s: State) {
  for (const t of data.tracks) {
    const done = doneIn(t, s);
    const total = t.lessons.length;
    $$(`[data-track-progress="${t.id}"]`).forEach((ring) => {
      const fg = ring.querySelector<SVGCircleElement>('.ring-fg');
      const c = Number(fg?.dataset.circ || 0);
      fg?.setAttribute('stroke-dashoffset', String(total ? c * (1 - done / total) : c));
      const label = ring.querySelector('[data-ring-label]');
      if (label) label.textContent = `${done}/${total}`;
    });
    $$(`[data-track-count="${t.id}"]`).forEach((el) => (el.textContent = done ? `${done}/${total}` : ''));
    const next = nextIn(t, s);
    for (const u of t.units) {
      const ud = u.lessons.filter((id) => s.completed[id]).length;
      $$(`[data-unit-progress="${t.id}:${u.id}"]`).forEach((el) => {
        el.style.setProperty('--p', u.lessons.length ? String(ud / u.lessons.length) : '0');
        const label = el.querySelector('[data-unit-label]');
        if (label) label.textContent = `${ud}/${u.lessons.length}`;
      });
    }
    for (const l of t.lessons) {
      $$(`[data-lesson-node="${l.id}"]`).forEach((el) => {
        el.classList.toggle('done', Boolean(s.completed[l.id]));
        el.classList.toggle('current', next?.id === l.id);
      });
    }
  }
  const lessons = data.tracks.flatMap((x) => x.lessons).filter((l) => s.completed[l.id]);
  const noteKeys = Object.keys(s.notes || {}).filter((k) => s.notes[k]?.trim());
  const stat = (k: string, v: number) => $$(`[data-stat="${k}"]`).forEach((el) => (el.textContent = String(v)));
  stat('week', store.daysThisWeek(s));
  stat('done', lessons.length);
  stat('minutes', lessons.reduce((a, l) => a + l.minutes, 0));
  stat('notes', noteKeys.length);
  $$('[data-track-card]').forEach((el) => el.classList.toggle('is-mine', el.dataset.trackCard === s.track));
  $$('[data-set-track]').forEach((el) => el.toggleAttribute('hidden', el.dataset.setTrack === s.track));
  $$('[data-is-my-track]').forEach((el) => el.toggleAttribute('hidden', el.dataset.isMyTrack !== s.track));
  renderMyNotes(s);
}

function renderMyNotes(s: State) {
  const box = document.querySelector<HTMLElement>('[data-my-notes]');
  if (!box) return;
  const allLessons = data.tracks.flatMap((t) => t.lessons.map((l) => ({ track: t, lesson: l })));
  const entries = Object.entries(s.notes || {})
    .filter(([, text]) => text && text.trim())
    .map(([id, text]) => ({
      id,
      text: text.trim(),
      found: allLessons.find((x) => x.lesson.id === id),
    }));
  if (!entries.length) {
    box.innerHTML = `<div class="notes-empty">
      <p>${ui('还没有保存的思考笔记。', 'No reflection notes saved yet.')}</p>
      <p class="muted small">${ui('在任意一课的「想一想」下方写下你的体会，会自动保存在本机浏览器中，并随备份文件一起导出。', 'Write your thoughts under "Reflect" in any lesson. They stay in this browser and are included when you export a backup.')}</p>
    </div>`;
    return;
  }
  box.innerHTML = `<ul class="notes-list">${entries
    .map(({ id, text, found }) => {
      const title = found ? bi(found.lesson.title) : esc(id);
      const href = found ? found.lesson.url : '#';
      const trackBadge = found ? `<span class="note-track" style="--accent:${esc(found.track.color)}">${bi(found.track.title)}</span>` : '';
      return `<li class="note-card">
        <div class="note-head">
          <a class="note-lesson-link" href="${href}">${title}</a>
          ${trackBadge}
        </div>
        <p class="note-body">${esc(text)}</p>
      </li>`;
    })
    .join('')}</ul>`;
}

// ---------- home dashboard ----------
function renderHome(s: State) {
  const box = document.querySelector<HTMLElement>('[data-continue]');
  if (!box) return;
  const t = trackById(s.track);
  if (!t) return;
  const next = nextIn(t, s);
  const done = doneIn(t, s);
  document.documentElement.style.setProperty('--accent', t.color);
  $$('[data-home-track]').forEach((el) => (el.innerHTML = bi(t.title)));
  $$('[data-home-track-link]').forEach((el) => el.setAttribute('href', t.url));
  if (next) {
    const unit = t.units.find((u) => u.id === next.unit);
    box.innerHTML = `
      <p class="eyebrow">${done ? ui('继续学习', 'Continue') : ui('从这里开始', 'Start here')}</p>
      <h2 class="continue-title">${bi(next.title)}</h2>
      <p class="muted">${unit ? bi(unit.title) : ''} · ${ui(`约 ${next.minutes} 分钟`, `${next.minutes} min`)}</p>
      <a class="btn btn-primary" href="${next.url}">${done ? ui('继续', 'Continue') : ui('开始第一课', 'Start lesson 1')}</a>`;
  } else if (t.lessons.length) {
    box.innerHTML = `
      <p class="eyebrow">${ui('这条路径已完成', 'Path complete')}</p>
      <h2 class="continue-title">${ui('你已经读完了目前的所有课程', "You've finished every lesson so far")}</h2>
      <p class="muted">${ui('新课程会陆续加入。也可以看看下一条路径。', 'New lessons are on the way. Or explore the next path.')}</p>
      <a class="btn btn-primary" href="${t.url}">${ui('回顾这条路径', 'Review this path')}</a>`;
  }
  renderForYou(s, next?.id);
}

function renderForYou(s: State, primaryNextId?: string) {
  const wrap = document.querySelector<HTMLElement>('[data-for-you-wrap]');
  const grid = document.querySelector<HTMLElement>('[data-for-you]');
  if (!wrap || !grid) return;

  const all = data.tracks.flatMap((t) => t.lessons.map((l) => ({ track: t, lesson: l })));
  const byId = new Map(all.map((x) => [x.lesson.id, x]));

  const recentDoneId = Object.entries(s.completed || {})
    .sort((a, b) => Number(b[1] || 0) - Number(a[1] || 0))
    .map(([id]) => id)[0];
  const anchorId = s.last || recentDoneId || primaryNextId;

  const picks: { track: TrackInfo; lesson: LessonInfo; reason: Text }[] = [];
  const seen = new Set<string>();
  if (primaryNextId) seen.add(primaryNextId);

  const pushPick = (id: string, reason: Text) => {
    if (picks.length >= 3 || seen.has(id) || s.completed[id]) return;
    const found = byId.get(id);
    if (!found) return;
    seen.add(id);
    picks.push({ ...found, reason });
  };

  if (anchorId && RELATED_BRIDGES[anchorId]) {
    for (const b of RELATED_BRIDGES[anchorId]) pushPick(b.id, b.reason);
  }
  if (recentDoneId && recentDoneId !== anchorId && RELATED_BRIDGES[recentDoneId]) {
    for (const b of RELATED_BRIDGES[recentDoneId]) pushPick(b.id, b.reason);
  }

  for (const t of data.tracks) {
    if (t.id === s.track) continue;
    const cand = nextIn(t, s);
    if (cand) {
      pushPick(cand.id, {
        zh: `另一条路径 · ${t.title.zh}`,
        en: `Another path · ${t.title.en || t.title.zh}`,
      });
    }
  }

  if (!picks.length) {
    wrap.setAttribute('hidden', '');
    return;
  }
  wrap.removeAttribute('hidden');
  grid.innerHTML = picks
    .map(
      ({ track, lesson, reason }) => `
      <a class="question-card" href="${lesson.url}">
        <span class="question-tag">${bi(reason)}</span>
        <strong class="question-title">${bi(lesson.title)}</strong>
        <p class="muted small">${bi(lesson.summary)}</p>
        <span class="question-cta">${bi(track.title)} · ${ui(`约 ${lesson.minutes} 分钟`, `${lesson.minutes} min`)}</span>
      </a>`,
    )
    .join('');
}

// ---------- lesson page ----------
function setupLesson() {
  const article = document.querySelector<HTMLElement>('[data-lesson-id]');
  if (!article) return;
  const id = article.dataset.lessonId!;
  if (store.get().last !== id) store.update((s) => (s.last = id));
  const btn = document.querySelector<HTMLButtonElement>('[data-complete]');
  const after = document.querySelector<HTMLElement>('[data-after-complete]');
  const noteInput = document.querySelector<HTMLTextAreaElement>('[data-lesson-note]');
  const noteStatus = document.querySelector<HTMLElement>('[data-note-saved]');
  if (noteInput) {
    noteInput.value = store.get().notes?.[id] || '';
    let noteTimer: number | undefined;
    noteInput.addEventListener('input', () => {
      clearTimeout(noteTimer);
      noteTimer = window.setTimeout(() => {
        store.setNote(id, noteInput.value);
        if (noteStatus) {
          noteStatus.removeAttribute('hidden');
          window.setTimeout(() => noteStatus.setAttribute('hidden', ''), 1800);
        }
      }, 250);
    });
  }
  const paint = (s: State) => {
    const done = Boolean(s.completed[id]);
    btn?.classList.toggle('is-done', done);
    btn?.setAttribute('aria-pressed', String(done));
    after?.toggleAttribute('hidden', !done);
    if (noteInput && document.activeElement !== noteInput) {
      noteInput.value = s.notes?.[id] || '';
    }
  };
  btn?.addEventListener('click', () => {
    const done = !store.get().completed[id];
    store.setComplete(id, done);
    if (done) {
      toast('完成了！做得好', 'Lesson complete. Well done.');
      after?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
  store.subscribe(paint);
  paint(store.get());
}

// ---------- quick check ----------
function setupQuizzes() {
  $$('[data-quiz]').forEach((quiz) => {
    const answer = Number(quiz.dataset.answer);
    const options = $$<HTMLButtonElement>('[data-option]', quiz);
    options.forEach((opt) =>
      opt.addEventListener('click', () => {
        const right = Number(opt.dataset.option) === answer;
        options.forEach((o) => {
          o.disabled = true;
          if (Number(o.dataset.option) === answer) o.classList.add('correct');
        });
        if (!right) opt.classList.add('wrong');
        quiz.classList.add(right ? 'answered-right' : 'answered-wrong');
        quiz.querySelector('[data-quiz-result]')?.removeAttribute('hidden');
      }),
    );
  });
}

// ---------- me page ----------
function setupMe() {
  document.querySelector('[data-export]')?.addEventListener('click', () => {
    const blob = new Blob([store.exportJson()], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `covenant-learn-${store.today()}.json` });
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.querySelector<HTMLInputElement>('[data-import]')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      store.importJson(await file.text());
      toast('已恢复学习记录', 'Progress restored');
    } catch {
      toast('这不是有效的备份文件', 'That is not a valid backup file');
    }
  });
  const reset = document.querySelector<HTMLButtonElement>('[data-reset]');
  reset?.addEventListener('click', () => {
    if (reset.dataset.armed) {
      store.reset();
      delete reset.dataset.armed;
      reset.classList.remove('armed');
      toast('学习记录已清除', 'Progress cleared');
    } else {
      reset.dataset.armed = '1';
      reset.classList.add('armed');
      setTimeout(() => (delete reset.dataset.armed, reset.classList.remove('armed')), 4000);
    }
  });
}

function setupKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.matches('input, textarea, select') || target.isContentEditable)) {
      if (e.key === 'Escape') target.blur();
      return;
    }
    if (e.key === 'l' || e.key === 'L') {
      const order: LangMode[] = ['zh', 'both', 'en'];
      let nextLang: LangMode = 'zh';
      store.update((s) => {
        nextLang = order[(order.indexOf(s.settings.lang) + 1) % 3];
        s.settings.lang = nextLang;
      });
      const msg: Record<LangMode, [string, string]> = {
        zh: ['显示语言：中文', 'Language: Chinese'],
        both: ['显示语言：中英对照', 'Language: Bilingual'],
        en: ['显示语言：English', 'Language: English'],
      };
      toast(msg[nextLang][0], msg[nextLang][1]);
    } else if (e.key === 'ArrowLeft' || e.key === '[') {
      const prev = document.querySelector<HTMLAnchorElement>('[data-prev-lesson]');
      if (prev) window.location.href = prev.href;
    } else if (e.key === 'ArrowRight' || e.key === ']') {
      const next = document.querySelector<HTMLAnchorElement>('[data-next-lesson]');
      if (next) window.location.href = next.href;
    } else if (e.key === 'n' || e.key === 'N') {
      const note = document.querySelector<HTMLTextAreaElement>('[data-lesson-note]');
      if (note) {
        e.preventDefault();
        note.focus();
        note.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else if (e.key === 'c' || e.key === 'C') {
      const btn = document.querySelector<HTMLButtonElement>('[data-complete]');
      if (btn) btn.click();
    }
  });
}

function renderAll(s: State) {
  applySettings(s);
  renderProgress(s);
  renderHome(s);
}

store.subscribe(renderAll);
renderAll(store.get());
setupLesson();
setupQuizzes();
setupMe();
setupKeyboard();

// Keep tabs in sync if progress changes in another tab/window.
window.addEventListener('storage', (e) => {
  if (e.key === store.KEY) store.refresh();
});
