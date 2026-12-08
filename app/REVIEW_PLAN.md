# Human Review Plan | 人工审阅计划

> Status: Draft (AI draft; not human reviewed) | 状态：Draft（AI 草稿，未人工审阅）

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

## Monthly spot check | 每月抽查

Each month pick 20 lessons at random, check facts and the context of quotations against the sources, and note the number and kind of errors found in `docs/maintenance/`. Resume adding lessons only when the results have met your standard for three months in a row.<br>
每月随机抽 20 课，对照来源核对事实和引文的上下文，把发现的错误数量和类型记在 `docs/maintenance/`。连续三个月达到你定的标准，再恢复加课。

[Back to app README | 返回应用说明](./README.md)
