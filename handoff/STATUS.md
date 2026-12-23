# Where the work stands (2026-12-23, moved from the maintainer's Mac to the cloud)

Repository: jayliang42/Project-Covenant. The app is in `app/`. main = 218fff93 (#989). The older log of this file stayed on the Mac (STATUS-history.md).

## Rules of the maintainer that are not all in the repository
- Answer in Chinese, short and plain (about 80% of ASD-STE100): one idea in a sentence, simple words, the same word for the same thing. Tables for complex things.
- Several agents work at the same time, 4 to 6. The maintainer does not review content. Merge as soon as the agent review and all checks pass; do not ask. Merging only: publishing in a new place, promotion, a rewrite of history, and what `ship-change` section 5 lists stay with the maintainer.
- No force-push, no rewriting of history. Never merge with `gh pr merge` or the button on GitHub: it writes the display name of the account into the public history. Merge locally with `tools/mergepr.sh`.
- Author and committer of each commit: jayliang42 with the noreply address of GitHub (`tools/cloud-setup.sh` sets it). No attribution line, no session link and no trailer in commits and pull requests.
- Before each push: `scripts/audit_publication.py`, then again with `--history-content`. If it fails, change the content, never the check.
- No invented facts. Chinese and English side by side. No name of a church, no private detail of anyone.
- Remind the maintainer before the site or the video is shared in public: another document of theirs must be updated first.
- The site should look bold and new, with less text and more to do. Sources as varied as possible.
- The maintainer asked for "AI 查资料起草，人工审阅" on the about page. No lesson has a record of a human review, so #990 says "由 AI 查资料起草。目前还没有人逐课审阅过。" They were told why and have not answered.

## Working in the cloud (from the documentation of 2026-12-23; not tried yet)
- Setup script of the environment: the lines of `tools/cloud-setup.sh`. Network: full access, or the reviewers and source checkers cannot open most source pages.
- In a fresh clone: `source tools/env.sh`, then `tools/prepare.sh`. All tools take their paths from COV_REPO and COV_PY. Only these tools were tried, on the Mac: v.py, count.py, sheet.mjs, walk.sh, w.mjs, shots.mjs, fetch_raw.py, fastchecks.sh and go.sh. mergepr.sh, prepare.sh and cloud-setup.sh have had a syntax check only.
- `gh pr` does not work there; use `gh api` or the built-in GitHub tools. Try `tools/mergepr.sh` first on a pull request whose checks still run: it must print "not yet".
- After the first commit look at `git log -1 --format='%an <%ae> | %cn <%ce>%n%B'`: handle, noreply address, no trailer.
- No graphics card. Text, lessons, pictures (SVG), walks and all checks can run there. The 3D scenes cannot be judged there: with the processor alone the tabernacle took 164 s to build in a 400x260 window, and a single picture took more than 39 s. Scene work, its pictures and all timing stay on the Mac or a phone.
- This branch holds working notes only. Never merge it into main: the notes are not bilingual and are not meant for readers.

## Branches
| Branch | Holds | State | Next step |
| --- | --- | --- | --- |
| fix/scene-start (4bbc674f, PR #990) | the six 3D scenes no longer freeze the page; sentence on the about page | all five checks on GitHub passed at 14:25, not merged | merge; then look at the live pages learn/scenes/tabernacle/ and learn/about/ and tell the maintainer, who reported the freeze |
| feat/new-church-1 (207deb6c) | content/new-v + 7 pictures + main: church 05, 76, 71, 10, 146, 28, 79 | texts and pictures final | write the records, run every check, walk the lessons, open the PR, merge |
| content/new-v (a5948775) | the texts of those seven | final, contained in feat/new-church-1 | none |
| feat/new-openings-4, -5 (both 9c44ef66) | pictures of those seven (openings25.ts, totals 286/276) | final, contained in feat/new-church-1 | draw the next pictures on feat/new-openings-5 (openings26.ts; +15 for church gives 301/291) |
| content/new-w (eb41e4a4) | church 44, 46, 11, 12, 117, 130, 29 | first review done: 0 errors, 15 warnings | mend, second review by a new agent |
| content/new-x (314fee93) | church 88, 32, 33, 38, 68, 56, 48, 120 | first review done: 2 errors (33, 120), 9 warnings | mend, second review by a new agent |
| content/new-y (47be9cef) | letter 102, 103, 104, 105, 107, 108, 115, 116 | first review done: 1 error (108), 8 warnings | mend, second review by a new agent |
| content/zero (038fca1c, WIP) | "lesson zero": unit `zero`, card on the home page, drafts of 87 to 90 | 87 to 90 not reviewed; 81 to 86 not written | see below. Do not merge before 81 exists: the home page links to it |
| content/new-z | nothing yet (same as main, not pushed) | letter 122, 123, 128, 129, 132, 133, 134 are planned in `letter/HANDOFF.md` | write them on a new branch |

Reviews that wait for a writer: `reviews/w`, `reviews/x`, `reviews/y` (one JSON file for each lesson, with the place, the problem and a proposed fix; `key.json` holds the right answers of the shuffled quizzes). No review is running. Verses quoted in the findings from memory must be opened before they are used.

## First thing to do: lesson zero (the maintainer's newest wish)
A road for people who do not believe there is a God, above all atheists with a Chinese education. First: science and belief in God do not conflict. Then: why Christ is that God. References for order and tone only: 《游子吟》 and the Chinese Alpha Film Series.
1. Write 81 to 86 on content/zero (`zero/PLAN.md`, `zero/w1/HANDOFF.md`, `zero/sources-a.md`; where `zero/checked-a.md` differs, it holds).
2. Review all ten, mend, review again with a new agent. Look first at 89 (last section), 87 (section 2), 90 (section 4). 88 leaves out Mark 9:1 and 13:30 (`zero/checked-b.md`).
3. Ten opening pictures, one drawing the reader works with (82 or 90), links from related lessons, records, checks, walk, PR, merge, tell the maintainer.

## Records still to write (docs/maintenance/agent-reviews.md, backlog.md, agent-notes.md)
- Church 05, 76, 71, 10, 146, 28, 79. First review: 7 lessons, clean 5, 2 errors, 12 warnings, 0 key disagreements. Second: clean 6, 1 error, 3 warnings, all settled. Pictures: 0 errors, 3 warnings, mended and looked at by the coordinator. Details in `reviews/v` and `reviews/v-second`.
- In backlog.md keep one row for each of B9 and B11 when branches meet.
- The text of an earlier record as a model: any row of agent-reviews.md of 2026-12.

## Pictures and drawings still to make
Church: 44 Ezra on a platform (Neh 8:4); 46 Miriam's tambourine (Ex 15:20); 11 basin and towel (John 13); 12 Athens and its altars (Acts 17); 117 and 130 need a new idea (Mark 5 and the jar at the well are taken by 21 and 111); 29 two on a stony path (Eccl 4:10); 88 old man and boy with a lamp (1 Sam 3:8); 32 a table book, winter and spring (Rom 14:5); 33 the Bereans with a scroll; 38 two men, two roads (Acts 15:39); 68 needs a new idea (letter and chain are taken by 79); 56 meat and vegetables (Rom 14:2); 48 a bent reed (Isa 42:3), and the old picture bridge-reconcile in 48 misleads: replace it; 120 a house and tent cloth (Acts 18:3).
Letter: 102 a lit room with an open door; 103 a bag of rice over a doorstep; 104 a man turns from a mirror; 105 a farmer and a dry field; 107 builders and rough stones; 108 a shared meal, neighbours look in; 115 needs another view than chain and letter; 116 a runner from behind.
Drawings the reader works with: 38 sorting board, 32 ring of the year, 29 normal or control, 117 cards of Acts 26, 104 pictures of James, 107 map of the five regions.
Way of work: a painter draws; an agent that did not draw looks first at the pictures without titles, then beside the verses; the painter mends; the coordinator looks.

## After that
Path `new` (149 lessons, 28 on the site): letter 143, 144, 147, 135 to 141; daily-practice 16; living 16; living-heart 14; living-people 19; living-suffering 9.
Waiting for the maintainer: the code of feat/home-scenes; W3, W4, W5; the display name on GitHub; a try of the scenes on a real iPhone.
