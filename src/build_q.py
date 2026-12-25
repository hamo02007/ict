import json,re
qs=[];lesson=None;src=None;n=0
for f in ['q1.txt','q2.txt','q3.txt','q4.txt']:
  for ln,line in enumerate(open(f,encoding='utf8'),1):
    line=line.strip()
    if not line: continue
    if line[0]=='@': lesson=line[1:];continue
    if line[0]=='#': src=line[1:];continue
    p=line.split('|')
    t=p[0]
    if t=='T':
      assert p[2] in ('ص','غ'),(f,ln)
      qs.append(dict(l=lesson,s=src,k='tf',q=p[1],a=1 if p[2]=='ص' else 0,x=p[3] if len(p)>3 else ''))
    elif t in 'MFE':
      o=p[2].split('~'); assert len(o)==4 and all(o),(f,ln,o)
      qs.append(dict(l=lesson,s=src,k={'M':'mcq','F':'fill','E':'essay'}[t],q=p[1],o=o,x=p[3] if len(p)>3 else ''))
    else: raise Exception((f,ln))
for i,q in enumerate(qs): q['id']=i+1
open('../js/questions.js','w',encoding='utf8').write('window.QUESTIONS='+json.dumps(qs,ensure_ascii=False,separators=(',',':'))+';')
from collections import Counter
print(len(qs)); print(Counter((q['l'],q['s'][:12]) for q in qs)); print(Counter(q['k'] for q in qs))
