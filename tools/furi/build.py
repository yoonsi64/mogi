# phrases -> readings, so that the longest match from the left gives the readings of marks.pkl
import json,pickle,collections,re,sys
from align import isk
T=[x[0] for x in json.load(open('texts.json'))]; M=pickle.load(open('marks.pkl','rb')); MAX=12
KJ=re.compile('[㐀-䶿一-鿿々〆]')
# the truth: per text a list of (start, end, reading or None) of whole runs of kanji ('d': with its digits, done by a rule of its own)
KA='ぁ-んァ-ヶー'
R1=re.compile('((?:[一-鿿々]+[ぁ-ん]{0,3}){1,3})[（(]\\s*(['+KA+']{1,14})[）)]')
R2=re.compile('「([一-鿿])」|(?:^|[、。・／ 　（])([一-鿿])(?=：|＝|（[ァ-ヶー・]+）)'); R2c=re.compile('読|音|訓|漢字|字')
RUN=re.compile('[一-鿿々]+')
def hira(s): return ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
def said(t):          # where the runs begin whose reading stands right behind them, and single kanji that are spoken of (the same two rules are in the app: kfSaid)
    o=set()
    if '（' in t or '(' in t:
        for m in R1.finditer(t):
            rs=list(RUN.finditer(m.group(1))); rd=hira(m.group(2))
            for z in range(len(rs)):
                w=m.group(1)[rs[z].start():]
                if re.fullmatch(RUN.sub('.+',re.sub('[.*+?()]','',w)),rd): o|={m.start(1)+q.start() for q in rs[z:]}; break
    if R2c.search(t):
        for m in R2.finditer(t): o.add(m.start(1) if m.group(1) else m.start(2))
    return o
def truth(t,m):
    SD=said(t)
    P={}; D=[]
    for p,x,r in m:
        if isinstance(p,int): P[p]=(x,r)
        else: D.append((p[1],p[1]+len(x)))
    out=[]
    for g in re.finditer('[㐀-䶿一-鿿々〆]+',t):
        a,b=g.span()
        if a in SD: continue
        d=[z for z in D if z[0]<=a<z[1]]
        if d: a=d[0][1]
        if a>=b: continue
        k=a; r='' 
        while k<b:
            if k not in P or P[k][1] is None: r=None; break
            r+=P[k][1]; k+=len(P[k][0])
        out.append((a,b,r if k==b or r is None else None))
    return out
def cuts(t,m):          # where the words of the cutter begin inside runs
    return {p for p,x,r in m if isinstance(p,int)}
TR=[truth(t,m) for t,m in zip(T,M)]
# the readings the app already has over whole words are the truth, and a word card is a text of its own
IX={t:i for i,t in enumerate(T)}; ng=nn=0
def over(i,p,b,rd):
    global ng
    t=T[i]; rs=[g.span() for g in RUN.finditer(b)]
    if not rs: return
    m=re.fullmatch(''.join('(.+?)' if RUN.fullmatch(z) else re.escape(hira(z)) for z in re.findall('[一-鿿々]+|[^一-鿿々]+',b)),rd)
    if not m: return
    G={p+x:(p+y,q) for (x,y),q in zip(rs,m.groups())}
    # a run of the text can be several words with a reading each
    for k,(a,e,old) in enumerate(TR[i]):
        k2=a; q=''
        while k2<e and k2 in G: q+=G[k2][1]; k2=G[k2][0]
        if k2==e and q and q!=old: TR[i][k]=(a,e,q); ng+=1
GG=json.load(open('gold.json'))
for g in GG:
    t,ms=g[0],g[1]
    if len(g)>2 and g[2]=='card' and t not in IX: IX[t]=len(T); T.append(t); M.append([]); TR.append([(x.start(),x.end(),'?') for x in RUN.finditer(t)]); nn+=1
    if t not in IX: continue
    i=IX[t]; byrun={}
    for p,b,rd in ms: over(i,p,b,rd)
    # words side by side in one run
    if len(ms)>1:
        J={p:(p+len(b),rd) for p,b,rd in ms if RUN.fullmatch(b)}
        for k,(a,e,old) in enumerate(TR[i]):
            k2=a; q=''
            while k2<e and k2 in J: q+=J[k2][1]; k2=J[k2][0]
            if k2==e and q and q!=old: TR[i][k]=(a,e,q); ng+=1
for i in range(len(T)): TR[i]=[(a+1,e+1,q) for a,e,q in TR[i] if q!='?']; T[i]='¶'+T[i]+'¶'
print('corrected by the app',ng,'new',nn,flush=True)
C=collections.defaultdict(collections.Counter)
for t,tr in zip(T,TR):
    for a,b,r in tr:
        if r: C[t[a:b]][r]+=1
D={}
def firsts(D): return {k[0] for k in D}
HK=re.compile('[^㐀-䶿一-鿿々〆]')          # a key with kana in it does not end inside a run (い方 in よい方法)
def sim(t,D,F,LN):          # {start of run: reading}; positions covered
    i=0; out={}; n=len(t)
    while i<n:
        ch=t[i]
        if ch in F:
            hit=None
            for L in range(min(MAX,n-i),0,-1):
                w=t[i:i+L]
                if w in D and not(i+L<n and KJ.match(w[-1]) and KJ.match(t[i+L]) and HK.search(w)) and not(w[0] in '0123456789０１２３４５６７８９' and i>0 and t[i-1] in '0123456789０１２３４５６７８９.．'): hit=w; break
            if hit:
                k=i
                for g,r in zip(KJ_run.finditer(hit),D[hit]): out[i+g.start()]=(i+g.end(),r,i)
                i+=len(hit); continue
        i+=1
    return out
KJ_run=re.compile('[㐀-䶿一-鿿々〆]+')
def wrong(t,tr,S):
    # compare run by run: what the matches give, put together
    bad=[]
    for a,b,r in tr:
        k=a; g=''
        while k<b and k in S: g+=S[k][1] or ''; k=S[k][0]
        full=k==b
        if r is None:
            if full and g: bad.append((a,b,None))
        elif not full or g!=r: bad.append((a,b,r))
    return bad
def reading(tr,a,b,t):          # the readings of the runs inside [a,b) if they lie wholly in it
    o=[]
    for x,y,r in tr:
        if y<=a or x>=b: continue
        if x<a or y>b: return None
        o.append(r or '')
    return tuple(o)
# a run is kept only when its shorter parts do not already read it right
def one(w,r):
    S=sim(w,D,FF,0); k=0; g=''
    while k<len(w) and k in S: g+=S[k][1] or ''; k=S[k][0]
    return k==len(w) and g==r
FF=set()
for w in sorted(C,key=len):
    r=C[w].most_common(1)[0][0]
    if len(w)>1 and one(w,r): continue
    D[w]=(r,); FF.add(w[0])
print('runs',len(C),'kept',len(D),flush=True)
for rnd in range(5):
    F=firsts(D); B=[]; nb=0; tot=0
    for i,(t,tr) in enumerate(zip(T,TR)):
        w=wrong(t,tr,sim(t,D,F,0)); tot+=len(tr)
        if w: nb+=len(w); B.append((i,w))
    print('round',rnd,'wrong',nb,'of',tot,'phrases',len(D),'size',sum(len(k)+sum(map(len,v))+2 for k,v in D.items())*3//1000,'KB',flush=True)
    if rnd==4: pickle.dump((D,B),open('dict.pkl','wb')); break
    # candidates
    cand=collections.defaultdict(collections.Counter); per=[]
    for i,w in B:
        t,tr=T[i],TR[i]
        for a,b,r in w:
            L=[]
            for l,rr in ((0,1),(0,2),(1,0),(0,3),(2,0),(1,1),(2,1),(1,2),(3,0),(2,2),(3,1),(3,3),(0,5),(4,0),(5,2)):
                x,y=a-l,b+rr
                if x<0 or y>len(t) or y-x>MAX: continue
                q=reading(tr,x,y,t)
                if q is None or t[x:y]=='¶': continue
                p=t[x:y]; cand[p]; L.append((p,q))
            per.append((L,r))
    # how each candidate is read wherever it stands
    CF={k[0] for k in cand}; lens=sorted({len(k) for k in cand})
    for t,tr in zip(T,TR):
        n=len(t)
        for i,ch in enumerate(t):
            if ch in CF and not(i and KJ.match(ch) and KJ.match(t[i-1])):          # (the look-up does not begin inside a run)
                for L in lens:
                    if i+L>n: break
                    p=t[i:i+L]
                    if p in cand: cand[p][reading(tr,i,i+L,t)]+=1
    add=collections.Counter()
    for L,r in per:
        for p,q in L:
            c=cand[p]; s=sum(c.values())
            if s and c[q]/s>=.94: add[(p,q)]+=1; break
    n=0
    for (p,q),k in add.items():
        if rnd<3 or k>1: D[p]=q; n+=1
    print('  added',n)
