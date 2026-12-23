# Handoff: lesson zero, lessons 81 to 86 (writer 1)

**State, 2026-12-23.** Done: none. Half done: none. Not begun as files: 81, 82, 83, 84, 85, 86. Only the reading and this outline exist. I changed nothing in Project-Covenant-jes. No checks have run and the scripture lock is untouched.
Lessons 87 to 90 belong to another writer; I do not know their state.

## Read first
- `../PLAN.md`, `../checked-a.md` (it wins where it differs), `../sources-a.md`, `RULES-new.md` one folder up from `zero`.
- Neighbours in `app/src/content/lessons/seeking/`: 03, 08, 31, 28, 33, 65. I have read them.
- The coordinator's brief for 81 to 86, in short:
  - Files `app/src/content/lessons/seeking/<id>.md`, `unit: zero`, `order` 1 to 6, `steps: true`, `review: checked`, `status: published`, an `art` that exists.
  - 400 to 600 Chinese characters in the body, two or three questions each. The right answer to a question is never "I believe" or "there is a God".
  - The reader does not believe: no unexplained church words, no "we believers", no Bible verse as a proof. A verse is quoted as what a source says.
  - Start with a concrete scene. Then the Christian case plainly and warmly, the strongest objection in its holder's words, and what is left open. Not the same shape six times, and no "the debate is not over" at the end of each section.
  - End each lesson with one short sentence that leads to the next.
  - None of the claims in the "avoid" table.
  - Report with opening picture ideas (life or history, no famous face) and one or two drawings the reader works with; 82 seems the best place.
  - Run `check_lessons.py --update-lock` only when the other writer is not working; he uses the same worktree and lock.

## Facts found on the way
- Ids 81 to 90 were free in `seeking/`; the last file was 80.
- The unit `zero` (`tracks/seeking.yaml`) and the home card (`pages/index.astro`) are uncommitted edits in the worktree. The card links to `seeking/81-i-do-not-believe-in-god`, so that file must exist before a build. It uses the title 我不信神，可以从这里开始吗？ / I do not believe in God. Can I start here? and says about 5 minutes.
- The schema (`app/src/content.config.ts`) lets `scripture` be empty. I had not yet checked whether other lessons leave it out or how the page looks then.
- Used up by the neighbours: the kettle and the 2009 US survey (08); Leibniz, gravity, bullying the weak (03); Alston on whether God decides what is good (33); "who made God" (65); the thirsty man, Freud, Nagel (28); Ecclesiastes, Augustine's restless heart (31).

## Outline (my plan; nothing here is written out or reviewed)

**81** (sheet 1.1 to 1.7)
1. Dinner at a friend's home; the family gives thanks before eating; you wait politely and think: I do not believe this.
2. "There is no God" is also an answer. Usual sense in philosophy, and the everyday sense. Russell 1948: "my position is agnostic", and he thought the arguments for God fail.
3. Where did my view come from? One sober sentence on the 2017 standard, then "你当年是怎样学的？". Christians also got their view somewhere. Where a view comes from does not settle whether it is true.
4. A good reason not to believe: no good evidence. Lack of evidence counts where evidence would be expected. Then the unbeliever's next step, hiddenness, has the last word. Link lesson 32.
5. What this road does; the makers of the site believe in Jesus; stop at any point. Leads to: science, which you know.
- Questions: which of three people makes a claim that needs reasons (s2); where does "I see no sign of it" count most: the melon in the fridge, life in a far galaxy, somebody's breakfast long ago (s4).

**82** (2.1 to 2.8)
1. At a sickbed, three questions: does the medicine work; should I leave work to be with her; can I trust this friend.
2. What experiments do well. "Look for natural causes" is a rule of work; "there is only nature" is a view of the whole. Draper's reply.
3. Russell 1935, "what science cannot discover, mankind cannot know", with his view that values lie outside truth and falsehood. The criticism: that sentence is no finding of an experiment.
4. The best defence: Boudry (history and the plumber count, revelation does not). He says barely anyone holds the narrow claim.
5. What Christians say: some of it is about meaning, some about what happened, so history can look at it. Whether history can show a miracle is disputed (27). Leads to: people who did both.
- Questions: rule of work or view of the whole (s2); how Boudry would see a historian who compares letters (s4).
- Drawing: sort questions by how one would find out (measure, look into the past, ask what is right); some fit two places.

**83** (3.1 to 3.9)
1. Autumn 1606: Ricci speaks, Xu Guangqi writes; six books of Euclid, printed 1607; "举世无一人不当学". The place is not in the sheet, so do not name it.
2. In their own words: Kepler (letter of 1595), Newton (did not accept the Trinity), Faraday (no need to tie science and religion together).
3. Mendel's peas; Lemaître's unease in 1951.
4. The objection: nearly everyone believed then, and scientists are in general less religious today. Hong Kong 39% to 20% and Taiwan 54% to 44% are exceptions; mainland China was not included.
5. It shows one thing: both fit in one head. Leads to: and the theories themselves?
- Questions: what would Faraday say to someone who wants to prove God by physics (s2); "Newton believed, so there is a God", what is wrong with this step (s4 or s5).

**84** (4.1 to 4.8)
1. Grandmother's letter: a laboratory can study ink and paper; that she meant something is another matter. Its limit at once: we know that people write letters.
2. Big bang and evolution as mainstream science, with two kinds of evidence each. The big bang neither proves nor disproves God.
3. What Darwin took away: the old design argument; Christians should grant it. His letters of 1860 and 1879, dated.
4. Dawkins, with his reason (pain among animals). Cite it without a link; "blind" is not in the article. Pain stays a hard question: link the lesson on suffering (02).
5. Genesis 1: Augustine found the days hard to conceive; Christians differ (08). Leads to: why is there a world at all?

**85** (5.1 to 5.7)
1. One line of a formula on a blackboard describes the falling apple and the moon.
2. Wigner 1960: near to mystery; he drew no conclusion about God.
3. Christians see a mind here (Kepler, paraphrased). The rivals: laws only describe; powers of things; basic facts.
4. Why is there anything? Carroll. "If you may stop at God, why may I not stop at the universe?" Keep it short beside 03 and 65; the objection may have the last word.
5. Even if it holds, it says only "a source", not who. Leads to: laws do not care about you, but you care about others.

**86** (6.1 to 6.9 and the question from Plato)
1. Mencius: the child at the well, his three "not because" in the order of the text.
2. The word 良心 and Ox Mountain; "天之所与我者". Never say that 天 is 上帝. Christians ask who Heaven is.
3. Darwin: conscience from social instincts. Christians can accept this; how a feeling arose and whether it is right are two questions. The modest Christian case. Unbelievers can be good.
4. Plato's question in plain words, and Wielenberg. Critics are not satisfied.
5. Meaning: Sartre, both halves; the moderate view. Leads to 87: if there is such a God, he would be somebody, and how does one know somebody?

## Checks still to run, when the lessons exist
With the project's Python (on this Mac `~/Projects/.venv-covenant/bin/python`): `app/tools/check_lessons.py --update-lock`, `scripts/audit_publication.py`, `scripts/audit_markdown.py`, then `git diff --check`.
Helpers to copy: `lib.py`, `count.py`, `v.py` (now in `../../tools/`). The old ones held absolute paths and point to the jesm worktree and the `new` folder, so both must be changed. `v.py` needs `app/tools/.sources/`.
