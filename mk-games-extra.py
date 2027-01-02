import json,re,gzip,base64,random
random.seed(20261231)
OUT='/workspace/v2/data/games-extra.json'
def gz(p,var):
    s=open(p,encoding='utf-8',errors='replace').read()
    m=re.search(var+r'\s*=\s*"([A-Za-z0-9+/=]+)"',s) or re.search(r'"([A-Za-z0-9+/=]{2000,})"',s)
    return gzip.decompress(base64.b64decode(m.group(1)))
def loadjson(p):
    s=open(p,encoding='utf-8',errors='replace').read()
    i=s.index('{',s.index('=')) if '=' in s[:400] else s.index('{')
    return json.JSONDecoder().raw_decode(s[i:])[0]

bible=json.loads(gz('data/bibz.js','window.__D_bibz'))
syn=loadjson('synaxarium-data.js')
hym=loadjson('hymns-data.js')

def shuf4(correct,pool):
    others=[x for x in pool if x!=correct]
    random.shuffle(others)
    o=others[:3]+[correct]
    random.shuffle(o)
    return o,o.index(correct)

games=[]

# 1) الآية دي من أنهي سفر؟
books=[(b[0],b[1]) for b in bible]
pool_names=[b[1] for b in books]
qs=[]
cands=[]
for b in bible:
    for ch in b[2]:
        for v in ch:
            t=re.sub(r'\s+',' ',str(v)).strip()
            if 40<=len(t)<=150:
                cands.append((b[1],t))
random.shuffle(cands)
used=set()
for name,verse in cands:
    if len(qs)>=60: break
    if verse in used: continue
    used.add(verse)
    o,a=shuf4(name,pool_names)
    vt=verse if len(verse)<=140 else verse[:140].rsplit(' ',1)[0]+'…'
    qs.append({'q':'الآية دي من أنهي سفر؟ «'+vt+'»','options':o,'a':a,'src':''})
if qs: games.append({'id':'x-book','name':'الآية دي من أنهي سفر؟ 📚','desc':'من نص الكتاب المقدس · '+str(len(qs))+' سؤال','emoji':'📚','players':1,'questions':qs})

# 2) خمّن القديس
titles=[];snips=[]
for dk,day in syn['days'].items():
    for e in day.get('e',[]):
        t=re.sub(r'\s+',' ',str(e.get('t',''))).strip()
        ps=e.get('p') or []
        txt=' '.join(re.sub(r'\s+',' ',str(x)).strip() for x in ps)
        if not t or len(txt)<180: continue
        titles.append(t)
        snips.append((t,txt))
titles=list(dict.fromkeys(titles))
qs=[]
random.shuffle(snips)
seen=set()
for t,txt in snips:
    if len(qs)>=60: break
    if t in seen: continue
    seen.add(t)
    frag=txt[:170].rsplit(' ',1)[0]+'…'
    o,a=shuf4(t,titles)
    qs.append({'q':'مين القديس أو المناسبة دي؟ «'+frag+'»','options':o,'a':a,'src':''})
if qs: games.append({'id':'x-saint','name':'خمّن القديس ☦️','desc':'من السنكسار · '+str(len(qs))+' سؤال','emoji':'☦️','players':1,'questions':qs})

# 3) خمّن الترنيمة
texts=hym['texts']; items=hym['items']
hpool=[];hqs=[]
for k,v in texts.items():
    i=int(k)
    if i>=len(items): continue
    title=re.sub(r'\s+',' ',str(items[i][1])).strip()
    if not title: continue
    first=''
    lines=[]
    if isinstance(v,list):
        for st in v:
            if isinstance(st,list): lines.extend(st)
            else: lines.append(st)
    elif isinstance(v,str):
        lines=[v]
    for ln in lines:
        ln=re.sub(r'\s+',' ',str(ln)).strip()
        if len(ln)>=15: first=ln; break
    if len(first)<15: continue
    hpool.append(title)
    hqs.append((title,first))
hpool=list(dict.fromkeys(hpool))
qs=[];seen=set()
random.shuffle(hqs)
for title,first in hqs:
    if len(qs)>=50: break
    if title in seen: continue
    nf=re.sub(r'[^\u0621-\u064a]','',first); nt=re.sub(r'[^\u0621-\u064a]','',title)
    if nt and (nt[:18] in nf or nf[:18] in nt): continue
    seen.add(title)
    o,a=shuf4(title,hpool)
    qs.append({'q':'الترنيمة دي اسمها إيه؟ «'+first[:140]+'»','options':o,'a':a,'src':''})
if qs: games.append({'id':'x-hymn','name':'خمّن الترنيمة 🎵','desc':'من كلمات الترانيم · '+str(len(qs))+' سؤال','emoji':'🎵','players':1,'questions':qs})

# 4) رتّب كلمات الآية
short=[]
for b in bible:
    for ch in b[2]:
        for v in ch:
            t=re.sub(r'\s+',' ',str(v)).strip()
            w=t.split(' ')
            if 4<=len(w)<=6 and 12<=len(t)<=45:
                short.append(t)
random.shuffle(short)
qs=[]
for t in short:
    if len(qs)>=50: break
    w=t.split(' ')
    opts=[t]
    tries=0
    while len(opts)<4 and tries<40:
        tries+=1
        x=w[:]; random.shuffle(x)
        s=' '.join(x)
        if s not in opts: opts.append(s)
    if len(opts)<4: continue
    random.shuffle(opts)
    qs.append({'q':'رتّب الكلمات صح: '+' · '.join(w),'options':opts,'a':opts.index(t),'src':''})
if qs: games.append({'id':'x-words','name':'رتّب كلمات الآية 🔤','desc':'من نص الكتاب المقدس · '+str(len(qs))+' سؤال','emoji':'🔤','players':1,'questions':qs})

json.dump(games,open(OUT,'w',encoding='utf-8'),ensure_ascii=False)
print('games',len(games),'total qs',sum(len(g['questions']) for g in games))
for g in games: print(' ',g['id'],g['name'],len(g['questions']),'| sample:',g['questions'][0]['q'][:70],'||',g['questions'][0]['options'][g['questions'][0]['a']][:40])
