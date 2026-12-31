import pickle,json,collections
T=json.load(open('texts.json')); M=pickle.load(open('marks.pkl','rb')); C=collections.defaultdict(collections.Counter); ex={}
for i,m in enumerate(M):
    for p,x,r in m:
        C[x][r]+=1
        if (x,r) not in ex and isinstance(p,int): ex[(x,r)]=T[i][0][max(0,p-6):p+len(x)+6]
pickle.dump((dict(C),ex),open('rev.pkl','wb'))
A=sorted(((sum(c.values()),x,c) for x,c in C.items() if len(c)>1),key=lambda z:-z[0])
print(len(A)); print('  '.join(x+' '+' '.join('%s%d'%(r,n) for r,n in c.most_common(6)) for s,x,c in A[:330]))
