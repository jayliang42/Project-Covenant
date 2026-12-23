# Handoff: unit `letter`, lessons 122, 123, 128, 129, 132, 133, 134

## State
- Worktree Project-Covenant-end, branch content/new-z. No file changed, nothing to commit.
- Done: none. Half done: none. Not begun: all seven.
- What was done: rules and old texts read, all verses printed and read (Ephesians, Colossians, Romans 1-13, 14:1-6, 14:13-23, 15:1-9, 16:1-7, 16:20-23), points planned (below).
- Checks: none run on this branch.
- Sources opened for this batch: none. Every URL below still has to be opened by the next writer before it is cited.

## Task in short
Turn the seven lessons into the form "one section at a time", by ../RULES-new.md. Folder app/src/content/lessons/new/. Four or five sections of 60-150 Chinese characters, 400-600 in the body, two to four questions with `section: n`, `steps: true`, minutes 6 or 7. Keep titles, unit, order, status, art, `review: checked`. No commit by the writer.

## Tools in this folder
- before/: untouched copies of the seven lessons.
- lib.py `build(name, {block: YAML or None}, body)` writes a lesson from before/; count.py counts characters; v.py prints verses zh || en (needs app/tools/.sources). Paths in them are for the old machine: change them. Not tested on this batch except v.py.
- Models of the writing scripts: ../y/w1.py, ../y/w2.py. Models of finished lessons: 102-108, 115, 116 on content/new-y.

## Limits of the checker
- Summary at most 65 Chinese characters, no quotation of 6 or more characters in it.
- Explanation at least 15 Chinese characters. The right option at most 1.25 times the mean length of the wrong ones. Match 3-4 pairs, order 3-5 items.
- Quotations with a reference must be word for word 1919 Union / WEB. Lesson titles in quotation marks become links when exact.

## Form of a lesson on a Bible book
First section: how long the chapters take to read, who wrote and when (both views, with who holds them). Then sections named by verse range. Prompts such as "Notice" and "See" in place of retelling. Situation questions; one match or order.

## Points of care, per lesson
- 122 (Eph 1-3): author, both views with holders; "in Ephesus" is missing in the oldest manuscripts. 1:4-5 neutral, link to the lesson "神的主权和人的选择". 2:8-10: works in v. 10 follow grace. 2:12-14 without contempt for Israel.
- 123 (Eph 4-6): 5:21 stands before 5:22. Say who is addressed: husbands are told to love and give themselves up; fathers not to provoke; masters to give up threatening (6:9). No sentence that a beaten wife, child or worker could read as a duty to stay or be silent; point by title to "彼得前书（二）：在苦难中行善（2:11–5:14）" (section on being beaten), do not repeat it. 4:32 forgiving is no return to danger. 6:12: the struggle is not against flesh and blood, so no call to fight people; 6:15 is the good news of peace.
- 128 (Col 1-2): author, both views with holders. 1:15 "firstborn" together with 1:16-17. 1:24 needs care. 2:16-23: no judging over food and days; harsh treatment of the body has no value against the flesh.
- 129 (Col 3-4): 3:19 husbands not to be bitter; 3:21 children not discouraged; 4:1 just and equal; 3:25 wrong is repaid, no partiality. 3:11 slave or free. 3:23 is not a reason to accept exploitation. 4:5-6 gracious speech to outsiders.
- 132 (Rom 1-5): 1:18-32 runs to 2:1 "you who judge"; no weapon against a group of people. 3:22-24 no distinction. Justification: Catholic, Orthodox, Lutheran and Reformed each in its own words, consistent with lesson 104 on content/new-y. 5:3-4 is not said to a person in fresh grief as an explanation.
- 133 (Rom 6-8): the "I" of ch. 7: Augustine later: Paul and others under grace; Luther and Calvin: believers; another view: a person under the law, before faith. 8:28 beside 8:22-26 (groaning) and 12:15; not an explanation for fresh grief. WEB 8:1 is longer than the Union text: do not rest anything on the added words.
- 134 (Rom 9-16): 9:1-5, 11:1, 11:18, 11:28-29: no contempt for Jews. Election told by Reformed, Arminian/Methodist, Catholic and Orthodox documents, no verdict. 13:1-7 beside Acts 5:29, no politics of today. 12:19 and 13:4: not taking revenge leaves room for reporting a crime. 14:1-6 and 15:7. Read 14:7-12 and 15:10-33, 16:8-19 too; they were not printed.

## Source candidates (from other lessons; open before citing)
- Ephesians: vatican.va/archive/ENG0839/__P107.HTM ; biblia.com/bible/gs-netbible/Eph1.1
- Colossians: the guide lesson uses Wikipedia, which is not usable here. Try the NAB introduction in vatican.va/archive/ENG0839 and biblegateway.com/resources/encyclopedia-of-the-bible (Colossians). Hymn 1:15-20: verbumetecclesia.org.za/index.php/ve/article/view/3871/9619
- Romans setting: vatican.va/archive/ENG0839/__PYO.HTM
- Justification (opened for 104, not for this batch): papalencyclicals.net/councils/trent/sixth-session.htm ; crivoice.org/creeddositheus.html ; bookofconcord.org/solid-declaration/righteousness-of-faith/ ; ccel.org/ccel/anonymous/westminster3.i.xiii.html
- Romans 7: newadvent.org/fathers/15091.htm ; ccel.org/l/luther/romans/pref_romans.html ; ccel.org/ccel/calvin/calcom38/calcom38.xi.vi.html
- Election: ccel.org/ccel/anonymous/westminster3.i.iii.html ; ccel.org/ccel/schaff/creeds3.iv.xv.html ; ccel.org/ccel/wesley/sermons.vi.v.html ; vatican.va/archive/ENG0015/__P1O.HTM (CCC 600) ; crivoice.org/creeddositheus.html (decree 3)
- Israel: ccel.org/ccel/calvin/calcom38/calcom38.xv.vi.html ; Nostra Aetate 4 on vatican.va
- Refused automated reading, do not retry: usccb.org, bible.usccb.org, goarch.org, hopkinsmedicine.org, ag.org, logos.com, foursquare. Not usable by rule: Wikipedia, Britannica, penelope.uchicago.edu, romanletters.org.

## Also open
The review findings for the eight lessons of content/new-y (102, 103, 104, 105, 107, 108, 115, 116) had not reached the writer.
