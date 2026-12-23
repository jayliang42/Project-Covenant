# Content Guide | 内容编辑指南

All learning content lives in `src/content/`. You only edit Markdown and YAML; the pages, navigation, progress and offline cache update themselves on the next build.<br>
所有课程内容都在 `src/content/` 里。只需要改 Markdown 和 YAML，页面、导航、进度和离线缓存会在下次构建时自动更新。

```text
src/content/
  tracks/            一条路径一个 YAML（好奇 / 慕道 / 初信 / 深耕）
    curious.yaml
    seeking.yaml
    new.yaml
    deeper.yaml
  lessons/           一课一个 Markdown，放在所属路径的文件夹里
    curious/01-a-library-of-books.md
    ...
```

<a id="add-a-lesson"></a>
## Add a Lesson | 加一课

1. Create a file in the track's folder, e.g. `src/content/lessons/new/06-why-church.md`. The file name becomes the URL, so use lowercase English and hyphens.<br>
   在对应路径的文件夹里新建文件，例如 `src/content/lessons/new/06-why-church.md`。文件名会成为网址，请用小写英文和连字符。
2. Copy the template below, fill in the fields, and write the body.<br>
   复制下面的模板，填好字段，再写正文。
3. Run `npm run dev` to preview, or `npm run build` to check everything.<br>
   运行 `npm run dev` 预览，或 `npm run build` 做完整检查。

```markdown
---
title: { zh: 为什么要去教会, en: Why go to church? }
summary:
  zh: 一句话说明这一课讲什么。
  en: One sentence on what this lesson covers.
unit: church            # 必须是该路径 YAML 里某个单元的 id
order: 2                # 单元内的顺序，可以用 1.5 插队
minutes: 6              # 预计阅读分钟数
status: published       # published 上线；planned 只显示“筹备中”
review: draft           # AI 核对过改成 checked；人工审过改成 reviewed，页面只给 reviewed 显示“已人工审阅”和年月
art: table-fellowship   # 可选：../assets/art/ 里的插画名（不带 .svg）
scripture:
  - { ref: "来 10:24-25", refEn: "Hebrews 10:24-25" }
reflect:                # 2026-12 起页面暂不显示，课末只留“我的笔记”；字段照常写、照常检查
  - { zh: 一个思考题。, en: A reflection question. }
check:
  - q: { zh: 一个小测验问题？, en: A quiz question? }
    options:
      - { zh: 选项 A, en: Option A }
      - { zh: 选项 B, en: Option B }
    answer: 1           # 正确选项的位置，从 0 开始数
    explain: { zh: 为什么。, en: Why. }
further:
  - label: { zh: 资料库里的相关页面, en: Related library page }
    path: "Bible_Timeline/Key_Passages_Bilingual.md"
    why: { zh: 一句话说明为什么值得延伸读这篇资料。, en: One sentence on why this deep-dive page is worth reading next. }
sources:                # 可选：核对史实时用的公开资料，显示在课文末尾
  - label: { zh: 资料名称（出处）, en: Source title (publisher) }
    url: "https://example.org/page"
---

## 小标题 | Heading

中文段落。<br>
English paragraph.
```

<a id="yaml-pitfall"></a>
## One YAML Pitfall | 一个 YAML 陷阱

In the one-line `{ zh: ..., en: ... }` form, a value that contains an English comma `,` or a colon followed by a space must be wrapped in double quotes. Chinese punctuation (，：) is fine without quotes. If you forget, the build stops and names the file and the stray key.<br>
在单行的 `{ zh: ..., en: ... }` 写法里，如果值含有英文逗号 `,` 或“冒号＋空格”，必须用双引号包起来；中文标点（，：）不需要。忘了加引号时，构建会报错并指出是哪个文件、哪个多出来的键。

```yaml
summary: { zh: 读经与祷告, en: "Reading, prayer and rest" }   # ✅
summary: { zh: 读经与祷告, en: Reading, prayer and rest }     # ❌ 构建报错
```

For long text, the two-line form avoids the problem entirely:<br>
长文字用分行写法就不会遇到这个问题：

```yaml
summary:
  zh: 这里可以随便用标点，包括英文逗号, 和冒号: 都没问题。
  en: Anything goes here, including commas, and colons.
```

<a id="writing-bilingual"></a>
## Writing in Two Languages | 双语写法

The reader can switch between 中文, EN and 中英. The app works out each paragraph's language automatically, so just write naturally in any of these ways:<br>
读者可以在“中文 / EN / 中英”之间切换。应用会自动判断每段的语言，用下面任意一种写法即可：

- Separate paragraphs: a Chinese paragraph, a blank line, then the English paragraph (either order).<br>分开两段：中文一段，空一行，英文一段（顺序不限）。
- One paragraph with `<br>` between the languages, as in the existing library.<br>同一段里用 `<br>` 隔开两种语言，与现有资料库写法相同。
- Headings as `中文 | English`.<br>标题写成 `中文 | English`。
- List items as `中文<br>English`.<br>列表项写成 `中文<br>English`。

English is optional while drafting; untranslated text is shown in every mode. Tables are always shown in full.<br>
草稿阶段英文可以先不写，没有翻译的内容在所有模式下都会显示。表格总是完整显示。

In 中英 mode, a paragraph whose two halves split into the same number of sentences is shown one Chinese sentence, then its English sentence. Keep the sentences in the same order in both languages and this happens on its own; otherwise the paragraph is shown half by half. Readers can switch to the paragraph layout on the 我的 page.<br>
中英模式下，如果一段的中英文能分成同样多的句子，就一句中文接一句英文显示。两种语言的句子顺序一致，就会自动这样排；对不上的段落按半段显示。读者可以在“我的”页面改回逐段显示。

## Library Documents in the App | 学堂里的资料库文档

Nearly thirty library documents (timelines, people, places, covenants, parables, miracles, reading lists and others) are read inside the app at `/ref/<slug>/`. The list is in `src/data/reference.mjs`; the text is loaded straight from the repository file, so edit the library file, not a copy. Links between these documents, to the glossary and to shared art are pointed at the app's own pages when it builds; links to other library pages open the library site.<br>
资料库里近三十篇常用文档（时间线、人物、地名、约、比喻、神迹、推荐书单等）在学堂里直接读，网址是 `/ref/<slug>/`。名单在 `src/data/reference.mjs`；正文直接读仓库里的原文件，所以要改就改资料库的文件，不要复制一份。构建时，这些文档之间、到词汇表和插画的链接会改指学堂自己的页面；指向其他资料库页面的链接仍然打开资料库网站。

<a id="plain-writing"></a>
## Plain Writing | 平实的写法

Lessons should read like one person explaining something to a friend. The full rule is section 8 of the repository `AGENTS.md`; the short version is below.<br>
课程读起来应该像一个人在给朋友讲解。完整规则见仓库 `AGENTS.md` 第 8 节，下面是简要版。

- State the point directly. Do not use "not X but Y" or "not just X but also Y".<br>直接说要说的事。不用“不是……而是……”“不只是……更是……”。
- Let people and God do the acting. Use few metaphors and write no slogans.<br>让人和神作动作的主语。少用比喻，不写金句。
- Keep the subject close to its verb, and put one idea in one sentence.<br>主语和谓语靠近，一句话只讲一件事。
- Keep the connecting words a reader needs. Do not compress a sentence until it must be read twice.<br>保留读者需要的连接词。不要把句子压缩到要读两遍才懂。
- Avoid intensifying words such as "profound", "crucial", and "truly".<br>不用“深刻”“极其”“真正”“核心”这类强调词。
- Use a short phrase or a question as a heading. In English, avoid em dashes.<br>标题用短语或问句。中文不用破折号（——）插入补充说明。
- A style edit must leave the facts unchanged.<br>改文风时不能改变事实。

<a id="scripture"></a>
## Scripture | 经文

`refEn` is used to build a link to an online reader (configured in `src/config.ts`). Only put verse wording in `text` if it is public domain: 和合本 (1919) for Chinese and the World English Bible (WEB) for English. Do not paste ESV, NIV, 新译本 or other copyrighted text.<br>
`refEn` 用来生成外部经文阅读链接（在 `src/config.ts` 设置）。只有公有领域的译本才能把经文原文写进 `text`：中文用和合本（1919），英文用 World English Bible（WEB）。不要贴 ESV、NIV、新译本等有版权的经文。

<a id="units-and-tracks"></a>
## Units and Tracks | 单元与路径

- To add, rename or reorder a unit, edit the `units` list in the track's YAML. The order in the list is the order on screen.<br>加单元、改名或调整顺序，改对应路径 YAML 里的 `units` 列表；列表顺序就是显示顺序。
- A unit with no lessons yet shows “coming soon”. A lesson with `status: planned` only needs `title`, `summary`, `unit` and `order`. This is a handy way to plan the roadmap.<br>还没有课的单元会显示“筹备中”。`status: planned` 的课只需要 `title`、`summary`、`unit`、`order`，可以拿来先排课程规划。
- A new track needs a YAML file in `tracks/`, a folder in `lessons/`, and its id added to `TRACK_ORDER` in `src/config.ts`.<br>新增一条路径：在 `tracks/` 加 YAML，在 `lessons/` 加同名文件夹，并把 id 加进 `src/config.ts` 的 `TRACK_ORDER`。

<a id="sources-and-review"></a>
## Sources and Unit Reviews | 资料来源和单元回顾

- List the public sources used to check a lesson's dates, numbers and history under `sources`. They are shown at the end of the lesson. A lesson that only explains Scripture can leave the list empty.<br>核对一课的年代、数字和史实时用过的公开资料，写在 `sources` 里，会显示在课文末尾。只讲解经文的课可以不写。
- When traditions disagree on a topic, describe each view in its own words and name the tradition that holds it. Do not present one view as the only Christian view.<br>各传统看法不同的题目，要按各自的说法分别写出来，并写明是哪个传统的看法。不要把其中一种写成基督教唯一的看法。
- Every unit with two or more published lessons gets a review page at `review/<track>/<unit>/`. The page is built from the lessons: it lists each summary and takes the last quiz question of each lesson. There is nothing extra to write.<br>有两课以上已上线课程的单元，会自动生成单元回顾页 `review/<路径>/<单元>/`。页面内容来自各课：列出每课的摘要，并取每课的最后一道测验题。不需要另外写内容。

<a id="study-template"></a>
## Chapter-Reading Template | 逐章读经的模板

A chapter-reading lesson should take the reader through the text, in the order observe, interpret, apply. The whole chapter is shown on the page automatically, so the body does not need long quotations.<br>
逐章读经课要带读者按“观察、解释、应用”读经文。整章经文由页面自动放出来，正文不需要大段引用。

```yaml
before:                       # 读之前：两三句定位，加一个读的时候要留意的事
  zh: "……"
  en: "..."
study:                        # 三层问题，页面显示为“查经问题”
  observe:                    # 观察：看着经文就能回答
    - { zh: "……", en: "..." }
  interpret:                  # 解释：这是什么意思
    - { zh: "……", en: "..." }
  apply:                      # 应用：我怎样回应
    - { zh: "……", en: "..." }
hard:                         # 难点：读者真会卡住的一处，写出主要的几种读法
  q: { zh: "……", en: "..." }
  a: { zh: "……", en: "..." }
```

- Summary: at most 60 Chinese characters, no quotations. One sentence on what the passage is, one on why it matters.<br>摘要不超过 60 个汉字，不放引文：一句讲这段经文是什么，一句讲为什么值得读。
- Body: for each section, first what the text says (structure, repeated words, contrasts), then what it means (setting, key words, and the main readings where interpreters differ), then how it connects to the rest of Scripture. Aim for at least 500 Chinese characters of explanation, not counting quotations.<br>正文每一段先写经文说了什么（结构、重复的词、对比），再写它的意思（背景、关键词、解经者有分歧处的主要读法），最后连到整本圣经。讲解（不算引文）不少于 500 个汉字。
- Do not write sentences whose only job is to point at another lesson. The page lists the earlier and next chapter, the book guide and related lessons by itself. Mention another lesson only when it adds something, using its exact title in “ ” so that it becomes a link.<br>不要写只为了指向另一课的句子。上一章、下一章、导读和相关课程由页面自动列出。只有确实有帮助的时候才提另一课，用“ ”括住它的准确标题，页面会自动变成链接。
- Quiz: three or four questions, at least one that tests understanding. Wrong options come from the same chapter or from common misreadings. The explanation says why. The page shuffles the options, so the order in the file does not matter.<br>测验三到四题，至少一题考理解。错误选项取自同一章或常见的误读。解释要说明为什么。页面会打乱选项，文件里的顺序无所谓。

<a id="question-types"></a>
## Question Types | 题型

A quiz question is multiple choice unless it has a `type`. The three other types are answered by tapping, are marked on the device, and come back in the daily review like any other question.<br>
测验题不写 `type` 就是选择题。另外三种题型都用点选作答，在本机判分，也和别的题一样进入每日复习。

```yaml
check:
  - type: order               # 排序：items 按正确的先后写，3 到 5 项；页面会打乱
    q: { zh: "把这几件事按经文的先后排好。", en: "Put these events in the order the passage gives." }
    items:
      - { zh: "……", en: "..." }
      - { zh: "……", en: "..." }
      - { zh: "……", en: "..." }
    explain: { zh: "……", en: "..." }
  - type: match               # 配对：3 到 4 对；读者给左边每一项选右边的一项
    q: { zh: "谁说了哪句话？", en: "Who said what?" }
    pairs:
      - { left: { zh: "……", en: "..." }, right: { zh: "……", en: "..." } }
    explain: { zh: "……", en: "..." }
  - type: cloze               # 填空：从本课的一处经文块里挖掉几个字
    verse: Mark 10:14         # 那处经文块的 refEn
    blank: { zh: "小孩子", en: "little children" }   # 挖掉的字，必须是经文块原文里的字
    options:                  # 两个错误选项
      - { zh: "……", en: "..." }
      - { zh: "……", en: "..." }
    explain: { zh: "……", en: "..." }
```

- Order: use only an order the passage itself states. Do not ask for an order the reader would have to infer. The reader is right only when every item is in place.<br>排序题只取经文里写明的先后，不考要靠推测的顺序。每一项都排对才算对。
- Match: keep each right-hand item short, because it is shown on a small card, and in some places in a drop-down list.<br>配对题右边的每一项要短，因为它显示在小卡片上，有些地方显示在下拉列表里。
- Cloze: the scripture block must have its `text`. Take out a word or phrase that carries the point of the verse.<br>填空题指向的经文块必须有 `text`。挖掉的应当是这节经文里要紧的词。
- `q` may be left out for these three types; the page then shows a standard instruction.<br>这三种题可以不写 `q`，页面会显示一句通用的说明。

<a id="step-lessons"></a>
## Lessons Read One Screen at a Time | 一屏一屏读的课

With `steps: true` a lesson opens as one `## ` section on a screen, with a question after some of them. The reader can still show the whole lesson, and without JavaScript the page is a normal lesson.<br>
写上 `steps: true`，一课就一屏显示一个 `## ` 小节，有些小节后面出一道题。读者仍然可以显示整课；没有 JavaScript 时，页面就是普通的一课。

| Field / 字段 | Meaning / 含义 |
| --- | --- |
| `steps: true` | Read one section at a time. / 一节一节地读。 |
| `section: 2` (in a question / 写在题目里) | Ask after the second `## ` section. Without it the question comes at the end. / 第二个 `## ` 小节后面出这道题；不写就放在最后。 |
| `figures: [{ id: hagar-road, section: 4 }]` | Show a drawing from `app/src/data/figures/` with that section. / 在那一节显示 `app/src/data/figures/` 里的一张图。 |

- Aim for four or five sections of a few short paragraphs, and three to five questions. Do not ask after every section.<br>大约四五节，每节几小段，全课三到五道题。不要每节都出题。
- A question also appears alone in the daily review. Name the person and the event, and never write “this section”.<br>题目也会单独出现在每日复习里。写明是谁、哪件事，不写“这一段”。
- Ask why something happened, what the text leaves unsaid, or what comes next. Do not ask for a word the reader has just read.<br>问事情为什么发生、经文没有说什么，或者接下来怎样。不要考读者刚读过的一个词。
- A question may let the reader guess before the next section. The verse it names must give the answer.<br>可以让读者先猜再读下一节，但题目里写的经节必须给出答案。
- Check that a drawing does not show the answer to a question that comes after it.<br>检查图里有没有提前露出后面题目的答案。
- After you join or split sections, correct every `section` number.<br>合并或拆开小节以后，改正每个 `section` 的数字。

<a id="unit-size"></a>
## Course Size | 课程的大小

A unit is a course a reader can finish: 5 to 15 lessons is ideal, 25 is the limit. When a unit grows past that, split it in the track's YAML and set `unit` and `order` in the lessons. Lesson file names never change, so readers keep their progress.<br>
一个单元就是读者读得完的一门课：5 到 15 课最好，上限 25 课。超过了就在路径的 YAML 里拆开，并改课程里的 `unit` 和 `order`。课程的文件名不改，读者的进度就不会丢。

<a id="source-tiers"></a>
## Source Tiers | 来源的分级

1. Primary texts: Scripture, creeds, confessions, council documents, the writings of the person discussed.<br>一手文献：圣经、信经、信条、会议文献、所讲人物自己的著作。
2. Standard reference works and academic or institutional pages.<br>标准工具书，学术机构或教会机构的页面。
3. General encyclopedias. Use them to find the first two kinds; do not rely on one alone for a disputed claim.<br>综合性百科。用来找到前两类；有争议的说法不能只靠它。

Say which sentence in the lesson a source supports when that is not obvious. A lesson that states historical facts lists its sources; see also [REVIEW_PLAN.md](./REVIEW_PLAN.md).<br>
来源支持的是正文里的哪一句，不明显的时候要写出来。讲历史事实的课要列来源；另见 [REVIEW_PLAN.md](./REVIEW_PLAN.md)。

<a id="lesson-checks"></a>
## Checking Lessons | 检查课程

`tools/check_lessons.py` checks every lesson for the plain-writing patterns, bilingual pairing, scripture wording against the 1919 Union text and the WEB, and quoted verses in the body. CI runs it on every pull request. See [tools/README.md](./tools/README.md).<br>
`tools/check_lessons.py` 检查每一课的文风、中英配对、经文块是否和 1919 年和合本及 WEB 原文一致，以及正文里引用的经文。每个 PR 的 CI 都会运行它。说明见 [tools/README.md](./tools/README.md)。

<a id="build-checks"></a>
## What the Build Checks | 构建会检查什么

The build fails with a clear message if a lesson names a unit that does not exist, a quiz answer is out of range, a published lesson has no body, a required field is missing, or a track is missing from `TRACK_ORDER`.<br>
如果某课写了不存在的单元、测验答案超出选项范围、已上线的课没有正文、缺少必填字段，或者路径没有写进 `TRACK_ORDER`，构建会失败并给出清楚的提示。

[Back to app README | 返回应用说明](./README.md)
