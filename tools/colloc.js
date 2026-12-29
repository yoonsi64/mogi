#!/usr/bin/env node
// 組み合わせ: what each word of the word books goes with (影響を与える, 著しい進歩), cut out of the sentences the app has it in, for the チューター's ことば card.
//   git clone --depth 1 https://github.com/takuyaa/kuromoji.js <dir>          (the word cutter and its IPADIC dictionary; not kept here. wordseg.*.js was cut with it too)
//   node tools/colloc.js <dir>            200 words at random, to read
//   node tools/colloc.js <dir> --write    writes colloc.*.js anew (then re-fingerprint it, and sw.js / app.js that name it)
// Sentences: the cards' own, those of the 文字・語彙クイズ, and of its 用法 also the wrong ones, with the word that belongs there. Only a noun and a verb that hang directly
// together are taken; a negative stays (類を見ない). Three a word: those met most often, short, with different particles. Run it after a word book or many sentences changed.
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..'),KJ=process.argv[2];
if(!KJ){console.log('node tools/colloc.js <folder of kuromoji.js> [--write]');process.exit(1)}
const f=p=>{const x=fs.readdirSync(R).find(x=>new RegExp('^'+p+'\\.[0-9a-f]{8}\\.js$').test(x));return x&&path.join(R,x)};
const g={window:{},document:{},console};g.window=g;vm.createContext(g);
for(const p of ['quiz','words','wordbank'])vm.runInContext(fs.readFileSync(f(p),'utf8').replace(/^(const|let) /gm,'var '),g);
const W=g.MogiWordBank,D=g.WORD_DECKS;
const strip=s=>String(s||'').replace(/<rt>.*?<\/rt>/g,'').replace(/<[^>]+>/g,'').replace(/\{(?:r\|)?([^{}|]*)\|[^{}]*\}/g,'$1').replace(/[\s　]/g,'');
const PERSON=/^(?:彼|彼女|彼ら|私|僕|俺|君|あなた|自分|誰|父|母|兄|弟|姉|妹|祖父|祖母|娘|息子|子|人|方|者|皆|我々|社長|部長|課長|係長|店長|先生|先輩|後輩|友人|友達|上司|部下|同僚|選手|監督|教授|医師|医者|社員|店員|両親|夫|妻|夫婦|家族|全員|本人|当人|当社|弊社|自社|会社|学校|彼氏|皆様|子供|子ども)$/;
const NPI=/^(?:必ずしも|決して|一概に|到底|とうてい|滅多に|めったに|一向に|いっこうに|何ら|なんら|さほど|さして|あながち|ろくに|少しも|ちっとも|からきし|毛頭|たいして|大して|あまり|全然|何も|断じて|皆目|別に|別段|まんざら|満更|一切|まさか|二度と|とても|いまいち|今一つ|いまひとつ|つゆ|露|ゆめゆめ|未だ|よもや|おちおち)$/;
const VAGUE=/^(?:こと|もの|事|物|為|ため|よう|様|訳|わけ|はず|筈|内|外|先|側|辺|頃|他|別|両者|互い|後|前|中|上|下|間|所|ところ|場合|度|回|点|的|際|時|次|今|今日|昨日|明日|今年|昨年|去年|毎日|毎朝|毎晩|今回|前回|日|年|月|朝|夜|昼|夕方|当時|最近|以前|以後|結果|一部|これ|それ|あれ|どれ|何|なに|どこ|ここ|そこ|ほか|うち|まま|つもり|ほう|当初|現在|将来|一つ|二つ|方々|皆さん|さん|氏|達|たち|ら|など|ごと|中心|それぞれ|多く|すべて|全て|ほとんど|みんな|わり|割|実|特|共|逆|代わり|最後|最初|途中|普段|次々|一気|一緒|同時|本当|事前|早め|前方|後方|世界中|町中|会場全体|全体|前者|後者|全国|退職後|開店前|そば|隣|近く|遠く|奥|端|向こう|手前|裏|表|横|脇|真ん中|目の前|一人)$/;
// kuromoji.js: its browser build, its dictionary read from disk
const cutter=dir=>new Promise((res,rej)=>{
  class XHR{open(m,u){this.u=u}send(){try{const b=fs.readFileSync(path.join(dir,'dict',path.basename(this.u)));this.status=200;this.response=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);setImmediate(()=>this.onload())}catch(e){this.onerror&&this.onerror(e)}}}
  const g={XMLHttpRequest:XHR,console,setTimeout,clearTimeout,setImmediate,Uint8Array,Int8Array,Int16Array,Int32Array,Uint32Array,Uint16Array,ArrayBuffer,DataView};g.window=g;g.self=g;g.global=g;vm.createContext(g);
  vm.runInContext(fs.readFileSync(path.join(dir,'build','kuromoji.js'),'utf8'),g,{filename:'kuromoji.js'});
  g.kuromoji.builder({dicPath:'dict/'}).build((e,t)=>e?rej(e):res(s=>t.tokenize(s)));
});
cutter(KJ).then(tk=>{
  const memo=new Map();
  const T=s=>{if(memo.has(s))return memo.get(s);let p=0;const a=tk(s).map(x=>{const o={s:x.surface_form,p:x.pos,d:x.pos_detail_1,c:x.conjugated_form,b:x.basic_form==='*'?x.surface_form:x.basic_form,at:p};p+=o.s.length;o.e=p;return o});memo.set(s,a);return a};
  const noun=x=>x&&(x.p==='名詞'&&!/^(?:代名詞|数|非自立|特殊|接続詞的)$/.test(x.d)||x.p==='接頭詞'&&x.d!=='数接続');
  const okHead=h=>h&&h.length<=8&&!VAGUE.test(h)&&!/[0-9０-９々]$/.test(h)&&!/^[ぁ-ゖー]$/.test(h);
  // the noun that ends just before token i: [text, index of its first token]
  const npEnd=(a,i)=>{let j=i;while(j>0&&noun(a[j-1]))j--;if(j===i)return null;
    if(a[j].d==='接尾'||a[i-1].d==='副詞可能'||/^(?:前|後|中|間|内|外|上|下|頃|ごろ|以来|以降|以内|ごと|ぶり|向け|用|がかり)$/.test(a[i-1].s)&&a[i-1].d==='接尾')return null;while(j<i-1&&a[j].d==='副詞可能')j++;                       // (毎晩|研究)
    if(j>0&&a[j-1].d==='数')return null;                                            // (三|日間)
    if(a[i-1].d==='接尾'&&/^(?:さん|氏|君|様|ちゃん|たち|達|ら)$/.test(a[i-1].s))return null;
    if(a[i-1].d==='固有名詞'&&i-j===1)return null;
    const h=a.slice(j,i).map(x=>x.s).join('');return okHead(h)?[h,j]:null};
  const npStart=(a,i)=>{let j=i;while(noun(a[j]))j++;if(j===i)return null;if(a[i].d==='副詞可能'&&j-i===1)return null;if(a[i].d==='固有名詞')return null;const h=a.slice(i,j).map(x=>x.s).join('');return okHead(h)&&!PERSON.test(h)?[h,j]:null};
  // the verb (or adjective) at token i with what hangs on it: れる, ない; [text, next index]
  const chain=(a,i,own)=>{
    let j=i,x=a[i],txt='';if(!x)return null;
    if(x.p==='名詞'&&x.d==='サ変接続'&&a[i+1]&&a[i+1].p==='動詞'&&a[i+1].b==='する'){txt=x.s;j=i+1;x=a[j]}
    else if(x.p==='名詞'&&x.d==='形容動詞語幹'&&a[i+1]&&/^(?:だ|です|で|である)$/.test(a[i+1].s)&&!own)return [x.s+'だ',i+2];
    if(x.p==='形容詞'){let t=x.b;const n=a[j+1];if(n&&n.p==='助動詞'&&n.b==='ない')t=x.s+'ない';else if(n&&n.s==='なる'||n&&n.b==='なる')return null;return [t,j+1]}
    if(x.p!=='動詞')return null;
    // a compound verb: 降り|続く
    while(a[j+1]&&a[j+1].p==='動詞'&&a[j+1].d==='非自立'&&/^連用/.test(x.c)){txt+=x.s;j++;x=a[j]}
    const suf=a[j+1]&&a[j+1].p==='動詞'&&a[j+1].d==='接尾'?a[j+1]:null;
    let last=x,k=j+1,t;if(suf){txt+=x.s;last=suf;k=j+2}
    const n=a[k];
    if(n&&n.p==='助動詞'&&/^(?:ない|ぬ|ん)$/.test(n.b)||n&&n.s==='ず')t=txt+(n.s==='ず'&&last.b==='する'?'し':last.s)+'ない';else t=txt+last.b;
    return [t,k]};
  const verbLike=(a,i)=>a[i]&&(a[i].p==='動詞'&&a[i].d==='自立'||a[i].p==='名詞'&&a[i].d==='サ変接続'&&a[i+1]&&a[i+1].b==='する'&&a[i+1].p==='動詞');
  const DULL=/^(?:する|なる|いる|ある|言う|いう|思う|行く|来る|くる|できる|出来る|しない|ならない|いない|言われる|される|考える|やる|見える|しまう|とる|つく|かかる|よる)$/;
  // the predicate that governs what ends at token i (its particle): the first verb after it
  const gov=(a,i)=>{for(let j=i;j<a.length&&j<i+7;j++){const x=a[j];
      if(verbLike(a,j)){const c=chain(a,j);return c&&[c[0],j-i]}
      if(x.p==='形容詞'&&x.d==='自立'&&!/^連用/.test(x.c)){const c=chain(a,j);return c&&[c[0],j-i]}
      if(x.p==='記号'&&x.s!=='、'||x.s==='を'||x.p==='助動詞'||x.p==='助詞'&&/^(?:は|が|と|の|も|や)$/.test(x.s)&&x.d!=='副詞化')return null;
      if(x.s==='、')return null;if(x.p==='形容詞'&&a[j+1]&&(a[j+1].s==='、'||a[j+1].b==='なる'))return null;
      if(noun(x)&&a[j+1]&&a[j+1].s==='に'&&/^(?:前|先頭|中心|もと|元|基|手|機|背|頼り|片手|最後|きっかけ|相手|例|目|皮切り|参考|目的|武器|糧|励み|境|盾|理由|場)$/.test(x.s))return null}return null};
  // noun + particle that hangs on the verb at token i: the nearest を, else the nearest other
  const dep=(a,i,want)=>{let best=null;for(let j=i-1;j>=1&&j>i-8;j--){const x=a[j];
      const adv=x.p==='副詞'||x.p==='形容詞'&&/^連用/.test(x.c)||x.s==='に'&&x.p==='助詞'&&(x.d==='副詞化'||a[j-1].d==='形容動詞語幹')||x.p==='助詞'&&x.d==='副詞化'||x.p==='名詞'&&(x.d==='形容動詞語幹'&&a[j+1].s==='に'||x.d==='副詞可能');if(adv&&j<i)continue;
      if(!(x.p==='助詞'&&x.d==='格助詞'))break;
      if(x.p==='助詞'&&x.d==='格助詞'&&want.includes(x.s)&&noun(a[j-1])){const h=npEnd(a,j);if(h&&!(PERSON.test(h[0])&&x.s!=='を')&&!/^(?:彼|彼女|私|僕|誰|人|子|者|方|自分)$/.test(h[0])){return [h[0]+x.s,i-j]}return null}
      break}return best};
  const cut=(s,p,fm,w,t)=>{
    const a=T(s);let i=a.findIndex(x=>x.at===p);if(i<0)return[];let e=i;while(e<a.length&&a[e].at<p+fm.length)e++;const end=e-1,nx=a[e],out=[];
    const suru=x=>x.replace(/([接発達反属察脱適徹屈瀕即面呈帯制熱要称抗])す$/,'$1する');const put=(b,c,w0)=>{c=suru(c||'');if(w0&&suru(w0)===w)w0=w;if(!(b||c)||/^をする$/.test(c)||t==='d'&&NPI.test(w)&&!/ない$/.test(c))return;if(b||c)out.push([(b||'')+'|'+(w0||w)+'|'+(c||''),0])};
    if(t==='v'){
      let v=i;while(v<end&&a[v].p!=='動詞'&&!(a[v].d==='サ変接続'&&a[v+1]&&a[v+1].b==='する'))v++;if(a[v].p!=='動詞'&&a[v].d!=='サ変接続')return[];
      const c=chain(a,i,1)||chain(a,v,1);let form=w;const last=a.slice(i,e).map(x=>x.s).join('');
      const aux=a[e];if(aux&&aux.p==='動詞'&&aux.d==='接尾')form=last+aux.b;                                   // (叱られる)
      const n=aux&&aux.p==='動詞'&&aux.d==='接尾'?a[e+1]:aux;if(n&&(n.p==='助動詞'&&/^(?:ない|ぬ|ん)$/.test(n.b)||n.s==='ず'))form=(form===w?last:last+aux.s)+'ない';
      if(/ない$/.test(form)&&form!==w&&n&&n.s==='ず'&&/せない$/.test(form))form=form.replace(/せない$/,'しない');
      const own=a.slice(i,e-1).map(x=>x.s).join('')+a[e-1].b;if(form===w&&/^(?:ず|ない|ぬ)$/.test(a[e-1].b)&&a[e-1].p==='助動詞')form=a.slice(i,e-1).map(x=>x.s).join('').replace(/せ$/,'し')+'ない';
      if(form===w&&own!==w&&a.slice(i,e).every(x=>x.p==='動詞')&&a[e-1].p==='動詞'&&a[e-1].b!=='する'&&own.slice(0,1)===w.slice(0,1))form=own;          // (思い出せる)
      const d=dep(a,i,'をがにとでへから');if(d&&!(d[0].endsWith('で')&&d[1]>1))put(d[0],'',form);return out}
    const sa=nx&&nx.p==='動詞'&&nx.b==='する'&&t!=='v';
    if(sa&&(t==='n'||t==='d')){
      const suf=a[e+1]&&a[e+1].d==='接尾'?a[e+1]:null,n=suf?a[e+2]:a[e+1],no=n&&(n.p==='助動詞'&&/^(?:ない|ぬ|ん)$/.test(n.b)||n.s==='ず');
      const tail=(suf?nx.s+(no?suf.s:suf.b):no?'し':'する')+(no?'ない':'');const d=dep(a,i,'をがにと');if(d)put(d[0],tail);return out}
    if(t==='n'){
      if(noun(nx)||i>0&&noun(a[i-1])&&a[i-1].d!=='副詞可能')return[];                                                         // (part of a longer word)
      if(nx&&nx.p==='助詞'){
        if(/^(?:を|が|に|で|と|から|へ|まで)$/.test(nx.s)&&nx.d==='格助詞'){const v=gov(a,e+1);if(v&&!(/い$/.test(v[0])&&!/ない$/.test(v[0])&&nx.s!=='が')&&!(DULL.test(v[0])&&!(nx.s==='を'&&/^しない$|^する$/.test(v[0])||nx.s==='が'&&/^(?:ある|ない)$/.test(v[0])))&&!(nx.s==='で'&&v[1]>0))put('',nx.s+v[0])}
        else if(/^[はも]$/.test(nx.s)&&a[e+1]&&a[e+1].b==='ない')put('','がない');
        else if(nx.s==='の'){const h=npStart(a,e+1);if(h&&h[0].length>1&&(!a[h[1]]||a[h[1]].p!=='動詞'))put('','の'+h[0])}}
      const b=a[i-1];
      if(b&&b.s==='の'&&b.d==='連体化'){const h=npEnd(a,i-1);if(h&&!PERSON.test(h[0])&&h[0].length>1)put(h[0]+'の','')}
      else if(b&&b.p==='形容詞'&&b.c==='基本形'&&b.d==='自立'&&!/^(?:ない|多い|少ない|いい|よい|良い|悪い|無い|欲しい|ほしい)$/.test(b.b)&&!(a[i-2]&&a[i-2].p!=='記号'&&a[i-2].p!=='連体詞'))put(b.b,'');
      else if(b&&b.s==='な'&&a[i-2]&&a[i-2].d==='形容動詞語幹'&&!(a[i-3]&&(a[i-3].p==='助詞'||noun(a[i-3]))))put(a[i-2].s+'な','');
      return out}
    if(t==='a'){
      const b=w.replace(/[なだに]$/,'');let k=e;const has=/な$/.test(fm);
      if(has||nx&&nx.s==='な'){const h=npStart(a,has?e:e+1);if(h)put('','な'+h[0],b)}
      else if(nx&&nx.s==='の'){const h=npStart(a,e+1);if(h)put('','の'+h[0],b)}
      else if(nx&&nx.s==='に'){const v=gov(a,e+1);if(v&&!DULL.test(v[0]))put('','に'+v[0],b)}
      else if(!nx||nx.p==='記号'||nx.p==='助動詞'||/^(?:で|と)$/.test(nx.s)){const d=dep(a,i,'が');if(d&&d[1]===1)put(d[0],'だ',b)}
      return out}
    if(t==='i'){const x=a[i];if(x.p==='形容詞'&&x.c==='基本形'||s.startsWith(w,p)&&/い$/.test(w)){const h=npStart(a,e);if(h)put('',h[0])}
      if(!out.length){const d=dep(a,i,'がに');if(d&&d[1]===1)put(d[0],'')}return out}
    if(t==='d'){let k=e,q='';if(nx&&nx.p==='助詞'&&/^[とに]$/.test(nx.s)){q=nx.s;k++}if(a[k]&&a[k].p==='記号')return[];
      if(verbLike(a,k)||a[k]&&a[k].p==='形容詞'){const c=chain(a,k);if(c&&!DULL.test(c[0]))put('',q+c[0]);return out}
      const h=npStart(a,k);if(h&&a[h[1]]&&/^(?:を|が|に)$/.test(a[h[1]].s)&&(verbLike(a,h[1]+1)||a[h[1]+1]&&a[h[1]+1].p==='形容詞')){const c=chain(a,h[1]+1);if(c&&!/^(?:いる|言う|思う)$/.test(c[0]))put('',q+h[0]+a[h[1]].s+c[0])}
      return out}
    if(t==='r'){const h=npStart(a,e);if(h)put('',h[0])}
    return out};
  // where a word stands in a sentence: by its own tokens, or its inflected form
  const find=(s,w,t)=>{let p=s.indexOf(w);const b=w.replace(/な$/,'');if(p<0&&t==='a')p=s.indexOf(b);if(p>=0&&s.indexOf(w,p+1)<0)return [p,s.startsWith(w,p)?w:b];if(p>=0)return null;
    if(t!=='v'&&t!=='i')return null;const a=T(s),z=T(w),l=z[z.length-1];for(let i=0;i+z.length<=a.length;i++){let ok=1;for(let j=0;j<z.length-1&&ok;j++)if(a[i+j].s!==z[j].s)ok=0;const x=a[i+z.length-1];if(ok&&x.b===l.b&&x.p===l.p)return [a[i].at,s.slice(a[i].at,x.e)]}return null};
  const card={},byW={};D.forEach(d=>d.words.forEach((w,i)=>{const t=(d.pos||'')[i];card[w.id]=[w,t];if(t&&'nvaidr'.includes(t))byW[w.word]=byW[w.word]||t}));
  const out={};let n=0,hit=0;
  const one=(w,t,s,at,wt)=>{if(!at)return;n++;const c=cut(s,at[0],at[1],w,t);if(c.length)hit++;c.forEach(x=>{const ph=x[0];if(ph.replace(/\|/g,'').length>15)return;const o=out[w]||(out[w]={});o[ph]=(o[ph]||0)+wt})};
  const uniq=(s,fm)=>{const p=s.indexOf(fm);return p<0||s.indexOf(fm,p+1)>=0?null:[p,fm]};
  for(const [t,k] of [['u',7],['b',8],['i',9],['y',9]])W[t].forEach(a=>{const c=card[a[2]];if(!c)return;const s=strip(a[k]?a[k][0]:c[0].context);one(c[0].word,c[1],s,uniq(s,a[3]),2)});
  let cw=0;W.u.forEach(a=>(a[4]||[]).forEach(x=>{const m=/【([^】]*)】/.exec(x[0]);if(!m||!x[1])return;const z=strip(x[0].replace(m[0],'\u0002'+x[1])),p=z.indexOf('\u0002'),s=z.replace('\u0002','');let w='',t='';
    if(byW[x[1]]){w=x[1];t=byW[w]}else{const q=T(s),i=q.findIndex(y=>y.at===p);if(i<0)return;let e=i;while(e<q.length&&q[e].at<p+x[1].length)e++;const b=q.slice(i,e-1).map(y=>y.s).join('')+q[e-1].b,c0=q.slice(i,e).map(y=>y.s).join('');
      for(const y of [b,c0,c0.replace(/(?:する|し|な|に|と|だ|で|の)$/,'')+'な',c0.replace(/(?:する|し|な|に|と|だ|で|の)$/,'')])if(byW[y]){w=y;t=byW[y];break}}
    if(!w)return;const c1=s.startsWith(w,p)?w:t==='a'&&s.startsWith(w.replace(/な$/,''),p)?w.replace(/な$/,''):t==='v'||t==='i'?x[1]:'';if(!c1)return;cw++;one(w,t,s,uniq(s,c1),2)}));
  D.forEach(d=>d.words.forEach((w,i)=>{const t=(d.pos||'')[i],s=strip(w.context);if(!s||!/[ぁ-ゖ]/.test(s)||!'nvaidr'.includes(t)||!t)return;one(w.word,t,s,find(s,w.word,t),1)}));
  const words=Object.keys(out);console.log('sentences',n,'cut',hit,'corrected',cw,'words',words.length);
  // three a word: those met most often, short ones, with different particles
  const pick={};words.forEach(w=>{const L=Object.entries(out[w]).map(([p,n])=>{const [b,m,c]=p.split('|'),o=(b||c),part=b?b.slice(-1):c[0];return {p,n,o,part,len:o.length}});
    L.sort((x,y)=>y.n-x.n||(x.len>7)-(y.len>7)||x.len-y.len);const got=[],seen={},core=o=>o.replace(/^(?:を|が|に|で|と|から|へ|の|な)|(?:を|が|に|で|と|から|へ|の|な)$/g,'').slice(0,2);
    for(const pass of [0,1])for(const x of L){if(got.length>=3||got.includes(x)||seen[core(x.o)])continue;if(pass===0&&got.filter(y=>y.part===x.part).length>=2)continue;got.push(x);seen[core(x.o)]=1}
    pick[w]=got.map(x=>x.p)});
  const C={};words.sort().forEach(w=>{const b=w.replace(/な$/,'');if(pick[w].length)C[w]=pick[w].map(p=>{const [x,m,y]=p.split('|');return x+(m===w||m===b&&byW[w]==='a'?'~':'*'+m+'*')+y}).join('/')});
  const to=f('colloc')||R+'/colloc.00000000.js';if(process.argv.includes('--write')){fs.writeFileSync(to,'// 組み合わせ: what a word of the word books goes with, cut out of the sentences the app has it in (the cards, the 文字・語彙クイズ; of 用法 also its wrong sentences, with the\n// word that belongs there) by tools/colloc.js with kuromoji.js and its IPADIC dictionary (wordseg-NOTICE.txt). ~ is the word itself (a な word without な), *…* another form\n// of it; / between two. Shown on the チューター\'s ことば card.\nwindow.MogiColloc='+JSON.stringify({v:1,c:C})+';\n');console.log('written',path.basename(to),Object.keys(C).length)}
  else for(let k=0;k<200;k++){const w=words[Math.floor(Math.random()*words.length)];console.log(w+': '+(C[w]||'').split('/').join('  '))}console.log('phrases',Object.values(pick).reduce((n,x)=>n+x.length,0),'bytes',JSON.stringify(pick).length);
});
