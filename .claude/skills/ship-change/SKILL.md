---
name: ship-change
description: Check, commit, open a pull request and merge a change to this repository, and handle a failing check. Use whenever work in this repository is ready to leave the working tree, and when CI fails on a branch you pushed.
---

# Ship a Change | 提交一次修改

Changes go through a branch and a pull request. A pull request is merged when every check passes. The checks and the agent review are the gate. A lesson on a sensitive topic also needs the maintainer's review; see section 2. Do not weaken either to get a change through.<br>
修改一律走分支和 PR。检查全部通过，PR 就合并。把关的是检查和 agent 审阅。敏感题目的课还要维护者审过，见第 2 节。不要为了让修改通过去放宽其中任何一样。

## 1. Check locally | 本地检查

```bash
python3 scripts/audit_markdown.py
python3 scripts/audit_publication.py
python3 app/tools/check_lessons.py
python3 app/tools/check_cards.py
python3 -m unittest discover -s tests
git diff --check
```

For a change under `app/src` that is not lesson text, also run this in `app/`: `npm ci`, `npm test`, `npm run check`, and `BASE_PATH=/Project-Covenant/learn/ npm run build`.<br>
改了 `app/src` 里课文以外的东西，还要在 `app/` 里运行：`npm ci`、`npm test`、`npm run check`，以及 `BASE_PATH=/Project-Covenant/learn/ npm run build`。

Run `check_lessons.py` with `app/tools/.sources` moved away, so it reads the lock the way CI does. Its last line must say `scripture from lock`.<br>
运行 `check_lessons.py` 时把 `app/tools/.sources` 移开，让它和 CI 一样读锁文件。最后一行必须写着 `scripture from lock`。

## 2. Agent review | agent 审阅

A change to lesson text, quiz questions or glossary definitions needs a review by an agent that did not write it.<br>
改了课文、测验题或词汇表释义，要由一个没有写这些内容的 agent 来审。

```bash
python3 app/tools/review_packet.py make --out DIR --changed origin/main
python3 app/tools/review_packet.py grade --packets DIR
```

Between the two commands the reviewer works through `DIR`, following `.claude/skills/review-lesson/SKILL.md`.<br>
两条命令之间，审的 agent 照 `.claude/skills/review-lesson/SKILL.md` 把 `DIR` 里的材料做完。

For glossary definitions and word cards, use `make --out DIR --glossary all --changed origin/main`. Use a new, empty `DIR` for every `make`.<br>
词汇表释义和词语卡，用 `make --out DIR --glossary all --changed origin/main`。每次 `make` 都用一个新的空文件夹。

- Confirm each error against the passage or the source yourself, then fix it in both languages and run the checks again.<br>每个错误先自己对照经文或来源确认，再把中英文都改掉，重新跑检查。
- Fix a warning when you can confirm it and the fix is small. Otherwise leave the text and say so in the log row.<br>warn 级的问题，能确认而且改动小的就改。否则不动课文，在记录那一行里说明。
- After you fix what a review found, the changed lessons are reviewed once more by a new reviewer. That second review stops the merge only for an error or a disputed key. Record its warnings as follow-up work in `docs/maintenance/backlog.md`; do not start a third round in the same pull request.<br>改完一次审阅查出的问题以后，改过的课由一个新的审的 agent 再审一次。第二次审阅只有查出 error 或者答案对不上，才挡住合并。它提出的 warn 记进 `docs/maintenance/backlog.md` 作为后续工作；同一个 PR 里不做第三轮。
- Where the reviewer disagrees with a quiz key, read the passage. Fix the key, or rewrite the question so only one option is right.<br>审阅的 agent 和测验答案不一致的地方，去读经文。改答案，或者把题改到只有一个选项是对的。
- When you think a finding is wrong, give the reviewer's finding and your reason to a second reviewer. If the two reviewers disagree, add the item to `docs/maintenance/review-queue.md` and leave the text as it was before your change.<br>你认为某条记录不对时，把这条记录和你的理由交给第二个审阅的 agent。两个审阅的 agent 意见不同，就把这一项记进 `docs/maintenance/review-queue.md`，课文保持你修改之前的样子。
- A lesson on a sensitive topic listed in `app/REVIEW_PLAN.md` is merged only when the review has no error and no open item, and the maintainer has then reviewed the lesson. Put the findings together for the maintainer, leave the pull request open until they answer, and keep such lessons out of a pull request that holds other lessons.<br>`app/REVIEW_PLAN.md` 列出的敏感题目的课，要等审阅没有错误、也没有未决事项，维护者又审过，才能合并。把发现的问题整理给维护者，在维护者回答以前不要合并 PR；这样的课不和别的课放在同一个 PR 里。
- Add a row to `docs/maintenance/agent-reviews.md`. Copy the numbers from the last line that `grade` prints.<br>在 `docs/maintenance/agent-reviews.md` 里加一行。数字照抄 `grade` 输出的最后一行。

## 3. Commit and open the pull request | 提交和开 PR

- Commit as the account handle with its GitHub noreply address. Before pushing, run `git log --format='%an <%ae> | %cn <%ce>' origin/main..HEAD` and read every line.<br>用账号名和它的 GitHub noreply 邮箱提交。推送之前运行 `git log --format='%an <%ae> | %cn <%ce>' origin/main..HEAD`，每一行都看一遍。
- Add no AI attribution, no co-author trailer and no session link to a commit message or a pull request.<br>提交信息和 PR 里不加 AI 署名、共同作者尾注或会话链接。
- Run `python3 scripts/audit_publication.py --history-content` before the first push of a branch. A pushed branch cannot be taken back.<br>分支第一次推送之前运行 `python3 scripts/audit_publication.py --history-content`。推上去的分支收不回来。
- Never force-push and never rewrite history.<br>不 force-push，不改写历史。
- In progress notes and pull request text, copy numbers from script output. Do not count by hand.<br>进度记录和 PR 文字里的数字照抄脚本输出，不要自己数。

## 4. When a check fails | 检查失败时

Read the log and decide which of these it is before changing anything.<br>
先读日志，判断是下面哪一种，再动手。

| Cause / 原因 | What to do / 做法 |
| --- | --- |
| The change broke a rule / 修改违反了规则 | Fix the content on the same branch. / 在同一个分支上改内容。 |
| The branch is behind `main` / 分支落后于 `main` | Merge `main` into the branch. Do not rebase a pushed branch. / 把 `main` 合进分支。推过的分支不要 rebase。 |
| A download or runner failed / 下载或运行环境出错 | Run the job again once. If it fails the same way, note it in `docs/maintenance/agent-notes.md` and stop. / 重跑一次。同样失败就记进 `docs/maintenance/agent-notes.md`，然后停下。 |
| The rule itself looks wrong / 规则本身看起来不对 | Do not change it in this pull request. Note it in `docs/maintenance/agent-notes.md` and make the content pass. / 不在这个 PR 里改规则。记进 `docs/maintenance/agent-notes.md`，先让内容通过。 |

## 5. Things that still need the maintainer | 仍然要维护者做的事

Stop and report, and do not work around these: anything that publishes the site to a new place or promotes it; app-store submission and developer accounts; a change to `PUBLICATION_POLICY.md` or to what the privacy audit allows; deleting remote branches.<br>
遇到下面这些事，停下来报告，不要绕过去：把网站发布到新的地方，或者对外推广；提交应用商店和开发者账号；修改 `PUBLICATION_POLICY.md`，或者修改隐私审计放行的范围；删除远端分支。

## 6. Leave a note | 留一条记录

If something slowed you down or surprised you, add one line to `docs/maintenance/agent-notes.md`. A problem noted twice should become a check.<br>
有什么事拖慢了你，或者出乎你的意料，就在 `docs/maintenance/agent-notes.md` 里加一行。同一个问题记了两次，就该把它做成一条检查。
