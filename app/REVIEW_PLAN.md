# Human Review Plan | 人工审阅计划

Every lesson is drafted by AI. A script checks quotations against the source texts; nothing else has been checked by a person yet. This page says which lessons a person should review first, who is suited to review them, and how to record a review.<br>
每一课都由 AI 起草。程序只核对经文引用；其余内容还没有人审过。这一页说明先审哪些课、适合谁来审、审完怎样记录。

## Three tiers | 三档

| Tier / 档 | Units / 单元 | Reviewer / 谁来审 | How / 做法 |
| --- | --- | --- | --- |
| 1 | `seeking/*`; `new/core`; `deeper/doctrine`, `doctrine-salvation`, `church-teaching`, `ethics`; and the sensitive lessons listed below / 以及下面列出的敏感题目 | Someone with theological training / 受过神学训练的人 | Every lesson, first / 逐课审，最先做 |
| 2 | `deeper/guides-ot`, `guides-nt`, `church-history`, `history-reformation`, `history-mission`, `history-china`, `background*` | Someone who knows the field / 熟悉这个领域的人 | Every lesson; check facts against the listed sources / 逐课核对事实和来源 |
| 3 | Everything else: stories, chapter readings, daily life / 其余：故事、逐章读经、初信生活 | A mature believer / 成熟的信徒 | One lesson in ten per unit; widen if problems appear / 每个单元抽十分之一，发现问题再扩大 |

## Sensitive topics | 敏感题目

A change to any lesson on these topics needs a person's review before it is published, whatever its tier. Automated checks are not enough.<br>
下面这些题目的课，无论属于哪一档，改动以后都要有人复核才能上线，不能只过自动检查。

- Mental health, thoughts of self-harm, grief / 心理健康、自伤的念头、哀伤
- Harm in the church and protecting children / 教会里的伤害和儿童保护
- Sexual ethics, marriage and divorce / 性伦理、婚姻和离婚
- Other religions and Chinese folk practice / 其他宗教和民间习俗
- Recognising false teaching and harmful groups / 分辨异端和有害的团体

Lessons on mental health are best read by someone with clinical training as well.<br>
讲心理健康的课，最好再请有临床背景的人看一遍。

## What a reviewer checks | 审阅的人看什么

1. Does each explanation say what the passage says, in its context? / 每一处解释是否符合经文和上下文？
2. Are historical facts, dates and names right, and do the listed sources support them? / 历史事实、年代、人名是否准确，列出的来源是否支持？
3. Where traditions differ, is each view described the way its own holders would describe it? / 各传统看法不同的地方，每种看法是否照它自己的说法写？
4. Is anything said with more confidence than the evidence allows? / 有没有说得比证据更有把握的地方？
5. Would this lesson help or harm a reader who is hurting? / 正在难处里的读者读了，是得帮助还是受伤？
6. Do the Chinese and the English say the same thing? / 中英文说的是不是同一件事？

## Recording a review | 怎样记录

In the lesson's front matter set / 在课程的 front matter 里写：

```yaml
review: reviewed
reviewedBy: pastor        # a role, not a name / 写角色，不写姓名
reviewedOn: "2027-01"     # year and month / 年月
```

The page then shows “已人工审阅 · 2027-01”. If the lesson's content changes later, set `review` back to `checked` until it has been read again.<br>
页面会显示“已人工审阅 · 2027-01”。以后内容有改动，把 `review` 改回 `checked`，重新审过再改回来。

<a id="agent-review"></a>
## Agent review | agent 审阅

Until a person has reviewed a lesson, an agent that did not write it reviews it. This does not make a lesson `reviewed`; that value still means a person read it.<br>
在有人审过一课之前，先由一个没有写这一课的 agent 来审。这不会让一课变成 `reviewed`；这个值仍然表示有人读过。

- The reviewer gets the passage, the lesson and the quiz without its key. It answers the quiz first, and `tools/review_packet.py` compares its answers with the key. It then checks the six points above and files findings with the verse or source for each.<br>审的 agent 拿到经文、课文和没有答案的测验。它先做题，`tools/review_packet.py` 把它的答案和标准答案对照。然后它照上面六条检查，每个问题都写出经节或来源。
- Every changed lesson is reviewed before its pull request is merged. A lesson on a sensitive topic is merged only when the review has no error and no open item, and the maintainer has then reviewed the lesson. Merging publishes it.<br>每一课改动以后，PR 合并之前都要审。敏感题目的课，要等审阅没有错误、也没有未决事项，维护者又审过，才能合并。合并就是上线。
- `tools/review_bench.py` plants known errors in copies of lessons and counts how many the reviewer finds. The results are in [agent-reviews.md](../docs/maintenance/agent-reviews.md).<br>`tools/review_bench.py` 在课文的副本里埋进已知的错误，数审的 agent 找出了几个。成绩记在 [agent-reviews.md](../docs/maintenance/agent-reviews.md)。
- What two reviewers cannot settle goes to [review-queue.md](../docs/maintenance/review-queue.md).<br>两个审的 agent 定不下来的事，记进 [review-queue.md](../docs/maintenance/review-queue.md)。

The steps are in `.claude/skills/review-lesson/SKILL.md` at the top of the repository.<br>
步骤写在仓库根目录的 `.claude/skills/review-lesson/SKILL.md`。

## Monthly spot check | 每月抽查

Each month an agent reviews 20 lessons picked at random, with a different seed each month:<br>
每月由 agent 审随机抽出的 20 课，每个月换一个种子：

```bash
python3 app/tools/review_packet.py make --out DIR --sample 20 --seed 202701
python3 app/tools/review_packet.py grade --packets DIR
```

Confirmed errors are fixed in a pull request, and the run is recorded in [agent-reviews.md](../docs/maintenance/agent-reviews.md). If a month finds an error in more than two of the 20 lessons, review the whole unit those lessons belong to before adding lessons to it.<br>
确认的错误用一个 PR 改掉，这次抽查记进 [agent-reviews.md](../docs/maintenance/agent-reviews.md)。如果某个月 20 课里有两课以上查出错误，先把这些课所在的单元整个审一遍，再往这个单元加课。

[Back to app README | 返回应用说明](./README.md)
