# Agent Notes | agent 工作记录

Agents working in this repository add one line here when something slowed them down or surprised them. The next agent reads this page before starting. When the same problem appears twice, turn it into a check or a line in a skill, then move the entry under “Settled”. This maintenance page is excluded from the website allowlist.<br>
在这个仓库里工作的 agent，遇到拖慢自己或者出乎意料的事，就在这里加一行。下一个 agent 开工前先读这一页。同一个问题出现两次，就把它做成一条检查，或者写进某个 skill，再把这一条移到“已处理”下面。这份维护页面不进入网站白名单。

- [Open | 未处理](#open)
- [Settled | 已处理](#settled)

<a id="open"></a>
## Open | 未处理

| Date / 日期 | What happened / 发生了什么 | Suggested fix / 建议 |
| --- | --- | --- |
| 2026-12 | A pull request title with a colon broke the script that opens pull requests. / PR 标题里有冒号，开 PR 的脚本出错。 | Keep colons out of pull request titles. / PR 标题不写冒号。 |
| 2026-12 | The privacy audit stops Bible verses written in the first person, and English text shaped like a street address. / 隐私审计会拦第一人称的经文自述句，以及形状像街道地址的英文。 | Retell the verse in the third person. / 改成第三人称转述。 |
| 2026-12 | The style check stops some words even inside a Bible quotation. / 文风检查连经文引文里的某些词也会拦。 | Paraphrase the verse. / 把那一节转述出来。 |
| 2026-12 | The Markdown audit reads a line that starts with `#` inside a code block as a page title. / Markdown 审计把代码块里以 `#` 开头的行当成页面标题。 | Put no comment at the start of a line in a code block. / 代码块里不要在行首写注释。 |
| 2026-12 | A link to GitHub in `CREDITS.md` passed the local audits and stopped the build of the reading site. / `CREDITS.md` 里一条指向 GitHub 的链接通过了本地审计，却让阅读网站构建失败。 | Link to the project's own page. Run the guard tests in `scripts/` before a push that changes a public page. / 链接到那个项目自己的网页。改过公开页面的提交，推送前先跑 `scripts/` 里的测试。 |

<a id="settled"></a>
## Settled | 已处理

| Date / 日期 | What happened / 发生了什么 | Now handled by / 现在由什么处理 |
| --- | --- | --- |
| 2026-12 | Quotations cited by verse number only were not checked against the verse. / 只写节数的引文没有对照经文检查。 | `app/tools/check_lessons.py` |
| 2026-12 | The dust in the tabernacle scene was drawn as large triangles. A software renderer showed nothing; a phone showed bright polygons. / 会幕场景里的浮尘被画成了大三角形。电脑的软件渲染什么也看不出来，手机上是大块的亮片。 | `app/tests/scenes.test.ts`, and the check in `build-scene` / `app/tests/scenes.test.ts`，以及 `build-scene` 里的检查 |
| 2026-12 | Reviewers of topical lessons could not open the listed sources, so their `fact` findings rested on recall. / 审专题课的 agent 打不开课里列的来源，`fact` 类记录靠的是回忆。 | The packet now says the listed sources may be opened; `review-lesson` step 3. / 材料里现在注明可以打开列出的来源；见 `review-lesson` 第 3 步。 |
| 2026-12 | Merging a pull request with `gh pr merge` or the GitHub button writes the account's display name into the merge commit. / 用 `gh pr merge` 或 GitHub 按钮合并 PR，合并提交里会写进账号的显示名。 | Merge locally as `jayliang42`, check `git log --format='%an <%ae>'`, then push `main`. / 在本地用 `jayliang42` 合并，看过 `git log --format='%an <%ae>'` 再推 `main`。 |
| 2026-12 | `fill_scripture.py` deleted every bracket in the Chinese verses, also words that belong to the verse (Luke 8:2, Daniel 6:10, Mark 5:41, 1 Peter 4:12), and the check accepted it. / `fill_scripture.py` 把中文经文里的括号全部删掉，连属于正文的字也删了（路 8:2、但 6:10、可 5:41、彼前 4:12），检查也没有报错。 | `zh_without_notes` in `app/tools/bible.py` drops only the translators' notes; the check compares with it; `tests/test_lesson_rules.py`. / `app/tools/bible.py` 里的 `zh_without_notes` 只删译注，检查照它比对；见 `tests/test_lesson_rules.py`。 |
| 2026-12 | A picture can agree with every word of a verse and still be misread: a garland looked like a noose, a loose thread like a lasso. The artist and the coordinator did not see it. / 一张图可以字字合乎经文，仍然被人看错：花环像绞索，松开的线像套马绳。画的 agent 和调度的 agent 都没有看出来。 | Let an agent that has not read the lesson look at every new picture first, also at thumbnail size, and say what it sees. / 每张新图都先让没读过课文的 agent 看，也要看缩小的样子，让它说自己看到了什么。 |
| 2026-12 | In a 3D scene a figure in the pose `lie` of `person()` lies face down, and its feet run into the shins. Neither the artist, nor the first reviewer, nor the coordinator saw it. / 3D 场景里，`person()` 的 `lie` 姿势是脸朝下的，脚也缩进小腿里。画的 agent、第一个审的 agent 和调度的 agent 都没有看出来。 | `laid()` in `app/src/scripts/scenes/capernaum.js` lays a finished standing figure on its back. Look at every main figure in a large crop: face, hands, feet. / `app/src/scripts/scenes/capernaum.js` 里的 `laid()` 把站着的人整个放平，脸朝上。每个主要人物都要放大看一遍：脸、手、脚。 |
| 2026-12 | Two branches each added seven opening pictures and raised the total in `app/tests/openings.test.ts` to the same number, so Git merged the total without a conflict and it was seven too low. / 两个分支各加了 7 张开场图，都把 `app/tests/openings.test.ts` 里的总数改成同一个数，所以 Git 合并时没有报冲突，总数少了 7。 | Run `node --test tests/openings.test.ts` in `app/` after each merge of pictures; it fails when the total is wrong. / 每次合并开场图以后，在 `app/` 里跑 `node --test tests/openings.test.ts`；总数不对它就会报错。 |
| 2026-12 | One branch no longer used a verse and `--update-lock` took it out of `app/tools/scripture-lock.json`; another branch still used it. Git merged the two without a conflict, and the verse was missing. / 一个分支不再用某节经文，`--update-lock` 就把它从 `app/tools/scripture-lock.json` 里删掉；另一个分支还在用它。Git 合并时没有报冲突，这节经文就缺了。 | After each merge of lesson branches run `python3 app/tools/check_lessons.py`; when it says `not in scripture-lock.json`, run it with `--update-lock` where the sources are fetched. / 每次合并课文分支以后都跑 `python3 app/tools/check_lessons.py`；它说 `not in scripture-lock.json` 时，在已经取好来源的目录里加 `--update-lock` 再跑一次。 |
| 2026-12 | An explanation of a quiz question said “the first is praise, the second a request”, but the app shuffles the options, so it named the wrong ones. / 有一道测验题的解释说“第一句是赞美，第二句是祈求”，可是应用会打乱选项的顺序，解释就对错了号。 | In an explanation name an option by what it says, never by its place. / 解释里用内容来指选项，不用它排在第几。 |
| 2026-12 | A button lets the reader leave out a hard stop of a scene, but “Back” and “Go on” led into it all the same; two reviews found one way each. / 场景里有按钮让读者跳过难受的一站，可是“返回”和“继续”照样走进那一站；两次审各发现一条路。 | When something can be left out, try every way to it: forward, back, the arrow keys, a double tap, the smallest screen. / 凡是可以跳过的东西，把通向它的每条路都试一遍：往前、往后、方向键、连点两下、最小的屏幕。 |
| 2026-12 | A reader opened a scene and the page stood still at “Building…”. Every check had looked only at whether the scene opened in the end. It was built in one go: two to three seconds on a fast computer, more than 45 without a graphics chip, and no way to the text version. / 有读者打开场景，页面停在“正在搭建……”不动。以前的检查只看场景最后能不能打开。场景是一口气搭完的：快的电脑要两三秒，没有显卡加速时超过 45 秒，而且那时点不到文字版。 | Measure how long the page stands still, on a slowed processor and without a graphics chip too, and press the buttons while it loads. / 量一量页面停住多久，也要在放慢的处理器上、没有显卡加速时量；加载的时候就去按按钮。 |
| 2026-12 | A lesson on grief told the newly bereaved to read only the first section, and the note on where to find help stood in the last one. / 一课讲哀伤的课请刚失去亲人的人只读第一节，危机提示却在最后一节。 | Put the crisis note in the section that such a reader surely reaches, and keep a short reminder at the end. / 把危机提示放在这样的读者一定会读到的那一节，结尾再留一句简短的提醒。 |
| 2026-12 | `npm run check` failed with `ENOENT` on `node_modules/.astro/data-store.json` because `npm run build` ran at the same time; both write this file. / `npm run check` 报 `node_modules/.astro/data-store.json` 的 `ENOENT` 错误，因为同时在跑 `npm run build`；两个命令都写这个文件。 | Run them one after the other. / 两个命令一前一后地跑。 |

[Back to the review plan | 返回审阅计划](../../app/REVIEW_PLAN.md)
