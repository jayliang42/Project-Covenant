# Backlog | 待办清单

This page lists the work that is waiting, in the order it should be done. The coordinating agent reads it at the start of a session, takes the first item it can do, and updates the page when the item is done. The maintainer changes the order by moving rows. This maintenance page is excluded from the website allowlist.<br>
这一页按先后顺序列出等着做的工作。负责调度的 agent 每次开工先读这一页，取第一项能做的去做，做完以后更新这一页。维护者调整先后，只要挪动行的位置。这份维护页面不进入网站白名单。

- [How to read a row | 怎样读一行](#rows)
- [Ready | 可以做](#ready)
- [Waiting for the maintainer | 等维护者决定](#waiting)
- [Done | 已完成](#done)

<a id="rows"></a>
## How to Read a Row | 怎样读一行

Each row says what to do, where, and how to tell it is done. “Done when” must be something a script prints or a file shows. An item that is too large for one session is done one batch at a time; the “Progress” cell records which batches are finished.<br>
每一行写明做什么、在哪里做、怎样算做完。“做完的标准”必须是脚本输出的结果，或者文件里看得到的东西。一次会话做不完的事项，一批一批做；“进度”一格记下哪几批已经做完。

<a id="ready"></a>
## Ready | 可以做

| No. / 编号 | Work / 工作 | Done when / 做完的标准 | Progress / 进度 |
| --- | --- | --- | --- |
| B9 | More walk-through scenes, as `.claude/skills/build-scene/SKILL.md` describes. / 更多走进去看的场景，照 `.claude/skills/build-scene/SKILL.md` 做。 | The scene is merged, its history lines are checked, and the pull request says on which devices it was tried. / 场景已合并，史料核对过，PR 里写明在哪些设备上试过。 | Merged: the tabernacle, the shipwreck, the temple of Solomon, Noah's ark, a house in Capernaum, a night in Philippi. / 已合并：会幕、船难、所罗门圣殿、挪亚方舟、迦百农的一座房子、腓立比的一夜。 |
| B11 | Carry the new way of reading over to the path `seeking`, one unit at a time, as `app/CONTENT_GUIDE.md#step-lessons` describes. After it, the path `new`. / 把新的读法推到 `seeking` 这条路径，一次一个单元，照 `app/CONTENT_GUIDE.md#step-lessons` 做。做完以后是 `new` 这条路径。 | Every lesson of the unit has `steps: true`, an opening picture and a review row. / 单元里每一课都有 `steps: true`、开场图和审阅记录。 | `invitation` (15 lessons), `big-questions` (22), `hard-questions` (25) and `history` (18) are done, and three drawings to work with in 12, 13 and 30. In the path `new` (149 lessons) the units `core` and `daily` are done. Next: `gospel` and `john`, then `church` and `letter`. Ideas for drawings, not made yet: the two houses in 71, the three groups of patients in 17, a map with a time line in 24, the olive tree in 60, a time line in 56, 2 Samuel 11 beside 1 Chronicles 20 in 72, the number of copies in each century in 05, Matthew 3 beside Luke 3 in 10. / `invitation`（15 课）、`big-questions`（22 课）、`hard-questions`（25 课）和 `history`（18 课）做完了，12、13、30 课有了可以动手的图。`new` 路径（149 课）里，`core` 和 `daily` 两个单元做完了。接下来是 `gospel` 和 `john`，然后是 `church` 和 `letter`。还没有做的图，想法是：71 课两座房子，17 课三组病人，24 课带时间线的地图，60 课橄榄树，56 课时间线，72 课把撒下 11 章和代上 20 章并排，05 课每个世纪的抄本数目，10 课把太 3 章和路 3 章并排。 |
| B9 | More walk-through scenes, as `.claude/skills/build-scene/SKILL.md` describes. / 更多走进去看的场景，照 `.claude/skills/build-scene/SKILL.md` 做。 | The scene is merged, its history lines are checked, and the pull request says on which devices it was tried. / 场景已合并，史料核对过，PR 里写明在哪些设备上试过。 | Merged: the tabernacle, the shipwreck, the temple of Solomon, Noah's ark, a house in Capernaum. / 已合并：会幕、船难、所罗门圣殿、挪亚方舟、迦百农的一座房子。 |
| B11 | Carry the new way of reading over to the path `seeking`, one unit at a time, as `app/CONTENT_GUIDE.md#step-lessons` describes. After it, the path `new`. / 把新的读法推到 `seeking` 这条路径，一次一个单元，照 `app/CONTENT_GUIDE.md#step-lessons` 做。做完以后是 `new` 这条路径。 | Every lesson of the unit has `steps: true`, an opening picture and a review row. / 单元里每一课都有 `steps: true`、开场图和审阅记录。 | `invitation` (15 lessons), `big-questions` (22), `hard-questions` (25) and `history` (18) are done, and three drawings to work with in 12, 13 and 30. In the path `new` (149 lessons) the units `core`, `daily`, `gospel` and `john` are done. Next: `church` and `letter`. Ideas for drawings, not made yet: the two houses in 71, the three groups of patients in 17, a map with a time line in 24, the olive tree in 60, a time line in 56, 2 Samuel 11 beside 1 Chronicles 20 in 72, the number of copies in each century in 05, Matthew 3 beside Luke 3 in 10. / `invitation`（15 课）、`big-questions`（22 课）、`hard-questions`（25 课）和 `history`（18 课）做完了，12、13、30 课有了可以动手的图。`new` 路径（149 课）里，`core`、`daily`、`gospel`、`john` 四个单元做完了。接下来是 `church` 和 `letter`。还没有做的图，想法是：71 课两座房子，17 课三组病人，24 课带时间线的地图，60 课橄榄树，56 课时间线，72 课把撒下 11 章和代上 20 章并排，05 课每个世纪的抄本数目，10 课把太 3 章和路 3 章并排。 |

<a id="waiting"></a>
## Waiting for the Maintainer | 等维护者决定

An agent does not start these. It may add the options and what each would cost, so that the maintainer can answer in one line.<br>
这些事 agent 不动手。agent 可以把几种做法和各自的代价写上，让维护者用一句话就能回答。

| No. / 编号 | Question / 要决定的事 | Options / 做法 |
| --- | --- | --- |
| W3 | Should a workflow on GitHub start the review by itself on every pull request? / 要不要让 GitHub 上的 workflow 在每个 PR 上自动开始审阅？ | It needs a model key stored in the repository settings, and each run costs money. Without it, the session that opens the pull request starts the review. / 需要在仓库设置里放模型密钥，每次运行都要花钱。不做的话，由开 PR 的会话来启动审阅。 |
| W4 | How do readers report a mistake? / 读者怎样报告错误？ | (a) A link to a GitHub issue form, with the lesson name filled in. No cost, but the reader needs a GitHub account and the report is public. (b) An email address made for this purpose, shown on the About page. Anyone can use it, but someone must read the mail. (c) A form run by an outside service. It is the easiest for readers, but `AGENTS.md` does not allow forms on the reading site, and the service would see what readers write. Suggested: (b). / （a）链接到 GitHub 的问题单，自动填上课名。不花钱，但是读者要有 GitHub 账号，而且报告是公开的。（b）专门开一个邮箱，写在“关于”页上。谁都能用，但是要有人看邮件。（c）用外面的表单服务。读者最方便，但是 `AGENTS.md` 不许阅读网站加表单，而且那家服务会看到读者写的内容。建议（b）。 |
| W5 | App-store submission and the developer accounts. / 应用商店提交和开发者账号。 | The steps are in `app/STORE_LISTING.md`. Only the maintainer can do them. / 步骤在 `app/STORE_LISTING.md`。只有维护者能做。 |

<a id="done"></a>
## Done | 已完成

| Month / 年月 | Work / 工作 |
| --- | --- |
| 2026-12 | Independent lesson review, the reviewer benchmark, and a skill for each role. / 独立审课、审课考题，以及每个角色的 skill。 |
| 2026-12 | B2: four harder kinds of planted errors in the reviewer benchmark, and a new run. / B2：审课考题加了四种更难的错误，并重跑一次。 |
| 2026-12 | B3: six reading lists with 36 books. One agent wrote them, a second checked every book and found six Chinese editions the writer had missed, a third checked the changes. Two records stay `weaker`: for 4.4 only one bookshop page could be opened, and the translator of 5.1 is named only by two collecting sites. The pages say so for 4.4. / B3：六份书单，共 36 本书。一个 agent 写，第二个核对每一本书，找出写手漏掉的六个中文版，第三个核对改动。有两条记录仍是 `weaker`：4.4 只打开了一家书店的页面；5.1 的译者只有两个汇集类网站写到。4.4 的情况已写在页面上。 |
| 2026-12 | W1 and W2, decided by the maintainer: lessons are read one screen at a time, with drawings and questions between the sections, and this comes before new lessons. / W1 和 W2，维护者已决定：课文一屏一屏地读，各节之间有图和题目；这件事排在写新课之前。 |
| 2026-12 | B4: phone pictures of the learning app, compared with the last build of `main`. / B4：学习应用的手机截图，和 `main` 上一次构建对比。 |
| 2026-12 | B1: every lesson in the first tier of the review plan has been read by an independent agent, and the errors are fixed. / B1：审阅计划第一档的每一课都由独立的 agent 读过，错误已改。 |
| 2026-12 | B5: every lesson in the second tier (guides, church history, background; 154 lessons) has been reviewed. / B5：第二档（导读、教会历史、背景）共 154 课都审完了。 |
| 2026-12 | B6: every lesson in the third tier (chapter readings, stories, daily life; 726 lessons) has been reviewed. / B6：第三档（逐章读经、故事、初信生活）共 726 课都审完了。 |
| 2026-12 | B7: the reviewer can read glossary entries and word cards, and all 159 entries have been reviewed. / B7：审的 agent 能审词汇表和词语卡，159 条都审完了。 |
| 2026-12 | B8: in the 296 lessons whose text points to the hard spot, the note now covers what the text promises. / B8：正文指向“难点”的 296 课，难点讲的都和正文说的一致。 |
| 2026-12 | B8, the new way of reading: all 171 lessons of `curious` are read one section at a time. Each has an opening picture and questions between the sections, and many have a map or a drawing to work with. / B8 新的读法：`curious` 全部 171 课都一节一节地读。每课有开场图，各节之间有题目，许多课有地图或可以动手的图。 |
| 2026-12 | B10: four small faults of the step view. Drawings are larger on small phones, the button of the whole-lesson view stands on its own strip, print has fewer gaps, and the course review uses the matching cards. One thing stays: on a 320 px phone in both languages the list of ten generations is a little longer than one screen, because its names must stay large enough to tap. / B10：分步读法的四个小毛病。小手机上的图变大了，整课视图的按钮有了自己的位置，打印的空白少了，课程总复习用上了配对的卡片。有一处保留：320 像素的手机上中英对照时，十代人的那张表比一屏长一点，因为名字要够大才点得到。 |

[Back to the review plan | 返回审阅计划](../../app/REVIEW_PLAN.md)
