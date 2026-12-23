"""The two Bible texts through raw.githubusercontent.com, for a machine that may not clone other repositories.

    python3 fetch_raw.py <folder .sources>

Same files and same pinned commits as app/tools/fetch_sources.py. World English Bible and Chinese Union Version
(1919): both are in the public domain. Do not commit the folder.
"""
import json, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RAW = 'https://raw.githubusercontent.com/'
WEB = RAW + 'TehShrike/world-english-bible/68669ba/json/'
CHI = RAW + 'scrollmapper/bible_databases/59b18c5/formats/json/ChiUn.json'
BOOKS = '''1chronicles.json 1corinthians.json 1john.json 1kings.json 1peter.json 1samuel.json 1thessalonians.json
1timothy.json 2chronicles.json 2corinthians.json 2john.json 2kings.json 2peter.json 2samuel.json
2thessalonians.json 2timothy.json 3john.json acts.json amos.json colossians.json daniel.json deuteronomy.json
ecclesiastes.json ephesians.json esther.json exodus.json ezekiel.json ezra.json galatians.json genesis.json
habakkuk.json haggai.json hebrews.json hosea.json isaiah.json james.json jeremiah.json job.json joel.json
john.json jonah.json joshua.json jude.json judges.json lamentations.json leviticus.json luke.json
malachi.json mark.json matthew.json micah.json nahum.json nehemiah.json numbers.json obadiah.json
philemon.json philippians.json proverbs.json psalms.json revelation.json romans.json ruth.json
songofsolomon.json titus.json zechariah.json zephaniah.json'''.split()


def get(job):
    url, path = job
    data = urllib.request.urlopen(url, timeout=60).read()
    json.loads(data)
    path.write_bytes(data)


out = Path(sys.argv[1]); (out / 'web/json').mkdir(parents=True, exist_ok=True)
with ThreadPoolExecutor(6) as pool:
    list(pool.map(get, [(CHI, out / 'ChiUn.json')] + [(WEB + b, out / 'web/json' / b) for b in BOOKS]))
print('files', len(BOOKS) + 1)
