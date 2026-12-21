---
name: write-lesson
description: Write or revise a lesson, quiz question, glossary entry or card for the learning app in app/. Use for any change under app/src/content or app/src/data/cards, and for new library pages that lessons link to.
---

# Write a Lesson | 写一课

The rules for content are already written down. This page says which file to read for what, and what to do before you hand the work on.<br>
内容的规矩都已经写下来了。这一页说明什么事看哪一份文件，以及交出去之前要做什么。

## Read first | 先读

| For / 要做的事 | Read / 看这一份 |
| --- | --- |
| Lesson fields, the chapter-reading template, question types / 课程字段、逐章读经模板、题型 | [app/CONTENT_GUIDE.md](../../../app/CONTENT_GUIDE.md) |
| Plain writing, both languages / 平实写法，中英文 | [AGENTS.md](../../../AGENTS.md), section 8 / 第 8 节 |
| What the checks measure / 检查量的是什么 | [app/tools/README.md](../../../app/tools/README.md) |
| What must never appear in the repository / 仓库里不能出现的内容 | [PUBLICATION_POLICY.md](../../../PUBLICATION_POLICY.md) |

## Rules that are easy to miss | 容易漏掉的规矩

- Explain the passage from the passage. Support a point with other Bible passages before anything else.<br>从经文本身讲。要旁证，先用圣经里别处的经文。
- A statement from outside the Bible, such as a date, a custom or a number, needs a source you opened and read. Follow `.claude/skills/verify-source/SKILL.md`. If you cannot open a source, leave the statement out.<br>圣经以外的说法，例如年代、风俗、数字，要有你打开读过的来源。照 `.claude/skills/verify-source/SKILL.md` 去做。打不开来源，这句话就不写。
- Write the Chinese and the English together. When you change one, change the other in the same edit.<br>中英文一起写。改了一边，同一次修改里把另一边也改掉。
- Every wrong option must be wrong by the passage or the lesson, and close enough in length to the right one.<br>每个错误选项都要按经文或课文确实是错的，长度和正确选项相近。
- Do not add `Status` lines or "AI drafted" labels to a page. Do not set `review: reviewed`; that value is for a person.<br>页面上不加 `Status` 行，也不加“AI 起草”这类标签。不要写 `review: reviewed`，这个值留给人工审阅。
- When a check stops your text, change the text. Do not change the rule or add an exception.<br>检查拦住了你的文字，就改文字。不要改规则，也不要加例外。

## Before you hand on | 交出去之前

1. Run `python3 app/tools/check_lessons.py FILE...` and fix every problem.<br>运行 `python3 app/tools/check_lessons.py FILE...`，把问题都改掉。
2. If you cited a verse that is new to the lock, follow “Cite a New Verse” in `app/tools/README.md`.<br>引用了锁文件里没有的经节，照 `app/tools/README.md` 里“引用新的经文”一节去做。
3. Ask for a review by an agent that did not write the lesson: `.claude/skills/review-lesson/SKILL.md`. You may not review your own lesson.<br>请一个没有写这一课的 agent 来审：`.claude/skills/review-lesson/SKILL.md`。不能自己审自己写的课。
4. Ship the change with `.claude/skills/ship-change/SKILL.md`.<br>照 `.claude/skills/ship-change/SKILL.md` 提交。
