# build(name, {block: YAML text or None}, body): write a lesson again from the one on main
import re, subprocess
from pathlib import Path
import os
R=Path(os.environ.get('COV_REPO','.')).resolve()
TRACK=os.environ.get('COV_TRACK','new')
D=R/'app/src/content/lessons'/TRACK
def before(name):
    # the lesson as it stands on main
    return subprocess.run(['git','show',f'origin/main:app/src/content/lessons/{TRACK}/{name}'],cwd=R,check=True,capture_output=True,text=True,encoding='utf-8').stdout
def build(name, blocks, body):
    s=before(name); end=s.index('\n---\n',4); fm=s[4:end]+'\n'
    parts=[p for p in re.split(r'(?m)^(?=[a-z_]+:)',fm) if p]
    keys=[p.split(':',1)[0] for p in parts]; d=dict(zip(keys,parts))
    for k,v in blocks.items():
        if v is None: d.pop(k,None); keys=[x for x in keys if x!=k]; continue
        if k not in d: keys.append(k)
        d[k]=v.strip('\n')+'\n'
    d['steps']='steps: true\n'
    keys=[k for k in keys if k!='steps']; keys.insert(keys.index('art')+1,'steps')
    (D/name).write_text('---\n'+''.join(d[k] for k in keys)+'---\n\n'+body.strip('\n')+'\n',encoding='utf-8')
def src(zh,en,url,szh,sen,kind='primary'):
    return f'''  - label: {{ zh: "{zh}", en: "{en}" }}
    url: "{url}"
    kind: {kind}
    supports: {{ zh: "{szh}", en: "{sen}" }}
'''
