import json,sys,collections,pickle,multiprocessing as mp
from fix import *
T=json.load(open('texts.json')); L=open('tok.txt',encoding='utf8').read().split('\n')
def f(i): return fixmarks(T[i][0],L[i])
if __name__=='__main__':
    with mp.Pool(2) as p: M=p.map(f,range(len(T)),chunksize=2000)
    pickle.dump(M,open('marks.pkl','wb')); print(len(M))
