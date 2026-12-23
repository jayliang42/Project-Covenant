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
| B3 | Write the six recommended reading lists from the December design. Every book goes through `.claude/skills/verify-source/SKILL.md`. / 写十二月设计里的六份推荐书单。每本书都照 `.claude/skills/verify-source/SKILL.md` 核对。 | Six pages are merged, and each book has a claim record marked `confirmed`. / 六个页面已合并，每本书都有一条标为 `confirmed` 的记录。 | None yet. / 还没开始。 |
| B5 | Review the second tier of `app/REVIEW_PLAN.md` (guides, church history, background), one unit per batch. Check facts against the sources each lesson lists. / 审 `app/REVIEW_PLAN.md` 第二档（导读、教会历史、背景），一个单元一批。对照每课列出的来源核对事实。 | Same as B1. / 同 B1。 | All units done: four history units (66 lessons), four background units (45) and the two guides units (43). / 全部单元已完成：四个历史单元（66 课）、四个背景单元（45 课）、两个导读单元（43 课）。 |
| B6 | Review the third tier: every chapter-reading, story and daily-life unit, one unit per batch. / 审第三档：逐章读经、故事、初信生活的每个单元，一个单元一批。 | Same as B1. / 同 B1。 | Done: Genesis (four units), `how-to-read`, `whole-bible`, `read-law`, `read-wisdom`, `read-history`, the Psalms (three units), `read-isaiah`, `read-prophets`, `read-minor`, `read-matthew-mark`, `read-luke-acts`, `read-john`, `read-romans`, `read-corinthians`, `images-1` to `images-4`, `leading`, `read-prison`, `read-pastoral`, `read-general`, `read-hebrews-james`, `what-is-it` and the seven `story` units, 511 lessons. Next: the rest of `curious`, then `new`. / 已完成：创世记四个单元、`how-to-read`、`whole-bible`、`read-law`、`read-wisdom`、`read-history`、诗篇三个单元、`read-isaiah`、`read-prophets`、`read-minor`、`read-matthew-mark`、`read-luke-acts`、`read-john`、`read-romans`、`read-corinthians`、`images-1` 到 `images-4`、`leading`、`read-prison`、`read-pastoral`、`read-general`、`read-hebrews-james`、`what-is-it`、七个 `story` 单元，共 511 课。下一批：`curious` 其余的单元，然后是 `new`。 |
| B7 | Let the reviewer read glossary definitions and word cards as well as lessons. / 让审的 agent 除了课程，也能审词汇表释义和词语卡。 | `review_packet.py` can build a packet for a glossary group, with tests. / `review_packet.py` 能给词汇表的一组词生成材料，并有测试。 | Done: the tool is written and all nine groups (159 entries) are reviewed. / 已完成：工具已写好，九组词（159 条）都审完了。 |

<a id="waiting"></a>
## Waiting for the Maintainer | 等维护者决定

An agent does not start these. It may add the options and what each would cost, so that the maintainer can answer in one line.<br>
这些事 agent 不动手。agent 可以把几种做法和各自的代价写上，让维护者用一句话就能回答。

| No. / 编号 | Question / 要决定的事 | Options / 做法 |
| --- | --- | --- |
| W1 | Where should the structure of the app and the site go next? A reader said in December that there is too much text and too little to do. The counts agree: no lesson has a picture in its body, a lesson in `deeper` has a median of about 860 Chinese characters, and nearly all interaction is the quiz at the end, where 2,916 of 3,099 questions are single choice. / app 和网站的架构下一步往哪里改？十二月有读者说文字太多、互动太少。数字也支持：没有一课的正文里有图，`deeper` 的课中文字数的中位数约 860，互动几乎都在课末的测验里，3,099 道题里有 2,916 道是单选。 | (a) Split a lesson into steps: one section on a screen, then one question on it, using the questions the lesson already has. The text stays as it is, and the change is in one page template. (b) Add original simple drawings: maps, timelines and family trees, one unit at a time. (c) Turn story lessons into ordering and matching tasks. Suggested order: try (a) on ten `curious` lessons, then decide. / （a）把一课拆成几步：一屏一节，读完马上答一道和这一节有关的题，用课里现有的题。文字不动，只改一个页面模板。（b）加原创的简单图：地图、时间线、家谱，一个单元一个单元地加。（c）把故事课改成排序和配对。建议先拿 `curious` 的十课试（a），看过再定。 |
| W2 | Which kind of content comes next? / 接下来先补哪一类内容？ | Not written yet. / 还没有写。 |
| W3 | Should a workflow on GitHub start the review by itself on every pull request? / 要不要让 GitHub 上的 workflow 在每个 PR 上自动开始审阅？ | It needs a model key stored in the repository settings, and each run costs money. Without it, the session that opens the pull request starts the review. / 需要在仓库设置里放模型密钥，每次运行都要花钱。不做的话，由开 PR 的会话来启动审阅。 |
| W4 | How do readers report a mistake? / 读者怎样报告错误？ | Not written yet. / 还没有写。 |
| W5 | App-store submission and the developer accounts. / 应用商店提交和开发者账号。 | The steps are in `app/STORE_LISTING.md`. Only the maintainer can do them. / 步骤在 `app/STORE_LISTING.md`。只有维护者能做。 |

<a id="done"></a>
## Done | 已完成

| Month / 年月 | Work / 工作 |
| --- | --- |
| 2026-12 | Independent lesson review, the reviewer benchmark, and a skill for each role. / 独立审课、审课考题，以及每个角色的 skill。 |
| 2026-12 | B2: four harder kinds of planted errors in the reviewer benchmark, and a new run. / B2：审课考题加了四种更难的错误，并重跑一次。 |
| 2026-12 | B4: phone pictures of the learning app, compared with the last build of `main`. / B4：学习应用的手机截图，和 `main` 上一次构建对比。 |
| 2026-12 | B1: every lesson in the first tier of the review plan has been read by an independent agent, and the errors are fixed. / B1：审阅计划第一档的每一课都由独立的 agent 读过，错误已改。 |

[Back to the review plan | 返回审阅计划](../../app/REVIEW_PLAN.md)
