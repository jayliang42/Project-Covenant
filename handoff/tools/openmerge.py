# in a worktree with a conflict in openings.ts / openings.test.ts: keep both sides, add the counts. usage: openmerge.py <how many new pictures>
import re,sys
n=int(sys.argv[1])
for f in ('app/src/data/figures/openings.ts','app/tests/openings.test.ts'):
    s=open(f,encoding='utf-8').read()
    def fix(m):
        a,b=m.group(1),m.group(2)
        k=re.search(r'length, (\d+)\)',a)
        if k and re.search(r'length, \d+\)',b): return a.replace(k.group(1),str(int(k.group(1))+n))
        return a+b
    s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',fix,s,flags=re.S)
    assert '<<<<' not in s; open(f,'w',encoding='utf-8').write(s)
