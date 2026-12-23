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
| B8 | Carry the new way of reading over to the other lessons of `curious`, one unit at a time, as `app/CONTENT_GUIDE.md#step-lessons` describes. Order: `story-kings`, `story-divided`, `story-exile`, `story-end`, then the units on Jesus and the church. / 把新的读法推到 `curious` 其余的课，一次一个单元，照 `app/CONTENT_GUIDE.md#step-lessons` 做。先后：`story-kings`、`story-divided`、`story-exile`、`story-end`，然后是讲耶稣和教会的单元。 | Every lesson of the unit has `steps: true`, an opening picture and a review row. / 单元里每一课都有 `steps: true`、开场图和审阅记录。 | Done: `story-beginnings`, `story-exodus`, `story-land`, `story-kings`, `story-divided`, `story-exile`, `story-end`, `jesus-beginning`, `jesus-works`, `jesus-people`. / 已完成：`story-beginnings`、`story-exodus`、`story-land`、`story-kings`、`story-divided`、`story-exile`、`story-end`、`jesus-beginning`、`jesus-works`、`jesus-people`。 |
| B9 | More walk-through scenes, as `.claude/skills/build-scene/SKILL.md` describes. / 更多走进去看的场景，照 `.claude/skills/build-scene/SKILL.md` 做。 | The scene is merged, its history lines are checked, and the pull request says on which devices it was tried. / 场景已合并，史料核对过，PR 里写明在哪些设备上试过。 | Merged: the tabernacle, the shipwreck, the temple of Solomon, Noah's ark. / 已合并：会幕、船难、所罗门圣殿、挪亚方舟。 |
| B10 | Small things left from the trial of the step view: drawings are small on a 320 px phone in both languages; the button in the full view covers a little text; printed pages leave gaps; the course review still uses drop-down lists for matching. / 一屏一屏读法试用后留下的小问题：320 像素的手机上中英对照时图偏小；整课视图的按钮遮住一点文字；打印时有空白；课程回顾页的配对题还是下拉框。 | Each point is fixed, or this row says why it stays. / 每一条都改好，或者在这一行写明为什么保留。 | All four points are fixed. Drawings: the title, the names and the words take less room, so on a 320 px phone in both languages a drawing that is shown whole is about a fifth wider. Full view: the button now stands on its own strip at the bottom, and no text runs behind it. Print: questions and drawings are smaller on paper, and no lesson ends with an empty page. Some gaps stay, because a question or a drawing is never cut in two. Course review: matching uses the same cards as the lessons. One thing stays: on a 320 px phone in both languages, the list of ten generations is a little longer than one screen, because its ten names must stay large enough to tap. / 四条都改好了。图：标题、名字和说明占的地方少了，所以在 320 像素的手机上中英对照时，整张显示的图大约宽了五分之一。整课视图：按钮现在有自己的一条底栏，文字不会从它后面穿过。打印：题目和图在纸上小了一些，没有一课的最后一页是空白页。有些空白还在，因为一道题或一张图不会被切成两半。课程回顾：配对题用和课文里一样的卡片。有一处保留：320 像素的手机上中英对照时，十代人的那张表比一屏稍长，因为十个名字要保持点得到的大小。 |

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

[Back to the review plan | 返回审阅计划](../../app/REVIEW_PLAN.md)
