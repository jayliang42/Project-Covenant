# Agent Review Log | agent 审阅记录

One row for each review run and each run of the reviewer benchmark. The numbers are copied from the last lines that `app/tools/review_packet.py grade` and `app/tools/review_bench.py score` print. This maintenance page is excluded from the website allowlist.<br>
每次审阅、每次跑审课考题各记一行。数字照抄 `app/tools/review_packet.py grade` 和 `app/tools/review_bench.py score` 输出的最后几行。这份维护页面不进入网站白名单。

- [Benchmark runs | 考题成绩](#benchmark)
- [Review runs | 审阅记录](#reviews)

<a id="benchmark"></a>
## Benchmark Runs | 考题成绩

A run plants known errors in copies of real lessons and counts how many the reviewer finds. Run it again when the reviewer's instructions or the model change. A score of 100% on a small set mostly shows that the planted errors are easy, so add harder kinds when that happens.<br>
每次在真实课文的副本里埋进已知的错误，数审课 agent 找出了几个。审课的说明或者模型有变动时重跑。小样本上得到 100%，多半说明埋的错太容易，这时就该加更难的错误类型。

| Month / 年月 | Command / 命令 | Planted errors found / 找出的埋错 | Control lessons flagged / 被标记的对照课 |
| --- | --- | --- | --- |
| 2026-12 | `make --cases 16 --seed 1` | found 12 of 12 planted errors | 0 of 4 |

<a id="reviews"></a>
## Review Runs | 审阅记录

| Month / 年月 | Lessons / 范围 | Result / 结果 | What was done / 处理 |
| --- | --- | --- | --- |
| 2026-12 | The 16 benchmark lessons, read in full by the reviewer / 考题用的 16 课，审课 agent 通读 | 3 warnings outside the planted errors / 埋错以外有 3 条 warn | All three fixed: a place name in `deeper/539-acts-27`, and the “before you read” text of `deeper/519-jonah-4` and `deeper/513-acts-16`. / 三条都已修改：`deeper/539-acts-27` 的一个地名，`deeper/519-jonah-4` 和 `deeper/513-acts-16` 的读前提示。 |
| 2026-12 | The 3 lessons changed above, by a second reviewer / 上面改过的 3 课，换一个审的 agent | lessons: 3, clean: 3, key disagreements: 0, errors: 0, warnings: 6 | Four fixed in `deeper/513-acts-16` and `deeper/519-jonah-4`. Two are in hard-spot text and went to the [review queue](./review-queue.md). / 四条已修改，在 `deeper/513-acts-16` 和 `deeper/519-jonah-4`。两条在难点的文字里，记进了[待决事项](./review-queue.md)。 |
| 2026-12 | `seeking`, unit `big-questions`, all 22 lessons, three reviewers / `seeking` 的 `big-questions` 单元，全部 22 课，三个审的 agent | lessons: 22, clean: 21, key disagreements: 0, errors: 1, warnings: 27 | The error in `seeking/80` and 15 warnings were fixed, in 11 lessons. 11 warnings need a source to be opened and went to backlog row B1a. One was left: question 2 of `seeking/07`. / `seeking/80` 的错误和 15 条 warn 已修改，涉及 11 课。11 条 warn 要打开来源才能核对，转到待办清单 B1a。一条没有动：`seeking/07` 的第 2 题。 |
| 2026-12 | The 11 changed lessons, two new reviewers / 改过的 11 课，两个新的审的 agent | lessons: 11, clean: 11, key disagreements: 0, errors: 0, warnings: 8 | Not changed again. Three repeat items already in B1a; the other five are listed in B1a as well. / 没有再改。三条和 B1a 里已有的重复，另外五条也列进了 B1a。 |
| 2026-12 | `seeking`, unit `hard-questions`, all 25 lessons, three reviewers who could open the listed sources / `seeking` 的 `hard-questions` 单元，全部 25 课，三个可以打开来源的审的 agent | lessons: 25, clean: 24, key disagreements: 0, errors: 1, warnings: 38 | The error in `seeking/24` and most warnings were fixed, in 18 lessons. The source items left from `big-questions` were settled in the same pull request, in 14 lessons. One agent found the sources and the coordinator opened them again to check, after the separate checker was stopped. / `seeking/24` 的错误和大部分 warn 已修改，涉及 18 课。`big-questions` 留下的来源问题在同一个 PR 里处理，涉及 14 课。找来源的是一个 agent；另派的验的 agent 中途停了，由调度的 agent 重新打开来源核对。 |
| 2026-12 | The 32 changed lessons, three new reviewers / 改过的 32 课，三个新的审的 agent | lessons: 32, clean: 31, key disagreements: 0, errors: 1, warnings: 67 | The error in `seeking/25` and the warnings about readers in distress were fixed, in 11 lessons. The rest went to backlog row B1b. / `seeking/25` 的错误和涉及读者安全的 warn 已修改，涉及 11 课。其余转到待办清单 B1b。 |
| 2026-12 | Backlog row B1b: 25 changed `seeking` lessons, two writers, three new reviewers who could open the sources / 待办清单 B1b：`seeking` 改过的 25 课，两个写的 agent，三个可以打开来源的新的审的 agent | lessons: 10, clean: 10, key disagreements: 0, errors: 0, warnings: 16; lessons: 8, clean: 8, key disagreements: 0, errors: 0, warnings: 3; lessons: 7, clean: 7, key disagreements: 0, errors: 0, warnings: 2 | Hard verses that the lessons had left out are now stated. The warnings about wording were fixed. Those that need a new source went to backlog row B1c. / 课文原来避开的难解经文，现在都写明了。措辞上的 warn 已修改。需要另找来源的转到待办清单 B1c。 |
| 2026-12 | The tabernacle scene: text by one reviewer, pictures by two others in turn / 会幕场景：一个 agent 审文字，另外两个先后审画面 | Text: 0 errors, 8 warnings. Pictures: 2 errors and 10 warnings, then 1 error and 5 warnings. / 文字：0 处错误，8 条 warn。画面：先是 2 处错误、10 条 warn，后来是 1 处错误、5 条 warn | All errors fixed: the dark cover of the ark, the names in the view from above, and the number of boards in the west wall. Three text warnings about pages the reviewer could not open had been confirmed earlier by the source checker. / 错误全部改正：约柜的盖子发黑、俯瞰图的名字、西墙的板数。文字里有三条是审的 agent 打不开网页，核对来源的 agent 之前已经确认过。 |
| 2026-12 | Backlog row B1c: sources for statements in `seeking` 08, 16, 17, 24 and 44, one finder and one checker / 待办清单 B1c：给 `seeking` 的 08、16、17、24、44 补来源，一个找的 agent，一个验的 agent | 20 statements: 17 confirmed, 3 weaker, 0 wrong, 0 not opened; 3 more found in the text: 1 confirmed, 2 wrong / 20 个说法：17 个属实，3 个来源没有说得那么重；课文里另外发现 3 个：1 个属实，2 个错 | All corrected with the wording of the checker. / 都按验的 agent 给出的说法改正。 |
| 2026-12 | The shipwreck scene of Acts 27: two reviewers in turn, and a source checker for the history / 使徒行传 27 章的海难场景：先后两个审的 agent，另有一个核对史料来源的 agent | First: 2 errors, 12 warnings. Second: 1 error, 7 warnings. History: 39 claims, 28 confirmed, 10 weaker, 1 wrong. / 第一次：2 处错误，12 条 warn。第二次：1 处错误，7 条 warn。史料：39 条，28 条属实，10 条来源没有说得那么重，1 条错 | All errors and warnings were fixed. History lines use the checked wording. / 错误和 warn 都已修改。史料按核对后的说法写。 |
| 2026-12 | `seeking`, unit `history`, all 18 lessons, two reviewers, then two others who read the changed lessons and checked the new sources / `seeking` 的 `history` 单元，全部 18 课，两个审的 agent，之后另外两个通读改过的课并核对新来源 | lessons: 9, clean: 8, key disagreements: 0, errors: 1, warnings: 20; lessons: 9, clean: 7, key disagreements: 0, errors: 2, warnings: 11. Second reading: 1 error, 22 warnings / 第二次：1 处错误，22 条 warn | All errors and warnings were fixed. Britannica pages that would not open were replaced. / 错误和 warn 都已修改。打不开的大英百科页面都换成了能打开的来源。 |
| 2026-12 | `seeking`, unit `invitation`, all 15 lessons, and `new`, unit `core`, all 7 lessons: three reviewers, then two others who read the changed lessons and checked the new sources / `seeking` 的 `invitation` 单元全部 15 课，`new` 的 `core` 单元全部 7 课：三个审的 agent，之后另外两个通读改过的课并核对新来源 | lessons: 8, clean: 7, key disagreements: 0, errors: 2, warnings: 14; lessons: 7, clean: 6, key disagreements: 0, errors: 1, warnings: 7; lessons: 7, clean: 7, key disagreements: 0, errors: 0, warnings: 13. Second reading: 0 errors, 14 warnings / 第二次：0 处错误，14 条 warn | All were fixed. The summary of `seeking/57` no longer says in the voice of the lesson that God will not want someone. / 都已修改。`seeking/57` 的摘要不再用课文自己的口气说神不要某个人。 |

[Back to the review plan | 返回审阅计划](../../app/REVIEW_PLAN.md)
