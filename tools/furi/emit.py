import pickle,json,sys,re
D,B=pickle.load(open('dict.pkl','rb')); T=json.load(open('texts.json')); from fix import DAY
days={**{'%d日'%k:v for k,v in DAY.items() if k!=1},'1人':'ひとり','2人':'ふたり'}
# by hand: what the texts do not have, or not often enough
HAND='＝音:おん (高):こう 損なう:そこ 損なわ:そこ 損ない:そこ 損なっ:そこ 損なえ:そこ 一年の計:いちねん.けい 一日の計:いちにち.けい 大人気ない:おとなげ 大人気なく:おとなげ 大人気なか:おとなげ 辛いカレー:から 辛いもの:から 辛い物:から.もの 辛い料理:から.りょうり 辛い食べ物:から.た.もの 辛党:からとう 忘る:わす 日韓商事:にっかんしょうじ 酎ハイ:ちゅう 酎ハイな:ちゅう 宇治拾遺物語:うじしゅういものがたり 煌い:きらめ 挫い:くじ 憚ら:はばか 癒や:い 癒やさ:い 癒やした:い 癒やして:い 癒やしだ:い 癒やしを:い 癒やせ:い 癒やすこ:い 癒やす¶:い 癒やす力:い.ちから 癒やし」:い 小彎:しょうわん 訊ね:たず 広瀬弘忠:ひろせひろただ 石川遼:いしかわりょう 万歳:ばんざい 八つ当たり:や.あ 見出し:みだ 見出した:みいだ 見出して:みいだ 見出しま:みいだ 授け:さず 明け方:あ.がた 売れ行き:う.ゆ 成り行き:な.ゆ 怒りっぽ:おこ 運動靴:うんどうぐつ 空疎:くうそ 旧ソ連:きゅう.れん 生もの:なま 腹立ち:はらだ お腹立ち:はらだ 一石を投:いっせき.とう 七五三:しちごさん イスラム教:きょう 真っ二つ:ま.ぷた 真っ昼間:ま.ぴるま 遅かれ早かれ:おそ.はや 一か八か:いち.ばち 我ながら:われ 明くる:あ 計算高:けいさんだか 辿り着:たど.つ 褒め称え:ほ.たた 行く手:ゆ.て 大らか:おお 生け花:い.ばな 何とぞ:なに 何なり:なん 生を受け:せい.う 女風呂:おんなぶろ 雄猫:おすねこ 秘密裏:ひみつり 一品:いっぴん 地続き:じつづ 兄妹:きょうだい 話に乗:はなし.の 日中は:にっちゅう 籠も:こ 夜が明:よ.あ 千切っ:ちぎ 千切る:ちぎ 白髪:しらが 送り仮名:おく.がな 称え:たた お手数:てすう 一切れ:ひとき 一そろい:ひと 一度生まれ:いちど.う 一段上が:いちだん.あ 一等車:いっとうしゃ 一組:ひとくみ 一組、:ひとくみ 一組」:ひとくみ 一組。:ひとくみ 三重の:さんじゅう 木の実:き.み 小枝:こえだ 小部屋:こべや 序幕:じょまく 律動:りつどう 抵抗器:ていこうき 撮影者:さつえいしゃ 断層:だんそう 柵。:さく 柵、:さく 柵」:さく 守るための柵:まも.さく 跳び越える柵:と.こ.さく ならない柵:さく 活動力:かつどうりょく 百分率:ひゃくぶんりつ 羽根車:はねぐるま 菜食:さいしょく 記章:きしょう 退役:たいえき 女主人:おんなしゅじん 帯」:おび 帯。:おび 帯／:おび 帯¶:おび 日時計:ひどけい 文字盤:もじばん 1の札:ふだ 強い札:つよ.ふだ を札に:ふだ める札:ふだ 札。:ふだ 中が空の:なか.から 空の所:から.ところ 空の）:から 縁、境:ふち.さかい 服の縁:ふく.ふち 大きな市場:おお.いちば 市場の店:いちば.みせ 揮発油:きはつゆ 模擬:もぎ 硬い機械:かた.きかい 指」:ゆび 牛痘:ぎゅうとう 天然痘:てんねんとう 雌牛:めうし 羽」:はね 語の「日」:ご.ひ 、形に:かたち なまった形:かたち 落ちた形:お.かたち 同じ形:おな.かたち と形が:かたち 生まれつきの性:う.せい 鉛の版:なまり.はん 同じ版:おな.はん 「版:はん 生の」:なま 生の。:なま 優勝杯:ゆうしょうはい 「的」:まと 零」:れい 零。:れい 図から:ず 図「:ず 運動着:うんどうぎ 開拓者:かいたくしゃ 風呂場:ふろば 大きさの市場:おお.いちば 切り札:き.ふだ 「札」:ふだ カード、札:ふだ 札やさいころ:ふだ （形）:かたち 来る十日:きた.とおか ような心地:ここち'
D={k:v for k,v in D.items() if not re.search(r'[()（）/・]',''.join(x or '' for x in v))}          # (the 音 and 訓 of a kanji out of a 漢検 list are not a reading)
D.update({k:tuple(v.split('.')) for k,v in (z.split(':') for z in HAND.split())})
# two kanji whose first is also a common ending (性格, 会話): kept as a word, so that kfRead does not give the first to the word before
SUF=re.search(r"KF_SUF = '([^']+)'",open(sys.argv[2],encoding='utf8').read()).group(1); CC=pickle.load(open('rev.pkl','rb'))[0]; add=0
for x,c in CC.items():
    if len(x)==2 and x[0] in SUF and x not in D and all('一'<=ch<='鿿' for ch in x):
        rd,n=c.most_common(1)[0]
        if rd and n/sum(c.values())>=.9: D[x]=(rd,); add+=1
print('kept as words',add)
# the words of two kanji that are read as their kanji are (状態): no keys, but one reading over both
two=''.join(sorted(x for x,c in CC.items() if len(x)==2 and x not in D and all('一'<=ch<='鿿' for ch in x) and all(ch in D and D[ch][0] for ch in x) and c.most_common(1)[0][0]==D[x[0]][0]+D[x[1]][0]))
print('words of two',len(two)//2)
after=dict(z.split(':') for z in '人:にん 名:めい 日:にち 月:がつ 年:ねん 時:じ 円:えん 分:ふん 回:かい 度:ど 歳:さい 点:てん 割:わり 番:ばん 枚:まい 個:こ 台:だい 件:けん 位:い 倍:ばい 号:ごう'.split())
W=';'.join(k+':'+'.'.join(x or '' for x in v) for k,v in sorted(D.items()) if not any(c in ';:.\'"\\\n' for c in k))
bad=[k for k in D if any(c in ';:.\'"\\\n' for c in k)]
H="""// How the words of the 解説 cards are read (kfRead in app.*.js): window.MogiFuri.words = 'key:reading.reading;…', a key being a word, or a word with what stands round it
// where that decides the reading (後ろ, 後で), a reading for each run of kanji in it (empty: none is shown). Looked up the longest key first, from left to right.
// Made by tools/furi (README › 解説) out of the app's own texts: cut and read with kuromoji.js and its dictionary (wordseg-NOTICE.txt), corrected by rules and by
// the readings the app already has. days: dates and people written with figures, read as one word; after: what counts, behind a figure; two: words of two kanji that are read as their kanji are, so they are not among the keys.
"""
open(sys.argv[1],'w',encoding='utf8').write(H+'window.MogiFuri = { days: '+json.dumps(days,ensure_ascii=False)+', after: '+json.dumps(after,ensure_ascii=False)+', two: '+json.dumps(two,ensure_ascii=False)+", words: '"+W+"' };\n")
print(len(D),'left out',bad[:10],len(W.encode())//1000,'KB')
for i,w in B[:0]: pass
