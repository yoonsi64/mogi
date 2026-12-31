import re
KJ=re.compile(r'[㐀-䶿一-鿿々〆ヶ]')
def hira(s): return ''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s)
def isk(c): return bool(re.match(r'[㐀-䶿一-鿿々〆]',c))
from functools import lru_cache
@lru_cache(maxsize=None)
def split(w,r):
    """a word and its reading -> [(piece, reading or None)] : kana stand for themselves, each run of kanji takes what is between"""
    runs=re.findall(r'[㐀-䶿一-鿿々〆]+|[^㐀-䶿一-鿿々〆]+',w); pat=''
    for x in runs: pat+='(.+?)' if isk(x[0]) else '('+re.escape(hira(x)).replace('は','[はわ]').replace('へ','[へえ]').replace('を','[をお]')+')'
    m=re.fullmatch(pat,r)
    if not m: return None
    return tuple((x,m.group(i+1) if isk(x[0]) else None) for i,x in enumerate(runs))
def toks(line):          # [(surface, hiragana reading, pos, base)]
    o=[]
    for t in line.split('\x01'):
        p=t.split('\t')
        if len(p)<4: p=(p+['','','',''])[:4]
        o.append((p[0],hira(p[1]),p[2],p[3]))
    return o
def marks(line):          # [(start, kanji run piece, reading, token index)]
    pos=0; out=[]
    for i,(s,r,p,b) in enumerate(toks(line)):
        if KJ.search(s):
            sp=split(s,r) if r and re.fullmatch('[ぁ-ゖー]+',r) else None; q=pos
            if sp:
                for x,y in sp:
                    if y is not None: out.append((q,x,y,i))
                    q+=len(x)
            else:
                for m in re.finditer(r'[㐀-䶿一-鿿々〆]+',s): out.append((pos+m.start(),m.group(),None,i))
        pos+=len(s)
    return out
