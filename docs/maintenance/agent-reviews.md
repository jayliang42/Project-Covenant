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

[Back to the review plan | 返回审阅计划](../../app/REVIEW_PLAN.md)
