import json,collections,pickle
from align import *
T=json.load(open('texts.json')); A=collections.defaultdict(collections.Counter); B=collections.defaultdict(collections.Counter)
for (t,s),l in zip(T,open('tok.txt',encoding='utf8')):
    TK=toks(l.rstrip('\n'))
    for p,x,r,i in marks(l.rstrip('\n')):
        if len(x)==1 and r and '固有名詞' not in TK[i][2]: A[(x,t[p+1:p+2])][r]+=1; B[x][r]+=1
pickle.dump(({k:c.most_common(1)[0][0] for k,c in A.items()},{k:c.most_common(1)[0][0] for k,c in B.items()}),open('stem.pkl','wb')); print(len(A))
