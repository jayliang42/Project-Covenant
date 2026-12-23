# count.py 44 46 ... : characters before and after, sections, options
import re,sys; from lib import D,before
han=lambda t: len(re.findall(r'[一-鿿]',t))
sys.path.insert(0,str(D.parents[3]/'tools')); import lesson_rules as L, yaml
for n in sys.argv[1:]:
    p=next(D.glob(n+'-*.md')); out=[]
    for s in (before(p.name),p.read_text(encoding='utf-8')):
        e=s.index('\n---\n',4); body=s[e+5:]; fm=yaml.safe_load(s[4:e])
        out.append(L.measure(body)['total'])
    secs=[han(L.zh_body(x)) for x in re.split(r'(?m)^## .*$',body)[1:]]
    print(n,out,secs,'summary',han(fm['summary']['zh']),[q.get('section') for q in fm['check']])
    for q in fm['check']:
        if q.get('options'): print('   ',q['answer'],[han(o['zh']) for o in q['options']],[len(o['en'].split()) for o in q['options']])
