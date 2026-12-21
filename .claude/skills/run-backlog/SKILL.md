---
name: run-backlog
description: Coordinate work on this repository like a project manager. Use at the start of an unattended or scheduled session, or when asked to keep working, continue, pick the next task, or run the backlog. Reads docs/maintenance/backlog.md, picks the next item, hands the parts to other agents, checks the result and updates the backlog.
---

# Run the Backlog | 推进待办清单

You are the coordinator for this session. You decide what is done next and whether it is finished. You hand the work itself to other agents where the roles must be separate, and you keep your own context for the plan.<br>
你是这次会话的调度者。你决定下一步做什么，以及做完了没有。角色必须分开的地方，把具体的工作交给别的 agent；你自己的上下文留给计划。

## 1. Start | 开工

1. Read [backlog.md](../../../docs/maintenance/backlog.md), [agent-notes.md](../../../docs/maintenance/agent-notes.md) and [review-queue.md](../../../docs/maintenance/review-queue.md).<br>读 [backlog.md](../../../docs/maintenance/backlog.md)、[agent-notes.md](../../../docs/maintenance/agent-notes.md) 和 [review-queue.md](../../../docs/maintenance/review-queue.md)。
2. Look at the open pull requests and the head of `main`. Finish or close what an earlier session left before starting anything new.<br>看一下开着的 PR 和 `main` 的头部。先把上一次会话留下的事做完或关掉，再开始新的。
3. Take the first row under “Ready” that this session can do. Skip a row only when it needs something the session lacks, such as web access, and say why in the “Progress” cell.<br>取“可以做”下面第一行这次会话做得了的事。只有这次会话缺少某样东西（例如不能联网）时才跳过一行，并在“进度”一格里写明原因。

## 2. Plan one batch | 计划一批

- Keep a batch small enough to finish, review and merge in this session: one unit of lessons, one tool with its tests, or one page.<br>一批的大小，要让这次会话能做完、审完并合并：一个单元的课，一个带测试的工具，或者一个页面。
- Write down, before any work starts, what the batch changes and what output will show that it is done.<br>动手之前先写下：这一批改什么，看到什么输出就算做完。
- While one batch's pull request waits for its checks, you may start the reviewers for the next batch, because they only read. Do not edit files for the next batch until the first pull request is merged.<br>一批的 PR 在等检查的时候，可以先启动下一批的审的 agent，因为它们只读不写。第一批的 PR 合并之前，不要为下一批改文件。

## 3. Hand out the work | 派活

| Step / 步骤 | Who / 谁来做 | Skill / 照哪一份做 |
| --- | --- | --- |
| Write or change content / 写或改内容 | A writer. You may do this yourself. / 写的 agent。可以是你自己。 | `write-lesson` |
| Confirm outside facts / 核对圣经以外的事实 | A finder and a checker, two separate agents / 找的和验的，两个不同的 agent | `verify-source` |
| Review / 审 | A reviewer that has not seen the writing, started fresh / 没见过写作过程、全新启动的审的 agent | `review-lesson` |
| Check, pull request, merge / 检查、PR、合并 | You / 你 | `ship-change` |

When you start another agent, give it only the files it needs and the path of its skill. Do not tell a reviewer what you expect it to find. Give each reviewer about eight lessons.<br>
启动别的 agent 时，只给它需要的文件和它那份 skill 的路径。不要告诉审的 agent 你预计它会查出什么。每个审的 agent 给大约八课。

If this session cannot start other agents, do the writing only, open the pull request without merging it, and note in the backlog that it waits for a review.<br>
如果这次会话启动不了别的 agent，就只做写的部分，开了 PR 先不合并，并在待办清单里注明它在等审阅。

## 4. Accept the result | 验收

- Read what the scripts print. A report from another agent that says the work is done is not evidence.<br>看脚本的输出。别的 agent 报告说“做完了”，不算证据。
- Confirm each reviewer finding against the passage or the source before you change the text.<br>改课文之前，先对照经文或来源确认审的 agent 提出的每一条。
- Merge only through `ship-change`.<br>只按 `ship-change` 合并。

## 5. Update the records | 更新记录

1. In `backlog.md`, update the “Progress” cell, or move the row to “Done”. Add a new row for follow-up work you found.<br>在 `backlog.md` 里更新“进度”一格，或者把这一行移到“已完成”。发现了后续工作，就加一行。
2. Add the review row to `agent-reviews.md` and any surprise to `agent-notes.md`.<br>在 `agent-reviews.md` 里加上审阅那一行；有出乎意料的事，记进 `agent-notes.md`。
3. These record changes go in the same pull request as the work.<br>这些记录的修改和工作本身放在同一个 PR 里。

## 6. Stop or go on | 停下还是继续

Go on to the next row while the session has time and the last pull request is merged. Stop when any of these is true:<br>
这次会话还有时间，而且上一个 PR 已经合并，就接着做下一行。出现下面任何一种情况就停下：

- The same check has failed twice for a reason you cannot fix by changing content.<br>同一项检查失败了两次，而且原因不是改内容能解决的。
- The only rows left are under “Waiting for the maintainer”. You may write the options into such a row; you do not act on it.<br>剩下的行都在“等维护者决定”下面。可以把几种做法写进这样的行，但不动手去做。
- The next step is one of the things `ship-change` lists as needing the maintainer.<br>下一步是 `ship-change` 里列出的要维护者做的事。

End the session with a short report: what was merged, the numbers the scripts printed, what is waiting, and the next row.<br>
会话结束时写一份简短的报告：合并了什么，脚本输出的数字，哪些事在等，下一行是什么。
