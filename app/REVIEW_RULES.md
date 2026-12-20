# Review Rules | 复习规则

This page says how the app decides when a card comes back. The code is in `src/scripts/store.ts` and the tests are in `tests/store.test.ts`. All of it runs on the reader's device.<br>
这一页说明应用怎样决定一张卡什么时候再出现。代码在 `src/scripts/store.ts`，测试在 `tests/store.test.ts`。全部在读者自己的设备上运行。

- [Kinds of card | 卡的种类](#kinds)
- [The ladder | 阶梯](#ladder)
- [The four answers | 四档](#grades)
- [Other rules | 其他规则](#rules)
- [Word cards | 词语卡](#word-cards)
- [Card packs | 卡包](#packs)
- [Saved data | 存下来的数据](#saved-data)

<a id="kinds"></a>
## Kinds of Card | 卡的种类

| Key / 键 | Card / 卡 | Comes from / 来源 |
| --- | --- | --- |
| `q:<lesson>#<n>` | A quiz question / 测验题 | A lesson's quick check / 课程的小测验 |
| `w:<id>` | A word / 词语 | The glossary, when a lesson that uses the word is completed / 词汇表；读完用到这个词的课时加入 |
| `v:<reference>` | A verse / 经文 | A verse the reader saved / 读者收藏的经文 |
| `b:<book>` | A Bible book / 书卷 | The list of the 66 books / 66 卷书的列表 |

All four kinds use one schedule.<br>
四种卡用同一套排期。

<a id="ladder"></a>
## The Ladder | 阶梯

A card sits on a rung from 0 to 4. On rung 0 it comes back the next day. On rungs 1, 2, 3 and 4 it comes back after 1, 3, 7 and 21 days. A card that climbs past rung 4 rests and does not come back.<br>
每张卡在第 0 到第 4 格中的一格。第 0 格第二天再出现；第 1、2、3、4 格分别隔 1、3、7、21 天再出现。升过第 4 格的卡不再出现。

A card on rung 3 or higher counts as remembered. By then the reader answered it right after 1 day and again after 3 days.<br>
到第 3 格及以上算“记住”。这时读者已经隔 1 天答对过一次，隔 3 天又答对过一次。

<a id="grades"></a>
## The Four Answers | 四档

| Answer / 档 | Words / 意思 | What happens / 排期 |
| --- | --- | --- |
| 1 · Not yet / 没想起来 | The reader could not recall it. / 想不起来。 | Back to rung 0, due tomorrow. / 回到第 0 格，明天再出现。 |
| 2 · Partly / 想起一部分 | Half right, or mixed up with another word. / 对了一半，或者和别的词弄混了。 | Stays on its rung and comes back after the same gap. / 留在原格，隔同样的天数再出现。 |
| 3 · Yes / 想起来了 | Right. / 答对了。 | Up one rung. / 升一格。 |
| 4 · At once / 脱口而出 | Right without thinking. / 不用想就答对。 | Up two rungs. / 升两格。 |

The app marks a quiz question itself: a right answer counts as 3 and a wrong one as 1.<br>
测验题由应用判对错：答对算第 3 档，答错算第 1 档。

“Partly” never pushes a card further away, so a reader who picks it after forgetting does no harm.<br>
“想起一部分”不会把卡推远，所以读者忘了却按了它，也不会出问题。

<a id="rules"></a>
## Other Rules | 其他规则

1. A card answered before it is due keeps its rung and its date. Answering it again on the same day cannot move it up. A wrong answer still starts it again.<br>没到期的卡答对不升格，日期也不变，所以同一天反复答对不会升格。答错照样回到第 0 格。
2. A card answered right later than planned, after at least as many days as the next rung's gap, climbs one rung more. A card never climbs more than two rungs at a time.<br>比计划晚、并且隔的天数已经达到下一格的间隔时还答对，多升一格。一次最多升两格。
3. A card the reader marks as easy to mix up uses gaps of 1, 1, 3 and 7 days, climbs one rung at a time, and comes first in a round.<br>读者标为“容易混淆”的卡，间隔改为 1、1、3、7 天，每次只升一格，并排在一轮的最前面。
4. After two misses in a row, the review points the reader back to the lesson or the glossary entry.<br>连续两次没想起来，复习页给出回到这一课或词汇表条目的链接。
5. A word card asks for recall on rungs 0 and 1. From rung 2 it asks the reader to explain the word in their own words, and it cannot climb past rung 2 until they have done so once. The question puts the word in a setting, such as a friend at church for the first time, a child or a coworker, and the setting changes from day to day. A word with an easy-to-mix-up partner is sometimes asked against that partner. The 59 words in the glossary's first five groups also have a setting written for that word alone, used on alternate days.<br>词语卡在第 0、1 格问回想；从第 2 格起请读者用自己的话讲这个词，讲对过一次之前不能升过第 2 格。问题会给一个场合，例如第一次来教会的朋友、孩子或同事，场合每天换。有容易混淆的词的，有时会问两个词的区别。词汇表前五组的 59 个词，另有为这个词单独写的场合，隔天出现。
6. With “Listen to verses” on, a verse card is read aloud by the device's own voice with the words hidden. The switch appears only when the device has a voice for the reading language. Nothing is downloaded.<br>打开“听经文”以后，经文卡由设备自带的朗读读出来，不显示文字。只有设备有这种阅读语言的朗读声音时，才显示这个开关。不下载任何东西。

<a id="word-cards"></a>
## Word Cards | 词语卡

The back of a word card shows the glossary definition. For 126 words it also shows an example verse, and for 20 words it shows the definition of a word that is easy to mix up with it, such as grace and mercy. Both come from `src/data/cards/words.yaml` and are checked by `tools/check_cards.py`.<br>
词语卡的背面显示词汇表里的释义。其中 126 个词还显示一节例句；20 个词还并排显示一个容易和它混淆的词的释义，例如恩典和怜悯。这两样都写在 `src/data/cards/words.yaml`，由 `tools/check_cards.py` 检查。

<a id="packs"></a>
## Card Packs | 卡包

A reader can add card packs at `/packs/` and practise without reading a lesson first. The packs are built from what the site already has: the ten stops of the story line on “First Steps in the Bible Story”, the glossary groups (including Further Study, whose words are not linked in lessons), the 66 books in their eight groups, 29 people from the topics page, the 25 places on the library page “Places of the Bible”, and, for each unit, the single verses its lessons quote. A reader who finishes every lesson of a unit is offered that unit's verses on the path page.<br>
读者可以在 `/packs/` 加入卡包，不读课也能练。卡包都由网站已有的内容生成：“圣经故事线第一步”一页的十站故事主线、词汇表各组的词（包括“继续研读”一组，这一组的词在课程里不加链接）、按八组分的 66 卷书、“主题和人物”页上的 29 个人物、资料库“圣经地名”一页里的 25 个地方，以及每个单元各课引用的单节经文。读完一个单元的全部课程以后，路径页会提出把这个单元的经文加入训练。

A round shows the due cards first. If there is room, it adds cards from the reader's packs that they have not met, taking turns between packs, and at most 5 new cards a day.<br>
一轮先出到期的卡。还有空位时，再从读者的卡包里加没练过的卡，几个卡包轮流出，每天最多 5 张新卡。

A book card asks which group a book belongs to, or which book comes after it.<br>
书卷卡问一卷书属于哪一组，或者它后面是哪一卷。

A person card asks who the person is. Its back shows one verse that names them, from `src/data/cards/people.yaml`, and up to five lessons whose titles name them. Names that stand for more than one person in the lessons, such as 雅各 (Jacob or James), have no card.<br>
人物卡问这个人是谁。背面显示一节提到这个人的经文（写在 `src/data/cards/people.yaml`），以及最多五课标题里提到这个人的课。在课程里指不止一个人的名字（例如“雅各”，可能指旧约的雅各，也可能指新约里叫雅各的人）没有卡。

A place card asks what happened there. Its back shows the note and the chapters to read from the places page, word for word, with a link to that page.<br>
地名卡问那里发生过什么。背面逐字显示“圣经地名”一页里的说明和该读的章节，并链接到那一页。

A story-line card asks what a stop is about, or which stop comes next. Its back shows the stop's note and reading from the First Steps page, word for word.<br>
故事主线卡问一站讲什么，或者它后面是哪一站。背面逐字显示“圣经故事线第一步”一页里这一站的说明和该读的经文。

<a id="saved-data"></a>
## Saved Data | 存下来的数据

Progress is saved in the browser under the key `covenant-learn:v2`. Each card keeps its rung, its due date, the date of the last answer, and whether it is marked as easy to mix up. Backups are files of the same data. A backup from the first version of the app cannot be imported, and a first-version state on the device is replaced; only its reading settings and chosen path are kept.<br>
进度存在浏览器里，键名是 `covenant-learn:v2`。每张卡记下第几格、到期日、上次作答的日期，以及是否标为容易混淆。备份文件就是这些数据。第一版应用的备份不能导入；设备上第一版的进度会被替换，只保留阅读设置和选定的路径。

[Back to the app guide | 返回应用说明](./README.md)
