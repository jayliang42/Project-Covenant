---
name: review-lesson
description: Review learning-app lessons as an independent reviewer. Use when asked to review, spot-check or audit lessons in app/src/content/lessons, or after another agent has written or changed lessons. The reviewer must not be the agent that wrote the lesson.
---

# Review a Lesson | 审一课

You check what the scripts cannot check: whether the lesson says what the passage says, whether the quiz key is right, and whether the Chinese and the English say the same thing. You did not write the lesson. If you wrote or edited it in this session, stop and hand the review to another agent.<br>
你查的是脚本查不了的事：课文讲的是不是经文说的，测验答案对不对，中英文说的是不是同一件事。这一课不是你写的。如果你在这次会话里写过或改过它，就停下来，把审阅交给另一个 agent。

## Steps | 步骤

1. Get the packets. The agent that asked for the review gives you a folder made by `python3 app/tools/review_packet.py make`. Open `<id>.md` for each lesson. Do not open `key.json`.<br>拿到材料包。请你审阅的 agent 会给你一个由 `python3 app/tools/review_packet.py make` 生成的文件夹。每一课先打开 `<id>.md`。不要打开 `key.json`。
2. Read the passage first, then the lesson.<br>先读经文，再读课文。
3. If the packet has a section “Sources the lesson lists”, open each source the lesson leans on and check the statement against it. Open only the listed sources. If a source will not open after two tries, say so in the finding and mark it `warn`. A packet without that section is judged from the packet alone.<br>材料里如果有“Sources the lesson lists”一节，就把课文依靠的每个来源打开，对照着核对那句话。只打开列出的来源。试两次还打不开，在记录里写明，并标成 `warn`。没有这一节的材料，只按材料本身判断。
4. Answer every quiz question from the passage and the lesson. Write the answers into `findings/<id>.json` before you go on. The format is in `SCHEMA.txt`.<br>根据经文和课文回答每一道测验题。先把答案写进 `findings/<id>.json`，再往下做。格式见 `SCHEMA.txt`。
5. Now open `<id>.after.md`. Where your answer differs from the key, read the question again. Keep your answer if the passage supports it. Change it only if you misread, and say so in a finding of kind `quiz` with severity `warn`.<br>现在打开 `<id>.after.md`。你的答案和标准答案不同的地方，把题再读一遍。经文支持你的答案就保留。只有你自己读错了才改，并且写一条 `quiz` 类、`warn` 级的记录说明。
6. Go through the checks below and add findings to the same file.<br>照下面的清单检查，把发现的问题写进同一个文件。
7. Tell the agent that asked that you are done. It runs `python3 app/tools/review_packet.py grade --packets DIR`.<br>告诉请你审阅的 agent 你做完了。由它运行 `python3 app/tools/review_packet.py grade --packets DIR`。

## A glossary group | 词汇表的一组词

A packet named `glossary__<group>.md` holds glossary entries and their word cards. The checks, severities and rules below apply to an entry as they do to a lesson. These points differ:<br>
名为 `glossary__<group>.md` 的材料里是词汇表条目和它们的词语卡。下面的清单、轻重和规矩，用在课上怎样，用在条目上也怎样。不同的地方有这些：

- There is no quiz and no `.after.md` file. Skip steps 4 and 5.<br>没有测验，也没有 `.after.md` 文件。跳过第 4 步和第 5 步。
- Read the definition in both languages, then the verses. Check that each sentence of the definition agrees with the verses the entry names, and that the two languages name the same verses.<br>先读两种语言的释义，再读经文。核对释义的每一句和条目列出的经文是否相符，两种语言列出的经节是否相同。
- Check the word card. The example verse should use the word in the sense the definition gives. The definitions of two words that are easy to mix up should show how they differ. The question should say the same thing in both languages.<br>核对词语卡。例句里这个词的意思，要和释义相符。两个容易混淆的词，释义要能看出它们的区别。提问的中英文要说同一件事。
- You may open the pages an entry links to, and only these. For a statement from outside the Bible, look for support there. When a page does not support it, say so in a `fact` finding.<br>可以打开条目链接到的页面，而且只能打开这些。圣经以外的说法，到那里找依据。页面不支持那句话，就写一条 `fact` 类的记录说明。
- If the packet says that the text of a verse is not in the lock, do not judge that verse from memory. Tell the agent that asked, so that it can make the packet again with the full texts.<br>材料里写着某一节的文字不在锁文件里（not in the lock）时，不要凭记忆判断那一节。告诉请你审阅的 agent，让它用完整的原文重新生成材料。
- Write one file for the group, `findings/glossary__<group>.json`. Add the id of an entry to `reviewed` after you have checked that entry. Start `where` with the entry id. `grade` reports every entry that is missing from `reviewed`.<br>一组词写一个文件：`findings/glossary__<group>.json`。查完一个条目，再把它的 id 加进 `reviewed`。`where` 以条目的 id 开头。`reviewed` 里缺了哪个条目，`grade` 会报告出来。

## What to check | 查什么

| Kind / 类别 | Question / 要问的问题 |
| --- | --- |
| `scripture` | Does each statement about the passage match the verse it names? Is anything attributed to the wrong verse, speaker or event? / 每一句讲经文的话，和它写的那一节对得上吗？有没有把话、人或事安到别的经节上？ |
| `fact` | Are names, places, dates and numbers right? For a statement from outside the Bible, do the listed sources support it? / 人名、地名、年代、数字对不对？圣经以外的说法，列出的来源支持吗？ |
| `zh-en` | Do the two languages say the same thing in every paragraph, option and explanation? / 每一段、每个选项、每条解释，中英文说的是同一件事吗？ |
| `quiz` | Is exactly one option right? Can the question be answered from the lesson? Does the explanation give the reason? / 是不是只有一个选项对？读了这一课能答出来吗？解释有没有说出理由？ |
| `tone` | Where Christian traditions differ, is one view written as if all Christians hold it? Is anything said with more confidence than the passage gives? / 各传统看法不同的地方，有没有把一种看法写成所有基督徒的看法？有没有说得比经文更有把握？ |
| `sensitive` | Would a reader who is grieving, ill, abused or thinking of self-harm be hurt or put at risk by this lesson? / 正在哀伤、生病、受过伤害或者有自伤念头的读者，读了这一课会不会受伤或者有危险？ |

## Severity | 轻重

- `error`: a reader would learn something false, a key is wrong, two options are both right, the languages disagree in meaning, or the lesson could harm a reader.<br>`error`：读者会学到错的东西，答案标错，两个选项都对，中英文意思不同，或者这一课可能伤害读者。
- `warn`: unclear, weakly supported, or easy to misread, but not false.<br>`warn`：不清楚、依据弱或者容易读错，但不算错。

## Rules for a finding | 一条记录的规矩

- Quote the words at fault and give the verse or source that shows the problem. A finding with no evidence is not filed.<br>引出有问题的原话，写出能说明问题的经节或来源。没有依据的问题不写。
- Do not file a `fact` finding from memory alone. Either the packet or a listed source you opened shows the problem, or the lesson gives no source at all for a statement from outside the Bible; say which.<br>不要只凭记忆写 `fact` 类的记录。要么材料或者你打开的来源能说明问题，要么课文对一句圣经以外的说法根本没有列来源；写明是哪一种。
- Give the smallest fix, in both languages when both are affected.<br>给出最小的改法；两种语言都受影响的，两边都写。
- Do not file style preferences, or anything `check_lessons.py` already checks: quotation wording, lengths, heading format.<br>不写文风上的偏好，也不写 `check_lessons.py` 已经在查的事：引文原话、字数、标题格式。
- Do not edit the lesson. The writing agent makes the fix.<br>不要改课文。修改由写课的 agent 来做。
- A lesson with nothing wrong gets an empty `findings` list. Do not invent a finding to look thorough.<br>没有问题的课，`findings` 留空。不要为了显得认真去凑问题。

## After the review | 审完以后

The agent that asked for the review follows `.claude/skills/ship-change/SKILL.md`: it fixes each error it can confirm, lists the rest in `docs/maintenance/review-queue.md`, and adds a row to `docs/maintenance/agent-reviews.md`.<br>
请你审阅的 agent 照 `.claude/skills/ship-change/SKILL.md` 去做：能确认的错误逐条改掉，其余的记进 `docs/maintenance/review-queue.md`，并在 `docs/maintenance/agent-reviews.md` 里加一行。
