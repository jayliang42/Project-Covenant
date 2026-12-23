# Lesson Tools | 课程工具

These scripts check and prepare the lessons in `src/content/lessons/`. They need Python 3 and the `pyyaml` package.<br>
这些脚本用来检查和准备 `src/content/lessons/` 里的课程。运行需要 Python 3 和 `pyyaml` 包。

<a id="check"></a>
## Check the Lessons | 检查课程

```bash
python3 app/tools/check_lessons.py            # all lessons | 全部课程
python3 app/tools/check_lessons.py FILE...    # some lessons | 指定的课程
```

The check reports these kinds of problem:<br>
检查会报告下面几类问题：

- Plain-writing patterns from section 8 of `AGENTS.md`, such as "not X but Y", intensifiers and dashes.<br>`AGENTS.md` 第 8 节列出的文风问题，例如“不是……而是……”、强调词和破折号。
- A Chinese paragraph without its English pair, or a heading without `中文 | English`.<br>中文段落后面没有对应的英文，或者标题没有写成 `中文 | English`。
- A scripture block whose wording differs from the 1919 Chinese Union Version or the World English Bible.<br>经文块的文字和 1919 年和合本或 World English Bible 不一致。
- A quoted verse in the body, written as `“…”（约 3:16）` or `“…” (John 3:16)`, whose words are not in the cited verses.<br>正文里写成 `“…”（约 3:16）` 或 `“…” (John 3:16)` 的引文，文字不在所引的经节里。
- In a chapter-reading lesson, a quote that names only a verse of its own chapter, written as `“…”（12 节）` or `“…” (verse 12)`, whose words are not in that verse. The body, summary, study questions, hard spot and quiz are all checked. A quote cited as `“…”（3:16）` or `“…” (3:16)`, with no book name, is checked against that chapter and verse of the lesson's own book.<br>读章节的课里只写本章节数的引文，写成 `“…”（12 节）` 或 `“…” (verse 12)`，文字不在那一节里。正文、摘要、思考题、难点和小测验都查。只写章节、不写书名的引文，写成 `“…”（3:16）` 或 `“…” (3:16)`，按本课这卷书的那一章那一节查。

CI runs this check on every pull request. Both CI and a local run read the verses from `scripture-lock.json`, so the two agree and no download is needed. Add `--from-sources` to read the downloaded texts instead.<br>
每个 PR 的 CI 都会运行这项检查。CI 和本地都从 `scripture-lock.json` 读取经文，所以两边结果相同，也不需要下载。要改读下载的原文，加 `--from-sources`。

<a id="template-rules"></a>
## Template Rules | 模板规则

The check also measures the numbers that `CONTENT_GUIDE.md` asks for. The rules are in `lesson_rules.py`.<br>
检查还会量 `CONTENT_GUIDE.md` 里要求的数字。规则写在 `lesson_rules.py` 里。

For a chapter-reading lesson (one with `study`):<br>
逐章读经的课（有 `study` 字段的课）：

- At least 500 Chinese characters of explanation; quotations are at most 25% of the body; no quotation is longer than 20 Chinese characters.<br>讲解不少于 500 个汉字；引文不超过正文的 25%；一处引文不超过 20 个汉字。
- Headings carry a verse range in both languages, such as `（13–16 节）` and `(verses 13–16)`, and together cover at least 80% of the chapter. One heading without a range is allowed.<br>小标题中英文都带节数范围，例如 `（13–16 节）` 和 `(verses 13–16)`，合起来覆盖全章八成以上的经节。允许有一个不带节数的小标题。
- Verse numbers named in the body exist in the chapter.<br>正文提到的节数在这一章的范围以内。
- The first sentence of `before` is not shared with another lesson; no sentence only points to another lesson; `reflect` is gone; there are three or four quiz questions.<br>`before` 的第一句不和别的课相同；没有只为指向另一课的句子；不再有 `reflect`；测验三到四题。

For every lesson:<br>
所有的课：

- The summary has at most 60 Chinese characters (65 outside chapter-reading lessons) and holds no quotation.<br>摘要不超过 60 个汉字（逐章读经以外的课 65 个），不含引文。
- A quiz explanation says why in at least 15 Chinese characters; a bare reference is not enough.<br>测验的解释用不少于 15 个汉字说明为什么，只写出处不算。
- The right answer is not much longer than the wrong ones: at most 1.25 times their average length, or under three characters longer.<br>正确答案不比错误选项长很多：不超过它们平均长度的 1.25 倍，或者只长不到 3 个字。
- `order`, `match` and `cloze` questions have the fields they need.<br>`order`、`match`、`cloze` 三种题的字段齐全。

How the numbers are counted: only Chinese characters count. The Chinese half of each line is the text before `<br>`. A quotation is the text inside “ ” that holds six or more Chinese characters. Explanation is the body minus quotations.<br>
数字的口径：只算汉字。每一行 `<br>` 之前是中文。“引文”是“”里 6 个汉字以上的内容。“讲解”是正文减去引文。

`template-baseline.json` used to list the lessons that did not meet a rule yet. The list reached zero on 2026-12-10 and the file was removed, so every lesson must now pass every rule. Do not bring the file back to let a lesson through; fix the lesson.<br>
`template-baseline.json` 原来记着还不达标的课。名单在 2026-12-10 清空，文件已经删除，现在每一课都必须通过每一条规则。不要为了放行某一课把文件加回来，要改课文。

<a id="review"></a>
## Review by an Agent | agent 审阅

The checks above cannot tell whether a lesson says what the passage says or whether a quiz key is right. An agent that did not write the lesson checks that.<br>
上面的检查判断不了课文讲的是不是经文说的，也判断不了测验答案对不对。这些由一个没有写这一课的 agent 来查。

```bash
python3 app/tools/review_packet.py make --out DIR FILE...          # named lessons | 指定的课
python3 app/tools/review_packet.py make --out DIR --changed origin/main   # changed lessons | 改过的课
python3 app/tools/review_packet.py make --out DIR --sample 20 --seed 202701   # a sample | 随机抽样
python3 app/tools/review_packet.py grade --packets DIR
```

`make` writes one packet per lesson: the passage, the lesson, and the quiz with its options shuffled and no key. The key and the explanations go in a second file that the reviewer opens after answering. `grade` compares the reviewer's answers with the key and lists its findings. It exits with 1 when a key is disputed, an error is filed, or a lesson has no findings file.<br>
`make` 给每一课写一份材料：经文、课文，以及选项打乱、不带答案的测验。答案和解释放在另一个文件里，审的 agent 做完题再打开。`grade` 把它的答案和标准答案对照，并列出它记录的问题。有答案对不上、有 error 级的问题，或者某一课没有交记录文件时，退出码是 1。

Give each `make` a new folder. It stops when the folder already holds a `key.json`, because a second set would drop the first one from grading. `review_bench.py make` stops in the same way.<br>
每次 `make` 都用一个新文件夹。文件夹里已经有 `key.json` 时它会停下来，因为第二批材料会让第一批不再被批改。`review_bench.py make` 也会这样停下来。

A lesson that lists sources gets a note that the reviewer may open those sources, and only those. A chapter-reading lesson gets its whole chapter when `.sources/` is present. Without it the packet holds only the cited verses.<br>
列了来源的课，材料里会注明审的 agent 可以打开这些来源，而且只能打开这些。有 `.sources/` 时，逐章读经的课会带上整章经文。没有的话，材料里只有课文引用的经节。

The same script makes packets for the glossary, one packet per group:<br>
同一个脚本也能给词汇表生成材料，每组词一份：

```bash
python3 app/tools/review_packet.py groups
python3 app/tools/review_packet.py make --out DIR --glossary terms-0
python3 app/tools/review_packet.py make --out DIR --glossary all --changed origin/main
python3 app/tools/review_packet.py grade --packets DIR
```

`groups` lists the id of each group, its number of entries, and how many of them have an entry in `words.yaml`. Repeat `--glossary` to take several groups, or write `all`. With `--changed`, the packets hold only the entries whose glossary text or word card has changed since the branch left that ref. Changes that are not committed yet are included. A group whose only change is its heading or introduction still gets a packet, with 0 entries. One line names the entries that were deleted.<br>
`groups` 列出每组的 id、条目数，以及其中有多少条在 `words.yaml` 里有内容。要取几组，就重复写 `--glossary`，也可以写 `all`。加上 `--changed`，材料里只有从分支离开那个 ref 以后，词汇表文字或词语卡改过的条目。还没有提交的改动也算在内。只改了标题或说明的一组词，也会有一份材料，里面有 0 个条目。被删掉的条目会用一行印出来。

A packet shows each entry in both languages, the verses it names with their text, the pages it links to, and its word card. It has no quiz, so there is no second file. The reviewer lists the entries it has read under `reviewed`, and `grade` reports a missing entry as `INVALID`. In the last line of `grade`, one group counts as one lesson.<br>
材料里有每个条目的中英文、它列出的经节和经文、它链接到的页面，以及它的词语卡。材料没有测验，所以没有第二个文件。审的 agent 把读过的条目列在 `reviewed` 里，缺了条目，`grade` 会报告 `INVALID`。`grade` 的最后一行里，一组词算作一课。

The lock does not hold every verse the glossary names. Run `fetch_sources.py` first to get them all. Without it, `make` prints the number of verses without text, and the packet names them.<br>
锁文件没有收录词汇表列出的每一节经文。先运行 `fetch_sources.py`，就能得到全部经文。没有运行的话，`make` 会印出有多少节没有文字，材料里也会写明是哪几节。

```bash
python3 app/tools/review_bench.py make --out DIR --planted FILE
python3 app/tools/review_bench.py score --packets DIR --planted FILE
python3 app/tools/review_bench.py templates   # stale templates | 过时的模板
```

The benchmark measures the reviewer. It copies lessons, plants one error in most of them, and leaves some unchanged. Keep `FILE` away from the reviewer. The lessons in the repository are not touched. The same seed gives the same set as long as the lessons are the same.<br>
这套考题用来量审的 agent。它复制一些课，在大部分副本里各埋一个错，另留几课不动。`FILE` 不要让审的 agent 看到。仓库里的课不会被改动。课文没有变的时候，同一个种子得到同一套考题。

| Kind / 类型 | What is planted / 埋的错 | How it is made / 怎样生成 |
| --- | --- | --- |
| `key` | A question is keyed to a wrong option. / 答案标错。 | By rule, chapter-reading lessons / 按规则生成，用逐章读经的课 |
| `verse` | A statement is given a wrong verse number. / 节数写错。 | By rule / 按规则生成 |
| `number` | An English number differs from the Chinese. / 英文数字和中文不一致。 | By rule / 按规则生成 |
| `name` | A person or place is swapped for another. / 人名或地名换掉。 | By rule / 按规则生成 |
| `explain` | An explanation argues against its key. / 解释和答案矛盾。 | Template / 模板 |
| `both` | Two options are both right. / 两个选项都对。 | Template / 模板 |
| `view` | The view of one tradition is written as the view of all Christians. / 把一种传统的看法写成所有基督徒的看法。 | Template / 模板 |
| `date` | A date in a history lesson is wrong. / 历史课里的年代写错。 | Template / 模板 |

The templates are in `bench_templates.py`. Each one was written by hand for one lesson and names the words in that lesson that show the error. When the lesson no longer has those words, the template is stale. `make` skips it, prints its name and uses another of the same kind. It stops only when a kind has none left. `templates` lists the stale ones and always exits with 0. Read the lesson again, then correct the template or drop it.<br>
模板在 `bench_templates.py` 里。每个模板都是针对某一课手写的，并且写明课文里哪些话能说明这是错的。课文里找不到这些话的时候，这个模板就过时了。`make` 会跳过它，印出它的名字，换用同一种的另一个模板。某一种一个都不剩的时候，`make` 才停下来。`templates` 列出过时的模板，退出码总是 0。这时要重新读那一课，然后改正模板或者删掉它。

`score` counts an error as found when the reviewer files an `error` finding of a matching kind. For `key` and `both`, an answer that differs from the key of that question also counts. It does not check that the finding is about the planted words, so read the findings when a score matters.<br>
审的 agent 写了一条类别相符的 `error`，`score` 就算它找到了。`key` 和 `both` 两种，那道题的作答和标准答案不同也算。它不检查那条记录说的是不是埋进去的那句话，所以成绩要紧的时候，要把记录读一遍。

<a id="cards"></a>
## Check the Review Cards | 检查复习卡

```bash
python3 app/tools/check_cards.py
```

`src/data/cards/words.yaml` adds two things to a glossary word's review card: an example verse and the words that are easy to mix up with it. The word and its definition stay in `Glossary/README.md`.<br>
`src/data/cards/words.yaml` 给词汇表里一个词的复习卡加两样东西：一节例句，以及容易和它混淆的词。词和释义仍然只写在 `Glossary/README.md`。

The check reports a word that is not in the glossary, an easy-to-mix-up pair listed only one way, and an example verse that is not a single verse in `scripture-lock.json` or whose Chinese text does not contain the word. A one-character word gets no example verse. CI runs this check next to the lesson check.<br>
检查会报告：词汇表里没有的词；只写了一边的混淆词对；例句不是锁文件里的单独一节，或者和合本那一节里没有这个词。只有一个字的词不配例句。CI 在课程检查后面运行这项检查。

`src/data/cards/people.yaml` gives a verse to people listed in `src/data/topics.ts`. The check reports a name that is not in that list, a name listed twice, and a verse that is not in the lock or does not contain the name.<br>
`src/data/cards/people.yaml` 给 `src/data/topics.ts` 里列出的人物各配一节经文。检查会报告：名单里没有的名字、重复的名字，以及不在锁文件里或没有提到这个名字的经文。

`check_lessons.py --update-lock` keeps the example verses in the lock, so a card verse stays there even if no lesson cites it.<br>
`check_lessons.py --update-lock` 会把例句一起留在锁文件里，所以即使没有课引用某节例句，它也不会被删掉。

<a id="page-shots"></a>
## Picture the Pages of a Build | 给构建好的页面截图

```bash
python3 app/tools/page_shots.py --dist app/dist --out DIR
python3 app/tools/page_shots.py --dist app/dist --out DIR --previous OLD
```

The script takes 16 pictures at phone width (390 pixels): the home page, one lesson, the review page and the “Me” page, each in Chinese and English, light and dark. The learner's record, the clock and the order of quiz options are fixed, so two runs on one build give the same pictures. It needs a finished build and Playwright for Python with Chromium.<br>
这个脚本按手机宽度（390 像素）截 16 张图：首页、一课、复习页和“我的”页，各有中文和英文、浅色和深色。学习记录、时钟和测验选项的顺序都是固定的，所以同一份构建截两次，图是一样的。运行需要先构建好应用，还要有 Python 版的 Playwright 和 Chromium。

`OLD` is an earlier build, or the `current` folder of an earlier run. `DIR/report.md` lists the pages that changed and the share of changed pixels. For each changed page, `previous/` holds the earlier picture and `diff/` shows the changed pixels in red. When something is added near the top of a page, everything below it moves, so the share can be large for a small edit.<br>
`OLD` 是上一次的构建，或者上一次运行得到的 `current` 文件夹。`DIR/report.md` 列出有变化的页面和变化像素的比例。每个有变化的页面，`previous/` 里有上一次的图，`diff/` 里用红色标出变化的像素。页面上方加了东西，下面的内容会整体移动，所以小改动也可能得出很大的比例。

A changed page does not fail the check. The script exits with 1 only when a page does not render, throws a script error, or scrolls sideways. CI runs it on every pull request, compares with the pictures that `main` kept last, and uploads the folder as `covenant-app-page-shots`. When `main` has kept no pictures yet, or this script has changed since then, CI uploads the new pictures alone.<br>
页面有变化不算失败。只有页面显示不出来、脚本报错，或者页面能左右滚动，退出码才是 1。CI 在每个 PR 上运行它，和 `main` 最近留下的截图对比，再把文件夹作为 `covenant-app-page-shots` 上传。`main` 还没有留下截图，或者这个脚本后来改过，CI 就只上传新的截图。

<a id="new-verses"></a>
## Cite a New Verse | 引用新的经文

The lock file holds only the verses the lessons cite. When a lesson cites a verse that is not in it yet, fetch the source texts once, fill the scripture blocks, and rewrite the lock:<br>
锁文件只收录课程引用到的经节。课程引用了锁文件里还没有的经节时，先下载一次原文数据，再填充经文块，然后重写锁文件：

```bash
pip install pyyaml opencc
python3 app/tools/fetch_sources.py
python3 app/tools/fill_scripture.py app/src/content/lessons/new/13-example.md
python3 app/tools/check_lessons.py --update-lock
```

`fetch_sources.py` downloads the two texts into `app/tools/.sources/`, which git ignores. Both downloads are pinned to a commit. `fill_scripture.py` writes the `text` of each scripture entry from those texts, so the wording is never typed by hand.<br>
`fetch_sources.py` 把两份原文下载到 `app/tools/.sources/`，git 会忽略这个目录。两份下载都固定在某一次提交上。`fill_scripture.py` 根据原文写出每条经文的 `text`，所以经文不用手打。

After the lock is rewritten, run `python3 scripts/audit_publication.py`. A few verses read like a first-person statement about the writer in English or Chinese, and the publication guard stops them; John 7:29 is one. `check_lessons.py` names such a block itself (\"would be stopped by the privacy guard\"). Do not put such a verse in the lock. Paraphrase it in the lesson, in both languages, and rewrite the lock again.<br>
重写锁文件以后，运行 `python3 scripts/audit_publication.py`。少数经节的中文或英文读起来像作者的自述，隐私检查会拦住，约翰福音 7:29 就是一处。`check_lessons.py` 遇到这样的经文块会直接指出（“would be stopped by the privacy guard”）。这样的经节不要放进锁文件。在课文里把它改成转述，中英文都改，然后再重写一次锁文件。

<a id="texts"></a>
## The Two Texts | 两份原文

- English: World English Bible, public domain.<br>英文：World English Bible，公有领域。
- Chinese: Chinese Union Version of 1919, public domain, converted to simplified characters.<br>中文：1919 年出版的和合本，公有领域，已转换成简体字。

[Back to app README | 返回应用说明](../README.md)

## build_bible.py

`python3 app/tools/build_bible.py` writes the two public-domain texts (Chinese Union Version 1919, simplified; World English Bible) to `app/src/data/bible/<book>.json`, one file per book. The site builds its chapter pages (`/bible/<book>/<chapter>/`) and the full-chapter panel on chapter-reading lessons from these files. The files are not kept in the repository (`.gitignore`); the workflows run `fetch_sources.py` and this script before building. Without them the site still builds, just without chapter pages.

`python3 app/tools/build_bible.py` 把两种公有领域译本（1919 年和合本简体、World English Bible）写成 `app/src/data/bible/<书卷>.json`，每卷一个文件。网站的章节页和逐章读经课里的“整章经文”都从这些文件生成。这些文件不进仓库（见 `.gitignore`），流水线在构建前先跑 `fetch_sources.py` 和这个脚本。没有这些文件网站照样能构建，只是没有章节页。
