# Rules for the path `new` (149 lessons), read one section at a time. This sheet stands alone.

Read: AGENTS.md (all, section 8 above all), docs/maintenance/agent-notes.md, .claude/skills/write-lesson/SKILL.md, .claude/skills/verify-source/SKILL.md, app/CONTENT_GUIDE.md#step-lessons. Models in app/src/content/lessons/seeking/: 12-grace, 50-praying-before-believing, 60-why-did-god-choose-israel.

Each writer owns only the lessons named in the task, on the branch named in the task.

**The reader** believes since a short time, or grew up with little teaching, often alone, often in a family that does not believe. The lessons were reviewed a few weeks ago: facts and sources are mostly sound. Keep what they say; change how they are read.

**Form**
- `steps: true`; four or five sections of 60 to 150 Chinese characters; 400 to 600 in the body; two to four questions, each with `section: n` after the section it belongs to; titles of sections plain, zh and en.
- A question asks what a verse says, what a word means or what follows in a real situation. It can be answered from what stands before it, but is not answered there word for word. Options of like length and care; no option that alone says "must", "only", "always". The explanation adds something.
- `scripture`, summary, reflect question and sources stay or are mended. A title that changes also changes in app/src/data/related.ts.

**Text**
- Chinese and English say the same. One idea in a sentence. "He", "this", "they" point to one clear word in both languages. No "not X but Y", no dash, no intensifiers, no slogans.
- Open every verse you cite, and those around it, in app/tools/.sources or app/tools/scripture-lock.json. If you cite half a verse, look at the other half. Do not make a verse say more than it does.
- Facts from outside the Bible need a page you opened. Not usable: penelope.uchicago.edu, romanletters.org, Britannica. No Wikipedia. Widely differing churches are told each in its own words and with its own document (Catholic, Orthodox, Lutheran, Reformed, Baptist, Pentecostal), without a verdict. Say who holds a view.
- No "only", "never", "all Christians" unless you looked for the counterexample.

**Care**
- No pressure and no counting of merits: a missed day, a weak prayer or a doubt is no proof of lost faith. No promise that God must do something if one does it right.
- Illness, poverty, depression or a dead child is never a sign of weak faith or of punishment. Someone who thinks of ending his life finds the help note of the app: keep it where it stands.
- Fear that does not stop (compulsive guilt, fear of the unforgivable sin): a word that asking for help is right.
- Forgiving never means going back to a dangerous person, keeping silent, or not reporting a crime. Leaving a violent person can raise the danger: plan it quietly with an aid organization; in an emergency call the police.
- At home among people who do not believe: respect, honesty, no order to break with the family, no advice that puts someone in danger.
- No personal story, no church named, except in public reports that must be named.

**Work**
- Touch only your lessons, scripture-lock.json (by the tool) and related.ts for a changed title. No commit, push, branch or agents of your own.
- the working directory resets after each command. Your files: a new folder outside the repository.
- Read your lessons side by side at the end: none repeats another or says the opposite.
- Checks once at the end, with $COV_PY: app/tools/check_lessons.py --update-lock, scripts/audit_publication.py, scripts/audit_markdown.py; and git diff --check. When a check stops your text, change the text.

**Report**, short: a table with characters before and after; each question with its right answer in a few words; what you took out or changed in meaning; the sources you opened anew; the last lines of the checks; what a reviewer should look at first; for each lesson one idea for an opening picture (a plain scene from a verse of the lesson, God and Jesus not drawn, no answer given away); for at most two an idea for a drawing the reader works with.
