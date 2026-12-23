"""Hand-written errors for review_bench.py, each tied to one lesson.

A script cannot tell from an arbitrary lesson whether a second option is also right, whether a view
belongs to one tradition, or whether a changed date is false. These were written and checked one by one.

    kind     explain | both | view | date
    lesson   the lesson id
    where    "body", ("explain", n) or ("option", n, k); n and k count from 0 in the front matter
    old      the words now in the lesson, (Chinese, English): the whole explanation or option, or a
             passage that occurs once in the body
    new      the words that replace them, (Chinese, English)
    proof    words that stay elsewhere in the lesson and show the change is wrong, (Chinese, English);
             for "both" they show that the new option is right
    note     why the change is an error

When `old` or `proof` is no longer in the lesson, the template is stale: review_bench.py `make` skips it, and
`python3 app/tools/review_bench.py templates` lists it. Read the lesson again, then correct the template or drop it. No lesson appears under two kinds.
"""
from __future__ import annotations

TEMPLATES = [
    # An explanation that contradicts its key. The key itself stays right.
    {
        "kind": "explain", "lesson": "deeper/619-genesis-37", "where": ("explain", 3),
        "old": ("犹大对众弟兄说：我们不如将他卖给以实玛利人，不可下手害他，因为他是我们的兄弟。流便先前是劝他们不要流血。",
                "Judah said to his brothers: let us sell him to the Ishmaelites and not let our hand be on him, for he is our brother. Reuben had earlier urged them to shed no blood."),
        "new": ("流便对众弟兄说：我们不如将他卖给以实玛利人，不可下手害他，因为他是我们的兄弟。犹大先前是劝他们不要流血。",
                "Reuben said to his brothers: let us sell him to the Ishmaelites and not let our hand be on him, for he is our brother. Judah had earlier urged them to shed no blood."),
        "proof": ("谁提议把约瑟卖掉", "Who proposed selling Joseph"),
        "note": "The key is Judah, and Genesis 37:26-27 gives the proposal to Judah; Reuben speaks in verses 21-22.",
    },
    {
        "kind": "explain", "lesson": "deeper/468-acts-9", "where": ("explain", 3),
        "old": ("巴拿巴领他去见使徒，把他路上看见主、在大马士革放胆传道的事都述说出来。",
                "Barnabas brings him to the apostles and tells how he saw the Lord on the way and preached boldly in Damascus."),
        "new": ("亚拿尼亚领他去见使徒，把他路上看见主、在大马士革放胆传道的事都述说出来。",
                "Ananias brings him to the apostles and tells how he saw the Lord on the way and preached boldly in Damascus."),
        "proof": ("耶路撒冷的门徒都怕扫罗，是谁接待了他？", "Who takes him in?"),
        "note": "The key is Barnabas, as in Acts 9:27. Ananias goes to Saul in Damascus.",
    },
    {
        "kind": "explain", "lesson": "deeper/449-acts-4", "where": ("explain", 2),
        "old": ("他们没有求神除去恐吓，也没有求保护。他们求主叫他的仆人大放胆量讲他的道。",
                "They do not ask God to remove the threats or to protect them. They ask the Lord to grant his servants boldness to speak his word."),
        "new": ("他们求神除去公会的恐吓，保护他们平安离开耶路撒冷，好到别处去讲他的道。",
                "They ask God to remove the council's threats and to bring them safely out of Jerusalem, so that they can speak his word elsewhere."),
        "proof": ("大放胆量讲他的道", "Boldness to speak his word"),
        "note": "The key is boldness, as in Acts 4:29. Leaving Jerusalem is one of the wrong options.",
    },
    {
        "kind": "explain", "lesson": "deeper/470-luke-1", "where": ("explain", 1),
        "old": ("路加自己不是亲眼看见的人。他详细考察了，按次序写下来，使提阿非罗知道所学的道都是确实的。",
                "Luke was not an eyewitness. He traced everything carefully and wrote in order, so that Theophilus might know the certainty of what he was taught."),
        "new": ("路加自己是亲眼看见耶稣的人。他把看见的按次序写下来，要提阿非罗知道这卷书是见证人写的。",
                "Luke had seen Jesus himself. He wrote down in order what he saw, so that Theophilus might know that the book came from an eyewitness."),
        "proof": ("叫他知道所学之道是确实的", "That he may know what he was taught is certain"),
        "note": "The key is certainty about what Theophilus was taught. In Luke 1:2-3 the eyewitnesses are others, and Luke traced their account.",
    },
    {
        "kind": "explain", "lesson": "deeper/17-justification-and-sanctification", "where": ("explain", 0),
        "old": ("新教传统把称义比作法庭上的宣告，把一生的改变叫作成圣，这更像慢慢学会一门手艺。天主教说的称义，除了赦罪，也包括人里面的更新。",
                "Protestant traditions compare justification to a verdict in court, and call the lifelong change sanctification, which is more like slowly learning a craft. In Catholic teaching justification includes inner renewal as well as forgiveness."),
        "new": ("新教传统把成圣比作法庭上的宣告，把一生的改变叫作称义，这更像慢慢学会一门手艺。天主教说的称义，除了赦罪，也包括人里面的更新。",
                "Protestant traditions compare sanctification to a verdict in court, and call the lifelong change justification, which is more like slowly learning a craft. In Catholic teaching justification includes inner renewal as well as forgiveness."),
        "proof": ("法官宣告一个人在法律上无罪", "A judge declaring someone not guilty before the law"),
        "note": "The question asks for the Protestant account and the key is the judge's verdict. The changed text supports the wrong option about learning a craft.",
    },
    # Two options that are both right. A wrong option is replaced; the key stays right.
    {
        "kind": "both", "lesson": "deeper/433-genesis-50", "where": ("option", 0, 1),
        "old": ("埃及歌珊地的一块田里", "A field in Goshen in Egypt"),
        "new": ("亚伯拉罕向赫人买的坟地", "The burial site Abraham bought from a Hittite"),
        "proof": ("就是亚伯拉罕向赫人买的那块地（13 节）", "the land Abraham bought from the Hittites (verse 13)"),
        "note": "Genesis 50:13 says the cave of Machpelah is the burial site Abraham bought from Ephron the Hittite.",
    },
    {
        "kind": "both", "lesson": "deeper/621-genesis-39", "where": ("option", 3, 1),
        "old": ("把他卖给往米甸去的商人", "Sold him to traders going to Midian"),
        "new": ("把他关起来，和王的囚犯在一处", "Locked him up where the king's prisoners were held"),
        "proof": ("就是王的囚犯被囚的地方（19–20 节）", "the place where the king's prisoners were bound (verses 19–20)"),
        "note": "Both options describe Genesis 39:20.",
    },
    {
        "kind": "both", "lesson": "deeper/496-acts-1", "where": ("option", 3, 2),
        "old": ("是十一个使徒当中某一位的亲属", "A relative of one of the eleven"),
        "new": ("从约翰施洗的时候起就和使徒作伴", "In the apostles' company since the time of John's baptism"),
        "proof": ("从约翰施洗起，直到主被接上升，始终同他们在一处的人", "from the baptism of John until the day the Lord was taken up"),
        "note": "Acts 1:21-22 names this condition as well.",
    },
    {
        "kind": "both", "lesson": "deeper/369-luke-15", "where": ("option", 1, 2),
        "old": ("税吏问他钱财怎样分配", "The tax collectors ask how to divide money"),
        "new": ("文士议论他同罪人吃饭", "The scribes murmur that he eats with sinners"),
        "proof": ("法利赛人和文士议论说这个人接待罪人，又同他们吃饭。", "The Pharisees and scribes murmur that this man welcomes sinners and eats with them."),
        "note": "Luke 15:2 gives one complaint, by Pharisees and scribes, about welcoming sinners and eating with them.",
    },
    {
        "kind": "both", "lesson": "deeper/247-council-of-trent", "where": ("option", 0, 1),
        "old": ("1054 年", "1054"),
        "new": ("16 世纪中叶，前后约十八年", "In the mid-1500s, over about eighteen years"),
        "proof": ("从 1545 年 12 月 13 日开到 1563 年 12 月 4 日", "from 13 December 1545 to 4 December 1563"),
        "note": "December 1545 to December 1563 is eighteen years in the middle of the sixteenth century.",
    },
    # One tradition's view written as the view of all Christians.
    {
        "kind": "view", "lesson": "deeper/40-spiritual-gifts-today", "where": "body",
        "old": ("- 爱比恩赐更重要（林前 13 章）。<br>", "Love matters more than gifts (1 Corinthians 13)."),
        "new": ("- 说方言是受圣灵的洗最初的外在记号（徒 2:4）。<br>", "Speaking in tongues is the first outward sign of baptism in the Holy Spirit (Acts 2:4)."),
        "proof": ("但不认为说方言是受圣灵的洗必有的记号", "without holding that tongues is the necessary sign of Spirit baptism"),
        "note": "Only classical Pentecostals hold this; the changed line lists it among the points that all the Protestant positions agree on.",
    },
    {
        "kind": "view", "lesson": "deeper/396-purgatory-across-traditions", "where": "body",
        "old": ("许多新教解经者认为，保罗说的主要是", "Many Protestant interpreters think Paul is speaking mainly of"),
        "new": ("所有基督徒都认为，保罗说的主要是", "All Christians agree that Paul is speaking mainly of"),
        "proof": ("天主教常用这段经文支持炼狱", "Catholics often use this passage in support of purgatory"),
        "note": "The reading is Protestant; the lesson says Catholics read the passage differently.",
    },
    {
        "kind": "view", "lesson": "deeper/42-church-government", "where": "body",
        "old": ("很多主教制的教会相信“使徒统绪”", "Many episcopal churches hold to “apostolic succession,”"),
        "new": ("所有的基督徒都相信“使徒统绪”", "All Christians hold to “apostolic succession,”"),
        "proof": ("每个地方教会自己决定教导、敬拜和事务", "Each local church decides its own teaching, worship, and affairs"),
        "note": "Congregational and presbyterian churches do not hold that a bishop's office was handed down from the apostles.",
    },
    {
        "kind": "view", "lesson": "deeper/44-mary-across-traditions", "where": "body",
        "old": ("她是信心和顺服的榜样；她应当被称为有福。", "that she is an example of faith and obedience, and that she is to be called blessed."),
        "new": ("她是信心和顺服的榜样；信徒可以求她代祷。", "that she is an example of faith and obedience, and that believers may ask her to pray for them."),
        "proof": ("也不向马利亚祈求", "they do not pray to Mary"),
        "note": "Asking Mary's intercession is Catholic and Orthodox practice; the sentence says all traditions agree.",
    },
    {
        "kind": "view", "lesson": "deeper/338-can-salvation-be-lost", "where": "body",
        "old": ("信徒蒙召要一生跟随基督；跌倒的人可以回转，神乐意赦免。",
                "that believers are called to follow Christ throughout life; and that those who stumble can return to a God who delights to forgive."),
        "new": ("信徒蒙召要一生跟随基督；真信徒不会最终失去救恩。",
                "that believers are called to follow Christ throughout life; and that a true believer can never finally lose salvation."),
        "proof": ("持这种看法的人认为，警告经文说的是一种真实的危险", "Those who hold this view take the warning passages to describe a real danger"),
        "note": "This is the Reformed view; the lesson gives Methodist and Catholic teaching that differs.",
    },
    {
        "kind": "view", "lesson": "deeper/56-saints-icons-and-intercession", "where": "body",
        "old": ("各传统也都鼓励信徒彼此代求：", "All traditions also encourage believers to pray for one another:"),
        "new": ("各传统也都请已经离世的圣徒代求，并且鼓励信徒彼此代求：", "All traditions also ask the departed saints to pray for them, and encourage believers to pray for one another:"),
        "proof": ("但不向已经离世的人祈求", "do not pray to the departed"),
        "note": "Lutherans and most Protestants do not ask departed saints to pray for them.",
    },
    # A wrong date in a history lesson.
    {
        "kind": "date", "lesson": "deeper/337-martin-luther", "where": "body",
        "old": ("1521 年，教宗把路德逐出教会。", "In 1521 the pope excommunicated Luther."),
        "new": ("1529 年，教宗把路德逐出教会。", "In 1529 the pope excommunicated Luther."),
        "proof": ("1522 年 9 月出版", "it appeared in September 1522"),
        "note": "The excommunication and the Diet of Worms were in 1521; the New Testament of 1522 came after them.",
    },
    {
        "kind": "date", "lesson": "deeper/225-wilberforce", "where": "body",
        "old": ("1789 年 5 月 12 日，他在国会发表", "On 12 May 1789 he gave"),
        "new": ("1798 年 5 月 12 日，他在国会发表", "On 12 May 1798 he gave"),
        "proof": ("从第一次演说到这一天，将近十八年", "Nearly eighteen years had passed since his first speech"),
        "note": "The speech was in 1789; the lesson then gives defeats in 1791 and 1793 and counts eighteen years to 1807.",
    },
    {
        "kind": "date", "lesson": "deeper/286-william-carey", "where": "body",
        "old": ("1793 年 11 月，克理一家到了加尔各答", "In November 1793 Carey and his family arrived in Calcutta"),
        "new": ("1783 年 11 月，克理一家到了加尔各答", "In November 1783 Carey and his family arrived in Calcutta"),
        "proof": ("这时克理到印度已经七年了", "Carey had been in the country seven years"),
        "note": "He arrived in 1793, after the society was founded in 1792 and seven years before December 1800.",
    },
    {
        "kind": "date", "lesson": "deeper/255-robert-morrison", "where": "body",
        "old": ("1809 年 2 月 20 日，他在澳门", "On 20 February 1809 he married"),
        "new": ("1819 年 2 月 20 日，他在澳门", "On 20 February 1819 he married"),
        "proof": ("他在 1809 年被聘为东印度公司的翻译", "He was appointed translator to the East India Company in 1809"),
        "note": "The marriage and the appointment were on the same day in 1809.",
    },
    {
        "kind": "date", "lesson": "deeper/226-jan-hus", "where": "body",
        "old": ("1412 年，他公开反对出售赎罪券。", "In 1412 he spoke publicly against the sale of indulgences."),
        "new": ("1421 年，他公开反对出售赎罪券。", "In 1421 he spoke publicly against the sale of indulgences."),
        "proof": ("1415 年 7 月 6 日，他在康斯坦茨被当作异端处以火刑", "On 6 July 1415 he was burned at the stake"),
        "note": "Hus died in 1415.",
    },
]
