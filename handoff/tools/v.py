# v.py 'John 3:16-18' ... : verses, English and Chinese. Needs app/tools/.sources
import os, sys
sys.path.insert(0,os.path.join(os.environ.get('COV_REPO','.'),'app/tools'))
import bible
bible.enable_sources()
for r in sys.argv[1:]:
    print('##',r)
    for n,c,v in bible.expand(r):
        print(c,v,bible.web(n,c,v),'\n    ',bible.zh_quotes(bible.chi(n,c,v)))
