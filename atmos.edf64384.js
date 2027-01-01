(function(){
'use strict';
var SRC=typeof document!=='undefined'&&document.currentScript&&document.currentScript.src?document.currentScript.src:null;
var TAU=Math.PI*2;
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function clamp(v,a,b){if(a===undefined){a=0;b=1;}return v<a?a:v>b?b:v;}
function lerp(a,b,t){return a+(b-a)*t;}
function sstep(a,b,v){var t=clamp((v-a)/(b-a));return t*t*(3-2*t);}
function mixc(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];}
function scl(c,k){return[c[0]*k,c[1]*k,c[2]*k];}
function mulc(a,b){return[a[0]*b[0],a[1]*b[1],a[2]*b[2]];}
function rgb(c,a){if(a===undefined)a=1;return'rgba('+(clamp(c[0],0,255)|0)+','+(clamp(c[1],0,255)|0)+','+(clamp(c[2],0,255)|0)+','+a+')';}
function ramp(p,t){t=clamp(t)*(p.length-1);var i=Math.min(p.length-2,Math.floor(t));return mixc(p[i],p[i+1],t-i);}
function add(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function mul(a,s){return[a[0]*s,a[1]*s,a[2]*s];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function norm(a){var l=Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];}
function basis(d){var t=Math.abs(d[1])<0.9?[0,1,0]:[1,0,0];var u=norm(cross(d,t));return[u,cross(d,u)];}
function makeNoise(seed){
var r=mulberry32(seed),perm=[],i;
for(i=0;i<256;i++)perm.push(i);
for(i=255;i>0;i--){var j=Math.floor(r()*(i+1));var tt=perm[i];perm[i]=perm[j];perm[j]=tt;}
var Pm=new Uint16Array(512);for(i=0;i<512;i++)Pm[i]=perm[i&255];
var V=new Float32Array(256);for(i=0;i<256;i++)V[i]=r();
var T2=new Float32Array(257*257);for(i=0;i<257;i++)for(var j2=0;j2<257;j2++)T2[i*257+j2]=V[Pm[Pm[i]+j2]];
function n2(x,y){
var X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y;
var u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),q=(X&255)*257+(Y&255);
var a=T2[q],b=T2[q+257],c=T2[q+1],d=T2[q+258];
return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function h3(x,y,z){return V[Pm[Pm[Pm[x&255]+(y&255)]+(z&255)]];}
function n3(x,y,z){
var X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z;
var u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
var x00=lerp(h3(X,Y,Z),h3(X+1,Y,Z),u),x10=lerp(h3(X,Y+1,Z),h3(X+1,Y+1,Z),u);
var x01=lerp(h3(X,Y,Z+1),h3(X+1,Y,Z+1),u),x11=lerp(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),u);
return lerp(lerp(x00,x10,v),lerp(x01,x11,v),w);
}
function fbm(x,y,o){if(o===undefined)o=4;var s=0,a=0.5,f=1,n=0;for(var i=0;i<o;i++){s+=a*n2(x*f+i*17.3,y*f-i*9.1);n+=a;a*=0.5;f*=2.03;}return s/n;}
return{n2:n2,n3:n3,fbm:fbm};
}
var NZ=makeNoise(7);
function hash2(x,y){var h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function mkCanvas(w,h){var c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c;}
var WIND_SEASON={spring:0.6,summer:0.35,autumn:0.6,winter:0.75};
function fnv1a(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;}
function windDayKey(d){var m=d.getMonth()+1,dd=d.getDate();return''+d.getFullYear()+(m<10?'0':'')+m+(dd<10?'0':'')+dd;}
function windNoise(seed,x){
var i=Math.floor(x),f=x-i,u=f*f*(3-2*f);
function h(n){return mulberry32((seed^Math.imul(n+1,0x9E3779B1))>>>0)()*2-1;}
var a=h(i);return a+(h(i+1)-a)*u;
}
function windAt(date){
var d=date instanceof Date&&!isNaN(date.getTime())?date:new Date();
var seed=fnv1a('mogi-wind'+windDayKey(d)),r=mulberry32(seed);
var base=(r()<0.5?0:180)+(r()*2-1)*25;
var hours=d.getHours()+d.getMinutes()/60+d.getSeconds()/3600+d.getMilliseconds()/3600000,minutes=hours*60;
var dir=base+20*windNoise(seed,hours/3);
var strength=WIND_SEASON[seasonFor(d)]*(0.6+0.4*(windNoise((seed^0x5bd1e995)>>>0,minutes/7)*0.5+0.5));
var wx=weatherAt(d);
if(wx==='typhoon'||wx==='blizzard')strength=0.9+0.1*(windNoise((seed^0x27d4eb2f)>>>0,minutes/2)*0.5+0.5);
return{dir:((dir%360)+360)%360,strength:strength};
}
function rareDay(d){
var r0=mulberry32(fnv1a('mogi-weather-rare'+windDayKey(d)))(),m=d.getMonth();
if((m===7&&r0<0.02)||(m===8&&r0<0.04)||(m===9&&r0<0.02))return'typhoon';
if((m===0&&r0<0.03)||(m===1&&r0<0.03)||(m===11&&r0<0.01))return'blizzard';
return null;
}
function rareBlock(kind,block){
if(kind==='typhoon')return block<=1?'cloudy':block<=6?'typhoon':'rain';
if(kind==='blizzard')return block<=3?'snow':'blizzard';
return null;
}
var WX_TABLE={
jan:[0.70,0.18,0.02,0,0.10],feb:[0.63,0.19,0.03,0,0.15],mar:[0.60,0.35,0.05,0,0],apr:[0.61,0.34,0.05,0,0],may:[0.64,0.32,0.04,0,0],
jun:[0.56,0.39,0.05,0,0],tsuyu:[0.36,0.55,0.09,0,0],midsummer:[0.70,0.265,0.015,0.02,0],sep:[0.57,0.38,0.04,0.01,0],oct:[0.62,0.33,0.05,0,0],
nov:[0.68,0.29,0.03,0,0],dec:[0.70,0.18,0.02,0,0.10]
};
var WX_KINDS=['clear','cloudy','rain','storm','snow'];
function wxRow(d){
var m=d.getMonth(),day=d.getDate();
if(m===5)return day<=6?WX_TABLE.jun:WX_TABLE.tsuyu;
if(m===6)return day<=19?WX_TABLE.tsuyu:WX_TABLE.midsummer;
return[WX_TABLE.jan,WX_TABLE.feb,WX_TABLE.mar,WX_TABLE.apr,WX_TABLE.may,null,null,WX_TABLE.midsummer,WX_TABLE.sep,WX_TABLE.oct,WX_TABLE.nov,WX_TABLE.dec][m];
}
function wxFinal(w,d,hour){
if(w==='storm'&&!(hour>=13&&hour<20))w='rain';
if(w==='snow'&&seasonFor(d)!=='winter')w='rain';
return w;
}
function wxBlock(d,block,hour,depth){
var rd=rareDay(d);if(rd)return rareBlock(rd,block);
var seed=fnv1a('mogi-weather'+windDayKey(d)+'-'+block),rng=mulberry32(seed),r=rng(),p=rng();
if(p<0.5&&depth<64){
var pd=d,pb=block-1;if(pb<0){pd=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1,12);pb=7;}
var prev=wxBlock(pd,pb,pb*3+1.5,depth+1);
if(prev==='rain'||prev==='storm')return wxFinal(prev,d,hour);
}
var row=wxRow(d),acc=0,k;
for(k=0;k<5;k++){acc+=row[k];if(r<acc)break;}
return wxFinal(WX_KINDS[Math.min(4,k)],d,hour);
}
function weatherAt(date){
var d=date instanceof Date&&!isNaN(date.getTime())?date:new Date(),hour=d.getHours()+d.getMinutes()/60;
return wxBlock(d,Math.floor(d.getHours()/3),hour,0);
}
function afterRainAt(date){
var d=date instanceof Date&&!isNaN(date.getTime())?date:new Date(),w=weatherAt(d);
if(w!=='clear'&&w!=='cloudy')return false;
var pd=new Date(d.getTime()-3*3600000),pw=weatherAt(pd);
return pw==='rain'||pw==='storm';
}
function wxWet(w){return w==='rain'||w==='storm'||w==='typhoon';}
function wxSnowy(w){return w==='snow'||w==='blizzard';}
function fireworksAt(date){
var d=date instanceof Date&&!isNaN(date.getTime())?date:new Date(),m=d.getMonth(),day=d.getDate();
if(!((m===6&&day>=20)||m===7))return false;
if(!(d.getDay()===6||(m===7&&day>=13&&day<=16)))return false;
var mins=d.getHours()*60+d.getMinutes()+d.getSeconds()/60;
if(mins<19*60+30||mins>20*60+45)return false;
var w=weatherAt(d);return w==='clear'||w==='cloudy';
}
function toDate(d){if(d instanceof Date)return d;if(d===undefined||d===null)return new Date();return new Date(d);}
function seasonFor(date){var m=toDate(date).getMonth();return m>=2&&m<=4?'spring':m>=5&&m<=7?'summer':m>=8&&m<=10?'autumn':'winter';}
function sunTimes(d){var n=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/86400000),B=2*Math.PI*(n-81)/364,eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B),dec=-0.40911*Math.cos(2*Math.PI*(n+10)/365),lat=0.62279,ha=Math.acos((-0.01454-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec)))*12/Math.PI,noon=12-eot/60-0.3167;return[noon-ha,noon+ha];}
function lightFor(date){var d=toDate(date),h=d.getHours()+d.getMinutes()/60,s=sunTimes(d);return h>=s[0]-0.5&&h<s[0]+3?'morning':h>=s[0]+3&&h<s[1]-1?'day':h>=s[1]-1&&h<s[1]+0.5?'dusk':'night';}
var SPR={};
function sprite(name){
if(SPR[name])return SPR[name];
var N=64,c=mkCanvas(N,N),x=c.getContext('2d'),g=x.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);
if(name==='warm'){g.addColorStop(0,'rgba(255,214,140,1)');g.addColorStop(0.25,'rgba(255,170,80,0.45)');g.addColorStop(1,'rgba(255,120,40,0)');}
else if(name==='spark'){g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(0.2,'rgba(255,236,170,0.75)');g.addColorStop(0.5,'rgba(255,210,120,0.18)');g.addColorStop(1,'rgba(255,200,100,0)');}
else{g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.5,'rgba(255,255,255,0.5)');g.addColorStop(1,'rgba(255,255,255,0)');}
x.fillStyle=g;x.fillRect(0,0,N,N);SPR[name]=c;return c;
}
function tintedSprite(col){
var k='m'+col.join(',');if(SPR[k])return SPR[k];
var N=64,c=mkCanvas(N,N),x=c.getContext('2d'),g=x.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);
g.addColorStop(0,rgb(col,0.9));g.addColorStop(0.55,rgb(col,0.4));g.addColorStop(1,rgb(col,0));x.fillStyle=g;x.fillRect(0,0,N,N);SPR[k]=c;return c;
}
function stamp(ctx,spr,x,y,rx,ry,a){if(a<=0.003)return;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(spr,x-rx,y-(ry||rx),2*rx,2*(ry||rx));}
function lightName(L){return L.id||L.name;}
function seasonProgress(season,date){
if(date===undefined||date===null||(season!=='spring'&&season!=='autumn'))return 0.5;
var d=toDate(date);if(isNaN(d.getTime()))return 0.5;
var m=d.getMonth(),y=d.getFullYear();
if(season==='spring'){if(m<2||m>4)return 0.5;return clamp((d-new Date(y,2,1))/(new Date(y,4,31,23,59)-new Date(y,2,1)));}
if(m<8||m>10)return 0.5;return clamp((d-new Date(y,8,1))/(new Date(y,10,30,23,59)-new Date(y,8,1)));
}
function calSteps(season){return season==='spring'?6:season==='autumn'?4:0;}
function calQuant(season,p){var n=calSteps(season);return n?Math.round(p*n)/n:0.5;}
function calTag(season,p){var n=calSteps(season);return n?season.charAt(0)+Math.round(p*n):'-';}
function knots(K,d){if(d<=K[0][0])return K[0][1];for(var i=1;i<K.length;i++)if(d<=K[i][0]){var a=K[i-1],b=K[i],u=(d-a[0])/(b[0]-a[0]);return lerp(a[1],b[1],u*u*(3-2*u));}return K[K.length-1][1];}
var SK={
bud:[[0,0.35],[8,0.8],[14,1],[20,0.5],[27,0]],
bloom:[[0,0],[11,0.03],[17,0.3],[25,0.55],[31,0.95],[37,1],[45,0.88],[53,0.55],[60,0.24],[67,0.08],[75,0]],
leaf:[[0,0],[41,0],[48,0.16],[55,0.42],[62,0.72],[70,0.92],[80,1]],
fall:[[0,0],[17,0.03],[28,0.1],[33,0.28],[40,0.6],[46,1],[55,1],[61,0.55],[67,0.18],[73,0.04],[79,0]],
ground:[[0,0],[22,0.02],[33,0.14],[40,0.45],[47,0.9],[55,1],[61,0.75],[67,0.35],[73,0.1],[80,0]],
leafOut:[[0,0.05],[20,0.15],[40,0.55],[55,0.85],[70,1]]
};
function sakuraCal(p,early){
var d=p*91+(early||0);
return{bud:knots(SK.bud,d),bloom:knots(SK.bloom,d),leaf:knots(SK.leaf,d),fall:knots(SK.fall,d),ground:knots(SK.ground,d),leafOut:knots(SK.leafOut,d)};
}
function leafAmt(q){return 0.06+0.94*Math.pow(clamp(q),1.7);}
var LIGHT_BASE={
morning:{
sun:norm([-0.76,0.34,-0.2]),sunc:[1.02,0.9,0.74],amb:[0.6,0.66,0.78],ls:[-0.74,-0.62],
skyTop:[146,180,216],skyHor:[252,226,196],haze:[232,224,218],sunX:0.08,sunY:-0.04,sunGlow:'rgba(255,244,222,0.85)',
shadow:[60,76,122],shadowA:0.5,hazeK:1.35,lit:false,wash:['rgba(230,240,255,0.30)','rgba(220,232,250,0.08)'],washK:0.26,
grade:[[250,240,226],[240,234,230],[212,214,222]],mist:0.42,bloom:0.28,vig:[188,190,198],
tone:{c:0.16,sat:1.06,warm:[7,5,-2],cool:[-6,-2,8]}
},
day:{
sun:norm([0.80,0.56,-0.22]),sunc:[1.0,0.86,0.66],amb:[0.52,0.57,0.70],ls:[0.76,-0.65],
skyTop:[96,146,212],skyHor:[198,216,234],haze:[204,214,224],sunX:0.94,sunY:-0.04,sunGlow:'rgba(255,244,222,0.55)',
shadow:[52,64,110],shadowA:0.6,hazeK:1,lit:false,wash:['rgba(255,214,150,0.38)','rgba(255,200,140,0.10)'],washK:0.2,
grade:null,bloom:0.22,vig:[182,174,170],
tone:{c:0.2,sat:1.06,warm:[9,5,-6],cool:[-7,-2,9]}
},
dusk:{ls:[0.9,-0.4],sunX:0.86,sunY:0.24,lit:true,gradeMid:0.42,tone:{c:0.14,sat:1.05,warm:[8,3,-6],cool:[-5,-4,7]}},
night:{
sun:norm([-0.16,0.6,0.52]),amb:[0.23,0.26,0.34],ls:[-0.6,-0.8],
skyTop:[12,16,30],skyHor:[50,58,78],haze:[42,48,64],sunX:0.17,sunY:0.1,sunGlow:'rgba(190,200,230,0.3)',
shadow:[16,18,30],shadowA:0.48,hazeK:0.9,lit:true,wash:['rgba(160,172,205,0.14)','rgba(110,120,150,0.05)'],bloom:0.3,moon:true,
tone:{c:0.1,sat:1.0,warm:[4,1,-3],cool:[-2,-2,4]}
}
};
var LIGHT_TUNE={
garden:{
morning:{mist:0.55,folShade:[0.9,0.96,1.06],folLit:[1.05,1.0,0.86]},
day:{mist:0.3,skyTop:[84,136,208],skyHor:[182,206,232]},
dusk:{
sun:norm([0.86,0.26,0.3]),sunc:[1.0,0.62,0.36],amb:[0.44,0.45,0.59],
skyTop:[96,92,140],skyHor:[252,168,98],haze:[204,146,150],sunGlow:'rgba(255,170,90,0.9)',
shadow:[64,50,100],shadowA:0.44,hazeK:1.0,wash:['rgba(255,150,70,0.40)','rgba(255,120,70,0.10)'],
grade:[[255,230,206],[212,194,216],[222,208,216]],bloom:0.32,vig:[150,124,146],mist:0.28,
folShade:[0.74,0.8,0.98],folLit:[1.0,0.78,0.6],groundK:[1.07,1.2,1.08]
},
night:{sunc:[0.66,0.72,0.9],amb:[0.29,0.33,0.45],foliageTint:[0.74,0.86,1.0],grade:[[172,178,198],[164,170,192],[146,152,176]],vig:[104,108,130],mist:0.25,
folShade:[0.9,0.92,1.0],folLit:[0.94,0.97,1.04],folDesat:0.38}
},
town:{
morning:{mist:0.6,win:0},
day:{mist:0.22,win:0},
dusk:{
sun:norm([0.9,0.3,0.1]),sunc:[1.75,1.02,0.5],amb:[0.26,0.29,0.47],foliageTint:[0.9,0.8,0.82],
skyTop:[84,92,150],skyHor:[255,176,100],haze:[218,168,152],sunGlow:'rgba(255,176,96,0.95)',
shadow:[38,42,122],shadowA:0.52,hazeK:0.9,wash:['rgba(255,170,90,0.30)','rgba(255,140,80,0.05)'],washK:0.1,
grade:[[255,240,224],[238,230,238],[212,208,230]],bloom:0.3,vig:[150,126,146],mist:0.24,win:0.55,glowK:0.62
},
night:{sunc:[0.56,0.6,0.72],foliageTint:[0.4,0.5,0.64],grade:[[166,172,190],[146,152,170],[128,134,158]],vig:[92,94,112],mist:0.18,win:1,moonSnow:true}
}
};
function lightsFor(world){
var out={};
['morning','day','dusk','night'].forEach(function(k){var o={id:k,name:k},B=LIGHT_BASE[k],T=LIGHT_TUNE[world][k],q;for(q in B)o[q]=B[q];for(q in T)o[q]=T[q];out[k]=o;});
return out;
}
// The moon of a moment, for the night pictures: where it stands in its cycle and whether it is up (over the same place as 見上げる's sky; good to about
// half a degree). {on: there is a moon to see, k: how much of it is lit, wax: growing, q: its step of the cycle, 0 new, 8 full, tag: for the picture's key}
function moonAt(date){
var ms=date===undefined||date===null?Date.now():+new Date(date);if(isNaN(ms))ms=Date.now();
var R=Math.PI/180,d=ms/86400000+2440587.5-2451545,T=d/36525,s=function(a){return Math.sin(a*R);},c=function(a){return Math.cos(a*R);};
var Lp=218.3164+481267.8812*T,D=297.8502+445267.1114*T,M=357.5291+35999.0503*T,N=134.9634+477198.8675*T,F=93.2721+483202.0175*T;
var lo=Lp+6.289*s(N)+1.274*s(2*D-N)+0.658*s(2*D)-0.185*s(M)-0.114*s(2*F)+0.059*s(2*D-2*N)+0.057*s(2*D-M-N)+0.053*s(2*D+N)+0.046*s(2*D-M)-0.041*s(M-N)-0.035*s(D)-0.03*s(M+N),la=5.128*s(F)+0.281*s(N+F)+0.278*s(N-F)+0.173*s(2*D-F)+0.055*s(2*D-N+F)+0.046*s(2*D-N-F),su=280.4665+36000.7698*T+1.915*s(M)+0.02*s(2*M);
var p=(((lo-su)/360)%1+1)%1,x=c(la)*c(lo),y0=c(la)*s(lo),z0=s(la),y=y0*c(23.439)-z0*s(23.439),z=y0*s(23.439)+z0*c(23.439),H=280.4606+360.9856473*d+139.77-Math.atan2(y,x)/R,dc=Math.asin(z)/R,al=Math.asin(s(35.68)*s(dc)+c(35.68)*c(dc)*c(H))/R;al-=0.95*c(al);
var q=Math.round(p*16)%16,on=al>0.5&&q>0;return{p:p,alt:al,on:on,q:q,k:(1-Math.cos(q/16*2*Math.PI))/2,wax:q<8,tag:on?'~m'+q:'~m-'};
}
// the night's light with that moon: less of it, and fainter shadows, as it wanes; none (the stars' and the lanterns' light only) while it is down
var MOONLIT={};
function moonLit(L,m){
if(!m||!(L.id==='night'||L.name==='night')||(L.overcast||0)>0.5)return L;
var key=(L.id||'')+(L.name||'')+(L.weather||'')+m.tag+JSON.stringify([L.sunc,L.amb,L.shadowA]),o,k,s;if(MOONLIT[key])return MOONLIT[key];
o={};for(k in L)o[k]=L[k];s=m.on?m.k:0;o.mph=m;if(L.sunc)o.sunc=L.sunc.map(function(v){return v*(0.6+0.4*s);});if(L.shadowA!==undefined)o.shadowA=L.shadowA*(m.on?0.3+0.7*s:0.25);o.sunGlow='rgba(190,200,230,'+(0.3*s).toFixed(3)+')';
return(MOONLIT[key]=o);
}
function paintFullMoon(ctx,x,y,r,o){   // o.ph {k, wax}: only the part of it that the sun lights
o=o||{};
var warm=o.warmth||0,haze=o.haze===undefined?0.3:o.haze,alt=o.alt===undefined?1:o.alt,tilt=o.tilt||0;
function cl(v){return v<0?0:v>1?1:v;}
function ss(a,b,v){v=cl((v-a)/(b-a));return v*v*(3-2*v);}
function hs(i,j){var n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n);}
function vn(px,py){var i=Math.floor(px),j=Math.floor(py),fx=px-i,fy=py-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);var a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;}
function fb(px,py){return vn(px,py)*0.5+vn(px*2.03+17.3,py*2.03+5.1)*0.3+vn(px*4.1+3.7,py*4.1+29.2)*0.2;}
function rgbS(c,a){return'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+a+')';}
var tint=[246+9*warm,243-60*warm,232-124*warm],bright=o.bright===undefined?1-0.2*warm:o.bright;
var hz=o.hazeCol||[tint[0]*0.8,tint[1]*0.68,tint[2]*0.66],flat=1-0.045*(1-alt);
var M=ctx.getTransform?ctx.getTransform():null,sc=M?Math.hypot(M.a,M.b)||1:1;
if(o.glow!==false){
var ht=[tint[0]+(196-tint[0])*0.5*(1-warm),tint[1]+(210-tint[1])*0.5*(1-warm),tint[2]+(240-tint[2])*0.5*(1-warm)];
var gA=0.16+0.3*haze,gR=r*(2+2.6*haze),g1=ctx.createRadialGradient(x,y,r*0.92,x,y,gR);
g1.addColorStop(0,rgbS(ht,gA));g1.addColorStop(0.3,rgbS(ht,gA*0.38));g1.addColorStop(1,rgbS(ht,0));
ctx.fillStyle=g1;ctx.fillRect(x-gR,y-gR,gR*2,gR*2);
var wR=r*(6+5*haze),g2=ctx.createRadialGradient(x,y,r,x,y,wR);g2.addColorStop(0,rgbS(ht,0.06+0.12*haze));g2.addColorStop(0.4,rgbS(ht,0.02+0.04*haze));g2.addColorStop(1,rgbS(ht,0));
ctx.fillStyle=g2;ctx.fillRect(x-wR,y-wR,wR*2,wR*2);
}
var DEG=180/Math.PI,rp=Math.max(4,r*sc),N=Math.ceil(rp*2+4),h=N/2;
var cv=document.createElement('canvas');cv.width=cv.height=N;
var cx2=cv.getContext('2d'),im=cx2.createImageData(N,N),D=im.data;
var MARE=[[-17,34,18.5,15,1],[-31,45,8,5,0.8],[18,27,11,10.5,0.95],[31,8,14,11,1],[20,4,8,6,0.9],[39,14,6,5,0.85],[4,13,6,4,0.8],[1,2,3.5,3,0.6],
[59,17,9,8,1],[51,-5,10,13,0.9],[34,-15,7,7,0.82],[-17,-21,13,9,0.78],[-23,-10,7,5,0.72],[-39,-24,7,6,0.85],
[-30,8,10,6,0.75],[-8,12,6,4,0.65],[-56,35,13,12,0.95],[-60,15,13,13,1],[-52,0,12,10,0.92],[-62,-10,9,8,0.8],[-41,20,9,10,0.85],[-50,-16,6,5,0.6],
[0,57,40,5.5,0.4],[-32,55,16,5,0.42],[86,13,5,6,0.55],[86,-2,4,5,0.5],[80,57,6,3,0.45],
[24,18,5,4,0.8],[42,-2,5,6,0.75],[28,-7,4,4,0.7]];
var SPOT=[[-11.4,-43.3,1.2,0.22],[-20,9.6,1.4,0.16],[-38,8.1,1,0.13],[-47.5,23.7,0.9,0.3],[46.8,16.1,0.8,0.13],[16,16.3,0.6,0.1],[61,-8.9,1.1,0.08],[-5,-30,0.7,0.06]];
var TONE=[0.8,0.72,1,1.05,1,0.95,0.85,0.7,1.05,0.86,0.8,0.68,0.62,0.92,0.56,0.78,0.72,0.76,0.7,0.62,0.8,0.6,0.62,0.62,0.8,0.78,0.74,1,0.95,0.85];
var nsk=0.4+0.6*cl((rp-20)/90);
function vec(lo,la){lo/=DEG;la/=DEG;return[Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)];}
var TY=vec(-11.4,-43.3),tl=-11.4/DEG,tb=-43.3/DEG,tE=[Math.cos(tl),0,-Math.sin(tl)],tN=[-Math.sin(tb)*Math.sin(tl),Math.cos(tb),-Math.sin(tb)*Math.cos(tl)];
var RAYB=[],RW=[],i,k;
var RL=[];
for(k=0;k<11;k++){RAYB.push(k/11*Math.PI*2+(hs(k,3)-0.5)*0.5);RW.push(0.03+hs(k,7)*0.06);RL.push(0.25+Math.pow(hs(k,11),2)*0.9);}
var con=(0.38-0.1*haze)*(1-0.45*warm),ct=Math.cos(tilt),st=Math.sin(tilt);
var PH=o.ph&&o.ph.k<0.995?o.ph:null,cz=0,sz=0;if(PH){cz=2*PH.k-1;sz=Math.sqrt(Math.max(0,1-cz*cz));}   // (the way to the sun, seen from the moon: at night it is below, to the west of a growing moon, to the east of a waning one)
for(var j=0;j<N;j++)for(i=0;i<N;i++){
var u=(i+0.5-h)/rp,v=(j+0.5-h)/rp,sy=-v,rho=Math.hypot(u,v);
if(rho>1+1.5/rp)continue;
var a=u*ct+sy*st,b=-u*st+sy*ct,rr=Math.hypot(a,b);if(rr>1){a/=rr;b/=rr;}
var z=Math.sqrt(Math.max(0,1-a*a-b*b)),la=Math.asin(b)*DEG,lo=Math.atan2(a,z)*DEG,m=0;
var wlo=lo+(fb(lo*0.05+11,la*0.05)-0.5)*11,wla=la+(fb(lo*0.05,la*0.05+23)-0.5)*8,fm=0,tS=0,tW=0;
for(k=0;k<MARE.length;k++){
var R=MARE[k],dx=(wlo-R[0])*Math.cos(R[1]/DEG),dy=wla-R[1];if(Math.abs(dx)>R[2]*2.6||Math.abs(dy)>R[3]*2.6)continue;
var d2=(dx*dx)/(R[2]*R[2])+(dy*dy)/(R[3]*R[3]),g0=Math.exp(-d2*1.05);fm=1-(1-fm)*(1-g0*R[4]);tS+=g0*TONE[k];tW+=g0;
}
fm*=1-0.85*Math.exp(-Math.pow((lo-3)/4.5,2)-Math.pow((la-34)/10,2));
var tn=tW>0?tS/tW:0.8,cp=0;
for(k=0;k<2;k++){var Cq=k?[-38,8.1,5]:[-20,9.6,8],ex=(lo-Cq[0])*Math.cos(Cq[1]/DEG),ey=la-Cq[1],dd=Math.hypot(ex,ey);if(dd<Cq[2]*4)cp+=Math.exp(-dd/Cq[2])*(0.3+0.7*ss(0.45,0.8,vn(Math.atan2(ey,ex)*4+k*9,dd*0.12+k)));}
m=ss(0.22,0.7,fm+((fb(lo*0.16+7,la*0.16)-0.5)*0.26+(fb(lo*0.7+3,la*0.7+9)-0.5)*0.16)*nsk)*(0.4+0.6*tn)*(0.8+0.32*fb(lo*0.2+50,la*0.2))*(1-0.45*Math.min(1,cp));
var hm=(fb(lo*0.3+40,la*0.3)-0.5)*0.13+(vn(lo*1.4,la*1.4)-0.5)*0.06+(vn(lo*4,la*4)-0.5)*0.03;
var p=[a,b,z],cd=p[0]*TY[0]+p[1]*TY[1]+p[2]*TY[2],dt=Math.acos(Math.max(-1,Math.min(1,cd))),ray=0;
if(dt<1.3){
var q=[p[0]-TY[0]*cd,p[1]-TY[1]*cd,p[2]-TY[2]*cd],be=Math.atan2(q[0]*tN[0]+q[1]*tN[1]+q[2]*tN[2],q[0]*tE[0]+q[1]*tE[1]+q[2]*tE[2]);
for(k=0;k<RAYB.length;k++){var db=Math.abs(be-RAYB[k]-(vn(dt*4,k*3.7)-0.5)*0.06);db=Math.min(db,Math.PI*2-db);ray+=Math.exp(-Math.pow(db/(RW[k]*(1+dt)),2))*ss(0.25,0.65,vn(dt*11+k*7.1,k*2.3))*Math.exp(-dt/RL[k]);}
ray=ray*ss(0.03,0.09,dt)+Math.exp(-Math.pow(dt/0.07,2))*0.25;
}
var sp=0;
for(k=0;k<SPOT.length;k++){var S=SPOT[k],sx2=(lo-S[0])*Math.cos(S[1]/DEG),sy2=la-S[1];sp+=Math.exp(-(sx2*sx2+sy2*sy2)/(S[2]*S[2]))*S[3]+Math.exp(-(sx2*sx2+sy2*sy2)/(S[2]*S[2]*16))*S[3]*0.12;}
var L=(1-con*m+hm*(1-0.5*m)*(1-0.4*haze)+ray*0.075+sp)*(0.86+0.14*Math.pow(z,0.4))*bright;
var mb=m*(1-warm*0.7),col=[tint[0]*L*(1-0.05*mb),tint[1]*L*(1-0.025*mb),tint[2]*L*(1+0.035*mb*(tn-0.6)*2.5)];
var lowF=ss(0.05,1.05,v)*haze*(1-alt),al=cl((1-rho)*rp+0.5)*(1-lowF*0.16);
col=[(col[0]+(hz[0]-col[0])*lowF*0.4)*(1-0.08*lowF),(col[1]+(hz[1]-col[1])*lowF*0.4)*(1-0.16*lowF),(col[2]+(hz[2]-col[2])*lowF*0.4)*(1-0.24*lowF)];
if(PH){var u9=u,v9=sy;if(rho>1){u9/=rho;v9/=rho;}var ds=(PH.wax?0.85:-0.85)*sz*u9-0.527*sz*v9+cz*Math.sqrt(Math.max(0,1-u9*u9-v9*v9)),lt9=ss(-0.03,0.09,ds)*(0.42+0.58*Math.pow(cl(ds*1.5),0.5)),es=0.05+0.05*(1-PH.k);col=[col[0]*lt9+118*(1-lt9),col[1]*lt9+136*(1-lt9),col[2]*lt9+176*(1-lt9)];al*=es+(1-es)*Math.pow(lt9,0.8);}   // (the rest of it, by the earth's light, hardly there)
var o4=(j*N+i)*4;D[o4]=Math.min(255,col[0]);D[o4+1]=Math.min(255,col[1]);D[o4+2]=Math.min(255,col[2]);D[o4+3]=al*255;
}
cx2.putImageData(im,0,0);
var smo=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=true;
ctx.drawImage(cv,x-h/sc,y-h/sc*flat,N/sc,N/sc*flat);
ctx.imageSmoothingEnabled=smo;
}
function moonCrisp(gc,obj,M,KS,repaint){
var x0=Math.max(0,Math.floor((M.x-M.r)*KS)-3),y0=Math.max(0,Math.floor((M.y-M.r)*KS)-3);
var x1=Math.min(gc.width,Math.ceil((M.x+M.r)*KS)+3),y1=Math.min(gc.height,Math.ceil((M.y+M.r)*KS)+3),w=x1-x0,h=y1-y0,i;
if(w<3||h<3)return null;
var kc=mkCanvas(w,h),kx=kc.getContext('2d');
kx.setTransform(KS,0,0,KS,-x0,-y0);repaint(kx);
kx.setTransform(1,0,0,1,0,0);
var id=kx.getImageData(0,0,w,h),d=id.data;
for(i=0;i<d.length;i+=4){var e=Math.abs(d[i]-255)+d[i+1]+Math.abs(d[i+2]-255);d[i]=d[i+1]=d[i+2]=255;d[i+3]=255*Math.max(0,1-e/260);}
kx.putImageData(id,0,0);
var mc2=mkCanvas(w,h),mx2=mc2.getContext('2d');mx2.setTransform(KS,0,0,KS,-x0,-y0);
paintFullMoon(mx2,M.x,M.y,M.r,Object.assign({},M.o,{glow:false}));
mx2.setTransform(1,0,0,1,0,0);mx2.globalCompositeOperation='destination-in';mx2.drawImage(kc,0,0);
mx2.globalCompositeOperation='destination-out';mx2.drawImage(gc,x0,y0,w,h,0,0,w,h);mx2.drawImage(obj,x0,y0,w,h,0,0,w,h);
kc.width=kc.height=0;
return{c:mc2,x:x0,y:y0,M:M};
}
// The last touch of a painting (garden and town): a gentle S-curve for depth, warmer light and cooler shade (split
// toning), and a little more color. L.tone = {c: contrast, sat, warm: RGB added to the brightest, cool: to the darkest};
// eased under cloud. One pass over the pixels with lookup tables, so it costs a few tens of ms even on a phone.
function toneGrade(ctx,bw,bh,L){
var T=L&&L.tone;if(!T)return;
var oc=L.overcast?Math.min(1,L.overcast):0,c=(T.c||0)*(1-0.6*oc),sat=1+((T.sat||1)-1)*(1-0.7*oc),wk=1-0.7*oc,w=T.warm||[0,0,0],k=T.cool||[0,0,0];
if(c<=0.001&&Math.abs(sat-1)<0.001&&wk<=0)return;
var im;try{im=ctx.getImageData(0,0,bw,bh);}catch(e){return;}
var d=im.data,lut=new Uint8ClampedArray(256),oR=new Float32Array(256),oG=new Float32Array(256),oB=new Float32Array(256),i;
for(i=0;i<256;i++){
var x=i/255,s=x<0.5?0.5*Math.pow(2*x,1+c):1-0.5*Math.pow(2*(1-x),1+c);lut[i]=Math.round(s*255);
var hi=x<0.55?0:(x-0.55)/0.45,lo=x>0.45?0:(0.45-x)/0.45;hi=hi*hi*(3-2*hi);lo=lo*lo*(3-2*lo);
oR[i]=(w[0]*hi+k[0]*lo)*wk;oG[i]=(w[1]*hi+k[1]*lo)*wk;oB[i]=(w[2]*hi+k[2]*lo)*wk;
}
for(i=0;i<d.length;i+=4){
if(d[i+3]===0)continue;
var r=lut[d[i]],g=lut[d[i+1]],b=lut[d[i+2]],y=(r*77+g*150+b*29)>>8;
if(sat!==1){r=y+(r-y)*sat;g=y+(g-y)*sat;b=y+(b-y)*sat;}
d[i]=r+oR[y];d[i+1]=g+oG[y];d[i+2]=b+oB[y];
}
ctx.putImageData(im,0,0);
}
function paintSkyGradient(ctx,top,hor,W,yH,fillH){
var g=ctx.createLinearGradient(0,0,0,yH);g.addColorStop(0,rgb(top));g.addColorStop(0.6,rgb(mixc(top,hor,0.7)));g.addColorStop(1,rgb(hor));ctx.fillStyle=g;ctx.fillRect(0,0,W,fillH);
}
function paintSunGlow(ctx,L,sx,sy,R,W,fillH){
var sg=ctx.createRadialGradient(sx,sy,0,sx,sy,R);sg.addColorStop(0,L.sunGlow);sg.addColorStop(1,'rgba(255,230,200,0)');ctx.fillStyle=sg;ctx.fillRect(0,0,W,fillH);
}
function paintStars(ctx,W,yH){
var sr=mulberry32(5);
for(var i=0;i<190;i++){var x=sr()*W,y=sr()*(yH-30),a=0.25+sr()*0.6,r=0.22+sr()*0.45;if(sr()<0.06){a=0.95;r=0.7;}ctx.fillStyle='rgba(230,236,255,'+a*clamp(1.15-y/yH)+')';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
}
function paintDuskSun(ctx,sx,sy,r){ctx.fillStyle='rgba(255,214,150,0.9)';ctx.beginPath();ctx.arc(sx,sy,r,0,TAU);ctx.fill();}
function rainSlant(Wd,w){
var x=Wd.x!==undefined?Wd.x:Wd.h/Math.max(0.05,Wd.s);
return x*(0.14+0.32*Math.min(1.2,Wd.s))*(w==='storm'?1.5:w==='typhoon'?2.6:1);
}
function newDrop(g,rng,anywhere,w){
var d=Math.pow(rng(),1.3),heavy=w==='storm'||w==='typhoon'?1.35:1;
return{x:rng()*(g.W+80)-40,y:anywhere?rng()*g.H:-10-rng()*30,d:d,sp:(230+300*d)*heavy,len:(4+8*d+(d>0.93?9:0))*heavy,floor:g.horizonY-10+(g.H-g.horizonY+14)*(0.15+0.85*d)*(0.8+rng()*0.25)};
}
function makeRain(g,rng,w){var out=[],n=w==='rain'?1100:1400;for(var i=0;i<n;i++)out.push(newDrop(g,rng,true,w));return out;}
function stepRain(drops,g,dt,rng,w,slant){
for(var i=0;i<drops.length;i++){
var p=drops[i];p.y+=p.sp*dt;p.x+=p.sp*slant*dt;
if(p.y>p.floor){var q=newDrop(g,rng,false,w);q.x-=slant*(q.floor+20);drops[i]=q;}
}
}
function drawRain(ctx,drops,g,slant,night,part){
var rc=night?[150,166,204]:mixc(g.LIT.skyHor,[240,244,250],0.7),sl=slant,B=[new Path2D(),new Path2D(),new Path2D(),new Path2D()],i;
if(Math.abs(sl)<0.1)sl=sl<0?-0.1:0.1;
for(i=0;i<drops.length;i++){if(part<1&&((i*0.6180339)%1)>part)continue;var p2=drops[i],bi=p2.d<0.35?0:p2.d<0.7?1:p2.d<0.93?2:3;B[bi].moveTo(p2.x,p2.y);B[bi].lineTo(p2.x-sl*p2.len,p2.y-p2.len);}
ctx.lineCap='round';
[[0.24,0.1],[0.28,0.14],[0.34,0.2],[0.42,0.28]].forEach(function(s,k){ctx.strokeStyle=rgb(rc,s[1]*(night?0.7:1));ctx.lineWidth=s[0]/Math.max(0.5,g.ovq||1);ctx.stroke(B[k]);});
ctx.lineCap='butt';
}
function makeBolt(g,rng){
var x=g.W*(0.12+rng()*0.76),y=2+rng()*8,yEnd=(g.ridgeY!==undefined?g.ridgeY:g.horizonY-18)+4+rng()*10,pts=[[x,y]],branches=[];
while(y<yEnd){y+=2.5+rng()*4;x+=(rng()-0.5)*7;pts.push([x,Math.min(y,yEnd)]);if(rng()<0.22){var bx=x,by=y,br=[[bx,by]];for(var k=0;k<4;k++){bx+=(rng()-0.3)*6*(rng()<0.5?-1:1);by+=2+rng()*3;br.push([bx,by]);}branches.push(br);}}
return{pts:pts,branches:branches};
}
function lightningLevel(L,t){var a=t-L.t0;if(a<0||a>0.9)return-1;return a<0.08?1:a<0.16?0.25:a<0.24?0.85:Math.max(0,0.5-(a-0.24)*0.8);}
function drawLightningFlash(ctx,g,L,t){var fl=lightningLevel(L,t);if(fl<0)return false;ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(200,210,255,'+(0.28*fl)+')';ctx.fillRect(0,0,g.W,g.H);ctx.globalCompositeOperation='source-over';return true;}
function drawLightning(ctx,g,L,t){
var fl=lightningLevel(L,t);if(fl<0)return false;
ctx.globalCompositeOperation='lighter';
function line(pts,w,al){ctx.strokeStyle='rgba(235,240,255,'+al+')';ctx.lineWidth=w;ctx.beginPath();pts.forEach(function(p,i){if(i)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});ctx.stroke();}
if(fl>0.2){ctx.lineJoin='round';line(L.bolt.pts,2.4,0.25*fl);line(L.bolt.pts,0.8,0.95*fl);L.bolt.branches.forEach(function(b){line(b,0.5,0.6*fl);});ctx.lineJoin='miter';}
ctx.globalCompositeOperation='source-over';
return true;
}
// a rainbow as it is seen: one continuous spectrum, not stripes. Red at the outer edge, coming in sharply; strongest through
// orange and yellow; green, blue and violet weaker and melting into the sky inside the bow, which is a little brighter (all the
// colours overlap there), with a pale fringe or two of pink and green just inside the violet. Outside it, after a gap of
// darker sky, a faint secondary bow, twice as wide, with its colours reversed. It is made of light, so it is drawn by
// screening it on (it shows best against cloud), and its brightness drifts along the arc as the rain behind it thins and
// thickens. bw: the width of the main band (red to violet); th0, th1: the arc to draw (radians, canvas angles).
function lifeBow(ctx,cx,cy,R,bw,a,seed,th0,th1,op,k2){
var cv=ctx.canvas,W0=cv.width,H0=cv.height,m=ctx.getTransform?ctx.getTransform():null;
var L=document.createElement('canvas');L.width=W0;L.height=H0;var x=L.getContext('2d');
if(m)x.setTransform(m);
var S=[[0,[190,40,40],0],[0.06,[226,56,46],0.5],[0.16,[250,100,56],0.82],[0.28,[255,158,70],0.94],[0.4,[252,218,110],1],[0.52,[178,224,120],0.84],[0.64,[96,204,166],0.68],[0.76,[86,150,234],0.56],[0.88,[126,106,224],0.42],[1,[172,148,228],0.28],
[1.1,[236,206,226],0.16],[1.2,[206,236,214],0.1],[1.3,[238,212,230],0.09],[1.4,[214,236,220],0.06],[1.55,[240,238,244],0.05],[1.75,[244,242,246],0.035]];
var band=function(Rr,w,rev,k){var ri=Rr-w*1.75,ro=Rr+w*0.02;if(rev){ri=Rr-w*1.02;ro=Rr+w*0.75;}
var g=x.createRadialGradient(cx,cy,Math.max(0,ri),cx,cy,ro);
S.forEach(function(s){var r=rev?Rr-w+s[0]*w:Rr-s[0]*w;if(rev&&s[0]>1.2)return;var o=(r-ri)/(ro-ri);if(o<0||o>1)return;g.addColorStop(o,'rgba('+s[1][0]+','+s[1][1]+','+s[1][2]+','+(s[2]*k).toFixed(3)+')');});
if(!rev){g.addColorStop(0,'rgba(244,242,246,0)');}else{g.addColorStop(1,'rgba(172,148,228,0)');g.addColorStop(0,'rgba(190,40,40,0)');}
x.fillStyle=g;x.beginPath();x.arc(cx,cy,ro,th0,th1);x.arc(cx,cy,Math.max(0,ri),th1,th0,true);x.closePath();x.fill();};
band(R,bw,false,1);
var gi=x.createRadialGradient(cx,cy,Math.max(0,R-bw*7),cx,cy,R-bw*1.6);gi.addColorStop(0,'rgba(246,244,248,0)');gi.addColorStop(1,'rgba(246,244,248,0.05)');
x.fillStyle=gi;x.beginPath();x.arc(cx,cy,R-bw*1.6,th0,th1);x.arc(cx,cy,Math.max(0,R-bw*7),th1,th0,true);x.closePath();x.fill();          // the sky brighter inside the bow
band(R*1.19+bw*1.8,bw*1.8,true,k2===undefined?0.3:k2);          // the secondary bow, its colours the other way about
if(x.createConicGradient){var cg=x.createConicGradient(0,cx,cy),N=180;
for(var i=0;i<=N;i++){var th=i/N*Math.PI*2,u=(th-th0)/((th1-th0)||1),e=u<0||u>1?0:Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),0.35),
n=0.5+0.3*Math.sin(th*9.3+seed)+0.2*Math.sin(th*23.7+seed*2.1),v=e*(0.55+0.45*n);cg.addColorStop(i/N,'rgba(0,0,0,'+Math.max(0,Math.min(1,v)).toFixed(3)+')');}
x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';if(m)x.setTransform(m);x.fillStyle=cg;x.fillRect(cx-R*2,cy-R*2,R*4,R*4);}          // brighter and fainter along it, as the rain behind it thickens and thins
ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=Math.min(1,a);ctx.globalCompositeOperation=op||'screen';ctx.drawImage(L,0,0);ctx.restore();
}
// after the rain on a summer day: the rainbow, on the side of the sky away from the sun
function paintRainbow(ctx,W,L,cy,R,a){
var cx=W*(L.sunX>0.5?0.3:0.7);
lifeBow(ctx,cx,cy,R,R*0.085,Math.min(1,a*1.9),3.1+cx*0.01,Math.PI*1.04,Math.PI*1.96,'source-over',0.13);          // (laid on, not screened: low over a bright, hazy horizon light alone would barely show)
}
function ditherSky(ctx,bw,yr){
if(yr<2)return;
try{var id=ctx.getImageData(0,0,bw,yr),d=id.data,sd=22695477,n=d.length,i,r;for(i=0;i<n;i+=4){sd=(Math.imul(sd,1103515245)+12345)|0;r=((sd>>>16)&255)+((sd>>>8)&255)-255;r=r>96?1:r<-96?-1:0;if(r){d[i]+=r;d[i+1]+=r;d[i+2]+=r;}}ctx.putImageData(id,0,0);}catch(e){}
}
var CLOUD_NZ=null;
function cloudNoise(){
if(CLOUD_NZ)return CLOUD_NZ;
var r=mulberry32(4242),V=new Float32Array(256*256);
for(var i=0;i<V.length;i++)V[i]=r();
function n(u,v,P){
var X=Math.floor(u),Y=Math.floor(v),fx=u-X,fy=v-Y,x0=((X%P)+P)%P,x1=(x0+1)%P,y0=Y&255,y1=(Y+1)&255;
var a=V[(y0<<8)|(x0&255)],b=V[(y0<<8)|(x1&255)],c=V[(y1<<8)|(x0&255)],d=V[(y1<<8)|(x1&255)];
fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;
}
function f(u,v,P,oct){var s=0,a=0.5,nrm=0;for(var o=0;o<oct;o++){s+=a*n(u,v+o*37.1,P);nrm+=a;a*=0.5;u*=2;v*=2;P*=2;}return s/nrm;}
CLOUD_NZ={n:n,f:f};return CLOUD_NZ;
}
function cloudLayers(yo,winter,S){
var wx=S.wx||'clear',se=S.season,dusk=S.L.name==='dusk',L=[];
function cu(yb,hm,cov,P,a,sm){L.push({t:'cu',yb:yo+yb,hm:hm,cov:cov,P:P,a:a,sm:sm||0});}
function sc(y0,y1,cov,cell,a,dark,virga){L.push({t:'sc',y0:yo+y0,y1:yo+y1,cov:cov,P:Math.round(S.W*2/cell),vs:cell*0.36,a:a,dark:dark||0,virga:virga||0});}
function hi(t,y0,y1,P,a,s){L.push({t:t,y0:yo+y0,y1:yo+y1,P:P,a:a,s:s||1});}
if(wx==='rain'||wx==='storm'||wx==='typhoon'||wx==='snow'||wx==='blizzard'){
var dk=wx==='storm'||wx==='typhoon'?0.8:wx==='snow'||wx==='blizzard'?0.2:0.55;
if(yo>60)sc(-yo-10,-22,0.96,110,0.82,dk*0.35,0);
sc(-30,22,0.97,70,0.8,dk*0.5,0);
sc(8,36,0.62,34,0.9,dk,wx==='snow'||wx==='blizzard'?0.5:1);
return L;
}
if(wx==='cloudy'){if(yo>60)sc(-yo-10,-24,0.72,96,0.6,0.04,0);sc(-30,16,0.8,56,0.7,0.1,0);cu(20,10,0.6,7,0.95,0.5);cu(31,7,0.65,10,0.9,0.6);return L;}
if(dusk)hi('sk',14,30,4,0.9);
if(se==='summer'){hi('ci',-10,6,5,0.4);cu(8,12,0.5,6,1,0.5);cu(27,18,0.62,5,1,0.8);cu(33,6,0.4,12,0.85,0.7);}
else if(se==='autumn'){hi('cc',-10,20,5,0.65);cu(27,9,0.48,7,0.95,0.7);}
else if(se==='spring'){sc(-10,10,0.4,60,0.4,0);cu(25,12,0.6,6,0.9,0.7);cu(32,6,0.45,11,0.8,0.6);hi('ci',-10,2,5,0.3);}
else{hi('ci',-10,14,5,0.5);sc(12,26,0.42,48,0.55,0);cu(28,7,0.45,9,0.85,0.5);}
var up=yo-36,tp=-yo;
if(up>24){
if(se==='summer'){hi('ci',tp+4,tp+up*0.4,4,0.42);if(!dusk)cu(-38,Math.min(48,up*0.55),0.42,3,1,0.6);}
else if(se==='autumn'){hi('ci',tp+2,tp+up*0.3,4,0.45);hi('cc',tp+up*0.2,-34,4,1,4);}
else if(se==='spring'){sc(tp+8,tp+up*0.55,0.3,120,0.28,0);hi('ci',tp+up*0.4,-30,4,0.3);cu(-40,Math.min(22,up*0.3),0.4,4,0.85,0.7);}
else{hi('ci',tp+4,tp+up*0.6,4,0.72);cu(-44,Math.min(16,up*0.25),0.36,5,0.85,0.5);}
}
return L;
}
function paintCloudsS(ctx,yo,night,dusk,spanW,S){
spanW=spanW||S.W;
var T=ctx.getTransform?ctx.getTransform():{a:2},sc0=Math.abs(T.a)||2,r=Math.min(0.95,sc0),L=S.L,morning=L.name==='morning',winter=!!S.snow,wx=S.wx||'clear',ov=wx!=='clear';
var yH=100+yo,HH=Math.min(S.H*0.62,yH+6),pw=Math.max(2,Math.round(spanW*r)),ph=Math.max(2,Math.round(HH*r)),NZc=cloudNoise(),nf=NZc.f,nn=NZc.n;
var layers=cloudLayers(yo,winter,S);
var lit=night?[124,132,156]:dusk?[255,190,124]:morning?[255,244,232]:[255,253,247];
var mid=night?[64,70,92]:dusk?[232,158,136]:morning?[226,222,232]:[232,234,240];
var shd=night?[36,42,60]:dusk?[118,104,150]:morning?[162,164,188]:winter?[162,170,186]:[168,178,200];
var bas=night?[28,32,48]:dusk?[96,86,132]:morning?[138,140,166]:[140,150,174];
if(ov){var gk=night?0.3:0.75;lit=mixc(lit,[226,230,236],gk*0.75);mid=mixc(mid,[184,188,196],gk);shd=mixc(shd,[118,124,138],gk);bas=mixc(bas,[92,98,112],gk);}
var hz=mixc(L.skyHor,L.haze,0.5),aK=night?0.7:1;
var sunX=night?0.43:L.sunX,lx=(sunX<0.5?-1:1)*(dusk?0.92:0.5),ly=dusk?0.38:night?-0.6:morning?-0.5:-0.86,ll=Math.hypot(lx,ly);lx/=ll;ly/=ll;
function tone(br,base){
var c=br<0.5?mixc(shd,mid,br*2):mixc(mid,lit,(br-0.5)*2);
return base>0?mixc(c,bas,base):c;
}
var img=new ImageData(pw,ph),D=img.data,i,j;
function put(k4,c0,d){var ea=D[k4+3]/255,na=d+ea*(1-d);if(na<=0)return;D[k4]=(c0[0]*d+D[k4]*ea*(1-d))/na;D[k4+1]=(c0[1]*d+D[k4+1]*ea*(1-d))/na;D[k4+2]=(c0[2]*d+D[k4+2]*ea*(1-d))/na;D[k4+3]=na*255;}
for(var li=0;li<layers.length;li++){
var Ly=layers[li],yA,yB;
if(Ly.t==='cu'){yA=Ly.yb-Ly.hm*1.9;yB=Ly.yb+Ly.hm*0.35;}else{yA=Ly.y0-8;yB=Ly.y1+(Ly.virga?30:8);}
var j0=Math.max(0,Math.floor(yA*r)),j1=Math.min(ph,Math.ceil(yB*r));
if(j1<=j0)continue;
if(Ly.t==='cu'){
var Ac=new Float32Array(pw),Tc=new Float32Array(pw);
for(i=0;i<pw;i++){var u0=(i+0.5)/r/spanW,m=nf(u0*Ly.P,3.3+Ly.yb*0.13,Ly.P,3),fr=Ly.sm?nf(u0*Ly.P*4,9.1+Ly.yb,Ly.P*4,2):0;
var A=sstep(0.66-Ly.cov*0.3,0.8-Ly.cov*0.3,m),Af=Ly.sm*sstep(0.7,0.8,fr)*0.45*(1-A);Ac[i]=Math.max(A,Af);
var hd=nf(u0*Ly.P*5,7.7+Ly.yb,Ly.P*5,3);Tc[i]=Math.pow(Ac[i],0.5)*(0.35+1.4*sstep(0.2,0.8,hd)*(0.55+0.45*A));}
var hm=Ly.hm,P8=Ly.P*10;
var CF=function(ii,x,y){
var t=(Ly.yb-y)/hm;ii=((ii%pw)+pw)%pw;
if(Ac[ii]<0.02||t<-0.4||t>1.8)return-1;
var bl=nf(x/spanW*P8,y/(hm*0.3),P8,3)-0.5,b2=nf(x/spanW*P8*3,y/(hm*0.1),P8*3,2)-0.5;
return Math.min(Tc[ii]-t+bl*0.6+b2*0.18,(t+0.1+bl*0.22+b2*0.1)*2.6);
};
for(j=j0;j<j1;j++){
var y=(j+0.5)/r,haze=sstep(yo+8,yo+42,y)*0.5,row=j*pw,sx=Math.round(lx*hm*0.22*r),sy=ly*hm*0.22,sx2=Math.round(lx*hm*0.6*r),sy2=ly*hm*0.6;
for(i=0;i<pw;i++){
if(Ac[i]<0.02&&Ac[(i+pw-3)%pw]<0.02&&Ac[(i+3)%pw]<0.02)continue;
var x=(i+0.5)/r,f=CF(i,x,y);if(f<=-0.02)continue;
var tt=clamp((Ly.yb-y)/hm),w=lerp(0.4,0.16,sstep(0.25,1,tt)),d=sstep(-0.04,w,f);if(d<0.01)continue;
var o1=Math.max(0,CF(i+sx,x+lx*hm*0.22,y+sy)),o2=Math.max(0,CF(i+sx2,x+lx*hm*0.6,y+sy2));
var br=Math.exp(-(o1*2.2+o2*1.4))*0.78+tt*0.28;
if(dusk)br=Math.max(br*0.72,(1-sstep(0,0.45,tt))*0.82*Math.exp(-o2*1.2));
if(night)br=br*0.7+(1-d)*0.35;
var base=(1-sstep(0,0.28,tt))*(dusk?0.15:0.5)*(1-br*0.6);
put((row+i)*4,haze>0?mixc(tone(clamp(br),base),hz,haze):tone(clamp(br),base),Math.pow(d,0.9)*Ly.a*aK*(1-haze*0.4));
}
}
continue;
}
for(j=j0;j<j1;j++){
var y2=(j+0.5)/r,haze2=sstep(yo+8,yo+42,y2)*0.5,row2=j*pw;
for(i=0;i<pw;i++){
var x2=(i+0.5)/r,u=x2/spanW,d2=0,c0;
if(Ly.t==='sc'){
var bot=Ly.y1+(nf(u*Math.max(1,Math.round(Ly.P*0.6)),5.5+Ly.y1,Math.max(1,Math.round(Ly.P*0.6)),3)-0.5)*18;
var env=sstep(Ly.y0-8,Ly.y0+10,y2)*(1-sstep(bot-9,bot+1,y2));
var vg=0;
if(Ly.virga&&y2>bot-6){var vm=sstep(0.45,0.7,nf(u*Math.max(1,Math.round(Ly.P*0.35)),1.7,Math.max(1,Math.round(Ly.P*0.35)),2));vg=vm*Ly.virga*(1-sstep(bot-2,bot+26,y2))*(0.55+0.45*nn(u*Ly.P*6,y2/40,Ly.P*6))*0.5;}
if(env<0.01&&vg<0.01)continue;
var wu=u*Ly.P+(nf(u*Math.max(1,Math.round(Ly.P*0.5)),y2/(Ly.vs*3),Math.max(1,Math.round(Ly.P*0.5)),2)-0.5)*1.6;
var lump=function(yy){return nf(wu,yy/Ly.vs,Ly.P,4);};
var n0=lump(y2),thr=0.62-Ly.cov*0.42;
var dd=sstep(thr,thr+0.22,n0)*env;
if(dd>0.01){
var a1=sstep(thr,thr+0.22,lump(y2-Ly.vs*0.35)),a2=sstep(thr,thr+0.22,lump(y2-Ly.vs*0.9));
var br2=Math.exp(-(a1*0.9+a2*0.6))*0.95+0.12-Ly.dark*0.3,bs=sstep(bot-16,bot,y2)*(0.35+Ly.dark*0.5);
if(dusk)br2=Math.max(br2,sstep(bot-10,bot,y2)*0.7);
c0=tone(clamp(br2),clamp(bs+Ly.dark*0.25));d2=dd*Ly.a;
}else c0=null;
if(vg>0.01){var cv=mixc(tone(0.35,0.5),hz,0.35);if(c0){c0=mixc(cv,c0,d2/(d2+vg));d2=Math.max(d2,vg);}else{c0=cv;d2=vg;}}
if(!c0||d2<0.01)continue;
}else if(Ly.t==='cc'){
var band=sstep(0.5,0.7,nf(u*Ly.P,y2/22,Ly.P,3))*(1-sstep(Ly.y1-14,Ly.y1,y2));if(band<0.01)continue;
var ps=(1+(y2-Ly.y0)/60)/Ly.s,sk=x2+y2*0.9,fl=nn(sk/spanW*Math.round(300*ps),y2/1.9*ps,Math.round(300*ps))*0.7+nn(sk/spanW*600/Ly.s,(y2+9)/Ly.s,Math.round(600/Ly.s))*0.3;
d2=sstep(0.5,0.82,fl)*band*(0.6+0.4*sstep(0.4,0.8,nf(u*Ly.P*3,y2/8,Ly.P*3,2)));if(d2<0.01)continue;
c0=tone(0.55+fl*0.45,0);d2*=Ly.a*0.8;
}else if(Ly.t==='sk'){
var mk=sstep(0.5,0.75,nf(u*Ly.P,4.4,Ly.P,2))*sstep(Ly.y0-4,Ly.y0+3,y2)*(1-sstep(Ly.y1-5,Ly.y1,y2));if(mk<0.01)continue;
var stv=nf(u*Ly.P*12,y2/1.6,Ly.P*12,3);d2=sstep(0.55,0.78,stv)*mk;if(d2<0.01)continue;
var nearSun=Math.exp(-Math.pow((u*2%1)-sunX,2)*8);c0=mixc(mixc(mid,lit,0.6),[255,226,170],nearSun*0.6);d2*=Ly.a;
}else{
var bnd=sstep(0.52,0.72,nf(u*Ly.P,y2/18,Ly.P,2))*(1-sstep(Ly.y1-14,Ly.y1,y2))*sstep(Ly.y0,Ly.y0+6,y2+10);if(bnd<0.01)continue;
var sx3=x2-y2*2.2;d2=sstep(0.55,0.82,nf(sx3/spanW*Ly.P*4,y2/1.8,Ly.P*4,3))*bnd;if(d2<0.01)continue;
c0=tone(0.85,0);d2*=Ly.a;
}
if(haze2>0){c0=mixc(c0,hz,haze2);d2*=1-haze2*0.4;}
put((row2+i)*4,c0,d2*aK);
}
}
}
var cc=mkCanvas(pw,ph);cc.getContext('2d').putImageData(img,0,0);
ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(cc,0,0,spanW,HH);ctx.restore();
cc.width=cc.height=0;
}
var FW_COLS={red:[255,86,70],gold:[255,196,90],green:[110,236,120],silver:[236,240,255],purple:[190,110,255],blue:[96,150,255],orange:[255,140,50]};
var FW_KEYS=['red','gold','green','silver','purple','blue','orange'];
function makeFireworks(g,rng){return{shells:[],bursts:[],smoke:[],next:1.5+rng()*2,inShow:0,lull:0,flash:0,flashCol:[255,220,180],t:0};}
function fwFloor(g,x){return g.fwFloorAt?g.fwFloorAt(x):g.horizonY;}
function fwLaunch(S,g,rng,kind){
var hy=g.fwSky||g.horizonY,room=clamp((hy-30)/70,0.85,1.5),R=(kind==='small'?13+rng()*6:kind==='senrin'?22:26+rng()*16)*room*(g.fwScale||1),M=g.fwMoon,AV=g.fwAvoid||[],LP=g.fwLaunch;
var best=null,bs=-1e9,lo=6+R*0.75,kHi=kind==='yanagi'?1.1:0.7;
for(var k=0;k<28;k++){
var x=LP&&LP.length?clamp(LP[(rng()*LP.length)|0].x+(rng()-0.5)*g.W*0.3,g.W*0.08,g.W*0.92):g.W*(0.08+rng()*0.84);
var hi=Math.max(lo+4,fwFloor(g,x)-18-R*kHi),y=lo+rng()*(hi-lo),s=0,drop=R*(kind==='yanagi'?1.25:0.9);
if(g.skyOpen)for(var a=0;a<8;a++)s+=g.skyOpen(x+Math.cos(a*0.785)*R*0.8,y+Math.sin(a*0.785)*R*0.7)+g.skyOpen(x,y)*0.5;else s=4;
s*=3;if(M){var dm=Math.hypot(x-M.x,y-M.y),need=R*0.85+M.r*1.8+6;if(dm<need)s-=60*(1-dm/need)+20;s+=Math.min(1,Math.abs(x-M.x)/(g.W*0.35))*4;}
for(var j=0;j<AV.length;j++)if(x+R>AV[j].x0&&x-R<AV[j].x1&&y+drop>AV[j].top)s-=40;
if(s>bs){bs=s;best=[x,y];}
}
var base=fwFloor(g,best[0])-6,x0=best[0],y0=base,c1=FW_KEYS[(rng()*FW_KEYS.length)|0],c2=FW_KEYS[(rng()*FW_KEYS.length)|0];if(c2===c1)c2=FW_KEYS[(FW_KEYS.indexOf(c1)+2)%FW_KEYS.length];
if(LP&&LP.length){var nb=LP[0];LP.forEach(function(q){if(Math.abs(q.x-best[0])<Math.abs(nb.x-best[0]))nb=q;});x0=nb.x;y0=nb.y;}
S.shells.push({x:x0,y:y0,x0:x0,y0:y0,x1:best[0],y1:best[1],t0:S.t,dur:1.0+rng()*0.6,kind:kind,R:R,col:c1,col2:c2,drift:(rng()-0.5)*6});
}
function fwBurst(S,sh,rng,cue,g){
var k=sh.kind,n=k==='kiku'?90:k==='botan'?80:k==='yanagi'?60:k==='senrin'?0:36,R=k==='senrin'?0:sh.R||24,stars=[];
for(var i=0;i<n;i++){var a=rng()*TAU,ph=Math.acos(2*rng()-1),r=Math.sin(ph);stars.push({vx:Math.cos(a)*r,vy:Math.sin(a)*r});}
var b={x:sh.x,y:sh.y,t0:S.t,kind:k,col:k==='yanagi'?'gold':sh.col,col2:sh.col2,R:R,stars:stars,life:k==='yanagi'?3.6:k==='kiku'?2.4:k==='botan'?1.7:1.4};
if(k==='senrin'){b.subs=[];for(var j=0;j<11;j++)b.subs.push({dx:(rng()-0.5)*(sh.R||22)*1.6,dy:(rng()-0.5)*(sh.R||22)*1.1,t:0.35+rng()*0.6,col:FW_KEYS[(rng()*5)|0]});b.life=2.0;}
S.bursts.push(b);
var size=k==='small'?0.35:k==='senrin'?0.6:Math.min(1,R/36);
b.size=size;S.flash=Math.max(S.flash,0.4+size*0.4);S.flashCol=FW_COLS[b.col];
S.smoke.push({x:b.x,y:b.y,r:Math.max(8,R*0.7),t0:S.t,L:10+rng()*6});
var dl=g&&g.fwNear?0.8+(1-size)*0.6+rng()*0.6:2+rng()*2;
cue('firework',{delay:Math.round(dl*100)/100,size:Math.round(size*100)/100,kind:k});
}
function stepFireworks(S,g,dt,rng,cue,finale){
S.t+=dt;S.flash=Math.max(0,S.flash-dt*4);
if(S.t>S.next){
if(finale){
var kinds=['kiku','botan','small','botan','kiku','yanagi'];
fwLaunch(S,g,rng,kinds[(rng()*kinds.length)|0]);S.next=S.t+0.12+rng()*0.3;
}else{
var r=rng(),kind=r<0.34?'kiku':r<0.58?'botan':r<0.78?'yanagi':r<0.87?'senrin':'small';
fwLaunch(S,g,rng,kind);if(rng()<0.3)fwLaunch(S,g,rng,rng()<0.5?'small':'kiku');
S.inShow++;
if(S.inShow>9+rng()*6){S.inShow=0;S.next=S.t+4+rng()*4;}
else S.next=S.t+0.6+rng()*1.5;
}
}
var Wd=g.wind||{x:1,y:0,s:0.4},wx=Wd.x!==undefined?Wd.x:Wd.h/Math.max(0.05,Wd.s||0.4),wy=Wd.y!==undefined?Wd.y:0;
for(var i=S.shells.length-1;i>=0;i--){var sh=S.shells[i],u=(S.t-sh.t0)/sh.dur;if(u>=1){sh.x=sh.x1+sh.drift*(S.t-sh.t0);sh.y=sh.y1;fwBurst(S,sh,rng,cue,g);S.shells.splice(i,1);continue;}var e=1-Math.pow(1-u,2);sh.y=lerp(sh.y0,sh.y1,e);sh.x=lerp(sh.x0,sh.x1,e)+sh.drift*(S.t-sh.t0);}
S.bursts=S.bursts.filter(function(b){return S.t-b.t0<b.life+0.4;});
S.smoke.forEach(function(s){s.x+=wx*(3+9*Wd.s)*dt;s.y+=wy*2*dt-0.4*dt;s.r+=1.6*dt;});
S.smoke=S.smoke.filter(function(s){return S.t-s.t0<s.L;});
}
function fwStarPos(b,s,t,R,grav){var ex=1-Math.exp(-t*3.2);return[b.x+s.vx*R*ex,b.y+s.vy*R*ex*0.95+grav*t*t];}
function drawFireworks(sky,S,g){
var i,ln=lightName(g.LIT),night=ln==='night',dayK=night?1:ln==='dusk'?(g.fwDusk||0.8):0.45;
var sm=tintedSprite(night?[70,66,72]:[200,196,196]);
S.smoke.forEach(function(s){var a=(S.t-s.t0)/s.L;stamp(sky,sm,s.x,s.y,s.r,s.r*0.6,(0.22+0.25*S.flash)*Math.sin(Math.min(1,a*4)*Math.PI/2)*(1-a));});
sky.globalAlpha=1;
if(S.flash>0.01){sky.fillStyle=rgb(mixc(S.flashCol,[255,236,200],0.6),0.035*S.flash*dayK);sky.fillRect(0,0,g.W,g.H);}
sky.globalCompositeOperation='lighter';sky.lineCap='round';
var spr=sprite('spark');
for(i=0;i<S.shells.length;i++){
var sh=S.shells[i],dx=sh.x1-sh.x0,dl=Math.max(1,Math.hypot(dx,sh.y0-sh.y1));stamp(sky,spr,sh.x,sh.y,2.2,0,0.9*dayK);
sky.strokeStyle='rgba(255,214,150,'+(0.45*dayK)+')';sky.lineWidth=0.6;sky.beginPath();sky.moveTo(sh.x,sh.y);sky.lineTo(sh.x-(sh.drift*0.1+dx*9/dl),sh.y+9*(sh.y0-sh.y1)/dl);sky.stroke();
}
var NL=4,trails={},heads={},halos={},cores=new Path2D();
FW_KEYS.forEach(function(k){trails[k]=[];heads[k]=[];for(var l=0;l<NL;l++){trails[k].push(new Path2D());heads[k].push(new Path2D());}halos[k]=new Path2D();});
var ks=g.KS||3,px1=1/ks,SZ=g.fwStar||1;
for(i=0;i<S.bursts.length;i++){
var b=S.bursts[i],t=S.t-b.t0,life=b.life;
if(t<0.15)stamp(sky,spr,b.x,b.y,Math.min(5,(b.R||16)*0.15),0,(1-t/0.15)*0.7*dayK);
if(b.subs){b.subs.forEach(function(s2){var tt=t-s2.t;if(tt<0||tt>0.9)return;var al2=1-tt/0.9,lv2=Math.min(NL-1,Math.floor(al2*NL));for(var q=0;q<12;q++){var a=q/12*TAU,ex=(1-Math.exp(-tt*5))*7,hx=b.x+s2.dx+Math.cos(a)*ex,hy=b.y+s2.dy+Math.sin(a)*ex+tt*tt*6;var tx0=Math.max(0,tt-0.25),ex0=(1-Math.exp(-tx0*5))*7,txx=b.x+s2.dx+Math.cos(a)*ex0,tyy=b.y+s2.dy+Math.sin(a)*ex0+tx0*tx0*6;trails[s2.col][Math.max(0,lv2-1)].moveTo(hx,hy);trails[s2.col][Math.max(0,lv2-1)].lineTo(txx,tyy);heads[s2.col][lv2].moveTo(hx+0.35*SZ,hy);heads[s2.col][lv2].arc(hx,hy,0.35*SZ,0,TAU);if(al2>0.5){cores.moveTo(hx+0.2,hy);cores.arc(hx,hy,Math.max(px1,0.2),0,TAU);}}});continue;}
var fade=clamp(1-t/life),grav=b.kind==='yanagi'?9:5,col=b.kind==='kiku'&&t>life*0.55?b.col2:b.col;
if(fade<=0)continue;
var yan=b.kind==='yanagi',tl=yan?Math.min(1.6,t):b.kind==='botan'||b.kind==='small'?Math.min(0.5,t)*(0.45+0.55*fade):Math.min(0.45,t)*(0.6+0.4*fade),M=yan?7:4,hr=(yan?0.26:0.34)*SZ;
for(var s=0;s<b.stars.length;s++){
var st=b.stars[s],p1=fwStarPos(b,st,t,b.R,grav);
if(b.kind==='small'&&((s+Math.floor(t*20))%3===0))continue;
var prev=p1;
for(var m=1;m<=M;m++){var q=fwStarPos(b,st,Math.max(0,t-tl*m/M),b.R,grav),lvm=Math.max(0,Math.min(NL-1,Math.floor(fade*NL*(1-(m-0.5)/M)*(yan?1:1.1))));trails[yan&&m>2?'gold':col][lvm].moveTo(prev[0],prev[1]);trails[yan&&m>2?'gold':col][lvm].lineTo(q[0],q[1]);prev=q;}
if(yan&&(s+Math.floor(t*14))%3)continue;
var lv=Math.min(NL-1,Math.floor(fade*NL));heads[col][lv].moveTo(p1[0]+hr*1.7,p1[1]);heads[col][lv].arc(p1[0],p1[1],hr*1.7,0,TAU);
if(fade>0.35){halos[col].moveTo(p1[0]+hr*4.5,p1[1]);halos[col].arc(p1[0],p1[1],hr*4.5,0,TAU);cores.moveTo(p1[0]+hr,p1[1]);cores.arc(p1[0],p1[1],Math.max(px1*0.8,hr),0,TAU);}
}
}
FW_KEYS.forEach(function(k){
var c=FW_COLS[k],hot=mixc(c,[255,250,236],0.45);
sky.fillStyle=rgb(c,0.1*dayK);sky.fill(halos[k]);
for(var l=0;l<NL;l++){var a=(l+1)/NL;sky.strokeStyle=rgb(l===NL-1?hot:c,a*a*0.85*dayK);sky.lineWidth=Math.max(px1,0.32*SZ);sky.stroke(trails[k][l]);sky.fillStyle=rgb(hot,a*0.8*dayK);sky.fill(heads[k][l]);}
});
sky.fillStyle='rgba(255,253,246,'+(0.95*dayK)+')';sky.fill(cores);
sky.globalCompositeOperation='source-over';sky.globalAlpha=1;sky.lineCap='butt';
}
function drawFireworkPond(ctx,S,g){
if(!S||S.flash<0.02)return;
ctx.globalCompositeOperation='lighter';ctx.fillStyle=rgb(S.flashCol,0.16*S.flash);ctx.fillRect(0,0,g.W,g.H);ctx.globalCompositeOperation='source-over';
}
function drawFireworkReflections(ctx,S,g,t){
ctx.globalCompositeOperation='lighter';
for(var i=0;i<S.bursts.length;i++){
var b=S.bursts[i],a=S.t-b.t0;if(a<0||a>2.2||!b.R)continue;
var f=clamp(1-a/2.2)*(b.size||0.6),spc=tintedSprite(FW_COLS[b.col]);
for(var k=0;k<16;k++){var yy=lerp(g.horizonY+12,g.H,k/15)+Math.sin(t*2+k)*2,w=(6+k*1.2+Math.sin(t*3+k*1.7)*2)*(0.6+b.R/60);stamp(ctx,spc,b.x+Math.sin(t*1.3+k)*2,yy,w,1.6,0.5*f);}
}
ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
function paintFireworkHaze(ctx,yo,W){
ctx.save();var g=ctx.createLinearGradient(0,yo+4,0,yo+60);g.addColorStop(0,'rgba(120,110,120,0)');g.addColorStop(0.6,'rgba(120,110,120,0.12)');g.addColorStop(1,'rgba(120,110,120,0)');ctx.fillStyle=g;ctx.fillRect(0,yo,W,60);ctx.restore();
}
var WORLD={};
WORLD.garden=function(host){
var BENDS,DQ,EVT,F,FW,GLOWS,H,KS,LAY,LIT,LX,LZ,MODE,P,SEA,SKYM,SPR,W,WL,drawPagoda,drawRidgeTemple,hYo,lightTint,pagodaPos,seasonName,sprite,stamp,tintedSprite,tmpCanvas;
function pull(){var s=host();BENDS=s.BENDS;DQ=s.DQ;EVT=s.EVT;F=s.F;FW=s.FW;GLOWS=s.GLOWS;H=s.H;KS=s.KS;LAY=s.LAY;LIT=s.LIT;LX=s.LX;LZ=s.LZ;MODE=s.MODE;P=s.P;SEA=s.SEA;SKYM=s.SKYM;SPR=s.SPR;W=s.W;WL=s.WL;drawPagoda=s.drawPagoda;drawRidgeTemple=s.drawRidgeTemple;hYo=s.hYo;lightTint=s.lightTint;pagodaPos=s.pagodaPos;seasonName=s.seasonName;sprite=s.sprite;stamp=s.stamp;tintedSprite=s.tintedSprite;tmpCanvas=s.tmpCanvas;}
function paintBackdrop(ctx){
var rng=mulberry32(301),L=LIT,yo=hYo(),night=L.id==='night',dayMoonP=null;
MOONCUT=null;
var top=mixc(L.skyTop,SEA.sky,night?0:0.25),hor=L.skyHor;
var yH=130+yo;
paintSkyGradient(ctx,top,hor,W,yH,yH+20);
var sx=W*L.sunX,sy=yo+140*L.sunY;
paintSunGlow(ctx,L,sx,sy,260,W,yH+20);
if(night&&!(L.overcast>0.5)){
paintStars(ctx,W,yH);
var mph=L.mph,ms=EVT==='tsukimi'||mph&&!mph.on?null:moonSpot(yo,9,6,false),gk=mph?0.1+0.9*mph.k:1,mx=ms?ms.x:0,my=ms?ms.y:0,mr=ms?ms.r:0;
var mg=ctx.createRadialGradient(mx,my,mr*0.5,mx,my,mr*6);if(mr&&mph&&mph.k<0.99&&!MOONKEY){ctx.save();ctx.beginPath();ctx.arc(mx,my,mr*1.01,0,TAU);ctx.clip();paintSkyGradient(ctx,top,hor,W,yH,yH+20);paintSunGlow(ctx,L,sx,sy,260,W,yH+20);ctx.restore();}   // (no star shines through its dark side)
mg.addColorStop(0,'rgba(220,230,255,'+(0.35*gk).toFixed(3)+')');mg.addColorStop(1,'rgba(200,215,255,0)');ctx.fillStyle=mg;ctx.fillRect(mx-mr*6,my-mr*6,mr*12,mr*12);
var dmo={warmth:0.05,haze:0.2,alt:0.9,tilt:0.1,glow:false,sglow:0.55,ph:mph||undefined};
if(mr&&MOONKEY){ctx.fillStyle='rgb(255,0,255)';ctx.beginPath();ctx.arc(mx,my,mr+0.3,0,TAU);ctx.fill();}
else if(mr){
paintFullMoon(ctx,mx,my,mr,dmo);
if(MODE==='n')dayMoonP={x:mx,y:my,r:mr,o:dmo};
}
}else if(L.id==='dusk'&&!L.overcast){
paintDuskSun(ctx,sx,sy,8);
}else if(L.nyd){   // (元日: the first sun of the year, coming up from behind the ridge)
var ng=ctx.createRadialGradient(sx,sy,0,sx,sy,34);ng.addColorStop(0,'rgba(255,244,214,0.95)');ng.addColorStop(0.24,'rgba(255,226,170,0.6)');ng.addColorStop(1,'rgba(255,200,140,0)');ctx.fillStyle=ng;ctx.fillRect(sx-34,sy-34,68,68);
ctx.fillStyle='rgb(255,252,238)';ctx.beginPath();ctx.arc(sx,sy,7,0,TAU);ctx.fill();
}
paintClouds(ctx,yo,yH);if(FW&&(night||L.id==='dusk'))paintFireworkHaze(ctx,yo,W);
if(!drawEventMoon(ctx,yo)&&dayMoonP&&!MOONKEY)MOONP=dayMoonP;
var haze=L.haze;
var layers=[{y:25,amp:16,col:[150,160,170],hz:0.6,f:0.012,tree:0.3,cr:0.55},{y:45,amp:14,col:[108,120,108],hz:0.46,f:0.02,tree:0.6,cr:0.85},{y:65,amp:12,col:[92,100,72],hz:0.3,f:0.03,tree:0.85,cr:1.15},{y:87,amp:10,col:[80,84,56],hz:0.16,f:0.045,tree:1,cr:1.45}];
var R0=SEA.id==='winter'&&SEA.snow<0.5?[[112,102,92],[132,120,106],[84,98,84],[66,86,74],[120,110,98],[60,80,70]]:SEA.ridge,clr=1-clamp(L.overcast||0),day0=L.id==='day'||L.id==='morning',hzB=day0?mixc(haze,[150,180,216],0.62*clr):haze,crowns=SEA.id==='spring'?R0.concat([R0[0],R0[1],R0[5],R0[0],R0[1]]):R0,lt=lightTint(1),sgn=Math.sign(L.ls[0])||1;
layers.forEach(function(Ly,li){
var pts=[],step=2;
for(var x2=-10;x2<=W+10;x2+=step)pts.push([x2,yo+Ly.y-Ly.amp*NZ.fbm(x2*Ly.f+li*7,li*3.1,4)*1.6+Ly.amp*0.4]);
var mcut=MOONCUT&&MOONCUT[li];
if(mcut)pts.forEach(function(p){var gq=mcut.g(p[0]);p[1]+=Math.max(0,mcut.T-p[1])*gq+Math.abs(NZ.fbm(p[0]*0.09+li*5,9.3,3)-0.5)*3.2*gq*Math.min(1,Math.max(0,mcut.T-p[1])/4);});
function ridgeY(x){var f=(x+10)/step,i0=Math.max(0,Math.min(pts.length-2,Math.floor(f)));return lerp(pts[i0][1],pts[i0+1][1],clamp(f-i0));}
var haze1=mixc(hzB,haze,li*0.22),lcol=mixc(mulc(day0&&li<3?mixc(Ly.col,[96,118,124],0.35):Ly.col,lt),haze1,Ly.hz*(day0?0.94:1));
if(SEA.snow&&li<2)lcol=mixc(lcol,mulc([236,240,248],lt),0.55-li*0.15);
var forest=mixc(mulc(scl(ramp(crowns,0.35),0.82),lt),haze1,Ly.hz+0.06);
if(SEA.snow)forest=mixc(forest,lcol,0.45);
var rr=mulberry32(410+li),sil2=new Path2D();
sil2.moveTo(-10,yo+170);pts.forEach(function(p){sil2.lineTo(p[0],p[1]);});sil2.lineTo(W+10,yo+170);sil2.closePath();
var bumps=new Path2D(),cone=new Path2D(),cs=Ly.cr;
for(var bx=-8;bx<W+8;bx+=cs*(1.3+rr()*1.1)){
var by=ridgeY(bx),r=cs*(0.8+rr()*0.7);
if(rr()<0.22){cone.moveTo(bx-r*0.7,by+r*0.6);cone.lineTo(bx,by-r*2.1);cone.lineTo(bx+r*0.7,by+r*0.6);cone.closePath();}
else{bumps.moveTo(bx+r,by+r*0.2);bumps.ellipse(bx,by+r*0.2,r,r*0.8,0,0,TAU);}
}
ctx.fillStyle=rgb(mixc(lcol,forest,Ly.tree*0.5));ctx.fill(sil2);ctx.fill(bumps);ctx.fill(cone);
if(SKYM&&li>=1){SKYM.globalCompositeOperation='destination-out';SKYM.fill(sil2);SKYM.fill(bumps);SKYM.fill(cone);SKYM.globalCompositeOperation='source-over';}
ctx.save();ctx.clip(sil2);
var k,nC=pts.length-1,yT=1e9,yB=-1e9,sla=[];
for(k=0;k<pts.length;k++){yT=Math.min(yT,pts[k][1]);yB=Math.max(yB,pts[k][1]);}
for(k=0;k<nC;k++)sla.push((pts[k+1][1]-pts[k][1])/step*sgn);
yT-=4;yB+=Ly.amp*2.2;
var nR=Math.max(2,Math.ceil(yB-yT)),smc=mkCanvas(nC,nR),smx=smc.getContext('2d'),sid=smx.createImageData(nC,nR),sdd=sid.data,cD=mixc(scl(lcol,0.62),[70,92,128],day0?0.22:0),cL=mixc(lcol,[255,250,240],0.26);
function smooth(R){var o=[];for(var k2=0;k2<nC;k2++){var sm=0,sw=0;for(var t5=-R;t5<=R;t5++){var w5=R+1-Math.abs(t5);sm+=sla[Math.max(0,Math.min(nC-1,k2+t5))]*w5;sw+=w5;}o.push(sm/sw);}return o;}
var slA=smooth(3),slB=smooth(16);
for(k=0;k<nC;k++){
var rY=Math.min(pts[k][1],pts[k+1][1])-4;
for(var j=0;j<nR;j++){
var fq=Math.max(0,(yT+j+0.5-rY)/(Ly.amp*2.2)),sl=lerp(slA[k],slB[k],clamp(fq*1.8)),as=Math.abs(sl),aa=Math.min(1,clamp(as*1.25)+0.12)*sstep(0.02,0.07,as)*(sl>0?0.72:0.5),cc=sl>0?cD:cL,q4=(j*nC+k)*4;
sdd[q4]=cc[0];sdd[q4+1]=cc[1];sdd[q4+2]=cc[2];sdd[q4+3]=255*aa*(1-sstep(0.3,1,fq));
}
}
smx.putImageData(sid,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(smc,pts[0][0],yT,nC*step,nR);smc.width=smc.height=0;
ctx.restore();
if(SEA.snow&&li<3){
ctx.save();ctx.clip(sil2);ctx.fillStyle=rgb(mulc([244,246,250],lt),0.55);ctx.beginPath();pts.forEach(function(p,k){if(k)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);});for(var k2=pts.length-1;k2>=0;k2--){var sx5=pts[k2][0],gul=Math.pow(Math.abs(NZ.n2(sx5*0.21+li*4,3.3)*2-1),0.6),sd5=(2+12*NZ.fbm(sx5*0.03+li*2.7,li+8,3))*(0.35+0.65*gul)*(1+0.6*clamp((pts[k2][1]-(yo+Ly.y-Ly.amp))/(Ly.amp*1.6)));ctx.lineTo(sx5,pts[k2][1]+sd5);}
ctx.closePath();ctx.fill();ctx.restore();
}
ctx.save();ctx.clip(sil2);for(var fx9=-14+rr()*20;fx9<W+14;fx9+=(15+rr()*24)*(0.7+Ly.cr*0.35)){   // spurs: each a soft shade and a soft light beside it
var fy=ridgeY(fx9),fl=Ly.amp*(1.0+rr()*1.2),fs=(rr()-0.5)*0.9,fw=(8+rr()*9)*(0.7+Ly.cr*0.3);[[-sgn,cD,0.17],[sgn,cL,0.12]].forEach(function(e){ctx.save();ctx.translate(fx9+e[0]*fw*0.55+fs*fl*0.55,fy+fl*0.62);ctx.rotate(Math.atan2(-fs,1));ctx.scale(fw,fl*0.62);var g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,rgb(e[1],e[2]*(li?1:0.75)));g.addColorStop(0.5,rgb(e[1],e[2]*0.5*(li?1:0.75)));g.addColorStop(1,rgb(e[1],0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.restore();});}
ctx.restore();
if(Ly.tree>0){
var cnt=Math.floor((2600*Ly.tree+700)*Math.min(1.6,DQ)),NB=3,sets=[],i2,b;
var bodyC=mixc(lcol,forest,Ly.tree*0.5),ovK=(L.overcast||0)*clamp(0.85-li*0.2);
var hzD=Ly.hz*(0.78+0.3*clamp(1-li/2))+0.04,shK=li?1:0.45;
crowns.forEach(function(cc){for(b=0;b<NB;b++){var c=mixc(mixc(mulc(scl(cc,0.84+(b+0.5)/NB*0.2),lt),haze1,hzD),bodyC,0.34);if(SEA.snow)c=mixc(c,lcol,0.35);if(ovK)c=mixc(c,bodyC,ovK);sets.push({c:c,sh:new Path2D(),bd:new Path2D(),lt:new Path2D(),lo:new Path2D()});}});
for(i2=0;i2<cnt;i2++){
var x3=rng()*(W+16)-8,yr=ridgeY(x3),dep=Math.pow(rng(),1.5),y3=yr+dep*(Ly.amp*2.6+8)+0.6;
var r3=(0.55+rng()*0.75)*Ly.cr*0.62*(1-dep*0.3)/Math.sqrt(Math.min(1.6,DQ)),S2=sets[(rng()*sets.length)|0],body=dep>0.55?S2.lo:S2.bd;
S2.sh.moveTo(x3+r3-sgn*r3*0.25,y3+r3*0.35);S2.sh.ellipse(x3-sgn*r3*0.25,y3+r3*0.35,r3,r3*0.7,0,0,TAU);
body.moveTo(x3+r3,y3);body.ellipse(x3,y3,r3,r3*0.78,0,0,TAU);
if(dep<0.7){S2.lt.moveTo(x3+sgn*r3*0.3+r3*0.5,y3-r3*0.32);S2.lt.ellipse(x3+sgn*r3*0.3,y3-r3*0.32,r3*0.5,r3*0.36,0,0,TAU);}
}
var aK=0.4+0.34*Ly.tree;
sets.forEach(function(S3){ctx.fillStyle=rgb(scl(S3.c,0.72+0.12*(1-shK)),0.5*aK*shK);ctx.fill(S3.sh);ctx.fillStyle=rgb(S3.c,0.85*aK);ctx.fill(S3.bd);ctx.fillStyle=rgb(S3.c,0.45*aK);ctx.fill(S3.lo);ctx.fillStyle=rgb(mixc(scl(S3.c,1.12),[255,250,236],0.08),0.55*aK);ctx.fill(S3.lt);});
}
if(li===1){paintRainVeil(ctx,yo);paintRainbowG(ctx,yo);}
if(li===1)drawRidgeTemple(ctx,P(LX(-1.0),0,LZ(12)).x,ridgeY,Ly,haze,lt);
var mg2=ctx.createLinearGradient(0,yo+Ly.y+Ly.amp*0.4,0,yo+Ly.y+Ly.amp*1.8);mg2.addColorStop(0,rgb(haze,0));mg2.addColorStop(0.55,rgb(haze,0.3*L.hazeK));mg2.addColorStop(1,rgb(haze,0));ctx.fillStyle=mg2;ctx.fillRect(0,yo+Ly.y,W,Ly.amp*2.2);
if(li===2&&F.pagoda){var pp=pagodaPos();drawPagoda(ctx,pp.x,pp.y,0.78,mixc(mulc([92,66,56],lt),mixc(hzB,haze,0.4),night?0.34:0.5),L.lit);
var pr9=mulberry32(88),pf=[0,1,2].map(function(){return new Path2D();});for(var pi=0;pi<74;pi++){var pu=pr9(),px9=pp.x+(pu-0.5)*52,py9=pp.y+1.5-7*Math.pow(1-Math.abs(pu-0.5)*2,0.6)*pr9()+pr9()*7,rr9=1.2+pr9()*1.7,pq=pf[(pr9()*3)|0];pq.moveTo(px9+rr9,py9);pq.ellipse(px9,py9,rr9,rr9*0.8,0,0,TAU);}
pf.forEach(function(q,i){ctx.fillStyle=rgb(mixc(mixc(mulc(scl(ramp(crowns,0.2+0.3*i),0.8+0.12*i),lt),haze1,0.42),lcol,0.3));ctx.fill(q);});if(SKYM){SKYM.globalCompositeOperation='destination-out';drawPagoda(SKYM,pp.x,pp.y,0.78,[0,0,0],false);SKYM.globalCompositeOperation='source-over';}}
});
}
function cloudPuff(ctx,x,y,w,h,rng,C,sgn,o){
o=o||{};
var tf=ctx.getTransform?ctx.getTransform():null,sc=tf?Math.max(0.5,Math.min(4,Math.hypot(tf.a,tf.b))):2;
var pad=h*1.2,cw=w*1.25+pad*2,ch=h*(o.tall||2.2)+pad*2,cv=mkCanvas(Math.ceil(cw*sc),Math.ceil(ch*sc)),c=cv.getContext('2d');
c.setTransform(sc,0,0,sc,0,0);
var bx=cw/2,by=ch-pad*0.55,i,j,lobes=[];
function dab(cx,cy,r,a,col){var g=c.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,rgb(col||[255,255,255],a));g.addColorStop(0.55,rgb(col||[255,255,255],a*0.8));g.addColorStop(1,rgb(col||[255,255,255],0));c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);}
var n=5+Math.round(w/Math.max(3,h*0.8)),tall=o.tall||2.2;
for(i=0;i<n;i++){
var u=(i+0.5)/n,env=Math.pow(Math.sin(u*Math.PI),0.8),r=h*(0.32+0.62*env)*(0.75+rng()*0.45);
lobes.push([bx+(u-0.5)*w+(rng()-0.5)*w*0.05,by-r*0.55-env*h*(tall-1.2)*0.55*(0.7+rng()*0.6),r]);
}
for(i=0;i<n*0.6;i++){var q=lobes[(rng()*n)|0];lobes.push([q[0]+(rng()-0.5)*q[2],q[1]-q[2]*(0.3+rng()*0.4),q[2]*(0.4+rng()*0.3)]);}
lobes.forEach(function(q){dab(q[0],q[1],q[2]*1.15,1);for(j=0;j<5;j++){var an=Math.PI+rng()*Math.PI,rr=q[2]*(0.25+rng()*0.3);dab(q[0]+Math.cos(an)*q[2]*0.85,q[1]+Math.sin(an)*q[2]*0.8,rr*1.3,0.75);}});
for(i=0;i<10;i++){var e=lobes[(rng()*lobes.length)|0],an2=rng()*TAU;dab(e[0]+Math.cos(an2)*e[2]*1.15,e[1]+Math.sin(an2)*e[2]*0.7,e[2]*(0.25+rng()*0.3),0.3);}
c.globalCompositeOperation='destination-out';
var gb=c.createLinearGradient(0,by-h*0.22,0,by+h*0.12);gb.addColorStop(0,'rgba(0,0,0,0)');gb.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=gb;c.fillRect(0,by-h*0.22,cw,ch);
c.globalCompositeOperation='source-atop';
var gv=c.createLinearGradient(0,by-h*tall*0.95,0,by);gv.addColorStop(0,rgb(C.lit));gv.addColorStop(0.5,rgb(mixc(C.lit,C.mid,0.55)));gv.addColorStop(0.85,rgb(C.mid));gv.addColorStop(1,rgb(C.shd));c.fillStyle=gv;c.fillRect(0,0,cw,ch);
var gs=c.createLinearGradient(bx+sgn*w*0.55,0,bx-sgn*w*0.55,0);gs.addColorStop(0,rgb(C.lit,0.5));gs.addColorStop(0.5,rgb(C.mid,0));gs.addColorStop(1,rgb(C.shd,0.45));c.fillStyle=gs;c.fillRect(0,0,cw,ch);
lobes.forEach(function(q){dab(q[0]-sgn*q[2]*0.35,q[1]+q[2]*0.4,q[2]*0.9,0.38,C.shd);dab(q[0]+sgn*q[2]*0.3,q[1]-q[2]*0.35,q[2]*0.6,0.55,C.lit);});
if(C.glow){var gw=c.createLinearGradient(0,by-h*0.5,0,by);gw.addColorStop(0,rgb(C.glow,0));gw.addColorStop(1,rgb(C.glow,0.55));c.fillStyle=gw;c.fillRect(0,0,cw,ch);}
c.globalCompositeOperation='source-over';
ctx.save();ctx.globalAlpha=C.A;ctx.imageSmoothingEnabled=true;ctx.drawImage(cv,x-bx,y-by,cw,ch);ctx.restore();
cv.width=cv.height=0;
}
function cloudlet(ctx,x,y,w,h,C,a,sgn){
function soft(cx,cy,rx,ry,col,al){ctx.save();ctx.translate(cx,cy);ctx.scale(1,ry/rx);var g=ctx.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,rgb(col,al));g.addColorStop(0.5,rgb(col,al*0.7));g.addColorStop(1,rgb(col,0));ctx.fillStyle=g;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();}
soft(x-sgn*w*0.1,y+h*0.35,w*1.05,h*1.0,C.shd,a*0.55);
soft(x,y,w,h*1.1,C.mid,a*0.8);
soft(x+sgn*w*0.15,y-h*0.3,w*0.62,h*0.6,C.lit,a);
}
function paintClouds(ctx,yo,yH){
var L=LIT,night=L.id==='night',dusk=L.id==='dusk',morning=L.id==='morning',sname=seasonName(),rng=mulberry32(17+sname.length),i;
var sgn=L.sunX<0.5?-1:1,sky=mixc(L.skyTop,L.skyHor,0.5);
var lit=night?[120,132,168]:dusk?[255,206,160]:morning?[255,248,238]:[255,254,250];
var mid=night?[62,72,106]:dusk?[214,156,158]:mixc(sky,[246,246,248],0.66);
var shd=night?[30,38,66]:dusk?[112,92,132]:mixc(sky,[124,134,158],0.62);
var A=night?0.6:sname==='spring'?0.7:0.9;
if(sname==='winter'){lit=mixc(lit,sky,0.25);mid=mixc(mid,[200,204,212],0.4);}
if(sname==='spring'&&!night){mid=mixc(mid,L.haze,0.25);shd=mixc(shd,L.haze,0.3);}
var C={lit:lit,mid:mid,shd:shd,A:A,glow:dusk?[255,150,96]:null};
if(L.overcast){
var dk=clamp(L.dark||0.3),oshd=night?[18,22,34]:mixc([150,154,162],[64,68,78],dk),omid=night?[34,40,56]:mixc([196,200,206],[104,110,120],dk),olit=night?[58,64,84]:mixc([232,234,238],[150,156,164],dk);
if(L.weather==='typhoon'){oshd=mulc(oshd,[0.82,0.92,0.88]);omid=mulc(omid,[0.85,0.95,0.9]);}
paintOvercast(ctx,yo,{mid:rgb(omid),lit:rgb(olit),arr:[rgb(oshd,0.85),rgb(omid,0.9),rgb(olit,0.8)]},A,rng,sgn);return;
}
var nci=sname==='autumn'?3:sname==='winter'?2:4;
for(i=0;i<nci;i++){
var cx=rng()*W,cy=3+rng()*14,cw=40+rng()*70,ang=-0.06+(rng()-0.5)*0.08;
ctx.save();ctx.translate(cx,cy);ctx.rotate(ang);ctx.lineCap='round';
for(var k=0;k<16;k++){
var u0=(rng()-0.5)*cw,len=cw*(0.15+rng()*0.3),yy=(rng()-0.5)*3.2,al=(night?0.08:0.18)*(1-Math.abs(u0)/cw*1.4);
if(al<=0.01)continue;
ctx.strokeStyle=rgb(lit,al);ctx.lineWidth=0.35+rng()*0.6;ctx.beginPath();ctx.moveTo(u0,yy);ctx.quadraticCurveTo(u0+len*0.6,yy-0.3,u0+len,yy-0.9-rng()*1.2);ctx.stroke();
}
var gg=ctx.createRadialGradient(0,0,0,0,0,cw/2);gg.addColorStop(0,rgb(lit,night?0.06:0.14));gg.addColorStop(1,rgb(lit,0));ctx.scale(1,0.06);ctx.fillStyle=gg;ctx.fillRect(-cw/2,-cw/2,cw,cw);
ctx.restore();
}
if(sname==='summer'){
[[0.1,30,48,9.5,2.6],[0.5,32,70,12,2.9],[0.84,29,42,8.5,2.4]].forEach(function(c){cloudPuff(ctx,W*c[0]+(rng()-0.5)*30,yo+c[1],c[2],c[3],rng,C,sgn,{tall:c[4]});});
}else if(sname==='autumn'){
var ux=W*(0.35+rng()*0.3);
var nk=Math.ceil((W+30)/10);
for(var row=0;row<10;row++)for(var k2=0;k2<nk;k2++){
var x0=k2*10+row*4.5+(rng()-0.5)*8-14,y0=2+row*2.1+(rng()-0.5)*1.4+x0*0.012+Math.sin(x0*0.05+row*0.8)*1.1,fx=1-Math.abs(x0-ux)/(W*0.62),fr=1-Math.abs(row-3.5)/6;
var pm=NZ.fbm(x0*0.014+3.1,row*0.22+7.7,3),keep=clamp((pm-0.36)*3.2)*fx*fr*1.5;
if(rng()>keep)continue;
var cw0=(1.5+rng()*2.6)*(0.7+pm*0.8);
cloudlet(ctx,x0,y0,cw0,cw0*(0.28+rng()*0.16),C,clamp(keep*1.1)*(night?0.42:0.9)*(0.65+0.35*rng()),sgn);
}
for(i=0;i<3;i++)cloudPuff(ctx,W*(0.15+i*0.33)+rng()*30,yo+30+rng()*4,34+rng()*20,5.5+rng()*2.5,rng,C,sgn,{tall:1.7});
}else if(sname==='winter'){
for(i=0;i<7;i++){
var by=4+i*5.5+rng()*3,bw=120+rng()*140,bx=rng()*W,bh=2.2+rng()*2.2;
[[shd,0.5,1.0,0.6],[mid,0.45,0.85,-0.2],[lit,0.35,0.55,-0.8]].forEach(function(Ly){var cy2=by+Ly[3]*bh;ctx.save();ctx.translate(bx+(Ly[0]===lit?sgn*8:0),cy2);ctx.scale(1,bh*Ly[2]/(bw/2));var gr=ctx.createRadialGradient(0,0,0,0,0,bw/2);gr.addColorStop(0,rgb(Ly[0],A*Ly[1]));gr.addColorStop(0.6,rgb(Ly[0],A*Ly[1]*0.6));gr.addColorStop(1,rgb(Ly[0],0));ctx.fillStyle=gr;ctx.fillRect(-bw/2,-bw/2,bw,bw);ctx.restore();});
}
for(i=0;i<3;i++)cloudPuff(ctx,rng()*W,yo+28+rng()*4,50+rng()*30,5+rng()*2.5,rng,C,sgn,{tall:1.5});
}else{
for(i=0;i<6;i++)cloudPuff(ctx,(i+0.3+rng()*0.5)*W/6,yo+22+rng()*10,30+rng()*26,5+rng()*3,rng,C,sgn,{tall:1.9});
}
}
var MOONP=null,MOONKEY=false;
var MOONCUT=null,RIDGEL=[[25,16,0.012,0.55],[45,14,0.02,0.85],[65,12,0.03,1.15],[87,10,0.045,1.45]];
function moonSpot(yo,rT,rMin,dusk){
var x=pagodaPos().x+Math.max(16,rT*1.2+4),li,k,q,cut=[];
function ry(l,xx){var Ly=RIDGEL[l];return yo+Ly[0]-Ly[1]*NZ.fbm(xx*Ly[2]+l*7,l*3.1,4)*1.6+Ly[1]*0.4;}
function top(l,hw){var t=1e9,c=cut[l];for(q=-8;q<=8;q++){var xx=x+q*hw/8,y=ry(l,xx);if(c)y+=Math.max(0,c.T-y)*c.g(xx);t=Math.min(t,y-RIDGEL[l][3]*2.4);}return t;}
var hw0=rT*1.1+2,S=-1e9,rr=0;
for(k=0;k<3;k++){S=1e9;for(li=k;li<4;li++)S=Math.min(S,top(li,hw0));rr=(S-2.5)/2.15;if(rr>=rMin)break;}
if(rr<rMin)return null;
var r=Math.min(rT,rr);
for(li=0;li<k;li++)(function(l){var w=r*1.6+12+6*l,xc=x+r*(l?-0.3:0.35),sd=l?-1:1;cut[l]={T:S+RIDGEL[l][3]*2.4+2,li:l,g:function(xx){var dx=xx-xc,ww=dx*sd>0?w*1.7:w*0.85,e=Math.exp(-Math.pow(Math.abs(dx)/ww,1.8)),n=NZ.fbm(xx*0.045+l*3.3,4.7,3)*0.7+NZ.n2(xx*0.16+l,2.2)*0.3;return e*(1-0.85*(1-e)*n);}};})(li);
var tt=1e9;for(li=0;li<4;li++)tt=Math.min(tt,top(li,r*1.02));
r=Math.max(rMin*0.9,Math.min(r,dusk?(tt-1.2)/2.05:(tt-2.5)/2.15));
var y=dusk?tt-r*1.05:Math.min(20+yo*0.5,tt-r*1.15-0.6);
y=Math.max(r+(dusk?1.2:1.5),y);
MOONCUT=k?cut:null;
return{x:x,y:y,r:r};
}
function drawEventMoon(ctx,yo){
if(!MOONKEY)MOONP=null;
if(EVT!=='tsukimi'||!(LIT.id==='night'||LIT.id==='dusk')||LIT.overcast>0.5||LIT.fog)return false;
var night=LIT.id==='night',ms=moonSpot(yo,night?14:17,6.5,!night);
if(!ms)return false;
var mx=ms.x,my=ms.y,mr=ms.r;
var mo=night?{warmth:0.1,haze:0.3,alt:0.85,tilt:0.12}:{warmth:0.72,haze:0.8,alt:0.05,tilt:0.5,hazeCol:LIT.haze,bright:1.08};
if(MOONKEY){ctx.fillStyle='rgb(255,0,255)';ctx.beginPath();ctx.ellipse(mx,my,mr+0.3,(mr+0.3)*(1-0.045*(1-mo.alt)),0,0,TAU);ctx.fill();return true;}
paintFullMoon(ctx,mx,my,mr,mo);
if(MODE==='n')MOONP={x:mx,y:my,r:mr,o:mo};
return true;
}
function windVec(w,gust){
var a=w.dir*Math.PI/180,s=w.strength*(1+(gust||0)),x=Math.cos(a),y=Math.sin(a);
return{dir:a,s:s,base:w.strength,x:x,y:y*0.35,side:x>=0?1:-1};
}
var WEATHERS=['clear','cloudy','rain','storm','snow','typhoon','blizzard'];
function weatherInfo(date){var d=toDate(date);if(isNaN(d.getTime()))return{w:'clear',after:false};return{w:weatherAt(d),after:afterRainAt(d)};}
var WLIGHT={};
function weatherLight(L,w,after){
if((!w||w==='clear')&&!after)return L;
var key=L.id+'|'+w+'|'+(after?1:0);if(WLIGHT[key])return WLIGHT[key];
var o={},k;for(k in L)o[k]=L[k];
var night=L.id==='night',over=w==='cloudy'||w==='rain'||w==='storm'||w==='snow'||w==='typhoon'||w==='blizzard';
o.weather=w;o.after=!!after;o.wet=w==='storm'||w==='typhoon'?1:w==='rain'?0.85:after?0.4:0;
if(over){
var dark=w==='storm'?1:w==='rain'?0.68:w==='snow'?0.12:0.32;
var grey=night?mixc([30,34,48],[12,14,22],dark):w==='snow'?[218,222,230]:mixc([200,204,210],[92,98,110],dark);
o.skyTop=mixc(L.skyTop,grey,night?0.55:0.62+0.25*dark);o.skyHor=mixc(L.skyHor,mixc(grey,night?[50,56,76]:[232,232,230],0.35),night?0.45:0.68);
o.haze=mixc(L.haze,mixc(grey,night?[44,50,70]:[222,224,226],0.45),0.55);
o.sunc=scl(L.sunc,w==='cloudy'?0.5:w==='snow'?0.45:0.32-0.08*dark);
o.amb=scl(L.amb,w==='cloudy'?1.16:w==='snow'?1.14:w==='rain'?1.18:1.1-0.14*dark);
o.shadowA=L.shadowA*(w==='cloudy'?0.45:w==='snow'?0.4:0.2);
o.sunGlow='rgba(255,250,240,'+(w==='cloudy'?0.22:0.06)+')';
o.wash=['rgba(232,236,242,0.16)','rgba(220,224,232,0.04)'];
o.bloom=L.bloom*(w==='cloudy'?0.75:0.55);o.mist=L.mist+(w==='cloudy'?0.1:0.32);o.hazeK=L.hazeK*(1+0.45*dark);
if(w==='rain'||w==='storm')o.grade=(L.grade||[[255,255,255],[255,255,255],[255,255,255]]).map(function(c){return mulc(c,w==='storm'?[0.74,0.77,0.84]:[0.92,0.95,0.98]);});
o.foliageTint=w==='rain'||w==='storm'?mulc(L.foliageTint||[1,1,1],[0.84,0.9,0.92]):L.foliageTint||null;
o.overcast=w==='cloudy'?0.62:w==='snow'?0.85:1;o.dark=dark;
}
if(w==='typhoon'){
var tg=night?[20,26,26]:[112,124,116];
o.skyTop=mixc(L.skyTop,scl(tg,0.72),0.85);o.skyHor=mixc(L.skyHor,tg,0.8);o.haze=mixc(L.haze,scl(tg,1.15),0.75);
o.sunc=scl(L.sunc,0.18);o.amb=mulc(L.amb,[0.92,1.0,0.96]);o.shadowA=L.shadowA*0.12;o.mist=L.mist+0.45;o.hazeK=L.hazeK*1.9;
o.grade=(L.grade||[[255,255,255],[255,255,255],[255,255,255]]).map(function(c){return mulc(c,[0.7,0.78,0.74]);});
o.foliageTint=[0.8,0.9,0.84];o.lit=false;o.dark=1.1;o.bend=1;o.puddles=1.7;
}
if(w==='blizzard'){
var wg=night?[70,78,100]:[232,234,240];
o.skyTop=mixc(L.skyTop,wg,0.85);o.skyHor=mixc(L.skyHor,wg,0.9);o.haze=mixc(L.haze,wg,0.85);o.hazeK=L.hazeK*2.2;
o.sunc=scl(L.sunc,0.3);o.amb=scl(L.amb,1.12);o.shadowA=L.shadowA*0.15;o.mist=L.mist+0.5;o.bloom=L.bloom*0.6;
o.fog=night?[64,72,96]:L.id==='dusk'?[214,204,214]:[236,238,244];o.glowK=0.45;o.bend=0.35;o.dark=0.2;
}
if(after)o.bloom=(o.bloom||L.bloom)+0.05;
WLIGHT[key]=o;return o;
}
function paintOvercast(ctx,yo,cols,A,rng,sgn){
var oc=LIT.overcast;
var g=ctx.createLinearGradient(0,0,0,yo+60);g.addColorStop(0,cols.mid);g.addColorStop(1,cols.lit);ctx.globalAlpha=0.6*oc;ctx.fillStyle=g;ctx.fillRect(0,0,W,yo+60);ctx.globalAlpha=1;
var top=Math.min(0,yo-40),span=yo+36-top,i,k;
var g2=ctx.createLinearGradient(0,top,0,yo+40);g2.addColorStop(0,cols.arr[0]);g2.addColorStop(0.6,cols.arr[1]);g2.addColorStop(1,'rgba(0,0,0,0)');
ctx.globalAlpha=0.26*oc;ctx.fillStyle=g2;ctx.fillRect(0,top,W,yo+40-top);
var n=Math.round((10+10*oc)*Math.sqrt(Math.max(1,span/80)));
for(i=0;i<n;i++){
var hy=rng(),cx=rng()*W*1.2-0.1*W,cy=yo+24-hy*span,gro=1+hy*span/90,w=(50+rng()*220)*gro,h=(5+rng()*10)*gro,tl=(rng()-0.5)*0.18,dark=rng()<0.55,np=3+((rng()*4)|0);
for(k=0;k<np;k++){
var px=cx+(rng()-0.5)*w*0.9,py=cy+(rng()-0.5)*h*1.3+(px-cx)*tl,pw=w*(0.16+rng()*0.3),ph=h*(0.45+rng()*0.8);
var gr=ctx.createRadialGradient(px,py,0,px,py,pw);gr.addColorStop(0,dark?cols.arr[0]:cols.arr[2]);gr.addColorStop(1,'rgba(0,0,0,0)');
ctx.save();ctx.translate(px,py);ctx.rotate(tl+(rng()-0.5)*0.1);ctx.scale(1,ph/pw);ctx.translate(-px,-py);ctx.globalAlpha=(dark?0.11:0.13)*oc*(1-0.3*hy);ctx.fillStyle=gr;ctx.fillRect(px-pw,py-pw,pw*2,pw*2);ctx.restore();
}
}
for(i=0;i<6+6*oc;i++){
var sx=rng()*W,sy=yo+16+rng()*20,sw=14+rng()*34,sh=1.6+rng()*2.6;
for(k=0;k<3;k++){var qx=sx+(rng()-0.5)*sw,qy=sy+(rng()-0.5)*sh*1.5,qw=sw*(0.25+rng()*0.3),gq=ctx.createRadialGradient(qx,qy,0,qx,qy,qw);gq.addColorStop(0,cols.arr[0]);gq.addColorStop(1,'rgba(0,0,0,0)');ctx.save();ctx.translate(qx,qy);ctx.scale(1,sh/qw);ctx.translate(-qx,-qy);ctx.globalAlpha=0.15*oc;ctx.fillStyle=gq;ctx.fillRect(qx-qw,qy-qw,qw*2,qw*2);ctx.restore();}
}
var hz2=ctx.createLinearGradient(0,yo,0,yo+60);hz2.addColorStop(0,'rgba(0,0,0,0)');hz2.addColorStop(0.55,cols.lit);hz2.addColorStop(1,cols.lit);
ctx.globalAlpha=0.3*oc;ctx.fillStyle=hz2;ctx.fillRect(0,yo,W,60);
ctx.globalAlpha=1;
}
function paintRainVeil(ctx,yo){
if(!(LIT.wet>0.6)||LIT.after)return;
if(LIT.weather==='typhoon'){
var tr=mulberry32(78),tc2=mixc(LIT.haze,[255,255,255],0.25);
for(var j=0;j<9;j++){
var tx=tr()*W,tw=30+tr()*60,ts=40*BENDS,gq=ctx.createRadialGradient(0,0,0,0,0,1);gq.addColorStop(0,rgb(tc2,0.2));gq.addColorStop(0.55,rgb(tc2,0.13));gq.addColorStop(1,rgb(tc2,0));
ctx.save();ctx.translate(tx+tw/2-ts/2,yo+45);ctx.transform(1,0,-ts/90,1,0,0);ctx.scale(tw*0.62,52);ctx.fillStyle=gq;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
}
var rng=mulberry32(77),c=mixc(LIT.haze,[255,255,255],0.2);
for(var i=0;i<7;i++){
var x=rng()*W,w=20+rng()*50,sl=8+rng()*10,g=ctx.createLinearGradient(0,yo+4,0,yo+80);
g.addColorStop(0,rgb(c,0));g.addColorStop(0.35,rgb(c,0.16+0.1*LIT.dark));g.addColorStop(1,rgb(c,0.05));
if(true){
var gs=ctx.createRadialGradient(0,0,0,0,0,1);gs.addColorStop(0,rgb(c,0.15+0.08*LIT.dark));gs.addColorStop(0.6,rgb(c,0.08));gs.addColorStop(1,rgb(c,0));
ctx.save();ctx.translate(x+w/2-sl*0.4,yo+34);ctx.transform(1,0,-sl/76,1,0,0);ctx.scale(w*0.65,46);ctx.fillStyle=gs;ctx.fillRect(-1,-1,2,2);ctx.restore();continue;
}
ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,yo+4);ctx.lineTo(x+w,yo+4);ctx.lineTo(x+w-sl,yo+80);ctx.lineTo(x-sl,yo+80);ctx.closePath();ctx.fill();
}
}
function makeWeatherFx(g,rng){
var L=g.LIT,w=L.weather||'clear',S={w:w,after:!!L.after,t:0},i;
if(w==='rain'||w==='storm'||w==='typhoon'){
var n=w==='rain'?1100:1400;S.drops=[];
for(i=0;i<n;i++)S.drops.push(newDrop(g,rng,true,w));
S.rip=[];S.spl=[];S.ripAcc=0;S.splAcc=0;
S.drips=g.wp.drips.map(function(p){return{p:p,per:0.6+rng()*1.2,ph:rng()};});
if(w==='storm')S.nextBolt=5+rng()*12;
}
if(S.after)S.sparks=g.wp.sparks.map(function(p){return{p:p,ph:rng()*TAU,w:0.6+rng()*1.6};});
return S;
}
function stepWeatherFx(S,g,dt,t,rng,cue){
var Wd=g.wind||windVec({dir:0,strength:0.5}),i;
S.t+=dt;
if(S.drops){
var slant=rainSlant(Wd,S.w);
S.slant=slant;stepRain(S.drops,g,dt,rng,S.w,slant);
S.ripAcc+=dt*(S.w==='storm'?120:72);
while(S.ripAcc>1){S.ripAcc--;var RP=g.rainPts&&g.rainPts.length?g.rainPts:g.ripplePts;if(RP&&RP.length){var rp=RP[(rng()*RP.length)|0];S.rip.push({x:rp[0]+(rng()-0.5)*0.12,z:rp[1]+(rng()-0.5)*0.12,t0:S.t,L:0.55+rng()*0.35});}}
S.splAcc+=dt*(S.w==='storm'?26:15);
while(S.splAcc>1){S.splAcc--;if(g.wp.stones.length){var s=g.wp.stones[(rng()*g.wp.stones.length)|0];S.spl.push({x:s[0]+(rng()-0.5)*s[3]*1.4,y:s[1],z:s[2]+(rng()-0.5)*s[3]*0.8,t0:S.t});}}
S.rip=S.rip.filter(function(r){return S.t-r.t0<r.L;});if(S.rip.length>170)S.rip.splice(0,S.rip.length-170);
S.spl=S.spl.filter(function(r){return S.t-r.t0<0.22;});
}
if(S.w==='storm'){
if(!S.bolt&&S.t>S.nextBolt){
S.bolt={t0:S.t,bolt:makeBolt(g,rng)};
cue('thunder',{delay:Math.round((1+rng()*3)*100)/100});
S.nextBolt=S.t+20+rng()*40;
}
if(S.bolt&&lightningLevel(S.bolt,S.t)<0)S.bolt=null;
}
}
function drawWeatherFx(ctx,S,g){
var tint=g.tint,night=g.LIT.id==='night',i;
if(S.sparks){
var spr=sprite('spark');ctx.globalCompositeOperation='lighter';
for(i=0;i<S.sparks.length;i++){var q=S.sparks[i],s=Math.sin(S.t*q.w+q.ph),a=s>0.6?(s-0.6)/0.4:0;if(a<=0)continue;var p=P(q.p[0],q.p[1],q.p[2]);stamp(ctx,spr,p.x,p.y,1.1+p.k*0.02,0,a*(night?0.4:0.7));}
ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}
if(!S.drops)return;
var rc=night?[150,166,204]:mixc(g.LIT.skyHor,[240,244,250],0.7),sl=S.slant||0;
ctx.strokeStyle=rgb(mulc(rc,[1,1,1]),0.6);ctx.lineWidth=0.45;ctx.lineCap='round';
for(i=0;i<S.drips.length;i++){
var dr=S.drips[i],u=((S.t/dr.per+dr.ph)%1)*dr.per,y0=dr.p[1],fall=Math.sqrt(2*y0/9.8);
if(u<fall){var yy=y0-4.9*u*u,a1=P(dr.p[0],yy+0.05,dr.p[2]),b1=P(dr.p[0],yy,dr.p[2]);ctx.beginPath();ctx.moveTo(a1.x,a1.y);ctx.lineTo(b1.x,b1.y+0.4);ctx.stroke();}
else if(u<fall+0.2){var e=(u-fall)/0.2,c=P(dr.p[0],0,dr.p[2]);ctx.globalAlpha=1-e;ctx.beginPath();ctx.ellipse(c.x,c.y,(0.02+e*0.06)*c.k,(0.02+e*0.06)*c.k*0.35,0,0,TAU);ctx.stroke();ctx.globalAlpha=1;}
}
ctx.lineWidth=0.4;
for(i=0;i<S.spl.length;i++){
var sp=S.spl[i],e2=(S.t-sp.t0)/0.22,c2=P(sp.x,sp.y,sp.z),h=0.05*c2.k*Math.sin(e2*Math.PI),w2=0.04*c2.k*e2;
ctx.strokeStyle=rgb(rc,0.55*(1-e2));ctx.beginPath();ctx.moveTo(c2.x-w2,c2.y-h);ctx.lineTo(c2.x-w2*0.3,c2.y);ctx.moveTo(c2.x+w2,c2.y-h);ctx.lineTo(c2.x+w2*0.3,c2.y);ctx.moveTo(c2.x,c2.y-h*1.2);ctx.lineTo(c2.x,c2.y);ctx.stroke();
}
drawRain(ctx,S.drops,g,sl,night,1);
}
function drawRainRipples(ctx,S,g){
if(!S||!S.rip||!S.rip.length)return;
var night=g.LIT.id==='night',rc=night?[170,186,230]:[236,242,248];
ctx.lineWidth=0.45;
for(var i=0;i<S.rip.length;i++){
var r=S.rip[i],e=(S.t-r.t0)/r.L,c=P(r.x,WL,r.z),rw=0.012+Math.sqrt(e)*0.16,rr=rw*c.k;
var sq=clamp(Math.abs(P(r.x,WL,r.z+rw).y-P(r.x,WL,r.z-rw).y)/(2*rr||1)*0.78,0.1,0.6),fa=(1-e)*(0.4+1.2*sq);
ctx.lineWidth=0.45*(0.6+0.6*sq);
if(e<0.14){ctx.fillStyle=rgb(rc,0.7*(1-e/0.14)*(0.5+0.5*sq));ctx.beginPath();ctx.arc(c.x,c.y-0.006*c.k*(1-e/0.14),Math.max(0.35,0.006*c.k),0,TAU);ctx.fill();}
ctx.strokeStyle=rgb(rc,Math.min(0.8,0.7*fa));ctx.beginPath();ctx.ellipse(c.x,c.y,rr,rr*sq,0,0,TAU);ctx.stroke();
if(e>0.25){var r2=rr*0.55;ctx.strokeStyle=rgb(rc,Math.min(0.4,0.3*fa));ctx.beginPath();ctx.ellipse(c.x,c.y,r2,r2*sq,0,0,TAU);ctx.stroke();}
}
}
function paintFog(ctx,bw,bh){
if(!LIT.fog)return;
var yo=hYo(),fb=P(0,0,LAY.fenceZ).y,g=ctx.createLinearGradient(0,0,0,bh);
function st(ly){return clamp((ly)/H);}
g.addColorStop(0,rgb(LIT.fog,0.75));g.addColorStop(st(fb),rgb(LIT.fog,0.62));g.addColorStop(st(fb+70),rgb(LIT.fog,0.3));g.addColorStop(1,rgb(LIT.fog,0.1));
ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=g;ctx.fillRect(0,0,bw,bh);ctx.restore();
}
function makeGaleFx(S,g,rng){
var i;
S.gale=true;S.nextGust=2+rng()*4;S.gustK=0;
if(S.w==='typhoon'){
S.scud=[];for(i=0;i<9;i++)S.scud.push({x:rng()*(g.W+200)-100,y:4+rng()*(g.horizonY-20),w:50+rng()*80,h:6+rng()*9,sp:0.6+rng()*0.8,a:0.25+rng()*0.3});
S.sheets=[];for(i=0;i<4;i++)S.sheets.push({x:rng()*g.W,w:40+rng()*70,sp:0.8+rng()*0.5,a:0.06+rng()*0.06});
S.spray=[];for(i=0;i<5;i++)S.spray.push({x:rng()*g.W,y:g.horizonY+20+rng()*(g.H-g.horizonY-40),w:70+rng()*80,sp:0.9+rng()*0.6,a:0.1+rng()*0.1});
S.debris=[];for(i=0;i<26;i++)S.debris.push(newDebris(g,rng,true));
S.caps=g.ripplePts?g.ripplePts.slice(0,40):[];
S.nextBolt=20+rng()*40;
}else{
makePowder(S,g,rng);
}
}
function newDebris(g,rng,anywhere){
var sd=(g.wind||{side:1}).side,sum=g.season==='summer',aut=g.season==='autumn';
var cols=aut?[[176,52,28],[214,120,40],[200,170,60],[80,110,50]]:sum?[[60,100,40],[90,130,50],[120,150,60]]:[[110,120,70],[140,120,80]];
return{x:anywhere?rng()*g.W:(sd>0?-20-rng()*60:g.W+20+rng()*60),y:g.horizonY-30+rng()*(g.H-g.horizonY+10),sp:0.8+rng()*0.7,rot:rng()*TAU,rs:(rng()-0.5)*14,ph:rng()*TAU,twig:rng()<0.25,sz:0.9+rng()*1.2,col:cols[(rng()*cols.length)|0]};
}
function stepGaleFx(S,g,dt,rng,cue){
var Wd=g.wind||windVec({dir:0,strength:1}),sd=Wd.side,i,v=(S.w==='typhoon'?120:80)*(0.7+0.5*Wd.s);
if(!S.flakes){
if(S.t>S.nextGust){S.gustT=S.t;cue('gust');S.nextGust=S.t+4+rng()*6;}
S.gustK=S.gustT!==undefined?Math.max(0,1-Math.abs(S.t-S.gustT-1.2)/1.6):0;
}else S.gustK=galeBurstAt(S,S.t);
var vv=v*(1+0.8*S.gustK);
if(S.scud){
S.scud.forEach(function(c){c.x+=sd*vv*0.5*c.sp*dt;if(sd>0&&c.x-c.w>g.W)c.x=-c.w;if(sd<0&&c.x+c.w<0)c.x=g.W+c.w;});
S.sheets.forEach(function(c){c.x+=sd*vv*1.6*c.sp*dt;if(sd>0&&c.x>g.W+c.w+60)c.x=-c.w-60;if(sd<0&&c.x<-c.w-60)c.x=g.W+c.w+60;});
S.spray.forEach(function(c){c.x+=sd*vv*1.2*c.sp*dt;if(sd>0&&c.x-c.w>g.W)c.x=-c.w;if(sd<0&&c.x+c.w<0)c.x=g.W+c.w;});
for(i=0;i<S.debris.length;i++){var d=S.debris[i];d.x+=sd*vv*1.4*d.sp*dt;d.y+=Math.sin(S.t*3+d.ph)*14*dt+6*dt;d.rot+=d.rs*dt;if(d.x<-40||d.x>g.W+40||d.y>g.H+10)S.debris[i]=newDebris(g,rng,false);}
if(S.t>S.nextBolt){S.bolt={t0:S.t,bolt:makeBolt(g,rng)};cue('thunder',{delay:Math.round((1.5+rng()*2.5)*100)/100});S.nextBolt=S.t+40+rng()*50;}
if(S.bolt&&lightningLevel(S.bolt,S.t)<0)S.bolt=null;
}
if(S.flakes)stepPowder(S,g,dt,rng,cue,vv/(1+0.8*S.gustK));
}
function drawGaleSky(sky,S,g){
if(!S.scud)return;
var spr=tintedSprite(g.LIT.id==='night'?[14,18,20]:[70,78,76]);
S.scud.forEach(function(c){stamp(sky,spr,c.x,c.y,c.w,c.h,c.a*1.6);});sky.globalAlpha=1;
}
function drawGaleFx(ctx,S,g){
var night=g.LIT.id==='night',sd=(g.wind||{side:1}).side,i;
if(S.sheets){
var rc=night?[120,134,150]:[214,222,226];
S.sheets.forEach(function(c){
var gr=ctx.createLinearGradient(c.x-c.w,0,c.x+c.w,0),a2=c.a*(1+S.gustK);gr.addColorStop(0,rgb(rc,0));gr.addColorStop(0.3,rgb(rc,a2*0.6));gr.addColorStop(0.5,rgb(rc,a2));gr.addColorStop(0.7,rgb(rc,a2*0.6));gr.addColorStop(1,rgb(rc,0));
ctx.save();ctx.transform(1,0,sd*40/g.H,1,0,0);ctx.fillStyle=gr;ctx.fillRect(c.x-c.w,0,c.w*2,g.H);ctx.restore();});
var ms=tintedSprite(night?[90,100,116]:[230,234,236]);
S.spray.forEach(function(c){stamp(ctx,ms,c.x,c.y,c.w,10,c.a*(1+S.gustK));});ctx.globalAlpha=1;
for(i=0;i<S.debris.length;i++){var d=S.debris[i];ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.rot);ctx.scale(1,0.3+0.7*Math.abs(Math.sin(d.rot*0.7)));if(d.twig){ctx.strokeStyle=rgb(mulc([90,70,52],g.tint));ctx.lineWidth=0.45;ctx.beginPath();ctx.moveTo(-d.sz*1.4,0);ctx.lineTo(d.sz*1.4,0);ctx.moveTo(0,0);ctx.lineTo(d.sz*0.6,-d.sz*0.6);ctx.stroke();}else{ctx.fillStyle=rgb(mulc(d.col,g.tint));ctx.beginPath();ctx.ellipse(0,0,d.sz,d.sz*0.5,0,0,TAU);ctx.fill();}ctx.restore();}
}
if(S.flakes)drawPowder(ctx,S,g);
}
function drawWhitecaps(ctx,S,g){
if(!S||!S.caps||!S.caps.length)return;
var sd=(g.wind||{side:1}).side;
ctx.strokeStyle='rgba(236,242,240,0.5)';ctx.lineWidth=0.45;ctx.lineCap='round';
S.caps.forEach(function(q,i){var c=P(q[0],WL,q[1]),ph=(S.t*1.7+i*0.37)%1,l=0.18*c.k;ctx.globalAlpha=Math.sin(ph*Math.PI)*(0.5+0.5*S.gustK);ctx.beginPath();ctx.moveTo(c.x+sd*(ph*0.3-0.15)*c.k,c.y);ctx.lineTo(c.x+sd*(ph*0.3-0.15)*c.k-sd*l,c.y+0.2);ctx.stroke();});
ctx.globalAlpha=1;ctx.lineCap='butt';
}
function galeBurstAt(S,t){
if(!S||S.burstT===undefined)return 0;
var u=t-S.burstT;if(u<0||u>S.burstDur)return 0;
if(u<1)return sstep(0,1,u);
var e0=S.burstDur-S.burstEase;return u<e0?1:1-sstep(0,1,(u-e0)/S.burstEase);
}
function powderDot(col){
var k='pd'+col.join(',');if(SPR[k])return SPR[k];
var N=24,c=mkCanvas(N,N),x=c.getContext('2d'),gr=x.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);
gr.addColorStop(0,rgb(col,1));gr.addColorStop(0.35,rgb(col,0.75));gr.addColorStop(0.7,rgb(col,0.22));gr.addColorStop(1,rgb(col,0));
x.fillStyle=gr;x.fillRect(0,0,N,N);SPR[k]=c;return c;
}
function powderTex(i,col){
var k='pv'+i+col.join(',');if(SPR[k])return SPR[k];
var w=192,h=72,c=mkCanvas(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
for(var y=0;y<h;y++)for(var q=0;q<w;q++){
var dx=(q-w/2)/(w/2),dy=(y-h/2)/(h/2),e=sstep(0,0.75,1-(dx*dx+dy*dy));
var n=NZ.fbm(q*0.028+i*17.3,y*0.085+i*5.1,4),a=e*sstep(0.32,0.78,n),o=(y*w+q)*4;
d[o]=col[0];d[o+1]=col[1];d[o+2]=col[2];d[o+3]=Math.round(255*a);
}
x.putImageData(im,0,0);SPR[k]=c;return c;
}
function powderTile(layer,col,sc){
var T=Math.max(64,Math.round(150*sc)),k='pt'+layer+col.join(',')+T;if(SPR[k])return SPR[k];
var c=mkCanvas(T,T),x=c.getContext('2d'),r=mulberry32(4100+layer*77),dot=powderDot(col);
for(var i=0;i<610;i++){
var mid=i>=460,px=r()*T,py=r()*T,rad=(mid?0.45+r()*0.5:0.24+r()*0.3)*sc,a=mid?0.45+r()*0.45:0.3+r()*0.45;
x.globalAlpha=a;
for(var ox=-1;ox<=1;ox++)for(var oy=-1;oy<=1;oy++){var qx=px+ox*T,qy=py+oy*T;if(qx>-rad&&qx<T+rad&&qy>-rad&&qy<T+rad)x.drawImage(dot,qx-rad,qy-rad,rad*2,rad*2);}
}
SPR[k]={c:c,T:T};return SPR[k];
}
function newGrain(g,rng,x,y){
var d=Math.pow(rng(),1.3);
return{x:x,y:y,d:d,sp:0.75+rng()*0.5,ph:rng()*TAU,r:(0.32+d*1.15)*(0.7+rng()*0.6),a:(0.3+0.6*rng())*(0.45+0.55*d)};
}
function makePowder(S,g,rng){
var n=Math.round(g.W*g.H/1000*3.4),extra=Math.round(n*1.1),i;
S.flakes=[];for(i=0;i<n+extra;i++)S.flakes.push(newGrain(g,rng,rng()*(g.W+40)-20,rng()*(g.H+20)-10));
S.nBase=n;
S.lay=[{x:0,y:0,k:0.55,f:9}];
S.veils=[];for(i=0;i<6;i++)S.veils.push({x:rng()*(g.W+300)-150,y:g.H*(0.08+0.88*Math.pow(rng(),0.7)),w:130+rng()*160,h:30+rng()*60,sp:0.9+rng()*0.6,a:0.12+rng()*0.14,tex:i%3,ph:rng()*TAU});
S.drifts=[];S.driftAcc=0;S.nextBurst=6+rng()*8;S.burstT=-99;S.burstDur=0;S.burstEase=2.6;
}
function stepPowder(S,g,dt,rng,cue,v){
var Wd=g.wind||{side:1,s:1},sd=Wd.side,t=S.t,i,W2=g.W,H2=g.H;
if(t>S.nextBurst){S.burstT=t;S.burstEase=2.2+rng()*1.2;S.burstDur=1+1.2+rng()*1.8+S.burstEase;S.nextBurst=t+8+rng()*17;cue('gust');}
var bk=galeBurstAt(S,t),V=v*(1+1.5*bk);
for(i=0;i<S.flakes.length;i++){
var f=S.flakes[i],base=V*(0.35+1.25*f.d)*f.sp;
var sw=Math.sin(f.y*0.045+t*1.3+Math.sin(f.x*0.021-sd*t*0.8+f.ph*0.3));
var lift=Math.sin(f.x*0.032-sd*t*2.1+f.ph)*Math.cos(f.y*0.038+t*0.7);
f.x+=sd*base*(1+0.45*sw)*dt;
f.y+=((9+16*f.d)+(12+22*f.d)*(1+bk)*lift)*dt;
if(f.x>W2+22||f.x<-22)S.flakes[i]=newGrain(g,rng,sd>0?-20:W2+20,rng()*(H2+20)-10);
else if(f.y>H2+10)S.flakes[i]=newGrain(g,rng,rng()*(W2+40)-20,-8);
else if(f.y<-14)S.flakes[i]=newGrain(g,rng,rng()*(W2+40)-20,H2+6);
}
S.lay.forEach(function(L2,j){L2.x+=sd*V*L2.k*dt;L2.y+=(L2.f+10*(1+bk)*Math.sin(t*(0.7+0.3*j)+j*2))*dt;});
S.veils.forEach(function(c){c.x+=sd*V*0.85*c.sp*dt;c.y+=Math.sin(t*0.4+c.ph)*4*dt;if(sd>0&&c.x-c.w/2>W2)c.x=-c.w/2;if(sd<0&&c.x+c.w/2<0)c.x=W2+c.w/2;});
S.driftAcc+=dt*(1.4+4.5*bk);
while(S.driftAcc>=1&&S.drifts.length<26){
S.driftAcc-=1;var r=rng(),x,y,tops=g.swayTops;
if(r<0.45){x=rng()*W2;y=g.horizonY+8+rng()*(H2-g.horizonY-8);}
else if(r<0.72||!tops||!tops.length){x=rng()*W2;y=g.horizonY-3-rng()*14;}
else{var tp=tops[(rng()*tops.length)|0];x=tp.x+(rng()-0.5)*tp.w;y=tp.y+4+rng()*10;}
S.drifts.push({x:x,y:y,t0:t,life:1.6+rng()*2,w0:6+rng()*8,w1:36+rng()*50,vx:sd*V*(0.45+0.4*rng()),vy:-(9+rng()*18),a:0.14+rng()*0.16,tex:(rng()*3)|0});
}
if(S.driftAcc>1)S.driftAcc=1;
for(i=S.drifts.length-1;i>=0;i--){var p=S.drifts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy*=0.985;if(t-p.t0>p.life)S.drifts.splice(i,1);}
}
function drawPowder(ctx,S,g){
var L=g.LIT,night=L.id==='night',dusk=L.id==='dusk',col=night?[178,190,222]:dusk?[240,232,236]:[248,250,255],t=S.t,i;
var bk=galeBurstAt(S,t),nk=night?0.75:1,sd=(g.wind||{side:1}).side;
S.veils.forEach(function(c){ctx.globalAlpha=Math.min(1,c.a*(1+1.3*bk)*nk);ctx.drawImage(powderTex(c.tex,col),c.x-c.w/2,c.y-c.h/2,c.w,c.h);});
S.drifts.forEach(function(p){
var u=(t-p.t0)/p.life;if(u<0||u>1)return;var w=lerp(p.w0,p.w1,Math.pow(u,0.7)),h=w*0.4;
ctx.globalAlpha=p.a*Math.sin(Math.PI*Math.pow(u,0.6))*nk;ctx.drawImage(powderTex(p.tex,col),p.x-w*(0.5+0.2*sd),p.y-h*0.6,w,h);
});
var dsc=ctx.canvas.width/g.W;
ctx.save();ctx.setTransform(1,0,0,1,0,0);
S.lay.forEach(function(L2,j){
var tl=powderTile(j,col,dsc),T=tl.c.width,stx=1+0.45*bk,ox=Math.round(((L2.x*dsc/stx)%T+T)%T),oy=Math.round(((L2.y*dsc)%T+T)%T);
if(!tl.pat)tl.pat=ctx.createPattern(tl.c,'repeat');
ctx.globalAlpha=Math.min(1,0.8*(1+0.5*bk)*nk);
if(stx<1.01)stx=1;ctx.setTransform(stx,0,0,1,ox*stx,oy);ctx.fillStyle=tl.pat;ctx.fillRect(-ox,-oy,ctx.canvas.width/stx+T,ctx.canvas.height+T);
});
ctx.restore();
var spr=powderDot(col),n=Math.min(S.flakes.length,S.nBase+Math.round((S.flakes.length-S.nBase)*bk)),sm=0.6+1.6*bk;
for(i=0;i<n;i++){
var f=S.flakes[i],dw=f.r*2*(1+f.d*sm),dh=f.r*2;
ctx.globalAlpha=f.a*nk;ctx.drawImage(spr,f.x-dw*0.5,f.y-dh*0.5,dw,dh);
}
if(bk>0.01){
var fog=night?[120,130,160]:dusk?[226,220,226]:[240,242,246],u2=clamp((t-S.burstT)/S.burstDur),cx=sd>0?lerp(-0.7,1.7,u2)*g.W:lerp(1.7,-0.7,u2)*g.W;
ctx.globalAlpha=0.2*bk;ctx.fillStyle=rgb(fog);ctx.fillRect(0,0,g.W,g.H);
var tx=powderTex(0,col);
ctx.globalAlpha=0.7*bk*nk;ctx.drawImage(tx,cx-g.W*0.8,-g.H*0.25,g.W*1.6,g.H*1.5);
}
ctx.globalAlpha=1;
}
var LIGHTS=lightsFor('garden');
function moonLayer(gc,obj){
var M=MOONP,g0=GLOWS.length,sk=SKYM;
return moonCrisp(gc,obj,M,KS,function(kx){SKYM=null;MOONKEY=true;try{paintBackdrop(kx);}finally{MOONKEY=false;SKYM=sk;GLOWS.length=g0;MOONP=M;}});
}
function drawBoltSky(sky,S){if(S&&S.bolt)drawLightning(sky,null,S.bolt,S.t);}
function drawFlash(ctx,S,g){if(S&&S.bolt)drawLightningFlash(ctx,g,S.bolt,S.t);}
function paintRainbowG(ctx,yo){if(LIT.after&&SEA.id==='summer'&&LIT.id==='day')paintRainbow(ctx,W,LIT,yo+150,132,0.24);}
return{pull:pull,fn:{drawBoltSky:drawBoltSky,drawFlash:drawFlash,drawGaleFx:drawGaleFx,drawGaleSky:drawGaleSky,drawRainRipples:drawRainRipples,drawWeatherFx:drawWeatherFx,drawWhitecaps:drawWhitecaps,galeBurstAt:galeBurstAt,makeGaleFx:makeGaleFx,makeWeatherFx:makeWeatherFx,moonLayer:moonLayer,moonSpot:moonSpot,paintBackdrop:paintBackdrop,paintFog:paintFog,stepGaleFx:stepGaleFx,stepWeatherFx:stepWeatherFx,weatherInfo:weatherInfo,weatherLight:weatherLight,windVec:windVec},pure:{drawBoltSky:1,drawFlash:1,galeBurstAt:1,makeGaleFx:1,makeWeatherFx:1,stepGaleFx:1,stepWeatherFx:1,weatherInfo:1,weatherLight:1,windVec:1},val:{LIGHTS:LIGHTS,WEATHERS:WEATHERS},mut:{MOONCUT:function(v){if(arguments.length)MOONCUT=v;return MOONCUT;},MOONP:function(v){if(arguments.length)MOONP=v;return MOONP;}}};
};
WORLD.town=function(host){
var AQ,BF,CAM,DQ,F,GLOWS,GROUND_FAR,H,KS,LIT,MODE,P,SEA,SEASONS,W,WIND_LEAN,boxWalls,fwAvoid,fwLaunchPts,fwSkyFloor,gWind,groundAt,hillClear,hillH,lightTint,skyBand,softBlur,sprite,stamp,tintedSprite,tmpCanvas,townPlan,waterAt;
function pull(){var s=host();AQ=s.AQ;BF=s.BF;CAM=s.CAM;DQ=s.DQ;F=s.F;GLOWS=s.GLOWS;GROUND_FAR=s.GROUND_FAR;H=s.H;KS=s.KS;LIT=s.LIT;MODE=s.MODE;P=s.P;SEA=s.SEA;SEASONS=s.SEASONS;W=s.W;WIND_LEAN=s.WIND_LEAN;boxWalls=s.boxWalls;fwAvoid=s.fwAvoid;fwLaunchPts=s.fwLaunchPts;fwSkyFloor=s.fwSkyFloor;gWind=s.gWind;groundAt=s.groundAt;hillClear=s.hillClear;hillH=s.hillH;lightTint=s.lightTint;skyBand=s.skyBand;softBlur=s.softBlur;sprite=s.sprite;stamp=s.stamp;tintedSprite=s.tintedSprite;tmpCanvas=s.tmpCanvas;townPlan=s.townPlan;waterAt=s.waterAt;}
var RANGE_PATH=null;
function paintBackdrop(ctx,noClouds){
var L=LIT,yo=skyBand(),night=L.name==='night',dusk=L.name==='dusk',i;
var top=mixc(L.skyTop,SEA.sky,night?0:0.25),hor=L.skyHor,yH=100+yo;
paintSkyGradient(ctx,top,hor,W,yH,yH+60);
var sx=W*L.sunX,sy=yo+100*L.sunY;
if(night){var mq=moonSpot(F.event==='tsukimi',true);sx=mq.x;sy=mq.y;}
paintSunGlow(ctx,L,sx,sy,240,W,yH+60);
if(dusk){
var eg=ctx.createLinearGradient(0,0,sx,0);eg.addColorStop(0,'rgba(128,126,178,0.42)');eg.addColorStop(0.45,'rgba(150,134,180,0.26)');eg.addColorStop(1,'rgba(170,140,170,0)');
ctx.fillStyle=eg;ctx.fillRect(0,0,W,yH+60);
}
var bigMoon=F.event==='tsukimi'&&(night||dusk);
var overcast=F.wx&&F.wx!=='clear';
var bkH=Math.max(18,yo*0.62),bkC=night?[6,8,20]:dusk?[34,40,92]:L.name==='morning'?[84,116,170]:[52,84,146],bkA=(night?0.55:0.78)*(overcast?(F.wx==='cloudy'?0.45:0.25):1);
if(overcast)bkC=mixc(bkC,[96,104,120],0.5);
var bkg=ctx.createLinearGradient(0,0,0,bkH);bkg.addColorStop(0,rgb(bkC,bkA));bkg.addColorStop(0.3,rgb(bkC,bkA*0.78));bkg.addColorStop(0.7,rgb(bkC,bkA*0.22));bkg.addColorStop(1,rgb(bkC,0));ctx.fillStyle=bkg;ctx.fillRect(0,0,W,bkH);
if(overcast)paintOvercast(ctx,yo,F.wx);
if(F.after&&SEA.name==='summer'&&L.name==='day')paintRainbow(ctx,W,L,yo+122,112,0.3);
if(night&&(!overcast||F.wx==='cloudy'))paintStars(ctx,W,yH);
if(dusk&&!overcast)paintDuskSun(ctx,sx,sy,7);
var smallMoon=night&&!bigMoon&&(!overcast||F.wx==='cloudy')&&!(L.mph&&!L.mph.on);
if(!noClouds){
var cl=tmpCanvas(Math.max(2,Math.round(ctx.canvas.width/2)),Math.max(2,Math.round(ctx.canvas.height/2))),clx=cl.getContext('2d'),ks=cl.width/W;
clx.setTransform(ks,0,0,ks,0,0);paintClouds(clx,yo,night,dusk);
ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingQuality='high';ctx.drawImage(softBlur(cl,Math.max(1,ks*0.6)),0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();
}
paintRanges(ctx,yo,bigMoon,night,smallMoon);
}
function moonLook(bigMoon,night){
if(!bigMoon)return{warmth:0.05,haze:0.2,alt:0.9,tilt:0.1,glow:false,ph:LIT.mph||undefined};
return night?{warmth:0.1,haze:0.3,alt:0.85,tilt:0.12}:{warmth:0.95,haze:0.8,alt:0.05,tilt:0.5,hazeCol:LIT.haze,bright:1.02};
}
var MOONP=null,MOONKEY=false;
function drawMoonAt(ctx,bigMoon,night){
var ms0=moonSpot(bigMoon,night),mx=ms0.x,my=ms0.y,mr=ms0.r,mo=moonLook(bigMoon,night);
if(MOONKEY){ctx.fillStyle='rgb(255,0,255)';ctx.beginPath();ctx.ellipse(mx,my,mr+0.3,(mr+0.3)*(1-0.045*(1-mo.alt)),0,0,TAU);ctx.fill();return;}
if(!bigMoon){var mg=ctx.createRadialGradient(mx,my,mr*0.5,mx,my,mr*6);mg.addColorStop(0,'rgba(220,230,255,'+(0.38*(LIT.mph?0.1+0.9*LIT.mph.k:1)).toFixed(3)+')');mg.addColorStop(1,'rgba(200,215,255,0)');ctx.fillStyle=mg;ctx.fillRect(mx-mr*6,my-mr*6,mr*12,mr*12);}
paintFullMoon(ctx,mx,my,mr,mo);
if(MODE==='n')MOONP={x:mx,y:my,r:mr,o:mo};
}
function moonPos(){var big=F.event==='tsukimi'&&(LIT.name==='night'||LIT.name==='dusk'),m=moonSpot(big,LIT.name==='night');return{x:m.x,y:m.y};}
var MOON_SPOT=null;
function skyTopAt(sx,yo){
var n=NZ.fbm(sx*0.02+10,3.1,4),rdg=1-Math.abs(NZ.n2(sx*0.034+11,1.5)*2-1),y=yo+44-12*(n*1.5+rdg*0.18)+6.6;
for(var z=84;z<=126;z+=1.5){
var X=CAM.x,yy=0,d=1;
for(var it=0;it<3;it++){d=-(yy-CAM.y)*CAM.s+(z-CAM.z)*CAM.c;X=CAM.x+(sx-CAM.cx)*d/CAM.F;yy=hillH(X,z)+(hillClear(X,z)?0.3:3.4);}
var u=(yy-CAM.y)*CAM.c+(z-CAM.z)*CAM.s;y=Math.min(y,CAM.cy-CAM.F*u/d);
}
return y;
}
function moonSpot(big,night){
var key=[W,H,CAM.cy,CAM.F,CAM.x,CAM.z,CAM.s,big,night].join();
if(MOON_SPOT&&MOON_SPOT.key===key)return MOON_SPOT;
var W16=Math.min(W,H*16/9),o16=(W-W16)/2;
var yo=skyBand(),top=3,tx=o16+W16*(big?(night?0.4:0.33):0.42),best=null;
for(var sx=o16+W16*0.24;sx<=o16+W16*0.58;sx+=2){
var sk=Math.min(skyTopAt(sx-6,yo),skyTopAt(sx,yo),skyTopAt(sx+6,yo)),sc=sk-Math.abs(sx-tx)*0.12;
if(!best||sc>best.sc)best={sc:sc,x:sx,sk:sk};
}
var room=best.sk-top,r,y;
if(big&&!night){r=clamp(room/2.35,3.2,16.5);y=best.sk-1.1*r;}
else{
var want=big?12:6.2,lift=big?1.5:2.4;
r=clamp((room-2)/(2+lift),3,want);y=Math.max(top+r+1,best.sk-Math.max((1+lift)*r,room*(big?0.3:0.45)));
if(y+r>best.sk-1){r=clamp((room-1)/2,2.6,r);y=top+r+0.5;}
}
MOON_SPOT={key:key,x:best.x,y:y,r:r,sk:best.sk};
return MOON_SPOT;
}
function farRangeModel(ctx,pts,lcol,haze,Ly,yo,sunL,lt){
var r=mulberry32(611),n=pts.length,i,j,sp,x0=pts[0][0],x1=pts[n-1][0];
function ridgeY(x){var f=clamp((x-x0)/(x1-x0))*(n-1),a=Math.floor(f),b=Math.min(n-1,a+1);return lerp(pts[a][1],pts[b][1],f-a);}
var T0=ctx.getTransform(),cw=ctx.canvas.width,chh=ctx.canvas.height,SC=mkCanvas(cw,chh),sx=SC.getContext('2d'),MK=mkCanvas(cw,1),mkx=MK.getContext('2d'),real=ctx;
for(sp=0;sp<4;sp++){
sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='source-over';sx.clearRect(0,0,cw,chh);sx.setTransform(T0);ctx=sx;
var dy=5+sp*3.2+r()*2,amp=3+r()*3,fr=0.018+r()*0.02,ph=r()*10,path=new Path2D(),crest=[];
for(var x=x0;x<=x1;x+=3){var y=ridgeY(x)+dy+(NZ.n2(x*fr+ph,sp*3.7)-0.5)*amp*2-Math.abs(Math.sin(x*fr*2.3+ph))*amp*0.6;y=Math.max(y,ridgeY(x)+1.5);crest.push([x,y]);}
path.moveTo(x0,crest[0][1]+40);crest.forEach(function(q){path.lineTo(q[0],q[1]);});path.lineTo(x1,crest[crest.length-1][1]+40);path.closePath();
var top=Math.min.apply(null,crest.map(function(q){return q[1];})),lit=mixc(lcol,mulc([250,244,228],lt),0.42),shd=mixc(scl(lcol,0.78),[60,80,124],0.25);
var band=new Path2D();crest.forEach(function(q,qi){if(qi)band.lineTo(q[0],q[1]-0.2);else band.moveTo(q[0],q[1]-0.2);});for(j=crest.length-1;j>=0;j--)band.lineTo(crest[j][0],crest[j][1]-6);band.closePath();
var gs=ctx.createLinearGradient(0,top-6,0,top+1);gs.addColorStop(0,rgb(shd,0));gs.addColorStop(1,rgb(shd,0.3));ctx.fillStyle=gs;ctx.fill(band);
var g=ctx.createLinearGradient(0,top,0,top+12);g.addColorStop(0,rgb(lit,0.45));g.addColorStop(0.3,rgb(mixc(lit,lcol,0.5),0.24));g.addColorStop(1,rgb(lcol,0));ctx.fillStyle=g;ctx.fill(path);
for(j=1;j<crest.length-1;j++){var sl=(crest[j+1][1]-crest[j-1][1])*sunL,a=clamp(Math.abs(sl)/4)*0.12;if(a<0.01)continue;var gx=ctx.createLinearGradient(0,crest[j][1],0,crest[j][1]+7);gx.addColorStop(0,rgb(sl>0?shd:lit,a));gx.addColorStop(1,rgb(sl>0?shd:lit,0));ctx.fillStyle=gx;ctx.fillRect(crest[j][0]-1.6,crest[j][1],3.2,7);}
var mg=ctx.createLinearGradient(0,top+5,0,top+14);mg.addColorStop(0,rgb(haze,0));mg.addColorStop(1,rgb(haze,0.18*(LIT.hazeK||1)));ctx.fillStyle=mg;ctx.fill(path);
var im=mkx.createImageData(cw,1),dd=im.data;for(var px=0;px<cw;px++){var lx=(px-T0.e)/T0.a,v=sstep(0.42,0.62,NZ.fbm(lx*0.006+sp*5.3+2,sp*1.7,3));dd[px*4+3]=255*v;}mkx.putImageData(im,0,0);
sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='destination-in';sx.imageSmoothingEnabled=true;sx.drawImage(MK,0,0,cw,1,0,0,cw,chh);sx.globalCompositeOperation='source-over';
ctx=real;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(SC,0,0);ctx.restore();
}
SC.width=SC.height=0;MK.width=MK.height=0;
if(SEA.name==='spring'||SEA.name==='summer'){
var fc=mixc(mulc(SEA.name==='spring'?[96,126,96]:[70,104,88],lt),haze,0.55),cnt=Math.round(900*Math.min(2,DQ));
ctx.fillStyle=rgb(fc,0.1);ctx.beginPath();
for(i=0;i<cnt;i++){var xx=x0+r()*(x1-x0),ry=ridgeY(xx),yy=ry+3+Math.pow(r(),0.7)*26,rr=0.6+r()*0.8;ctx.moveTo(xx+rr,yy);ctx.ellipse(xx,yy,rr,rr*0.7,0,0,TAU);}
ctx.fill();
}
}
function rangeShade(ctx,pts,sunL,col,aMax){
var n=pts.length,i,j,k,S=new Float32Array(n),A=new Float32Array(n),y0=1e9,y1=-1e9,DEPTH=11,RS=0.5;
for(i=0;i<n;i++){S[i]=(pts[Math.min(n-1,i+1)][1]-pts[Math.max(0,i-1)][1])*sunL;y0=Math.min(y0,pts[i][1]);y1=Math.max(y1,pts[i][1]);}
var Wt=[1,2,3,4,3,2,1];
for(i=0;i<n;i++){var s=0,ws=0;for(k=-3;k<=3;k++){var ii=i+k;if(ii<0||ii>=n)continue;s+=S[ii]*Wt[k+3];ws+=Wt[k+3];}A[i]=sstep(0.04,0.5,s/ws);}
y0-=1;y1+=DEPTH+2;
var cw=n,ch=Math.max(2,Math.ceil((y1-y0)/RS)),c=mkCanvas(cw,ch),cx=c.getContext('2d'),im=cx.createImageData(cw,ch),D=im.data;
var rgbv=/(\d+)\D+(\d+)\D+(\d+)/.exec(col),cr=+rgbv[1],cg=+rgbv[2],cb=+rgbv[3];
for(i=0;i<cw;i++)for(j=0;j<ch;j++){
var y=y0+(j+0.5)*RS,t0=y-pts[i][1],sh=sunL*Math.max(0,t0)/6,fi=clamp(i+sh,0,n-1),i0=Math.floor(fi),f=fi-i0,i1=Math.min(n-1,i0+1);
var ridge=pts[i0][1]*(1-f)+pts[i1][1]*f,t=y-ridge,a=(A[i0]*(1-f)+A[i1]*f)*(1-sstep(2.5,DEPTH,Math.max(0,t)));
var o=(j*cw+i)*4;D[o]=cr;D[o+1]=cg;D[o+2]=cb;D[o+3]=Math.round(255*aMax*a);
}
cx.putImageData(im,0,0);
ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(c,pts[0][0]-1,y0,cw*2,ch*RS);ctx.restore();
c.width=c.height=0;
}
function paintRanges(ctx,yo,bigMoon,night,smallMoon){
var L=LIT,haze=L.haze,lt=lightTint(1),rng=mulberry32(301),sunL=L.sunX<0.5?-1:1;
var layers=[{y:30,amp:17,col:[122,136,160],hz:0.62,f:0.011,ridge:1},{y:44,amp:12,col:[86,104,100],hz:0.48,f:0.02,ridge:0.4}];
layers.forEach(function(Ly,li){
var pts=[],x2;
for(x2=-10;x2<=W+10;x2+=2){
var n=NZ.fbm(x2*Ly.f+li*7+3,li*3.1,4),rdg=1-Math.abs(NZ.n2(x2*Ly.f*1.7+11,li+0.5)*2-1);
pts.push([x2,yo+Ly.y-Ly.amp*(n*1.5+rdg*0.45*Ly.ridge)+Ly.amp*0.55]);
}
var path=new Path2D();path.moveTo(-10,yo+170);path.lineTo(pts[0][0],pts[0][1]);
for(x2=1;x2<pts.length-1;x2++)path.quadraticCurveTo(pts[x2][0],pts[x2][1],(pts[x2][0]+pts[x2+1][0])/2,(pts[x2][1]+pts[x2+1][1])/2);
path.lineTo(pts[pts.length-1][0],pts[pts.length-1][1]);path.lineTo(W+10,yo+170);path.closePath();
if(li===1)RANGE_PATH=path;
var lcol=mixc(mulc(Ly.col,lt),haze,Ly.hz);if(li===0&&!SEA.snow)lcol=mixc(lcol,mulc([108,128,168],lt),0.18);
if(SEA.snow)lcol=mixc(lcol,mulc([232,236,246],lt),0.5-li*0.15);
ctx.fillStyle=rgb(lcol);ctx.fill(path);
ctx.save();ctx.clip(path);
var lp=new Path2D(),i,k;
for(i=1;i<pts.length-1;i++){
if(rng()<0.1){var gx=pts[i][0],gy=pts[i][1]+1.5,len=4+rng()*9,qx=gx+(rng()-0.5)*3,ex=gx+(rng()-0.5)*5;lp.moveTo(gx-0.3,gy);lp.quadraticCurveTo(qx-0.18,gy+len*0.5,ex,gy+len);lp.quadraticCurveTo(qx+0.18,gy+len*0.5,gx+0.3,gy);lp.closePath();}
}
rangeShade(ctx,pts,sunL,rgb(mixc(scl(lcol,0.86),haze,0.1)),0.35);
if(li===0)farRangeModel(ctx,pts,lcol,haze,Ly,yo,sunL,lt);
ctx.fillStyle=rgb(scl(lcol,0.9),0.2);ctx.fill(lp);
if(li===0&&SEA!==SEASONS.summer){
var sl=yo+Ly.y-Ly.amp*(SEA.snow?0.15:0.62),sp=new Path2D(),sA=SEA.snow?0.85:0.7,sc0=mulc([246,248,252],lt);
sp.moveTo(-10,sl);for(k=0;k<=120;k++){var xx=-10+k*(W+20)/120;sp.lineTo(xx,sl+0.5+(NZ.n2(xx*0.12,4)-0.5)*5+Math.sin(xx*0.9)*0.8);}
sp.lineTo(W+10,-50);sp.lineTo(-10,-50);sp.closePath();
var sg2=ctx.createLinearGradient(0,sl-7,0,sl+3);sg2.addColorStop(0,rgb(sc0,sA));sg2.addColorStop(0.4,rgb(sc0,sA*0.85));sg2.addColorStop(0.75,rgb(sc0,sA*0.35));sg2.addColorStop(1,rgb(sc0,0));
ctx.save();ctx.clip(sp);ctx.fillStyle=sg2;ctx.fill(path);
ctx.fillStyle=rgb(mulc([200,206,220],lt),0.32);ctx.fill(lp);ctx.restore();
}
if(li===1)paintFarWoods(ctx,pts,lcol,haze,lt,yo,rng);
var mg=ctx.createLinearGradient(0,yo+Ly.y-2,0,yo+Ly.y+Ly.amp*1.3);mg.addColorStop(0,rgb(haze,0));mg.addColorStop(1,rgb(haze,0.55*L.hazeK));ctx.fillStyle=mg;ctx.fillRect(-10,yo+Ly.y-2,W+20,172-Ly.y);
ctx.restore();
if(li===0&&(bigMoon||smallMoon))drawMoonAt(ctx,bigMoon,night);
});
}
function paintFarWoods(ctx,pts,lcol,haze,lt,yo,rng){
var pal=SEA.forest,NB=4,paths=[],i;
for(i=0;i<pal.length*NB;i++)paths.push(new Path2D());
var dq=Math.min(2,DQ),cnt=Math.round(3400*dq);
for(i=0;i<cnt;i++){
var x=rng()*(W+20)-10,ix=Math.max(0,Math.min(pts.length-1,Math.round((x+10)/2))),yr=pts[ix][1],y=yr+0.6+Math.pow(rng(),1.7)*64;
var r=(0.45+rng()*0.5)/Math.sqrt(dq)*(1+(y-yr)*0.012),ci=rng()<0.62?(rng()<0.5?4:5):(rng()*4)|0;
if(SEA.name==='spring'&&ci===3&&rng()<0.4)ci=2;
var b=Math.min(NB-1,(rng()*NB)|0),p=paths[ci*NB+b];p.moveTo(x+r,y);p.ellipse(x,y,r,r*0.85,0,0,TAU);
}
for(i=0;i<paths.length;i++){var c=mulc(scl(pal[(i/NB)|0],0.7+(i%NB)*0.16),lt);ctx.fillStyle=rgb(mixc(c,haze,0.5),0.75);ctx.fill(paths[i]);}
var fc=SEA.paddy==='flood'?[138,156,150]:SEA.paddy==='green'?[110,150,70]:SEA.paddy==='gold'?[214,184,90]:SEA.snow?[236,240,246]:[150,136,110];
[[0.18,14,7],[0.71,18,6]].forEach(function(t){
var cx=t[0]*W,ix=Math.round((cx+10)/2),y0=pts[ix][1]+5;
for(var s=0;s<t[2];s++){
var yy=y0+s*1.55+(rng()-0.5)*0.4,w=t[1]*(0.45+0.45*Math.sin((s+1)/(t[2]+1)*Math.PI))*(0.75+0.5*rng()),sx0=cx+(s-t[2]/2)*1.1+(rng()-0.5)*2.4,gap=rng()<0.4?0.3+rng()*0.4:-1;
var segs=gap>0?[[sx0-w/2,sx0-w/2+w*gap-0.8],[sx0-w/2+w*gap+0.8,sx0+w/2]]:[[sx0-w/2,sx0+w/2]];
segs.forEach(function(sg){if(sg[1]-sg[0]<1.2)return;var mx=(sg[0]+sg[1])/2;
ctx.strokeStyle=rgb(mixc(mulc(fc,lt),haze,0.56),SEA.paddy==='flood'?0.42:0.72);ctx.lineWidth=SEA.paddy==='flood'?0.65:0.8;ctx.beginPath();ctx.moveTo(sg[0],yy+0.5);ctx.quadraticCurveTo(mx,yy-0.6,sg[1],yy+0.3);ctx.stroke();
ctx.strokeStyle=rgb(mixc(mulc(scl(pal[4],0.9),lt),haze,0.5),0.5);ctx.lineWidth=0.4;ctx.beginPath();ctx.moveTo(sg[0],yy+1.0);ctx.quadraticCurveTo(mx,yy-0.1,sg[1],yy+0.8);ctx.stroke();});
}
});
var hx=W*0.56,hi=Math.round((hx+10)/2),hy=pts[hi][1]+9,rc=mixc(mulc([70,72,80],lt),haze,0.45),tc2=mixc(mulc([150,130,96],lt),haze,0.45),wl=mixc(mulc([226,222,210],lt),haze,0.45);
for(i=0;i<7;i++){
var rx=hx+(i-3)*3.2+(rng()-0.5)*1.5,ry=hy+(i%3)*1.4,rw=1.6+rng();
ctx.fillStyle=rgb(wl);ctx.fillRect(rx-rw*0.4,ry,rw*0.8,0.9);
ctx.fillStyle=rgb(i%3?rc:tc2);ctx.beginPath();ctx.moveTo(rx-rw*0.6,ry+0.2);ctx.lineTo(rx-rw*0.25,ry-0.9);ctx.lineTo(rx+rw*0.25,ry-0.9);ctx.lineTo(rx+rw*0.6,ry+0.2);ctx.closePath();ctx.fill();
}
var px=hx+13,py=hy-1;ctx.fillStyle=rgb(rc);
for(i=0;i<4;i++){var ww=2.0-i*0.3,y2=py-i*1.5;ctx.beginPath();ctx.moveTo(px-ww,y2);ctx.lineTo(px+ww,y2);ctx.lineTo(px+ww*0.45,y2-0.7);ctx.lineTo(px-ww*0.45,y2-0.7);ctx.closePath();ctx.fill();}
ctx.fillRect(px-0.12,py-8.6,0.24,2.6);
if(LIT.lit){ctx.fillStyle='rgba(255,200,130,0.8)';for(i=0;i<4;i++)ctx.fillRect(hx+(i-1.5)*3.6,hy+0.3+(i%2)*1.2,0.5,0.4);}
}
function windVec(w,k){var a=w.dir*Math.PI/180,kk=k||1;return{h:Math.cos(a)*w.strength*kk,z:Math.sin(a)*w.strength*kk,s:w.strength*kk,sign:Math.cos(a)>=0?1:-1,dir:w.dir,k:kk};}
function weatherLight(L,w){
if(!w||w==='clear'||w==='after')return L;
var o={},k;for(k in L)o[k]=L[k];
var night=L.name==='night',dusk=L.name==='dusk',dark=w==='storm'?1:w==='typhoon'?0.95:w==='blizzard'?0.5:w==='rain'?0.6:w==='snow'?0.35:0.2;
var grey=night?[26,32,46]:dusk?[118,104,112]:w==='typhoon'?[132,146,128]:w==='blizzard'?[196,204,218]:[150,156,166];
var greyD=night?[14,18,30]:dusk?[70,62,74]:w==='typhoon'?[84,98,84]:w==='blizzard'?[156,166,184]:[96,102,116];
var g=mixc(grey,greyD,clamp((dark-0.3)/0.7));
var lift=w==='cloudy'?0.55:w==='snow'?0.75:0.85;
o.skyTop=mixc(L.skyTop,g,lift);o.skyHor=mixc(L.skyHor,mixc(g,[255,255,255],night?0:0.2),lift);
o.haze=mixc(L.haze,mixc(g,[255,255,255],night?0.05:0.25),lift*0.9);o.hazeK=L.hazeK*(1+dark*0.8);
o.sunc=scl(L.sunc,w==='cloudy'?0.55:w==='snow'?0.4:0.25-dark*0.08);
o.amb=scl(mixc(L.amb,[0.6,0.62,0.66],0.5),(night?1:1.12)*(1-dark*0.22));
o.shadowA=L.shadowA*(w==='cloudy'?0.35:0.12);o.bloom=L.bloom*0.6;
o.sunGlow='rgba(255,255,255,0)';o.wash=['rgba(200,210,220,0.12)','rgba(200,210,220,0.04)'];
if(L.grade)o.grade=L.grade.map(function(c){return mixc(c,[200,204,214],0.3);});
o.vig=scl(L.vig,1-dark*0.15);o.mist=Math.max(L.mist,wxWet(w)?0.45:L.mist);
if(w==='blizzard'){
o.haze=night?[56,64,88]:dusk?[168,166,180]:mixc([204,212,226],o.haze,0.15);o.hazeK=L.hazeK*3.4;o.win=Math.max(L.win,0.45);o.lit=true;
o.sunc=scl(L.sunc,0.1);o.amb=mulc(o.amb,night?[0.92,0.96,1.08]:[0.9,0.95,1.04]);o.shadowA=L.shadowA*0.05;o.bloom=L.bloom*0.4;
o.grade=night?(L.grade||[[255,255,255],[255,255,255],[255,255,255]]).map(function(c){return mulc(c,[0.9,0.94,1.04]);}):[[222,228,242],[232,237,247],[224,230,242]];
o.vig=scl(L.vig,0.92);o.blizzard=true;
}
if(w==='typhoon'){o.hazeK=L.hazeK*2.2;o.win=Math.max(L.win,0.25);}
if(w==='rain'||w==='storm')o.win=Math.max(L.win,0.15);
function tint(Q){var d=Math.max(0,Q.sun[1])*0.95;return[Q.amb[0]+Q.sunc[0]*d,Q.amb[1]+Q.sunc[1]*d,Q.amb[2]+Q.sunc[2]*d];}
var tb=tint(L),tw=tint(o),ft=L.foliageTint||[1,1,1];o.foliageTint=[clamp(ft[0]*tw[0]/tb[0],0.3,1.1),clamp(ft[1]*tw[1]/tb[1],0.3,1.1),clamp(ft[2]*tw[2]/tb[2],0.3,1.1)];
o.fog=w==='blizzard'?0.86:w==='typhoon'?0.45:w==='storm'?0.32:w==='rain'?0.24:w==='snow'?0.3:0.08;
if(L.moonSnow)o.moonSnow=w==='cloudy'?0.7:w==='snow'?0.55:w==='blizzard'?0.45:0.4;
o.wx=w;o.base=L;
return o;
}
function paintOvercast(ctx,yo,w){
var L=LIT,rng=mulberry32(77),dark=w==='storm'||w==='typhoon'?1:w==='rain'?0.6:w==='snow'||w==='blizzard'?0.4:0.2,yH=100+yo;
var lid=mixc(L.skyTop,[40,44,56],dark*0.35),g=ctx.createLinearGradient(0,0,0,yH);
g.addColorStop(0,rgb(lid,0.95));g.addColorStop(0.7,rgb(mixc(lid,L.skyHor,0.6),0.6));g.addColorStop(1,rgb(L.skyHor,0));ctx.fillStyle=g;ctx.fillRect(0,0,W,yH);
for(var i=0;i<26;i++){
var x=rng()*(W+80)-40,y=yo-10+rng()*52,rx=30+rng()*60,ry=5+rng()*9,c=mixc(lid,[20,24,34],0.1+rng()*0.25*dark);
var gg=ctx.createRadialGradient(x,y,0,x,y,rx);gg.addColorStop(0,rgb(c,0.45));gg.addColorStop(1,rgb(c,0));
ctx.save();ctx.translate(x,y);ctx.scale(1,ry/rx);ctx.translate(-x,-y);ctx.fillStyle=gg;ctx.fillRect(x-rx,y-rx,rx*2,rx*2);ctx.restore();
}
}
function whiteoutAlpha(fogMax){
return function(z){return fogMax*(0.05+0.95*Math.pow(clamp((z-2)/98),1.55));};
}
function paintWhiteout(ctx,bw,bh){
var night=LIT.name==='night',col=LIT.haze,lite=night?mixc(col,[148,154,172],0.35):mixc(col,[246,248,252],0.55),fa=whiteoutAlpha(LIT.fog),sign=WIND_LEAN>=0?1:-1,i;
ctx.save();ctx.setTransform(1,0,0,1,0,0);
var g=ctx.createLinearGradient(0,0,0,bh),yo=P(0,0,GROUND_FAR).y;
for(i=0;i<=24;i++){var y=i/24*H,gp=y>yo?groundAt(W/2,y):null,zz=gp?gp.z:GROUND_FAR+20;g.addColorStop(i/24,rgb(col,clamp(fa(zz),0,0.95)));}
ctx.fillStyle=g;ctx.fillRect(0,0,bw,bh);
var r=mulberry32(5150),slope=0.05*sign,n=Math.round(110*Math.sqrt(DQ)),tints=[0,1,2].map(function(k){var tx0=veilTex(k),c=mkCanvas(tx0.width,tx0.height),cx=c.getContext('2d');cx.drawImage(tx0,0,0);cx.globalCompositeOperation='source-in';cx.fillStyle=rgb(lite);cx.fillRect(0,0,c.width,c.height);return c;}),tint=tints[0];
ctx.globalCompositeOperation='source-over';
for(i=0;i<n;i++){
var zf=lerp(8,GROUND_FAR+10,Math.pow(r(),0.55)),y2=P(0,0,zf).y-r()*6,gp2=groundAt(W/2,y2),z2=gp2?gp2.z:GROUND_FAR;
var k2=CAM.F/P(0,0,zf).d,L=(10+r()*22)*k2*(0.6+r()*0.8),hh=L*(0.16+r()*0.14),x2=r()*(W+L)-L/2;tint=tints[i%3];
var a=0.3*Math.pow(clamp(fa(z2)/LIT.fog),0.8)*(0.4+r()*0.7)*(night?0.7:1);
ctx.globalAlpha=clamp(a);ctx.setTransform(KS,KS*slope*0.6,0,KS,0,0);
ctx.drawImage(tint,x2-L/2,y2-x2*slope*0.6-hh/2,L,hh);
}
for(i=0;i<5;i++){var cy=lerp(yo-20,H*0.55,r()),cw=W*(0.5+r()*0.6),ch=34+r()*36,cx=r()*W;tint=tints[(i+1)%3];ctx.globalAlpha=0.14+r()*0.12;ctx.setTransform(KS,KS*slope,0,KS,0,0);ctx.drawImage(tint,cx-cw/2,cy-cx*slope-ch/2,cw,ch);}
ctx.restore();
}
function initWeatherFx(g,rng){
var wx=g.wx,X={wx:wx,drops:[],splash:[],ripples:[],drips:[],flash:null};
if(!wxWet(wx)){if(wx==='blizzard')X.bz=makeBlizzard(g,rng);return wxSnowy(wx)?X:null;}
var heavy=wx==='storm'?1.6:wx==='typhoon'?2.2:1;X.drops=makeRain(g,rng,wx);
for(var i=0;i<40*heavy;i++)X.splash.push({x:rng()*g.W,y:g.horizonY+Math.pow(rng(),0.7)*(g.H-g.horizonY),t:rng(),r:rng()});
if(wx!=='typhoon')townPlan(g.F).forEach(function(b){
if(b.type==='kura'||b.type==='nagaya')return;
var B=BF(b.x,b.z,b.u,0),d=b.d||8,w=b.w||6,Wl=boxWalls(B,w,d,0,3);if(!Wl.f.vis)return;
var yE=b.type==='inn'?3.65:b.low?2.6:(b.yE||5)-0.6,out=b.type==='inn'?1.05:0.95;
for(var a=0.3;a<w;a+=0.9+rng()*0.6){var top=P.apply(null,Wl.f.at(a,b.low?2.6:3.2,out)),bot=P.apply(null,Wl.f.at(a,0,out));X.drips.push({x:top.x,y0:top.y,y1:bot.y,ph:rng(),sp:0.7+rng()*0.6});}
});
return X;
}
function drawWeatherFx(ctx,g,X,t,dt){
if(!X||!wxWet(X.wx))return;
var Wd=gWind(g),slant=clamp(rainSlant(Wd,X.wx),-1.4,1.4),night=g.LIT.name==='night',base=night?[148,156,176]:[214,222,232];
stepRain(X.drops,g,dt,Math.random,X.wx,slant);drawRain(ctx,X.drops,g,slant,night,AQ.part);
var i;
ctx.strokeStyle=rgb(base,0.42);ctx.lineWidth=0.35;ctx.beginPath();
for(i=0;i<X.splash.length;i++){var s=X.splash[i];s.t+=dt*2.6;if(s.t>1){s.t-=1;s.x=Math.random()*g.W;s.y=g.horizonY+Math.pow(Math.random(),0.7)*(g.H-g.horizonY);}var r=0.4+s.t*1.6*(0.5+(s.y-g.horizonY)/g.H);ctx.moveTo(s.x-r,s.y);ctx.quadraticCurveTo(s.x,s.y-r*0.9,s.x+r,s.y);}
ctx.stroke();
ctx.fillStyle=rgb(base,0.6);
for(i=0;i<X.drips.length;i++){var q=X.drips[i],u=(t*q.sp+q.ph)%1,y=lerp(q.y0,q.y1,u*u);ctx.fillRect(q.x-0.15,y,0.3,1.2);}
if(X.wx==='typhoon'){
for(i=0;i<4;i++){var sx=((t*60*Wd.sign+i*137)%(g.W+200)+g.W+200)%(g.W+200)-100,gr=ctx.createLinearGradient(sx-50,0,sx+50,0);gr.addColorStop(0,'rgba(220,226,230,0)');gr.addColorStop(0.5,'rgba(220,226,230,0.13)');gr.addColorStop(1,'rgba(220,226,230,0)');ctx.fillStyle=gr;ctx.save();ctx.transform(1,0,-slant*0.6,1,0,0);ctx.fillRect(sx-50,0,100,g.H);ctx.restore();}
}
}
function drawWaterRain(ctx,g,X,t){
if(!X||!wxWet(X.wx)||!g.water)return;
var n=X.wx==='rain'?220:320,base=g.LIT.name==='night'?[178,186,206]:[236,242,248],i;
ctx.lineWidth=0.8;
for(var pass=0;pass<3;pass++){
ctx.strokeStyle=rgb(base,[0.75,0.5,0.26][pass]);ctx.beginPath();
for(i=0;i<n;i++){
var rate=1.1+hash2(i,77)*0.7,ph=(t*rate+i*0.6180339)%1,cyc=Math.floor(t*rate+i*0.6180339),hx=hash2(i,cyc),hy=hash2(i+999,cyc),x=hx*g.W,y=g.horizonY+hy*(g.H-g.horizonY);
if((pass===0&&ph>0.4)||(pass===1&&(ph<=0.4||ph>0.75))||(pass===2&&ph<=0.75))continue;
if(!waterAt(g,x,y))continue;
var dk=0.7+(y-g.horizonY)/g.H*1.5,r=(0.3+ph*3.0)*dk;ctx.moveTo(x+r,y);ctx.ellipse(x,y,r,r*0.38,0,0,TAU);
if(hash2(i,cyc+5)>0.6&&ph>0.25){var r2=r*0.55;ctx.moveTo(x+r2,y);ctx.ellipse(x,y,r2,r2*0.38,0,0,TAU);}
}
ctx.stroke();
}
ctx.fillStyle=rgb(base,0.6);
for(i=0;i<n;i++){var rt=1.1+hash2(i,77)*0.7,p0=(t*rt+i*0.6180339)%1;if(p0>0.08)continue;var cy0=Math.floor(t*rt+i*0.6180339),x0=hash2(i,cy0)*g.W,y0=g.horizonY+hash2(i+999,cy0)*(g.H-g.horizonY);if(!waterAt(g,x0,y0))continue;ctx.fillRect(x0-0.3,y0-0.6,0.6,0.6);}
if(X.wx==='typhoon'){
var Wd=gWind(g);ctx.strokeStyle='rgba(236,232,220,0.55)';ctx.lineWidth=0.6;ctx.beginPath();
for(i=0;i<60;i++){var x2=((hash2(i,3)*g.W+t*9*Wd.sign*(0.6+hash2(i,4)))%g.W+g.W)%g.W,y2=g.horizonY+hash2(i,5)*(g.H-g.horizonY),lf=(t*0.7+hash2(i,6))%1;if(!waterAt(g,x2,y2)||lf>0.6)continue;ctx.moveTo(x2-1.4,y2);ctx.quadraticCurveTo(x2,y2-0.7,x2+1.4,y2+0.1);}
ctx.stroke();
}
}
var VEIL_TEX=[];
function veilTex(k){
if(VEIL_TEX[k])return VEIL_TEX[k];
var w=192,h=96,c=mkCanvas(w,h),x=c.getContext('2d'),img=x.createImageData(w,h),d=img.data,nz=makeNoise(300+k*17);
for(var j=0;j<h;j++)for(var i=0;i<w;i++){
var u=(i/w-0.5)*2,v=(j/h-0.5)*2,edge=nz.fbm(i*0.03,j*0.05,3)*0.55;
var r=Math.sqrt(u*u*0.9+v*v*1.3)+edge*0.5-0.25,env=(1-sstep(0.25,1.0,r))*sstep(0,0.3,1-Math.abs(u))*sstep(0,0.3,1-Math.abs(v));
var den=sstep(0.28,0.75,nz.fbm(i*0.022+7,j*0.05-3,4)+(k===2?0.08:0)),q=(j*w+i)*4;
d[q]=d[q+1]=d[q+2]=255;d[q+3]=clamp(env*(0.25+0.75*den))*255;
}
x.putImageData(img,0,0);VEIL_TEX[k]=c;return c;
}
var POWDER=null;
function powderSprite(){
if(POWDER)return POWDER;
var N=16,c=mkCanvas(N,N),x=c.getContext('2d'),g=x.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);
g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.35,'rgba(255,255,255,0.7)');g.addColorStop(1,'rgba(255,255,255,0)');
x.fillStyle=g;x.fillRect(0,0,N,N);POWDER=c;return c;
}
function makeBlizzard(g,rng){
var B={f:[],veils:[],drift:[],big:null,t:0,lastB:0},i,n=[950,340,64];
for(var l=0;l<3;l++)for(i=0;i<n[l];i++){
var d=l===0?rng()*0.45:l===1?0.45+rng()*0.4:0.85+rng()*0.15;
B.f.push({l:l,d:d,x:rng()*(g.W+60)-30,y:rng()*g.H,r:l===0?0.26+rng()*0.26:l===1?0.45+rng()*0.4:0.9+rng()*1.3,a:0.35+rng()*0.55,ph:rng()*TAU,sp:0.75+rng()*0.5,extra:rng()<0.5});
}
for(i=0;i<6;i++)B.veils.push({x:rng()*(g.W+300)-150,y:g.H*(0.05+0.9*rng()),w:140+rng()*220,h:30+rng()*50,sp:0.6+rng()*0.6,a:0.12+rng()*0.14,k:i%3,ph:rng()*TAU});
for(i=0;i<9;i++)B.drift.push(newDriftWisp(g,rng,true));
return B;
}
function newDriftWisp(g,rng,anywhere){
return{x:rng()*g.W,y:g.horizonY-20+rng()*(g.H-g.horizonY+10),w:40+rng()*70,h:8+rng()*10,life:0,dur:2.5+rng()*2.5,t0:anywhere?rng()*2:0,sp:0.8+rng()*0.5,a:0.2+rng()*0.2,k:(rng()*3)|0,rise:4+rng()*8};
}
function drawBlizzard(ctx,g,B,t,dt){
var Wd=gWind(g),sg=Wd.sign,burst=clamp(((Wd.k||1)-1)/1.5),night=g.LIT.name==='night',i,f,W0=g.W,H0=g.H;
var col=night?[168,178,208]:[250,252,255],na=night?0.55:1,rng=Math.random;
B.t+=dt;var T=B.t,spd=1+1.5*burst;
var cvs=ctx.canvas,vw=Math.ceil(cvs.width/4),vh=Math.ceil(cvs.height/4);
B.vc=B.vc||mkCanvas(vw,vh);if(B.vc.width!==vw||B.vc.height!==vh){B.vc.width=vw;B.vc.height=vh;}
var main=ctx;ctx=B.vc.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,vw,vh);ctx.setTransform(vw/W0,0,0,vh/H0,0,0);
ctx.save();
B.veils.forEach(function(v){
v.x+=sg*dt*70*v.sp*spd;var yy=v.y+Math.sin(T*0.4+v.ph)*6-burst*8;
if(sg>0&&v.x-v.w>W0+20){v.x=-v.w-20;v.y=H0*(0.05+0.9*rng());}else if(sg<0&&v.x+v.w<-20){v.x=W0+v.w+20;v.y=H0*(0.05+0.9*rng());}
ctx.globalAlpha=clamp(v.a*(0.9+1.6*burst)*na);ctx.drawImage(veilTex(v.k),v.x-v.w/2,yy-v.h/2,v.w,v.h);
});
if(burst>0.02&&(!B.big||B.big.done)){if(!B.big||B.lastB<0.02)B.big={x:sg>0?-W0*0.8:W0*1.8,done:false};}
if(B.big&&!B.big.done){
var bg=B.big;bg.x+=sg*dt*W0*0.55*(0.6+burst);
ctx.globalAlpha=clamp(0.72*burst*na+0.1*burst);ctx.drawImage(veilTex(2),bg.x-W0*0.8,-H0*0.15,W0*1.6,H0*1.3);
if((sg>0&&bg.x-W0*0.8>W0)||(sg<0&&bg.x+W0*0.8<0))bg.done=true;
}
if(burst>0.02){ctx.globalAlpha=1;ctx.fillStyle=rgb(night?[70,78,104]:[230,234,242],0.26*burst);ctx.fillRect(0,0,W0,H0);}
B.drift.forEach(function(q,k){
q.life+=dt;var u=(q.life-q.t0)/q.dur;if(u>1){B.drift[k]=newDriftWisp(g,rng,false);return;}if(u<0)return;
q.x+=sg*dt*90*q.sp*spd;q.y-=dt*q.rise*(1+burst);
ctx.globalAlpha=clamp(q.a*Math.sin(Math.PI*u)*(0.8+0.8*burst)*na);ctx.drawImage(veilTex(q.k),q.x-q.w/2*(0.6+0.6*u),q.y-q.h/2*(1+u),q.w*(0.6+0.6*u),q.h*(1+u));
});
B.lastB=burst;
ctx.restore();ctx=main;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.imageSmoothingQuality='low';ctx.drawImage(B.vc,0,0,cvs.width,cvs.height);ctx.restore();ctx.save();
var P0=new Path2D(),P0b=new Path2D(),P1=new Path2D(),P1b=new Path2D(),E0=new Path2D(),E1=new Path2D(),spr=powderSprite(),span=W0+60;
ctx.globalAlpha=1;
for(i=0;i<B.f.length;i++){
f=B.f[i];
var U=(35+150*f.d)*f.sp*spd,V=6+20*f.d;
var vx=sg*U+22*(0.4+f.d)*Math.sin(0.05*f.y+T*1.3+f.ph)*(1+burst),vy=V+16*(0.4+f.d)*Math.sin(0.04*f.x-T*1.7+f.ph*1.3)-14*burst*Math.sin(T*0.9+f.ph);
f.x+=vx*dt;f.y+=vy*dt;
if(f.y>H0+4){f.y-=H0+8;f.x=rng()*span-30;}else if(f.y<-6)f.y+=H0+8;
if(f.x>W0+30){f.x-=span;f.y=rng()*H0;}else if(f.x<-30){f.x+=span;f.y=rng()*H0;}
var vis=f.extra?burst:1;if(vis<0.03)continue;
if(f.l===0){var pp=f.extra?E0:f.a>0.62?P0:P0b;pp.rect(f.x-f.r,f.y-f.r,f.r*2,f.r*2);}
else if(f.l===1){var pq=f.extra?E1:f.a>0.62?P1:P1b;if(f.r<0.62)pq.rect(f.x-f.r*0.9,f.y-f.r*0.9,f.r*1.8,f.r*1.8);else{pq.moveTo(f.x+f.r,f.y);pq.arc(f.x,f.y,f.r,0,TAU);}}
else{var sm=1+Math.min(0.9,Math.abs(vx)/260);ctx.globalAlpha=clamp(f.a*0.75*vis*na);ctx.drawImage(spr,f.x-f.r*sm,f.y-f.r,f.r*2*sm,f.r*2);}
}
var fb=(night?0.55:0.8)*(1+0.25*burst);
ctx.globalAlpha=1;ctx.fillStyle=rgb(col,clamp(0.95*fb));ctx.fill(P0);ctx.fillStyle=rgb(col,clamp(0.6*fb));ctx.fill(P0b);
ctx.fillStyle=rgb(col,clamp(0.8*fb));ctx.fill(P1);ctx.fillStyle=rgb(col,clamp(0.5*fb));ctx.fill(P1b);
if(burst>0.03){ctx.fillStyle=rgb(col,clamp(0.7*fb*burst));ctx.fill(E0);ctx.fillStyle=rgb(col,clamp(0.75*fb*burst));ctx.fill(E1);}
ctx.restore();ctx.globalAlpha=1;
}
function seasonProgressT(d,season){return seasonProgress(season,d instanceof Date&&!isNaN(d.getTime())?d:null);}
function seasonStepT(d,season){var n=calSteps(season);return n?Math.round(seasonProgressT(d,season)*n)/n:null;}
function sakuraState(prog){var s=sakuraCal(clamp(prog===undefined||prog===null?0.5:prog));s.prog=prog;return s;}
function springProgress(d){return seasonProgressT(d,'spring');}
var LIGHTS=lightsFor('town');
function moonLayer(gc,obj){
var M=MOONP,g0=GLOWS.length,rp0=RANGE_PATH;
return moonCrisp(gc,obj,M,KS,function(kx){MOONKEY=true;try{paintBackdrop(kx,true);}finally{MOONKEY=false;GLOWS.length=g0;RANGE_PATH=rp0;MOONP=M;}});
}
function paintClouds(ctx,yo,night,dusk,spanW){return paintCloudsS(ctx,yo,night,dusk,spanW,{W:W,H:H,L:LIT,season:SEA.name,snow:SEA.snow,wx:F.wx});}
return{pull:pull,fn:{drawBlizzard:drawBlizzard,drawWaterRain:drawWaterRain,drawWeatherFx:drawWeatherFx,initWeatherFx:initWeatherFx,moonLayer:moonLayer,moonPos:moonPos,moonSpot:moonSpot,paintBackdrop:paintBackdrop,paintClouds:paintClouds,paintWhiteout:paintWhiteout,sakuraState:sakuraState,weatherLight:weatherLight,windVec:windVec,seasonProgressT:seasonProgressT,seasonStepT:seasonStepT,springProgress:springProgress},pure:{sakuraState:1,weatherLight:1,windVec:1,springProgress:1},val:{LIGHTS:LIGHTS},mut:{MOONP:function(v){if(arguments.length)MOONP=v;return MOONP;},RANGE_PATH:function(v){if(arguments.length)RANGE_PATH=v;return RANGE_PATH;}}};
};
// The light on open water, laid over the pond or the river (mc: the water mask, full size) before anything stands on it:
// the sky's sheen, more of it where the water is seen at a slant; the sun's glitter by day, gathered under the sun;
// at dusk the sun's road, and by night the moon's, a path of broken light from the far water to the near.
function waterLight(ctx,mc,bw,bh,o){
var L=o.L,id=L.id||L.name,night=id==='night',dusk=id==='dusk',ov=L.overcast||0,KS=o.KS,W=o.W,H=o.H,yH=o.yH,i;
if(!mc||L.fog||ov>0.85)return;
var q=4,qw=Math.max(1,Math.round(bw/q)),qh=Math.max(1,Math.round(bh/q)),mq=mkCanvas(qw,qh),mqx=mq.getContext('2d'),md;
mqx.drawImage(mc,0,0,qw,qh);try{md=mqx.getImageData(0,0,qw,qh).data;}catch(e){return;}
var pts=[];for(i=0;i<qw*qh;i++)if(md[i*4+3]>170)pts.push(i);
mq.width=mq.height=0;if(pts.length<6)return;
var sq=q/KS,rng=mulberry32(o.seed||917),dq=Math.sqrt(o.DQ||1),cl=1-ov;
function depth(Y){return clamp((Y-yH)/Math.max(20,H-yH));}
ctx.save();ctx.setTransform(1,0,0,1,0,0);
// 0. the far bank in it: the wall and its trees mirrored dark along the water's far edge, fading out toward you
if(o.bank){
var bc=mkCanvas(bw,bh),bx=bc.getContext('2d'),bcol=night?[8,10,16]:dusk?[40,30,34]:[30,42,38],steps=[3,7,12,19,28];
for(i=0;i<steps.length;i++){bx.globalCompositeOperation='source-over';bx.clearRect(0,0,bw,bh);bx.drawImage(mc,0,0);bx.globalCompositeOperation='destination-out';bx.drawImage(mc,0,Math.round(steps[i]*KS*o.bank));
bx.globalCompositeOperation='source-in';bx.fillStyle=rgb(bcol,1);bx.fillRect(0,0,bw,bh);
ctx.globalCompositeOperation='source-over';ctx.globalAlpha=(night?0.2:0.13)*(1-0.4*ov);ctx.drawImage(bc,0,0);}
ctx.globalAlpha=1;bc.width=bc.height=0;
}
// 1. the sky in it
var sk=night?(o.moon?[64,76,110]:[40,48,72]):dusk?mixc(L.skyHor,[255,190,150],0.25):mixc(L.skyHor,[255,255,255],0.12);
var sa=(night?(o.moon?0.34:0.22):dusk?0.2:id==='morning'?0.2:0.16)*(1-0.55*ov)*(o.sheen||1);
var c=mkCanvas(bw,bh),x=c.getContext('2d'),g=x.createLinearGradient(0,yH*KS,0,bh);
g.addColorStop(0,rgb(sk,sa));g.addColorStop(0.5,rgb(sk,sa*0.55));g.addColorStop(1,rgb(sk,sa*0.2));
x.fillStyle=g;x.fillRect(0,0,bw,bh);
var mb=mkCanvas(bw,bh),mbx=mb.getContext('2d');mbx.drawImage(mc,0,0);mbx.globalCompositeOperation='lighter';mbx.drawImage(mc,0,0);mbx.drawImage(mc,0,0);   // (shallow water, flooded fields: their faint mask lifted, so they mirror the sky too)
x.globalCompositeOperation='destination-in';x.drawImage(mb,0,0);mb.width=mb.height=0;
ctx.globalCompositeOperation='screen';ctx.drawImage(c,0,0);
// 2. glitter and the road of light
x.globalCompositeOperation='source-over';x.clearRect(0,0,bw,bh);x.setTransform(KS,0,0,KS,0,0);x.lineCap='round';
var src=null;
if((o.wet||0)>0.5){}   // (rain on the water: no glitter, no road)
else if(night&&o.moon)src={x:o.moon.x,r:Math.max(4,o.moon.r),col:[236,240,255],k:0.95*(L.mph?0.12+0.88*L.mph.k:1),road:1};
else if(dusk&&!ov&&L.sunX>-0.05&&L.sunX<1.05)src={x:W*L.sunX,r:9,col:[255,206,140],k:1,road:1};
else if(!night&&!dusk&&cl>0.3)src={x:W*L.sunX,r:W*0.5,col:id==='morning'?[255,244,222]:[255,252,240],k:0.85*cl,road:0};
if(src){
var n=Math.round((src.road?3200:1100)*dq),drawn=0,cap=Math.round((src.road?560:300)*dq);
for(i=0;i<n&&drawn<cap;i++){
var pi=pts[(rng()*pts.length)|0],X=((pi%qw)+rng())*sq,Y=(((pi/qw)|0)+rng())*sq,dk=depth(Y),w;
if(o.run&&o.run(X,Y)&&rng()<0.86)continue;   // (running water has its own streaks)
if(src.road){var sp=src.r*(0.9+3.6*dk),dx=(X-src.x)/sp;w=Math.exp(-dx*dx);if(rng()>w*0.985+0.015)continue;}
else{var dxs=(X-src.x)/(W*0.42);w=0.25+0.75*Math.exp(-dxs*dxs);if(rng()>w*0.5)continue;}
var len=(src.road?0.5+rng()*1.9:0.3+rng()*1.1)*(0.35+0.9*dk)*(src.road?0.6+0.6*w:1),lw=(0.16+rng()*0.22)*(0.45+0.8*dk),al=(src.road?0.28+0.7*w:0.3+rng()*0.55)*src.k*(0.7+0.3*rng());
x.strokeStyle=rgb(src.col,al);x.lineWidth=lw;x.beginPath();x.moveTo(X-len,Y);x.lineTo(X+len,Y);x.stroke();drawn++;
if(!src.road&&rng()<0.05){var sr=(0.35+rng()*0.4)*(0.5+0.8*dk),sg=x.createRadialGradient(X,Y,0,X,Y,sr);sg.addColorStop(0,rgb(src.col,0.85*src.k));sg.addColorStop(1,rgb(src.col,0));x.fillStyle=sg;x.fillRect(X-sr,Y-sr,sr*2,sr*2);}
}
if(src.road){   // the soft column under the broken light
var y0=yH,y1=H,cg=x.createLinearGradient(0,y0,0,y1);cg.addColorStop(0,rgb(src.col,0.16*src.k));cg.addColorStop(1,rgb(src.col,0.05*src.k));
x.save();x.translate(src.x,0);x.scale(src.r*2.4/(y1-y0),1);x.translate(-src.x,0);
var rg=x.createRadialGradient(src.x,(y0+y1)/2,0,src.x,(y0+y1)/2,(y1-y0)/2);rg.addColorStop(0,rgb(src.col,0.14*src.k));rg.addColorStop(0.6,rgb(src.col,0.05*src.k));rg.addColorStop(1,rgb(src.col,0));
x.fillStyle=rg;x.fillRect(src.x-(y1-y0),y0,(y1-y0)*2,y1-y0);x.restore();
}
x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(mc,0,0);
ctx.globalCompositeOperation='lighter';ctx.drawImage(c,0,0);
}
c.width=c.height=0;
ctx.restore();
}
// Grass as grass: over the painted ground, wherever it is green, fine blades and tufts - lighter ones catching the sun,
// darker ones the shade between them - small and close-set far off, longer toward you. (Read from the picture itself,
// so it follows lawn, bank and field alike and leaves paths, sand, water and snow alone.)
function grassBlades(ctx,bw,bh,o){
if(o.kind)return lawnBlades(ctx,bw,bh,o);
var L=o.L,id=L.id||L.name,KS=o.KS,H=o.H,yH=Math.max(0,o.yH),y0=Math.round(yH*KS),im;
if(L.fog||y0>=bh-4)return;
try{im=ctx.getImageData(0,y0,bw,bh-y0);}catch(e){return;}
var d=im.data,hh=bh-y0,rng=mulberry32(o.seed||4141),dq=o.DQ||1,n=Math.round(52000*dq*(o.k||1)),i,night=id==='night';
var LT=[new Path2D(),new Path2D(),new Path2D()],DK=[new Path2D(),new Path2D(),new Path2D()],lean=(L.ls?L.ls[0]:0.6)*0.35;
for(i=0;i<n;i++){
var py=(Math.pow(rng(),0.8)*hh)|0,px=(rng()*bw)|0,q=(py*bw+px)*4,r=d[q],g=d[q+1],b=d[q+2];
if(g<28||g<r*1.07||g<b*1.22)continue;
var dk=py/hh,tier=dk<0.3?0:dk<0.62?1:2,len=(0.5+2.6*dk*dk+0.9*dk)*KS*(0.6+rng()*0.8),X=px,Y=py+y0,lit=rng()<0.5,P=(lit?LT:DK)[tier];
var nb=dk>0.45&&rng()<0.4?3:1;
for(var k=0;k<nb;k++){var ox=(k-(nb-1)/2)*len*0.28,tl=(lean+(rng()-0.5)*0.7+(k-(nb-1)/2)*0.35)*len;P.moveTo(X+ox,Y);P.lineTo(X+ox+tl,Y-len*(0.75+rng()*0.4));}
}
var sat=1-0.7*(L.overcast||0),la=(night?0.1:id==='dusk'?0.17:0.2)*(0.55+0.45*sat),da=night?0.2:0.22;
var lc=night?[150,170,200]:id==='dusk'?[255,214,150]:id==='morning'?[236,244,170]:[226,240,150],dc=[14,30,16];
ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineCap='round';
for(i=0;i<3;i++){ctx.lineWidth=Math.max(0.6,(0.2+0.16*i)*KS);ctx.strokeStyle=rgb(dc,da);ctx.stroke(DK[i]);ctx.strokeStyle=rgb(lc,la);ctx.stroke(LT[i]);}
ctx.restore();
}
// The lawn of a kept garden: mown, so the blades are short, close and all much of a height; o.kind(px, py) says what grows there: [lawn 0..1, height left before something
// else begins]. Nothing is drawn over sand, water or ice, but along such an edge a few whole blades of the ground's own colour hang over.
function lawnBlades(ctx,bw,bh,o){
var L=o.L,id=L.id||L.name,KS=o.KS,yH=Math.max(0,o.yH),y0=Math.round(yH*KS),im;
if(L.fog||y0>=bh-4)return;
try{im=ctx.getImageData(0,y0,bw,bh-y0);}catch(e){return;}
var d=im.data,hh=bh-y0,rng=mulberry32(o.seed||4141),dq=o.DQ||1,n=Math.round(84000*dq*(o.k||1)),i,night=id==='night',lean=(L.ls?L.ls[0]:0.6)*0.3;
var LT=[new Path2D(),new Path2D(),new Path2D()],DK=[new Path2D(),new Path2D(),new Path2D()],ST=[new Path2D(),new Path2D()];
function land(q){var r=d[q],g=d[q+1],b=d[q+2];return g>=24&&((g>=r*1.05&&g>=b*1.2)||(r>=g&&g>b*1.22&&r<g*1.3));}
for(i=0;i<n;i++){
var py=(Math.pow(rng(),0.75)*hh)|0,px=(rng()*bw)|0,q=(py*bw+px)*4,u1=rng(),u2=rng(),u3=rng();
if(!land(q))continue;
var K=o.kind(px,py+y0);if(!K)continue;
var dk=py/hh,tier=dk<0.3?0:dk<0.62?1:2;
if(u1>K*0.9+0.1){   // moss: a fine nap, no blades
if(u2<0.55){var s=ST[u3<0.5?0:1],rr=(0.12+0.16*dk)*KS*(0.7+u3*0.6);s.moveTo(px+rr,py+y0);s.arc(px,py+y0,rr,0,6.2832);}
continue;}
var len=(0.34+0.95*dk)*KS*(0.65+u2*0.7),X=px,Y=py+y0,tl=(lean+(u3-0.5)*0.8)*len,h=len*(0.7+u1*0.4),qt=((Math.max(0,Math.round(py-h)))*bw+Math.min(bw-1,Math.max(0,Math.round(px+tl))))*4;
if(!land(qt))continue;
var P=(rng()<0.5?LT:DK)[tier];P.moveTo(X,Y);P.lineTo(X+tl,Y-h);
}
var sat=1-0.7*(L.overcast||0),la=(night?0.08:id==='dusk'?0.13:0.15)*(0.55+0.45*sat),da=night?0.15:0.17;
var lc=night?[150,170,200]:id==='dusk'?[255,214,150]:id==='morning'?[236,244,170]:[232,236,160],dc=[18,30,16];
ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineCap='round';
for(i=0;i<3;i++){ctx.lineWidth=Math.max(0.5,(0.15+0.11*i)*KS);ctx.strokeStyle=rgb(dc,da);ctx.stroke(DK[i]);ctx.strokeStyle=rgb(lc,la);ctx.stroke(LT[i]);}
ctx.fillStyle=rgb(lc,la*0.9);ctx.fill(ST[0]);ctx.fillStyle=rgb(dc,da*0.9);ctx.fill(ST[1]);
ctx.restore();
}
// A bird crossing the sky, as it is seen at a distance: body, head and tail in profile, and its two wings beating -
// raised together on the upstroke with the wrist bent, driven down straight - the far wing behind the near one.
// (s: its size, the body about 2.7s long; f: the beat, 1 wings up, -1 down; df: which way they are moving;
// fold: wings shut against the body, a small bird's bounding flight.)
function skyBird(ctx,x,y,s,dir,f,df,col,o){
o=o||{};
var bw=o.broad||1,fold=o.fold||0;
ctx.save();ctx.translate(x,y);ctx.scale(dir*s,s);ctx.rotate(-0.05-0.1*fold);ctx.fillStyle=col;
function wing(k,ox,oy){
var sx=0.3+ox,sy=-0.12+oy,up=df>0?1:0,lv=1-Math.abs(f),L=2.55*k,tx=sx-(0.6+0.85*lv)*bw*k,ty=sy-f*L+up*0.55*lv*k,rx=sx-1.3*bw*k,ry=sy+0.14;
var wx=sx-0.2*k,wy=sy-f*L*0.5-up*0.5*(1-lv*0.5)*k;   // the wrist, lifted on the upstroke
ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx+0.1,(sy+wy)/2,wx,wy);ctx.quadraticCurveTo((wx+tx)/2+0.1,(wy+ty)/2-f*0.12,tx,ty);
ctx.quadraticCurveTo((tx+rx)/2-0.3*bw*k,(ty+ry)/2+f*0.25,rx,ry);ctx.closePath();ctx.fill();
}
if(fold<0.6){ctx.globalAlpha*=0.82;wing(0.86,-0.22,0.02);ctx.globalAlpha/=0.82;}
ctx.beginPath();ctx.moveTo(-0.9,-0.14);ctx.quadraticCurveTo(-1.7,-0.22,-2.35,-0.3*(o.tail||1));ctx.lineTo(-2.3,0.2*(o.tail||1));ctx.quadraticCurveTo(-1.6,0.22,-0.9,0.24);ctx.closePath();ctx.fill();   // tail
ctx.beginPath();ctx.ellipse(0,0.04,1.3,0.4,0,0,6.2832);ctx.fill();   // body
ctx.beginPath();ctx.arc(1.22,-0.1,0.36,0,6.2832);ctx.fill();   // head
ctx.beginPath();ctx.moveTo(1.48,-0.22);ctx.lineTo(1.48+(o.bill||0.5),-0.04);ctx.lineTo(1.46,0.06);ctx.closePath();ctx.fill();   // bill
if(fold<0.6)wing(1,0,0);
else{ctx.beginPath();ctx.moveTo(0.4,-0.22);ctx.quadraticCurveTo(-0.6,-0.42,-1.5,0.02);ctx.quadraticCurveTo(-0.5,0.12,0.4,-0.22);ctx.fill();}
ctx.restore();
}
// How lit the ground is, read from the finished picture: a small map of its brightness against the brightness of open
// ground, so that a creature walking into a tree's or a wall's shade can be shaded with it (and not look pasted on).
function shadeMap(img){
var w=96,h=Math.max(8,Math.round(96*(img.height||3)/(img.width||4))),c=mkCanvas(w,h),x=c.getContext('2d');x.drawImage(img,0,0,w,h);
var d=x.getImageData(0,0,w,h).data,L=new Uint8Array(w*h),hist=new Uint32Array(256),n=0,i,g0=w*Math.floor(h*0.4);
for(i=0;i<w*h;i++){var v=(d[i*4]*77+d[i*4+1]*150+d[i*4+2]*29)>>8;L[i]=v;if(i>=g0){hist[v]++;n++;}}
var acc=0,ref=128;for(i=0;i<256;i++){acc+=hist[i];if(acc>=n*0.7){ref=i;break;}}
c.width=c.height=0;return{w:w,h:h,L:L,ref:Math.max(24,ref)};
}
function shadeAt(M,nx,ny){
var fx=clamp(nx)*(M.w-1),fy=clamp(ny)*(M.h-1),x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(M.w-1,x0+1),y1=Math.min(M.h-1,y0+1),tx=fx-x0,ty=fy-y0,L=M.L;
var v=(L[y0*M.w+x0]*(1-tx)+L[y0*M.w+x1]*tx)*(1-ty)+(L[y1*M.w+x0]*(1-tx)+L[y1*M.w+x1]*tx)*ty,s=clamp((v/M.ref-0.3)/0.45);s=s*s*(3-2*s);
return 0.7+0.3*s;
}
// ---------- the larger animals' own painter ----------
// They walk, turn and look round, so they are painted anew in every frame: by the graphics chip, where there is one (WebGL 2). Their skins are laid out as
// nets, a coat of fur is grown on them in thin layers one above another (each hair keeps its place on the skin, longest where the kind has it so), and the
// light is worked out at every point, with the shade one part throws on another. Where there is no such chip, the painter above (c3Paint) serves as before.
var GL3=null,GL3S=1,GL3Q=0,GL3T=0,GL3F=0,GL3E=0,GL3N=0;
// It watches its own pace: where the frames come slowly for a good while, the coat is given fewer layers and less smoothing (twice at most)
function gl3Pace(){var n=critNow(),g=n-GL3T;GL3T=n;if(g<4)return;var d=n-GL3F;GL3F=n;if(d>260||d<4){return;}GL3E=GL3E?GL3E+(d-GL3E)*0.06:d;if(++GL3N>60&&GL3E>46&&GL3Q<2){GL3Q++;GL3N=0;GL3E=0;}}
function gl3Get(){
if(GL3)return GL3.ok?GL3:null;GL3={ok:false};if(typeof window==='undefined'||window.__mogiNoGL)return null;
try{
var cv=document.createElement('canvas');cv.width=cv.height=512;var gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:true,stencil:false,preserveDrawingBuffer:true});if(!gl)return null;var ri=gl.getExtension('WEBGL_debug_renderer_info'),rn=ri?String(gl.getParameter(ri.UNMASKED_RENDERER_WEBGL)):'';if(/swiftshader|llvmpipe|software|basic render/i.test(rn)&&!window.__mogiGL)return null;   // (a chip that is only imitated would be too slow)
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;}
function pr(v,f){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));['aP','aN','aC','aF','aT','aG','aU'].forEach(function(n,i){gl.bindAttribLocation(p,i,n);});gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));var u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return{p:p,u:u};}
var IN='layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aF;layout(location=4) in vec3 aT;layout(location=5) in vec4 aG;layout(location=6) in vec4 aU;\n';
// aC: colour, how much is seen; aF: along the skin, round it, the length of its fur, how high it stands over the ground; aT: the way the fur lies; aG: what it is made of (gloss, shine, kind, warmth)
var VS='#version 300 es\nprecision highp float;\n'+IN+'uniform vec4 uV;uniform vec2 uZ;uniform float uN;uniform vec3 uDown;out vec3 vP;out vec3 vN;out vec4 vC;out vec4 vF;out vec3 vT;out vec4 vG;out float vH;out vec4 vU;\n'+
'void main(){float h=uN>0.?(uN-float(gl_InstanceID))/uN:0.;vH=h;vU=aU;float L=max(aF.z,0.);if(h>0.&&aF.z<0.){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 n=normalize(aN);vec3 p=aP+(n*h*(1.-.32*h)+aT*(h*.35+h*h*.62)+uDown*h*h*.16)*L;vP=p;vN=n;vC=aC;vF=aF;vT=aT;vG=aG;gl_Position=vec4(p.xy*uV.xy+uV.zw,p.z*uZ.x+uZ.y,1.);}';
var FS='#version 300 es\nprecision highp float;precision highp sampler2DShadow;\nin vec3 vP;in vec3 vN;in vec4 vC;in vec4 vF;in vec3 vT;in vec4 vG;in float vH;in vec4 vU;out vec4 o;\n'+
'uniform vec3 uL,uU,uSun,uSky,uGrd,uTint,uC;uniform float uR,uCell,uNight,uPx;uniform mat3 uMS,uMK;uniform sampler2DShadow uSh,uSk;uniform sampler2D uTx;uniform float uTex;uniform float uFeath;uniform sampler2D uMp;uniform float uMap;uniform vec3 uCa,uCb;uniform float uAm,uStg;\n'+
'float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}\n'+
'float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}\n'+
'float shT(sampler2DShadow s,mat3 m,vec3 p,float r,float b){vec3 q=m*(p-uC)/uR*.5+.5;q.z-=b;float a=0.;for(int i=0;i<8;i++){float t=float(i)*2.4+h21(floor(gl_FragCoord.xy))*6.28;float d=r*sqrt((float(i)+.5)/8.);a+=texture(s,vec3(q.xy+vec2(cos(t),sin(t))*d,q.z));}return a/8.;}\n'+
'void main(){float h=vH,L=vF.z<.02?0.:vF.z;if(h>0.&&vF.z*uPx<.35)discard;vec4 C=vC;vec3 n=normalize(vN);float kind=vG.z;float rt=1.,tipk=0.,rnd=.5;vec2 uv=vec2(0.);\n'+
'if(uTex>.5){C=texture(uTx,vF.xy);C.rgb=C.a>.004?C.rgb/C.a:vec3(0.);if(C.a<.45&&vG.w<.5)discard;C.a*=vC.a;if(vG.w>.1&&vG.w<.4){if(n.z>.35)discard;n=normalize(vec3(n.xy,min(n.z,-.03)));}else if(n.z>0.)n=normalize(mix(vec3(n.xy,-.02),-n,smoothstep(.12,.5,n.z)));}\n'+
'else if(kind>1.5&&kind<2.5){vec2 q=vF.xy;float d=dot(q,q);if(d>1.)discard;float z=sqrt(1.-d);n=normalize(vec3(q,-z));}\n'+   // a bead, drawn as a round
'if(h>0.){float uCe=uCell*vG.w;float cw=uCe*2.3;float cu=vF.x/cw;vec2 cl=vec2(nz(vec2(cu*.21,vF.y*2.3)+11.),nz(vec2(cu*.21,vF.y*2.3)+57.))-.5;cu+=cl.x*1.1*h*h+uStg*h21(vec2(floor(vF.y*31.),9.));float ix=floor(cu);float rc=max(.3*vU.z,vU.z+vU.w*((ix+.5-uStg*h21(vec2(floor(vF.y*31.),9.)))*cw-vF.x));float N=max(3.,floor(6.28319*rc/uCe));float gy=vF.y/6.28319*N+h21(vec2(ix,5.))*9.+cl.y*3.2*h*h;vec2 id=vec2(ix,floor(gy));rnd=h21(id);float r2=h21(id+37.);vec2 f=vec2(fract(cu)-.5+(rnd-.5)*.5,fract(gy)-.5+(r2-.5)*.5);float ln=.42+.58*h21(id+91.);float w=.62*(1.-pow(h/ln,1.7));if(h>ln||length(f*vec2(.8,1.))>w)discard;tipk=h/ln;rnd=mix(.5,rnd,uAm);}\n'+
'if(uMap>.5){vec4 q=texture(uMp,vU.xy);C.rgb=C.rgb*(1.-q.a)+q.rgb;}\n'+
'C.rgb=clamp(C.rgb*uCa+uCb,0.,1.);vec3 b=C.rgb*C.rgb;\n'+
'if(L>0.){float cl=nz(vec2(vF.x/uCell*.045,vF.y*2.6*max(1.,floor(vU.z/uCell*.05))));float lum=dot(b,vec3(.35,.5,.15));b*=.86+.28*cl;b*=mix(mix(mix(.4,.74,smoothstep(.1,.7,lum)),.82,.6*(1.-uAm)),1.1,smoothstep(0.,.75,h));if(h>0.)b*=mix(.66,.88,smoothstep(.2,.8,lum))+mix(.68,.24,smoothstep(.2,.8,lum))*rnd;vec3 t=normalize(vT+vN*.6);n=normalize(n+t*(rnd-.5)*.45+(cl-.5)*vT*.35);}\n'+
'if(uFeath>0.&&kind>2.5&&kind<3.5&&uTex<.5){float N=vG.w;vec2 g=vec2(vF.x/uFeath,vF.y/6.28319*N);float best=1.,sdw=0.;for(int k=2;k>-2;k--){float r=ceil(g.x)+float(k);float od=mod(r,2.)*.5;float cw=floor(g.y-od)+.5+od;float du=(r-.42-g.x)/1.05,dw=(g.y-cw)/.66;float d=du*du+dw*dw;if(d<1.){best=du>0.?sqrt(d):sqrt(d)*.4;sdw=dw;break;}}float am=clamp(uFeath*.09,0.,1.);float bb=nz(vec2(g.x*7.+abs(sdw)*5.,g.y*22.));b*=mix(1.,mix(.84,1.1,smoothstep(.1,.95,best))*(.88+.24*bb),am);n=normalize(n+vT*(best-.45)*.3*am);}\n'+
'float nv=max(.03,-n.z);float wr=L>0.?.42:(kind>2.5&&kind<3.5?.32:.18);float nl=dot(n,uL);float d=max(0.,(nl+wr)/(1.+wr));if(uTex>.5)d=max(d,.62*clamp(.25-nl,0.,1.));float up=.5+.5*dot(n,uU);\n'+
'float so=0.012+0.03*L*uPx/uR;float s=shT(uSh,uMS,vP+n*(1.5/uPx+L*.35),.014,so);float k=shT(uSk,uMK,vP+n*(2./uPx+L*.3),.16,.02);float ao=mix(.3,1.,k);\n'+
'vec3 li=uSun*d*mix(.12,1.,s)+mix(uGrd,uSky,up)*ao;vec3 c=b*li;\n'+
'vec3 H=normalize(uL+vec3(0.,0.,-1.));float gl=vG.x,sp=vG.y;\n'+
'if(L>0.){vec3 t=normalize(vT+n*.35);float th=dot(t,H);float an=pow(max(0.,1.-th*th),14.);c+=uSun*an*.09*s*(.3+h)*(.35+b)*(.6+.8*rnd);float rim=pow(1.-nv,3.);c+=rim*uSky*.3*(.25+b)*ao;}\n'+
'else{float e=exp2(1.5+gl*8.2);float sv=pow(max(0.,dot(n,H)),e)*(e+8.)/38.*sp*s*(uNight>.5?.6:1.);c+=min(sv,3.)*uSun;float fr=pow(1.-nv,5.)*(.25+.75*gl);float ru=2.*nv*dot(n,uU)+uU.z;float en=smoothstep(-.3,.35,ru);c+=mix(vec3(.16,.15,.1),vec3(.95,.98,1.),en)*(.045+.95*fr)*gl*.8*(.35+.65*ao)*(uNight>.5?.5:1.);}\n'+
'if(kind>5.5&&kind<6.5){vec2 e=vF.xy;float r=length(e),an=atan(e.y,e.x);vec3 ir=C.rgb*C.rgb;float ry=nz(vec2(an*9.,r*3.))*.5+nz(vec2(an*23.,r*2.))*.5;ir*=mix(1.5,.75,smoothstep(.3,.95,r))*(.7+.6*ry);ir*=1.-.75*smoothstep(.78,1.,r);ir*=.72+.75*smoothstep(.2,-.8,e.y);vec3 sc=mix(vec3(.02,.014,.01),vec3(.62,.56,.5),vG.w);vec3 k0=mix(ir,sc,smoothstep(.97,1.05,r));float pp=length(e/max(vec2(.02),vG.xy));k0=mix(vec3(.004,.003,.004),k0,smoothstep(.92,1.08,pp));float sd=smoothstep(.95,.1,e.y);float ndl=max(0.,dot(n,uL));c=k0*(uSky*.75+uSun*(.35+.65*ndl))*mix(.35,1.,sd)*(uNight>.5?1.1:1.15);float sv=pow(max(0.,dot(n,H)),420.)*5.;c+=min(sv,1.6);vec3 rf=reflect(vec3(0.,0.,1.),n);float en=smoothstep(.1,.55,dot(rf,uU));c+=en*vec3(.55,.68,.85)*(.05+.35*pow(1.-nv,3.))*(uNight>.5?.35:.9);if(vC.a<.99){c=mix(c,vec3(.75,1.,.6),(1.-vC.a)*2.);C.a=1.;}}\n'+
'if(kind>.5&&kind<1.5)c=C.rgb*C.rgb*mix(.75,1.,s);if(kind>3.5&&kind<4.5)c=C.rgb*C.rgb;\n'+   // (1, flat: a mark in its own colour; 4: a light)
'c=mix(c,.5+.5*(1.-exp(-(c-.5)*2.05)),step(.5,c));float a=C.a;o=vec4(sqrt(max(c,0.))*uTint*a,a);}';
var DV='#version 300 es\nprecision highp float;\n'+IN+'uniform mat3 uM;uniform vec3 uC;uniform float uR,uTex;out vec2 vU;void main(){vec3 p=aP+normalize(aN)*max(aF.z,0.)*.45;vU=aF.xy;vec3 q=uM*(p-uC)/uR;gl_Position=vec4(q,1.);}';
var DF='#version 300 es\nprecision highp float;in vec2 vU;uniform sampler2D uTx;uniform float uTex;out vec4 o;void main(){if(uTex>.5&&texture(uTx,vU).a<.45)discard;o=vec4(1.);}';
// the shadow on the ground: every point laid down along the light
var GV='#version 300 es\nprecision highp float;\n'+IN+'uniform vec4 uV;uniform vec2 uUp,uSl;uniform float uLf;out vec2 vU;void main(){vec3 p=aP+normalize(aN)*max(aF.z,0.)*.4;float y=max(0.,aF.w)+uLf;vU=aF.xy;gl_Position=vec4((p.xy-uUp*y+uSl*y)*uV.xy+uV.zw,0.,1.);}';
var QV='#version 300 es\nprecision highp float;out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
var BF='#version 300 es\nprecision highp float;in vec2 vU;uniform sampler2D uTx;uniform vec2 uD;uniform vec2 uS;uniform float uA;uniform vec3 uK;out vec4 o;void main(){float a=0.,w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);a+=texture(uTx,vU*uS+uD*float(i)).a*g;w+=g;}a/=w;o=vec4(uK*a*uA,a*uA);}';
var G={gl:gl,cv:cv,main:pr(VS,FS),dep:pr(DV,DF),grd:pr(GV,DF),blur:pr(QV,BF),tex:{},use:{},tick:0,w:512,h:512};
function dt(n){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]);});var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);return{t:t,f:f,n:n};}
G.sun=dt(640);G.sky=dt(320);
function ct(n){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,n,n);[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(q){gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]);});var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t:t,f:f,n:n};}
G.s1=ct(256);G.s2=ct(256);
G.vao=gl.createVertexArray();gl.bindVertexArray(G.vao);G.vb=gl.createBuffer();G.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,G.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.ib);
var st=100,of=0;[3,3,4,4,3,4,4].forEach(function(n,i){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st,of);of+=n*4;});
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();GL3={ok:false};});cv.addEventListener('webglcontextrestored',function(){if(GL3&&!GL3.ok)GL3=null;});
G.ok=true;GL3=G;return G;
}catch(e){if(window.console)console.warn('fur painter: '+(e&&e.message||e));GL3={ok:false};return null;}}
function gl3Tex(G,T){   // a wing's pattern as the chip keeps it
var gl=G.gl,id=T.key,own=null;if(G.tex[id]){G.use[id]=++G.tick;return G.tex[id];}if(T.draw){own=document.createElement('canvas');own.width=T.w;own.height=T.h||T.w;T.draw(own.getContext('2d'),T.w);}
var ks=Object.keys(G.tex);if(ks.length>90){ks.sort(function(a,b){return(G.use[a]||0)-(G.use[b]||0);}).slice(0,30).forEach(function(k){gl.deleteTexture(G.tex[k]);delete G.tex[k];});}G.use[id]=++G.tick;var t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,own||T.cv);if(own)own.width=own.height=0;gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return G.tex[id]=t;}
function MB6(M,b){var q=MB6a(M,b);q.b=b;return q;}
function MB6a(M,b){var S=b[0],i=Math.floor(b[1]/28),F=b[6],A=F[i],B=F[Math.min(F.length-1,i+1)],w=b[7],sn=b[3]/(b[5]||1),cs=b[2]/(b[4]||1),l=Math.hypot(sn,cs)||1;return[A.k+(B.k-A.k)*w,sn/l,cs/l,A.v===undefined?undefined:A.v+(B.v-A.v)*w];}   // (which place on a part's skin prox last found, as its colours are asked for)
var GLB={v:new Float32Array(25*24000),i:new Uint32Array(120000)};
function gl3Paint(ctx,M,L){
var G=gl3Get();if(!G||G.gl.isContextLost())return false;gl3Pace();var gl=G.gl,ps=M.parts,sc=M.sc,V=GLB.v,I=GLB.i,nv=0,ni=0,i,j,k,kz=M.kz,m=M.m,U=M.up,uh=Math.hypot(M.bw[1][0],M.bw[1][1],M.bw[1][2]);
var bx0=1e9,by0=1e9,bz0=1e9,bx1=-1e9,by1=-1e9,bz1=-1e9;
function room(a,b){if((nv+a)*25>V.length){var q=new Float32Array(Math.max(V.length*2,(nv+a)*25));q.set(V);V=GLB.v=q;}if(ni+b>I.length){var r=new Uint32Array(Math.max(I.length*2,ni+b));r.set(I);I=GLB.i=r;}}
function vx(x,y,z,a,b,c,r,g,bl,al,u,v,fl,hy,tx,ty,tz,gs,sp,kd,wm,mu,mv,rr,rd){var o=nv*25;V[o]=x;V[o+1]=y;V[o+2]=z;V[o+3]=a;V[o+4]=b;V[o+5]=c;V[o+6]=r/255;V[o+7]=g/255;V[o+8]=bl/255;V[o+9]=al;V[o+10]=u;V[o+11]=v;V[o+12]=fl;V[o+13]=hy;V[o+14]=tx;V[o+15]=ty;V[o+16]=tz;V[o+17]=gs;V[o+18]=sp;V[o+19]=kd;V[o+20]=wm;V[o+21]=mu||0;V[o+22]=mv||0;V[o+23]=rr||1;V[o+24]=rd||0;if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;if(y>by1)by1=y;if(z<bz0)bz0=z;if(z>bz1)bz1=z;return nv++;}
var maxL=0,BR=M.bare,OV=[],TX=[],EY=[],MP=[],B=M.bw,w0=M.w0;
function X(p){return[w0[0]+p[0]*B[0][0]+p[1]*B[1][0]+p[2]*B[2][0],w0[1]+p[0]*B[0][1]+p[1]*B[1][1]+p[2]*B[2][1],w0[2]+p[0]*B[0][2]+p[1]*B[1][2]+p[2]*B[2][2]];}
function Hy(p){return Math.max(0,p[1])*uh;}
// a skin: rings of points along it
function mesh(S,n,colf,o,rpx,seed){
if(o.nocap0&&S.length>1&&Math.max(S[0].r[0],S[0].r[1])*M.dp>1.5){var s0=S[0],s1=S[1],e0=[s0.p[0]-s1.p[0],s0.p[1]-s1.p[1],s0.p[2]-s1.p[2]],el=Math.hypot(e0[0],e0[1],e0[2])||1,rr=Math.min(s0.r[0],s0.r[1]);S=[[0.62,0.04],[0.5,0.55],[0.25,0.87]].map(function(q){return{p:[s0.p[0]+e0[0]/el*rr*q[0],s0.p[1]+e0[1]/el*rr*q[0],s0.p[2]+e0[2]/el*rr*q[0]],r:[s0.r[0]*q[1],s0.r[1]*q[1],s0.r[2]*q[1]],a1:s0.a1,a2:s0.a2,k:s0.k,v:s0.v};}).concat(S);}
var N=S.length,r0=nv,fl=(o.fur||0)*(M.fl||0.014)*m*kz,fd=o.fd||1,q=o.mt||(o.gl!==undefined||o.sp!==undefined?o:{}),gs=q.gl===undefined?(fl?0.2:0.35):q.gl,sp=q.sp===undefined?0.3:q.sp,kd=o.feath?3:0;if(fl*sc<0.7)fl=fl*sc<0.35?0:0.7/sc;
var CS=Math.max(0.5,Math.min(1,fl/(0.014*m*kz)));if(!n)n=Math.max(rpx<2?6:10,Math.min(o.dense||32,2*Math.round(3.1416*rpx/(o.dense?2.6:fl?8:5))));room(N*(n+1),N*n*6);var len=0,RM=0;for(i=0;i<N;i++)RM+=Math.max(S[i].r[0],S[i].r[1]);RM/=N;
var rr9=0;for(i=0;i<N;i++)rr9=Math.max(rr9,S[i].r[0]+S[i].r[1]);rr9*=0.75;
var CS9=[],SN9=[];for(j=0;j<=n;j++){CS9.push(Math.cos(j/n*6.28319-1.5708));SN9.push(Math.sin(j/n*6.28319-1.5708));}
var P=new Float32Array(N*(n+1)*3),NN=new Float32Array(N*(n+1)*3),a,b,c,OJ=o.JN,JW=OJ&&OJ.length?new Float32Array(N*(n+1)):null,jw=0,JC=null,JP=null;
for(i=0;i<N;i++){var s=S[i],p=s.p,A1=s.a1,A2=s.a2,r=s.r;for(j=0;j<=n;j++){var cs=CS9[j],sn=SN9[j];if(o.box){cs=(cs<0?-1:1)*Math.pow(Math.abs(cs),o.box);sn=(sn<0?-1:1)*Math.pow(Math.abs(sn),o.box);}var rh=sn>=0?r[1]:r[2],e=r[0]*cs*(o.egg?1-o.egg*sn:1),f=rh*sn,x=p[0]+A1[0]*e+A2[0]*f,y=p[1]+A1[1]*e+A2[1]*f,z=p[2]+A1[2]*e+A2[2]*f,t=(i*(n+1)+j)*3;P[t]=w0[0]+x*B[0][0]+y*B[1][0]+z*B[2][0];P[t+1]=w0[1]+x*B[0][1]+y*B[1][1]+z*B[2][1];P[t+2]=w0[2]+x*B[0][2]+y*B[1][2]+z*B[2][2];if(JW&&j<n){var bw=0,cq=0,cb9=null;for(k=0;k<OJ.length;k++){var K=OJ[k],mm=M.prox(K.H,x,y,z,K.lim);if(mm<K.lim){var jb=K.H._b,ds=(Math.sqrt(mm)-1)*(jb?(jb[4]+jb[5])/2:K.k),q9=1-Math.abs(ds)/K.k;if(q9>0){bw=Math.max(bw,q9*q9*K.k*0.36*(o.body?c3Sm((S[i].r[0]+S[i].r[1])/rr9):1));if(jb&&K.H.f&&q9>cq){cq=q9;cb9=[K.H,MB6(M,jb)];}}}}if(M.par&&bw>0&&cb9)(JP||(JP={}))[i*(n+1)+j]=M.normalB(cb9[1].b);if(cb9)(JC||(JC={}))[i*(n+1)+j]=[cq,cb9[0],cb9[1]];JW[i*(n+1)+j]=bw;if(bw>0)jw=1;}}if(JW)JW[i*(n+1)+n]=JW[i*(n+1)];}
// which way is out, by the vote of its faces
var vote,again=0;for(;;){vote=0;for(i=0;i<N-1;i++)for(j=0;j<n;j++){a=(i*(n+1)+j)*3;b=((i+1)*(n+1)+j)*3;c=(i*(n+1)+j+1)*3;var d=((i+1)*(n+1)+j+1)*3,ex=P[d]-P[a],ey=P[d+1]-P[a+1],ez=P[d+2]-P[a+2],gx=P[c]-P[b],gy=P[c+1]-P[b+1],gz=P[c+2]-P[b+2],nx=ey*gz-ez*gy,ny=ez*gx-ex*gz,nz=ex*gy-ey*gx;
NN[a]+=nx;NN[a+1]+=ny;NN[a+2]+=nz;NN[b]+=nx;NN[b+1]+=ny;NN[b+2]+=nz;NN[c]+=nx;NN[c+1]+=ny;NN[c+2]+=nz;NN[d]+=nx;NN[d+1]+=ny;NN[d+2]+=nz;}
for(i=0;i<N;i++){a=i*(n+1)*3;b=a+n*3;for(k=0;k<3;k++)NN[a+k]=NN[b+k]=NN[a+k]+NN[b+k];var cc=X(S[i].p);for(j=0;j<n;j+=3){c=a+j*3;vote+=NN[c]*(P[c]-cc[0])+NN[c+1]*(P[c+1]-cc[1])+NN[c+2]*(P[c+2]-cc[2]);}}
var sg=vote<0?-1:1,lp=0,rqm=0,rq=[],rdq=[],lq=[0];for(i=0;i<N;i++){rq[i]=(S[i].r[0]+(S[i].r[1]+S[i].r[2])/2)/2*kz*m;if(i){var u0=X(S[i-1].p),u1=X(S[i].p);lq[i]=lq[i-1]+Math.hypot(u1[0]-u0[0],u1[1]-u0[1],u1[2]-u0[2]);}}for(i=0;i<N;i++){rqm=Math.max(rqm,rq[i]);var ia9=Math.max(0,i-1),ib9=Math.min(N-1,i+1);rdq[i]=(rq[ib9]-rq[ia9])/(lq[ib9]-lq[ia9]||1);}
if(jw&&!again){again=1;for(i=0;i<N;i++)for(j=0;j<=n;j++){k=i*(n+1)+j;if(JW[k]>0){a=k*3;var nl8=(Math.hypot(NN[a],NN[a+1],NN[a+2])||1)*sg,of8=JW[k]*m*kz/nl8,np8=JP&&JP[i*(n+1)+j%n];if(np8){var dt8=(NN[a]*np8[0]+NN[a+1]*np8[1]+NN[a+2]*np8[2])/nl8;of8*=1-c3Sm((dt8-0.55)/0.4);}P[a]+=NN[a]*of8;P[a+1]+=NN[a+1]*of8;P[a+2]+=NN[a+2]*of8;}}NN.fill(0);continue;}break;}
for(i=0;i<N;i++){var s2=S[i];if(i){var q0=X(S[i-1].p),q1=X(s2.p);lp+=Math.hypot(q1[0]-q0[0],q1[1]-q0[1],q1[2]-q0[2]);}
for(j=0;j<=n;j++){var t2=(i*(n+1)+j)*3,c2=CS9[j],s3=SN9[j],ia=Math.max(0,i-1)*(n+1)*3+j*3,ib=Math.min(N-1,i+1)*(n+1)*3+j*3,tx=(P[ib]-P[ia])*fd,ty=(P[ib+1]-P[ia+1])*fd,tz=(P[ib+2]-P[ia+2])*fd,tl=Math.hypot(tx,ty,tz)||1;if(o.body){var wd=0.25+0.75*(i>N/2?1-c3Sm((rq[i]/rqm-0.45)/0.5):0)*(1-0)+0;if(o.body>1)wd*=o.body-1;tx=tx/tl-U[0]*wd;ty=ty/tl-U[1]*wd;tz=tz/tl-U[2]*wd;var nq=(Math.hypot(NN[t2],NN[t2+1],NN[t2+2])||1)*sg,dn9=(tx*NN[t2]+ty*NN[t2+1]+tz*NN[t2+2])/nq/nq;tx-=NN[t2]*dn9;ty-=NN[t2+1]*dn9;tz-=NN[t2+2]*dn9;tl=Math.hypot(tx,ty,tz)||1;}var nl=(Math.hypot(NN[t2],NN[t2+1],NN[t2+2])||1)*sg;
var x3=s2.p[0]+A(s2,0,c2,s3),y3=s2.p[1]+A(s2,1,c2,s3),z3=s2.p[2]+A(s2,2,c2,s3),C=colf(s2.k,s3,c2,s2.v,x3,y3,z3),jc=JC&&JC[i*(n+1)+j%n],fk=o.fk?o.fk(s2.k,s3,c2,s2.v,x3,y3,z3):1;if(fd<0&&!o.body)fk*=c3Sm(rq[i]/(0.42*rqm));if(fl&&BR)for(k=0;k<BR.length;k++){var br=BR[k],bd=Math.hypot(x3-br.p[0],y3-br.p[1],z3-br.p[2])/br.r;if(bd<1)fk*=br.k+(1-br.k)*c3Sm((bd-0.45)/0.55);}
if(jc){var cq9=jc[2],oc=jc[1].f(cq9[0],cq9[1],cq9[2],cq9[3],x3,y3,z3),qw=jc[0]*jc[0]*(3-2*jc[0])*0.5;C=[C[0]+(oc[0]-C[0])*qw,C[1]+(oc[1]-C[1])*qw,C[2]+(oc[2]-C[2])*qw];}
vx(P[t2],P[t2+1],P[t2+2],NN[t2]/nl,NN[t2+1]/nl,NN[t2+2]/nl,C[0],C[1],C[2],1,lp+seed*317.3,j/n*6.28319,fl?fl*fk:-1,Hy([x3,y3,z3]),tx/tl,ty/tl,tz/tl,gs,sp,kd,fl?CS:kd===3?o.feath:q.wm||0,o.map?(s2.v-o.map.v0)/(o.map.v1-o.map.v0):0,j/n,rq[i],rdq[i]);}}
if(fl>maxL)maxL=fl;
for(i=0;i<N-1;i++)for(j=0;j<n;j++){a=r0+i*(n+1)+j;b=a+n+1;I[ni++]=a;I[ni++]=b;I[ni++]=b+1;I[ni++]=a;I[ni++]=b+1;I[ni++]=a+1;}}
function A(s,k,c,sn){return s.a1[k]*s.r[0]*c+s.a2[k]*(sn>=0?s.r[1]:s.r[2])*sn;}
for(i=0;i<ps.length;i++)if(ps[i].t===7&&ps[i].H.JL)ps[i].H.JL.forEach(function(q){q.JT=ps[i].H;});for(i=0;i<ps.length;i++)if(ps[i].t===7)ps[i].H.f=ps[i].f;
for(i=0;i<ps.length;i++){var p=ps[i];p.sq=i;if(p.t===7){var o7=p.o;if(!p.H.F||p.H.F.length<2)continue;var ii=i,i0=ni,HH=p.H;o7.JN=(HH.JL||[]).concat(HH.JT?[HH.JT]:[]).filter(function(q){return q&&q.F;}).map(function(q){var sm=q.rpx<HH.rpx?q:HH,rj=0,k,nk=Math.min(sm.G.length,3);for(k=0;k<nk;k++)rj=Math.max(rj,sm.G[k].r[0],sm.G[k].r[1]);var kk=rj*(sm.jk||0.7);return{H:q,k:kk,lim:3};});mesh(HH.F,p.n,p.f,o7,HH.rpx,i+1);i=ii;if(o7.map)MP.push({a:i0,n:ni-i0,x:o7.map.tex});}
else if(p.t===0){var ca=p.oa,cb=p.ob,ra=p.r0,rb=p.r1,dx=cb[0]-ca[0],dy=cb[1]-ca[1],dz=cb[2]-ca[2],dl=Math.hypot(dx,dy,dz)||1e-6,t3=[dx/dl,dy/dl,dz/dl],rf=Math.abs(t3[1])<0.8?[0,1,0]:[1,0,0],a1=[rf[1]*t3[2]-rf[2]*t3[1],rf[2]*t3[0]-rf[0]*t3[2],rf[0]*t3[1]-rf[1]*t3[0]],al=Math.hypot(a1[0],a1[1],a1[2])||1;a1=[a1[0]/al,a1[1]/al,a1[2]/al];var a2=[t3[1]*a1[2]-t3[2]*a1[1],t3[2]*a1[0]-t3[0]*a1[2],t3[0]*a1[1]-t3[1]*a1[0]];
var Q=[[-0.95,0.2,ca,ra],[-0.6,0.8,ca,ra],[0,1,ca,ra],[0,1,cb,rb],[0.6,0.8,cb,rb],[0.95,0.2,cb,rb]].map(function(e,k){return{p:[e[2][0]+t3[0]*e[0]*e[3],e[2][1]+t3[1]*e[0]*e[3],e[2][2]+t3[2]*e[0]*e[3]],r:[e[3]*e[1],e[3]*e[1],e[3]*e[1]],a1:a1,a2:a2,k:k,v:k/5};}),cl=p.col,ij=i;mesh(Q,0,function(){return cl;},{mt:p.o.mt||{gl:0.35,sp:0.3}},Math.max(ra,rb)*m*kz*sc,i+1);i=ij;}
else if(p.t===8)EY.push(p);else OV.push(p);}
var n0=ni;EY.forEach(function(p){var q=nv,na=7,nb=16,e=p.e,cx=X(e.c),k,j,x9,y9;room((na+1)*(nb+1),na*nb*6);function dv(v){return[v[0]*B[0][0]+v[1]*B[1][0]+v[2]*B[2][0],v[0]*B[0][1]+v[1]*B[1][1]+v[2]*B[2][1],v[0]*B[0][2]+v[1]*B[1][2]+v[2]*B[2][2]];}var U1=dv(e.u),V1=dv(e.v),N1=dv(e.n),ia=e.ir||0.62;for(k=0;k<=na;k++)for(j=0;j<=nb;j++){var a=k/na*1.75,b=j/nb*6.28319,sa=Math.sin(a),ca=Math.cos(a),cb=Math.cos(b),sb=Math.sin(b),x=sa*cb,y=sa*sb,nx=U1[0]*x/e.rx+V1[0]*y/e.ry+N1[0]*ca/e.rz,ny=U1[1]*x/e.rx+V1[1]*y/e.ry+N1[1]*ca/e.rz,nz=U1[2]*x/e.rx+V1[2]*y/e.ry+N1[2]*ca/e.rz,l=Math.hypot(nx,ny,nz)||1,g=a>1.5708?1/Math.max(0.2,sa):1;if(e.rot){var ex9=x*Math.cos(e.rot)-y*Math.sin(e.rot);y9=x*Math.sin(e.rot)+y*Math.cos(e.rot);x9=ex9;}else{x9=x;y9=y;}vx(cx[0]+U1[0]*x*e.rx+V1[0]*y*e.ry+N1[0]*ca*e.rz,cx[1]+U1[1]*x*e.rx+V1[1]*y*e.ry+N1[1]*ca*e.rz,cx[2]+U1[2]*x*e.rx+V1[2]*y*e.ry+N1[2]*ca*e.rz,nx/l,ny/l,nz/l,e.iris[0],e.iris[1],e.iris[2],1-(e.shine||0)*0.5,x9*g/ia*e.kx+(e.gx||0),y9*g/ia*e.ky+(e.gy||0),0,Hy(e.c),0,0,0,e.pw,e.ph,6,e.white||0);}for(k=0;k<na;k++)for(j=0;j<nb;j++){var w=q+k*(nb+1)+j,r=w+nb+1;I[ni++]=w;I[ni++]=r;I[ni++]=r+1;I[ni++]=w;I[ni++]=r+1;I[ni++]=w+1;}});   // (so far: what is solid)
var mz=m*0;
// marks, beads, blades, wings: beads and blades that hide what is behind them first, then what is seen through, far to near
function zo(o){return((o&&o.z)||0)*kz;}
function lit(o,nx,ny,nz){return o;}
OV.forEach(function(p){p.sol=(p.t===6?p.o.solid:(p.o.a===undefined||p.o.a>=0.97)&&!p.o.glow)?1:0;p.dz=p.o.d!==undefined?p.o.d:p.d;});
function put(p){var o=p.o,z,al=o.a===undefined?1:o.a,c=p.col,kd=o.flat?1:0,mt=o.mt||{},gs=mt.gl===undefined?0.3:mt.gl,sp=mt.sp===undefined?0.25:mt.sp,q,e;
if(p.t===2){var A2=p.A,r=Math.max(0.45/sc,p.ra),z2=A2.d*kz+zo(o);room(4,6);q=nv;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(u){vx(A2.x+u[0]*r,A2.y+u[1]*r,z2-r*0.3,0,0,-1,c[0],c[1],c[2],al,u[0],u[1],0,Hy(p.oa),0,0,0,gs,sp,2,0);});if(o.flat||o.glow||p.fl2){for(e=0;e<4;e++)V[(q+e)*25+19]=o.glow?5:2;}I[ni++]=q;I[ni++]=q+1;I[ni++]=q+2;I[ni++]=q;I[ni++]=q+2;I[ni++]=q+3;}
else if(p.t===3){var P3=p.P,hw=Math.max(p.w,(o.min||0.5)/sc)/2,n3=P3.length,ln=p.ln;room(n3*2,n3*6);q=nv;for(e=0;e<n3;e++){var a=P3[Math.max(0,e-1)],b=P3[Math.min(n3-1,e+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,h2=hw*(o.tp!==undefined?1-(1-o.tp)*e/(n3-1):1),z3=P3[e].d*kz+zo(o)-hw*0.3,nn=ln||[0,0,-1];vx(P3[e].x-dy/l*h2,P3[e].y+dx/l*h2,z3,nn[0]-(ln?0:dy/l*0.7),nn[1]+(ln?0:dx/l*0.7),nn[2],c[0],c[1],c[2],al,0,0,0,Hy(p.op[e]),0,0,0,gs,sp*0.5,kd,0);vx(P3[e].x+dy/l*h2,P3[e].y-dx/l*h2,z3,nn[0]+(ln?0:dy/l*0.7),nn[1]-(ln?0:dx/l*0.7),nn[2],c[0],c[1],c[2],al,0,0,0,Hy(p.op[e]),0,0,0,gs,sp*0.5,kd,0);if(e){var w=q+e*2;I[ni++]=w-2;I[ni++]=w-1;I[ni++]=w;I[ni++]=w-1;I[ni++]=w+1;I[ni++]=w;}}}
else if(p.t===4||p.t===1){var P4=p.t===1?[p.A,p.B,p.C].map(function(v){return{x:v.x,y:v.y,z:v.d*kz};}):p.P,n4=P4.length;if(n4<3)return;room(n4,n4*3);var nx=0,ny=0,nz=0;for(e=0;e<n4;e++){var u=P4[e],v=P4[(e+1)%n4];nx+=(u.y-v.y)*(u.z+v.z);ny+=(u.z-v.z)*(u.x+v.x);nz+=(u.x-v.x)*(u.y+v.y);}if(p.nv){nx=p.nv[0];ny=p.nv[1];nz=p.nv[2];}var l4=Math.hypot(nx,ny,nz)||1;if(nz>0)l4=-l4;q=nv;var zd=o.d!==undefined?(o.d-p.dm)*kz:zo(o);for(e=0;e<n4;e++)vx(P4[e].x,P4[e].y,P4[e].z+zd,nx/l4,ny/l4,nz/l4,c[0],c[1],c[2],al,0,0,0,p.op?Hy(p.op[e]):uh*0.3,0,0,0,gs,sp,kd,0);
gl3Tri(P4).forEach(function(t){I[ni++]=q+t;});if(o.edge)put({t:3,P:P4.concat([P4[0]]).map(function(v){return{x:v.x,y:v.y,d:v.z/kz};}),op:P4.concat([P4[0]]).map(function(){return[0,0.3,0];}),w:(o.edge[2]||0.002)*m*kz,col:o.edge[0],o:{a:o.edge[1],z:(o.z||0)*1.01,d:undefined,flat:1}});}
else if(p.t===6){var G6=p.G,q6=p.o,st=ni;room(G6.length,p.nA*p.nB*6);q=nv;var g6=q6.gl===undefined?0.3:q6.gl,s6=q6.sp===undefined?0.2:q6.sp;var oq=q6.outw?M.dirV(0,0.45,q6.outw):null;G6.forEach(function(v){if(oq){var s9=v.n[0]*oq[0]+v.n[1]*oq[1]+v.n[2]*oq[2]<0?-1:1;v={x:v.x,y:v.y,z:v.z,u:v.u,v:v.v,P:v.P,n:[v.n[0]*s9,v.n[1]*s9,v.n[2]*s9]};}vx(v.x,v.y,v.z+zo(q6),v.n[0],v.n[1],v.n[2],255,255,255,q6.a===undefined?1:q6.a,v.u,v.v,0,Hy(v.P),0,0,0,g6,s6,3,q6.outw?0.25:q6.solid?0:1);});for(var a6=0;a6<p.nA;a6++)for(var b6=0;b6<p.nB;b6++){var w6=q+a6*(p.nB+1)+b6,r6=w6+p.nB+1;I[ni++]=w6;I[ni++]=r6;I[ni++]=r6+1;I[ni++]=w6;I[ni++]=r6+1;I[ni++]=w6+1;}TX.push({a:st,n:ni-st,x:p.tex,x2:p.tex2,sol:q6.solid});}}
OV.filter(function(p){return p.sol&&p.t!==6;}).forEach(put);var n1=ni;
OV.filter(function(p){return p.t===6;}).sort(function(a,b){return b.dz-a.dz;}).forEach(put);var n2=ni;
OV.filter(function(p){return!p.sol&&p.t!==6;}).sort(function(a,b){return b.dz-a.dz;}).forEach(put);
if(!ni)return true;if(typeof window!=='undefined'&&window.__mogiGLdry)return true;
// where it falls on the picture
var zc=L.zc||null,cast=zc?zc.a:0,zl=zc&&zc.lift?zc.lift*uh/m:0,lx=L.ls?L.ls[0]:0.7,ly=L.ls?L.ls[1]:-0.7,ll=Math.hypot(lx,ly)||1;lx=lx/ll*0.74;ly=ly/ll*0.74;var lz=-0.67;if(L.wet){lx*=0.5;ly=-0.92;lz=-0.2;}ll=Math.hypot(lx,ly,lz);lx/=ll;ly/=ll;lz/=ll;
var up2=[B[1][0]/uh,B[1][1]/uh],sl=zc&&zc.sl?zc.sl:[-lx*0.75,Math.max(0,-ly)*-0.1],x0=bx0-maxL-3/sc,y0=by0-maxL-3/sc,x1=bx1+maxL+3/sc,y1=by1+maxL+3/sc;
if(cast){for(i=0;i<nv;i+=3){k=i*25;var hy=V[k+13]+zl,gx9=V[k]-up2[0]*hy+sl[0]*hy,gy9=V[k+1]-up2[1]*hy+sl[1]*hy;if(gx9<x0)x0=gx9;if(gx9>x1)x1=gx9;if(gy9<y0)y0=gy9;if(gy9>y1)y1=gy9;}var pd=(bx1-bx0)*0.04+4/sc;x0-=pd;x1+=pd;y0-=pd;y1+=pd;}
var SS=GL3S*(GL3Q>1||(x1-x0)*sc>760?1:GL3Q||(x1-x0)*sc>420?1.4:2),w=Math.ceil((x1-x0)*sc*SS),h=Math.ceil((y1-y0)*sc*SS),mx=2048;if(w>mx||h>mx){var f9=Math.min(mx/w,mx/h);SS*=f9;w=Math.floor(w*f9);h=Math.floor(h*f9);}if(w<2||h<2)return true;
if(G.cv.width<w||G.cv.height<h){G.cv.width=Math.min(mx,Math.max(G.cv.width,Math.ceil(w/256)*256));G.cv.height=Math.min(mx,Math.max(G.cv.height,Math.ceil(h/256)*256));}
var H=G.cv.height,px=sc*SS;
gl.bindVertexArray(G.vao);gl.bindBuffer(gl.ARRAY_BUFFER,G.vb);gl.bufferData(gl.ARRAY_BUFFER,V.subarray(0,nv*25),gl.STREAM_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,G.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I.subarray(0,ni),gl.STREAM_DRAW);
var C=[(bx0+bx1)/2,(by0+by1)/2,(bz0+bz1)/2],R=Math.hypot(bx1-bx0,by1-by0,bz1-bz0)/2+maxL+1/sc;
function basis(d){var a=Math.abs(d[2])<0.8?[0,0,1]:[1,0,0],u=[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]],l=Math.hypot(u[0],u[1],u[2]);u=[u[0]/l,u[1]/l,u[2]/l];var v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];return new Float32Array([u[0],v[0],-d[0],u[1],v[1],-d[1],u[2],v[2],-d[2]]);}
var MS=basis([lx,ly,lz]),MK=basis(U);
gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.CULL_FACE);
function range(P,a,n,inst){if(n<=0)return;if(inst)gl.drawElementsInstanced(gl.TRIANGLES,n,gl.UNSIGNED_INT,a*4,inst);else gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,a*4);}
function sheets(P,fn){TX.forEach(function(t){if(fn&&!fn(t))return;var t9=gl3Tex(G,t.x);if(t.x2)gl3Tex(G,t.x2);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t9);gl.uniform1i(P.u.uTx,2);if(P.u.uTex)gl.uniform1f(P.u.uTex,1);if(t.x2&&P===G.main){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);range(P,t.a,t.n);gl.cullFace(gl.FRONT);gl.bindTexture(gl.TEXTURE_2D,gl3Tex(G,t.x2));range(P,t.a,t.n);gl.disable(gl.CULL_FACE);}else range(P,t.a,t.n);});if(P.u.uTex)gl.uniform1f(P.u.uTex,0);}
var D=G.dep;gl.useProgram(D.p);gl.uniform1i(D.u.uTx,2);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,G.s1.t);gl.uniform3f(D.u.uC,C[0],C[1],C[2]);gl.uniform1f(D.u.uR,R);gl.uniform1f(D.u.uTex,0);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
[[G.sun,MS],[G.sky,MK]].forEach(function(q){gl.bindFramebuffer(gl.FRAMEBUFFER,q[0].f);gl.viewport(0,0,q[0].n,q[0].n);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix3fv(D.u.uM,false,q[1]);range(D,0,n1);if(TX.length)sheets(D,function(t){return t.sol;});});gl.disable(gl.POLYGON_OFFSET_FILL);
var uV=[2/(w/px)*(w/G.cv.width)*1,0,0,0];
function view(P,W,Hh){gl.uniform4f(P.u.uV,2/(x1-x0),-2/(y1-y0),-1-2*x0/(x1-x0),1+2*y0/(y1-y0));}
if(cast){var Q=G.grd;gl.useProgram(Q.p);gl.uniform1i(Q.u.uTx,2);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,G.s2.t);gl.bindFramebuffer(gl.FRAMEBUFFER,G.s1.f);var sw=256,sh2=256,ar=(x1-x0)/(y1-y0);if(ar>1)sh2=Math.max(16,Math.round(256/ar));else sw=Math.max(16,Math.round(256*ar));gl.viewport(0,0,256,256);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.viewport(0,0,sw,sh2);gl.disable(gl.DEPTH_TEST);view(Q);gl.uniform2f(Q.u.uUp,up2[0],up2[1]);gl.uniform2f(Q.u.uSl,sl[0],sl[1]);gl.uniform1f(Q.u.uLf,zl);gl.uniform1f(Q.u.uTex,0);range(Q,0,n1);if(TX.length)sheets(Q,function(t){return t.sol;});
var E=G.blur;gl.useProgram(E.p);gl.activeTexture(gl.TEXTURE3);gl.uniform1i(E.u.uTx,3);gl.uniform2f(E.u.uS,sw/256,sh2/256);gl.uniform1f(E.u.uA,1);var kc=zc.col||[18,16,24];gl.uniform3f(E.u.uK,kc[0]/255,kc[1]/255,kc[2]/255);var rr=0.9*Math.max(1,sw*0.007);gl.bindFramebuffer(gl.FRAMEBUFFER,G.s2.f);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,G.s1.t);gl.uniform2f(E.u.uD,rr/256,0);gl.drawArrays(gl.TRIANGLES,0,3);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,H-h,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,Math.max(0,H-h-4),w+4,h+4);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);gl.bindTexture(gl.TEXTURE_2D,G.s2.t);gl.uniform2f(E.u.uD,0,rr/256);gl.uniform1f(E.u.uA,cast);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);}
else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,H-h,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,Math.max(0,H-h-4),w+4,h+4);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.SCISSOR_TEST);}
var P=G.main,nt=!!L.night,T=L.tint||[1,1,1];gl.useProgram(P.p);view(P);var zr=(bz1-bz0)+maxL*4+2/sc;gl.uniform2f(P.u.uZ,2/zr*0.96,-(bz0+bz1)/zr*0.96);
gl.uniform3f(P.u.uDown,-U[0],-U[1],-U[2]);gl.uniform3f(P.u.uL,lx,ly,lz);gl.uniform3f(P.u.uU,U[0],U[1],U[2]);var c3=function(u,a){gl.uniform3f(u,a[0],a[1],a[2]);};
c3(P.u.uSun,L.wet?[0.2+0.98*L.wet,0.22+0.92*L.wet,0.24+0.78*L.wet]:nt?[0.86,0.94,1.12]:[1.12,1.02,0.86]);c3(P.u.uSky,L.wet?[0.56-0.18*L.wet,0.62-0.17*L.wet,0.66-0.16*L.wet]:nt?[0.4,0.47,0.64]:[0.46,0.54,0.64]);c3(P.u.uGrd,L.wet?[0.13,0.18,0.2]:nt?[0.18,0.19,0.18]:[0.28,0.26,0.18]);c3(P.u.uTint,T);c3(P.u.uCa,L.ca||[1,1,1]);c3(P.u.uCb,L.cb||[0,0,0]);c3(P.u.uC,C);gl.uniform1f(P.u.uR,R);gl.uniform1f(P.u.uNight,nt?1:0);gl.uniform1f(P.u.uPx,px);
var lv=Math.pow(2,Math.round(Math.log(px)/Math.LN2*2)/2);var nat=0.0015*m*kz,cel=Math.max(2.0/lv,nat);gl.uniform1f(P.u.uCell,(M.fc||1)*cel);gl.uniform1f(P.u.uStg,M.par?1:0);gl.uniform1f(P.u.uAm,Math.max(0.1,Math.min(1,1.05*nat/cel-0.05)));gl.uniform1f(P.u.uFeath,(M.ft||0)*m*kz);gl.uniformMatrix3fv(P.u.uMS,false,MS);gl.uniformMatrix3fv(P.u.uMK,false,MK);
gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,G.sun.t);gl.uniform1i(P.u.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,G.sky.t);gl.uniform1i(P.u.uSk,1);gl.uniform1i(P.u.uTx,2);gl.uniform1f(P.u.uTex,0);
gl.uniform1i(P.u.uMp,4);gl.uniform1f(P.u.uMap,0);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,G.s1.t);
function skins(to,inst){var at=0;MP.forEach(function(q){if(q.a>at)range(P,at,q.a-at,inst);var tq=gl3Tex(G,q.x);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tq);gl.uniform1f(P.u.uMap,1);range(P,q.a,q.n,inst);gl.uniform1f(P.u.uMap,0);at=q.a+q.n;});if(to>at)range(P,at,to-at,inst);}
if(maxL>0){var ns=Math.max(6,Math.min(GL3Q>1?10:GL3Q?16:26,Math.round(maxL*px*(GL3Q?0.6:0.9))));gl.uniform1f(P.u.uN,ns);skins(n0,ns);}
gl.uniform1f(P.u.uN,0);skins(n1,0);sheets(P,function(t){return t.sol;});
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);sheets(P,function(t){return!t.sol;});range(P,n2,ni-n2);gl.depthMask(true);gl.disable(gl.BLEND);
var sm=ctx.imageSmoothingEnabled,sq=ctx.imageSmoothingQuality;ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high';}catch(e){}ctx.drawImage(G.cv,0,0,w,h,x0,y0,w/px,h/px);ctx.imageSmoothingEnabled=sm;try{ctx.imageSmoothingQuality=sq;}catch(e){}
return true;}
function gl3Tri(P){   // a flat outline cut into triangles
var n=P.length,o=[],i;if(n<4)return[0,1,2];var ar=0;for(i=0;i<n;i++){var a=P[i],b=P[(i+1)%n];ar+=a.x*b.y-b.x*a.y;}var V=[];for(i=0;i<n;i++)V.push(ar>0?i:n-1-i);var g=0,k=0;
function cr(a,b,c){return(P[b].x-P[a].x)*(P[c].y-P[a].y)-(P[b].y-P[a].y)*(P[c].x-P[a].x);}
while(V.length>3&&g<200){var m=V.length,hit=false;for(i=0;i<m;i++){var p=V[(i+m-1)%m],q=V[i],r=V[(i+1)%m];if(cr(p,q,r)<=1e-9)continue;var ok=true;for(k=0;k<m;k++){var s=V[k];if(s===p||s===q||s===r)continue;if(cr(p,q,s)>=0&&cr(q,r,s)>=0&&cr(r,p,s)>=0){ok=false;break;}}if(ok){o.push(p,q,r);V.splice(i,1);hit=true;break;}}if(!hit)break;g++;}
if(V.length>=3)for(i=1;i<V.length-1;i++)o.push(V[0],V[i],V[i+1]);return o;}
function c3Nose(M,HP,HD,a,b,w,h,len,col,o){   // (a, b: its front, along the head and up; w, h: half its breadth and height)
o=o||{};var mt={gl:0.72,sp:0.55};M.loft([{p:HP(a-len,b-h*0.25,0),r:[w*0.72,h*0.62,h*0.6]},{p:HP(a-len*0.5,b,0),r:[w,h*0.92,h*0.8]},{p:HP(a-len*0.14,b+h*0.02,0),r:[w*0.86,h*0.84,h*0.86]},{p:HP(a,b-h*0.06,0),r:[w*0.4,h*0.42,h*0.42]}],0,function(){return col;},{ref:HD(0,1,0),mt:mt,box:0.85});
[1,-1].forEach(function(sd){var c=[a-len*0.13,b-h*0.06,w*0.5*sd];M.loft([{p:HP(c[0]-len*0.1,c[1],c[2]),r:[w*0.26,h*0.3]},{p:HP(c[0]+len*0.09,c[1]-h*0.02,c[2]*1.06),r:[w*0.24,h*0.28]}],0,function(){return[4,3,3];},{ref:HD(0,1,0),mt:{gl:0.1,sp:0}});});}
// ---------- solid creatures ----------
// A creature built of round, tapering parts set in the scene's own space and seen through the scene's own camera, so it
// truly turns as it walks - toward you, away, three-quarter - and every part is shaded as a solid thing in the light.
// (proj: the scene's projection, world point -> {x,y,k,d}; O: {x,y,z,hx,hz,m} where it stands, the way it faces, its size.)
// ---- solid creatures: bodies modelled in the scene's own space (so they turn like real things), lit and shaded as surfaces ----
// c3Make gathers a creature's parts; c3Paint sorts them far to near and paints them.
//  loft: a skin stretched over a row of cross-sections (a trunk, a head, a limb, a tail), each little face lit by the way it faces
//  cap:  a rounded rod (thin legs, a bill)   poly: a flat blade (a feather)   line, dot, tri: details
function c3Make(proj,O,ctx){   // O: {x,y,z (where it stands), hx,hz (the way it faces), m (its size), pitch (its nose raised, about pv)}
var hl=Math.hypot(O.hx,O.hz)||1,fx=O.hx/hl,fz=O.hz/hl,m=O.m||1,parts=[],pc=Math.cos(O.pitch||0),ps=Math.sin(O.pitch||0),pv=O.pv||[0,0];
function W(f,u,s){if(ps){var f0=f-pv[0],u0=u-pv[1];f=pv[0]+f0*pc-u0*ps;u=pv[1]+f0*ps+u0*pc;}return proj(O.x+(fx*f-fz*s)*m,O.y+u*m,O.z+(fz*f+fx*s)*m);}
var w0=W(0,0,0),kz=w0.k,sc=1;if(ctx){var tr=ctx.getTransform();sc=Math.hypot(tr.a,tr.b)||1;}
var eB=0.05,wX=W(eB,0,0),wY=W(0,eB,0),wZ=W(0,0,eB),BV=[[(wX.x-w0.x)/eB,(wX.y-w0.y)/eB,(wX.d-w0.d)*kz/eB],[(wY.x-w0.x)/eB,(wY.y-w0.y)/eB,(wY.d-w0.d)*kz/eB],[(wZ.x-w0.x)/eB,(wZ.y-w0.y)/eB,(wZ.d-w0.d)*kz/eB]];
var GLON=!C3RAS&&ctx&&w0.k*m*sc>=(O.glMin===undefined?30:O.glMin)&&gl3Get()?1:0;if(GLON){var kd0=w0.d,bw=[1,1,1].map(function(e,i){return BV[i].slice();});W=function(f,u,s){return{x:w0.x+f*bw[0][0]+u*bw[1][0]+s*bw[2][0],y:w0.y+f*bw[0][1]+u*bw[1][1]+s*bw[2][1],d:kd0+(f*bw[0][2]+u*bw[1][2]+s*bw[2][2])/kz,k:kz};};}
function dirV(nx,ny,nz){var x=nx*BV[0][0]+ny*BV[1][0]+nz*BV[2][0],y=nx*BV[0][1]+ny*BV[1][1]+nz*BV[2][1],z=nx*BV[0][2]+ny*BV[1][2]+nz*BV[2][2],l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l];}   // (a direction in its own space, as the picture sees it)
// A part's sections laid out flat (28 numbers to each stretch between two of them), so that asking where a point lies in it is quick: thousands of points are asked of each creature
function segs(H){var G=H.F,n=G.length-1,S=new Float64Array(Math.max(1,n)*28),i,o,c;for(i=0;i<n;i++){var A=G[i],B=G[i+1],ex=B.p[0]-A.p[0],ey=B.p[1]-A.p[1],ez=B.p[2]-A.p[2];o=i*28;
S[o]=A.p[0];S[o+1]=A.p[1];S[o+2]=A.p[2];S[o+3]=ex;S[o+4]=ey;S[o+5]=ez;S[o+6]=1/(ex*ex+ey*ey+ez*ez||1e-9);S[o+7]=i?-0.12:0;S[o+8]=i<n-1?1.12:1;   // (beyond its very ends there is no skin: nothing is inside it there)
for(c=0;c<3;c++){S[o+9+c]=A.a1[c];S[o+12+c]=A.a2[c];S[o+15+c]=A.r[c];S[o+18+c]=B.a1[c];S[o+21+c]=B.a2[c];S[o+24+c]=B.r[c];}}
H.seg=S;return S;}
var MB=[0,0,0,0,0];
// how deep within a part a point lies: across each stretch, its place as a part of the way from the middle to the skin, squared (stop: any less than this will do)
function met(S,n,x,y,z,stop){var best=1e9;
for(var i=0,o=0;i<n;i++,o+=28){var dx=x-S[o],dy=y-S[o+1],dz=z-S[o+2],w=(dx*S[o+3]+dy*S[o+4]+dz*S[o+5])*S[o+6];
if(w<S[o+7]||w>S[o+8])continue;
var wc=w<0?0:w>1?1:w,rx=dx-S[o+3]*wc,ry=dy-S[o+4]*wc,rz=dz-S[o+5]*wc,f=wc<0.5?o+9:o+18,u=rx*S[f]+ry*S[f+1]+rz*S[f+2],v=rx*S[f+3]+ry*S[f+4]+rz*S[f+5];
var rw=S[o+15]+(S[o+24]-S[o+15])*wc,rh=v>=0?S[o+16]+(S[o+25]-S[o+16])*wc:S[o+17]+(S[o+26]-S[o+17])*wc,mm=u*u/(rw*rw+1e-12)+v*v/(rh*rh+1e-12);
if(mm<best){best=mm;MB[0]=f;MB[1]=u;MB[2]=v;MB[3]=rw;MB[4]=rh;MB[5]=wc;if(mm<stop)break;}}
return best;}
var M={dirV:dirV,gl:GLON,bw:BV,w0:[w0.x,w0.y,w0.d*kz],parts:parts,W:W,m:m,kz:kz,sc:sc,up:dirV(0,1,0),bv:[dirV(1,0,0),dirV(0,1,0),dirV(0,0,1)],dp:w0.k*m*sc,nl:0,
sheet:function(pos,nA,nB,tex,o,tex2){var G=[],a,b,i,d=0;for(a=0;a<=nA;a++)for(b=0;b<=nB;b++){var P=pos(a/nA,b/nB),q=W(P[0],P[1],P[2]);d+=q.d;G.push({x:q.x,y:q.y,z:q.d*kz,u:a/nA,v:b/nB,P:P,n:[0,0,0]});}   // (a wing: a net of points, pos(u,v), with a pattern laid on it)
for(a=0;a<=nA;a++)for(b=0;b<=nB;b++){var A0=G[Math.max(0,a-1)*(nB+1)+b],A1=G[Math.min(nA,a+1)*(nB+1)+b],B0=G[a*(nB+1)+Math.max(0,b-1)],B1=G[a*(nB+1)+Math.min(nB,b+1)],ex=A1.x-A0.x,ey=A1.y-A0.y,ez=A1.z-A0.z,fx=B1.x-B0.x,fy=B1.y-B0.y,fz=B1.z-B0.z,nx=ey*fz-ez*fy,ny=ez*fx-ex*fz,nz=ex*fy-ey*fx,l=Math.hypot(nx,ny,nz)||1;G[a*(nB+1)+b].n=[nx/l,ny/l,nz/l];}
parts.push({t:6,G:G,nA:nA,nB:nB,tex:tex,tex2:tex2,d:d/G.length+((o&&o.z)||0),o:o||{}});},   // (dp: screen pixels to one of its own units, to choose how finely to build it)
cap:function(a,b,ra,rb,col,o){var A=W(a[0],a[1],a[2]),B=W(b[0],b[1],b[2]);parts.push({r0:ra,r1:rb,id:parts.length,t:0,oa:a,ob:b,A:A,B:B,ra:ra*m*A.k,rb:rb*m*B.k,tr:o&&o.tube?o.tube*m*A.k:0,col:col,d:(A.d+B.d)/2+((o&&o.z)||0),o:o||{}});},
tri:function(a,b,c,col,o){var A=W(a[0],a[1],a[2]),B=W(b[0],b[1],b[2]),C=W(c[0],c[1],c[2]);parts.push({t:1,A:A,B:B,C:C,col:col,d:(A.d+B.d+C.d)/3+((o&&o.z)||0),o:o||{}});},
dot:function(a,r,col,o){var A=W(a[0],a[1],a[2]);parts.push({t:2,oa:a,A:A,ra:r*m*A.k,col:col,d:A.d+((o&&o.z)||0),o:o||{}});},
line:function(pts,w,col,o){var q=pts.map(function(a){return W(a[0],a[1],a[2]);}),d=0;q.forEach(function(p){d+=p.d;});parts.push({t:3,op:pts,ln:o&&o.ln?dirV(o.ln[0],o.ln[1],o.ln[2]):null,P:q,w:w*m*q[0].k,col:col,d:(o&&o.d!==undefined)?o.d:d/q.length+((o&&o.z)||0),o:o||{}});},
poly:function(pts,col,o){var q=pts.map(function(a){var p=W(a[0],a[1],a[2]);return{x:p.x,y:p.y,z:p.d*kz,d:p.d};}),d=0,nv=null;q.forEach(function(p){d+=p.d;});
if(o&&o.lit){var e=0.01,a0=pts[0],ll=Math.hypot(o.lit[0],o.lit[1],o.lit[2])||1,p1=W(a0[0]+o.lit[0]/ll*e,a0[1]+o.lit[1]/ll*e,a0[2]+o.lit[2]/ll*e);nv=[p1.x-q[0].x,p1.y-q[0].y,(p1.d-q[0].d)*kz];}   // (lit: the way the skin it lies on faces, in the creature's own space)
parts.push({op:pts,dm:d/q.length,t:4,P:q,col:col,nv:nv,d:(o&&o.d!==undefined)?o.d:d/q.length+((o&&o.z)||0),o:o||{}});},
eye:function(e){parts.push({t:8,e:e,d:0,o:{}});},
depth:function(a){return W(a[0],a[1],a[2]).d;},
// does a point on its surface, looking out along dir, face us? (1 full on .. 0 edge on .. negative: turned away)
faces:function(a,dir){return -dirV(dir[0],dir[1],dir[2])[2];},
// shape: a skin's sections made ready (its ends closed over, sections fitted in between for smoothness, and at each the two directions across it);
// kept apart from loft so that one part can ask whether a point lies inside another (inside) before either is painted
shape:function(S,o){
o=o||{};var i,j,len=0,rs=0;
S=S.map(function(q,k){return{p:q.p,r:q.r,v:q.v,ref:q.ref,k:k};});
if(!o.open){   // its ends closed over, rounded
[0,1].forEach(function(en){if(!en&&o.nocap0)return;var e0=en?S[S.length-1]:S[0],e1=en?S[S.length-2]:S[1],rm=Math.max(e0.r[0],e0.r[1],e0.r[2]||0);if(rm<0.0035)return;
var dv=[e0.p[0]-e1.p[0],e0.p[1]-e1.p[1],e0.p[2]-e1.p[2]],dl=Math.hypot(dv[0],dv[1],dv[2])||1,ex=rm*0.4,cp={p:[e0.p[0]+dv[0]/dl*ex,e0.p[1]+dv[1]/dl*ex,e0.p[2]+dv[2]/dl*ex],r:[rm*0.04,rm*0.04,rm*0.04],k:e0.k,v:e0.v,ref:e0.ref};
if(en)S=S.concat([cp]);else S=[cp].concat(S);});}
var N0=S.length;
for(i=0;i<N0;i++){if(i)len+=Math.hypot(S[i].p[0]-S[i-1].p[0],S[i].p[1]-S[i-1].p[1],S[i].p[2]-S[i-1].p[2]);rs+=Math.max(S[i].r[0],S[i].r[1]);}
function frames(Q){var pa2=null,N=Q.length;for(var i=0;i<N;i++){
var a=Q[Math.max(0,i-1)].p,b=Q[Math.min(N-1,i+1)].p,t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],tl=Math.hypot(t[0],t[1],t[2])||1;t[0]/=tl;t[1]/=tl;t[2]/=tl;
var rf=Q[i].ref||o.ref||pa2||o.ref0||(Math.abs(t[1])<0.8?[0,1,0]:[1,0,0]),a1=[rf[1]*t[2]-rf[2]*t[1],rf[2]*t[0]-rf[0]*t[2],rf[0]*t[1]-rf[1]*t[0]],al=Math.hypot(a1[0],a1[1],a1[2])||1;a1[0]/=al;a1[1]/=al;a1[2]/=al;
var a2=[t[1]*a1[2]-t[2]*a1[1],t[2]*a1[0]-t[0]*a1[2],t[0]*a1[1]-t[1]*a1[0]];
if(pa2&&a2[0]*pa2[0]+a2[1]*pa2[1]+a2[2]*pa2[2]<0){a1=[-a1[0],-a1[1],-a1[2]];a2=[-a2[0],-a2[1],-a2[2]];}
pa2=a2;if(o.skew&&Q[i].ref){var rl9=Math.hypot(Q[i].ref[0],Q[i].ref[1],Q[i].ref[2])||1,b9=[Q[i].ref[0]/rl9,Q[i].ref[1]/rl9,Q[i].ref[2]/rl9];if(o.skew===2){var d9=b9[0]*a2[0]+b9[1]*a2[1]+b9[2]*a2[2];if(i===0||!Q.s9)Q.s9=(d9>=0?1:-1)*(a1[2]>=0?1:-1);a2=b9;if(a1[2]*Q.s9<0)a1=[-a1[0],-a1[1],-a1[2]];if(Math.abs(a1[2])<0.45)a1=[0,0,Q.s9];}else if(b9[0]*a2[0]+b9[1]*a2[1]+b9[2]*a2[2]>0)a2=b9;}Q[i].a1=a1;Q[i].a2=a2;if(Q[i].r[2]===undefined)Q[i].r=[Q[i].r[0],Q[i].r[1],Q[i].r[1]];}}
frames(S);
// so that its faces stay small on the screen however near we stand, more sections are fitted in between (a smooth curve through those given), and more faces round it
var sub=M.gl?Math.max(1,Math.min(o.dense?12:6,Math.round(len/(N0-1)*M.dp/(o.dense?2.6:7)))):C3RAS?Math.max(1,Math.min(8,Math.round(len/(N0-1)*M.dp/3.2))):o.sub||Math.max(M.dp>340?(o.submin||1):1,Math.min(3,Math.round(len/(N0-1)*M.dp/7))),T=S;
if(sub>1){T=[];
for(i=0;i<N0-1;i++){var s0=S[Math.max(0,i-1)],s1=S[i],s2=S[i+1],s3=S[Math.min(N0-1,i+2)];
for(j=0;j<sub;j++){var u=j/sub,u2=u*u,u3=u2*u,q={p:[],r:[],k:s1.k+(s2.k-s1.k)*u,ref:o.skew&&s1.ref&&s2.ref?[s1.ref[0]+(s2.ref[0]-s1.ref[0])*u,s1.ref[1]+(s2.ref[1]-s1.ref[1])*u,s1.ref[2]+(s2.ref[2]-s1.ref[2])*u]:s1.ref,v:s1.v===undefined?undefined:s1.v+(s2.v-s1.v)*u},c;
for(c=0;c<3;c++){q.p[c]=0.5*(2*s1.p[c]+(s2.p[c]-s0.p[c])*u+(2*s0.p[c]-5*s1.p[c]+4*s2.p[c]-s3.p[c])*u2+(3*s1.p[c]-s0.p[c]-3*s2.p[c]+s3.p[c])*u3);
var r0=s0.r[c],r1=s1.r[c],r2=s2.r[c],r3=s3.r[c],rr=0.5*(2*r1+(r2-r0)*u+(2*r0-5*r1+4*r2-r3)*u2+(3*r1-r0-3*r2+r3)*u3);
q.r[c]=Math.max(Math.min(r1,r2),Math.min(Math.max(r1,r2)*1.04,rr));}
T.push(q);}}
T.push(S[N0-1]);frames(T);}
return{G:S,F:T,o:o,rpx:rs/N0*M.dp,box:null,rn:0,sub:sub};
},
// only the first n sections of a shape matter when asking what lies inside it (a limb's root, where it joins the body)
root:function(H,n){H.rn=Math.min(H.G.length,n);H.box=null;return H;},
inside:function(H,x,y,z,thr,whole){   // (whole: all of it, though only its root has been marked as mattering)
var G=H.F,N=H.rn&&!whole?Math.min(G.length,(H.rn-1)*H.sub+1):G.length,i,B=whole?H.boxW:H.box;   // (asked of the very sections the skin is drawn from, so that what is cut from one part is just what the other covers)
if(!B){B=[1e9,1e9,1e9,-1e9,-1e9,-1e9];if(whole)H.boxW=B;else H.box=B;for(i=0;i<N;i++){var q=G[i],rm=Math.max(q.r[0],q.r[1],q.r[2]);for(var c=0;c<3;c++){if(q.p[c]-rm<B[c])B[c]=q.p[c]-rm;if(q.p[c]+rm>B[c+3])B[c+3]=q.p[c]+rm;}}}
if(x<B[0]||y<B[1]||z<B[2]||x>B[3]||y>B[4]||z>B[5])return false;
thr=thr||1;return met(H.seg||segs(H),N-1,x,y,z,thr)<thr;
},
// prox: how near a point lies to a part's skin (less than 1: within it; 1: on it; more: outside), for sharing the light across a join; it remembers where on the part that was
prox:function(H,x,y,z,lim){
var G=H.F,N=H.rn?Math.min(G.length,(H.rn-1)*H.sub+1):G.length,i,B=H.boxP;H._b=null;
if(!B){B=H.boxP=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(i=0;i<N;i++){var q=G[i],rm=Math.max(q.r[0],q.r[1],q.r[2])*1.6;for(var c=0;c<3;c++){if(q.p[c]-rm<B[c])B[c]=q.p[c]-rm;if(q.p[c]+rm>B[c+3])B[c+3]=q.p[c]+rm;}}}
if(x<B[0]||y<B[1]||z<B[2]||x>B[3]||y>B[4]||z>B[5])return lim;
var S=H.seg||segs(H),best=met(S,N-1,x,y,z,0);if(best>=lim)return lim;
H._b=[S,MB[0],MB[1],MB[2],MB[3],MB[4],G,MB[5]];return best;
},
normalB:function(b){if(!b)return null;var S=b[0],f=b[1],gu=b[2]/(b[4]*b[4]+1e-12),gv=b[3]/(b[5]*b[5]+1e-12);return dirV(S[f]*gu+S[f+3]*gv,S[f+1]*gu+S[f+4]*gv,S[f+2]*gu+S[f+5]*gv);},   // (the way a part's skin faces at the place prox last found)
loft:function(S,n,colf,o2){   // S: sections {p:[f,u,s], r:[half-width, top, bottom], v (any number, handed to colf), ref (which way is 'up' across it)} or a shape made ready; colf(k,sn,cs,v): its colour at section k (fractional between sections), sn 1 top .. -1 bottom
if(M.gl){var H7=S&&S.F?S:M.shape(S,o2),o7={},k7;for(k7 in H7.o)o7[k7]=H7.o[k7];for(k7 in o2||{})o7[k7]=o2[k7];parts.push({t:7,H:H7,n:n,f:colf,o:o7,d:0});return H7;}
var H=S&&S.F?S:M.shape(S,o2),o=H.o,i,j,id=M.nl++;
if(S&&S.F&&o2){o={};for(i in H.o)o[i]=H.o[i];for(i in o2)o[i]=o2[i];}
S=H.F;var rpx=H.rpx;   // (how thick it stands on the screen: a thin limb needs few faces round it)
if(!n&&C3RAS)n=Math.max(rpx<1.6?5:8,Math.min(44,2*Math.round(3.1416*rpx/3)));
if(!n)n=Math.max(rpx<2.6?4:rpx<6?6:(M.dp>150&&o.nmin)||8,Math.min(o.nmax||16,2*Math.round(3.1416*rpx/(o.fine||6.5))));
var N=S.length,R=[],Cn=[];
for(i=0;i<N;i++){
var a1=S[i].a1,a2=S[i].a2,c=S[i].p,r=S[i].r,rw=r[0],rt=r[1],rb=r[2],ring=[],cw=W(c[0],c[1],c[2]),sf={k:S[i].k,v:S[i].v,f:colf};Cn.push([cw.x,cw.y,cw.d*kz]);
for(j=0;j<n;j++){var an=j/n*6.2832,cs=Math.cos(an),sn=Math.sin(an);if(o.box){cs=(cs<0?-1:1)*Math.pow(Math.abs(cs),o.box);sn=(sn<0?-1:1)*Math.pow(Math.abs(sn),o.box);}var rh=sn>=0?rt:rb,px=c[0]+a1[0]*rw*cs+a2[0]*rh*sn,py=c[1]+a1[1]*rw*cs+a2[1]*rh*sn,pz=c[2]+a1[2]*rw*cs+a2[2]*rh*sn,q=W(px,py,pz);
var hh=o.hide?o.hide(px,py,pz):false,nr=hh?1:(o.near?o.near(px,py,pz):0),vx={x:q.x,y:q.y,z:q.d*kz,d:q.d,s:sf,sn:sn,cs:cs,n:[0,0,0],h:hh,nr:nr,P:[px,py,pz],id:i*n+j};
if(nr>0&&!hh&&o.seamN){var sN=o.seamN(px,py,pz);if(sN)vx.nx=[sN[0]*nr,sN[1]*nr,sN[2]*nr];}   // (near a join, a skin leans its light toward that of the part it runs into: the join then shows as a soft fold)
ring.push(vx);}
R.push(ring);
}
// which way is 'out' is settled once for the whole skin (its faces all wind the same way round), by the vote of every face against the line through its middle:
// a face judged alone can be judged wrongly where the skin closes steeply, and would be dropped as if it faced away
var FN=[],vote=0;
for(i=0;i<N-1;i++)for(j=0;j<n;j++){
var j1=(j+1)%n,v0=R[i][j],v1=R[i+1][j],v2=R[i+1][j1],v3=R[i][j1];
var ex=v2.x-v0.x,ey=v2.y-v0.y,ez=v2.z-v0.z,gx=v3.x-v1.x,gy=v3.y-v1.y,gz=v3.z-v1.z,nx=ey*gz-ez*gy,ny=ez*gx-ex*gz,nz=ex*gy-ey*gx,nn=Math.hypot(nx,ny,nz);
if(nn<1e-9)continue;
var qx=(v0.x+v1.x+v2.x+v3.x)/4-(Cn[i][0]+Cn[i+1][0])/2,qy=(v0.y+v1.y+v2.y+v3.y)/4-(Cn[i][1]+Cn[i+1][1])/2,qz=(v0.z+v1.z+v2.z+v3.z)/4-(Cn[i][2]+Cn[i+1][2])/2;
vote+=(nx*qx+ny*qy+nz*qz);FN.push([i,j,nx/nn,ny/nn,nz/nn]);
}
var sg=vote<0?-1:1,XC={};
function cross(a,b){   // (a sunk, b clear) the point along the edge between them where the skin goes into the other part
var key=a.id+'_'+b.id,c=XC[key];if(c)return c;
var lo=0,hi=1,k,m,x,y,z,nb=o.bis||5;for(k=0;k<nb;k++){m=(lo+hi)/2;x=a.P[0]+(b.P[0]-a.P[0])*m;y=a.P[1]+(b.P[1]-a.P[1])*m;z=a.P[2]+(b.P[2]-a.P[2])*m;if(o.hide(x,y,z))lo=m;else hi=m;}
m=(lo+hi)/2;x=a.P[0]+(b.P[0]-a.P[0])*m;y=a.P[1]+(b.P[1]-a.P[1])*m;z=a.P[2]+(b.P[2]-a.P[2])*m;var q=W(x,y,z);
c=XC[key]={P:[x,y,z],x:q.x,y:q.y,z:q.d*kz,d:q.d,s:{k:a.s.k+(b.s.k-a.s.k)*m,v:a.s.v===undefined?undefined:a.s.v+(b.s.v-a.s.v)*m,f:a.s.f},sn:a.sn+(b.sn-a.sn)*m,cs:a.cs+(b.cs-a.cs)*m,n:b.n,h:false,nx:o.seamN?o.seamN(x,y,z):null};return c;   // (nx: the way the other part's skin faces there: the light is shared across the seam, so that it shows as a soft fold and not as a break)
}
for(var fi=0;fi<FN.length;fi++){
var F=FN[fi];i=F[0];j=F[1];var j2=(j+1)%n,w0=R[i][j],w1=R[i+1][j],w2=R[i+1][j2],w3=R[i][j2],fx2=F[2]*sg,fy2=F[3]*sg,fz2=F[4]*sg;
w0.n[0]+=fx2;w0.n[1]+=fy2;w0.n[2]+=fz2;w1.n[0]+=fx2;w1.n[1]+=fy2;w1.n[2]+=fz2;w2.n[0]+=fx2;w2.n[1]+=fy2;w2.n[2]+=fz2;w3.n[0]+=fx2;w3.n[1]+=fy2;w3.n[2]+=fz2;
if(fz2>0.06||(w0.h&&w1.h&&w2.h&&w3.h))continue;   // (turned away from us: the near side hides it; or sunk inside another part of the body)
var VV=[w0,w1,w2,w3],sb=(w0.nr||w1.nr||w2.nr||w3.nr)?(o.seam||0):0;   // (sb: beside a join, the body's skin is laid before the limb's, whichever stands a hair nearer)
if(w0.h||w1.h||w2.h||w3.h){   // partly sunk in another part: the face is cut off along the line where it goes in, so that the two skins meet in a clean seam
var PG=[],e;for(e=0;e<4;e++){var va=VV[e],vb=VV[(e+1)%4];if(!va.h)PG.push(va);if(va.h!==vb.h)PG.push(cross(va.h?va:vb,va.h?vb:va));}
if(PG.length<3)continue;
for(e=1;e<PG.length-1;e+=2){var q4=[PG[0],PG[e],PG[e+1],PG[Math.min(PG.length-1,e+2)]];
parts.push({t:5,V:q4,n:[fx2,fy2,fz2],d:(q4[0].d+q4[1].d+q4[2].d+q4[3].d)/4+(o.z||0)+sb,o:o,id:id*4099+i*67+j+e*7919,lid:id});}
continue;}
parts.push({t:5,V:VV,n:[fx2,fy2,fz2],d:(w0.d+w1.d+w2.d+w3.d)/4+(o.z||0)+sb,o:o,id:id*4099+i*67+j,lid:id});
}
return H;
}};
return M;
}
// The joins of a body built of several skins: its limbs (each made ready as a shape, its root marked) are added, then each is painted with limb(), and the trunk last with trunk().
// Each skin is cut off where it runs into another, the light is shared across the join, and beside it the trunk's skin is laid before the limb's.
function c3Join(M,HT,ZL,inl){
var LIMB=[],NLIM=2.3;if(M.gl)(HT.src||HT).JL=LIMB;var sq=Math.sqrt(NLIM)-1;inl=inl||0.75;
function nearW(mm){return mm>=NLIM?0:1-(Math.sqrt(Math.max(1,mm))-1)/sq;}
// (one look at the trunk, or at the limbs, answers all that is asked of a point: is it sunk, how near the join is it, and which way does the other skin face there)
var cT={x:NaN,y:0,z:0,m:0,b:null},cL={x:NaN,y:0,z:0,m:0,b:null};
function pT(x,y,z){if(cT.x!==x||cT.y!==y||cT.z!==z){cT.x=x;cT.y=y;cT.z=z;cT.m=M.prox(HT,x,y,z,NLIM);cT.b=HT._b;}return cT.m;}
function pL(x,y,z){if(cL.x!==x||cL.y!==y||cL.z!==z){cL.x=x;cL.y=y;cL.z=z;var b=NLIM,bb=null;for(var k=0;k<LIMB.length;k++){var mm=M.prox(LIMB[k],x,y,z,b);if(mm<b){b=mm;bb=LIMB[k]._b;}}cL.m=b;cL.b=bb;}return cL.m;}
// Standing small on the screen, a creature is joined more simply: its skins are still cut off where they meet, but the light is not shared across (a fold a pixel wide cannot be seen)
if(M.dp<150)return{LIMB:LIMB,add:function(H){LIMB.push(H);return H;},
limb:function(H,ex){var o={hide:function(x,y,z){if(M.inside(HT,x,y,z,0.95))return true;for(var k=0;k<LIMB.length;k++)if(LIMB[k]!==H&&M.inside(LIMB[k],x,y,z,0.95))return true;return false;},seam:-ZL*0.5,bis:2},k;if(ex)for(k in ex)o[k]=ex[k];return o;},
trunk:function(smz){return{hide:function(x,y,z){for(var k=0;k<LIMB.length;k++)if(M.inside(LIMB[k],x,y,z,inl))return true;return false;},seam:ZL*(smz===undefined?2.4:smz),bis:2};}};
return{LIMB:LIMB,add:function(H){LIMB.push(H);return H;},
limb:function(H,ex){var o={hide:function(x,y,z){if(pT(x,y,z)<0.95)return true;for(var k=0;k<LIMB.length;k++)if(LIMB[k]!==H&&M.inside(LIMB[k],x,y,z,0.95))return true;return false;},seamN:function(x,y,z){pT(x,y,z);return M.normalB(cT.b);},near:function(x,y,z){return nearW(pT(x,y,z));},seam:-ZL*0.5},k;if(ex)for(k in ex)o[k]=ex[k];return o;},
trunk:function(smz){return{hide:function(x,y,z){return pL(x,y,z)<inl;},seamN:function(x,y,z){pL(x,y,z);return M.normalB(cL.b);},near:function(x,y,z){return nearW(pL(x,y,z));},seam:ZL*(smz===undefined?2.4:smz)};}};
}
function c3Paint(ctx,M,L){
if(C3RAS)return c3Ras(ctx,M,L);
if(M.gl){gl3Paint(ctx,M,L);return;}
var ps=M.parts,lx=L.ls?L.ls[0]:0.7,ly=L.ls?L.ls[1]:-0.7,ll=Math.hypot(lx,ly)||1,T=L.tint||[1,1,1],i;lx/=ll;ly/=ll;
var U0=M.W(0,0,0),U1=M.W(0,0.2,0),upx=U1.x-U0.x,upy=U1.y-U0.y,ul=Math.hypot(upx,upy)||1;upx/=ul;upy/=ul;
var sc=M.sc,pxl=1/sc;   // (pxl: one pixel of the screen, so that the thinnest parts stay thin however small it stands)
var l3=[lx*0.8,ly*0.8,-0.56],l3n=Math.hypot(l3[0],l3[1],l3[2]);l3[0]/=l3n;l3[1]/=l3n;l3[2]/=l3n;   // (the light, in the picture's own space: across, down, and from our side)
var HI=L.night?1.05:1.12,LO=L.night?0.74:0.58;
function C(c,k,a){return'rgba('+Math.round(Math.min(255,c[0]*T[0]*k))+','+Math.round(Math.min(255,c[1]*T[1]*k))+','+Math.round(Math.min(255,c[2]*T[2]*k))+','+(a===undefined?1:a)+')';}
function RGB(c,a){return'rgba('+Math.round(Math.max(0,Math.min(255,c[0])))+','+Math.round(Math.max(0,Math.min(255,c[1])))+','+Math.round(Math.max(0,Math.min(255,c[2])))+','+(a===undefined?1:a)+')';}
function lit(c,s,o){var hi=o.hi===undefined?HI:o.hi,lo=o.lo===undefined?LO:o.lo,k=(lo+(hi-lo)*s)*(o.k||1),cl=1-s;return[c[0]*T[0]*k*(1-0.07*cl),c[1]*T[1]*k*(1-0.03*cl),c[2]*T[2]*k*(1+0.05*cl)];}   // (in shade a coat cools a little)
ps.sort(function(p,q){return q.d-p.d;});
// One light across the whole of a form built of several rods (o.g), so that they read as one solid and not as beads.
var GR={};
for(i=0;i<ps.length;i++){var p0=ps[i];if(p0.t===0&&p0.o.g){var G0=GR[p0.o.g]||(GR[p0.o.g]={a:-1e9,b:1e9}),ta=p0.A.x*lx+p0.A.y*ly,tb=p0.B.x*lx+p0.B.y*ly;G0.a=Math.max(G0.a,ta+p0.ra,tb+p0.rb);G0.b=Math.min(G0.b,ta-p0.ra,tb-p0.rb);}}
// Its coat. Hairs standing off its outline are laid first, in the coat's own colour, beneath everything (the body then covers their roots, and whatever stands in front covers the rest);
// hairs within the body are gathered as it is painted and laid on in one go, as faint light and dark lines over whatever colour lies there.
var UP=M.up||[0,-1,0];
function hsh(a){a=Math.imul(a^(a>>>15),0x2c1b3c6d);a=Math.imul(a^(a>>>12),0x297a2d39);return((a^(a>>>15))>>>0)/4294967296;}
function shade(p){var V=p.V,o5=p.o,v,j,q;for(j=0;j<4;j++){v=V[j];if(!v.q){var nl=Math.hypot(v.n[0],v.n[1],v.n[2])||1,n0=v.n[0]/nl,n1=v.n[1]/nl,n2=v.n[2]/nl;if(v.nx){n0+=v.nx[0];n1+=v.nx[1];n2+=v.nx[2];nl=Math.hypot(n0,n1,n2)||1;n0/=nl;n1/=nl;n2/=nl;}
var s5=Math.pow(Math.max(0,0.5+0.5*(n0*l3[0]+n1*l3[1]+n2*l3[2])),1.9)*(0.8+0.1*(1+n0*UP[0]+n1*UP[1]+n2*UP[2]));if(o5.fur&&n2>-0.55){var rm5=n2+0.55;s5=Math.min(1,s5+0.3*rm5*rm5*Math.min(1,o5.fur));}v.q=lit(v.s.f(v.s.k,v.sn,v.cs,v.s.v),s5,o5);}}
var q0=V[0].q,q1=V[1].q,q2=V[2].q,q3=V[3].q;p.av=[(q0[0]+q1[0]+q2[0]+q3[0])/4,(q0[1]+q1[1]+q2[1]+q3[1])/4,(q0[2]+q1[2]+q2[2]+q3[2])/4];
p.ex=((V[1].x+V[2].x)-(V[0].x+V[3].x))/2;p.ey=((V[1].y+V[2].y)-(V[0].y+V[3].y))/2;}
var hu5=M.kz*M.m;
if(L.fur){
var FB={},FN=0,FLK=Math.max(1,Math.min(1.9,M.dp/340));
for(i=0;i<ps.length;i++){var pf=ps[i];if(pf.t!==5||!pf.o.fur||pf.n[2]<=-0.4)continue;
shade(pf);var Vf=pf.V,of=pf.o,avf=pf.av,al0=Math.hypot(pf.ex,pf.ey)||1,fdf=of.fd||1,uxf=pf.ex/al0*fdf,uyf=pf.ey/al0*fdf,nlf=Math.hypot(pf.n[0],pf.n[1])||1,exf=pf.n[0]/nlf,eyf=pf.n[1]/nlf,frm=Math.min((1.5+1.4*of.fur)*pxl*FLK,Math.max(0.8*pxl,0.0055*hu5*(0.6+0.4*of.fur)));
var nSf=2;if(FLK>1){var arf=Math.abs((Vf[2].x-Vf[0].x)*(Vf[3].y-Vf[1].y)-(Vf[2].y-Vf[0].y)*(Vf[3].x-Vf[1].x))*0.5*sc*sc;if(arf>80)nSf=Math.min(14,Math.round(arf/34));}
for(var jf=0;jf<nSf;jf++){var h3=hsh(pf.id*8+jf*2),h6=hsh(pf.id*8+jf*2+1),kq=h6>0.5?1.08:0.86,cr5=Math.min(255,avf[0]*kq)>>5,cg5=Math.min(255,avf[1]*kq)>>5,cb5=Math.min(255,avf[2]*kq)>>5,key=cr5<<6|cg5<<3|cb5,fb=FB[key]||(FB[key]={p:new Path2D(),c:'rgb('+(cr5*32+16)+','+(cg5*32+16)+','+(cb5*32+16)+')'});
var fr2=frm*(0.5+h6),sx,sy;if(jf<2){sx=Vf[0].x+(Vf[2].x-Vf[0].x)*h3;sy=Vf[0].y+(Vf[2].y-Vf[0].y)*h3;}else{var h8=hsh(pf.id*8+jf*2+97),ua=h3*(1-h8),ub=h8*(1-h3),uc=h3*h8;sx=Vf[0].x+(Vf[1].x-Vf[0].x)*ua+(Vf[3].x-Vf[0].x)*ub+(Vf[2].x-Vf[0].x)*uc;sy=Vf[0].y+(Vf[1].y-Vf[0].y)*ua+(Vf[3].y-Vf[0].y)*ub+(Vf[2].y-Vf[0].y)*uc;}fb.p.moveTo(sx,sy);fb.p.lineTo(sx+exf*fr2+uxf*fr2*1.4,sy+eyf*fr2+uyf*fr2*1.4);FN++;}
}
if(FN){ctx.lineCap='round';ctx.lineWidth=(FLK>1.6?1.2:0.95)*pxl;ctx.globalAlpha*=0.6;for(var kf in FB){ctx.strokeStyle=FB[kf].c;ctx.stroke(FB[kf].p);}ctx.globalAlpha/=0.6;}
}
var HL=null,HK=null;
var hA=Math.max(0.11,Math.min(0.2,0.09+M.dp/5000))*(L.furA===undefined?1:L.furA);   // (small on the screen, its coat is quieter)
var hLc='rgba('+Math.round(Math.min(255,255*T[0]))+','+Math.round(Math.min(255,250*T[1]))+','+Math.round(Math.min(255,240*T[2]))+','+hA*(L.night?0.6:1)+')';   // (the hairs that catch the light take the light's own colour: dim at night)
function flush(){if(HL){ctx.lineCap='round';ctx.lineWidth=0.9*pxl;ctx.strokeStyle=hLc;ctx.stroke(HL);ctx.strokeStyle='rgba(30,16,8,'+hA+')';ctx.stroke(HK);HL=HK=null;}}
for(i=0;i<ps.length;i++){
var p=ps[i],A=p.A,kk=p.o.k||1,j;
if(p.t!==5&&HL)flush();
if(p.t===5){   // a face of a lofted skin
var V=p.V,o5=p.o,v,cxx=(V[0].x+V[1].x+V[2].x+V[3].x)/4,cyy=(V[0].y+V[1].y+V[2].y+V[3].y)/4;
if(!p.av)shade(p);
ctx.beginPath();for(j=0;j<4;j++){v=V[j];var ox=v.x-cxx,oy=v.y-cyy,ol=Math.hypot(ox,oy)||1,ee=0.7*pxl/ol;if(j)ctx.lineTo(v.x+ox*ee,v.y+oy*ee);else ctx.moveTo(v.x+ox*ee,v.y+oy*ee);}ctx.closePath();
var q0=V[0].q,q1=V[1].q,q2=V[2].q,q3=V[3].q,av=p.av;
var L0=q0[0]+q0[1]+q0[2],L1=q1[0]+q1[1]+q1[2],L2=q2[0]+q2[1]+q2[2],L3=q3[0]+q3[1]+q3[2],dLu=((L1+L2)-(L0+L3))/2,dLv=((L3+L2)-(L0+L1))/2;
var eax=p.ex,eay=p.ey,ebx=((V[3].x+V[2].x)-(V[0].x+V[1].x))/2,eby=((V[3].y+V[2].y)-(V[0].y+V[1].y))/2,det=eax*eby-eay*ebx;
if(Math.abs(dLu)+Math.abs(dLv)<20||Math.abs(det)*sc*sc<10)ctx.fillStyle=RGB(av);   // (small, or all of a colour: one flat tone)
else{   // (shaded across the face along the way its colour really runs, so that the shading runs on unbroken into the faces beside it)
var Gx=(dLu*eby-dLv*eay)/det,Gy=(-dLu*ebx+dLv*eax)/det,Gl=Math.hypot(Gx,Gy)||1,ux5=Gx/Gl,uy5=Gy/Gl,tmn=1e9,tmx=-1e9,st2=0,sc5=[0,0,0],QQ=[q0,q1,q2,q3];
for(j=0;j<4;j++){var tk=(V[j].x-cxx)*ux5+(V[j].y-cyy)*uy5;if(tk<tmn)tmn=tk;if(tk>tmx)tmx=tk;st2+=tk*tk;sc5[0]+=tk*(QQ[j][0]-av[0]);sc5[1]+=tk*(QQ[j][1]-av[1]);sc5[2]+=tk*(QQ[j][2]-av[2]);}
if(st2<1e-9||(tmx-tmn)*sc<3)ctx.fillStyle=RGB(av);
else{var cA=[0,0,0],cB=[0,0,0];for(j=0;j<3;j++){var lo5=Math.min(q0[j],q1[j],q2[j],q3[j]),hi5=Math.max(q0[j],q1[j],q2[j],q3[j]);cA[j]=Math.max(lo5,Math.min(hi5,av[j]+sc5[j]/st2*tmn));cB[j]=Math.max(lo5,Math.min(hi5,av[j]+sc5[j]/st2*tmx));}   // (never brighter or darker than its own corners)
var g5=ctx.createLinearGradient(cxx+ux5*tmn,cyy+uy5*tmn,cxx+ux5*tmx,cyy+uy5*tmx);g5.addColorStop(0,RGB(cA));g5.addColorStop(1,RGB(cB));ctx.fillStyle=g5;}}
ctx.fill();
if(L.fur&&o5.fur){
var alen=Math.hypot(eax,eay)||1,ar=Math.abs(det)*sc*sc;
if(ar>3){
var fd=o5.fd||1,nh=Math.max(1,Math.min(4,Math.round(ar*0.06*o5.fur))),flen=Math.min((2.5+1.2*o5.fur)*pxl,Math.max(1.0*pxl,0.006*hu5*(0.6+0.4*o5.fur))),uxh=eax/alen*fd,uyh=eay/alen*fd;   // (its hairs keep to the scale of its body)
if(!HL){HL=new Path2D();HK=new Path2D();}
for(j=0;j<nh;j++){var h1=hsh(p.id*8+j*3+16),h2=hsh(p.id*8+j*3+17),h4=hsh(p.id*8+j*3+18);
var bx=V[0].x+(V[1].x-V[0].x)*h1+((V[3].x-V[0].x)+((V[2].x-V[1].x)-(V[3].x-V[0].x))*h1)*h2,by=V[0].y+(V[1].y-V[0].y)*h1+((V[3].y-V[0].y)+((V[2].y-V[1].y)-(V[3].y-V[0].y))*h1)*h2,jt5=(h4-0.5)*0.7,ll5=flen*(0.6+0.7*h2),q5=h4>0.5?HL:HK;
q5.moveTo(bx,by);q5.lineTo(bx+(uxh-uyh*jt5)*ll5,by+(uyh+uxh*jt5)*ll5);}
}
}
continue;
}
if(p.t===4){   // a flat blade: lit by the side of it we see
var Pq=p.P,o4=p.o,e1x=Pq[1].x-Pq[0].x,e1y=Pq[1].y-Pq[0].y,e1z=Pq[1].z-Pq[0].z,e2x=Pq[Pq.length-1].x-Pq[0].x,e2y=Pq[Pq.length-1].y-Pq[0].y,e2z=Pq[Pq.length-1].z-Pq[0].z,n4=p.nv||[e1y*e2z-e1z*e2y,e1z*e2x-e1x*e2z,e1x*e2y-e1y*e2x],n4l=Math.hypot(n4[0],n4[1],n4[2])||1;
if(!p.nv&&n4[2]>0){n4[0]=-n4[0];n4[1]=-n4[1];n4[2]=-n4[2];}
var s4=Math.pow(Math.max(0,0.5+0.5*(n4[0]*l3[0]+n4[1]*l3[1]+n4[2]*l3[2])/n4l),p.nv?1.9:1.6),c4=o4.flat?[p.col[0]*T[0],p.col[1]*T[1],p.col[2]*T[2]]:lit(p.col,s4,o4);
var gx4=0,gy4=0,gw=o4.grow?o4.grow*pxl:0;if(gw){for(j=0;j<Pq.length;j++){gx4+=Pq[j].x;gy4+=Pq[j].y;}gx4/=Pq.length;gy4/=Pq.length;}
ctx.beginPath();for(j=0;j<Pq.length;j++){var x4=Pq[j].x,y4=Pq[j].y;if(gw){var l4=Math.hypot(x4-gx4,y4-gy4)||1;x4+=(x4-gx4)/l4*gw;y4+=(y4-gy4)/l4*gw;}if(j)ctx.lineTo(x4,y4);else ctx.moveTo(x4,y4);}ctx.closePath();ctx.fillStyle=RGB(c4,o4.a===undefined?1:o4.a);ctx.fill();
if(o4.edge){ctx.strokeStyle=C(o4.edge[0],1,o4.edge[1]);ctx.lineWidth=Math.max(0.5*pxl,(o4.edge[2]||0.002)*M.m*M.kz);ctx.lineJoin='round';ctx.stroke();}
continue;
}
if(p.t===2){ctx.fillStyle=p.o.glow?'rgba('+p.col.join(',')+','+p.o.glow+')':C(p.col,kk,p.o.a);ctx.beginPath();ctx.arc(A.x,A.y,Math.max(0.4*pxl,p.ra),0,6.2832);ctx.fill();continue;}
if(p.t===1){ctx.fillStyle=C(p.col,kk);ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(p.B.x,p.B.y);ctx.lineTo(p.C.x,p.C.y);ctx.closePath();ctx.fill();continue;}
if(p.t===3){ctx.strokeStyle=C(p.col,kk,p.o.a===undefined?1:p.o.a);ctx.lineWidth=Math.max((p.o.min||0.5)*pxl,p.w);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(j=0;j<p.P.length;j++){if(j)ctx.lineTo(p.P[j].x,p.P[j].y);else ctx.moveTo(p.P[j].x,p.P[j].y);}ctx.stroke();continue;}
var B=p.B,ra=Math.max(0.3*pxl,p.ra),rb=Math.max(0.3*pxl,p.rb),dx=B.x-A.x,dy=B.y-A.y,dl=Math.hypot(dx,dy),R=Math.max(ra,rb);
ctx.beginPath();
if(dl<=Math.abs(ra-rb)+0.01){var Cc=ra>=rb?A:B;ctx.arc(Cc.x,Cc.y,R,0,6.2832);}
else{var th=Math.atan2(dy,dx),ph=Math.acos((ra-rb)/dl);ctx.arc(A.x,A.y,ra,th+ph,th-ph+6.2832);ctx.arc(B.x,B.y,rb,th-ph,th+ph);ctx.closePath();}
var mx=(A.x*ra+B.x*rb)/(ra+rb),my=(A.y*ra+B.y*rb)/(ra+rb),g,hi=p.o.hi===undefined?HI:p.o.hi,lo=p.o.lo===undefined?LO:p.o.lo,GG=p.o.g&&GR[p.o.g];
var ux=dl>0.01?dx/dl:1,uy=dl>0.01?dy/dl:0;
if(p.tr&&dl>0.01){   // a tube (a thin leg, a bill): lit across its width, the same all the way along it
var tR=Math.max(R,p.tr),sN=-uy*lx+ux*ly,aa=(hi-lo)/2,bb=1-(hi+lo)/2;
g=ctx.createLinearGradient(A.x-uy*tR,A.y+ux*tR,A.x+uy*tR,A.y-ux*tR);
g.addColorStop(0,C(p.col,kk*(1-bb+aa*sN)));g.addColorStop(0.5,C(p.col,kk*1.02));g.addColorStop(1,C(p.col,kk*(1-bb-aa*sN)));
}else{
if(GG)g=ctx.createLinearGradient(lx*GG.a,ly*GG.a,lx*GG.b,ly*GG.b);
else g=ctx.createLinearGradient(mx+lx*R,my+ly*R,mx-lx*R,my-ly*R);
g.addColorStop(0,C(p.col,kk*hi));g.addColorStop(0.42,C(p.col,kk));g.addColorStop(1,C([p.col[0]*0.92,p.col[1]*0.96,p.col[2]*1.06],kk*lo));
}
ctx.fillStyle=g;ctx.fill();
}
flush();
}
// a leg of two bones from hip to foot, its middle joint bent fore (sg 1) or aft (-1), in the creature's fore-and-aft plane
function c3Knee(hip,foot,l1,l2,sg){
var dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.hypot(dx,dy)||0.001,mxd=l1+l2-0.002;
if(d>mxd){foot[0]=hip[0]+dx/d*mxd;foot[1]=hip[1]+dy/d*mxd;dx=foot[0]-hip[0];dy=foot[1]-hip[1];d=mxd;}
var a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
return[hip[0]+dx/d*a-dy/d*h*sg,hip[1]+dy/d*a+dx/d*h*sg,(hip[2]+foot[2])/2];
}
function c3Mix(a,b,u){u=u<0?0:u>1?1:u;return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];}
function c3Sm(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
// a smooth line through points [f,u,s,r..], n steps to each span
function c3Curve(P,n){
var out=[],i,j,K=P[0].length;
for(i=0;i<P.length-1;i++){var p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
for(j=0;j<n;j++){var u=j/n,u2=u*u,u3=u2*u,q=[];for(var k=0;k<K;k++)q[k]=0.5*(2*p1[k]+(p2[k]-p0[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*u3);out.push(q);}}
out.push(P[P.length-1].slice());return out;
}
// The fox. o: {t, ph (strides walked), amp (0 standing .. 1), gait, stride, head:{yaw (0..1: it looks at us), pitch (0.12 level .. 0.9 nose to the ground)}, tailA, crouch, arch, tuck, swish, blink, winter, shine}
function fox3(ctx,proj,O,o,L){
var m0=O.m||1,t=o.t||0,amp=o.amp||0,ph=o.ph||0,gait=o.gait||'walk',hd=o.head||{},i,wn=o.winter?1:0,fl=1+wn*0.12;
var M=c3Make(proj,{x:O.x,y:O.y,z:O.z,hx:O.hx,hz:O.hz,m:m0,pitch:-(o.arch||0)*0.7,pv:[0,0.3]},ctx),dp=(M.dp*=L.lod?((M.gl=0),0.45):1),FUR=(M.gl||dp>110)&&!L.lod?1:0;   // (lod: its reflection, drawn coarsely)
var COAT=wn?[220,138,66]:[214,124,54],BACK=[168,92,46],GRZ=[196,150,108],CREAM=[236,222,198],WH=L.night?[250,232,204]:[247,243,234],STK=[104,68,46],BK=[30,24,22],mix=c3Mix,sm=c3Sm;
var G=gait==='gallop'?{b:0.34,off:[0.5,0.6,0,0.08],lift:0.11}:gait==='trot'?{b:0.46,off:[0,0.5,0.5,0],lift:0.075}:gait==='stalk'?{b:0.78,off:[0.25,0.75,0,0.5],lift:0.05}:{b:0.62,off:[0.25,0.75,0,0.5],lift:0.06};   // (fore left, fore right, hind left, hind right)
var stride=Math.min(0.7,(o.stride||0.5*m0)/m0),cr=o.crouch||0,up=Math.sin(ph*12.566)*0.005*amp-cr*0.075,tk=o.tuck||0;
var c0=M.W(0,0.3,0),cF=M.W(0.1,0.3,0),cS=M.W(0,0.3,0.1),cs0=cS.d<c0.d?1:-1;   // (cs0: the side of it we see)
function Y(v){return v+up;}
// the trunk: rump, tucked flank, deep chest; a darker saddle along the back, grizzled flanks, a cream belly, and the white bib up the front of the chest
var TS=[[-0.252,0.345,0.275,0.026],[-0.229,0.356,0.228,0.056],[-0.178,0.363,0.212,0.072],[-0.112,0.371,0.224,0.073],[-0.05,0.379,0.224,0.075],[0.02,0.383,0.207,0.079],[0.09,0.386,0.174,0.083],[0.15,0.389,0.156,0.083],[0.2,0.383,0.162,0.074],[0.236,0.362,0.192,0.052],[0.258,0.338,0.236,0.018]];
var TSEC=TS.map(function(q){return{p:[q[0],Y((q[1]+q[2])/2),0],r:[q[3]*(1+wn*0.07),(q[1]-q[2])/2*(1+wn*0.05)],v:q[0]};});var TCOL=function(k,sn,cs,f){
var c=mix(COAT,GRZ,0.08+0.18*sm((-0.02-f)/0.12));
if(sn>0.6)c=mix(c,BACK,sm((sn-0.6)/0.4)*0.34);
else{var b0=0.2+0.3*sm((-0.06-f)/0.08);if(sn<-b0)c=mix(c,mix(CREAM,WH,sm((f-0.1)/0.08)),sm((-sn-b0)/0.45)*(0.3+0.65*sm((f+0.2)/0.06)));}
if(f>0.15&&sn<0.35)c=mix(c,WH,sm((0.35-sn)/0.5)*sm((f-0.15)/0.09)*(1-sm((Math.abs(cs)-0.22)/0.3)*(1-sm((-0.6-sn)/0.3))));
return c;};var HT=M.shape(TSEC,{fur:FUR,fd:-1,nmin:12,nmax:18,fine:5.5}),J=c3Join(M,HT,0.02*m0),LATER=[],SMF=M.dp<150;   // (SMF: standing small on the screen, it is joined the plain quick way)   // (every part is made ready first, then painted: each is cut off cleanly where it runs into another, and the light is shared across the join)
function inT(f,u,s){   // is a point sunk within the trunk?
if(f<=TS[0][0]||f>=TS[TS.length-1][0])return false;var k=1;while(TS[k][0]<f)k++;var w=(f-TS[k-1][0])/(TS[k][0]-TS[k-1][0]),tp=TS[k-1][1]+(TS[k][1]-TS[k-1][1])*w,bt=TS[k-1][2]+(TS[k][2]-TS[k-1][2])*w,hw=(TS[k-1][3]+(TS[k][3]-TS[k-1][3])*w)*(1+wn*0.07),du=(u-up-(tp+bt)/2)/((tp-bt)/2),ds=s/hw;return du*du+ds*ds<0.97;}
// the legs: shoulder and haunch on the trunk's sides, slim shanks, dark stockings (darkest down the front), small paws
var LEG=[[0.19,0.29,0.032],[0.19,0.29,-0.032],[-0.182,0.3,0.034],[-0.182,0.3,-0.034]];
for(i=0;i<4;i++){
var Lg=LEG[i],fore=i<2,u=((ph+G.off[i])%1+1)%1,sw=stride*G.b*amp,ff,fu=0,flex=0,far=Lg[2]*cs0<0?0.82:1;   // (the pair on the far side stands in the body's shade)
if(u<G.b)ff=sw*(0.5-u/G.b);else{var sq=(u-G.b)/(1-G.b);ff=sw*(-0.5+sq*sq*(3-2*sq));fu=G.lift*amp*Math.sin(Math.PI*sq);flex=Math.sin(Math.PI*sq)*amp;}
var hip=[Lg[0]+ff*(fore?0.3:0.2),Y(Lg[1])-Math.abs(ff)*0.06,Lg[2]],foot=[Lg[0]+(fore?-0.008:-0.012)+ff,fu+0.012,Lg[2]*1.1];
if(tk>0){foot=mix(foot,fore?[Lg[0]+0.03,hip[1]-0.16,foot[2]]:[Lg[0]-0.13,hip[1]-0.13,foot[2]],tk);flex=Math.max(flex,tk);}
var dxh=hip[0]-foot[0],pd=fore?[dxh*2.2-0.5*flex,1]:[-0.22+dxh*1.2-0.3*flex,1],pl=Math.hypot(pd[0],pd[1]),pn=fore?0.05:0.092,jt=[foot[0]+pd[0]/pl*pn,foot[1]+pd[1]/pl*pn,foot[2]];   // (the wrist, or the hock, above the foot)
/* (the upper arm a little longer than the forearm, as the bones are: humerus 123 mm, radius 116 mm) */var mid=fore?c3Knee(hip,jt,0.12,0.115,-1):c3Knee(hip,jt,0.118,0.13,1);mid[2]=Lg[2]*1.04;
foot=[jt[0]-pd[0]/pl*pn,jt[1]-pd[1]/pl*pn,foot[2]];
var tdn=Math.max(0,Math.min(1,(fu-0.004)/0.03)),toe=[foot[0]+0.03-0.008*tdn,foot[1]-0.006-0.016*tdn,foot[2]],SC;
if(fore)SC=[{p:[Lg[0]-0.004,Y(Lg[1]+0.03),Lg[2]*0.7],r:[0.016,0.032]},{p:hip,r:[0.028,0.046]},{p:mix(hip,mid,0.55),r:[0.023,0.036]},{p:mid,r:[0.0175,0.025]},{p:mix(mid,jt,0.35),r:[0.0126,0.0165]},{p:mix(mid,jt,0.8),r:[0.0106,0.0126]},{p:jt,r:[0.0106,0.0122]},{p:mix(jt,foot,0.75),r:[0.0102,0.0112]},{p:mix(foot,toe,0.4),r:[0.012,0.0108]},{p:mix(foot,toe,0.9),r:[0.0105,0.0075]},{p:mix(foot,toe,1.12),r:[0.002,0.002]}];
else SC=[{p:[Lg[0]+0.012,Y(Lg[1]+0.018),Lg[2]*0.66],r:[0.017,0.04]},{p:hip,r:[0.033,0.06]},{p:mix(hip,mid,0.5),r:[0.03,0.05]},{p:mid,r:[0.022,0.032]},{p:mix(mid,jt,0.4),r:[0.0148,0.0205]},{p:mix(mid,jt,0.85),r:[0.0116,0.0142]},{p:jt,r:[0.0114,0.0136]},{p:mix(jt,foot,0.5),r:[0.0098,0.0108]},{p:mix(jt,foot,0.92),r:[0.01,0.011]},{p:mix(foot,toe,0.4),r:[0.012,0.0108]},{p:mix(foot,toe,0.9),r:[0.0105,0.0075]},{p:mix(foot,toe,1.12),r:[0.002,0.002]}];
(function(fore,NS,far){var Hl=J.add(M.root(M.shape(SC,{fur:FUR?(0.6):0,fd:1,k:far,z:-0.028*m0,nmin:8,nmax:14,fine:5,submin:2,nocap0:1,ref0:[1,0.9,0]}),5)),LC=function(k,sn){
var dn=k/(NS-1),c=mix(COAT,GRZ,fore?0.06:0.2),fr=Math.max(0,sn);
if(fore){c=mix(c,STK,sm((dn-0.3)/0.1)*(0.75+0.25*fr));c=mix(c,[34,26,24],sm((dn-0.38)/0.1)*(0.72+0.28*fr));}
else{c=mix(c,STK,sm((dn-0.42)/0.12)*(0.5+0.4*fr));c=mix(c,[34,26,24],sm((dn-0.52)/0.12)*(0.45+0.55*fr));}
if(!fore&&dn<0.36&&sn<-0.3)c=mix(c,CREAM,0.35*sm((-sn-0.3)/0.5));
return c;};LATER.push(function(){M.loft(Hl,0,LC,(SMF?{hide:inT}:J.limb(Hl)));});})(fore,SC.length,far);
}
// the neck and the head: it looks where it is going, or round at us (yaw)
var pit=hd.pitch===undefined?0.12:hd.pitch,hu=Math.max(0,Math.min(1,(pit-0.12)/0.78)),yw=Math.max(0,Math.min(1,hd.yaw||0)),psi=Math.max(-1.45,Math.min(1.45,Math.atan2(-(cS.d-c0.d),-(cF.d-c0.d))))*yw*yw*(3-2*yw);
var nb=[0.2,Y(0.338),0],hx0=0.1+0.065*hu,hy0=0.105-0.315*hu,cf=Math.cos(psi),sf=Math.sin(psi),H=[nb[0]+hx0*cf,nb[1]+hy0,hx0*sf],mt=-(0.06+pit*1.05),cm=Math.cos(mt),sm2=Math.sin(mt);
var HK=1.0,HW=1.13;   // (HK: its length and depth: head length to withers height is 0.41 in measured adults (17.8 cm to 43.6 cm), here about 0.44; HW: its breadth, broad and full across the cheeks in its winter coat, as the owner's photograph shows)
function HP(a,b,c){a*=HK;b*=HK;c*=HW;var f2=a*cm-b*sm2,u2=a*sm2+b*cm;return[H[0]+f2*cf-c*sf,H[1]+u2,H[2]+f2*sf+c*cf];}
function HD(a,b,c){var q=HP(a,b,c),z=HP(0,0,0);return[(q[0]-z[0])/HK,(q[1]-z[1])/HK,(q[2]-z[2])/HK];}
var HB=HP(-0.042,-0.004,0),N1=[0.212,Y(0.335),0];
var HS=[[-0.021,0.0,0.058,0.045,0.05],[0,0.0,0.061,0.047,0.05],[0.02,0.0,0.055,0.0425,0.044],[0.038,-0.002,0.038,0.034,0.032],[0.055,-0.007,0.027,0.0245,0.027],[0.075,-0.011,0.021,0.019,0.023],[0.098,-0.015,0.0172,0.016,0.019],[0.118,-0.018,0.014,0.013,0.0145],[0.131,-0.019,0.0085,0.008,0.0085],[0.138,-0.019,0.002,0.002,0.002]];
var NH=[{p:[0.16,Y(0.29),0],r:[0.07,0.078,0.08],v:-0.2},{p:N1,r:[0.064*fl,0.066,0.072],v:-0.15},{p:mix(N1,HB,0.52),r:[0.055*fl,0.055,0.062*fl],v:-0.1},{p:HB,r:[0.048*fl,0.046,0.05],v:-0.045,ref:HD(0,1,0)}].concat(HS.map(function(q){return{p:HP(q[0],q[1],0),r:[q[2]*HW,q[3]*HK,q[4]*HK],v:q[0],ref:HD(0,1,0)};}));
// one skin from the chest to the nose: the neck, a broad skull between the ears, the cheeks, a quick taper to the long narrow muzzle; white throat, lips and chin, a dusky patch where the whiskers grow
var HNf=J.add(M.root(M.shape(NH,{fur:FUR,fd:-1,z:-0.03*m0,nmin:14,nmax:24,fine:4.5,ref0:[-0.6,0.8,0]}),4)),NCOL=function(k,sn,cs,a){
var c;
if(a>0.045){c=mix(mix(COAT,[178,102,54],0.35),WH,sm((0.1-sn)/0.4));var d2=sm((a-0.05)/0.02)*(1-sm((a-0.1)/0.02))*sm((sn+0.2)/0.2)*(1-sm((sn-0.25)/0.3));c=mix(c,[74,48,38],0.6*d2);if(a>0.125)c=mix(c,BK,0.7);}
else if(a>-0.03){c=mix(COAT,WH,sm((0.02-sn)/0.32)*sm((a+0.035)/0.03));if(sn>0.45)c=mix(c,BACK,0.22*sm((sn-0.45)/0.4));}
else{var th=M.gl?-0.42+0.62*sm((a+0.17)/0.1):0.25-0.3*sm((a+0.2)/0.05);c=COAT;if(sn>0.6)c=mix(c,BACK,sm((sn-0.6)/0.4)*0.3);if(sn<th)c=mix(c,WH,sm((th-sn)/0.45)*(M.gl?1:1-0.9*sm((a+0.07)/0.04)));}
return c;};LATER.push(function(){var oN=SMF?{hide:inT}:J.limb(HNf);if(M.gl)oN.fk=function(k,sn,cs,a){return a<-0.03?1+0.35*sm(-sn/0.5):1-0.74*sm((a-0.02)/0.07);};M.loft(HNf,0,NCOL,oN);});if(M.gl)c3Nose(M,HP,HD,0.1425,-0.0155,0.0088,0.008,0.015,BK);else{
M.dot(HP(0.134,-0.017,0),0.0088*HK,BK,{z:-0.04*m0});M.dot(HP(0.137,-0.013,0.002*cs0),0.0024,[120,112,110],{z:-0.042*m0,a:0.8});}   // (its nose, wet)
var open=o.blink===undefined||o.blink>0.35;
[1,-1].forEach(function(sd){
// the ear: tall and cupped, black behind, pale and downy within
M.loft([{p:HP(-0.024,0.026,0.031*sd),r:[0.034*HK,0.013*HK]},{p:HP(-0.027,0.064,0.037*sd),r:[0.03*HK,0.01*HK]},{p:HP(-0.031,0.1,0.043*sd),r:[0.0165*HK,0.006*HK]},{p:HP(-0.034,0.128,0.047*sd),r:[0.0012,0.001]}],0,function(k,sn,cs){
if(sn>0.1)return mix(mix(mix([252,248,240],[214,170,140],0.3*(1-Math.abs(cs))*(1-k/3)),COAT,0.7*(1-sm(k/0.8))*sm((Math.abs(cs)-0.5)/0.3)),[44,32,28],0.85*sm((Math.abs(cs)-0.82)/0.16)*sm((k-0.5)/0.6));return mix(COAT,[32,24,22],0.3+0.68*sm((k-0.15)/0.7));},{ref:HD(0.72,0,0.7*sd),fur:FUR*0.5,fd:1,z:-0.038*m0,nmin:8,submin:2,lo:0.8,hide:dp>150?function(x,y,z){return M.inside(HNf,x,y,z,1,true);}:null});   // (large, it is cut off cleanly where it goes into the head: the ear rises out of the skull's fur without a ledge)
// the eye: slanted, almond, dark-rimmed; amber with a slit pupil and a point of light; the rim drawn out toward the muzzle.
// It is found on the skin of the head by looking out from within along the way the eye faces (forward and out, from beside the root of the muzzle), and laid on the skin there: so both eyes show when it looks straight at us
var YC=[0.026,0.0],YD=[0.68,0.3,0.67],fcast=function(d){var lo=0,hi=0.1,k,m,p;for(k=0;k<11;k++){m=(lo+hi)/2;p=HP(YC[0]+d[0]*m,YC[1]+d[1]*m,d[2]*m*sd);if(M.inside(HNf,p[0],p[1],p[2],1,true))lo=m;else hi=m;}return HP(YC[0]+d[0]*lo,YC[1]+d[1]*lo,d[2]*lo*sd);};
var ec=fcast(YD),e1=fcast([YD[0]+0.07,YD[1],YD[2]]),e2=fcast([YD[0],YD[1]+0.07,YD[2]]);
var tu=[e1[0]-ec[0],e1[1]-ec[1],e1[2]-ec[2]],tul=Math.hypot(tu[0],tu[1],tu[2])||1;tu=[tu[0]/tul,tu[1]/tul,tu[2]/tul];
var tv=[e2[0]-ec[0],e2[1]-ec[1],e2[2]-ec[2]],tdv=tv[0]*tu[0]+tv[1]*tu[1]+tv[2]*tu[2];tv=[tv[0]-tu[0]*tdv,tv[1]-tu[1]*tdv,tv[2]-tu[2]*tdv];var tvl=Math.hypot(tv[0],tv[1],tv[2])||1;tv=[tv[0]/tvl,tv[1]/tvl,tv[2]/tvl];
var en=[tu[1]*tv[2]-tu[2]*tv[1],tu[2]*tv[0]-tu[0]*tv[2],tu[0]*tv[1]-tu[1]*tv[0]],eo=HD(YD[0],YD[1],YD[2]*sd);if(en[0]*eo[0]+en[1]*eo[1]+en[2]*eo[2]<0)en=[-en[0],-en[1],-en[2]];
// (its length lies across the face, level, from the corner by the muzzle out toward the ear; its height up the brow)
var uh=HD(0,1,0),nd=HD(1,0,-0.6*sd);tu=[uh[1]*en[2]-uh[2]*en[1],uh[2]*en[0]-uh[0]*en[2],uh[0]*en[1]-uh[1]*en[0]];tul=Math.hypot(tu[0],tu[1],tu[2])||1;if(tu[0]*nd[0]+tu[1]*nd[1]+tu[2]*nd[2]<0)tul=-tul;tu=[tu[0]/tul,tu[1]/tul,tu[2]/tul];
tv=[en[1]*tu[2]-en[2]*tu[1],en[2]*tu[0]-en[0]*tu[2],en[0]*tu[1]-en[1]*tu[0]];if(tv[0]*uh[0]+tv[1]*uh[1]+tv[2]*uh[2]<0)tv=[-tv[0],-tv[1],-tv[2]];
var ef=M.faces(ec,en);
if(ef>0.25){   // (seen nearly edge-on, the eye lies hidden behind the brow and the bridge of the muzzle)
var zb=M.gl?-0.0022*m0:-0.056*m0,sl=0.3,cl=Math.cos(sl),sl2=Math.sin(sl),fineE=dp>150,O0=HP(YC[0],YC[1],0);
var EP=function(u,v,ns){var a=ns?u:u*cl+v*sl2,b=ns?v:-u*sl2+v*cl,px=ec[0]+tu[0]*a+tv[0]*b,py=ec[1]+tu[1]*a+tv[1]*b,pz=ec[2]+tu[2]*a+tv[2]*b;   // (u: toward its nose; v: up)
if(!fineE)return[px+en[0]*0.0004,py+en[1]*0.0004,pz+en[2]*0.0004];
var dx=px-O0[0],dy=py-O0[1],dz=pz-O0[2],lo=0.3,hi=1.25,k,m;for(k=0;k<9;k++){m=(lo+hi)/2;if(M.inside(HNf,O0[0]+dx*m,O0[1]+dy*m,O0[2]+dz*m,1,true))lo=m;else hi=m;}
lo+=0.0005/(Math.hypot(dx,dy,dz)||1);return[O0[0]+dx*lo,O0[1]+dy*lo,O0[2]+dz*lo];};
var EL=function(A,Bq,pw,ns){A*=HK;Bq*=HK;var q=[];for(var th=0;th<12;th++){var an=th/12*6.2832,sv=Math.sin(an);q.push(EP(A*Math.cos(an),Bq*(sv<0?-1:1)*Math.pow(Math.abs(sv),pw),ns));}return q;};   // (ns: not turned with the slant of the lids)
M.poly(EL(0.013,open?0.0078:0.0022,1.35),[34,22,18],{flat:1,z:zb});   // (shut, only the black rims of its lids show, met in a line)
if(M.gl)(M.bare||(M.bare=[])).push({p:ec,r:0.028,k:0.12});if(open&&M.gl){M.eye({c:[ec[0]-en[0]*0.0036,ec[1]-en[1]*0.0036,ec[2]-en[2]*0.0036],u:[tu[0]*cl-tv[0]*sl2,tu[1]*cl-tv[1]*sl2,tu[2]*cl-tv[2]*sl2],v:[tu[0]*sl2+tv[0]*cl,tu[1]*sl2+tv[1]*cl,tu[2]*sl2+tv[2]*cl],n:en,rx:0.0108,ry:0.0081,rz:0.0072,kx:1,ky:0.8,ir:0.84,rot:-sl,iris:[206,136,34],pw:L.night?0.34:0.15,ph:0.78,shine:o.shine||0});}
else if(open){M.poly(EL(0.0085,0.0064,1),o.shine?[184,240,156]:fineE?[168,96,26]:[214,146,30],{flat:1,z:zb*1.05});if(fineE&&!o.shine)M.poly(EL(0.0071,0.0053,1),[214,146,30],{flat:1,z:zb*1.07});   // (large: the amber iris darkens toward its rim)
if(o.shine)M.dot(EP(0,0),0.012,[184,240,156],{glow:0.35*o.shine,z:zb*1.1});   // (eyeshine: most often green or blue)
else{M.poly(EL(L.night?0.0028:0.0009,0.0055,1,1),[14,10,8],{flat:1,z:zb*1.1});   // (by day the slit is drawn narrow, by night it opens)   // (the slit stands upright in the head, though the lids round it slant)
/* (kc: seen obliquely, the point of light shrinks with the eye and keeps within it) */var kc=Math.min(1,ef/0.6);M.dot(EP(0.002*kc,0.0028*kc),0.002*kc,[255,252,240],{z:zb*1.15,a:0.9});}}
if(!M.gl)M.line([EP(0.0115,-0.0035,1),EP(0.0155,-0.0085,1),EP(0.0185,-0.0145,1)],0.0028,[48,30,24],{a:0.6,z:zb});   // (the dark tear mark: from the inner corner of the eye down toward the corner of the mouth)
}
if(M.gl&&dp>120){var mq=[[0.13,-0.0265,0.0052],[0.12,-0.0285,0.0098],[0.105,-0.0275,0.0138],[0.088,-0.0265,0.0172],[0.074,-0.0245,0.0212]].map(function(q){var p0=HP(q[0],-0.017,0),p1=HP(q[0],q[1],q[2]*sd*1.2),lo=0,hi=2,k,mm;for(k=0;k<9;k++){mm=(lo+hi)/2;if(M.inside(HNf,p0[0]+(p1[0]-p0[0])*mm,p0[1]+(p1[1]-p0[1])*mm,p0[2]+(p1[2]-p0[2])*mm,1,true))lo=mm;else hi=mm;}lo+=0.03;return[p0[0]+(p1[0]-p0[0])*lo,p0[1]+(p1[1]-p0[1])*lo,p0[2]+(p1[2]-p0[2])*lo];});if(M.faces(mq[2],HD(0.1,-0.4,sd))>-0.1)M.line(mq,0.0018,[40,26,22],{a:0.8,z:-0.004*m0,min:0.5});}
if(dp>200)for(var wk=0;wk<(M.gl?7:3);wk++){var wr9=M.gl?wk%4:wk,wc9=M.gl&&wk>3?1:0;if(M.gl)M.line([HP(0.106-wr9*0.007,-0.014-wc9*0.005,0.0165*sd),HP(0.084-wr9*0.013,-0.013-wc9*0.014-wr9*0.004,(0.05+wr9*0.006)*sd),HP(0.056-wr9*0.014,-0.024-wc9*0.02-wr9*0.004,(0.07+wr9*0.008)*sd)],0.0007,[58,46,40],{a:0.55,min:0.4,z:-0.004*m0});else M.line([HP(0.1,-0.016-wk*0.003,0.015*sd),HP(0.076-wk*0.01,-0.02-wk*0.01,0.058*sd)],0.001,[244,240,230],{a:0.4,min:0.4,z:-0.04*m0});}   // (whiskers)
});
// the brush: thick, dark along the top, pale beneath, a dusky band and then the white tip; standing, it hangs so that its tip nears the ground
var ta=(o.tailA===undefined?-0.85-0.35*Math.max(0,1-amp*2):o.tailA)*0.9+0.1+Math.sin(t*1.7)*0.05,cu=ta<0?0.05:-0.036,swi=o.swish||0,prev=[-0.208,Y(0.322),0],TR=[0.034,0.05,0.065,0.075,0.08,0.079,0.073,0.062,0.045,0.022,0.003],TL=[prev];
for(i=1;i<=10;i++){var an=ta+cu*i*0.72+0.04*Math.sin(t*1.3+i*0.4),sl3=i===1?0.05:0.04,pt=[prev[0]-sl3*Math.cos(an),prev[1]+sl3*Math.sin(an),0.006*i*Math.sin(t*1.1+i*0.3)+swi*0.022*i*Math.sin(t*6-i*0.4)];TL.push(pt);prev=pt;}
var HTLf=J.add(M.root(M.shape(TL.map(function(q,k){return{p:q,r:[TR[k]*fl,TR[k]*fl*0.96]};}),{fur:FUR*2.2,fd:1,nmin:12,z:-0.02*m0,ref0:[0.5,1,0]}),4)),TLC=(HTLf.jk=0.35)&&function(k,sn){
var c=mix(COAT,GRZ,0.12);if(sn>0.3)c=mix(c,BACK,sm((sn-0.3)/0.6)*0.42);else c=mix(c,[226,196,160],sm((-sn-0.1)/0.8)*0.4);
c=mix(c,[70,48,38],0.4*sm((k-6)/1.2)*(1-sm((k-7.6)/0.6)));if(sn>0.7)c=mix(c,[38,28,24],0.65*sm((k-0.5)/0.2)*(1-sm((k-1.0)/0.2))*sm((sn-0.7)/0.2));return mix(c,WH,sm((k-7.5)/0.9));};/* (the black spot over the gland on top of the tail, near its root) */LATER.push(function(){M.loft(HTLf,0,TLC,(SMF?{hide:inT}:J.limb(HTLf)));});
LATER.forEach(function(g){g();});var oT9=SMF?{}:J.trunk();oT9.body=1;M.loft(HT,0,TCOL,oT9);
c3Paint(ctx,M,{ls:L.ls,tint:L.tint,night:L.night,fur:1,furA:0.5,zc:L.zc});   // (its loose hairs quiet: a red fox's guard hairs are mostly tipped red, not pale, so the coat shows no light speckle)
}
// The egret (and, grey, the heron). On its feet: o: {t, step (the phase of its stride, or null standing), ext (neck: 0 folded .. 1 stretched), strike, head:{pitch}, pitch, crouch, stir, plumes, blink, fish, wings (0 folded .. 1 held out), grey}
// On the wing: o: {fly:1, ph (the beat of its wings), glide (0..1), land (0 flying .. 1 feet down, wings still out), climb (its path's rise, radians)}
function heron3(ctx,proj,O,o,L){
var m0=O.m||1,M=c3Make(proj,O,ctx),dp=(M.dp*=L.lod?((M.gl=0),0.45):1),mix=c3Mix,sm=c3Sm;
var t=o.t||0,e=o.ext===undefined?0.5:Math.max(0,Math.min(1,o.ext)),sk=Math.max(0,Math.min(1,o.strike||0)),st=o.step,mv=!(st===null||st===undefined),hd=o.head||{},i,j;
var CR=!!o.crane,BLK=[26,26,30],RED=[214,36,40];   // (crane: the red-crowned crane, built on the same frame: black neck and face, a red crown, black plumes over its tail)
var WH=o.grey?[196,202,212]:[250,250,246],SH=o.grey?[120,130,150]:[188,198,214],BILL=CR?[150,156,120]:o.grey?[214,170,60]:[28,26,26],LEGC=CR?[48,46,48]:o.grey?[120,110,84]:[32,30,30],FEET=CR?[48,46,48]:o.grey?[120,110,84]:[216,192,62],LORE=CR?BLK:o.grey?[214,190,90]:[222,212,118],WO={hi:1.04,lo:0.74};
function lerp(a,b,u){return a+(b-a)*u;}
function wo(x){var q={hi:WO.hi,lo:WO.lo};if(x)for(var k in x)q[k]=x[k];return q;}
// how far it is in the air (F), and its wings
var ld=0,F=0,Wg=Math.max(0,Math.min(1,o.wings||0)),wup=0.78,wup2=0.9,wext=0.85;
if(o.fly){ld=Math.max(0,Math.min(1,o.land||0));F=1-sm((ld-0.6)/0.36);Wg=o.spread===undefined?1:Math.max(0.04,Math.min(1,o.spread));
var gl=o.glide===true?1:Math.max(0,Math.min(1,+o.glide||0)),phz=o.ph||0,dn=Math.sin(phz)>0;
wup=lerp(Math.cos(phz),0.1,gl);wup2=lerp(Math.cos(phz-0.8),-0.02,gl);wext=lerp(dn?1:0.55+0.2*(1-Math.abs(Math.cos(phz))),1,gl);
var hold=ld*(1-Math.max(0,Math.min(1,o.flapK||0)));wup=lerp(wup,0.8,hold);wup2=lerp(wup2,0.95,hold);wext=lerp(wext,0.9,hold);}   // (coming in, it holds them up and open; going up, it beats hard)
var TSL=CR?0.104:0.092,legH=(0.138+TSL)*(1-(o.crouch||0)*0.2),kA=1-TSL/(0.138+TSL),br=Math.sin(t*1.5)*0.0012,rx=0.115*lerp(1,1.05,F),ry=0.052*lerp(1,0.86,F);
var pa=lerp(0.32-(o.pitch||0)-sk*0.12,(o.climb||0)*0.6+0.45*ld,F),c=Math.cos(pa),s=Math.sin(pa),bc=[lerp(-0.0115,0,F),lerp(legH+0.0286+br,0.279,F)];
function B(lx,ly,lz){return[bc[0]+lx*c-ly*s,bc[1]+lx*s+ly*c,lz||0];}   // (along its body, up from it, to its side)
function BD(lx,ly,lz){return[lx*c-ly*s,lx*s+ly*c,lz||0];}
var UPB=BD(0,1,0);
// the body: a full breast, a sloping back, drawn out to the tail
var BS=[[-1.44,0.02,0.004,0.004,0.004],[-1.2,0.02,0.015,0.011,0.009],[-0.9,0.01,0.027,0.022,0.019],[-0.5,0,0.04,0.04,0.04],[-0.1,0,0.046,0.05,0.05],[0.35,-0.02,0.045,0.049,0.051],[0.7,-0.03,0.038,0.04,0.045],[0.95,-0.02,0.026,0.026,0.03],[1.08,0,0.009,0.009,0.01]];
M.loft(BS.map(function(q){return{p:B(q[0]*rx,q[1]*ry),r:[q[2],q[3]*ry/0.052,q[4]*ry/0.052]};}),0,function(k,sn){return sn<-0.2?mix(WH,SH,0.22*sm((-sn-0.2)/0.6)):WH;},wo({ref:UPB,fur:M.gl?1.35:dp>150?0.35:0,fd:-1,body:M.gl?1.2:0,fk:M.gl?function(k,sn){return 0.4+0.75*sm((-0.15-sn)/0.3);}:null,nmin:12}));
// the legs: black, the joint high, yellow feet; trailed straight behind it in the air
[1,-1].forEach(function(sd){
var pp=sd>0?0:Math.PI,lift=mv?Math.max(0,Math.sin(st+pp)):0,fx=mv?Math.cos(st+pp)*0.056:sd*0.012,stir=sd>0?Math.max(0,Math.min(1,o.stir||0)):0;
if(stir>0){fx=0.037+Math.sin(t*31)*0.0074*stir;lift=Math.max(lift,0.75*stir+0.15*stir*Math.sin(t*23));}   // (one foot stirring the mud)
var hipS=B(-rx*0.05,-ry*0.5,0.02*sd),footS=[fx,lift*0.031+0.004,0.024*sd],hjS=[hipS[0]+(footS[0]-hipS[0])*kA-0.0136-lift*0.037,hipS[1]+(footS[1]-hipS[1])*kA+lift*0.0124,0.022*sd];
var hip=hipS,foot=footS,hj=hjS,tdir=[1,0,0];
if(F>0){var hipF=B(-rx*0.55,-ry*0.35,0.012*sd),la=lerp(0.12,1.25,ld)+(sd>0?0:0.05),lL=0.31*(0.138+TSL)/0.329,footF=[hipF[0]-Math.cos(la)*lL,hipF[1]-Math.sin(la)*lL-lL*0.06,0.012*sd],hjF=[(hipF[0]+footF[0])/2,(hipF[1]+footF[1])/2-lL*0.03,0.012*sd];
hip=mix(hipS,hipF,F);foot=mix(footS,footF,F);hj=mix(hjS,hjF,F);var tl=Math.hypot(foot[0]-hj[0],foot[1]-hj[1])||1;tdir=[(foot[0]-hj[0])/tl,(foot[1]-hj[1])/tl,0];}
M.loft([{p:mix(hip,hj,-0.12),r:[0.016,0.02]},{p:mix(hip,hj,0.1),r:[0.016,0.021]},{p:mix(hip,hj,0.3),r:[0.009,0.011]},{p:mix(hip,hj,0.4),r:[0.002,0.002]}],0,function(){return WH;},wo({nmin:8,z:-0.01*m0}));   // (the feathered thigh)
M.cap(hip,hj,0.006,0.005,LEGC,{bare:1,tube:0.006,hi:2.1,lo:0.7});M.cap(hj,foot,0.0046,0.0039,LEGC,{bare:1,tube:0.006,hi:2.1,lo:0.7});M.dot(hj,0.0066,LEGC,{k:1.35});
var tg=lift>0.2?0.7:0;[[0.062,0],[0.046,0.03],[0.046,-0.03],[-0.028,0]].forEach(function(q){
var gr=[foot[0]+q[0]*(1-tg*0.4),foot[1]-0.003-tg*0.02*(q[0]>0?1:0),foot[2]+q[1]],ar=[foot[0]+tdir[0]*0.05*(q[0]>0?1:0.3)+0,foot[1]+tdir[1]*0.05*(q[0]>0?1:0.3),foot[2]+q[1]*0.25];
M.line([foot,F>0?mix(gr,ar,F):gr],0.0036,FEET,{k:0.96});});
});
// the neck: an S at rest, a line when it stretches, thrown forward and down when it strikes; drawn back onto its shoulders in the air
var FO=CR?[[0,0],[0.12,0.22],[0.25,0.42],[0.32,0.6],[0.42,0.66]]:[[0,0],[0.06,0.22],[-0.04,0.4],[0.06,0.56],[0.2,0.6]],SR=CR?[[0,0],[0.07,0.3],[0.12,0.6],[0.16,0.85],[0.26,0.98]]:[[0,0],[0.1,0.3],[0.13,0.58],[0.26,0.8],[0.42,0.86]],SK=CR?[[0,0],[0.25,0.1],[0.5,-0.05],[0.7,-0.28],[0.82,-0.5]]:[[0,0],[0.26,0.1],[0.52,0.02],[0.72,-0.14],[0.85,-0.3]],nb=B(rx*0.78,ry*0.25),nr=CR?[0.03,0.024,0.016,0.0087,0.0113]:[0.0264,0.0198,0.014,0.0126,0.0163],nS=CR?0.235:0.24,cal=CR?Math.max(0,Math.min(1,o.call===true?1:+o.call||0)):0,CL=[[0,0],[0.03,0.3],[0.04,0.62],[0.02,0.88],[-0.04,1.02]];
var ctl=[B(rx*0.45,ry*0.1).concat([ry*0.62])],hr=CR?0.01654:0.024;   // (the crane's skull: cranium ~70 mm long, ~42 mm wide, small for its height)
for(i=0;i<5;i++){var px=FO[i][0]+(SR[i][0]-FO[i][0])*e,py=FO[i][1]+(SR[i][1]-FO[i][1])*e;px+=(CL[i][0]-px)*cal;py+=(CL[i][1]-py)*cal;px+=(SK[i][0]-px)*sk;py+=(SK[i][1]-py)*sk;ctl.push([nb[0]+px*nS,nb[1]+py*nS,0,nr[i]]);}
if(F>0){var cf=CR?[B(rx*0.4,0).concat([0.04]),B(rx*0.85,ry*0.15).concat([0.034]),B(rx*1.3,ry*0.2).concat([0.024]),B(rx*1.9,ry*0.26).concat([0.017]),B(rx*2.5,ry*0.3).concat([0.015]),B(rx*3.05,ry*0.32).concat([0.017])]:[B(rx*0.4,0).concat([0.04]),B(rx*0.85,ry*0.15).concat([0.035]),B(rx*1.14,-ry*0.34).concat([0.033]),B(rx*1.4,-ry*0.4).concat([0.028]),B(rx*1.5,ry*0.22).concat([0.018]),B(rx*1.05+hr*2.5,ry*0.72).concat([0.0165])];   // (the egret flies with its neck drawn back on its shoulders; the crane with its neck straight out before it)
for(i=0;i<6;i++)for(j=0;j<4;j++)ctl[i][j]=lerp(ctl[i][j],cf[i][j],F);}
var cv=c3Curve(ctl,dp>260?4:dp>130?3:2);
var nvN=cv.length-1;
// the head and the long dagger of its bill, one line from crown to tip; bare yellow skin before the eye
var hdp=cv[cv.length-1],pre=cv[cv.length-3],ang=-((hd.pitch||0)*0.8+0.08+(1-e)*0.05)+cal*1.0;if(sk>0.3)ang=-0.1+(Math.atan2(hdp[1]-pre[1],hdp[0]-pre[0])+0.1)*sk;
ang=lerp(ang,pa*0.5-(CR?0.35:0.04),F);   // (the crane flies with its bill ~20 degrees below the horizontal)
var hc=Math.cos(ang),hs=Math.sin(ang);hdp=[hdp[0]+hr*(0.4*hc-0.35*hs),hdp[1]+hr*(0.4*hs+0.35*hc),hdp[2]];   // (the neck meets the skull at its base, behind and below the braincase: the condyle, not the middle of the head)
function HH(a,b,z){return[hdp[0]+a*hc-b*hs,hdp[1]+a*hs+b*hc,z||0];}
var cvT=cv.concat([HH(hr*0.3,-hr*0.32).concat([hr*0.4])]);   // (its throat: the neck runs on under the skull to the chin, so that the head sits on it, not on a stalk)
M.loft(cvT.map(function(q){return{p:[q[0],q[1],q[2]],r:[q[3]*0.94,q[3]]};}),0,function(k,sn){if(CR&&k>nvN*0.34&&sn<0.42)return BLK;return sn<-0.3?mix(WH,SH,0.16):WH;},wo({fur:M.gl?0.85:dp>150?0.3:0,fd:-1,sub:1,dense:M.gl?44:0,fk:M.gl?function(k){return 1.5-1.1*sm(k/nvN/0.6);}:null,nmin:8,z:-0.012*m0,ref0:BD(-1,0.4,0)}));
var HSh=[[-0.84,0,0.02,0.02,0.02],[-0.8,0,0.12,0.12,0.12],[-0.5,0.02,0.55,0.52,0.5],[-0.1,0.04,0.74,0.7,0.64],[0.35,0.03,0.72,0.66,0.6],[0.8,-0.02,0.54,0.46,0.46],[1.15,-0.06,0.37,0.31,0.33],[1.42,-0.08,0.3,0.25,0.28],[1.95,-0.1,0.25,0.21,0.23],[2.9,-0.13,0.18,0.15,0.165],[3.8,-0.16,0.11,0.09,0.1],[4.4,-0.18,0.05,0.04,0.045],[4.72,-0.19,0.008,0.008,0.008]];
var BK=CR?1.074:0.906,CRO=CR&&dp>160&&!M.gl;M.loft(HSh.map(function(q){return{p:HH((q[0]>1.42?1.42+(q[0]-1.42)*BK:q[0])*hr,q[1]*hr),r:[q[2]*hr,q[3]*hr,q[4]*hr],v:q[0]};}),0,function(k,sn,cs,a){
if(CR){if(a>1.42)return mix(BILL,[96,100,80],sn<-0.1?0.5:0);if(sn>(M.gl?0.6:0.8)&&a>-0.3&&!CRO)return RED;return a<-0.05&&(sn>-0.5||a<-0.4)?WH:BLK;}
if(a<1.5){var lw=sm((a-0.4)/0.2)*sm((sn+0.45)/0.3)*(a>1.2?1:1-sm((sn-0.45)/0.2));return lw>0.01?mix(WH,LORE,lw):WH;}
return sn<-0.15&&a<3?mix(BILL,[124,136,112],0.45*(1-sm((a-2)/1))):BILL;},{hi:1.04,lo:0.74,ref:[-hs,hc,0],z:-0.02*m0,nmin:10,dense:M.gl?60:0,fur:M.gl?0.34:0,fd:-1,body:M.gl?0.001:0,fk:M.gl?function(k,sn,cs,a){return a>1.15?0:1-0.6*sm((a-0.2)/0.7);}:null,mt:{gl:0.5,sp:0.4}});
if(CRO){var CA=[-0.3,-0.1,0.35,0.8,1.15,1.42],CT=[-1,-0.5,0,0.5,1],cp=function(a,t){var k=0;while(k<HSh.length-2&&HSh[k+1][0]<a)k++;var q0=HSh[k],q1=HSh[k+1],u=(a-q0[0])/(q1[0]-q0[0]),b=lerp(q0[1],q1[1],u),rw=lerp(q0[2],q1[2],u),rt=lerp(q0[3],q1[3],u),th=1.5708+t*0.6435,cs=Math.cos(th),sn=Math.sin(th);   // (the red skin: where the skin faces up more than 53 degrees, from the crown to the bill)
var nu=sn/rt,nz=cs/rw;return{p:HH(a*hr,(b+rt*sn*1.015)*hr,rw*cs*1.015*hr),n:[-nu*hs,nu*hc,nz]};};
for(i=0;i<CA.length-1;i++)for(j=0;j<CT.length-1;j++){var c0=cp(CA[i],CT[j]),c1=cp(CA[i+1],CT[j]),c2=cp(CA[i+1],CT[j+1]),c3=cp(CA[i],CT[j+1]),cn=[c0.n[0]+c1.n[0]+c2.n[0]+c3.n[0],c0.n[1]+c1.n[1]+c2.n[1]+c3.n[1],c0.n[2]+c1.n[2]+c2.n[2]+c3.n[2]];
if(M.faces(c0.p,cn)>0.02)M.poly([c0.p,c1.p,c2.p,c3.p],RED,{z:-0.026*m0,grow:0.8,lit:cn,hi:1.04,lo:0.74});}}
if(o.blink===undefined||o.blink>0.35)[1,-1].forEach(function(sd){   // (its eyes lie flat on the sides of its head: seen from in front they are slivers at its edges, never discs standing off it)
if(M.gl){var c9=HH(hr*0.5,hr*0.14,hr*0.47*sd);M.bare=(M.bare||[]).concat([{p:HH(hr*0.5,hr*0.14,hr*0.62*sd),r:hr*0.5,k:0.05}]);b4Eye(M,c9,hr*0.215,[hc*0.2,hs*0.2+0.05,sd],{eye:CR?[96,60,40]:[236,206,60],ey2:1});return;}
var fc=M.faces(HH(hr*0.5,hr*0.14,hr*0.6*sd),[0.12,0.1,sd]);if(fc<0.06)return;
var EY=function(ra,rb,da){var q=[];for(var k=0;k<10;k++){var an=k/10*6.2832,ea=ra*Math.cos(an)+(da||0),eb=rb*Math.sin(an);q.push(HH(hr*0.5+ea,hr*0.14+eb,(hr*0.62-ea*0.42-Math.abs(eb)*0.3)*sd));}return q;},zb=-0.03*m0;
M.poly(EY(hr*0.25,hr*0.21),CR?[60,56,54]:LORE,{flat:1,z:zb});M.poly(EY(hr*0.19,hr*0.16),CR?[70,46,34]:[226,196,56],{flat:1,z:zb*1.05});M.poly(EY(hr*0.09,hr*0.09,hr*0.02),[14,12,10],{flat:1,z:zb*1.1});if(dp>160)M.dot(HH(hr*0.55,hr*0.19,hr*0.58*sd),hr*0.035,[255,255,250],{z:zb*1.2,a:0.85});});
if(o.fish&&!(o.fish.slide>=1)){var fc=o.fish.cross===undefined?1:Math.max(0,Math.min(1,o.fish.cross)),fsl=Math.max(0,Math.min(1,o.fish.slide||0)),fa=hr*1.05+0.085*(0.8-0.7*(1-fc)-0.1*fsl),fl2=0.03*(1-fsl*0.6),wig=(o.fish.bend||0)*0.006;   // (its catch: held across the bill, then turned and swallowed)
M.cap(HH(fa-fl2*(1-fc),-hr*0.2-0.004+wig,-fl2*fc),HH(fa+fl2*(1-fc),-hr*0.2-0.004-wig,fl2*fc),0.0075,0.004,[176,190,204],{bare:1,hi:1.25,lo:0.7,z:-0.004*m0});}
// the wings
[1,-1].forEach(function(sd){
if(M.gl&&Wg<0.03){var TF=h3Tex('fold',CR?'c':o.grey?'g':'w',0,M.dp>330?512:256),r9=function(a){var i=1;while(i<BS.length-1&&BS[i][0]*rx<a)i++;var A=BS[i-1],C=BS[i],u=Math.max(0,Math.min(1,(a/rx-A[0])/(C[0]-A[0])));return[lerp(A[1],C[1],u)*ry,lerp(A[2],C[2],u),lerp(A[3],C[3],u)*ry/0.052,lerp(A[4],C[4],u)*ry/0.052];};
if(M.dirV(0,0.3,sd)[2]<0.3)M.sheet(function(u,v){var a=lerp(rx*0.72,-rx*(CR?1.35:1.62),u),q=r9(Math.max(a,-rx*0.95)),th=lerp(0.12+0.16*u,2.0-1.12*u,v),pf=1+0.16*Math.sin(Math.min(1,u*1.5)*1.57)*Math.sin(v*3.14),rw=Math.max(q[1],0.024)*pf,rt=Math.max(q[2],0.02)*pf,rb=Math.max(q[3],0.02)*pf,b=Math.cos(th);var kk=1-0.45*sm((u-0.6)/0.4);return B(a,q[0]+(b>0?rt:rb)*b*kk+0.006,(rw*Math.sin(th)*kk+0.0062)*sd);},18,10,TF,{solid:1,outw:sd,gl:0.3,sp:0.12});
if(CR){for(i=0;i<34;i++){var h1=c3Hash(i*7+(sd>0?1:300)),h2=c3Hash(i*11+(sd>0?5:700)),h3=c3Hash(i*17+3),u0=h1,a0=-rx*(0.15+0.8*u0),z0=(0.006+0.034*h2)*sd,ln=0.105+0.05*h3,dr=0.55+0.5*h1,ps=[],j9;for(j9=0;j9<=7;j9++){var q9=j9/7;ps.push(B(a0-ln*q9*(1-0.25*q9*dr),ry*(0.92-0.3*u0)+0.004-(ln*0.95*dr)*q9*q9-0.004*h2,z0*(1+0.35*q9)));}M.line(ps,0.0135*(0.7+0.5*h2),c3Mix([22,21,26],[60,60,72],0.5*h3),{tp:0.25,ln:BD(0.1,0.8,0.5*sd),mt:{gl:0.4,sp:0.2}});}}
return;}
if(Wg<0.03){   // folded: lying along its side, the long flight feathers crossed over the tail
var FW=[[0.66,0.34,0.034,0.005,0.01],[0.42,0.3,0.043,0.012,0.033],[0,0.2,0.048,0.0135,0.04],[-0.5,0.13,0.044,0.012,0.035],[-0.95,0.07,0.03,0.008,0.023],[-1.3,0.03,0.018,0.005,0.012],[-1.52,0.02,0.01,0.001,0.002]];
M.loft(FW.map(function(q){return{p:B(q[0]*rx,q[1]*ry,q[2]*sd),r:[q[3],q[4]]};}),0,function(k,sn){return mix(WH,SH,sn<-0.2?0.2:0.05);},wo({ref:UPB,nmin:8,z:-0.012*m0}));
if(dp>90){M.line([B(rx*0.5,-ry*0.18,0.057*sd),B(-rx*0.35,-ry*0.4,0.058*sd),B(-rx*1.0,-ry*0.26,0.036*sd),B(-rx*1.45,-ry*0.02,0.012*sd)],0.003,mix(SH,[100,116,150],0.5),{a:0.5,z:-0.003*m0});
M.line([B(-rx*0.2,ry*0.1,0.061*sd),B(-rx*1.1,ry*0.06,0.028*sd)],0.0022,SH,{a:0.55,z:-0.003*m0});M.line([B(rx*0.2,ry*0.45,0.058*sd),B(-rx*0.7,ry*0.38,0.04*sd)],0.0022,SH,{a:0.45,z:-0.003*m0});}
if(CR)M.loft([{p:B(-rx*0.35,ry*0.8,0.03*sd),r:[0.02,0.016]},{p:B(-rx*0.95,ry*0.62,0.03*sd),r:[0.028,0.026]},{p:B(-rx*1.42,ry*0.08,0.026*sd),r:[0.028,0.027]},{p:B(-rx*1.58,-ry*0.6,0.02*sd),r:[0.019,0.018]},{p:B(-rx*1.58,-ry*1.0,0.014*sd),r:[0.004,0.004]}],0,function(){return BLK;},{hi:1.5,lo:0.8,nmin:8,z:-0.014*m0});
return;
}
// spread: an arm and a hand of bone, the flight feathers fanned from them one by one, the coverts laid over their roots
var WS=CR?0.88:1,fo=sm(Wg/0.6),ch=lerp(0.5,1,fo),S0=B(rx*0.3,ry*0.5,0.03*sd),e1=wup*0.82,e2=wup2*0.98;
var d1=BD(-0.12-0.2*(1-Math.abs(wup)),Math.sin(e1),sd*Math.cos(e1)),d1l=Math.hypot(d1[0],d1[1],d1[2]);d1=[d1[0]/d1l,d1[1]/d1l,d1[2]/d1l];
var d2=BD(-(0.2+(1-wext)*1.35),Math.sin(e2),sd*Math.cos(e2)),d2l=Math.hypot(d2[0],d2[1],d2[2]);d2=[d2[0]/d2l,d2[1]/d2l,d2[2]/d2l];
var fwd=BD(1,0,0),wr=[S0[0]+d1[0]*0.21*WS+fwd[0]*0.02,S0[1]+d1[1]*0.21*WS+fwd[1]*0.02,S0[2]+d1[2]*0.21*WS],hb=0.11*WS*(0.7+0.3*wext),he=[wr[0]+d2[0]*hb,wr[1]+d2[1]*hb,wr[2]+d2[2]*hb];
if(fo<1){wr=mix(B(-rx*0.35,ry*0.8,0.045*sd),wr,fo);he=mix(B(-rx*0.9,ry*0.5,0.03*sd),he,fo);var hv=[he[0]-wr[0],he[1]-wr[1],he[2]-wr[2]],hl2=Math.hypot(hv[0],hv[1],hv[2])||1;d2=[hv[0]/hl2,hv[1]/hl2,hv[2]/hl2];}
var cd=BD(-1,-0.07,0),cdl=Math.hypot(cd[0],cd[1],cd[2]);cd=[cd[0]/cdl,cd[1]/cdl,cd[2]/cdl];
if(M.gl){var kd9=CR?'c':o.grey?'g':'w',sz9=M.dp>330?512:256,T1=h3Tex('wing',kd9,0,sz9),T2=h3Tex('wing',kd9,1,sz9),tpL=0.27*WS*(0.55+0.45*wext)*ch,cL=0.215*ch,ex9=wext;
M.sheet(function(u,v){var p,c0=cL*(1-0.12*Math.sin(u*3.1)),dd,b0;if(u<0.54){var q=u/0.54;p=ad(ad(S0,av9(S0,wr),q),cd,-0.012);}else{var q2=(u-0.54)/0.46;p=ad(ad(wr,d2,tpL*q2),cd,-0.012+(1-ex9)*0.05*q2*q2);}var cm=0.02*Math.sin(v*3.0)*(1-0.6*u);p=ad(p,cd,v*c0);return[p[0]+UPB[0]*cm,p[1]+UPB[1]*cm,p[2]];},18,8,sd>0?T1:T2,{solid:1,gl:0.3,sp:0.12},sd>0?T2:T1);
M.loft([{p:S0,r:[0.014,0.012]},{p:[(S0[0]+wr[0])/2,(S0[1]+wr[1])/2,(S0[2]+wr[2])/2],r:[0.0125,0.0105]},{p:wr,r:[0.0075,0.0065]}],0,function(){return WH;},{fur:0.35,fd:1});return;}
var dR=(M.depth(S0)+M.depth(wr)*2+M.depth(he))/4,ix=0,ED=[mix(SH,[120,134,160],0.4),0.36,0.0014];
function av9(a,b){return[b[0]-a[0],b[1]-a[1],b[2]-a[2]];}
function add(P3,col){ix++;var q=wo({d:dR-ix*2e-4});if(dp>170)q.edge=ED;M.poly(P3,col,q);}
function ad(a,v,k){return[a[0]+v[0]*k,a[1]+v[1]*k,a[2]+v[2]*k];}
function feather(base,dir,len,wv,w,col){var tipc=ad(base,dir,len),sh=ad(base,dir,len*0.84);add([ad(base,wv,-w*0.5),ad(base,wv,w*0.5),ad(sh,wv,w*0.4),tipc,ad(sh,wv,-w*0.4)],col||WH);}
var av=[wr[0]-S0[0],wr[1]-S0[1],wr[2]-S0[2]],avl=Math.hypot(av[0],av[1],av[2])||1,au=[av[0]/avl,av[1]/avl,av[2]/avl],NS2=dp>170?9:6,NP=dp>170?9:6,k2;
for(k2=0;k2<2;k2++)feather(ad(ad(S0,au,avl*(0.02+k2*0.06)),cd,0.02),(function(){var q=[cd[0]*1+0,cd[1],cd[2]-sd*0.3*(1-k2*0.5)],l=Math.hypot(q[0],q[1],q[2]);return[q[0]/l,q[1]/l,q[2]/l];})(),0.13*ch,au,0.04,CR?BLK:null);   // (the innermost, against its back)
for(k2=0;k2<NS2;k2++){var r2=(k2+0.5)/NS2;feather(ad(ad(S0,au,avl*r2),cd,0.03),cd,0.162*ch*(0.94+0.06*Math.cos(k2*1.7)),au,avl/NS2*1.3,CR?BLK:null);}
var pn=[d2[1]*cd[2]-d2[2]*cd[1],d2[2]*cd[0]-d2[0]*cd[2],d2[0]*cd[1]-d2[1]*cd[0]];
for(k2=0;k2<NP;k2++){var r3=k2/(NP-1),w3=Math.pow(r3,1.1)*0.95,dr=[cd[0]*(1-w3)+d2[0]*w3,cd[1]*(1-w3)+d2[1]*w3,cd[2]*(1-w3)+d2[2]*w3],drl=Math.hypot(dr[0],dr[1],dr[2])||1;dr=[dr[0]/drl,dr[1]/drl,dr[2]/drl];
var wp=[pn[1]*dr[2]-pn[2]*dr[1],pn[2]*dr[0]-pn[0]*dr[2],pn[0]*dr[1]-pn[1]*dr[0]],wpl=Math.hypot(wp[0],wp[1],wp[2])||1;wp=[wp[0]/wpl,wp[1]/wpl,wp[2]/wpl];
feather(ad(ad(wr,d2,hb*r3*0.95),dr,0.018),dr,0.152*WS*ch*(1+0.14*Math.sin(r3*Math.PI))*(0.82+0.18*wext),wp,0.032-0.008*r3);}
add([S0,wr,he,ad(ad(he,d2,0.012),cd,0.04*ch),ad(wr,cd,0.078*ch),ad(S0,cd,0.088*ch)],WH);
add([S0,wr,he,ad(he,cd,0.016*ch),ad(wr,cd,0.04*ch),ad(S0,cd,0.045*ch)],mix(WH,[255,255,252],0.5));
M.cap(S0,wr,0.013,0.0095,WH,{tube:0.013,hi:1.04,lo:0.78,z:-0.004*m0});M.cap(wr,he,0.0095,0.004,WH,{tube:0.0095,hi:1.04,lo:0.78});
});
if(o.plumes&&!CR){
var pw=Math.sin(t*1.3)*0.08,sway=Math.sin(t*1.2)*0.04;
[[0.4,0.3,1.1],[0.25,-0.1,1.5]].forEach(function(q){M.line([HH(-hr*0.7,hr*q[0]),HH(-hr*2.4,hr*(q[0]+q[1])*0.5-pw*hr*0.5),HH(-hr*4.1,hr*q[1]-hr*0.9-pw*hr),HH(-hr*5.6,-hr*q[2]*2.2)],0.0022,WH,{k:1.02,a:0.85});});
for(i=0;i<7;i+=(dp>130?1:2)){var u0=i/6,h1=Math.sin(i*127.1+29)*43758.5453,h2=Math.sin(i*311.7+29)*43758.5453;h1-=Math.floor(h1);h2-=Math.floor(h2);
var Lp=rx*(1.3+h1*0.3-u0*0.2),drp=0.35+u0*0.25+h2*0.12,zz=(u0-0.5)*0.05,r0=B(-rx*(0.05+u0*0.45),ry*(0.78-u0*0.18),zz*0.5),c1=B(-rx*(0.6+u0*0.4),ry*(0.95-u0*0.2),zz*0.8),c2=B(-rx*0.1-Lp*0.85,ry*(0.35-drp*0.5)*(1-F*0.6),zz),e0=B(-rx*0.4-Lp,(-ry*drp*1.1-sway*rx)*(1-F*0.8),zz*1.2),pl=[];
for(j=0;j<=8;j++){var v=j/8,w=1-v;pl.push([w*w*w*r0[0]+3*w*w*v*c1[0]+3*w*v*v*c2[0]+v*v*v*e0[0],w*w*w*r0[1]+3*w*w*v*c1[1]+3*w*v*v*c2[1]+v*v*v*e0[1],w*w*w*r0[2]+3*w*w*v*c1[2]+3*w*v*v*c2[2]+v*v*v*e0[2]]);}
if(dp>130)M.line(pl,rx*0.1,WH,{a:0.22,min:1.2,z:-0.006*m0});M.line(pl,0.0016,WH,{a:0.95,z:-0.007*m0});}
}
c3Paint(ctx,M,{ls:L.ls,tint:L.tint,night:L.night,fur:1,furA:0.4,zc:L.zc});   // (feathers, not fur: only the faintest grain)
}
// A four-legged creature, built from a table of its kind (S): trunk, legs, neck and head in one skin, ears, tail.
// o: {t, ph, amp, gait, stride, crouch, sit (0..1), loaf (0..1: legs folded under it), bow (0..1: forequarters down, rump up), lift, arch, tuck,
//     head:{pitch (0.12 level .. 0.9 nose to the ground; less than 0.12: raised), yaw (0..1: it looks round at us)}, ears (0 pricked .. 1 laid back), tailA, wag, swish, blink, shine, mouth}
function quad3(ctx,proj,O,o,L,S){
var m0=O.m||1,t=o.t||0,amp=o.amp||0,ph=o.ph||0,hd=o.head||{},i,mix=c3Mix,sm=c3Sm,C=S.C(o,L);
var M=c3Make(proj,{x:O.x,y:O.y,z:O.z,hx:O.hx,hz:O.hz,m:m0,pitch:-(o.arch||0)*0.7+(o.bodyPitch||0),pv:[0,S.hip[1]]},ctx),dp=(M.dp*=L.lod?((M.gl=0),0.45):1),FUR=(M.gl||dp>S.furMin)&&!L.lod?1:0,ZL=S.zl*m0;
var G=S.G[o.gait]||S.G.walk,stride=Math.min(S.strideMax,(o.stride||S.stride*m0)/m0),sit=sm(o.sit||0),loaf=sm(o.loaf||0),bow=sm(o.bow||0),cr=o.crouch||0,lie=S.lie?loaf:0,tk=Math.max(o.tuck||0,S.lie?0:loaf);   // (lie: a kind that lies down as a dog does, forelegs out before it and hind legs folded at its side, where a cat tucks all four under)
var c0=M.W(0,S.hip[1],0),cF=M.W(0.1,S.hip[1],0),cS=M.W(0,S.hip[1],0.1),cs0=cS.d<c0.d?1:-1;   // (cs0: the side of it we see)
// the trunk's carriage: it bobs as it goes, sinks when it crouches or lies, and when it sits it drops its hips and turns up about them (when it bows, about its hips the other way)
var bob=Math.sin(ph*12.566)*S.bob*amp,belly=S.belly,drop=cr*S.crouchK+loaf*(belly-S.loafY)+sit*S.sitDrop,th=sit*S.sitPitch-bow*S.bowPitch+(o.rear||0),ct=Math.cos(th),st=Math.sin(th),pvx=S.hip[0],pvy=S.hip[1],bend=sit*(S.sitBend||0);
function THA(f){var a=f-pvx;return th+(a>0?bend*a:0);}
function TR(f,u,s){var a=f-pvx,b=u-pvy,x0,y0;if(bend&&a>0){var ta=th+bend*a,sa=Math.sin(ta),ca=Math.cos(ta);x0=(sa-st)/bend-b*sa;y0=(ct-ca)/bend+b*ca;}else{x0=a*ct-b*st;y0=a*st+b*ct;}
return[pvx+x0,pvy+bob-drop+y0-bow*S.bowDrop*Math.max(0,(f-pvx))/(S.sho[0]-pvx),s||0];}
var T=S.T;if(sit>0&&S.Tsit)T=T.map(function(q,k){return q.map(function(v,c){return v+(S.Tsit[k][c]-v)*sit;});});
if(M.gl&&S.neck2){var hq0=sm(((hd.pitch===undefined?0.12:hd.pitch)-0.12)/0.78);if(hq0>0)T=T.map(function(q){return q[0]>0.2?[q[0],q[1]-hq0*Math.min(0.055,(q[0]-0.2)*1.4),q[2]+hq0*Math.min(0.055,(q[0]-0.2)*1.4)*(q[0]>0.28?0.3:0.8),q[3]]:q;});}
if(M.gl&&S.hoof&&o.gait==='bound'&&amp){var pf9=(ph%1+1)%1,in9=c3Sm((pf9-0.42)/0.25)*(1-c3Sm((pf9-0.92)/0.16));if(pf9<0.1)in9=1-c3Sm((pf9+0.08)/0.16);in9*=amp;T=T.map(function(q){var e=c3Sm((-0.24-q[0])/0.14)*in9;return[q[0]+0.03*e,q[1]-0.012*e,q[2]+0.045*e*(q[0]<-0.42?0.5:1),q[3]];});}
var Tw=T.map(function(q){var c=TR(q[0],(q[1]+q[2])/2);return{p:c,r:[q[3]*C.fat,(q[1]-q[2])/2*C.fat],v:q[0]};});
// Every part is first made ready as a shape, and only then painted: where two parts run into each other, each drops the skin that lies inside the other, so that what is left is one clean surface with a crease at the join
var HT=M.shape(Tw,{fur:FUR*S.fur.body,fd:-1,nmin:S.tn||12,nmax:S.tnmax||16,fine:S.tfine||6.5,submin:S.tsub||1}),LIMB=[],LATER=[];
var J=c3Join(M,HT,ZL,S.inL||0.75),LIMB=J.LIMB,TRK=J.trunk(S.seamZ),inLimb=TRK.hide;   // (the joins: each skin cut off where it runs into another, the light shared across, the trunk's skin laid before the limb's)
if(C.soft!==undefined)C.soft=!M.gl&&dp<(S.softDp||330);
// the legs
var showLegs=loaf<0.85||!!S.lie;var LEGS=[];C.gl9=M.gl;
for(i=0;i<4&&showLegs;i++){
var fore=i<2,sd=i%2?-1:1,Lg=fore?S.sho:S.hip,K=fore?S.fore:S.hind,u=((ph+G.off[i])%1+1)%1,sw=stride*G.b*amp,ff,fu=0,flex=0,far=sd*cs0<0?S.farK:1;
if(u<G.b)ff=sw*(0.5-u/G.b);else{var sq=(u-G.b)/(1-G.b);ff=sw*(-0.5+sq*sq*(3-2*sq));fu=G.lift*amp*Math.sin(Math.PI*sq);flex=Math.sin(Math.PI*sq)*amp;}
if(S.hoof&&!fore&&o.gait==='bound')fu*=0.32;
var hipS=TR(Lg[0]+ff*(fore?0.3:0.2),Lg[1]-Math.abs(ff)*0.06-(fore?0:lie*0.012),Lg[2]*sd*(fore?1:1+0.3*lie)),hip=hipS,foot=[Lg[0]+K.f0+ff,fu+K.pw*0.9,Lg[2]*sd*1.1];
if(sit>0&&!fore)foot=mix(foot,[hip[0]+K.sitF,K.pw*0.9,Lg[2]*sd*1.5],sit);   // (sitting: the hind foot flat on the ground ahead of the hip)
if(sit>0&&fore)foot=mix(foot,[hip[0]+K.sitF,K.pw*0.9,Lg[2]*sd*0.9],sit);
if(bow>0&&fore)foot=mix(foot,[hip[0]+K.bowF,K.pw*0.9,Lg[2]*sd*1.2],bow);   // (bowing: the forelegs laid out along the ground)
if(lie>0)foot=mix(foot,fore?[hip[0]+K.lieF,K.pw*0.9,Lg[2]*sd*1.1]:[hip[0]+K.lieF,K.pw*0.9,Lg[2]*sd*1.75],lie);   // (lying: the forelegs laid out along the ground before it, the hind feet flat on the ground beside its belly)
if(tk>0){foot=mix(foot,fore?[hip[0]+K.tk[0],hip[1]-K.tk[1],foot[2]]:[hip[0]+K.tk[0],hip[1]-K.tk[1],foot[2]],tk);flex=Math.max(flex,tk);}
var dxh=hip[0]-foot[0],sl=Math.max(sit,lie),pd=fore?[dxh*2.2-0.5*flex-Math.max(bow,lie)*3,1]:[K.pdx+dxh*1.2-0.3*flex-sl*2.4,1-sl*0.8],sw9=S.hoof&&u>=G.b?(u-G.b)/(1-G.b):0,p99=sw9?(fore?(pd[0]+=0.5*flex+amp*K.fold*Math.pow(Math.sin(Math.PI*Math.min(1,sw9/0.84)),0.8)):o.gait==='bound'?(pd[0]+=amp*1.7*c3Sm(sw9/0.12)*(1-c3Sm((sw9-0.3)/0.4))):0):0,pl=Math.hypot(pd[0],pd[1]),pn=K.pn,jt=[foot[0]+pd[0]/pl*pn,foot[1]+pd[1]/pl*pn,foot[2]];   // (the wrist, or the hock, above the foot)
var mid=fore?c3Knee(hip,jt,K.l1,K.l2,-1):c3Knee(hip,jt,K.l1,K.l2,1);mid[2]=Lg[2]*sd*(1.04+(fore?0:sl*0.5));
foot=[jt[0]-pd[0]/pl*pn,jt[1]-pd[1]/pl*pn,foot[2]];
var tdn=Math.max(0,Math.min(1,(fu-0.004)/(G.lift*0.5+0.001))),toe=[foot[0]+K.toe*(1-0.25*tdn),foot[1]-K.pw*(0.5+1.3*tdn),foot[2]],R=K.R;if(sit>0&&!fore&&K.sitFat){var sf2=1+K.sitFat*sit;R={root:R.root,top:[R.top[0],R.top[1]*sf2],mid:[R.mid[0]*(1+0.3*K.sitFat*sit),R.mid[1]*sf2],kn:[R.kn[0],R.kn[1]*(1+0.5*K.sitFat*sit)],sh:R.sh,ho:R.ho,ca:R.ca};}
if(lie>0&&!fore)R={root:[R.root[0],R.root[1]*(1-0.4*lie)],top:[R.top[0],R.top[1]*(1-0.3*lie)],mid:R.mid,kn:R.kn,sh:R.sh,ho:R.ho,ca:R.ca};   // (lying, the haunch is kept under the line of its back)
// a deer's foot: the joint above the hoof (the fetlock), then the short pastern that slopes forward from it, then the hoof: two pointed halves with a cleft between them, flat beneath, each a little wall that leans as the pastern leans; behind the joint the two small dew claws.
// On the ground the hoof stands flat; lifted, the whole foot hangs back in line with the leg.
var HF=null;if(S.hoof&&(M.gl||dp>150)){var td9=Math.max(tdn,tk),hc=0.031,cx9=(foot[0]-jt[0])/pn,cy9=(foot[1]-jt[1])/pn,so9=foot[1]-0.0162,ff9=[foot[0]-cx9*0.069-0.014,foot[1]-cy9*0.069,foot[2]],rn9=(ff9[1]-so9-hc)*0.66,Lp=Math.hypot(rn9,ff9[1]-so9-hc),t0=Math.atan2(-(ff9[1]-so9-hc),rn9),t1=Math.atan2(cy9,cx9);if(t1>0.6)t1-=6.2832;t1-=0.12;var t9=t0+(t1-t0)*td9,fa=(t1+0.98)*td9,hf=[Math.cos(fa),Math.sin(fa)],hg=[-hf[1],hf[0]],pq=[Math.cos(t9),Math.sin(t9)],co=[ff9[0]+pq[0]*Lp,ff9[1]+pq[1]*Lp,foot[2]];
HF={f:ff9,d:pq,L:Lp,c:co,g:hg,a:t9};
[-1,1].forEach(function(j){var q=function(h,w,tl){var x1=0.0175+h*0.74,x0=-0.0165+h*0.06,cc=(x1+x0)/2+(x1-x0)*0.06,rr=Math.cos(tl),ss=Math.sin(tl);return{p:[co[0]+hf[0]*cc-hg[0]*h,co[1]+hf[1]*cc-hg[1]*h,foot[2]+j*(0.0102+h*0.03)],r:[w,x1-cc,cc-x0],ref:[hf[0]*rr+hg[0]*ss,hf[1]*rr+hg[1]*ss,0]};};
M.loft([q(-0.002,0.0084,0.42),q(0.0035,0.0097,0.38),q(0.012,0.0104,0.26),q(0.022,0.0113,0.10),q(0.0292,0.0116,0),q(0.0309,0.0106,0),q(0.031,0.0008,0)],0,function(k,sn){return c3Mix(c3Mix([92,74,60],[44,36,32],c3Sm(k/2.2)),[24,20,19],c3Sm((k-2)/2.2));},{skew:1,egg:0.54,open:1,nmin:12,mt:{gl:0.42,sp:0.25}});
var bk=[-Math.cos(t9+1.5708),-Math.sin(t9+1.5708)],dn=[pq[0]*0.5-bk[0]*-0.1,pq[1]*0.7],dq=function(a,b,r){return{p:[ff9[0]+bk[0]*a+dn[0]*b,ff9[1]+bk[1]*a+dn[1]*b,foot[2]+0.0088*j],r:[r,r*0.9]};};M.loft([dq(0.0125,-0.004,0.0036),dq(0.0165,0.004,0.0048),dq(0.0195,0.012,0.0042),dq(0.0205,0.0185,0.0012)],0,function(){return[40,32,29];},{mt:{gl:0.4,sp:0.2}});});}
LEGS.push({fore:fore,sd:sd,hip:hip,mid:mid,jt:jt,foot:foot,R:R});   // (its legs as they stand, for marks laid on them)
var SC=[{p:TR(Lg[0]+(K.rootF!==undefined?K.rootF:(fore?-0.02:0.3)*K.l1),Lg[1]+K.rootUp,Lg[2]*sd*(K.rootZ||0.6)),r:[Math.min(R.root[0],R.top[0]*0.6),Math.min(R.root[1],R.top[1]*0.42)]},{p:hip,r:R.top},{p:mix(hip,mid,0.52),r:R.mid},{p:mid,r:R.kn},{p:mix(mid,jt,0.38),r:[R.sh*1.15,R.sh*1.5]},{p:mix(mid,jt,0.82),r:[R.sh,R.sh*1.18]},{p:jt,r:[R.ho,R.ho*1.14]},
{p:mix(jt,foot,0.5),r:[R.ca,R.ca*1.1]},{p:mix(jt,foot,0.93),r:[R.ca*1.02,R.ca*1.1]},{p:mix(foot,toe,0.4),r:[K.pw,K.pw*0.9]},{p:mix(foot,toe,0.9),r:[K.pw*0.88,K.pw*0.62]},{p:mix(foot,toe,1.12),r:[0.002,0.002]}];
if(M.gl&&S.hoof&&fore)SC[1]={p:[SC[1].p[0]-ff*0.22,SC[1].p[1]+Math.abs(ff)*0.05,SC[1].p[2]],r:SC[1].r};
if(M.gl&&K.fill){var fdx=jt[0]-hip[0],fdy=jt[1]-hip[1],fdl=Math.hypot(fdx,fdy)||1,fbn=Math.max(0,Math.min(1.15,((mid[0]-hip[0])*-fdy+(mid[1]-hip[1])*fdx)/fdl/0.123)),pf9=function(a,b){return Math.atan2(b[0]-a[0],a[1]-b[1]);},f1=pf9(hip,mid),f2=pf9(mid,jt),f3=pf9(jt,foot);SC[1]={p:[SC[1].p[0]-ff*0.15,SC[1].p[1]+Math.abs(ff)*0.05,SC[1].p[2]],r:SC[1].r};SC[2]={p:[SC[2].p[0]-ff*0.07,SC[2].p[1],SC[2].p[2]],r:SC[2].r};var gx=ff>0?flex:0;SC[1].p[1]-=0.016*gx;SC[2].p[1]-=0.012*gx;SC[2].r=[SC[2].r[0]*(1+0.12*gx),SC[2].r[1]];K.fill.forEach(function(q,k){var s8=SC[k+2],a8=q[0]*fbn;SC[k+2]={p:[s8.p[0]+fdy/fdl*a8,s8.p[1]-fdx/fdl*a8,s8.p[2]],r:[s8.r[0]*(1+q[2]*fbn),s8.r[1]+q[1]*fbn]};});}
if(HF){var pr=function(u,h){return[HF.f[0]+HF.d[0]*HF.L*u-HF.g[0]*h,HF.f[1]+HF.d[1]*HF.L*u-HF.g[1]*h,foot[2]];};SC=SC.slice(0,7).concat([{p:mix(jt,HF.f,0.5),r:[R.ca,R.ca*1.1]},{p:mix(jt,HF.f,0.8),r:[R.ca*1.02,R.ca*1.12]},{p:HF.f,r:[R.ca*1.2,R.ca*1.36]},{p:pr(0.42,0),r:[R.ca*1.02,R.ca*1.04]},{p:pr(0.8,0),r:[R.ca*1.2,R.ca*1.08]},{p:pr(1,0.004),r:[0.0178,0.0158]},{p:pr(1,0.012),r:[0.0105,0.011]}]);}   // (the fetlock a knob, the pastern narrower, spreading again over the top of the hoof)
if(S.toes&&dp>170&&showLegs){   // its toes: the dark clefts between them, down over the front of the paw
var tdx=toe[0]-foot[0],tdy=toe[1]-foot[1],pwt=K.pw;[-0.45,0,0.45].forEach(function(j){var q3=[[0.5,0.97,0.86],[0.78,0.9,0.7],[1.0,0.62,0.42]].map(function(w){var zz=j*pwt*0.78;return[foot[0]+tdx*w[0],foot[1]+tdy*w[0]+pwt*w[2]*Math.sqrt(Math.max(0.05,1-zz*zz/(pwt*pwt*w[1]*w[1])))*1.04,foot[2]+zz];});
M.line(q3,pwt*0.085,S.toeCol||[40,30,26],{a:S.toeA||0.34,z:-ZL*1.6,min:0.4});});}
if(M.gl&&S.mapl)SC.forEach(function(q,k){q.v=k;});
if(M.gl&&K.fill){var mA=[0.45+th,(0.45+th)*0.6+f1*0.4,f1+(f2-f1)*K.fan[0],f1+(f2-f1)*K.fan[1],f1+(f2-f1)*K.fan[2],f2,(f2+f3)/2];SC.forEach(function(q,k){var a=k<7?mA[k]:HF&&k>9?HF.a+1.5708:HF&&k===9?(f3+HF.a+1.5708)/2:f3;q.ref=[Math.cos(a),Math.sin(a),0];});}
(function(fore,NS,far,sd){var Hl=M.root(M.shape(SC,{fur:FUR*S.fur.legs,fd:1,k:far,z:-ZL,nmin:8,nmax:14,fine:5,submin:2,nocap0:1,ref0:[1,0.9,0],sub:HF&&!M.gl?3:0,skew:M.gl&&K.fill?2:0}),5);Hl.pri=2;Hl.jk=S.jl||0.5;LIMB.push(Hl);LATER.push(function(){M.loft(Hl,0,function(k,sn,cs){return S.lcol(fore,k/(NS-1),sn,o,C,cs*sd);},(function(q){if(M.gl&&S.hoof){q.fk=function(k){return k<4?1:0.62-0.4*c3Sm((k-5)/5);};if(S.mapl)q.map=S.mapl(o,C,fore,sd);}else if(M.gl&&sit>0&&!fore)q.fk=function(k){return 1-0.62*sit*(1-c3Sm((k-4)/2));};return q;})(J.limb(Hl)));});})(fore,SC.length,far,sd);
}
if(!showLegs&&S.loafPaws)[1,-1].forEach(function(sd){var a=TR(S.sho[0]+S.loafPaws[0],S.loafY+S.fore.pw+drop-bob+0.002,S.sho[2]*sd*0.9),pw=S.fore.pw;a[1]=pw*1.05;
M.loft([{p:[a[0]-pw*3,a[1],a[2]],r:[pw*1.2,pw]},{p:a,r:[pw*1.15,pw*0.95]},{p:[a[0]+pw*1.6,a[1]-pw*0.15,a[2]],r:[pw,pw*0.75]},{p:[a[0]+pw*2.3,a[1]-pw*0.3,a[2]],r:[0.002,0.002]}],0,function(k,sn){return S.lcol(true,1,sn,o,C);},{fur:FUR*S.fur.legs,fd:1,z:-ZL,nmin:8});});
// the neck and the head: it looks where it is going, or round at us (yaw)
var pit=hd.pitch===undefined?0.12:hd.pitch,hu=Math.max(0,Math.min(1,(pit-0.12)/0.78)),hup=Math.max(0,0.12-pit),yw=Math.max(0,Math.min(1,hd.yaw||0)),psi=Math.max(-1.45,Math.min(1.45,Math.atan2(-(cS.d-c0.d),-(cF.d-c0.d))))*yw*yw*(3-2*yw);
var nb=TR(S.nb[0],S.nb[1]),nlo=TR(S.nb[0]-S.nk.back,S.nb[1]-S.nk.down),h0=S.hd0,h1=S.hd1,hxo=h0[0]+(h1[0]-h0[0])*hu,hyo=h0[1]+(h1[1]-h0[1])*hu+hup*S.hdUp+sit*S.sitHead+loaf*S.loafHead,cf=Math.cos(psi),sf=Math.sin(psi);
var HK=S.hk||1,H=[nb[0]+hxo*cf,nb[1]+hyo,hxo*sf],mt=-(S.tilt0+pit*S.tiltK),cm=Math.cos(mt),sm2=Math.sin(mt);
var N2=S.neck2,n2c,n2d,n2e;if(N2){var hq=sm(hu),nA=N2.up+(N2.dn-N2.up)*Math.pow(hq,1.35)+hup*N2.hup,nR=N2.r0+(N2.r1-N2.r0)*hq-0.045*Math.sin(Math.PI*hq),psn=psi*N2.yaw;n2c=TR(N2.c[0]+N2.cf*hq,N2.c[1]+N2.cu*hq);n2d=[Math.cos(nA)*Math.cos(psn),Math.sin(nA),Math.cos(nA)*Math.sin(psn)];n2e=[n2c[0]+n2d[0]*nR,n2c[1]+n2d[1]*nR,n2c[2]+n2d[2]*nR];
var o0=N2.occ,of9=(o0[0]*cm-o0[1]*sm2)*HK,ou9=(o0[0]*sm2+o0[1]*cm)*HK;H=[n2e[0]-of9*cf,n2e[1]-ou9,n2e[2]-of9*sf];}
function HP(a,b,c){a*=HK;b*=HK;c*=HK;var f2=a*cm-b*sm2,u2=a*sm2+b*cm;return[H[0]+f2*cf-c*sf,H[1]+u2,H[2]+f2*sf+c*cf];}
function HD(a,b,c){var q=HP(a,b,c),z=HP(0,0,0);return[(q[0]-z[0])/HK,(q[1]-z[1])/HK,(q[2]-z[2])/HK];}
var HS=S.HS,NKR=S.nk.R,HB;
// where the neck meets the skull: from behind it when head and neck lie in one line (grazing), from beneath its back when the head is carried across the top of an upright neck (S.nk.top: the turn of the throat under the jaw, about which the neck's end swings)
if(S.nk.top){var thN=Math.max(0,Math.min(1.7,Math.atan2(hyo,hxo)-mt)),rbN=NKR[3][2]/HK,dN=S.nk.set||0.03;HB=HP(S.nk.top[0]-Math.sin(thN)*rbN-Math.cos(thN)*dN,S.nk.top[1]+Math.cos(thN)*rbN-Math.sin(thN)*dN,0);}
else HB=HP(HS[0][0]-S.nk.hb,-0.004,0);
var GR=S.nk.gr,nbN=nb,mdN=mix(nb,HB,0.52);   // (S.nk.gr [forward, up, bow, the bow's shift toward the root], at the head fully down: as it lowers its head to graze, the root of its neck comes forward and down off its withers, and its neck bows upward, most toward its root, instead of running down straight)
if(GR&&hu>0){nbN=[nb[0]+GR[0]*hu,nb[1]+GR[1]*hu,nb[2]];var ux=HB[0]-nbN[0],uy=HB[1]-nbN[1],uz=HB[2]-nbN[2],ul=Math.hypot(ux,uy,uz)||1,dyv=uy/ul,bx=-ux/ul*dyv,by=1-dyv*dyv,bz=-uz/ul*dyv,bl=Math.hypot(bx,by,bz)||1,bw=GR[2]*hu*ul/bl,fr=0.52-(GR[3]||0)*hu;mdN=mix(nbN,HB,fr);mdN=[mdN[0]+bx*bw,mdN[1]+by*bw,mdN[2]+bz*bw];}
var NH=[{p:nlo,r:NKR[0],v:-1},{p:nbN,r:[NKR[1][0]*C.neck,NKR[1][1],NKR[1][2]],v:-0.75},{p:mdN,r:[NKR[2][0]*C.neck,NKR[2][1],NKR[2][2]*C.neck],v:-0.5},{p:HB,r:NKR[3],v:-0.25,ref:HD(0,1,0)}].concat(HS.map(function(q,k){return{p:HP(q[0],q[1],0),r:[q[2]*HK,q[3]*HK,q[4]*HK],v:k/(HS.length-1),ref:HD(0,1,0)};}));
var HNk=null;if(N2){
var her=function(a,ma,b,mb,u){var u2=u*u,u3=u2*u,q=[0,0,0];for(var c=0;c<3;c++)q[c]=(2*u3-3*u2+1)*a[c]+(u3-2*u2+u)*ma[c]+(3*u2-2*u3)*b[c]+(u3-u2)*mb[c];return q;},dirA=function(a,l){return[Math.cos(a)*l,Math.sin(a)*l,0];},hq2=sm(hu);
var tA=TR(N2.T0[0]+(N2.T0g[0])*hq2,N2.T0[1]+N2.T0g[1]*hq2),bA=TR(N2.B0[0]+N2.B0g[0]*hq2,N2.B0[1]+N2.B0g[1]*hq2),psm=psn+(psi-psn)*0.4,yk9=Math.min(1,Math.abs(psi)/1.2),HN9=function(a,b){a*=HK;b*=HK;var o9=(o0[0]*cm-o0[1]*sm2)*HK,f2=a*cm-b*sm2-o9;return[n2e[0]+f2*Math.cos(psm),H[1]+a*sm2+b*cm,n2e[2]+f2*Math.sin(psm)];},fi9=nA-mt,sf9=Math.max(0.12,Math.sin(Math.max(0,Math.min(1.57,fi9)))),ax9=[Math.cos(fi9),Math.sin(fi9)],pr9=[-ax9[1],ax9[0]],E9=N2.end,sh9=1-0.22*yk9,tB=HN9(E9[0]+pr9[0]*E9[2]*sh9+ax9[0]*E9[4]*sf9,E9[1]+pr9[1]*E9[2]*sh9+ax9[1]*E9[4]*sf9),dn9=1-0.14*hq2,bB=HN9(E9[0]-pr9[0]*E9[3]*sh9*dn9+ax9[0]*E9[5]*sf9,E9[1]-pr9[1]*E9[3]*sh9*dn9+ax9[1]*E9[5]*sf9),Lt=Math.hypot(tB[0]-tA[0],tB[1]-tA[1],tB[2]-tA[2]),Lb=Math.hypot(bB[0]-bA[0],bB[1]-bA[1],bB[2]-bA[2]);
var a0=N2.ta[0]+(N2.ta[1]-N2.ta[0])*hq2+th,b0=N2.ba[0]+(N2.ba[1]-N2.ba[0])*hq2+th,e9=function(k,L9,dq){var a=nA+(dq[0]+(dq[1]-dq[0])*hq2);return[Math.cos(a)*L9*k*Math.cos(psn),Math.sin(a)*L9*k,Math.cos(a)*L9*k*Math.sin(psn)];},rt=o.rut||0;
var mta=dirA(a0,Lt*(N2.tk[0]-0.12*hq2)),mtb=e9(N2.tk[1]+0.15*hq2,Lt,N2.te),mba=dirA(b0,Lb*N2.bk[0]),mbb=e9(N2.bk[1],Lb,N2.be),SN=[],nS=M.gl?14:6,s9;if(N2.Bp){var bP=TR(N2.Bp[0]+N2.Bp[4]*hq2,N2.Bp[1]+N2.Bp[5]*hq2),pa9=N2.pa[0]+(N2.pa[1]-N2.pa[0])*hq2+th,l1=Math.hypot(bP[0]-bA[0],bP[1]-bA[1]),l2=Math.hypot(bB[0]-bP[0],bB[1]-bP[1],bB[2]-bP[2]),mP1=dirA(pa9,l1*(0.8-0.35*hq2)),mP2=dirA(pa9,l2*N2.bk[0]);mba=dirA(b0,l1*(1.0-0.2*hq2));mbb=e9(N2.bk[1],l2,N2.be);}
for(s9=0;s9<=nS;s9++){var u=s9/nS,Tq=her(tA,mta,tB,mtb,u),Bq=N2.Bp?(u<N2.Bp[2]?her(bA,mba,bP,mP1,u/N2.Bp[2]):her(bP,mP2,bB,mbb,(u-N2.Bp[2])/(1-N2.Bp[2]))):her(bA,mba,bB,mbb,u),d9=[Tq[0]-Bq[0],Tq[1]-Bq[1],Tq[2]-Bq[2]],W9=N2.w,wq=u*(W9.length-1),wi=Math.min(W9.length-2,wq|0),wd=(W9[wi]+(W9[wi+1]-W9[wi])*(wq-wi))*(1+rt*N2.rut[0]*(u<0.35?0.25+u/0.35*0.75:1-0.3*(u-0.35)/0.65)*(1-0.72*c3Sm((u-0.78)/0.2))),ex=rt*N2.rut[1]*(u<0.62?c3Sm((u-0.2)/0.42):1-0.42*c3Sm((u-0.62)/0.3))*(1-0.72*c3Sm((u-0.8)/0.2)),hd9=Math.hypot(d9[0],d9[1],d9[2]);
if(ex){Bq=[Bq[0]-d9[0]/hd9*ex,Bq[1]-d9[1]/hd9*ex,Bq[2]-d9[2]/hd9*ex];d9=[Tq[0]-Bq[0],Tq[1]-Bq[1],Tq[2]-Bq[2]];var tx9=ex*N2.rut[2]*(1-c3Sm((u-0.6)/0.3));Tq=[Tq[0]+d9[0]/hd9*tx9,Tq[1]+d9[1]/hd9*tx9,Tq[2]+d9[2]/hd9*tx9];d9=[Tq[0]-Bq[0],Tq[1]-Bq[1],Tq[2]-Bq[2]];hd9=Math.hypot(d9[0],d9[1],d9[2]);}
SN.push({p:[(Tq[0]+Bq[0])/2,(Tq[1]+Bq[1])/2,(Tq[2]+Bq[2])/2],r:[wd,hd9/2,hd9/2],v:-1+0.75*u,ref:d9});}
if(M.gl){M.par=1;HNk=M.shape(SN,{fur:FUR*S.fur.neck,fd:-1,skew:1,open:1,egg:N2.egg,ref0:[-0.6,0.8,0]});HNk.jk=N2.jk||0.7;LIMB.push(HNk);LATER.push(function(){M.loft(HNk,0,function(k,sn,cs,v){return S.ncol(-v,sn,cs,o,C);},{body:N2.lie,fk:function(k,sn,cs,v){return(1+N2.thr*c3Sm((-sn-0.1)/0.6)+rt*(0.4+1.8*c3Sm((0.35-sn)/0.9))*(0.15+0.85*c3Sm((v+0.74)/0.26)))*(1-0.35*c3Sm((v+0.5)/0.25)*(1-rt*0.8))*(0.72+0.28*c3Sm((v+1)/0.3));}});});NH=NH.slice(4);}
else NH=SN.concat(NH.slice(4));}
var HN=M.root(M.shape(NH,{fur:FUR*S.fur.head,fd:-1,z:-ZL*1.1,nmin:S.hn||14,nmax:(dp>340&&S.hnmaxB)||S.hnmax||16,fine:(dp>340&&S.hfineB)||S.hfine||6.5,submin:S.hsub||1,nocap0:1,ref0:[-0.6,0.8,0]}),5);HN.pri=3;if(HNk)HNk.JL=[HN];else LIMB.push(HN);
// the head may carry a muzzle of its own (S.muz): a second skin set into the front of the skull, joined to it as a limb is to the trunk; its nose, mouth and whiskers are then laid on that
var HNw={src:HN,G:HN.G,F:HN.F,o:HN.o,rpx:HN.rpx,box:null,rn:0,sub:HN.sub},oHN=J.limb(HN),HM=null,MZ=S.muz;   // (HNw: the head and neck whole, for asking what lies inside them)
if(MZ){var J2=c3Join(M,HNw,ZL*0.5,0.8);
HM=J2.add(M.shape(MZ.S.map(function(q,k){return{p:HP(q[0],q[1],0),r:[q[2]*HK,q[3]*HK,q[4]*HK],v:k/(MZ.S.length-1),ref:HD(0,1,0)};}),{fur:FUR*S.fur.head*(MZ.fur===undefined?0.6:MZ.fur),fd:-1,z:-ZL*1.5,nmin:12,nmax:(dp>340&&S.hnmaxB)||S.hnmax||16,fine:(dp>340&&S.hfineB)||S.hfine||6.5,submin:2,nocap0:1,ref0:HD(0,1,0)}));
(function(oL,oT){oHN={hide:function(x,y,z){return oL.hide(x,y,z)||oT.hide(x,y,z);},seam:oL.seam,bis:oL.bis};
if(oL.near){oHN.near=function(x,y,z){return Math.max(oL.near(x,y,z),oT.near(x,y,z));};oHN.seamN=function(x,y,z){return oL.near(x,y,z)>=oT.near(x,y,z)?oL.seamN(x,y,z):oT.seamN(x,y,z);};}})(oHN,J2.trunk(1.2));
LATER.push(function(){var oHM=J2.limb(HM);if(M.gl)oHM.fk=function(k,sn,cs,v){return 0.5-0.3*c3Sm((v-0.2)/0.6);};M.loft(HM,0,function(k,sn,cs,v){return MZ.col(v,sn,cs,o,C);},oHM);});}
if(M.gl)oHN.fk=function(k,sn,cs,v){return v<0?1:1-(S.fkh||0.62)*c3Sm((v-0.3)/0.45);};LATER.push(function(){M.loft(HN,0,function(k,sn,cs,v){return v<0?S.ncol(-v,sn,cs,o,C):S.hcol(v,sn,cs,o,C);},oHN);});
var nz=S.nose;if(M.gl&&S.pad)c3Nose(M,HP,HD,S.pad[0],S.pad[1],S.pad[2],S.pad[3],S.pad[4],C.nose);else if(nz)M.dot(HP(nz[0],nz[1],0),nz[2]*HK,C.nose,{z:-ZL*1.5});
function hsurf(a,ph,sd){   // a point on the skin of its head: a along it, ph round it from its side (up positive), on side sd
for(var k=1;k<HS.length-1&&HS[k][0]<a;k++);var w=Math.max(0,Math.min(1,(a-HS[k-1][0])/(HS[k][0]-HS[k-1][0]))),A=HS[k-1],B=HS[k],sn=Math.sin(ph),rt=sn>=0?A[3]+(B[3]-A[3])*w:A[4]+(B[4]-A[4])*w;
return HP(a,A[1]+(B[1]-A[1])*w+rt*sn*1.02,(A[2]+(B[2]-A[2])*w)*Math.cos(ph)*1.02*sd);}
function hsec(a){for(var k=1;k<HS.length-1&&HS[k][0]<a;k++);var w=Math.max(0,Math.min(1,(a-HS[k-1][0])/(HS[k][0]-HS[k-1][0]))),A=HS[k-1],B=HS[k];return[A[1]+(B[1]-A[1])*w,A[2]+(B[2]-A[2])*w,A[3]+(B[3]-A[3])*w,A[4]+(B[4]-A[4])*w];}
function hcast(c,d,sd,H){   // from c=[along, up] within its head, out along d=[forward, up, to its side]: the place where that line comes out through its skin
var lo=0,hi=S.castT||0.12,k,m,p;H=H||HNw;for(k=0;k<11;k++){m=(lo+hi)/2;p=HP(c[0]+d[0]*m,c[1]+d[1]*m,d[2]*m*sd);if(M.inside(H,p[0],p[1],p[2],1,true))lo=m;else hi=m;}return HP(c[0]+d[0]*lo,c[1]+d[1]*lo,d[2]*lo*sd);}
function msurf(a,ph,sd){   // a point on the skin of its muzzle: a along it, ph round it from its side (up positive)
var Q=MZ.S;for(var k=1;k<Q.length-1&&Q[k][0]<a;k++);var w=Math.max(0,Math.min(1,(a-Q[k-1][0])/(Q[k][0]-Q[k-1][0]))),A=Q[k-1],B=Q[k],sn=Math.sin(ph),rt=sn>=0?A[3]+(B[3]-A[3])*w:A[4]+(B[4]-A[4])*w;
return HP(a,A[1]+(B[1]-A[1])*w+rt*sn*1.03,(A[2]+(B[2]-A[2])*w)*Math.cos(ph)*1.03*sd);}
function mfront(y,z){var H=HM||HNw,lo=MZ?MZ.S[1][0]:0,hi=lo+0.2,k,m,p;for(k=0;k<11;k++){m=(lo+hi)/2;p=HP(m,y,z);if(M.inside(H,p[0],p[1],p[2],1,true))lo=m;else hi=m;}return HP(lo+0.0008,y,z);}   // (the front of its muzzle at height y and z to its side)
var open=o.blink===undefined||o.blink>0.35,ek=o.ears||0;
var cU0=M.W(0,S.hip[1]+0.1,0),VW=[-(cF.d-c0.d),-(cU0.d-c0.d),-(cS.d-c0.d)],VWl=Math.hypot(VW[0],VW[1],VW[2])||1;VW=[VW[0]/VWl,VW[1]/VWl,VW[2]/VWl];   // (VW: the way toward us, in its own frame)
[1,-1].forEach(function(sd){
var E=S.ear;if(HK!==1){var E0=E,ke;E={};for(ke in E0)E[ke]=E0[ke];E.w*=HK;E.th*=HK;if(E.round)E.round*=HK;}var et=E.tip,eb=E.base,lay=ek*E.lay;   // the ear: cupped, dark behind (or as its kind has it), pale within; laid back when it is uneasy
var stk=E.stalk||1;M.loft([{p:HP(eb[0],eb[1],eb[2]*sd),r:[E.w*stk,E.th*(E.stalk?0.8:1)]},{p:HP(eb[0]+(et[0]-eb[0])*0.13-lay*0.1,eb[1]+(et[1]-eb[1])*0.13,(eb[2]+(et[2]-eb[2])*0.13)*sd),r:[E.w*(stk+(E.belly-stk)*(E.stalk?0.6:0.5)),E.th*0.93]},{p:HP(eb[0]+(et[0]-eb[0])*0.36-lay*0.3,eb[1]+(et[1]-eb[1])*0.36,(eb[2]+(et[2]-eb[2])*0.36)*sd),r:[E.w*E.belly,E.th*0.8]},{p:HP(eb[0]+(et[0]-eb[0])*0.72-lay*0.7,eb[1]+(et[1]-eb[1])*0.72-lay*0.12,(eb[2]+(et[2]-eb[2])*0.72)*sd),r:[E.w*E.mid,E.th*0.5]},{p:HP(et[0]-lay,et[1]-lay*0.3,et[2]*sd),r:[E.round||0.0012,0.001]}],0,function(k,sn,cs){
return sn>0.1?(S.earInCol?S.earInCol(k,cs,o,C):mix(mix(C.earIn,C.earDeep,0.5*(1-Math.abs(cs))),C.earEdge,0.5*Math.abs(cs))):S.earBack(k,o,C);},{ref:HD(E.face[0],E.face[1],E.face[2]*sd),fur:FUR*0.5,fd:1,z:-ZL*1.3,nmin:8,submin:2,nocap0:1,hide:function(x,y,z){return M.inside(HNw,x,y,z,0.985,true);}});
// the eye: found on the skin of its head by looking out from within along the way the eye faces, and laid flat on the skin there (so that from no side does it stand off it):
// a shadowed socket, dark lids, the iris ringed and lit, its pupil a slit or a round as its kind has it, the upper lid's shadow across it, two points of light
var Y=S.eye,YC=Y.c,YD=Y.dir;if(!YD){var hq=hsec(Y.a);YC=[Y.a,hq[0]];YD=[0,hq[2]*Math.sin(Y.ph),hq[1]*Math.cos(Y.ph)];}
var dl=Math.hypot(YD[0],YD[1],YD[2])||1,d0=[YD[0]/dl,YD[1]/dl,YD[2]/dl],ec=hcast(YC,d0,sd),e1=hcast(YC,[d0[0]+0.07,d0[1],d0[2]],sd),e2=hcast(YC,[d0[0],d0[1]+0.07,d0[2]],sd);
var tu=[e1[0]-ec[0],e1[1]-ec[1],e1[2]-ec[2]],tul=Math.hypot(tu[0],tu[1],tu[2])||1;tu=[tu[0]/tul,tu[1]/tul,tu[2]/tul];
var tv=[e2[0]-ec[0],e2[1]-ec[1],e2[2]-ec[2]],tdv=tv[0]*tu[0]+tv[1]*tu[1]+tv[2]*tu[2];tv=[tv[0]-tu[0]*tdv,tv[1]-tu[1]*tdv,tv[2]-tu[2]*tdv];var tvl=Math.hypot(tv[0],tv[1],tv[2])||1;tv=[tv[0]/tvl,tv[1]/tvl,tv[2]/tvl];
var en=[tu[1]*tv[2]-tu[2]*tv[1],tu[2]*tv[0]-tu[0]*tv[2],tu[0]*tv[1]-tu[1]*tv[0]],eo=HD(d0[0],d0[1],d0[2]*sd);if(en[0]*eo[0]+en[1]*eo[1]+en[2]*eo[2]<0)en=[-en[0],-en[1],-en[2]];
var cl=Math.cos(Y.slant||0),sl2=Math.sin(Y.slant||0),rlA=(Y.roll||0)*(pit-0.12)*S.tiltK-(Y.slant||0),cU=Math.cos(rlA),sU=Math.sin(rlA),   // (Y.roll: a grazer turns its eye in its socket as it lowers its head, so that the pupil stays level with the ground)
ef=M.faces(ec,en);
if(ef>-0.3){
var zb=M.gl?-Y.r*HK*0.08*m0:-ZL*2,r=Y.r*HK,rh=r*Y.h,fineE=dp>150,O0=Y.deep?[ec[0]-en[0]*Y.deep*HK,ec[1]-en[1]*Y.deep*HK,ec[2]-en[2]*Y.deep*HK]:HP(YC[0],YC[1],0);   // (Y.deep: an eye set in the front of the face is laid on the skin from straight behind it, along the way it faces, so that its edges are not thrown out across the curve of the brow)

// The eye is laid round the head, not stood off it as a flat disc: every point of it is carried in along the line from within the head until it meets the skin, and set down there;
// a point that comes down on skin turned away from us is left out (so the far eye in a turned face is cut off by the face's own edge, and nothing of it stands beyond that edge)
var EP=function(u,v){var a=u*cl-v*sl2,b=u*sl2+v*cl,px=ec[0]+tu[0]*a+tv[0]*b,py=ec[1]+tu[1]*a+tv[1]*b,pz=ec[2]+tu[2]*a+tv[2]*b;   // (u: toward its nose; v: up)
if(!fineE)return[px+en[0]*r*0.03,py+en[1]*r*0.03,pz+en[2]*r*0.03];
var dx=px-O0[0],dy=py-O0[1],dz=pz-O0[2],lo=0.3,hi=1.25,k,m;for(k=0;k<9;k++){m=(lo+hi)/2;if(M.inside(HNw,O0[0]+dx*m,O0[1]+dy*m,O0[2]+dz*m,1,true))lo=m;else hi=m;}
var sx=O0[0]+dx*lo,sy=O0[1]+dy*lo,sz=O0[2]+dz*lo;M.prox(HNw,sx,sy,sz,9);var nb=M.normalB(HNw._b);if(nb&&-nb[2]<0.04)return null;
if(Y.occ){for(var kv=1;kv<=3;kv++){var tv2=r*kv*0.9;if(M.inside(HNw,sx+VW[0]*tv2,sy+VW[1]*tv2,sz+VW[2]*tv2,1,true))return null;}}   // (Y.occ: a point of the eye that some nearer part of its head stands in front of, as the far eye behind the bridge of the nose, is left out)
var dl2=r*0.03/(Math.hypot(dx,dy,dz)||1);return[sx+dx*dl2,sy+dy*dl2,sz+dz*dl2];};
var fullE=fineE&&ef>0.3;   // (seen from far round the head, only the eye's solid parts are drawn: its lights and shadows would show as scraps)
var eP=function(pts,col,oo){pts=pts.filter(function(p){return p;});if(pts.length>2)M.poly(pts,col,oo);},eLn=function(pts,w,col,oo){pts=pts.filter(function(p){return p;});if(pts.length>1)M.line(pts,w,col,oo);},eD=function(p,rr,col,oo){if(p)M.dot(p,rr,col,oo);};
var EL=function(A,Bq,pw,du,dv,up){var q=[],nk=fineE?16:10;for(var k=0;k<nk;k++){var an=k/nk*6.2832,sv=Math.sin(an),uu=A*Math.cos(an)+(du||0),vv=Bq*(sv<0?-(Y.bot||1):1)*Math.pow(Math.abs(sv),pw)+(dv||0);q.push(up?EP(uu*cU-vv*sU,uu*sU+vv*cU):EP(uu,vv));}return q;};   // (up: upright in its head, whatever the slant of its lids)
var pwk=L.night&&Y.pwN?Y.pwN:Y.pw,dk=C.eyeRim;
if(fineE&&Y.sock!==0)eP(EL(r*1.8,rh*1.75,1,-r*0.12,r*0.04),dk,{flat:1,a:Y.sock||0.14,z:zb*0.9});
if(open)eP(EL(r*(Y.rim||1.3),rh*(Y.rim||1.3)*0.985,1.25),dk,{flat:1,z:zb});   // (shut, the lids are furred skin: only their dark edges show, as a line)
if(Y.duct){if(ef>0.3)eP([EP(r*0.78,r*0.12),EP(r*(1.04+Y.duct),-r*(0.16+Y.duct*0.6)),EP(r*0.66,-rh*(Y.bot||1)*0.5)],C.duct||dk,{flat:1,z:zb*0.98});}   // (the dark wedge at its inner corner, drawn down toward its nose)
else if(Y.corner)eLn([EP(r*1.1,-r*0.1),EP(r*(1.1+Y.corner),-r*(0.1+Y.corner*0.5))],r*0.3,dk,{a:0.7,z:zb});   // (the dark line drawn out from its inner corner)
if(M.gl)(M.bare||(M.bare=[])).push({p:[ec[0],ec[1],ec[2]],r:r*2.3,k:Y.bk||0.16});if(open&&M.gl){var kz9=Y.ball||0.62;M.eye({c:[ec[0]-en[0]*r*kz9*0.62,ec[1]-en[1]*r*kz9*0.62,ec[2]-en[2]*r*kz9*0.62],u:tu,v:tv,n:en,rx:r*1.12,ry:rh*1.12,rz:r*kz9,kx:1,ky:Y.h,ir:Y.ir||0.86,iris:C.iris2||C.iris,pw:pwk,ph:Y.ph2,shine:o.shine||0});}
else if(open){
if(o.shine){eP(EL(r,rh,1),C.shine,{flat:1,z:zb*1.05});eD(EP(0,0),r*1.6,C.shine,{glow:0.35*o.shine,z:zb*1.1});}
else{eP(EL(r,rh,1.08),C.irisEdge||mix(C.iris,[10,8,6],0.5),{flat:1,z:zb*1.05});
if(C.irisR)C.irisR.forEach(function(g,gi){if(gi<2||fineE)eP(EL(r*g[0],rh*g[0],1),g[1],{flat:1,z:zb*(1.06+0.004*gi)});});
else{eP(EL(r*0.87,rh*0.87,1),C.iris,{flat:1,z:zb*1.06});
if(C.iris2&&fineE)eP(EL(r*0.58,rh*0.62,1),C.iris2,{flat:1,z:zb*1.07});}
if(Y.slit){var pp=[],kp;for(kp=0;kp<16;kp++){var ap=kp/16*6.2832,cp=Math.cos(ap),uu=r*pwk*(cp<0?-1:1)*Math.pow(Math.abs(cp),1.5-0.45*pwk),vv=rh*Y.ph2*Math.sin(ap);pp.push(EP(uu*cl+vv*sl2,-uu*sl2+vv*cl));}eP(pp,[12,9,8],{flat:1,z:zb*1.1});}
else eP(EL(r*pwk,rh*Y.ph2,pwk<0.4?1.15:1,0,0,1),[12,9,8],{flat:1,z:zb*1.1});
if(fullE&&Y.glow){var gl=[],kg;for(kg=0;kg<=8;kg++){var ag=3.1416*(1.12+0.76*kg/8);gl.push(EP(r*0.8*Math.cos(ag),rh*0.8*Math.sin(ag)));}for(kg=8;kg>=0;kg--){var ag2=3.1416*(1.12+0.76*kg/8);gl.push(EP(r*0.52*Math.cos(ag2),rh*0.5*Math.sin(ag2)));}eP(gl,[255,255,250],{flat:1,a:Y.glow,z:zb*1.11});}   // (the light that gathers in the lower part of the iris, across from the point of light)
if(fullE){var cr=[],k;for(k=0;k<=8;k++){var an=3.1416*k/8;cr.push(EP(r*Math.cos(an),rh*Math.sin(an)));}for(k=8;k>=0;k--){var an2=3.1416*k/8;cr.push(EP(r*Math.cos(an2),rh*(0.22+0.34*Math.sin(an2))));}
eP(cr,[8,6,6],{flat:1,a:Y.shade||0.34,z:zb*1.12});   // (the shadow its upper lid casts across the eye)
eD(EP(-r*0.3,-rh*0.32),r*0.1,[255,252,244],{z:zb*1.16,a:0.45});}
if(!fineE||ef>0.3)eD(EP(r*0.3,rh*0.34),r*(Y.hl||(fineE?0.23:0.2)),[255,252,244],{z:zb*1.16,a:0.95});}
if(fullE){var lid=[],k3;for(k3=1;k3<=9;k3++){var an3=3.1416*k3/10;lid.push(EP(r*(Y.lidR||1.2)*Math.cos(an3),rh*(Y.lidR?Y.lidR*0.985:1.16)*Math.pow(Math.sin(an3),1.2)));}if(Y.lid!==0)eLn(lid,r*(Y.lid||0.2),dk,{z:zb*1.18,min:0.5});}   // (the upper lid, drawn the heavier)
}
else eLn([EP(-r,0),EP(0,-r*0.25),EP(r,0)],r*0.3,dk,{z:zb*1.05});
}
});
function surf(f,an){   // a point on the trunk's skin at f along it, an round it (0: its side, 1.57: its back), and the way the skin faces there
for(var k=1;k<T.length-1&&T[k][0]<f;k++);var w=(f-T[k-1][0])/(T[k][0]-T[k-1][0]),a=Tw[k-1],b=Tw[k],cx=a.p[0]+(b.p[0]-a.p[0])*w,cy=a.p[1]+(b.p[1]-a.p[1])*w,rw=a.r[0]+(b.r[0]-a.r[0])*w,rh=a.r[1]+(b.r[1]-a.r[1])*w,cs=Math.cos(an),sn=Math.sin(an),tl=THA(f),stl=Math.sin(tl),ctl=Math.cos(tl);
return{p:[cx-stl*rh*sn,cy+ctl*rh*sn,rw*cs],n:[-stl*sn,ctl*sn,cs]};}
if(S.extra)S.extra(M,HP,HD,o,C,{TR:TR,dp:dp,ZL:ZL,FUR:FUR,cs0:cs0,m0:m0,t:t,sit:sit,surf:surf,hsurf:hsurf,L:L,open:open,inLimb:inLimb,msurf:msurf,mfront:mfront,hcast:hcast,HM:HM,legs:LEGS});
// the tail
var TL=S.tail,ta=(o.tailA===undefined?TL.a0:o.tailA)+Math.sin(t*1.7)*TL.sway,wag=(o.wag||0),swi=o.swish||0,prev=TR(TL.at[0],TL.at[1]),pts=[prev],n=TL.R.length-1;
for(i=1;i<=n;i++){var an=ta+TL.curl*i+0.04*Math.sin(t*1.3+i*0.4)+th*(TL.sitK===undefined?1:TL.sitK),pt=[prev[0]-TL.seg*Math.cos(an),prev[1]+TL.seg*Math.sin(an),(wag*Math.sin(t*TL.wagF)*TL.wagA+swi*TL.wagA*Math.sin(t*6-i*0.4)+(o.flick||0)*TL.wagA*0.8)*i/n+0.004*i*Math.sin(t*1.1+i*0.3)];pts.push(pt);prev=pt;}
if(sit>0||loaf>lie){var lw=Math.max(sit*TL.sitWrap,S.lie?0:loaf);for(i=1;i<=n;i++){var w2=lw*Math.min(1,i/n*1.6),sl=TL.seg*i,t0x=TR(TL.at[0],TL.at[1])[0],qa=Math.min(1.5708,sl/TL.wrapR),gx=t0x-TL.wrapR*0.35*Math.sin(qa*2)+Math.max(0,sl-TL.wrapR*1.5708)*0.97,gz=cs0*TL.wrapR*(1-Math.cos(qa));pts[i]=[pts[i][0]+(gx-pts[i][0])*w2,pts[i][1]+(TL.R[i]*0.9-pts[i][1])*w2,pts[i][2]+(gz-pts[i][2])*w2];}}   // (sitting or lying, it lays its tail on the ground: out round the haunch in a quarter-circle, then forward along its side)
var tstub=TR(TL.at[0]+TL.R[0]*1.6,TL.at[1]-TL.R[0]*1.3);
var HTL=M.root(M.shape([{p:tstub,r:[TL.R[0]*0.55,TL.R[0]*0.55]}].concat(pts.map(function(q,k){return{p:q,r:[TL.R[k]*C.fat,TL.R[k]*C.fat*0.96]};})),{fur:FUR*S.fur.tail,fd:1,nmin:10,nocap0:1,z:-ZL*0.3,ref0:[0.5,1,0]}),5);HTL.pri=1;HTL.jk=0.4;LIMB.push(HTL);
LATER.push(function(){M.loft(HTL,0,function(k,sn){return S.tailcol(Math.max(0,k-1)/n,sn,o,C);},J.limb(HTL));});
LATER.forEach(function(f){f();});
if(M.gl){TRK.body=1;if(S.map)TRK.map=S.map(o,C);if(S.hoof)TRK.fk=function(k,sn,cs,f){return 1-0.42*c3Sm((f-0.03)/0.14)-0.3*c3Sm((-0.2-f)/0.14)*(1-c3Sm((-0.33-f)/0.05));};}M.loft(HT,0,function(k,sn,cs,f){return S.tcol(f,sn,cs,o,C);},TRK);
c3Paint(ctx,M,{ls:L.ls,tint:L.tint,night:L.night,fur:1,furA:S.furA,zc:L.zc});
}
function c3Hash(a){a=Math.imul(a^(a>>>15),0x2c1b3c6d);a=Math.imul(a^(a>>>12),0x297a2d39);return((a^(a>>>15))>>>0)/4294967296;}
// ---- the kinds of four-legged creature ----
var Q3G={walk:{b:0.62,off:[0.25,0.75,0,0.5],lift:0.05},trot:{b:0.46,off:[0,0.5,0.5,0],lift:0.07},stalk:{b:0.78,off:[0.25,0.75,0,0.5],lift:0.04},gallop:{b:0.34,off:[0.5,0.6,0,0.08],lift:0.1},bound:{b:0.3,off:[0.06,0.1,0,0.04],lift:0.12},hop:{b:0.4,off:[0.5,0.56,0,0.06],lift:0.06}};
function q3G(k){var o={},n;for(n in Q3G)o[n]={b:Q3G[n].b,off:Q3G[n].off,lift:Q3G[n].lift*k};return o;}
// The raccoon dog: round and low, grizzled, black legs, a dark mask round the eyes, a short bushy tail.
var TANUKI3={hnmaxB:26,hfineB:3.8,hsub:2,toes:1,toeCol:[90,84,80],toeA:0.4,
G:q3G(0.55),strideMax:0.42,stride:0.34,furMin:90,zl:0.02,bob:0.004,belly:0.094,loafY:0.01,crouchK:0.05,sitDrop:0.11,sitPitch:0.65,sitBend:-1.6,bowPitch:0.4,bowDrop:0,farK:0.82,furA:1,
C:function(o,L){var w=o.winter||o.season==='winter'?1:0;return{w:w,fat:1+w*0.2,neck:1+w*0.08,coat:[112,92,70],back:[76,62,50],frost:[178,164,140],dark:[30,25,23],face:[208,198,176],ruff:[168,152,126],nose:[20,16,16],earIn:[214,204,190],earDeep:[150,132,120],earEdge:[60,48,42],eyeRim:[18,14,12],iris:[58,38,24],iris2:[128,82,44],shine:[236,244,150]};},
T:[[-0.27,0.25,0.18,0.022],[-0.25,0.3,0.13,0.068],[-0.2,0.328,0.106,0.094],[-0.12,0.338,0.096,0.102],[-0.03,0.33,0.092,0.1],[0.05,0.314,0.094,0.092],[0.11,0.296,0.102,0.082],[0.16,0.272,0.116,0.064],[0.19,0.24,0.15,0.03]],
tcol:function(f,sn,cs,o,C){var c=c3Mix(C.coat,C.frost,0.6-0.4*Math.abs(sn)+0.16*Math.sin(f*70)*Math.sin(sn*9));if(sn>0.45)c=c3Mix(c,C.back,c3Sm((sn-0.45)/0.4)*0.8);
c=c3Mix(c,C.dark,0.7*c3Sm((f-0.06)/0.04)*(1-c3Sm((f-0.13)/0.04))*c3Sm((sn+0.6)/0.4)*(1-0.5*c3Sm((sn-0.5)/0.3)));if(sn<-0.35)c=c3Mix(c,c3Mix([150,128,100],[58,48,42],c3Sm((f+0.04)/0.1)),c3Sm((-sn-0.35)/0.4)*0.8);if(f>0.16)c=c3Mix(c,C.dark,0.6*c3Sm((f-0.16)/0.04)*c3Sm((0.3-sn)/0.4));return c;},
hip:[-0.15,0.18,0.054],sho:[0.13,0.17,0.052],
hind:{l1:0.078,l2:0.078,pn:0.05,f0:-0.012,sitF:0.075,sitFat:0.4,tk:[-0.06,0.07],pdx:-0.25,toe:0.03,pw:0.019,rootUp:0.03,R:{root:[0.02,0.042],top:[0.038,0.052],mid:[0.034,0.045],kn:[0.026,0.033],sh:0.02,ho:0.019,ca:0.0175}},
fore:{l1:0.07,l2:0.078,pn:0.032,f0:-0.004,sitF:0.02,bowF:0.1,tk:[0.03,0.08],toe:0.03,pw:0.0195,rootUp:0.035,R:{root:[0.018,0.036],top:[0.03,0.048],mid:[0.027,0.04],kn:[0.023,0.03],sh:0.0205,ho:0.02,ca:0.019}},
lcol:function(fore,dn,sn,o,C){return c3Mix(c3Mix(C.coat,C.frost,0.3),C.dark,c3Sm((dn-0.12)/0.2));},
nb:[0.14,0.256],nk:{back:0.06,down:0.06,hb:0.03,R:[[0.058,0.06,0.064],[0.066,0.066,0.07],[0.06,0.058,0.062],[0.052,0.048,0.05]]},hd0:[0.085,0.05],hd1:[0.115,-0.15],hdUp:0.3,sitHead:0.01,loafHead:0,tilt0:0.02,tiltK:0.95,
HS:[[-0.016,0.004,0.078,0.062,0.058],[0.012,0.003,0.088,0.062,0.058],[0.04,-0.004,0.07,0.05,0.05],[0.062,-0.013,0.042,0.034,0.037],[0.08,-0.02,0.028,0.024,0.027],[0.094,-0.024,0.019,0.016,0.018],[0.103,-0.025,0.01,0.009,0.009],[0.107,-0.025,0.002,0.002,0.002]],
ncol:function(v,sn,cs,o,C){var c=c3Mix(c3Mix(C.coat,C.frost,0.6-0.4*Math.abs(sn)),C.ruff,0.6*(1-v));if(sn>0.5)c=c3Mix(c,C.back,0.6*v);return c3Mix(c,C.dark,sn<-0.3?0.7*c3Sm((-sn-0.3)/0.4):0);},
hcol:function(v,sn,cs,o,C){var c=c3Mix(C.coat,C.frost,0.5);if(v>0.42){c=c3Mix(C.face,[236,228,210],0.3);if(v>0.9)c=c3Mix(c,C.dark,0.8);}
var mk=c3Sm((v-0.06)/0.1)*(1-c3Sm((v-0.58)/0.1))*c3Sm((Math.abs(cs)-0.18)/0.2)*c3Sm((sn+0.9)/0.25)*(1-c3Sm((sn-0.52)/0.2));c=c3Mix(c,C.dark,0.95*mk);
if(v>0.12&&v<0.5&&sn>0.5)c=c3Mix(c,C.face,0.6*c3Sm((sn-0.5)/0.3));if(v<0.3&&sn<-0.2)c=c3Mix(c,C.ruff,0.7);return c;},
nose:[0.1045,-0.0235,0.0078],
ear:{base:[-0.014,0.044,0.05],tip:[-0.024,0.092,0.064],w:0.026,th:0.011,belly:1,mid:0.82,round:0.009,lay:0.03,face:[0.75,0,0.66]},earBack:function(k,o,C){return c3Mix(C.coat,C.dark,0.35+0.5*c3Sm(k/2.5));},
eye:{a:0.052,ph:0.4,R:0.046,slant:0.18,ball:0.95,bk:0.06,r:0.0086,h:0.9,pw:0.7,pwN:0.85,ph2:0.75},
pad:[0.112,-0.0215,0.0092,0.0078,0.016],
extra:function(M,HP,HD,o,C,E){if(M.gl)return;[1,-1].forEach(function(sd){   // its mask: a dark patch round each eye, drawn down across the cheek
if(M.faces(E.hsurf(0.035,0,sd),HD(0.2,0.1,sd))<0.05)return;var q=[],k;for(k=0;k<12;k++){var an=k/12*6.2832;q.push(E.hsurf(0.044+0.04*Math.cos(an)-0.012*Math.sin(an),-0.12+0.76*Math.sin(an),sd));}
M.poly(q,C.dark,{flat:1,z:-E.ZL*1.6});});},
tail:{at:[-0.245,0.235],a0:-1.0,sway:0.04,curl:-0.1,seg:0.03,R:[0.03,0.044,0.052,0.05,0.038,0.014,0.003],wagF:9,wagA:0.03,sitWrap:0.7,wrapR:0.1},
tailcol:function(u,sn,o,C){var c=c3Mix(C.coat,C.frost,0.3);if(sn<-0.2)c=c3Mix(c,C.face,0.4*c3Sm((-sn-0.2)/0.4));if(sn>0.1)c=c3Mix(c,C.dark,0.75*c3Sm((sn-0.1)/0.4));return c3Mix(c,C.dark,c3Sm((u-0.62)/0.2)*0.9);},
fur:{body:1.5,legs:0.6,head:1,tail:2}
};
function tanuki3(ctx,proj,O,o,L){var p={},k;for(k in o)p[k]=o[k];if(o.sniff&&!o.head)p.head={pitch:0.3};quad3(ctx,proj,O,p,L,TANUKI3);}
// The cat: white, or the white, orange and black of a calico.
function cat3Patch(f,sn,cs,B){var a=Math.atan2(sn,cs),best=null,i;for(i=0;i<B.length;i++){var q=B[i],da=a-q[1];while(da>3.1416)da-=6.2832;while(da<-3.1416)da+=6.2832;var d=(f-q[0])*(f-q[0])/(q[2]*q[2])+da*da/(q[3]*q[3]);if(d<1&&(!best||d<best[0]))best=[d,q[4]];}return best;}
function c3Blob(M,E,f0,an0,rf,ra,col,seed,z){
var NS=18,NR=3,rows=[],i,j,c0=E.surf(f0,an0);
for(j=1;j<=NR;j++){var rr=j/NR,row=[];for(i=0;i<NS;i++){var th=i/NS*6.2832,wob=1+0.16*Math.sin(th*2+seed)+0.1*Math.sin(th*3+seed*2.3);row.push(E.surf(f0+Math.cos(th)*rf*rr*wob,an0+Math.sin(th)*ra*rr*wob));}rows.push(row);}
for(j=0;j<NR;j++)for(i=0;i<NS;i++){var i1=(i+1)%NS,a=j?rows[j-1][i]:c0,b=j?rows[j-1][i1]:c0,c=rows[j][i1],d=rows[j][i];
if(M.faces(c.p,c.n)<0.02&&M.faces(d.p,d.n)<0.02)continue;if(E.inLimb(c.p[0],c.p[1],c.p[2])&&E.inLimb(d.p[0],d.p[1],d.p[2]))continue;
M.poly(j?[a.p,b.p,c.p,d.p]:[a.p,c.p,d.p],col,{z:z,grow:0.7,lit:[c.n[0]+d.n[0],c.n[1]+d.n[1],c.n[2]+d.n[2]]});}
}
function c3SkinMap(key,v0,v1,draw){return{v0:v0,v1:v1,tex:{key:key,w:512,draw:function(c,S){draw(c,S,function(f){return(f-v0)/(v1-v0)*S;},function(an){return(an+1.5708)/6.28319*S;});}}};}
var CAT3={map:function(o,C){if(!C.cal)return null;return c3SkinMap('calico',-0.1729,0.1549,function(c,S,X,Y){CAT3.PAT.forEach(function(q,qi){var col=C[q[4]],pass;for(pass=0;pass<3;pass++){c.beginPath();for(var i=0;i<=60;i++){var th=i/60*6.2832,w=(1.12-pass*0.03)*(1+0.2*Math.sin(th*2+q[5])+0.13*Math.sin(th*3+q[5]*2.3)+0.07*Math.sin(th*7+q[5]*5)+0.03*Math.sin(th*17+q[5])),x=X(q[0]+Math.cos(th)*q[2]*w),y=Y(q[1]+Math.sin(th)*q[3]*w);if(i)c.lineTo(x,y);else c.moveTo(x,y);}c.fillStyle='rgba('+Math.round(col[0]*(q[4]==='org'?1-pass*0.05:1))+','+Math.round(col[1]*(1-pass*0.04))+','+Math.round(col[2]*(1-pass*0.04))+','+(pass?0.6:0.75)+')';c.fill();}});});},
toes:1,toeCol:[150,130,128],toeA:0.5,
G:q3G(0.45),strideMax:0.3,stride:0.24,furMin:120,zl:0.012,bob:0.003,belly:0.097,loafY:0.006,crouchK:0.07,sitDrop:0.118,sitPitch:1.12,sitBend:-3.9,bowPitch:0.55,bowDrop:0,farK:0.88,furA:0.55,
tn:14,tnmax:20,tfine:5,tsub:2,hn:14,hnmax:26,hfine:3.8,hsub:2,
C:function(o,L){var cal=o.coat==='calico'||o.coat==='mike';return{cal:cal,fat:1,neck:1,white:[250,248,242],shade:[214,214,222],org:[214,136,62],blk:[44,38,38],nose:[226,150,150],earIn:[244,200,196],earDeep:[222,156,154],earEdge:[250,246,240],eyeRim:[30,24,22],duct:[92,58,52],irisEdge:cal?[70,52,18]:[40,70,104],irisR:cal?[[0.93,[132,102,30]],[0.84,[198,164,52]],[0.62,[216,194,74]],[0.44,[200,208,112]]]:[[0.93,[64,112,160]],[0.84,[88,154,206]],[0.62,[130,188,228]],[0.44,[178,220,240]]],iris:cal?[190,160,52]:[92,156,204],iris2:cal?[226,206,98]:[154,206,234],shine:[220,244,170],soft:false};},
T:[[-0.1729,0.184,0.15,0.016],[-0.1553,0.206,0.119,0.042],[-0.1047,0.216,0.099,0.055],[-0.0321,0.216,0.094,0.057],[0.0449,0.214,0.097,0.055],[0.0999,0.214,0.1,0.052],[0.1351,0.208,0.112,0.043],[0.1549,0.193,0.14,0.02]],
// sitting: its weight settles into its haunches, which spread, and its back rounds
Tsit:[[-0.1641,0.176,0.142,0.02],[-0.1487,0.204,0.104,0.056],[-0.1025,0.222,0.086,0.07],[-0.0321,0.224,0.092,0.064],[0.0449,0.216,0.1,0.055],[0.0999,0.212,0.104,0.05],[0.1351,0.206,0.114,0.042],[0.1549,0.193,0.14,0.02]],
PAT:[[-0.1036,1.75,0.05,0.85,'org',1.3],[-0.0046,1.2,0.045,0.75,'blk',4.1],[0.0999,1.8,0.042,0.9,'org',2.2],[-0.0431,2.55,0.036,0.55,'blk',0.4],[0.0614,2.75,0.03,0.5,'org',5.5]],
tcol:function(f,sn,cs,o,C){var c=C.white;if(C.cal&&C.soft){var p=cat3Patch(f,sn,cs,CAT3.PAT.map(function(q){return[q[0],q[1],q[2]*1.1,q[3]*1.1,C[q[4]]];}));if(p)c=c3Mix(p[1],C.white,c3Sm((p[0]-0.6)/0.4));}   // (seen small, its patches are tinted into the skin; seen near, they are laid on it with clean edges)
return sn<-0.5?c3Mix(c,C.shade,0.5):c;},
hip:[-0.1091,0.166,0.033],sho:[0.1021,0.172,0.031],
hind:{l1:0.084,l2:0.08,pn:0.055,f0:-0.006,sitF:0.085,sitFat:0.5,tk:[-0.04,0.06],pdx:-0.25,toe:0.02,pw:0.0145,rootUp:0.018,R:{root:[0.014,0.034],top:[0.027,0.042],mid:[0.025,0.036],kn:[0.018,0.025],sh:0.0135,ho:0.013,ca:0.0122}},
fore:{l1:0.07,l2:0.074,pn:0.03,f0:-0.004,sitF:0.012,bowF:0.11,tk:[0.02,0.06],toe:0.02,pw:0.0148,rootUp:0.022,R:{root:[0.013,0.028],top:[0.021,0.035],mid:[0.019,0.029],kn:[0.016,0.021],sh:0.0142,ho:0.0138,ca:0.013}},
lcol:function(fore,dn,sn,o,C){return C.cal&&!fore&&dn<0.4?c3Mix(C.org,C.white,c3Sm(dn/0.4)):C.white;},
loafPaws:[0.045],
nb:[0.1241,0.198],nk:{back:0.05,down:0.042,hb:0.026,R:[[0.036,0.034,0.04],[0.042,0.041,0.045],[0.039,0.037,0.04],[0.037,0.035,0.035]]},hd0:[0.05,0.046],hd1:[0.085,-0.11],hdUp:0.25,sitHead:0.012,loafHead:-0.012,tilt0:0.03,tiltK:0.9,
// the head: all but a ball, broad between the ears and across the cheeks, with a short blunt muzzle
HS:[[-0.018,0.004,0.038,0.038,0.032],[0.0,0.006,0.047,0.044,0.037],[0.018,0.005,0.049,0.043,0.039],[0.032,0.002,0.048,0.039,0.038],[0.042,-0.001,0.045,0.033,0.036],[0.049,-0.004,0.04,0.026,0.031],[0.0535,-0.006,0.03,0.016,0.021],[0.055,-0.0065,0.016,0.006,0.008]],   // (its face flat across the front, where its eyes are set)
// its muzzle: small and blunt, set low in the front of its face: the whisker pads, the nose between them, the chin beneath
muz:{S:[[0.03,-0.014,0.02,0.012,0.014],[0.046,-0.015,0.0235,0.0135,0.016],[0.057,-0.016,0.0215,0.012,0.0155],[0.064,-0.017,0.016,0.009,0.012],[0.0675,-0.0175,0.008,0.005,0.006]],col:function(v,sn,cs,o,C){return sn<-0.4?c3Mix(C.white,C.shade,0.4):C.white;}},
ncol:function(v,sn,cs,o,C){return C.cal&&sn>0.2&&cs>0?c3Mix(C.org,C.white,1-c3Sm((sn-0.2)/0.3)):C.white;},
hcol:function(v,sn,cs,o,C){if(!C.cal||sn<0)return C.white;var k=c3Sm(sn/0.4)*(1-c3Sm((v-0.6-0.22*Math.abs(cs))/0.22));return c3Mix(C.white,c3Mix(C.blk,C.org,c3Sm((cs+0.05)/0.1)),k);},   // (orange over one ear and black over the other, meeting on its crown; white from between its eyes down over its muzzle)
ear:{base:[-0.004,0.028,0.029],tip:[-0.01,0.087,0.045],w:0.028,th:0.013,belly:0.92,mid:0.56,round:0.002,lay:0.03,face:[0.8,0,0.6]},earBack:function(k,o,C){return C.cal?c3Mix(C.org,C.white,0.2):C.white;},
eye:{c:[0.014,0.004],dir:[0.84,0.04,0.45],occ:1,r:0.011,h:0.84,bot:0.9,slant:-0.2,pw:0.25,pwN:0.78,ph2:0.86,slit:1,duct:0.4,sock:0,rim:1.1,lid:0.13,lidR:1.07,hl:0.15,glow:0.22,shade:0.3},
extra:function(M,HP,HD,o,C,E){
if(C.cal&&!C.soft&&!M.gl)CAT3.PAT.forEach(function(q){c3Blob(M,E,q[0],q[1],q[2],q[3],C[q[4]],q[5],-E.ZL*1.6);});
var z=-E.ZL*2.4,pk=C.nose,dk=[150,96,96],F=E.mfront;
if(M.faces(HP(0.07,-0.016,0),HD(1,0.15,0))<-0.1)return;   // (its face is turned from us)
if(E.dp<150){M.dot(F(-0.0125,0),0.0042,pk,{z:z});return;}
var nt=-0.0098,nb=-0.0158;   // its nose: a small pink shield between the whisker pads, the nostrils at its upper corners; from its point a line down to the mouth, which turns away under each pad
M.poly([F(nt,0.0062),F(nt+0.0012,0),F(nt,-0.0062),F(nb+0.002,-0.0034),F(nb,0),F(nb+0.002,0.0034)],pk,{flat:1,z:z,edge:[[196,120,122],0.8,0.0007]});
[1,-1].forEach(function(sd){M.line([F(nt-0.0022,0.0042*sd),F(nt-0.0038,0.0026*sd)],0.0011,[150,84,90],{a:0.8,z:z*1.02,min:0.4});});
M.line([F(nb,0),F(nb-0.0052,0)],0.0009,dk,{a:0.85,z:z,min:0.5});
[1,-1].forEach(function(sd){M.line([F(nb-0.0052,0),F(nb-0.0082,0.0045*sd),F(nb-0.0078,0.0105*sd),F(nb-0.0058,0.0145*sd)],0.0009,dk,{a:0.75,z:z,min:0.5});
for(var j=0;j<4;j++)for(var i=0;i<3;i++){var wp=F(-0.0125-j*0.003,(0.0085+i*0.0042+j*0.0012)*sd);M.dot(wp,0.00055,[168,150,146],{a:0.7,z:z});   // (its whiskers, twelve a side in four rows, each from its spot)
M.line([wp,HP(0.052-j*0.005-i*0.004,0.003-j*0.009+(1-i)*0.002,(0.08+i*0.005)*sd)],0.0005,[252,252,248],{a:0.62,min:0.45,z:z});}
for(var b2=0;b2<2;b2++){var bw=E.hcast([0.03,0.012],[0.75,0.3+b2*0.06,0.42+b2*0.12],sd),bt=[bw[0]+0.005,bw[1]+0.017-b2*0.003,bw[2]+(0.013+b2*0.004)*sd];M.line([bw,bt],0.00045,[252,252,248],{a:0.55,min:0.45,z:z});}   // (and two above each eye)
var eb=CAT3.ear.base,et=CAT3.ear.tip;if(M.faces(HP(eb[0],eb[1]+0.02,eb[2]*sd),HD(0.8,0,0.6*sd))>0.15)for(var h=0;h<4;h++){var u=0.12+h*0.07,sx=(h-1.5)*0.004;M.line([HP(eb[0]+0.006,eb[1]+0.004+h*0.001,(eb[2]+sx+0.004)*sd),HP(eb[0]+(et[0]-eb[0])*u+0.008,eb[1]+(et[1]-eb[1])*(u+0.2),(eb[2]+(et[2]-eb[2])*u+sx*1.4+0.006)*sd)],0.0005,[255,252,248],{a:0.4,z:-E.ZL*2.6,min:0.4});}});
},
tail:{at:[-0.1465,0.184],a0:0.2,sway:0.05,curl:0.1,seg:0.024,R:[0.0135,0.0135,0.013,0.0128,0.0124,0.012,0.0115,0.011,0.0098,0.006,0.002],wagF:5,wagA:0.05,sitWrap:1,wrapR:0.075},
tailcol:function(u,sn,o,C){return C.cal?(u>0.72?C.blk:u>0.3?c3Mix(C.org,C.white,1-c3Sm((u-0.3)/0.08)):C.white):C.white;},
fur:{body:0.7,legs:0.4,head:0.6,tail:0.9}
};
function cat3(ctx,proj,O,o,L){var p={},k;for(k in o)p[k]=o[k];p.bow=o.stretch||o.bow||0;if(o.lick){var h=p.head||{};p.head={pitch:Math.max(h.pitch||0.12,0.12+0.5*o.lick),yaw:h.yaw};}quad3(ctx,proj,O,p,L,CAT3);}
// The dog: a red shiba, cream beneath, its tail curled over its back.
var DOG3={lie:1,hnmaxB:26,hfineB:3.8,hsub:2,toes:1,toeCol:[90,60,40],toeA:0.45,
G:q3G(0.75),strideMax:0.55,stride:0.46,furMin:100,zl:0.02,bob:0.005,belly:0.171,loafY:0.01,crouchK:0.08,sitDrop:0.123,sitPitch:1.0,sitBend:-2.2,bowPitch:0.5,bowDrop:0,farK:0.84,furA:0.8,
C:function(o,L){return{fat:1,neck:1,red:[198,128,76],redD:[146,88,52],ura:[244,238,228],blk:[26,22,22],nose:[22,18,18],earIn:[236,224,212],earDeep:[190,150,130],earEdge:[244,238,228],eyeRim:[16,12,10],iris:[62,38,22],iris2:[92,58,32],shine:[230,240,170]};},
T:[[-0.1767,0.258,0.2,0.022],[-0.1593,0.29,0.17,0.064],[-0.1054,0.296,0.182,0.076],[-0.0358,0.294,0.162,0.081],[0.0338,0.296,0.15,0.084],[0.086,0.3,0.149,0.085],[0.1226,0.294,0.15,0.074],[0.1469,0.274,0.165,0.05],[0.1617,0.248,0.195,0.016]],   // (its belly tucked up behind the ribs, under the loin)
// sitting: the underline it had before the tuck was cut (with the tuck, its skin twisted where the trunk bends up from its hips)
Tsit:[[-0.1767,0.258,0.2,0.022],[-0.1593,0.29,0.156,0.064],[-0.1054,0.296,0.15,0.078],[-0.0358,0.294,0.15,0.081],[0.0338,0.296,0.15,0.084],[0.086,0.3,0.149,0.085],[0.1226,0.294,0.15,0.074],[0.1469,0.274,0.165,0.05],[0.1617,0.248,0.195,0.016]],
tcol:function(f,sn,cs,o,C){var c=c3Mix(C.red,C.redD,sn>0.5?0.5*c3Sm((sn-0.5)/0.4):0);if(sn<-0.25)c=c3Mix(c,C.ura,c3Sm((-sn-0.25)/0.4));if(f>0.1121&&sn<0.25)c=c3Mix(c,C.ura,c3Sm((f-0.1121)/0.035)*c3Sm((0.25-sn)/0.4)*(1-0.7*c3Sm((Math.abs(cs)-0.5)/0.3)));if(f<-0.1402&&sn<0.2)c=c3Mix(c,C.ura,0.6*c3Sm((-0.1402-f)/0.026));return c;},
hip:[-0.1106,0.222,0.044],sho:[0.1034,0.223,0.046],
hind:{l1:0.095,l2:0.095,pn:0.06,f0:-0.055,sitF:0.12,lieF:0.1,sitFat:0.45,tk:[-0.07,0.085],pdx:-0.24,toe:0.036,pw:0.0225,rootUp:0.03,R:{root:[0.022,0.05],top:[0.039,0.058],mid:[0.036,0.05],kn:[0.027,0.036],sh:0.0205,ho:0.0195,ca:0.018}},
fore:{l1:0.086,l2:0.102,pn:0.04,f0:-0.055,sitF:0.02,lieF:0.15,bowF:0.16,tk:[0.03,0.085],toe:0.036,pw:0.023,rootUp:0.035,R:{root:[0.02,0.04],top:[0.032,0.052],mid:[0.029,0.044],kn:[0.024,0.031],sh:0.0215,ho:0.021,ca:0.02}},
lcol:function(fore,dn,sn,o,C){return c3Mix(c3Mix(C.red,C.ura,0.6*c3Sm((dn-0.25)/0.5)),C.ura,sn<0?0.5*c3Sm(-sn/0.6)*c3Sm((dn-0.1)/0.2):0);},
nb:[0.1165,0.253],nk:{back:0.06,down:0.06,hb:0.03,R:[[0.058,0.06,0.066],[0.07,0.068,0.076],[0.067,0.063,0.07],[0.062,0.056,0.058]]},hd0:[0.088,0.092],hd1:[0.15,-0.155],hdUp:0.3,sitHead:0.015,loafHead:-0.05,tilt0:0.04,tiltK:1.0,
HS:[[-0.024,0.006,0.058,0.054,0.05],[0.004,0.008,0.068,0.06,0.055],[0.03,0.005,0.066,0.053,0.055],[0.049,-0.002,0.056,0.042,0.05],[0.062,-0.009,0.045,0.03,0.04],[0.072,-0.014,0.033,0.02,0.027],[0.077,-0.016,0.018,0.008,0.012]],   // (the front of its skull broad and blunt above the muzzle, the eyes set in it facing forward)
// its muzzle: a blunt wedge set below the brow, red along its bridge and cream down its sides, the black nose at its tip
muz:{S:[[0.044,-0.02,0.03,0.022,0.026],[0.064,-0.0215,0.0325,0.0245,0.028],[0.084,-0.0235,0.028,0.022,0.0245],[0.1,-0.025,0.024,0.019,0.0205],[0.1095,-0.026,0.0175,0.014,0.0145],[0.1135,-0.0265,0.006,0.005,0.005]],col:function(v,sn,cs,o,C){var c=C.ura;if(sn>0.35)c=c3Mix(c,C.red,c3Sm((sn-0.35)/0.3)*(1-0.6*c3Sm((v-0.55)/0.3)));if(v>0.93)c=c3Mix(c,C.blk,0.9);return c;}},
ncol:function(v,sn,cs,o,C){return c3Mix(C.red,C.ura,sn<0.05?c3Sm((0.05-sn)/0.45)*(1-0.6*c3Sm((Math.abs(cs)-0.55)/0.3)):0);},
hcol:function(v,sn,cs,o,C){var c=C.red,ac=Math.abs(cs);c=c3Mix(c,C.ura,c3Sm((0.15-sn)/0.35)*c3Sm((v-0.25)/0.25)*(0.55+0.45*c3Sm(-sn/0.4)));   // (its cream cheeks)
c=c3Mix(c,C.ura,0.7*c3Sm((v-0.52)/0.06)*(1-c3Sm((v-0.74)/0.06))*c3Sm((sn-0.5)/0.15)*(1-c3Sm((sn-0.86)/0.1))*c3Sm((ac-0.2)/0.15)*(1-c3Sm((ac-0.62)/0.12)));   // (the pale spot above each eye)
if(sn<-0.5)c=c3Mix(c,C.ura,c3Sm((-sn-0.5)/0.3));return c;},
nose:[0.1125,-0.0175,0.0105],pad:[0.1195,-0.0165,0.0112,0.0095,0.017],
ear:{base:[-0.012,0.046,0.042],tip:[-0.008,0.102,0.054],w:0.03,th:0.015,belly:0.95,mid:0.62,round:0.004,lay:0.05,face:[0.85,0,0.52]},earBack:function(k,o,C){return c3Mix(C.red,C.redD,0.3);},
eye:{c:[0.036,0.017],dir:[0.8,0,0.6],deep:0.03,occ:1,r:0.0094,h:0.78,bot:0.75,slant:-0.15,pw:0.6,pwN:0.85,ph2:0.78,corner:0.3},
extra:function(M,HP,HD,o,C,E){if(o.mouth||o.pant){var mo=Math.max(o.mouth||0,o.pant||0);M.cap(HP(0.0657,-0.046-0.01*mo,0),HP(0.085,-0.048-0.02*mo,0),0.013,0.009,[214,120,120],{bare:1,z:-E.ZL*0.5});}
if(E.dp<150)return;var z=-E.ZL*2.2;
if(!M.gl&&M.faces(HP(0.0914,-0.02,0),HD(1,0.1,0))>-0.2){M.dot(HP(0.1145,-0.0125,0.004),0.0028,[236,236,240],{a:0.5,z:z});   // (the light on its wet nose, its nostrils, and the line down from it)
[1,-1].forEach(function(sd){M.dot(HP(0.1185,-0.0195,0.0052*sd),0.0026,[4,4,4],{z:z});});M.line([HP(0.1198,-0.0235,0),HP(0.1149,-0.036,0)],0.0012,C.blk,{a:0.8,z:z,min:0.5});}
[1,-1].forEach(function(sd){var q=[E.msurf(0.1105,-1.25,sd),E.msurf(0.105,-0.8,sd),E.msurf(0.094,-0.6,sd),E.msurf(0.082,-0.52,sd),E.msurf(0.07,-0.6,sd)];   // the line of its mouth, back along the lip to its corner
if(M.faces(q[2],HD(0.2,-0.3,sd))>0)M.line(q,0.0013,[60,30,26],{a:0.75,z:-E.ZL*1.9,min:0.5});});},
tail:{sitK:0.15,at:[-0.1454,0.26],a0:1.15,sway:0.03,curl:0.5,seg:0.032,R:[0.026,0.034,0.037,0.037,0.035,0.03,0.022,0.009,0.003],wagF:11,wagA:0.05,sitWrap:0,wrapR:0.1},
tailcol:function(u,sn,o,C){return c3Mix(C.red,C.ura,sn<0.1?c3Sm((0.1-sn)/0.5):0);},
fur:{body:1,legs:0.5,head:0.8,tail:1.8}
};
function dog3(ctx,proj,O,o,L){var p={},k;for(k in o)p[k]=o[k];quad3(ctx,proj,O,p,L,DOG3);}
// The sika deer: long-legged, chestnut and spotted in summer, grey-brown in winter, a white rump; the stag carries antlers.
var DEER3={mapl:function(o,C,fore,sd){var al=Math.max(0,Math.round((1-C.w*2)*9)/10);if(al<=0.05&&fore)return null;return c3SkinMap('sikal'+al+(fore?'f':'h'+sd),0,11,function(c,S,X,Y){if(!fore){c.fillStyle='rgba('+C.white.join(',')+',0.92)';c.beginPath();c.ellipse(X(6.42),Y(sd<0?0:3.1416),0.125*S/11*1.1,0.0075/0.11*S,0,0,6.2832);c.fill();}if(al<=0.05)return;var P=fore?[[0.8,-0.3],[1.05,0.35],[1.4,-0.1],[1.75,0.4],[2.0,-0.25]]:[[0.35,0.55],[0.5,0.0],[0.62,-0.55],[0.85,0.35],[0.95,-0.2],[1.1,0.75],[1.2,-0.62],[1.3,0.12],[1.55,0.5],[1.62,-0.25],[1.85,0.15],[1.95,0.72],[2.2,-0.1],[2.3,0.4],[2.55,0.15]];c.fillStyle='rgba('+C.white.join(',')+','+al+')';P.forEach(function(q,k){[0,1].forEach(function(side){var h=c3Hash(k*13+side*7+(fore?3:90)),an=(fore?q[1]*0.95:q[1]*0.8-0.1)+(h-0.5)*0.16,a2=side?3.1416-an:an,r=0.0085+0.0025*h,ln=0.105;c.beginPath();c.ellipse(X(q[0]+(c3Hash(k*31+side)-0.5)*0.12),Y(a2),r*S/11/ln*1.1,r*S/(fore?0.36:0.5),0,0,6.2832);c.fill();});});});},
map:function(o,C){var al=Math.round((1-C.w*2)*9)/10;if(al<=0.05)return null;return c3SkinMap('sika'+al,-0.43,0.396,function(c,S,X,Y){var row,k;c.fillStyle='rgba('+C.white.join(',')+','+al+')';for(row=0;row<6;row++)for(k=0;k<13;k++)[1,-1].forEach(function(sd){var h1=c3Hash(k*31+row*7+(sd>0?0:500)),h2=c3Hash(k*17+row*13+(sd>0?900:77)),h3=c3Hash(k*5+row*29+(sd>0?40:333));if(row>3&&h3<0.35)return;var f=-0.33+k*0.052+(row%2)*0.026+(h1-0.5)*0.03;if(f>0.185)return;var an=0.02+row*0.27+(h2-0.5)*0.14,r=(0.0088+0.004*h3)*(row>3?0.8:1),a2=sd>0?an:3.1416-an;c.beginPath();c.ellipse(X(f),Y(a2),r*1.25*S/0.826,r*S/0.76,0.1,0,6.2832);c.fill();});});},
hnmaxB:24,hfineB:4.2,hsub:2,hk:1.2,hoof:1,
G:(function(){var g=q3G(2.2);g.walk={b:0.66,off:[0.75,0.25,0,0.5],lift:0.12};g.bound={b:0.3,off:[0.3,0.26,0,0.04],lift:0.2};return g;})(),strideMax:2.0,stride:0.8,furMin:70,zl:0.03,bob:0.008,belly:0.43,loafY:0.02,crouchK:0.1,sitDrop:0.3,sitPitch:0.3,bowPitch:0.3,bowDrop:0,farK:0.8,furA:0.7,
C:function(o,L){var w=o.coatK===undefined?0.5:o.coatK,k=o.hind?0.9:1;return{w:w,k:k,fat:1,neck:1+(o.rut||0)*0.22,coat:c3Mix([190,132,72],[104,90,76],w),nk:c3Mix([168,148,124],[100,90,80],w),dor:c3Mix([84,48,30],[58,50,46],w),belly:[208,190,162],white:[242,238,228],blk:[34,28,26],leg:c3Mix([146,98,64],[104,90,78],w),nose:[30,24,24],earIn:[238,220,204],earDeep:[150,104,92],earEdge:[74,56,46],eyeRim:[26,18,16],iris:[52,34,24],irisEdge:[30,20,14],irisR:[[0.93,[30,20,15]],[0.8,[44,29,20]],[0.5,[32,21,15]]],shine:[238,156,72],bone:o.velvet?[136,104,84]:[216,198,164]};},
T:[[-0.428,0.672,0.606,0.02],[-0.402,0.704,0.556,0.07],[-0.32,0.718,0.488,0.1],[-0.2,0.72,0.456,0.11],[-0.06,0.72,0.445,0.115],[0.08,0.725,0.43,0.115],[0.18,0.735,0.414,0.106],[0.235,0.705,0.42,0.09],[0.266,0.668,0.446,0.068],[0.288,0.63,0.49,0.04],[0.297,0.59,0.53,0.012]],
tcol:function(f,sn,cs,o,C){var c=C.coat;if(sn>0.72)c=c3Mix(c,C.dor,c3Sm((sn-0.72)/0.2)*0.85);if(sn<-0.3)c=c3Mix(c,C.belly,c3Sm((-sn-0.3)/0.45));
if(f<-0.35){var rp=c3Sm((-0.35-f)/0.04)*c3Sm((0.75-Math.abs(sn-0.05))/0.3);c=c3Mix(c,C.white,rp);if(sn>0.62)c=c3Mix(c,C.blk,0.7*c3Sm((sn-0.62)/0.12)*c3Sm((-0.35-f)/0.03));}return c;},
hip:[-0.314,0.612,0.066],sho:[0.25,0.585,0.074],jl:0.8,
hind:{l1:0.21,l2:0.25,pn:0.21,f0:-0.07,sitF:0.2,tk:[-0.16,0.2],pdx:-0.07,toe:0.03,pw:0.018,rootUp:0.036,rootF:0.012,rootZ:0.62,fill:[[0.012,0.012,0.05],[0.036,0.034,0.12],[0.016,0.016,0.12]],fan:[0.3,0.62,0.92],R:{root:[0.03,0.082],top:[0.058,0.108],mid:[0.05,0.092],kn:[0.035,0.054],sh:0.021,ho:0.0195,ca:0.0145}},
fore:{l1:0.17,l2:0.21,pn:0.2,f0:-0.038,sitF:0.03,bowF:0.25,tk:[0.06,0.2],toe:0.03,pw:0.018,rootUp:0.085,rootF:-0.075,fold:1.3,rootZ:0.72,R:{root:[0.02,0.06],top:[0.044,0.078],mid:[0.038,0.06],kn:[0.0255,0.034],sh:0.0185,ho:0.018,ca:0.014}},
lcol:function(fore,dn,sn,o,C){if(dn>0.9&&!C.gl9)return C.blk;var c=c3Mix(c3Mix(C.coat,C.leg,c3Sm((dn-0.1)/0.35)),C.belly,sn<0&&dn>0.12?0.4*c3Sm(-sn/0.7)*c3Sm((dn-0.12)/0.12):0);if(!fore&&dn<0.3&&sn<-0.6)c=c3Mix(c,C.white,c3Sm((-sn-0.6)/0.3)*(1-c3Sm((dn-0.09)/0.12)));return c;},
nb:[0.335,0.69],nk:{back:0.1,down:0.1,hb:0.06,top:[0.0,-0.048],set:0.03,gr:[0.04,-0.08,0.1,0.1],R:[[0.108,0.12,0.14],[0.094,0.092,0.124],[0.08,0.086,0.1],[0.064,0.068,0.074]]},hd0:[0.1,0.285],hd1:[0.37,-0.455],hdUp:0.5,sitHead:0,loafHead:0,tilt0:0.3,tiltK:1.0,
HS:[[-0.026,0.004,0.048,0.05,0.048],[0.0,0.01,0.059,0.062,0.057],[0.04,0.008,0.064,0.062,0.067],[0.08,0.0,0.058,0.051,0.065],[0.1063,-0.011,0.046,0.041,0.054],[0.1318,-0.021,0.039,0.035,0.044],[0.1556,-0.03,0.036,0.032,0.038],[0.1734,-0.036,0.034,0.03,0.033],[0.1828,-0.039,0.027,0.024,0.025],[0.1866,-0.04,0.008,0.007,0.007]],
ncol:function(v,sn,cs,o,C){var up=c3Sm((0.9-v)/0.6),c=c3Mix(C.coat,C.nk,0.5*up);if(sn<-0.25)c=c3Mix(c,C.belly,c3Sm((-sn-0.25)/0.6)*(0.1+0.68*c3Sm((0.72-v)/0.34)));if(sn>0.6)c=c3Mix(c,C.dor,c3Sm((sn-0.62-0.14*up)/0.22)*(0.85-0.2*up));if(o.rut)c=c3Mix(c,[82,60,42],o.rut*(0.34+0.42*c3Sm((0.55-sn)/0.95))*c3Sm((0.98-v)/0.42)*(1-0.55*c3Sm((0.42-v)/0.17)));return c;},
hcol:function(v,sn,cs,o,C){var ac=Math.abs(cs),c=c3Mix(c3Mix(C.coat,C.nk,0.55),C.dor,(0.5-0.12*c3Sm(v/0.2))*c3Sm((sn-0.72+0.3*c3Sm((v-0.2)/0.2))/0.24)*(1-c3Sm((v-0.62)/0.14)));   // (darker down its brow and the bridge of its nose)
if(1)c=c3Mix(c,C.dor,0.62*c3Sm((sn-0.35)/0.35)*(1-c3Sm((v-0.04)/0.2)));if(sn<-0.2)c=c3Mix(c,C.belly,c3Sm((-sn-0.2)/0.4)*c3Sm((v-0.1)/0.12));   // (pale under the jaw)
c=c3Mix(c,C.belly,0.6*c3Sm((v-0.15)/0.06)*(1-c3Sm((v-0.37)/0.08))*c3Sm((ac-0.4)/0.25)*c3Sm((sn-0.05)/0.25)*(1-c3Sm((sn-0.88)/0.1)));   // (a paler ring about its eye)
c=c3Mix(c,C.white,0.85*c3Sm((v-0.58)/0.08)*c3Sm((0.35-sn)/0.5));if(sn<-0.35&&v>0.55)c=c3Mix(c,C.white,0.9*c3Sm((v-0.55)/0.1));   // (white round its muzzle behind the nose, and its chin)
if(v>0.72)c=c3Mix(c,C.blk,0.94*c3Sm((v-0.72)/0.05)*c3Sm((sn+0.38)/0.2));   // (its nose: black over the whole blunt end of the muzzle, down to the lip)
return c;},

ear:{base:[-0.03,0.026,0.044],tip:[-0.098,0.112,0.134],w:0.036,th:0.015,stalk:0.5,belly:1.06,mid:0.8,round:0.006,lay:0.05,face:[0.6,0.64,0.48]},earBack:function(k,o,C){return c3Mix(C.coat,C.dor,0.3+0.1*k);},
earInCol:function(k,cs,o,C){var a=Math.abs(cs),d=Math.pow(1-a,1.3)*Math.max(0.3,1-0.1*k);return c3Mix(c3Mix(C.earIn,C.earDeep,0.9*d),C.earEdge,c3Sm((a-0.72)/0.22));},
eye:{c:[0.055,0.01],dir:[0.2,0.5,0.84],r:0.019,roll:0.8,h:0.74,slant:0,pw:0.7,pwN:0.9,ph2:0.5,rim:1.2,lid:0.24,lidR:1.1,hl:0.2,glow:0.14,shade:0.3,sock:0},
extra:function(M,HP,HD,o,C,E){
if(E.dp>150){var zf=-E.ZL*2.2;   // its face: the dark slit of the gland before each eye, the line of its mouth, its nostrils, the light on its wet nose
[1,-1].forEach(function(sd){var g1=E.hsurf(0.075,0.4,sd),g2=E.hsurf(M.gl?0.09:0.106,M.gl?0.44:0.5,sd);if(M.faces(g1,HD(0.2,0.3,0.9*sd))>0.1)M.line([g1,g2],M.gl?0.005:0.0034,[60,38,30],{a:M.gl?0.42:0.6,z:zf,min:0.5});
var q=[E.hsurf(0.1815,-0.95,sd),E.hsurf(0.1675,-0.72,sd),E.hsurf(0.1445,-0.66,sd),E.hsurf(0.1216,-0.7,sd)];if(M.faces(q[2],HD(0.1,-0.4,0.9*sd))>0)M.line(q,0.0022,[70,40,34],{a:0.7,z:zf,min:0.5});
var n1=E.hcast([0.1626,-0.037],[0.9,0.16,0.4],sd),n2=E.hcast([0.1626,-0.037],[0.78,0.3,0.55],sd);if(M.faces(n1,HD(0.9,0.1,0.4*sd))>0)M.line([n1,n2],0.0036,[6,5,5],{z:zf,min:0.5});});
if(o.hind&&!M.gl)[1,-1].forEach(function(sd){var fb=E.hsurf(0.012,1.05,sd);if(M.faces(fb,HD(0.3,0.9,0.3*sd))>0.1)M.dot(fb,0.0055,[40,30,26],{a:0.75,z:zf});});   // (the hind's pair of dark spots on her forehead)
var hl=E.hcast([0.1626,-0.037],[0.86,0.5,0],1);if(M.faces(hl,HD(0.8,0.5,0))>0.1)M.dot(hl,0.004,[226,226,232],{a:0.4,z:zf});}
if(!M.gl&&C.w<0.5&&E.dp>55){   // its summer spots, in rows along its sides and back
var al=(1-C.w*2)*0.9,row,k;
var NRW=E.dp>120?6:5;for(row=0;row<NRW;row++)for(k=0;k<13;k++)[1,-1].forEach(function(sd){var h1=c3Hash(k*31+row*7+(sd>0?0:500)),h2=c3Hash(k*17+row*13+(sd>0?900:77)),h3=c3Hash(k*5+row*29+(sd>0?40:333));
if(row>3&&h3<0.35)return;var f=-0.33+k*0.052+(row%2)*0.026+(h1-0.5)*0.03,an=0.02+row*0.27+(h2-0.5)*0.14,q=E.surf(f,sd>0?an:3.1416-an);
if(M.faces(q.p,q.n)>0.2)M.dot(q.p,(0.0085+0.004*h3)*(row>3?0.8:1),C.white,{a:al*(0.75+0.25*h1),z:-0.012*E.m0});});
}
if(E.dp>150&&!M.gl)E.legs.forEach(function(g){if(g.fore)return;   // the white tuft of hair over the gland on the outside of each hind leg, just below the hock
var a=[g.foot[0]-g.jt[0],g.foot[1]-g.jt[1],g.foot[2]-g.jt[2]],al=Math.hypot(a[0],a[1],a[2])||1;a=[a[0]/al,a[1]/al,a[2]/al];var w=[a[1],-a[0],0],wl=Math.hypot(w[0],w[1])||1;w=[w[0]/wl,w[1]/wl,0];
var rr=(g.R.ho+(g.R.ca-g.R.ho)*0.4)*1.08,c=[g.jt[0]+a[0]*al*0.2,g.jt[1]+a[1]*al*0.2,g.jt[2]+a[2]*al*0.2+g.sd*rr];if(M.faces(c,[0,0,g.sd])<0.15)return;
var q=[],k;for(k=0;k<10;k++){var t=k/10*6.2832,hl=0.012*Math.cos(t),hw=0.0065*Math.sin(t),zz=g.sd*(Math.sqrt(Math.max(0,rr*rr-hw*hw))-rr);q.push([c[0]+a[0]*hl+w[0]*hw,c[1]+a[1]*hl+w[1]*hw,c[2]+zz]);}
M.poly(q,C.white,{a:0.92,z:-E.ZL*1.4});});
if(M.gl&&o.antler&&!o.hind){[1,-1].forEach(function(sd){var AT9=function(q){return HP(0.008+(0.905*q[0]-0.426*q[1])/1.2,0.05+(0.426*q[0]+0.905*q[1])/1.2,(0.0265+q[2]/1.2)*sd);},dk=o.velvet?[112,86,68]:[92,70,50],pl=o.velvet?[134,106,86]:[228,214,186],
horn=function(P,R,s0,s1){M.loft(P.map(function(q,k){return{p:AT9(q),r:[R[k],R[k]*0.94],v:s0+(s1-s0)*k/(P.length-1)};}),0,function(k,sn,cs,v){var c=c3Mix(dk,pl,c3Sm((v-0.35)/0.6));return o.velvet?c:c3Mix(c,[60,46,34],0.3*(1-v)*(0.5+0.5*Math.sin(cs*9+k*2.3)));},{ref:HD(0.3,0,sd),fur:o.velvet?0.22:0,fd:1,mt:{gl:o.velvet?0.15:0.42,sp:o.velvet?0.05:0.25}});};
horn([[0.002,-0.012,-0.002],[0,0.002,0],[-0.002,0.012,0.003],[-0.022,0.056,0.022],[-0.066,0.122,0.052],[-0.1,0.196,0.077],[-0.112,0.272,0.09],[-0.096,0.35,0.09],[-0.068,0.414,0.08],[-0.062,0.424,0.078]],[0.0135,0.0178,0.0142,0.0122,0.0112,0.0104,0.0092,0.0072,0.0036,0.0012],0,1);
horn([[-0.008,0.026,0.008],[0.014,0.041,0.014],[0.04,0.064,0.02],[0.056,0.098,0.023],[0.058,0.106,0.023]],[0.0082,0.0082,0.0068,0.0034,0.001],0.2,1);
horn([[-0.094,0.18,0.072],[-0.07,0.2,0.08],[-0.036,0.232,0.087],[-0.014,0.276,0.088],[-0.011,0.285,0.088]],[0.008,0.0076,0.0063,0.0032,0.001],0.4,1);
horn([[-0.11,0.284,0.09],[-0.128,0.312,0.082],[-0.143,0.35,0.068],[-0.148,0.386,0.056],[-0.148,0.394,0.054]],[0.0072,0.0066,0.0054,0.0028,0.001],0.55,1);});}
else if(o.antler&&!o.hind)[1,-1].forEach(function(sd){   // the antlers: a beam swept up and back, then forward, with its tines
var B=[[0.022,0.045,0.026],[0.0108,0.117,0.042],[-0.0196,0.205,0.0692],[-0.0396,0.297,0.0812],[-0.0156,0.377,0.0708]],r=[0.012,0.011,0.0095,0.008,0.0055,0.002],i;
for(i=1;i<B.length;i++)M.cap(HP(B[i-1][0],B[i-1][1],B[i-1][2]*sd),HP(B[i][0],B[i][1],B[i][2]*sd),r[i-1],r[i],C.bone,{bare:1,tube:r[i-1],hi:1.25,lo:0.62,z:-E.ZL});
[[1,[0.0523,0.1861,0.0516],0.008],[2,[0.0404,0.289,0.0996],0.007],[3,[-0.1036,0.369,0.0972],0.0065]].forEach(function(q){M.cap(HP(B[q[0]][0],B[q[0]][1],B[q[0]][2]*sd),HP(q[1][0],q[1][1],q[1][2]*sd),q[2],0.002,C.bone,{bare:1,tube:q[2],hi:1.25,lo:0.62,z:-E.ZL});});
});
if(o.mouth){if(M.gl)M.loft([[0.112,-0.046,0.02],[0.135,-0.052,0.019],[0.155,-0.056,0.015],[0.168,-0.057,0.009]].map(function(q,k){return{p:HP(q[0],q[1]-0.016*o.mouth*(k+1)/4,0),r:[q[2]*1.15,q[2]],ref:HD(0,1,0)};}),0,function(){return c3Mix(C.white,C.belly,0.35);},{fur:0.25,fd:-1});else M.cap(HP(0.142,-0.058-0.012*o.mouth,0),HP(0.1742,-0.06-0.02*o.mouth,0),0.014,0.009,c3Mix(C.coat,C.blk,0.4),{bare:1});}
},
tail:{at:[-0.41,0.655],a0:-1.15,sway:0.03,curl:-0.05,seg:0.03,R:[0.02,0.027,0.022,0.008,0.002],wagF:8,wagA:0.02,sitWrap:0,wrapR:0.1},
tailcol:function(u,sn,o,C){return sn>0.3?c3Mix(C.dor,C.blk,0.4):C.white;},
fur:{body:0.8,legs:0.4,head:0.6,tail:1.4,neck:0.75},
neck2:{c:[0.33,0.6],cf:0.0,cu:-0.045,up:1.12,dn:-1.06,hup:0.5,r0:0.375,r1:0.37,yaw:0.52,occ:[-0.02,-0.012],T0:[0.19,0.733],T0g:[0.0,0.0],B0:[0.2,0.424],B0g:[0.0,0.0],end:[0.0,-0.004,0.054,0.05,0.046,-0.058],ta:[0.12,-0.12],ba:[-0.02,-0.02],tk:[0.85,0.7],bk:[0.6,0.7],Bp:[0.376,0.55,0.4,0,-0.03,-0.07],pa:[1.36,-0.95],te:[0.0,0.0],be:[0.0,0.0],w:[0.1,0.108,0.1,0.082,0.068,0.063,0.062],egg:0.1,lie:0,thr:0.5,rut:[0.42,0.062,0.22]}
};
function deer3(ctx,proj,O,o,L){
var p={},k;for(k in o)p[k]=o[k];
var h=o.head||{};if(h.neck!==undefined||h.ang!==undefined){var dd=Math.max(0,Math.min(1,((h.neck===undefined?-0.75:h.neck)+1.0)/1.9)),pt=0.12+0.78*dd;if(h.neck!==undefined&&h.neck<-1.0)pt=0.12+(h.neck+1.0)*0.25;p.head={pitch:pt,yaw:h.yaw||0};}
else if(o.head===undefined)p.head={pitch:0.12};
var up9=0;if(o.gait==='bound'&&o.amp){var pf=((o.ph||0)%1+1)%1,x9=pf>0.24&&pf<0.76?(pf-0.24)/0.52:0;up9=0.2*o.amp*4*x9*(1-x9)*(O.m||1);var c9=Math.cos((pf-0.28)*6.2832);p.rear=(c9>0?0.17:0.08)*o.amp*c9;}
if(o.flare)p.tailA=-1.15+o.flare*2.0;
quad3(ctx,proj,{x:O.x,y:O.y+up9,z:O.z,hx:O.hx,hz:O.hz,m:(O.m||1)*(o.hind?0.9:1)},p,L,DEER3);
}
// the top and bottom of a side outline (points [x, y] with y negative upward, as the flat painters kept them) at n stations along it
function c3Outline(poly,n){
var x0=1e9,x1=-1e9,i,k,out=[];poly.forEach(function(p){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];});
for(i=0;i<=n;i++){var f=x0+(x1-x0)*(0.02+0.96*i/n),tp=-1e9,bt=1e9;
for(k=0;k<poly.length;k++){var a=poly[k],b=poly[(k+1)%poly.length];if((a[0]-f)*(b[0]-f)>0||a[0]===b[0])continue;var u=(f-a[0])/(b[0]-a[0]),h=-(a[1]+(b[1]-a[1])*u);if(h>tp)tp=h;if(h<bt)bt=h;}
if(tp>-1e8)out.push([f,tp,Math.min(bt,tp-0.004)]);}
return out;
}
var HARE3={SIT:[[-0.225,-0.045],[-0.262,-0.13],[-0.215,-0.225],[-0.11,-0.292],[-0.01,-0.3],[0.085,-0.272],[0.148,-0.19],[0.125,-0.075],[0.0,-0.03],[-0.14,-0.022]],
UP:[[-0.17,-0.05],[-0.19,-0.14],[-0.15,-0.25],[-0.07,-0.33],[0.02,-0.37],[0.08,-0.34],[0.11,-0.26],[0.1,-0.15],[0.03,-0.07],[-0.1,-0.03]],
STR:[[-0.3,-0.215],[-0.29,-0.262],[-0.17,-0.294],[0.0,-0.3],[0.13,-0.291],[0.215,-0.27],[0.245,-0.235],[0.17,-0.203],[0.0,-0.193],[-0.19,-0.195]],
ARCH:[[-0.17,-0.1],[-0.215,-0.17],[-0.18,-0.255],[-0.075,-0.305],[0.035,-0.297],[0.125,-0.262],[0.175,-0.205],[0.15,-0.14],[0.03,-0.135],[-0.1,-0.1]]};
// The hare: white in the snow, brown at other seasons; long black-tipped ears, great hind feet.
// o: {t, ext (0 gathered .. 1 stretched in its leap), up (sitting upright), arch, lift, pitch, hindF, foreF (where its feet are: [along, -height]), hindT, foreFlex, hindH, ears (0 up .. 1 laid back), head:{pitch,yaw}, sniff, blink, brown}
function hare3(ctx,proj,O,o,L){
var m0=O.m||1,mix=c3Mix,sm=c3Sm,t=o.t||0,i,cl=function(v){return v<0?0:v>1?1:v;},lp=function(a,b,u){return a+(b-a)*u;};
var e=cl(o.ext||0),up=cl(o.up||0),ar=cl(o.arch||0),br=Math.sin(t*2.6)*0.003*(1-e),th=o.hindT!==undefined?o.hindT:0,fx=o.foreFlex||0,hH=o.hindH||0,hf=o.hindF||[-0.055,0],ff=o.foreF||[0.098,0];
var M=c3Make(proj,{x:O.x,y:O.y,z:O.z,hx:O.hx,hz:O.hz,m:m0,pitch:-(o.pitch||0),pv:[0,0]},ctx),dp=(M.dp*=L.lod?((M.gl=0),0.45):1),FUR=(M.gl||dp>110)&&!L.lod?1:0,ZL=0.014*m0;
var C=o.brown?{coat:[154,122,90],back:[112,88,66],belly:[224,212,192],shade:[120,100,86],tip:[30,26,30],inner:[214,176,160],eye:[64,40,24],nose:[150,110,104],scut:[236,228,214]}:{coat:[246,244,240],back:[226,222,216],belly:[250,250,252],shade:[196,204,220],tip:[30,26,30],inner:[214,168,150],deep:[176,116,96],eye:[46,28,18],nose:[196,150,150],scut:[252,252,252]};
var c0=M.W(0,0.15,0),cF=M.W(0.1,0.15,0),cS=M.W(0,0.15,0.1),cs0=cS.d<c0.d?1:-1;
var base=HARE3.SIT.map(function(q,k){var a=[lp(q[0],HARE3.UP[k][0],up),lp(q[1],HARE3.UP[k][1],up)];a=[lp(a[0],HARE3.STR[k][0],e),lp(a[1],HARE3.STR[k][1],e)];a=[lp(a[0],HARE3.ARCH[k][0],ar),lp(a[1],HARE3.ARCH[k][1],ar)];return[a[0],a[1]-(k>=2&&k<=5?br:0)];});
var SEC=c3Outline(base,9),nS=SEC.length;
var Tw=SEC.map(function(q,k){var hh=(q[1]-q[2])/2,u=k/(nS-1);return{p:[q[0],(q[1]+q[2])/2,0],r:[Math.min(0.08-0.028*e-0.014*up-0.01*ar,hh*(0.66-0.1*up))*Math.sin(Math.PI*(0.08+0.84*u))+0.004,hh],v:u};});
var HT=M.shape(Tw,{fur:FUR*1.2,fd:-1,nmin:12,nmax:18,fine:dp<150?7.2:5.5}),J=c3Join(M,HT,ZL),LATER=[];   // (every part is made ready first, then painted: each is cut off cleanly where it runs into another)
function inT0(f,u,s){for(var k=1;k<Tw.length;k++){var a=Tw[k-1],b=Tw[k];if(f<a.p[0]||f>b.p[0])continue;var w=(f-a.p[0])/(b.p[0]-a.p[0]||1e-6),cy=lp(a.p[1],b.p[1],w),rw=lp(a.r[0],b.r[0],w),rh=lp(a.r[1],b.r[1],w),dn=(u-cy)/rh,ds=s/rw;return dn*dn+ds*ds<0.9;}return false;}
var hip=[lp(lp(lp(-0.12,-0.1,up),-0.16,e),-0.115,ar),-lp(lp(lp(-0.172,-0.14,up),-0.23,e),-0.2,ar)],sh=[lp(lp(lp(0.07,0.06,up),0.13,e),0.11,ar),-lp(lp(lp(-0.17,-0.25,up),-0.24,e),-0.215,ar)];
[1,-1].forEach(function(sd){
var far=sd*cs0<0?0.86:1,z=0.034*sd,sit=1-cl(th*3),tS=1-0.32*e;
// the hind leg: a great round haunch, a short shin, the long foot laid along the ground (or trailed behind it in the leap)
var h0=[hip[0],hip[1]-0.02,z],bx=hf[0],by=-hf[1]+0.02*sit,air=cl(-hf[1]/0.04),wz=Math.max(th,air);
// The leg is a chain of three: thigh, shin, foot. Sitting, the foot lies flat and the rest follows from it. Thrusting or in the air, it is folded as a Z:
// the thigh forward of the line from hip to toes, the shin back from the knee, the foot again the way the thigh goes. A Z cannot pass through itself:
// stretched far behind it opens almost straight, all three parts trailing one way; drawn up beneath the body it closes, the knee forward, the heel back, the toes forward.
// (Where the toes are asked to be nearer the hip than a folded leg can bring them, or further than it can reach, they are put as near to that as the leg allows.)
var ddx=bx-h0[0],ddy=by-h0[1],DD=Math.hypot(ddx,ddy)||1e-6,Dc=Math.max(0.172,Math.min(0.36,DD));if(wz>0&&Dc!==DD){var kq=lp(1,Dc/DD,wz);bx=h0[0]+ddx*kq;by=h0[1]+ddy*kq;ddx=bx-h0[0];ddy=by-h0[1];DD=Math.hypot(ddx,ddy)||1e-6;}
var phi=Math.atan2(ddy,ddx);if(phi>0.5)phi-=6.2832;var AAz=0.255,alZ=Math.min(0.1,phi+Math.acos(Math.max(-1,Math.min(1,(AAz*AAz+DD*DD-0.0121)/(2*AAz*DD))))),gam=wz*alZ;
var tf=[bx,by,z*1.3],heel=[bx-0.135*Math.cos(gam),by-0.135*Math.sin(gam)+0.004*sit+hH*(1-wz),z*1.25];
var kdx=heel[0]-h0[0],kdy=heel[1]-h0[1],kd=Math.hypot(kdx,kdy)||1e-6,kdd=Math.max(0.012,Math.min(0.2298,kd)),ka=(0.0144-0.0121+kdd*kdd)/(2*kdd),kh=Math.sqrt(Math.max(0,0.0144-ka*ka)),kn=[h0[0]+kdx/kd*ka-kdy/kd*kh,h0[1]+kdy/kd*ka+kdx/kd*kh,z*lp(1.08,1.3,e)];   // (the knee: always to the fore of the line from hip to heel)
var ta=gam*air,toe=[tf[0]+0.068*Math.cos(ta),tf[1]+0.068*Math.sin(ta)-0.003*sit,z*1.3],td=[toe[0]-tf[0],toe[1]-tf[1]],tl=Math.hypot(td[0],td[1])||1;
// It is built of three parts, as the leg itself is: the thigh, a full rounded mass against its side; the shin, slimmer, folded beneath it when it sits; and the foot, long, broad and flat, round at heel and toe.
// (One skin swept through all three would crease like a string of sausages where the leg folds sharp at knee and heel.)
function rfd(a,b){return[-(b[1]-a[1]),b[0]-a[0],0];}   // (a direction across a part within the plane it moves in: its skin's breadth is then always measured from side to side)
var hc=mix(C.coat,C.shade,0.12),FC=o.brown?mix(C.coat,C.belly,0.3):mix(C.coat,[170,160,146],0.42);   // (FC: its feet, the fur on them a little soiled)
var SM=dp<150,TQ=[{p:[hip[0]+0.022,hip[1]+0.016,z*0.42],r:[0.03,0.046*tS]},{p:[h0[0],h0[1],h0[2]*lp(0.55,0.85,e)],r:[0.046*tS,0.074*tS]},{p:[lp(h0[0],kn[0],0.52),lp(h0[1],kn[1],0.52),lp(h0[2]*lp(0.7,0.9,e),kn[2],0.52)],r:[0.043*tS,0.066*tS*(1-0.2*e)]},{p:kn,r:[lp(0.027,0.032,e),lp(0.031,0.038,e)]}];if(SM)TQ.splice(2,1);
var Ht=J.add(M.root(M.shape(TQ,{fur:FUR,fd:1,k:far,z:-ZL,nmin:8,nmax:22,fine:3.8,submin:2,nocap0:SM,ref0:rfd(h0,kn)}),99));   // (closed at both ends: a whole rounded mass, sunk into its side)
var Hk=J.add(M.root(M.shape(SM?[{p:mix(kn,heel,-0.05),r:[0.025,0.031]},{p:heel,r:[0.0195,0.0235]}]:[{p:mix(kn,heel,-0.05),r:[0.025,0.031]},{p:mix(kn,heel,0.45),r:[0.022,0.027]},{p:heel,r:[0.0195,0.0235]}],{fur:FUR,fd:1,k:far,z:-ZL*1.05,nmin:8,nmax:16,fine:4.2,submin:2,open:SM,ref0:rfd(kn,heel)}),99));
var fu=[(tf[0]-heel[0]),(tf[1]-heel[1])],ful=Math.hypot(fu[0],fu[1])||1;
var FQ=[{p:[heel[0]-fu[0]/ful*0.006,heel[1]-fu[1]/ful*0.006,heel[2]],r:[0.019,0.019]},{p:mix(heel,tf,0.32),r:[0.0235,0.021]},{p:mix(heel,tf,0.7),r:[0.025,0.0205]},{p:tf,r:[0.025,0.0195]},{p:toe,r:[0.0225,0.0165]},{p:[toe[0]+td[0]/tl*0.013,toe[1]+td[1]/tl*0.013-0.002*sit,toe[2]],r:[0.016,0.011]}];if(SM){FQ.splice(5,1);FQ.splice(1,1);}
var Hfo=J.add(M.root(M.shape(FQ,{fur:FUR*1.3,fd:1,k:far,z:-ZL*1.1,nmin:8,nmax:16,fine:4.2,submin:2,ref0:rfd(heel,tf)}),99));
LATER.push(function(){M.loft(Ht,0,function(){return hc;},J.limb(Ht));M.loft(Hk,0,function(){return hc;},J.limb(Hk));M.loft(Hfo,0,function(k,sn){return sn<-0.3?mix(FC,C.shade,0.3):FC;},J.limb(Hfo));});
if(dp>170&&gam>-0.5){var tw=0.025;[-0.42,0,0.42].forEach(function(j){var zz=j*tw*0.8,q3=[[0.78,0.0205],[1,0.0195]].map(function(w){var p=mix(heel,tf,w[0]);return[p[0],p[1]+w[1]*Math.sqrt(Math.max(0.05,1-zz*zz/(tw*tw)))*1.05,p[2]+zz];});q3.push([toe[0]+0.002,toe[1]+0.0165*0.9,toe[2]+zz*0.9]);q3.push([toe[0]+0.014,toe[1]+0.004,toe[2]+zz*0.8]);
M.line(q3,0.0018,o.brown?[70,50,40]:[120,108,100],{a:0.5,z:-ZL*1.7,min:0.4});});}   // (its toes)
// the foreleg
var ft=[ff[0],-ff[1]+0.018,z*0.8],el=[lp(sh[0],ft[0],0.5)-0.02-fx*0.03,lp(sh[1],ft[1],0.5)-fx*0.02,z*0.85],wr=mix(el,ft,0.78),pw=[ft[0]+0.014,ft[1]-0.004,ft[2]];
var pw2=[ft[0]+0.03,ft[1]-0.004,ft[2]];
var Hf=J.add(M.root(M.shape([{p:[sh[0],sh[1]+0.012,z*0.5],r:[0.015,0.02]},{p:mix([sh[0],sh[1],z*0.8],el,0.5),r:[0.03,0.04]},{p:el,r:[0.026,0.032]},{p:wr,r:[0.0215,0.0235]},{p:ft,r:[0.0225,0.02]},{p:mix(ft,pw2,0.55),r:[0.0235,0.0175]},{p:pw2,r:[0.02,0.014]}],{fur:FUR*1.1,fd:1,k:far,z:-ZL,nmin:8,nmax:14,fine:5,submin:2,nocap0:1,ref0:[1,0.9,0]}),3));
LATER.push(function(){M.loft(Hf,0,function(k,sn){return k>3?mix(mix(C.coat,C.shade,0.1),FC,0.5):mix(C.coat,C.shade,0.1);},J.limb(Hf));});
if(dp>170){[-0.4,0,0.4].forEach(function(j){var zz=j*0.0235*0.8,pm=mix(ft,pw2,0.55);M.line([[pm[0],pm[1]+0.0175*Math.sqrt(1-j*j*0.64)*1.05,pm[2]+zz],[pw2[0],pw2[1]+0.014*0.95,pw2[2]+zz*0.9],[pw2[0]+0.011,pw2[1]+0.003,pw2[2]+zz*0.8]],0.0017,o.brown?[70,50,40]:[120,108,100],{a:0.5,z:-ZL*1.7,min:0.4});});}   // (the toes of its forefoot)
});
// its scut
var sc=[base[1][0]+0.004-e*0.008,-base[1][1]+0.01+e*0.004,0];
var Hs=J.add(M.root(M.shape([{p:[sc[0]+0.035,sc[1]-0.006,0],r:[0.014,0.014]},{p:sc,r:[0.032,0.03]},{p:[sc[0]-0.024,sc[1]+0.006,0],r:[0.024,0.022]},{p:[sc[0]-0.04,sc[1]+0.01,0],r:[0.004,0.004]}],{fur:FUR*1.6,fd:1,nmin:8,nocap0:1}),3));
LATER.push(function(){M.loft(Hs,0,function(k,sn){return sn>0.5&&o.brown?mix(C.scut,C.tip,0.5):C.scut;},J.limb(Hs));});
// the neck and the head
var hd=o.head||{},hp=hd.pitch||0,yw=cl(hd.yaw||0),psi=Math.max(-1.45,Math.min(1.45,Math.atan2(-(cS.d-c0.d),-(cF.d-c0.d))))*yw*yw*(3-2*yw);
var Hc=[lp(lp(lp(0.15,0.12,up),0.25,e),0.205,ar)+0.02*hp,-lp(lp(lp(-0.298,-0.36,up),-0.31,e),-0.285,ar)+br-0.11*hp],nb=[sh[0]-0.03,sh[1]+0.005,0],dxh=Hc[0]-nb[0],cf=Math.cos(psi),sf=Math.sin(psi),H=[nb[0]+dxh*cf,Hc[1],dxh*sf],mt=-(0.1+hp*0.9+0.25*up),cm=Math.cos(mt),sm2=Math.sin(mt);
function HP(a,b,c){var f2=a*cm-b*sm2,u2=a*sm2+b*cm;return[H[0]+f2*cf-c*sf,H[1]+u2,H[2]+f2*sf+c*cf];}
function HD(a,b,c){var q=HP(a,b,c),z=HP(0,0,0);return[q[0]-z[0],q[1]-z[1],q[2]-z[2]];}
var HS=[[-0.036,0.003,0.036,0.038,0.034],[-0.01,0.006,0.047,0.046,0.04],[0.02,0.004,0.046,0.043,0.039],[0.047,-0.005,0.039,0.035,0.035],[0.066,-0.013,0.031,0.027,0.029],[0.081,-0.019,0.024,0.02,0.022],[0.0885,-0.021,0.012,0.01,0.011]],HB=HP(-0.054,-0.01,0);
var NH=[{p:[nb[0]-0.04,nb[1]-0.04,0],r:[0.034,0.036,0.04],v:-1},{p:nb,r:[0.05,0.054,0.06],v:-0.7},{p:mix(nb,HB,0.55),r:[0.047,0.048,0.054],v:-0.4},{p:HB,r:[0.04,0.04,0.042],v:-0.2,ref:HD(0,1,0)}].concat(HS.map(function(q,k){return{p:HP(q[0],q[1],0),r:[q[2],q[3],q[4]],v:k/(HS.length-1),ref:HD(0,1,0)};}));
var HN=J.add(M.root(M.shape(NH,{fur:FUR,fd:-1,z:-ZL*1.1,nmin:12,nmax:18,fine:5,nocap0:1,ref0:[-0.6,0.8,0]}),5));
LATER.push(function(){M.loft(HN,0,function(k,sn,cs,v){var c=C.coat;if(sn>0.5)c=mix(c,C.back,0.5);if(sn<-0.3)c=mix(c,C.belly,sm((-sn-0.3)/0.4));if(!M.gl&&v>0.9)c=mix(c,C.nose,0.7);if(M.gl){if(v>0.9&&sn>-0.4)c=mix(c,C.nose,0.6*sm((v-0.9)/0.08));if(v>0.1&&v<0.55)c=mix(c,C.belly,0.4*sm((Math.abs(cs)-0.55)/0.3)*(1-sm((sn-0.75)/0.15))*sm((sn+0.1)/0.3));}return c;},(function(q){if(M.gl)q.fk=function(k,sn,cs,v){return v<0?1:1-0.72*sm((v-0.3)/0.5);};return q;})(J.limb(HN)));});
var ek=o.ears===undefined?0.15:cl(o.ears),ea=1.35-1.2*ek,open=o.blink===undefined||o.blink>0.35;
[1,-1].forEach(function(sd){
// the ear: long, a narrow cup, black at its tip; upright when it listens, laid along its back when it runs or hides
var ed=[-Math.cos(ea),Math.sin(ea)],eb=[-0.02,0.034,0.024*sd],fl2=Math.sin(t*1.9+sd)*0.005,P4=[0,0.3,0.68,1].map(function(u){return HP(eb[0]+ed[0]*0.112*u,eb[1]+ed[1]*0.112*u,eb[2]+(0.012+0.02*(1-ek))*u*sd+fl2*u);});
M.loft([{p:P4[0],r:[0.014,0.009]},{p:P4[1],r:[0.0235,0.0095]},{p:P4[2],r:[0.0225,0.0075]},{p:P4[3],r:[0.009,0.004]}],0,function(k,sn,cs){var ac=Math.abs(cs);if(k>2.72)return mix(C.tip,C.coat,sn>0.1?0.2:0);return sn>0.1?mix(mix(C.inner,C.deep||C.inner,0.6*(1-ac)),C.coat,sm((ac-0.6)/0.3)):mix(C.coat,C.back,0.6);},{ref:HD(0.55*ed[1]+0.1,0.55*ed[0],0.82*sd),fur:FUR*0.4,fd:1,z:-ZL*1.3,nmin:8,submin:2,nocap0:1,hide:function(x,y,z){return M.inside(HN,x,y,z,1,true);}});
// the eye: big, round, high on the side of the head; a dark brown iris round a round black pupil, a black rim of lid (a pink-brown fold at its front corner), and a point of light
var EB=0.02,EZ=0.0405,ep=HP(0.02,EB,0.039*sd);
var fe=M.faces(ep,HD(0.2,0.2,sd)),kc=Math.min(1,fe/0.55);if(fe>0.1){var zb=-ZL*2.2,NE=dp>150?16:10,EY=function(r,r2,ox,oy){var q=[];ox=ox||0;oy=oy||0;for(var k=0;k<NE;k++){var an=k/NE*6.2832,a=ox+r*Math.cos(an),b=oy+r2*Math.sin(an);q.push(HP(0.02+a,EB+b,(EZ-a*0.3-b*b*23)*sd));}return q;};
if(M.gl){var un=function(v){var l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l];},n9=un(HD(0.29,0.16,0.95*sd)),c9=HP(0.012,EB-0.006,0),lo9=0,hi9=0.1,k9,m9;for(k9=0;k9<12;k9++){m9=(lo9+hi9)/2;if(M.inside(HN,c9[0]+n9[0]*m9,c9[1]+n9[1]*m9,c9[2]+n9[2]*m9,1,true))lo9=m9;else hi9=m9;}var e0=[c9[0]+n9[0]*lo9,c9[1]+n9[1]*lo9,c9[2]+n9[2]*lo9];(M.bare||(M.bare=[])).push({p:e0,r:0.032,k:0.14});}
if(M.gl){var u8=un(HD(1,0,-0.3*sd)),v8=[n9[1]*u8[2]-n9[2]*u8[1],n9[2]*u8[0]-n9[0]*u8[2],n9[0]*u8[1]-n9[1]*u8[0]],q8=[];for(k9=0;k9<18;k9++){var a8=k9/18*6.2832,ca8=0.0152*Math.cos(a8),sa8=(open?0.0136:0.002)*Math.sin(a8);q8.push([e0[0]+u8[0]*ca8+v8[0]*sa8+n9[0]*0.0003,e0[1]+u8[1]*ca8+v8[1]*sa8+n9[1]*0.0003,e0[2]+u8[2]*ca8+v8[2]*sa8+n9[2]*0.0003]);}M.poly(q8,o.brown?[44,30,24]:[34,26,26],{flat:1,z:-0.0006*m0});}else M.poly(EY(0.0142,open?0.0128:0.0026),o.brown?[52,38,30]:[30,24,24],{flat:1,z:zb});/* (shut, only the dark rims of its lids show, met in a line) */if(open&&M.gl){var u9=un(HD(1,0,-0.3*sd)),v9=[n9[1]*u9[2]-n9[2]*u9[1],n9[2]*u9[0]-n9[0]*u9[2],n9[0]*u9[1]-n9[1]*u9[0]];if(v9[1]<0)v9=[-v9[0],-v9[1],-v9[2]];M.eye({c:[e0[0]-n9[0]*0.0062,e0[1]-n9[1]*0.0062,e0[2]-n9[2]*0.0062],u:u9,v:v9,n:n9,rx:0.0138,ry:0.0124,rz:0.0104,kx:1,ky:0.9,ir:0.9,iris:o.brown?[150,98,48]:[96,58,34],pw:0.56,ph:0.6});}
else if(open){M.poly(EY(0.0122,0.0108),C.eye,{flat:1,z:zb*1.05});if(dp>150){M.poly(EY(0.0058,0.0064),[10,8,8],{flat:1,z:zb*1.06});M.poly(EY(0.0122,0.0108).slice(0,NE/2+1).concat(EY(0.0122,0.004).slice(0,NE/2+1).reverse()),[0,0,0],{flat:1,a:0.3,z:zb*1.07});M.line([HP(0.0315,EB-0.0065,(EZ-0.0044)*sd),HP(0.038,EB-0.0103,(EZ-0.0068)*sd),HP(0.0445,EB-0.0141,(EZ-0.0094)*sd)],0.0018,o.brown?[96,66,56]:[112,70,66],{a:0.7,z:zb*1.02,min:0.5});/* (the fleshy line from the front corner of the eye, running forward and down) */}/* (kc: seen edge-on, the points of light shrink with the eye and keep within it) */M.dot(HP(0.02+0.0035*kc,EB+0.005*kc,EZ*sd),0.0024*kc,[255,252,244],{z:zb*1.1,a:0.9});M.dot(HP(0.02-0.0035*kc,EB-0.004*kc,EZ*sd),0.0011*kc,[255,252,244],{z:zb*1.1,a:0.45});}}
});
LATER.forEach(function(f){f();});
M.loft(HT,0,function(k,sn,cs,u){var c=C.coat;if(sn>0.4)c=mix(c,C.back,sm((sn-0.4)/0.5)*0.8);if(sn<-0.35)c=mix(c,C.belly,sm((-sn-0.35)/0.4));if(M.gl&&u>0.8)c=mix(c,C.belly,sm((u-0.8)/0.12)*Math.max(sm((0.35-sn)/0.4),sm((u-0.87)/0.05))*0.8);if(!o.brown){var g=Math.sin(u*21+sn*5)*Math.sin(u*8.5-sn*6.5);if(g>0.25)c=mix(c,[206,206,212],0.5*(g-0.25)*(1-Math.abs(sn)));}return c;},(function(q){q.body=1;return q;})(J.trunk()));
if(dp>150&&M.faces(HP(0.088,-0.022,0),HD(1,0.1,0))>-0.15){   // its nose: a small cleft Y at the tip of its muzzle; its whiskers
var zn=-ZL*2.4,nc=o.brown?[92,62,56]:[176,120,124];
M.line([HP(0.0885,-0.0165,0.0055),HP(0.0905,-0.0222,0),HP(0.0885,-0.0165,-0.0055)],0.0014,nc,{a:0.9,z:zn,min:0.5});M.line([HP(0.0905,-0.0222,0),HP(0.088,-0.03,0)],0.0011,nc,{a:0.8,z:zn,min:0.5});
[1,-1].forEach(function(sd){for(var w=0;w<3;w++)M.line([HP(0.076,-0.022-w*0.0028,0.016*sd),HP(0.058-w*0.006,-0.02-w*0.011,0.092*sd)],0.0006,o.brown?[236,226,210]:[252,252,250],{a:0.6,min:0.45,z:zn});});}
c3Paint(ctx,M,{ls:L.ls,tint:L.tint,night:L.night,fur:1,furA:o.brown?0.9:0.5,zc:L.zc});
}
// A small bird: a songbird, the kingfisher, the swallow. Built from its kind's table (o.spec: sizes as parts of its length, its colours), perched or on the wing.
// o: {spec, kind, bv (how much larger than life it is shown), perched: t, pitch, crouch, fluff, head:{pitch,yaw}, tilt, cock (tail raised), wings (0..1 fluttered open), sing, blink;
//     on the wing: fly:1, ph (the beat of its wings), fold (0 open .. 1 wings shut to its sides), pitch, bank, glide}
function bird3(ctx,proj,O,o,L){
if(!L.lod&&!C3RAS&&BIRD4[o.kind]&&gl3Get()){var o9={},k9;for(k9 in o)o9[k9]=o[k9];o9.bv=o.bv||3.4;var O9={};for(k9 in O)O9[k9]=O[k9];O9.glMin=0;bird4(ctx,proj,O9,o9,L);return;}
var S=o.spec,U=S.L*(o.bv||3.4),kind=o.kind,fly=!!o.fly,mix=c3Mix,sm=c3Sm,t=o.t||0,i,cl=function(v){return v<0?0:v>1?1:v;};
var M=c3Make(proj,O,ctx),dp=(M.dp*=L.lod?((M.gl=0),0.45):1),m0=O.m||1,ZL=0.02*U*m0,fl=o.fluff?1.12:1,cr=cl(o.crouch||0);
var rx=U*S.rx*(fly?1.05:1),ry=U*S.ry*fl*(fly?0.85:1),hr=U*S.hr*(o.fluff?1.04:1),tl=fly?0:U*S.tars*(1-cr*0.5);
var pu=fly?-(o.pitch||0):-(S.pitch+(o.pitch||0)),c=Math.cos(pu),s=Math.sin(pu),hxl=-rx*(0.12+0.4*s),hyl=-ry*0.9,bc=fly?[0,0]:[-rx*s*0.3,tl-(hxl*s+hyl*c)];   // (its hip, the further back along its body the more upright it perches, stands just the leg's length over the perch)
var bk=fly?(o.bank||0):0,cb=Math.cos(bk),sb=Math.sin(bk);
function B(lx,ly,lz){var y1=ly*cb-(lz||0)*sb,z1=ly*sb+(lz||0)*cb;return[bc[0]+lx*c-y1*s,bc[1]+lx*s+y1*c,z1];}
function BD(lx,ly,lz){var y1=ly*cb-(lz||0)*sb,z1=ly*sb+(lz||0)*cb;return[lx*c-y1*s,lx*s+y1*c,z1];}
var c0=M.W(0,bc[1],0),cF=M.W(0.1,bc[1],0),cS=M.W(0,bc[1],0.1),cs0=cS.d<c0.d?1:-1;
var UP=S.up,UN=S.under,WG=S.wing,FLC=S.flight,TC=S.tailC,SW=kind==='tsubame',WO={hi:1.1,lo:0.6},yk=fly?0.3:1;
function wo(x){var q={hi:WO.hi,lo:WO.lo};if(x)for(var k in x)q[k]=x[k];return q;}
// the body: one skin from the root of the tail to the neck: full in the breast and belly, flatter along the back, drawn out to the rump, rising at the shoulders into the neck the head sits on
// (each section: its place along the body, how far it is set above the body's line, its half-width, its height above and below)
var BP=[[-1.0,0.2,0.2,0.16,0.2],[-0.78,0.11,0.56,0.42,0.56],[-0.4,0.02,0.88,0.74,0.92],[0.05,0,1,0.86,1.04],[0.45,0.06,0.96,0.88,1.0],[0.8,0.22,0.76,0.76,0.82]];
// the head: a skull of its own, turning on the top of the neck (which is the body's own skin, run up into it: so nape passes into back and throat into breast without a step); the bill drawn out of its face
var hd=o.head||{},yw=cl(Math.abs(hd.yaw||0)),psi=Math.max(-1.3,Math.min(1.3,Math.atan2(-(cS.d-c0.d),-(cF.d-c0.d))))*yw,hp=fly?pu*0.4:-((hd.pitch||0)+(o.tilt||0))+0.05+(o.sing?0.35*o.sing:0);
var HLn=S.headL||1,hcl=fly?[rx*1.0+hr*0.15,ry*0.14+hr*0.05]:[rx*0.98+hr*0.18,ry*0.4+hr*0.42],Hc=B(hcl[0],hcl[1]),ch=Math.cos(hp),sh=Math.sin(hp),cf=Math.cos(psi),sf=Math.sin(psi);
function HH(a,b,z){var f2=a*ch-b*sh,u2=a*sh+b*ch;return[Hc[0]+f2*cf-(z||0)*sf,Hc[1]+u2,Hc[2]+f2*sf+(z||0)*cf];}
var nk7=hr*0.82;
var HBd=M.shape(BP.map(function(q,k){return{p:B(q[0]*rx,q[1]*ry*yk),r:[q[2]*ry*0.96,q[3]*ry,q[4]*ry],v:q[0]};}).concat([{p:B(hcl[0]-hr*0.08,hcl[1]-hr*0.12),r:[nk7*0.97,nk7,nk7],v:1.1}]),wo({ref:BD(0,1,0),nmin:10}));
M.loft(HBd,0,function(k,sn,cs,f){
return(S.bodyC&&S.bodyC(f,sn,Math.abs(cs),S))||(sn>0.05?UP:mix(UP,UN,sm((0.05-sn)/0.35)));});
var bl=U*S.bill,bd=U*S.billD*0.5,bw=bd*(S.billW||0.9),crn=S.crown||1,bdr=(S.billDrop===undefined?0.14:S.billDrop)*hr,xb=0.97*hr*HLn;
var HSs=[[-0.95,0,0.42,0.42,0.4],[-0.55,0.01,0.85,0.83,0.8],[-0.05,0.02,0.97,1,0.95],[0.42,0,0.86,0.87,0.83],[0.76,-0.06,0.56,0.56,0.56]];
var HL=HSs.map(function(q){return{p:HH(q[0]*hr*HLn,q[1]*hr),r:[q[2]*hr,q[3]*hr*(q[0]>-0.6?crn:1),q[4]*hr],v:q[0]};}).concat([
{p:HH(xb,-bdr*0.8),r:[bw,bd,bd],v:1.4},{p:HH(xb+bl*0.35,-bdr*0.9),r:[bw*0.74,bd*0.76,bd*0.72],v:2},{p:HH(xb+bl*0.72,-bdr),r:[bw*0.42,bd*0.44,bd*0.4],v:2.5},{p:HH(xb+bl,-bdr*1.05),r:[bw*0.06,bd*0.06,bd*0.06],v:3}]);
M.loft(HL,0,function(k,sn,cs,a){
if(a>1.3)return o.sing&&sn<-0.2?[200,90,80]:(sn<-0.15&&S.billLo)||S.billC;
return(S.headC&&S.headC(a,sn,Math.abs(cs),S))||(sn>-0.35?UP:mix(UP,UN,sm((-0.35-sn)/0.25)));},wo({ref:[-sh*cf,ch,-sh*sf],nmin:10,z:-ZL,bis:3,hide:function(x,y,z){return M.inside(HBd,x,y,z,0.94);}}));   // (the skull's skin is cut off where it lies within the neck: a clean line where they meet)
// its eye, laid on the skin of its head (ringed in white for the white-eye, a dark line from it to the bill where its kind has one)
function hsec(a){for(var k=1;k<HSs.length-1&&HSs[k][0]<a;k++);var A=HSs[k-1],Bq=HSs[k],w=Math.max(0,Math.min(1,(a-A[0])/(Bq[0]-A[0])));return[(A[1]+(Bq[1]-A[1])*w)*hr,(A[2]+(Bq[2]-A[2])*w)*hr,(A[3]+(Bq[3]-A[3])*w)*hr*crn,(A[4]+(Bq[4]-A[4])*w)*hr];}
function hz(a,y){var q=hsec(a/(hr*HLn)),yy=y-q[0],rr=yy>=0?q[2]:q[3];return q[1]*Math.sqrt(Math.max(0.04,1-yy*yy/(rr*rr)))*1.02;}   // (how far out to its side the skin lies, at a along its head and y above its middle)
var open=o.blink===undefined||o.blink>0.35,ea=(S.eyeA||0.36)*hr*HLn,eu=(S.eyeU||0.13)*hr,er=hr*(S.eyeR||0.2),ne=dp>300?14:dp>90?10:7;
[1,-1].forEach(function(sd){var ez=hz(ea,eu),ep=HH(ea,eu,ez*sd);if(M.faces(ep,[cf*0.2-sf*sd,0.15,sf*0.2+cf*sd])<0.08)return;
var EY=function(r){var q=[];for(var k=0;k<ne;k++){var an=k/ne*6.2832,da=r*Math.cos(an),db=r*Math.sin(an);q.push(HH(ea+da,eu+db,hz(ea+da,eu+db)*sd));}return q;};
if(S.ring)M.poly(EY(er*1.62),S.ring,{flat:1,z:-ZL*1.5});
if(S.marks&&dp>110)S.marks.forEach(function(mk){M.line(mk.p.map(function(q){var a2=q[0]*hr*HLn,u2=q[1]*hr;return HH(a2,u2,hz(a2,u2)*sd);}),mk.w*hr,mk.c,{a:mk.a||1,z:-ZL*1.55});});
if(open){var pk=[8,6,6];M.poly(EY(er),dp>150?S.eye:mix(S.eye,pk,0.34),{flat:1,z:-ZL*1.6});if(dp>150)M.poly(EY(er*0.58),pk,{flat:1,z:-ZL*1.65});M.dot(HH(ea+er*0.3,eu+er*0.34,hz(ea,eu)*sd),er*0.26,[255,252,244],{z:-ZL*1.7,a:0.9});}
else M.line([HH(ea-er,eu+er*0.05,hz(ea-er,eu)*sd),HH(ea,eu+er*0.4,ez*sd),HH(ea+er,eu+er*0.05,hz(ea+er,eu)*sd)],er*0.3,[30,24,22],{z:-ZL*1.6});});   // (shut by its lower lid, risen to meet the upper)
if(S.detail&&dp>200)S.detail(M,B,HH,hz,{rx:rx,ry:ry,hr:hr,HLn:HLn,ZL:ZL,fly:fly,faces:function(p,sd){return M.faces(p,[cf*0.2-sf*sd,0.3,sf*0.2+cf*sd]);}},S);
// the tail: a fan of feathers closed one over the next, the outer ones lying a little lower (forked, with long streamers, for the swallow), cocked up when it is excited
var tlen=U*S.tail,ta=fly?0.02:-((S.droop===undefined?0.12:S.droop)-(o.cock||0)*0.9),ct=Math.cos(ta),st=Math.sin(ta),r0=[-rx*0.9,ry*0.15*yk],nf=dp>120?5:3,sp=ry*(fly?0.6:0.3)*(SW?1.7:1);
for(i=0;i<nf;i++){var w=nf>1?i/(nf-1)*2-1:0,ln=tlen*(SW?0.45+0.55*Math.abs(w)*Math.abs(w):1-0.12*w*w),zz=w*sp,wd=SW&&Math.abs(w)>0.9?sp*0.22:sp*0.85,yd=-Math.abs(w)*ry*0.08;
M.poly([B(r0[0],r0[1]+yd*0.4,zz*0.35-wd*0.4),B(r0[0],r0[1]+yd*0.4,zz*0.35+wd*0.4),B(r0[0]-ct*ln*0.9,r0[1]+st*ln*0.9+yd,zz+wd*0.55),B(r0[0]-ct*ln,r0[1]+st*ln+yd,zz),B(r0[0]-ct*ln*0.9,r0[1]+st*ln*0.9+yd,zz-wd*0.55)],TC,wo({z:(Math.abs(w)-1)*1e-4}));
if(S.tailSpot&&Math.abs(w)>0.3&&dp>120)M.poly([B(r0[0]-ct*ln*0.5,r0[1]+st*ln*0.5+yd,zz*0.8-wd*0.05),B(r0[0]-ct*ln*0.6,r0[1]+st*ln*0.6+yd,zz*0.85-wd*0.3),B(r0[0]-ct*ln*0.7,r0[1]+st*ln*0.7+yd,zz*0.9-wd*0.05),B(r0[0]-ct*ln*0.6,r0[1]+st*ln*0.6+yd,zz*0.85+wd*0.2)],S.tailSpot,wo({z:(Math.abs(w)-1)*1e-4-2e-5}));   // (the swallow's white spots across its tail)
if(S.tailBase&&Math.abs(w)>0.4&&dp>120)M.poly([B(r0[0]-ct*ln*0.12,r0[1]+st*ln*0.12+yd*0.5,zz*0.45-wd*0.42),B(r0[0]-ct*ln*0.12,r0[1]+st*ln*0.12+yd*0.5,zz*0.45+wd*0.42),B(r0[0]-ct*ln*0.5,r0[1]+st*ln*0.5+yd,zz*0.75+wd*0.5),B(r0[0]-ct*ln*0.5,r0[1]+st*ln*0.5+yd,zz*0.75-wd*0.5)],S.tailBase,wo({z:(Math.abs(w)-1)*1e-4-2e-5}));}
// the wings
var wo2=fly?1:cl((o.wings||0)*1.4),fold=fly?cl(o.fold||0):1-wo2,ph=o.ph||t*40,up=fly?(o.glide?0.12+(1-o.glide)*Math.cos(ph):Math.cos(ph)):0.6+0.4*Math.sin(t*38),dn=Math.sin(ph)>0;
[1,-1].forEach(function(sd){
if(wo2<0.12){   // folded along its side: the coverts in its wing's colour, the long flight feathers dark, crossed over the rump
M.loft([{p:B(rx*0.5,ry*0.3,ry*0.8*sd),r:[ry*0.16,ry*0.3]},{p:B(rx*0.05,ry*0.18,ry*0.96*sd),r:[ry*0.2,ry*0.52]},{p:B(-rx*0.6,ry*0.12,ry*0.74*sd),r:[ry*0.16,ry*0.42]},{p:B(-rx*(1.05+(S.tipX||0.3)*0.5),ry*0.2,ry*0.3*sd),r:[ry*0.08,ry*0.2]},{p:B(-rx*(1.3+(S.tipX||0.3)),ry*0.22,ry*0.12*sd),r:[0.002,0.004]}],0,function(k,sn){return(S.wingC&&S.wingC(k,sn,S))||mix(WG,FLC,sm((k-0.9)/1.6)*(sn<0.2?1:0.7));},wo({ref:BD(0,1,0),nmin:6,z:-ZL*0.6}));
return;}
var ext=(dn||!fly?1:0.45+0.25*(1-Math.abs(up)))*(1-fold*0.8),span=U*(SW?0.92:0.62)*(S.wW||1),arm=span*0.4,hand=span*0.6*ext,e1=(up<0?up*0.5:up)*0.9*(fly?1:0.8)+(fly?0:0.5),e2=e1*1.15;
var S0=B(rx*0.25,ry*0.4,ry*0.5*sd),d1=BD(-0.15-0.2*(1-Math.abs(up)),Math.sin(e1),sd*Math.cos(e1)),d2=BD(-(SW?0.55:0.3)-(1-ext)*1.3,Math.sin(e2),sd*Math.cos(e2)),n1=Math.hypot(d1[0],d1[1],d1[2]),n2=Math.hypot(d2[0],d2[1],d2[2]);
var wr=[S0[0]+d1[0]/n1*arm,S0[1]+d1[1]/n1*arm,S0[2]+d1[2]/n1*arm],tp=[wr[0]+d2[0]/n2*hand,wr[1]+d2[1]/n2*hand,wr[2]+d2[2]/n2*hand],cd=BD(-1,-0.05,0),chd=rx*(SW?0.85:1.3),dW=(M.depth(S0)+M.depth(wr)+M.depth(tp))/3;
function ad(a,k){return[a[0]+cd[0]*k,a[1]+cd[1]*k,a[2]+cd[2]*k];}
var md=[(wr[0]+tp[0])/2,(wr[1]+tp[1])/2,(wr[2]+tp[2])/2],rnd=SW?0.2:0.55;   // (a rounded wing for the songbirds, a long pointed one for the swallow)
// its flight feathers one by one: the secondaries out along the arm, the primaries fanned from the wrist to the wing's tip; the coverts laid over their roots
var d1n=[d1[0]/n1,d1[1]/n1,d1[2]/n1],d2n=[d2[0]/n2,d2[1]/n2,d2[2]/n2],ix=0,big=dp>110,NS2=big?6:4,NP=big?7:5,k2;
function av(a2,v,k){return[a2[0]+v[0]*k,a2[1]+v[1]*k,a2[2]+v[2]*k];}
function addF(P3,col){ix++;var q=wo({d:dW-ix*1.5e-4});if(dp>170)q.edge=[mix(col,[0,0,0],0.4),0.55,0.0016];M.poly(P3,col,q);}
function feather(base,dir,len,wv,w,col){var tipc=av(base,dir,len),shd=av(base,dir,len*0.8);addF([av(base,wv,-w*0.5),av(base,wv,w*0.5),av(shd,wv,w*0.46),av(tipc,wv,w*0.17),av(tipc,wv,-w*0.17),av(shd,wv,-w*0.46)],col);}
for(k2=0;k2<NS2;k2++){var r2=(k2+0.5)/NS2;feather(av(S0,d1n,arm*r2),cd,chd*(0.84+0.1*r2),d1n,arm/NS2*1.5,mix(FLC,WG,0.22+0.08*(k2%2)));}
for(k2=0;k2<NP;k2++){var r3=(k2+0.5)/NP,qd=[cd[0]*(1-r3)+d2n[0]*r3*1.15,cd[1]*(1-r3)+d2n[1]*r3*1.15,cd[2]*(1-r3)+d2n[2]*r3*1.15],ql=Math.hypot(qd[0],qd[1],qd[2])||1,dr=[qd[0]/ql,qd[1]/ql,qd[2]/ql];
var vv=[d2n[0]*(1-r3)-cd[0]*r3,d2n[1]*(1-r3)-cd[1]*r3,d2n[2]*(1-r3)-cd[2]*r3],dt=vv[0]*dr[0]+vv[1]*dr[1]+vv[2]*dr[2],wp=[vv[0]-dr[0]*dt,vv[1]-dr[1]*dt,vv[2]-dr[2]*dt],wl=Math.hypot(wp[0],wp[1],wp[2])||1;
feather(av(wr,d2n,hand*r3*0.55),dr,chd*0.92+(hand*0.45-chd*0.92)*Math.pow(r3,0.8)+chd*0.1*rnd*Math.sin(Math.PI*r3),[wp[0]/wl,wp[1]/wl,wp[2]/wl],hand/NP*1.55*(1-0.25*r3),mix(FLC,WG,0.06*(k2%2)));}
ix+=2;M.poly([S0,wr,av(wr,d2n,hand*0.5),av(av(wr,d2n,hand*0.5),cd,chd*0.24),ad(wr,chd*0.42),ad(S0,chd*0.46)],WG,wo({d:dW-ix*1.5e-4}));
if(big){ix++;M.poly([S0,wr,av(wr,d2n,hand*0.3),ad(av(wr,d2n,hand*0.3),chd*0.1),ad(wr,chd*0.2),ad(S0,chd*0.22)],mix(WG,UP,0.5),wo({d:dW-ix*1.5e-4}));}   // (the lesser coverts, along its leading edge, in the colour of its back)
});
// its legs and feet, when it is perched: thin shanks down from the feathers of its belly, three toes before and one behind
var cmx=0;if(!fly){var vS=0,vX=0,a0=0,x0=0,y0=0,NK=B(hcl[0]-hr*0.08,hcl[1]-hr*0.12);for(i=0;i<=BP.length;i++){var q=BP[i],ak=q?q[2]*(q[3]+q[4]):1.94*nk7*nk7/(ry*ry),pk=q?B(q[0]*rx,q[1]*ry*yk):NK;if(i){var vv=(ak+a0)*Math.hypot(pk[0]-x0,pk[1]-y0)*0.5;vS+=vv;vX+=vv*(pk[0]+x0)*0.5;}a0=ak;x0=pk[0];y0=pk[1];}
var vH=2.78*hr*hr*hr*HLn/(ry*ry);vS+=vH;vX+=vH*Hc[0];cmx=vX/vS-(B(hxl,hyl+ry*0.12)[0]+tl*0.3+0.004*U);}   // (a perched bird stands with its feet under its centre of mass: the legs are set forward or back to bring them there)
if(!fly)[1,-1].forEach(function(sd){var lw=U*(S.legW||0.0075),tk=U*(S.toe||1),hp2=B(hxl,hyl+ry*0.12,ry*0.3*sd),ft;hp2[0]+=cmx;ft=[hp2[0]+tl*0.3+0.004*U,0.004,ry*(S.footZ||0.18)*sd];M.cap(hp2,ft,lw,lw*0.9,S.legs,{bare:1,tube:lw,hi:1.4,lo:0.7});
[[0.05,0],[0.04,0.024],[0.04,-0.024],[-0.034,0]].forEach(function(q){M.line([ft,[ft[0]+q[0]*tk,0.003,ft[2]+q[1]*tk]],lw*0.7,S.legs,{k:1});});});
c3Paint(ctx,M,{ls:L.ls,tint:L.tint,night:L.night,fur:0});
}
// ---- the kinds of small bird: sizes as parts of the bird's whole length (L, in metres), its colours, and how its own markings lie over body and head ----
// rx, ry: half the body's length and depth; hr: the head's radius; tars: as much of the leg as shows below the belly's feathers; pitch: how upright it perches
// bodyC(f,sn,a): f along the body (-1 rump .. 1 neck), sn up (1 back .. -1 belly), a to the side (0 middle .. 1 flank); headC(a,sn,ac): a along the head (-1 nape .. 1 the face at the bill)
var TSUBAME3={L:0.172,rx:0.2,ry:0.09,hr:0.068,crown:0.92,tail:0.52,bill:0.047,billD:0.03,billW:1.5,tars:0.028,pitch:-0.42,tipX:1.66,wW:1.1,tailSpot:[236,234,228],eyeR:0.19,legW:0.0065,toe:0.8,up:[24,34,74],under:[238,230,214],wing:[26,32,58],flight:[20,22,34],tailC:[22,26,46],billC:[20,20,22],legs:[60,50,50],eye:[14,12,12],
bodyC:function(f,sn,a,S){var c=sn>0.1?S.up:c3Mix(S.up,S.under,c3Sm((0.1-sn)/0.25));if(f>0.5&&sn<0.2){var k=c3Sm((0.2-sn)/0.15);c=c3Mix(c,[24,30,60],k*c3Sm((f-0.72)/0.05)*(1-c3Sm((f-0.88)/0.05))*(0.35+0.65*c3Sm((a-0.25)/0.3)));c=c3Mix(c,[164,58,40],k*c3Sm((f-0.88)/0.05));}return c;},   // (the Japanese race: chestnut throat run down to a narrow dark band across its breast, broken in the middle)
headC:function(a,sn,ac,S){var ch=[164,58,40],c=S.up;if(sn<0.02&&a>-0.45)c=c3Mix(c,ch,c3Sm((0.02-sn)/0.14)*c3Sm((a+0.45)/0.2));if(a>0.5&&sn>0)c=c3Mix(c,ch,c3Sm((a-0.5)/0.15));return c;}};   // (chestnut throat and forehead)
var BIRD3T={
// the blue-and-white flycatcher: upright, cobalt above with a brighter crown, face and breast black, cut off sharply from a white belly; white at the base of its outer tail feathers
ooruri:{L:0.165,rx:0.215,ry:0.118,hr:0.07,tail:0.388,bill:0.068,billD:0.034,billW:1.2,tars:0.045,pitch:-0.8,tipX:0.75,wW:1.3,up:[30,60,152],under:[246,246,244],wing:[28,54,136],flight:[20,26,48],tailC:[32,64,158],tailBase:[240,240,240],billC:[24,24,28],legs:[52,52,58],eye:[54,32,24],
bodyC:function(f,sn,a,S){var c=sn>0.1?S.up:c3Mix(S.up,S.under,c3Sm((0.1-sn)/0.2));return c3Mix(c,[14,16,30],c3Sm((f-0.3)/0.1)*c3Sm((0.34-sn)/0.14));},
headC:function(a,sn,ac,S){var c=c3Mix(S.up,[52,104,214],c3Sm((sn-0.3)/0.4)*c3Sm((a+0.4)/0.5));return c3Mix(c,[14,16,30],c3Sm((0.3-sn)/0.12)*c3Sm((a+0.8)/0.3));}},
// the red-flanked bluetail: round and robin-like, blue above, a short pale brow, white throat, orange flanks, a bright blue rump and tail
ruri:{L:0.14,rx:0.2,ry:0.132,hr:0.077,tail:0.42,bill:0.077,billD:0.028,tars:0.075,pitch:-0.6,tipX:1.05,wW:1.25,up:[56,94,178],under:[242,240,236],wing:[60,78,120],flight:[40,46,66],tailC:[52,96,198],billC:[26,24,24],legs:[44,40,40],eye:[54,32,24],
bodyC:function(f,sn,a,S){var c=sn>0.1?S.up:c3Mix(S.up,S.under,c3Sm((0.1-sn)/0.25));if(sn<-0.1&&f<0.4)c=c3Mix(c,[230,214,186],0.6*c3Sm((-0.1-sn)/0.3)*c3Sm((0.4-f)/0.3));   // (white breast, the belly a pale buff)
if(sn<0.12&&a>0.35&&f>-0.45&&f<0.62)c=c3Mix(c,[236,150,60],c3Sm((0.12-sn)/0.15)*(1-c3Sm((-0.5-sn)/0.25))*c3Sm((a-0.35)/0.2)*c3Sm((f+0.45)/0.2)*(1-c3Sm((f-0.42)/0.2)));
if(f>0.5&&sn>-0.4&&sn<0.12&&a>0.6)c=c3Mix(c,S.up,c3Sm((f-0.5)/0.15)*c3Sm((a-0.6)/0.2)*c3Sm((sn+0.4)/0.15));   // (blue down the sides of its breast)
if(f<-0.45&&sn>0.2)c=c3Mix(c,[52,96,198],c3Sm((-0.45-f)/0.2));return c;},
marks:[{p:[[0.74,0.3],[0.45,0.39],[0.14,0.4]],w:0.08,c:[232,238,248]},{p:[[0.9,0.06],[0.72,0.1],[0.55,0.12]],w:0.08,c:[20,26,44]}],
headC:function(a,sn,ac,S){var c=S.up;if(sn<-0.55)c=c3Mix(c,S.under,c3Sm((-0.55-sn)/0.12));return c;},
wingC:function(k,sn,S){return k<0.9&&sn>-0.2?c3Mix(S.wing,[70,120,220],0.8*(1-c3Sm((k-0.5)/0.4))):null;}},
// the kingfisher: a big head and a dagger of a bill on a short stout body, its legs so short that it sits almost on its perch; blue-green above with an azure back, orange beneath and on its cheek, white at throat and neck
kawasemi:{L:0.17,rx:0.2,ry:0.125,hr:0.088,headL:1.15,crown:0.92,tail:0.176,bill:0.235,billD:0.056,billW:0.8,billDrop:0.1,tars:0.02,pitch:-0.95,droop:0.3,tipX:0.32,wW:1.15,eyeR:0.17,eyeA:0.4,legW:0.008,toe:0.75,up:[28,108,146],under:[226,112,42],wing:[26,104,136],flight:[18,58,82],tailC:[28,84,160],billC:[22,22,26],legs:[222,70,50],eye:[56,32,22],marks:[{p:[[0.94,0.12],[0.56,0.14]],w:0.07,c:[24,30,36]}],
bodyC:function(f,sn,a,S){var c=c3Mix(S.up,S.under,c3Sm((0.12-sn)/0.3));if(sn>0.55&&f<0.7)c=c3Mix(c,[84,204,236],0.9*c3Sm((sn-0.55)/0.25));
if(f>0.5&&sn>-0.25&&sn<0.2&&a>0.55)c=c3Mix(c,S.up,c3Sm((f-0.5)/0.15)*c3Sm((a-0.55)/0.2));return c;},
headC:function(a,sn,ac,S){var or=[236,134,56],wh=[246,244,236],c=S.up;
if(sn<0.24){c=a<-0.22?c3Mix(or,wh,c3Sm((-0.22-a)/0.14)):or;if(sn<-0.28)c=c3Mix(c,S.up,c3Sm((-0.28-sn)/0.1));if(sn<-0.56)c=c3Mix(c,a>-0.35?wh:S.under,c3Sm((-0.56-sn)/0.1));c=c3Mix(c,S.up,c3Sm((sn-0.1)/0.14));}return c;},
detail:function(M,B,HH,hz,E,S){[1,-1].forEach(function(sd){var k,h;   // (the pale flecks barred across its crown, and spotted over the coverts of its wing)
for(k=0;k<9;k++){h=c3Hash(k*7+3);var a=(-0.6+k*0.15)*E.hr*E.HLn,y=(0.5+0.3*h)*E.hr,p=HH(a,y,hz(a,y)*sd);if(E.faces(p,sd)>0.1)M.dot(p,E.hr*0.05,[96,196,226],{a:0.8,z:-E.ZL*1.4});}
if(!E.fly)for(k=0;k<8;k++){h=c3Hash(k*13+5);var q=B(E.rx*(0.45-0.1*k),E.ry*(0.5+0.28*(h-0.5)),E.ry*(0.9+0.1*Math.sin(k))*sd*1.08);M.dot(q,E.ry*0.04,[96,196,226],{a:0.8,z:-E.ZL*1.2});}});}},
// the white-eye: small and round, olive-green above, yellow at throat and under the tail, a ring of white about the eye broken in front by a black line to the bill
mejiro:{L:0.112,rx:0.215,ry:0.14,hr:0.082,tail:0.358,bill:0.106,billD:0.03,billW:0.8,billDrop:0.18,tars:0.055,pitch:-0.55,tipX:0.577,wW:1.19,eyeR:0.21,ring:[250,250,246],marks:[{p:[[0.5,0.1],[0.66,0.02],[0.86,-0.08]],w:0.1,c:[28,26,24]},{p:[[0.62,-0.04],[0.5,-0.18],[0.34,-0.24]],w:0.05,c:[28,26,24]}],up:[122,148,50],under:[228,224,212],wing:[108,132,48],flight:[66,76,48],tailC:[92,110,44],billC:[44,42,44],billLo:[104,106,114],legs:[96,96,104],eye:[122,88,42],
bodyC:function(f,sn,a,S){var y=[226,208,70],c=sn>0.05?S.up:c3Mix(S.up,S.under,c3Sm((0.05-sn)/0.3));
if(sn<0&&a>0.45)c=c3Mix(c,[198,174,142],0.55*c3Sm(-sn/0.25)*c3Sm((a-0.45)/0.25)*(1-c3Sm((f-0.45)/0.2)));
if(f>0.45&&sn<0.08)c=c3Mix(c,y,c3Sm((f-0.45)/0.2)*c3Sm((0.08-sn)/0.25));if(f<-0.6&&sn<-0.1)c=c3Mix(c,y,c3Sm((-0.6-f)/0.15));return c;},
headC:function(a,sn,ac,S){var c=S.up;if(a>0.4&&sn>0)c=c3Mix(c,[168,176,58],0.5*c3Sm((a-0.4)/0.3));if(sn<0.02)c=c3Mix(c,[226,208,70],c3Sm((0.02-sn)/0.28));return c;}},
// the bush warbler: slim and plain, olive-brown above and dusky white beneath, a pale brow over a dark line through the eye, a longish tail, pale pink legs
uguisu:{L:0.15,rx:0.2,ry:0.112,hr:0.066,crown:0.94,tail:0.453,bill:0.077,billD:0.026,billW:0.8,tars:0.07,pitch:-0.35,tipX:0.3,wW:0.99,up:[130,120,78],under:[208,202,182],wing:[124,112,72],flight:[92,82,56],tailC:[118,106,68],billC:[86,72,58],billLo:[196,166,138],legs:[206,170,150],eye:[98,60,38],
bodyC:function(f,sn,a,S){var c=sn>0.05?S.up:c3Mix(S.up,S.under,c3Sm((0.05-sn)/0.35));if(sn<0&&a>0.4)c=c3Mix(c,[168,156,116],0.6*c3Sm(-sn/0.2)*c3Sm((a-0.4)/0.25));return c;},
marks:[{p:[[0.78,0.28],[0.4,0.38],[0,0.4],[-0.4,0.34]],w:0.09,c:[216,208,172]},{p:[[0.82,0.04],[0.36,0.13],[-0.45,0.1]],w:0.07,c:[84,76,50],a:0.8}],
headC:function(a,sn,ac,S){return sn>-0.4?c3Mix(S.up,S.under,0.25*c3Sm((0.1-sn)/0.4)):c3Mix(S.up,S.under,0.25+0.75*c3Sm((-0.4-sn)/0.2));}},
// the brown-eared bulbul: long and slim, grey, its crown silvery and shaggy, a chestnut patch over the ear, a long dark tail
hiyodori:{L:0.275,rx:0.18,ry:0.09,hr:0.056,crown:1.06,tail:0.42,bill:0.096,billD:0.024,billW:0.8,tars:0.045,pitch:-0.8,tipX:0.744,wW:1.186,up:[112,114,122],under:[150,148,150],wing:[100,96,94],flight:[74,70,70],tailC:[92,84,78],billC:[34,32,34],legs:[58,52,52],eye:[128,52,38],
bodyC:function(f,sn,a,S){var c=sn>0.05?S.up:c3Mix(S.up,S.under,c3Sm((0.05-sn)/0.35));if(f<-0.6&&sn<-0.2)c=c3Mix(c,[196,194,190],0.6);if(f>0.85&&a>0.5&&sn>-0.45&&sn<0.35)c=c3Mix(c,[128,72,48],0.7*c3Sm((f-0.85)/0.15)*c3Sm((a-0.5)/0.2)*c3Sm((sn+0.45)/0.15)*(1-c3Sm((sn-0.2)/0.15)));return c;},   // (and on the sides of its neck)
headC:function(a,sn,ac,S){var c=c3Mix(S.up,[160,164,176],0.6*c3Sm((sn+0.1)/0.4));
if(a>-0.65&&a<0.42&&sn>-0.8&&sn<0.1&&ac>0.3)c=c3Mix(c,[128,72,48],0.92*c3Sm((a+0.65)/0.15)*(1-c3Sm((a-0.27)/0.15))*c3Sm((sn+0.8)/0.15)*(1-c3Sm((sn+0.02)/0.1))*c3Sm((ac-0.3)/0.2));return c;},   // (chestnut from the ear coverts over the cheek and down toward the throat)
detail:function(M,B,HH,hz,E,S){for(var k=0;k<5;k++){var a=(-0.75+k*0.16)*E.hr,y=E.hr*(0.86+0.1*Math.sin(k*2.1));M.line([HH(a,y*0.94,0),HH(a-E.hr*0.24,y+E.hr*0.05,0)],E.hr*0.06,[156,160,172],{z:-E.ZL*1.2});}}},   // (the ragged feathers of its crown)
tsubame:TSUBAME3};
// The koi: a solid fish built along its own swimming spine (so it bends as it swims and arcs as it leaps), its pattern laid over its back.
// F: its frame {w3(f): a point of its spine in the world, with the way across it (n); L: its length; S.air}; o: {pat:{base,fin,patches:[{col,pts:[[along,across]..]}],sheen}, t, ph, beat, amp, col(c): its colours as the water or the air shows them, halfW(f)}
var KOI4N=0;
function koi4(ctx,M,Lk,o,L,K){   // the koi, near: its pattern with every scale on it, its fins of soft rays, its wet eye
var pat=o.pat,id=pat.__k||(pat.__k=++KOI4N),frame=K.frame,surf=K.surf,mix=c3Mix,sm=c3Sm,air=!!o.air,i,k,dp=M.dp*Lk,z0=K.cf([0,0,0]),z1=K.cf([255,255,255]);
var FS=[-0.05,-0.047,-0.04,-0.03,-0.018,0,0.02,0.045,0.08,0.12,0.17,0.23,0.3,0.38,0.46,0.54,0.62,0.7,0.77,0.84,0.9,0.95,0.985],SEC=FS.map(function(f){var R=frame(f),kn=f<-0.018?Math.sqrt(Math.max(0.02,1-Math.pow((f+0.018)/0.0325,2))):1;return{p:R.p,r:[R.rw*kn,R.rt*kn,R.rb*kn],v:Math.max(f,-0.036),ref:[0,1,0]};});
var dkb=(pat.base[0]+pat.base[1]+pat.base[2])/3,map=c3SkinMap('koi'+id,-0.036,0.985,function(c,S,X,Y){
var A=function(a){return Y((1-a)*1.5708);},j,r,rgb=function(q,a){return'rgba('+Math.round(q[0])+','+Math.round(q[1])+','+Math.round(q[2])+','+a+')';};c.lineJoin=c.lineCap='round';
pat.patches.forEach(function(pc){var P=pc.pts,n=P.length;for(r=0;r<2;r++){c.beginPath();for(j=0;j<=n;j++){var a1=P[j%n],a2=P[(j+1)%n],x1=X(a1[0]),y1=A(a1[1]),x2=X((a1[0]+a2[0])/2),y2=A((a1[1]+a2[1])/2);if(!j)c.moveTo(x2,y2);else c.quadraticCurveTo(x1,y1,x2,y2);}if(r){c.fillStyle=rgb(pc.col,1);c.fill();}else{c.strokeStyle=rgb(pc.col,0.35);c.lineWidth=S*0.012;c.stroke();}}});
// its scales, in rows, each lapped by the one before it
var NR=30,NA=34,sx=(0.93-0.185)/NR,row,q,wS=S/NA;for(row=0;row<NR;row++){var f=0.185+row*sx,x=X(f),w=X(f+sx)-x;for(q=0;q<NA;q++){var y=(q+(row%2)*0.5)*wS,h=c3Hash(row*71+q*13+id);c.fillStyle=h>0.5?'rgba(255,255,255,'+(0.05+0.1*(h-0.5))+')':'rgba(0,0,0,'+(0.03+0.05*h)+')';c.beginPath();c.ellipse(x+w*0.5,y,w*0.75,wS*0.52,0,0,6.2832);c.fill();
c.strokeStyle=pat.net?'rgba(222,232,240,0.62)':pat.metal?'rgba(120,70,10,0.32)':dkb<90?'rgba(120,120,132,0.35)':'rgba(70,30,30,0.17)';c.lineWidth=pat.net?S*0.0034:S*0.0024;c.beginPath();c.ellipse(x+w*0.2,y,w*0.98,wS*0.56,0,-1.35,1.35);c.stroke();if(!pat.net){c.strokeStyle='rgba(255,255,255,'+(pat.metal?0.4:0.14)+')';c.lineWidth=S*0.0022;c.beginPath();c.ellipse(x-w*0.12,y,w*0.98,wS*0.5,0,-1,1);c.stroke();}}}
// the line along its side; the gill cover, its cheek, its nostrils
[1,-1].forEach(function(sd){var S2=function(an){return Y(sd>0?an:3.14159-an);};c.strokeStyle='rgba(60,40,40,0.22)';c.lineWidth=S*0.003;c.setLineDash([S*0.004,S*0.012]);c.beginPath();c.moveTo(X(0.22),S2(0.12));c.quadraticCurveTo(X(0.5),S2(-0.05),X(0.9),S2(0));c.stroke();c.setLineDash([]);
var gp=function(d){c.beginPath();for(var a=-1.15;a<=1.0;a+=0.1){var gx=X(0.165+0.042*Math.cos(a*0.95)+d),gy=S2(a);if(a<-1.1)c.moveTo(gx,gy);else c.lineTo(gx,gy);}};gp(0);c.strokeStyle='rgba(70,34,30,0.42)';c.lineWidth=S*0.0055;c.stroke();gp(0.008);c.strokeStyle='rgba(255,255,255,0.3)';c.lineWidth=S*0.005;c.stroke();gp(-0.05);c.strokeStyle='rgba(90,50,44,0.13)';c.lineWidth=S*0.01;c.stroke();
c.fillStyle='rgba(50,24,24,0.7)';c.beginPath();c.ellipse(X(0.012),S2(0.95),S*0.0045,S*0.011,0,0,6.2832);c.fill();});});
var w9=air?{gl:0.86,sp:0.9}:{gl:0,sp:0};if(pat.metal)w9=air?{gl:0.9,sp:1.1}:{gl:0.06,sp:0.1};
M.loft(SEC,0,function(kk,sn,cs,f){var c=K.base;if(sn<-0.3)c=mix(c,K.bel,sm((-sn-0.3)/0.4));if(pat.metal&&!air)c=mix(c,[132,84,22],0.42*sm((sn-0.5)/0.45));if(f<0.13&&dkb>120)c=mix(c,[246,214,200],0.3*(1-sm((f-0.05)/0.08)));return c;},{dense:44,map:map,mt:w9});
// fins: soft rays in a clear skin, whiter and thinner toward the edge
var fc=K.fin,ry=pat.ray||mix(fc,[120,110,104],0.35);function finT(nm,n,shape,al){return{key:'kf'+nm+fc.map(Math.round).join('_')+(pat.motoguro?'m':pat.tejima?'t':''),w:256,draw:function(c,S){var j;c.save();c.beginPath();shape(c,S);c.closePath();c.clip();var g=c.createLinearGradient(0,0,S,0),q=function(a,z){z=z||fc;return'rgba('+Math.round(z[0])+','+Math.round(z[1])+','+Math.round(z[2])+','+a+')';};g.addColorStop(0,q(Math.min(1,al+0.3)));g.addColorStop(0.55,q(al));g.addColorStop(1,q(al*0.62));c.fillStyle=g;c.fillRect(0,0,S,S);if(pat.motoguro&&nm==='p'){var g2=c.createRadialGradient(0,S/2,0,0,S/2,S*0.62);g2.addColorStop(0,'rgba(20,18,20,.95)');g2.addColorStop(1,'rgba(20,18,20,0)');c.fillStyle=g2;c.fillRect(0,0,S,S);}
for(j=0;j<=n;j++){var v=j/n,y0=S*(0.5+(v-0.5)*(nm==='t'?0.34:0.86)),y1=S*v;c.strokeStyle=q(0.75,pat.tejima&&nm==='p'&&j%4===1?[30,26,28]:mix(ry,[255,255,255],0.15));c.lineWidth=S*0.0075;c.beginPath();c.moveTo(0,y0);c.quadraticCurveTo(S*0.5,S*(0.5+(v-0.5)*(nm==='t'?0.7:0.95)),S*0.98,y1);c.stroke();c.lineWidth=S*0.004;c.beginPath();c.moveTo(S*0.55,S*(0.5+(v-0.5)*(nm==='t'?0.74:0.96)));c.lineTo(S*0.98,y1+S*0.45/n);c.stroke();}c.restore();}};}
function av(p,v,s){return[p[0]+v[0]*s,p[1]+v[1]*s,p[2]+v[2]*s];}
function lp3(a,b,u){return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];}
var t=o.t||0,fA=0.55+0.3*Math.sin(t*2.1+(o.ph||0)),beat=o.beat||0,amp=o.amp||0.8,FM={gl:0.55,sp:0.35},FG=air?1:0;
var TP=finT('p',13,function(c,S){c.moveTo(0,S*0.06);c.quadraticCurveTo(S*0.6,-S*0.02,S*0.93,S*0.1);c.quadraticCurveTo(S*1.05,S*0.4,S*0.93,S*0.75);c.quadraticCurveTo(S*0.8,S,S*0.5,S);c.lineTo(0,S*0.94);},0.62),TD=finT('d',16,function(c,S){c.moveTo(0,0);c.quadraticCurveTo(S*0.7,-S*0.02,S*0.98,S*0.04);for(var j=1;j<=10;j++)c.quadraticCurveTo(S*(0.99-0.035*j),S*(j-0.5)/10,S*(0.96-0.035*j),S*j/10);c.lineTo(0,S);},0.55),TT=finT('t',18,function(c,S){c.moveTo(0,S*0.3);c.quadraticCurveTo(S*0.45,S*0.16,S*0.82,S*0.01);c.quadraticCurveTo(S*1.02,S*0.03,S*0.96,S*0.2);c.quadraticCurveTo(S*0.7,S*0.4,S*0.62,S*0.5);c.quadraticCurveTo(S*0.7,S*0.6,S*0.96,S*0.8);c.quadraticCurveTo(S*1.02,S*0.97,S*0.82,S*0.99);c.quadraticCurveTo(S*0.45,S*0.84,0,S*0.7);},0.72);
[1,-1].forEach(function(sd){var R=frame(0.22),out=[R.a1[0]*sd,R.a1[1]*sd,R.a1[2]*sd],bk=R.t,dn=[-R.a2[0],-R.a2[1],-R.a2[2]],r0=surf(0.2,sd>0?-0.5:3.1416+0.5).p,r1=surf(0.265,sd>0?-0.6:3.1416+0.6).p,Lf=0.215*Lk,op=o.pec?Math.max(0,Math.min(1.1,o.pec[sd>0?0:1])):-1,wv=op<0?Math.sin(t*2.1+(o.ph||0)+sd*0.6):Math.sin((o.pw||0)+(sd>0?0:2.4))*(0.5+0.9*op);
M.sheet(function(u,v){var an=op<0?0.22+1.15*v-0.2*(fA-0.55):0.2+(1-op)*0.85+v*(0.42+0.75*op)+0.12*wv*u,ln=Lf*u,d=[0,1,2].map(function(c){return out[c]*Math.cos(an)+bk[c]*Math.sin(an)+dn[c]*(0.22+0.2*u*(1+0.5*wv))-R.a2[c]*0.12*Math.sin(v*5+t*2)*u;});return av(lp3(r0,r1,v),d,ln);},8,8,TP,{gl:0.55*FG,sp:0.35*FG,a:0.92});
var p0=surf(0.44,sd>0?-1.05:3.1416+1.05).p,p1=surf(0.49,sd>0?-1.1:3.1416+1.1).p,R2=frame(0.46);
M.sheet(function(u,v){var an=0.5+0.8*v,d=[0,1,2].map(function(c){return R2.a1[c]*sd*Math.cos(an)*0.8+R2.t[c]*Math.sin(an)-R2.a2[c]*0.45;});return av(lp3(p0,p1,v),d,0.1*Lk*u);},5,6,TP,{gl:0.5*FG,sp:0.3*FG,a:0.9});});
M.sheet(function(u,v){var f=0.41+0.225*v,R=frame(f),h=R.rt*(0.96+u*(1.05-0.62*v)*(o.dor===undefined?1:o.dor))+0.0*Lk,ln=0.03*u*Lk,sway=R.rw*0.35*u*Math.sin(beat-6*f);return[R.p[0]+R.a2[0]*h+R.t[0]*ln+R.a1[0]*sway,R.p[1]+R.a2[1]*h+R.t[1]*ln,R.p[2]+R.a2[2]*h+R.t[2]*ln+R.a1[2]*sway];},5,14,TD,{gl:0.5*FG,sp:0.3*FG,a:0.95});
M.sheet(function(u,v){var f=0.7+0.07*v,R=frame(f),h=R.rb*(0.95+u*1.3),ln=0.07*u*Lk;return[R.p[0]-R.a2[0]*h+R.t[0]*ln,R.p[1]-R.a2[1]*h+R.t[1]*ln,R.p[2]-R.a2[2]*h+R.t[2]*ln];},4,5,TP,{gl:0.5*FG,sp:0.3*FG,a:0.9});
var h9=o.halfW(0.5)*Lk,tw=0.13*amp*Math.sin(beat-5.2*1.08);
M.sheet(function(u,v){var f=0.885+0.335*u,q=K.w3(Math.min(1.2,f)),w=(v-0.5)*2,h=h9*(0.42+1.0*u),ac=tw*(2.2+2.4*u)*h9*u*1.6+w*h*1.0*sm(u/0.4)+Math.sin(u*3+beat)*0.05*h9,up=w*h*0.6;if(!air){var Rt=frame(0.97);return[q.p[0]+Rt.a1[0]*ac+Rt.a2[0]*up,q.p[1]+Rt.a1[1]*ac+Rt.a2[1]*up,q.p[2]+Rt.a1[2]*ac+Rt.a2[2]*up];}return[q.p[0]+q.n[0]*ac,q.p[1]+up,q.p[2]+q.n[2]*ac];},10,12,TT,{gl:0.5*FG,sp:0.35*FG,a:0.95});
// its face
var LR=frame(-0.03),lc=av(LR.p,LR.a2,-0.28*LR.rb),fwd=[-LR.t[0],-LR.t[1],-LR.t[2]],lr=frame(0).rw*0.773,bc=mix(pat.base,[236,206,186],0.6);
if(dp>24)[1,-1].forEach(function(sd){var E=surf(0.056,sd>0?0.3:3.1416-0.3,0),er=0.0165*Lk,tu=E.R.t,tv=[E.n[1]*tu[2]-E.n[2]*tu[1],E.n[2]*tu[0]-E.n[0]*tu[2],E.n[0]*tu[1]-E.n[1]*tu[0]];if(tv[1]<0)tv=[-tv[0],-tv[1],-tv[2]];
var rm=[],j9;for(j9=0;j9<16;j9++){var a9=j9/16*6.2832;rm.push(av(av(av(E.p,E.n,er*0.06),tu,er*1.28*Math.cos(a9)),tv,er*1.24*Math.sin(a9)));}M.poly(rm,mix(pat.base,[110,84,78],0.45),{mt:{gl:0.5,sp:0.2},z:-0.001*Lk});M.eye({c:av(E.p,E.n,-er*0.5),u:tu,v:tv,n:E.n,rx:er,ry:er,rz:er*0.85,kx:1,ky:1,ir:0.93,iris:[206,190,140],pw:0.56,ph:0.56});
if(dp>60){var m0=av(av(lc,fwd,0.01*Lk),LR.a1,sd*lr*0.9),R0=frame(-0.02),fw=[-R0.t[0],-R0.t[1],-R0.t[2]],ot=R0.a1,dw=R0.a2;M.line([m0,av(av(m0,ot,sd*0.0094*Lk),dw,-0.0156*Lk),av(av(av(m0,fw,-0.0094*Lk),ot,sd*0.0172*Lk),dw,-0.0312*Lk)],0.007*Lk,bc,{tp:0.4});var m1=av(av(av(lc,fwd,0.006*Lk),LR.a2,lr*0.72),LR.a1,sd*lr*0.6);M.line([m1,av(av(av(m1,fw,0.0045*Lk),ot,sd*0.0101*Lk),dw,-0.0101*Lk)],0.005*Lk,bc,{tp:0.4});}});
c3Paint(ctx,M,{ls:L.ls,wet:air?0:L.ws===undefined?0.35:Math.max(0.05,L.ws),tint:air?[1,1,1]:[0.9,0.92,0.92],night:false,fur:0,ca:[(z1[0]-z0[0])/255,(z1[1]-z0[1])/255,(z1[2]-z0[2])/255],cb:[z0[0]/255,z0[1]/255,z0[2]/255]});
}
function koi3(ctx,proj,F,o,L){
var UP=[0,1,0],WET=!o.air;if(WET)try{var c0q=F.w3(0.45).p,e9=0.12,k9=function(a,b){return proj(c0q[0]+a,c0q[1],c0q[2]+b).k;},gx9=k9(e9,0)-k9(-e9,0),gz9=k9(0,e9)-k9(0,-e9),gl9=Math.hypot(gx9,gz9);if(gl9>1e-9){var r9=o.roll===undefined?0.45:o.roll;UP=[gx9/gl9*Math.sin(r9),Math.cos(r9),gz9/gl9*Math.sin(r9)];}}catch(e){UP=[0,1,0];}   // (which way is up for the eye: leaned toward us under water)
if(!C3RAS&&gl3Get()){var mp=F.w3(0.45).p,F0=F,P0=proj;F={L:F0.L,w3:function(f){var q=F0.w3(f);return{p:[q.p[0]-mp[0],q.p[1]-mp[1],q.p[2]-mp[2]],n:q.n};}};proj=function(X,Y,Z){return P0(X+mp[0],Y+mp[1],Z+mp[2]);};}   // (set at the fish itself)
var M=c3Make(proj,{x:0,y:0,z:0,hx:1,hz:0,m:1},ctx),Lk=F.L,pat=o.pat,air=!!o.air,t=o.t||0,i,k,mix=c3Mix,sm=c3Sm,cf=o.col||function(c){return c;},dp=M.dp*Lk,big=dp>130;
var base=cf(pat.base),fin=cf(pat.fin),bel=cf(mix(pat.base,[255,252,244],0.55)),PC=pat.patches.map(function(pc){return{c:cf(pc.col),p:pc.pts};});
function inPoly(p,x,y){var c=false;for(var a=0,b=p.length-1;a<p.length;b=a++){if(((p[a][1]>y)!==(p[b][1]>y))&&(x<(p[b][0]-p[a][0])*(y-p[a][1])/(p[b][1]-p[a][1])+p[a][0]))c=!c;}return c;}
// how much of a patch covers a point (its edge soft over a short way, so that the pattern has no steps in it)
function cover(p,x,y){var d=1e9,a,b,ex,ey,u,dx,dy,Y=0.14;for(a=0,b=p.length-1;a<p.length;b=a++){ex=p[a][0]-p[b][0];ey=(p[a][1]-p[b][1])*Y;u=((x-p[b][0])*ex+(y-p[b][1])*Y*ey)/(ex*ex+ey*ey||1e-9);u=u<0?0:u>1?1:u;dx=x-p[b][0]-ex*u;dy=(y-p[b][1])*Y-ey*u;d=Math.min(d,dx*dx+dy*dy);}
d=Math.sqrt(d);var w=0.011;return inPoly(p,x,y)?0.5+0.5*sm(d/w):0.5-0.5*sm(d/w);}
function colAt(f,sn,cs){var c=base,j;if(sn>-0.35&&!big)for(j=0;j<PC.length;j++){var cv=cover(PC[j].p,f,cs);if(cv>0.001)c=mix(c,PC[j].c,cv*sm((sn+0.35)/0.25));}
if(sn<-0.3)c=mix(c,bel,sm((-sn-0.3)/0.4));return c;}
// its body: a blunt rounded head, deepest at the shoulders, narrowing to a stalk deeper than it is wide before the tail
function wm(f){return 0.75+0.25*sm((f-0.2)/0.14);}   // (the head narrower than the body: head width 17-19% of SL, the body widest behind it)
var DT=[[-0.06,1.15],[0.17,1.14],[0.32,1.11],[0.43,1.19],[0.6,1.12],[0.78,1]];function dm(f){if(f<=DT[0][0])return DT[0][1];for(var j=1;j<DT.length;j++)if(f<=DT[j][0]){var a=DT[j-1],b=DT[j];return a[1]+(b[1]-a[1])*(f-a[0])/(b[0]-a[0]);}return 1;}   // (depth: the head ~23% of SL deep at the nape and ~17.5% at the eye, the back rising behind it to ~35% at the dorsal fin)
function hwAt(f){return (f<0?o.halfW(0)*1.32*(0.55+0.45*sm((f+0.034)/0.034)):o.halfW(Math.min(0.92,f))*(1+0.32*(1-sm(f/0.12))))*wm(f);}
function kx(f){return f>0.78?1-0.25*sm((f-0.78)/0.12):1;}
function kp(f){return f>0.66?1+1.1*sm((f-0.66)/0.26)-0.7*sm((f-0.93)/0.055):1;}   // (the peduncle deep and narrow, its least depth ~14-16% of SL, thinning into the tail's rays)
function kt(f){return dm(f)*kp(f)*(f<0.3?0.98+0.24*sm((f+0.03)/0.33):f>0.6?1.22-0.1*sm((f-0.6)/0.2)+0.08*sm((f-0.78)/0.12):1.22);}
function kb(f){return dm(f)*kp(f)*(f<0.3?1.02+0.16*sm((f+0.03)/0.33):f>0.6?1.18+0.04*sm((f-0.75)/0.15)-0.12*sm((f-0.6)/0.15):1.18);}
function frame(f){var q=F.w3(f),q1=F.w3(f+0.01),q0=F.w3(f-0.01),tg=[q1.p[0]-q0.p[0],q1.p[1]-q0.p[1],q1.p[2]-q0.p[2]],tl=Math.hypot(tg[0],tg[1],tg[2])||1;tg=[tg[0]/tl,tg[1]/tl,tg[2]/tl];
var a1=[tg[2],0,-tg[0]],al=Math.hypot(a1[0],a1[2])||1;a1=[a1[0]/al,0,a1[2]/al];if(a1[0]*q.n[0]+a1[2]*q.n[2]<0)a1=[-a1[0],0,-a1[2]];
var a2=[tg[1]*a1[2]-tg[2]*a1[1],tg[2]*a1[0]-tg[0]*a1[2],tg[0]*a1[1]-tg[1]*a1[0]];if(a2[1]<0)a2=[-a2[0],-a2[1],-a2[2]];if(WET&&UP[1]<1){var ud=UP[0]*tg[0]+UP[1]*tg[1]+UP[2]*tg[2],u2=[UP[0]-tg[0]*ud,UP[1]-tg[1]*ud,UP[2]-tg[2]*ud],ul=Math.hypot(u2[0],u2[1],u2[2])||1;u2=[u2[0]/ul,u2[1]/ul,u2[2]/ul];var b1=[u2[1]*tg[2]-u2[2]*tg[1],u2[2]*tg[0]-u2[0]*tg[2],u2[0]*tg[1]-u2[1]*tg[0]];if(b1[0]*a1[0]+b1[1]*a1[1]+b1[2]*a1[2]<0)b1=[-b1[0],-b1[1],-b1[2]];a1=b1;a2=u2;}var hw=hwAt(f)*Lk;
return{p:q.p,t:tg,a1:a1,a2:a2,rw:hw*kx(f),rt:hw*kt(f),rb:hw*kb(f)};}
function surf(f,ph,out){var R=frame(f),c=Math.cos(ph),s=Math.sin(ph),rh=s>0?R.rt:R.rb,e=1+(out||0),nx=c/R.rw,ny=s/rh,nl=Math.hypot(nx,ny)||1;
return{p:[R.p[0]+(R.a1[0]*R.rw*c+R.a2[0]*rh*s)*e,R.p[1]+(R.a1[1]*R.rw*c+R.a2[1]*rh*s)*e,R.p[2]+(R.a1[2]*R.rw*c+R.a2[2]*rh*s)*e],n:[(R.a1[0]*nx+R.a2[0]*ny)/nl,(R.a1[1]*nx+R.a2[1]*ny)/nl,(R.a1[2]*nx+R.a2[2]*ny)/nl],R:R};}
if(M.gl){koi4(ctx,M,Lk,o,L,{frame:frame,surf:surf,base:pat.base,bel:mix(pat.base,[255,252,244],0.55),fin:pat.fin,w3:F.w3,cf:cf});return;}
var FS=big?[-0.034,-0.024,-0.012,0,0.02,0.045,0.08,0.12,0.17,0.23,0.3,0.38,0.46,0.54,0.62,0.7,0.77,0.84,0.9,0.95,0.985]:[-0.03,-0.012,0.01,0.05,0.1,0.18,0.28,0.4,0.52,0.64,0.75,0.85,0.93,0.985];
var SEC=FS.map(function(f){var R=frame(f);return{p:R.p,r:[R.rw,R.rt,R.rb],v:f,ref:[0,1,0]};});
var HI=air?1.16:1.06,LO=air?0.6:0.82;
M.loft(SEC,0,function(kk,sn,cs,f){return colAt(f,sn,cs);},{hi:HI,lo:LO,nmin:big?14:10,nmax:big?30:16,fine:big?4:6.5});
// seen large, each patch of its pattern is laid on the skin as a piece of its own, so that its edge is a clean curve (the sharp edge a good koi is prized for)
if(big)PC.forEach(function(pc,pi){var P=pc.p,n=P.length,cx=0,cy=0,j,r,OUT=[];for(j=0;j<n;j++){cx+=P[j][0]/n;cy+=P[j][1]/n;}
for(j=0;j<n;j++){var p0=P[(j-1+n)%n],p1=P[j],p2=P[(j+1)%n],p3=P[(j+2)%n];for(var u=0;u<1;u+=1/3){var u2=u*u,u3=u2*u,q=[0,0];for(var c=0;c<2;c++)q[c]=0.5*(2*p1[c]+(p2[c]-p0[c])*u+(2*p0[c]-5*p1[c]+4*p2[c]-p3[c])*u2+(3*p1[c]-p0[c]-3*p2[c]+p3[c])*u3);OUT.push(q);}}   // (its outline drawn through its points as a smooth curve)
var NR=4,NS=OUT.length,map=function(f,a){var q=surf(Math.max(-0.02,Math.min(0.93,f)),(1-a)*1.5708,0.01);return q;},C0=map(cx,cy),rows=[];
for(r=1;r<=NR;r++){var row=[];for(j=0;j<NS;j++)row.push(map(cx+(OUT[j][0]-cx)*r/NR,cy+(OUT[j][1]-cy)*r/NR));rows.push(row);}
for(r=0;r<NR;r++)for(j=0;j<NS;j++){var j1=(j+1)%NS,a=r?rows[r-1][j]:C0,b=r?rows[r-1][j1]:C0,c2=rows[r][j1],d=rows[r][j];
if(M.faces(c2.p,c2.n)<0.0&&M.faces(d.p,d.n)<0.0)continue;M.poly(r?[a.p,b.p,c2.p,d.p]:[a.p,c2.p,d.p],pc.c,{z:-0.035*Lk*(1+pi*0.05),grow:0.8,hi:HI,lo:LO,lit:[c2.n[0]+d.n[0],c2.n[1]+d.n[1],c2.n[2]+d.n[2]]});}});
function at(f,across,up){var q=F.w3(f),hw=o.halfW(Math.max(0,Math.min(0.92,f)))*Lk;return[q.p[0]+q.n[0]*across*hw,q.p[1]+up*hw,q.p[2]+q.n[2]*across*hw];}
var beat=o.beat||0,amp=o.amp||0.8,fA=0.55+0.3*Math.sin(t*2.1+(o.ph||0)),FO={hi:1.05,lo:0.85,a:air?0.86:0.66},RAY=mix(fin,[120,110,104],0.35);
function av(p,v,s){return[p[0]+v[0]*s,p[1]+v[1]*s,p[2]+v[2]*s];}
// a fin: a fan of soft rays from its root (R0..R1), out to a rounded edge; rays drawn faintly when it is seen large
function fan(R0,R1,edge,col,oo){M.poly([R0].concat(edge).concat([R1]),col,oo);if(big)for(var j=1;j<edge.length-1;j+=2){var rt=[(R0[0]+R1[0])/2,(R0[1]+R1[1])/2,(R0[2]+R1[2])/2];M.line([rt,edge[j]],0.0035*Lk,RAY,{a:0.32,z:-0.0005});}}
// the pectoral fins, large and rounded, low behind the gill cover
[1,-1].forEach(function(sd){var R=frame(0.22),out=[R.a1[0]*sd,R.a1[1]*sd,R.a1[2]*sd],bk=R.t,dn=[-R.a2[0],-R.a2[1],-R.a2[2]],r0=surf(0.2,sd>0?-0.55:3.1416+0.55).p,r1=surf(0.27,sd>0?-0.6:3.1416+0.6).p,ed=[],n=big?9:5,Lf=0.2*Lk;
for(k=0;k<n;k++){var u=k/(n-1),an=0.3+0.95*u-0.18*(fA-0.55),ln=Lf*(0.72+0.3*Math.sin(Math.PI*Math.pow(u,0.8))),d=[out[0]*Math.cos(an)+bk[0]*Math.sin(an)+dn[0]*0.32,out[1]*Math.cos(an)+bk[1]*Math.sin(an)+dn[1]*0.32,out[2]*Math.cos(an)+bk[2]*Math.sin(an)+dn[2]*0.32];ed.push(av(r0,d,ln));}
fan(r0,r1,ed,fin,FO);
// the small pelvic fins under its belly
var p0=surf(0.43,sd>0?-1.15:3.1416+1.15).p,p1=surf(0.49,sd>0?-1.2:3.1416+1.2).p,R2=frame(0.46),dn2=[-R2.a2[0]*0.6+R2.a1[0]*sd*0.5+R2.t[0]*0.6,-R2.a2[1]*0.6+R2.t[1]*0.6,-R2.a2[2]*0.6+R2.a1[2]*sd*0.5+R2.t[2]*0.6];
fan(p0,p1,[av(p0,dn2,0.07*Lk),av(p1,dn2,0.075*Lk)],fin,FO);});
// the fin along its back: rising at the front, sloping away behind, its edge a little ragged between the rays
var dE=[],nd=big?10:5;for(k=0;k<=nd;k++){var u=k/nd,f=0.43+0.2*u,R=frame(f),h=R.rt*(1+(0.74-0.52*u)*(1-0.12*(k%2)))+0.004*Lk;dE.push([R.p[0]+R.a2[0]*h,R.p[1]+R.a2[1]*h,R.p[2]+R.a2[2]*h]);}
var dB0=surf(0.42,1.5708,-0.02).p,dB1=surf(0.63,1.5708,-0.02).p;M.poly([dB0].concat(dE).concat([dB1]),fin,{hi:1.05,lo:0.9,a:air?0.6:0.5});if(big)for(k=1;k<dE.length;k+=2){var bb=surf(0.43+0.2*k/nd,1.5708).p;M.line([bb,dE[k]],0.003*Lk,RAY,{a:0.3});}
// the fin beneath, before the tail
var aB0=surf(0.7,-1.5708,-0.02).p,aB1=surf(0.77,-1.5708,-0.02).p,Ra=frame(0.735),aD=[-Ra.a2[0]+Ra.t[0]*0.5,-Ra.a2[1]+Ra.t[1]*0.5,-Ra.a2[2]+Ra.t[2]*0.5];M.poly([aB0,av(aB0,aD,0.115*Lk),av(aB1,aD,0.07*Lk),aB1],fin,FO);
// the tail: forked, two rounded lobes swept by each beat; seen from above, its spread
var tw=0.13*amp*Math.sin(beat-5.2*1.08),h9=o.halfW(0.5)*Lk,q9=F.w3(0.9),q12=F.w3(1.2),q10=F.w3(1.07),q11=F.w3(1.15),q13=F.w3(1.22);
function tp(q,across,up){return[q.p[0]+q.n[0]*across*h9,q.p[1]+up*h9,q.p[2]+q.n[2]*across*h9];}
M.poly([tp(q9,0,0.3),tp(q10,tw*3,0.85),tp(q11,tw*3.6,1.12),tp(q13,tw*4.2,1.02),tp(q12,tw*4,0.62),tp(q10,tw*3.3,0.06),tp(q12,tw*4,-0.6),tp(q13,tw*4.2,-1.0),tp(q11,tw*3.6,-1.1),tp(q10,tw*3,-0.82),tp(q9,0,-0.3)],fin,{hi:1.05,lo:0.85,a:air?0.9:0.72});
M.poly([tp(q9,0.28,0),tp(q10,tw*3+0.7,0.08),tp(q11,tw*3.6+0.98,0.1),tp(q13,tw*4.2+0.86,0.1),tp(q12,tw*4+0.46,0.1),tp(q10,tw*3.3,0.08),tp(q12,tw*4-0.46,0.1),tp(q13,tw*4.2-0.86,0.1),tp(q11,tw*3.6-0.98,0.1),tp(q10,tw*3-0.7,0.08),tp(q9,-0.28,0)],fin,{hi:1.02,lo:0.95,a:air?0.55:0.55});
if(big)[-0.82,-0.45,0.45,0.82].forEach(function(a){M.line([tp(q9,0,0),tp(q10,tw*3,a*0.7),tp(q13,tw*4.2,a*1.15)],0.003*Lk,RAY,{a:0.28});});
// its face: an eye high on each side of the head, a pale silver-grey iris round a black pupil about half its width; the gill cover's edge behind it; the small mouth beneath the snout, with its two pairs of barbels
var zf=-0.02*Lk;
var LR=frame(-0.03),lc=av(LR.p,LR.a2,-0.28*LR.rb),fwd=[-LR.t[0],-LR.t[1],-LR.t[2]],lr=frame(0).rw*0.773,LIP=cf(mix(base,[240,212,196],0.55));
[1,-1].forEach(function(sd){var ph=sd>0?0.45:3.1416-0.45,E=surf(0.06,ph,0.012),ef=M.faces(E.p,E.n);
if(ef>0.05&&dp>16){var tu=E.R.t,tv=[E.n[1]*tu[2]-E.n[2]*tu[1],E.n[2]*tu[0]-E.n[0]*tu[2],E.n[0]*tu[1]-E.n[1]*tu[0]];if(tv[1]<0)tv=[-tv[0],-tv[1],-tv[2]];
var er=0.018*Lk,ne=big?14:8,EY=function(r,dv){var q=[];for(var j=0;j<ne;j++){var a=j/ne*6.2832;q.push([E.p[0]+tu[0]*r*Math.cos(a)+tv[0]*(r*Math.sin(a)+(dv||0)),E.p[1]+tu[1]*r*Math.cos(a)+tv[1]*(r*Math.sin(a)+(dv||0)),E.p[2]+tu[2]*r*Math.cos(a)+tv[2]*(r*Math.sin(a)+(dv||0))]);}return q;};
if(dp<60)M.dot(E.p,er*0.8,cf([20,18,20]),{z:zf});
else{M.poly(EY(er*1.25),cf(mix(base,[150,140,136],0.35)),{flat:1,z:zf});M.poly(EY(er),cf([196,210,212]),{flat:1,z:zf*1.05});M.poly(EY(er*0.52,-er*0.05),cf([16,16,20]),{flat:1,z:zf*1.1});
M.dot(av(av(E.p,tu,-er*0.22),tv,er*0.3),er*0.18,[255,254,248],{z:zf*1.2,a:0.9});}}
if(dp>60){var g=[];for(k=0;k<=8;k++){var a2=-1.0+1.95*k/8;g.push(surf(0.17+0.04*Math.cos(a2*0.95),sd>0?a2:3.1416-a2,0.008).p);}var gm=surf(0.2,sd>0?0:3.1416);if(M.faces(gm.p,gm.n)>0.05)M.line(g,0.009*Lk,mix(base,[120,100,94],0.45),{a:0.65,z:-0.05*Lk});}
if(dp>70){var m0=av(av(lc,fwd,0.01*Lk),LR.a1,sd*lr*0.9),R0=frame(-0.02),fw=[-R0.t[0],-R0.t[1],-R0.t[2]],ot=R0.a1,dw=R0.a2;
M.line([m0,av(av(m0,ot,sd*0.0094*Lk),dw,-0.0156*Lk),av(av(av(m0,fw,-0.0094*Lk),ot,sd*0.0172*Lk),dw,-0.0312*Lk)],0.0075*Lk,cf(mix(base,[236,206,186],0.6)),{z:zf});
var m1=av(av(av(lc,fwd,0.006*Lk),LR.a2,lr*0.72),LR.a1,sd*lr*0.6);M.line([m1,av(av(av(m1,fw,0.0045*Lk),ot,sd*0.0101*Lk),dw,-0.0101*Lk)],0.0055*Lk,cf(mix(base,[236,206,186],0.6)),{z:zf});}});
M.loft([{p:av(lc,fwd,-0.02*Lk),r:[lr*1.1,lr*0.95,lr*1.0],v:0},{p:av(lc,fwd,0.004*Lk),r:[lr,lr*0.86,lr*0.9],v:0.4},{p:av(lc,fwd,0.018*Lk),r:[lr*0.96,lr*0.8,lr*0.86],v:0.7},{p:av(lc,fwd,0.026*Lk),r:[lr*0.7,lr*0.56,lr*0.62],v:1}],0,function(){return LIP;},{hi:HI,lo:LO,nmin:big?12:8,z:-0.004*Lk});   // (its lips)
if(dp>50){var mc=av(lc,fwd,0.0285*Lk),mq=[];for(k=0;k<10;k++){var ag=k/10*6.2832;mq.push(av(av(mc,LR.a1,Math.cos(ag)*lr*0.42),LR.a2,Math.sin(ag)*lr*0.3));}if(M.faces(mc,fwd)>-0.1)M.poly(mq,cf([92,40,40]),{flat:1,z:-0.02*Lk});}
if(big)[1,-1].forEach(function(sd){var q=surf(-0.008,sd>0?0.7:3.1416-0.7,0.01);if(M.faces(q.p,q.n)>0.1)M.dot(q.p,0.0045*Lk,cf(mix(base,[60,50,50],0.45)),{z:-0.05*Lk,a:0.8});});   // (its nostrils)
// its scales: faint arcs over the back, each opening toward the head, in the shade of the colour they lie on
if(dp>170)for(var sf=0.22;sf<0.9;sf+=0.02)for(var sa=-0.35;sa<3.5;sa+=0.27){var row=Math.round((sf-0.22)/0.02),a3=sa+(row%2)*0.13,q=surf(sf,a3,0.004);if(M.faces(q.p,q.n)<0.15)continue;
var cc=colAt(sf,Math.sin(a3),Math.cos(a3));var sc=big?(function(){var c4=base;PC.forEach(function(pc){if(inPoly(pc.p,sf,1-a3/1.5708))c4=pc.c;});return c4;})():cc;M.line([surf(sf-0.009,a3-0.13,0.006).p,surf(sf-0.002,a3-0.1,0.006).p,surf(sf+0.004,a3,0.006).p,surf(sf-0.002,a3+0.1,0.006).p,surf(sf-0.009,a3+0.13,0.006).p],0.004*Lk,mix(sc,[70,40,36],0.5),{a:sc===base?0.14:0.2,z:-0.04*Lk});}
if(pat.sheen&&M.dp>8){var sh=[];for(i=0;i<=6;i++)sh.push(surf(0.12+i/6*0.55,air?1.13:1.46,0.01).p);M.line(sh,0.03*Lk,[255,255,250],{a:pat.sheen*(air?1.0:0.7)*(big?0.6:1),z:big?-0.04*Lk:-0.01});}
c3Paint(ctx,M,{ls:L.ls,tint:[1,1,1],night:false,fur:0});
}
// ---------- the small creatures' own painter ----------
// Built of the same parts as the larger animals, but each point of the picture is worked out by itself: what lies nearest there, which way it faces, the sun
// and the sky on it, its gloss and what is mirrored in it, the shade of what stands beside it, and the shadow it throws. They are kept once painted (crit), so
// this can be afforded. What a part is made of is told with it (o): sp, gl: how strong and how sharp its shine; env: how much of the sky it mirrors; metal: its
// shine in its own colour; irid: colours that turn with the angle; wrap: how far light creeps round it (skin, wax); bump: a fine relief, a height at a point.
var S3W=1,C3RAS=null,RB={n:0},C3TEX={};
function rasBuf(n){if(RB.n<n){n=Math.ceil(n*1.2);RB={n:n,z:new Float32Array(n),f:new Int32Array(n),a:new Float32Array(n*10),c:new Float32Array(n*4),s:new Float32Array(n),o:new Float32Array(n)};}return RB;}
// a wing's pattern, drawn flat once and then laid on the wing: draw(x, size) paints it in a square; it is kept in the light's own (squared) measure
function rasTex(key,size,draw){
var id=key+'|'+size,T=C3TEX[id];if(T)return T;
S3W=size<=32?3:size<=64?2.2:size<=128?1.35:1;var c=mkCanvas(size,size),x=c.getContext('2d',{willReadFrequently:true});draw(x,size);var d=x.getImageData(0,0,size,size).data,n=size*size,q=new Float32Array(n*4),i;
for(i=0;i<n*4;i+=4){var a=d[i+3]/255,r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255;q[i]=r*r*a;q[i+1]=g*g*a;q[i+2]=b*b*a;q[i+3]=a;}
return C3TEX[id]={w:size,d:q,cv:c,key:id};}
function rasN(x,y,z){   // a smooth noise, 0..1
var xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),u=x-xi,v=y-yi,w=z-zi;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
function h(a,b,c){var q=Math.imul(a,374761393)+Math.imul(b,668265263)+Math.imul(c,2147483647-1640531526);q=Math.imul(q^(q>>>13),1274126177);return((q^(q>>>16))>>>0)/4294967296;}
var a0=h(xi,yi,zi),a1=h(xi+1,yi,zi),b0=h(xi,yi+1,zi),b1=h(xi+1,yi+1,zi),c0=h(xi,yi,zi+1),c1=h(xi+1,yi,zi+1),d0=h(xi,yi+1,zi+1),d1=h(xi+1,yi+1,zi+1);
var p=a0+(a1-a0)*u,q=b0+(b1-b0)*u,r=c0+(c1-c0)*u,s=d0+(d1-d0)*u;p+=(q-p)*v;r+=(s-r)*v;return p+(r-p)*w;}
function c3Ras(ctx,M,L){
var ps=M.parts,i,j,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,sc=M.sc;
function bb(x,y,r){if(x-r<x0)x0=x-r;if(y-r<y0)y0=y-r;if(x+r>x1)x1=x+r;if(y+r>y1)y1=y+r;}
for(i=0;i<ps.length;i++){var p=ps[i];if(p.t===5)for(j=0;j<4;j++)bb(p.V[j].x,p.V[j].y,0);else if(p.t===4||p.t===3)for(j=0;j<p.P.length;j++)bb(p.P[j].x,p.P[j].y,p.t===3?p.w:0);else if(p.t===0){bb(p.A.x,p.A.y,p.ra);bb(p.B.x,p.B.y,p.rb);}else if(p.t===2)bb(p.A.x,p.A.y,p.ra*(p.o.glow?1:1));else if(p.t===6)for(j=0;j<p.G.length;j++)bb(p.G[j].x,p.G[j].y,0);}
if(!(x1>x0&&y1>y0))return;
var pw=Math.ceil((x1-x0)*sc)+4,ph=Math.ceil((y1-y0)*sc)+4;if(pw>2400||ph>2400)return;var SS=Math.max(pw,ph)<56?3:2;
if(pw*ph*SS*SS>1.3e6)SS=Math.max(1,Math.sqrt(1.3e6/(pw*ph)));if(SS!==3&&SS!==2)SS=SS>=1.5?2:1;
var EX=Math.max(pw,ph)*0.72,K=sc*SS,w=pw*SS,h=ph*SS,n=w*h,B=rasBuf(n),Z=B.z,F=B.f,A=B.a,C=B.c,Sh=B.s,Sa=B.o,ox=x0-2/sc,oy=y0-2/sc,dp=EX*SS,Zs=K;
Z.fill(1e9,0,n);F.fill(-1,0,n);C.fill(0,0,n*4);
var FS=[],TR=[],T=L.tint||[1,1,1],SMK=1+1.15*s3S(64,20,EX);   // (SMK: standing small, its thinnest parts are drawn a little stronger, or they would be lost)
// the light: the sun from the picture's own side, the sky above, what the ground throws back from below
var lx=L.ls?L.ls[0]:0.7,ly=L.ls?L.ls[1]:-0.7,ll=Math.hypot(lx,ly)||1;lx=lx/ll*0.74;ly=ly/ll*0.74;var lz=-0.67;ll=Math.hypot(lx,ly,lz);lx/=ll;ly/=ll;lz/=ll;
var U=M.up,nt=!!L.night,SUN=nt?[0.86,0.94,1.12]:[1.12,1.02,0.86],SKY=nt?[0.4,0.47,0.64]:[0.42,0.5,0.6],GRD=nt?[0.18,0.19,0.18]:[0.27,0.25,0.17],hx=lx,hy=ly,hz=lz-1,hl=Math.hypot(hx,hy,hz);hx/=hl;hy/=hl;hz/=hl;
var BV=M.bv,O3=[0,0,0];
function shade(c0,c1,c2,nx,ny,nz,o,sh,ao){   // its colour in this light, in the light's own measure, into O3
var ndv=-nz;if(ndv<0.02)ndv=0.02;
var wr=o.wrap===undefined?0.12:o.wrap,ndl=nx*lx+ny*ly+nz*lz,d=(ndl+wr)/(1+wr);d=d<0?0:d;var up=0.5+0.5*(nx*U[0]+ny*U[1]+nz*U[2]);
var r=c0/255,g=c1/255,b=c2/255;r*=r;g*=g;b*=b;
if(o.flat){O3[0]=r;O3[1]=g;O3[2]=b;return;}
var gl=o.gl===undefined?0.3:o.gl,sp=o.sp===undefined?0.35:o.sp,met=o.metal||0,F0=0.045,fr=1-ndv;fr=fr*fr*fr*fr*fr*(0.25+0.75*gl);
var ir0=1,ir1=1,ir2=1;if(o.irid&&!met){var p7=(1-ndv)*9+(o.irp||0);ir0=1+o.irid*Math.cos(p7);ir1=1+o.irid*Math.cos(p7+2.1);ir2=1+o.irid*Math.cos(p7+4.2);}   // (a film's colours, in what it mirrors)
if(o.irid&&met){var ph5=o.irid*(1-ndv)*6.2832,cc=0.5+0.5*Math.cos(ph5),c3=0.5+0.5*Math.cos(ph5+2.1),c4=0.5+0.5*Math.cos(ph5+4.2),q5=(1-ndv)*0.75;r=r*(1-q5)+q5*(r+g+b)/1.6*cc;g=g*(1-q5)+q5*(r+g+b)/1.6*c3;b=b*(1-q5)+q5*(r+g+b)/1.6*c4;}
var ds=d*sh,ambk=ao*(0.72+0.28*up),lr=SUN[0]*ds+(GRD[0]+(SKY[0]-GRD[0])*up)*ambk,lg=SUN[1]*ds+(GRD[1]+(SKY[1]-GRD[1])*up)*ambk,lb=SUN[2]*ds+(GRD[2]+(SKY[2]-GRD[2])*up)*ambk;
if(wr>0.2){var tq=Math.max(0,1-Math.abs(d-0.22)*3.4)*(wr-0.2)*0.55*sh;lr+=tq;lg+=tq*0.62;}   // (light that has gone a little way through it, warm where the shade begins)
var km=1-met*0.75,R=r*lr*km,G=g*lg*km,BB=b*lb*km;
// what it mirrors: the sun as a spark or a sheen, the sky over it, the dark ground under it
var ndh=nx*hx+ny*hy+nz*hz;if(ndh>0&&ndl>-0.1){var pw5=Math.pow(2,1.5+gl*8.2),s=Math.pow(ndh,pw5)*(pw5+8)/38*sp*sh*(ndl<0.1?(ndl+0.1)*5:1)*(nt?0.8:1);if(s>3)s=3;R+=s*SUN[0]*(1-met+met*r*1.6);G+=s*SUN[1]*(1-met+met*g*1.6);BB+=s*SUN[2]*(1-met+met*b*1.6);}
var ev=o.env===undefined?0.25:o.env;if(ev>0){
var ru=2*ndv*(nx*U[0]+ny*U[1]+nz*U[2])+U[2],bl=0.55-0.42*gl,e=(ru+bl*0.5)/bl;e=e<0?0:e>1?1:e;e=e*e*(3-2*e);var zt=ru<0?0:ru,er=(0.16+(0.95-0.42*zt-0.16)*e),eg=(0.15+(0.98-0.3*zt-0.15)*e),eb=(0.1+(1.0-0.05*zt-0.1)*e),fk=ev*(F0+(1-F0)*fr)*(0.35+0.65*ao)*(nt?0.6:1);
if(met){var mk=ev*met*0.85*(0.4+0.6*ao)*(nt?0.4:1);R+=er*(fk*(1-met)+mk*(r+(1-r)*fr));G+=eg*(fk*(1-met)+mk*(g+(1-g)*fr));BB+=eb*(fk*(1-met)+mk*(b+(1-b)*fr));}else{R+=er*fk*ir0;G+=eg*fk*ir1;BB+=eb*fk*ir2;}}
if(o.rim){var rm=(1-ndv);rm=rm*rm*rm*o.rim*(0.3+0.7*up)*ao;R+=rm*SKY[0]*1.4*(0.4+0.6*r);G+=rm*SKY[1]*1.4*(0.4+0.6*g);BB+=rm*SKY[2]*1.4*(0.4+0.6*b);}
if(o.em){R+=r*o.em;G+=g*o.em;BB+=b*o.em;}
O3[0]=R;O3[1]=G;O3[2]=BB;}
function att(v){if(v.at)return v.at;var a=v.n[0],b=v.n[1],c=v.n[2],l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;if(v.nx){a+=v.nx[0];b+=v.nx[1];c+=v.nx[2];}var P=v.P||[0,0,0];return v.at=[(v.x-ox)*K,(v.y-oy)*K,v.z*Zs,a,b,c,v.s.k,v.sn,v.cs,v.s.v===undefined?0:v.s.v,P[0],P[1],P[2]];}
function tri(a,b,c,id){
var ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],D=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(D)<1e-7)return;
var X0=Math.max(0,Math.floor(Math.min(ax,bx,cx)-0.5)),X1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)-0.5)),Y0=Math.max(0,Math.floor(Math.min(ay,by,cy)-0.5)),Y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)-0.5)),iD=1/D,e=-1e-4;
var d1=(cy-ay)*iD,d2=-(by-ay)*iD;
for(var y=Y0;y<=Y1;y++){var py=y+0.5-ay,px=X0+0.5-ax,u=(px*(cy-ay)-py*(cx-ax))*iD,v=((bx-ax)*py-(by-ay)*px)*iD,o=y*w+X0;
for(var x=X0;x<=X1;x++,o++,u+=d1,v+=d2){if(u<e||v<e||u+v>1.0001)continue;var t=1-u-v,z=a[2]*t+b[2]*u+c[2]*v;if(z>=Z[o])continue;Z[o]=z;F[o]=id;var q=o*10;
for(var k=0;k<10;k++)A[q+k]=a[k+3]*t+b[k+3]*u+c[k+3]*v;}}}
// a rounded rod between two points
function rod(ax,ay,az,ra,bx,by,bz,rb,id,Pa,Pb){
var dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1e-9,rm=Math.max(ra,rb)+1,X0=Math.max(0,Math.floor(Math.min(ax,bx)-rm)),X1=Math.min(w-1,Math.ceil(Math.max(ax,bx)+rm)),Y0=Math.max(0,Math.floor(Math.min(ay,by)-rm)),Y1=Math.min(h-1,Math.ceil(Math.max(ay,by)+rm)),l=Math.sqrt(l2);
for(var y=Y0;y<=Y1;y++)for(var x=X0,o=y*w+X0;x<=X1;x++,o++){var px=x+0.5-ax,py=y+0.5-ay,u=(px*dx+py*dy)/l2;u=u<0?0:u>1?1:u;var qx=px-dx*u,qy=py-dy*u,r=ra+(rb-ra)*u,q2=qx*qx+qy*qy;if(q2>r*r)continue;var dz=Math.sqrt(r*r-q2),z=az+(bz-az)*u-dz;if(z>=Z[o])continue;Z[o]=z;F[o]=id;var q=o*10;A[q]=qx/r;A[q+1]=qy/r;A[q+2]=-dz/r;A[q+3]=u;A[q+4]=-(qx*U[0]+qy*U[1])/r*-1;A[q+5]=0;A[q+6]=u;
A[q+7]=Pa[0]+(Pb[0]-Pa[0])*u;A[q+8]=Pa[1]+(Pb[1]-Pa[1])*u;A[q+9]=Pa[2]+(Pb[2]-Pa[2])*u;}}
function flatF(p){   // the plane of a flat part, its face toward us
var Q=p.P,m=Q.length,k,cx=0,cy=0,cz=0,nx=0,ny=0,nz=0;for(k=0;k<m;k++){cx+=Q[k].x;cy+=Q[k].y;cz+=Q[k].z;var a=Q[k],b=Q[(k+1)%m];nx+=(a.y-b.y)*(a.z+b.z);ny+=(a.z-b.z)*(a.x+b.x);nz+=(a.x-b.x)*(a.y+b.y);}
var l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(nz>0){nx=-nx;ny=-ny;nz=-nz;}
var N=[nx,ny,nz];if(p.nv){var l4=Math.hypot(p.nv[0],p.nv[1],p.nv[2])||1;N=[p.nv[0]/l4,p.nv[1]/l4,p.nv[2]/l4];if(N[2]>0)N=[-N[0],-N[1],-N[2]];}
return{c:[(cx/m-ox)*K,(cy/m-oy)*K,cz/m*Zs],n:[nx,ny,Math.min(-0.04,nz)],N:N,X:Q.map(function(q){return(q.x-ox)*K;}),Y:Q.map(function(q){return(q.y-oy)*K;})};}
function polyScan(f,fn){var X=f.X,Y=f.Y,m=X.length,k,lo=1e9,hi=-1e9;for(k=0;k<m;k++){lo=Math.min(lo,Y[k]);hi=Math.max(hi,Y[k]);}
for(var y=Math.max(0,Math.floor(lo-0.5));y<=Math.min(h-1,Math.ceil(hi-0.5));y++){var yc=y+0.5,xs=[];for(k=0;k<m;k++){var a=k,b=(k+1)%m;if((Y[a]<=yc)!==(Y[b]<=yc))xs.push(X[a]+(yc-Y[a])/(Y[b]-Y[a])*(X[b]-X[a]));}
xs.sort(function(a,b){return a-b;});for(k=0;k+1<xs.length;k+=2)for(var x=Math.max(0,Math.ceil(xs[k]-0.5));x<=Math.min(w-1,Math.floor(xs[k+1]-0.5));x++)fn(y*w+x,f.c[2]-(f.n[0]*(x+0.5-f.c[0])+f.n[1]*(yc-f.c[1]))/f.n[2]);}}
var zb=-0.0004*dp;
for(i=0;i<ps.length;i++){p=ps[i];var o=p.o,zo=(o.z||0)*M.kz*Zs*0.35;   // (its place in the older painter's order counts for a little here: marks lie just over what they are laid on)
if(p.t===5){var ff=p.V[0].s.f,id=FS.length-1;if(id<0||FS[id].f!==ff||FS[id].o!==o){id++;FS.push({f:ff,o:o});}var a0=att(p.V[0]),a1=att(p.V[1]),a2=att(p.V[2]),a3=att(p.V[3]);tri(a0,a1,a2,id);tri(a0,a2,a3,id);}
else if(p.t===0){FS.push({c:p.col,o:o});rod((p.A.x-ox)*K,(p.A.y-oy)*K,p.A.d*M.kz*Zs+zo,Math.max(0.55,p.ra*K),(p.B.x-ox)*K,(p.B.y-oy)*K,p.B.d*M.kz*Zs+zo,Math.max(0.55,p.rb*K),FS.length-1,p.oa||[0,1,0],p.ob||[0,1,0]);}
else if(p.t===2){if(o.a!==undefined&&o.a<0.97||o.glow){TR.push(p);continue;}FS.push({c:p.col,o:o});rod((p.A.x-ox)*K,(p.A.y-oy)*K,p.A.d*M.kz*Zs+zo,Math.max(0.5,p.ra*K),(p.A.x-ox)*K,(p.A.y-oy)*K,p.A.d*M.kz*Zs+zo,Math.max(0.5,p.ra*K),FS.length-1,p.oa||[0,1,0],p.oa||[0,1,0]);}
else if(p.t===3){var hw=Math.max(p.w*(p.ln?1:1+(SMK-1)*0.3),(o.min||0.4)*(p.ln?1:SMK)/sc)*K/2;if((o.a!==undefined&&o.a<0.97)||hw<0.75){TR.push(p);continue;}FS.push({c:p.col,o:o});for(j=0;j+1<p.P.length;j++){var qa=p.P[j],qb=p.P[j+1],u0=j/(p.P.length-1),u1=(j+1)/(p.P.length-1),h0=o.tp?hw*(1-(1-o.tp)*u0):hw,h1=o.tp?hw*(1-(1-o.tp)*u1):hw;rod((qa.x-ox)*K,(qa.y-oy)*K,qa.d*M.kz*Zs+zo,Math.max(0.6,h0),(qb.x-ox)*K,(qb.y-oy)*K,qb.d*M.kz*Zs+zo,Math.max(0.6,h1),FS.length-1,p.op?p.op[j]:[0,1,0],p.op?p.op[j+1]:[0,1,0]);}}
else if(p.t===4){if(o.a!==undefined&&o.a<0.97){TR.push(p);continue;}FS.push({c:p.col,o:o});var id4=FS.length-1,f4=flatF(p);polyScan(f4,function(s,z){z+=zo+(o.d!==undefined?zb:0);if(z>=Z[s])return;Z[s]=z;F[s]=id4;var q=s*10;A[q]=f4.N[0];A[q+1]=f4.N[1];A[q+2]=f4.N[2];A[q+3]=0;A[q+4]=0;A[q+5]=0;A[q+6]=0;A[q+7]=0;A[q+8]=1;A[q+9]=0;});}
else if(p.t===6){if(!o.solid){TR.push(p);continue;}sheet(p,1);}}
// a sheet (a wing): a net of points with a pattern laid on it; ps6 1: it hides what is behind it, 0: seen through, laid on afterwards
function tex(X,u,v){var W1=X.w,D=X.d,fx=u*W1-0.5,fy=v*W1-0.5;if(fx<0)fx=0;if(fy<0)fy=0;if(fx>W1-1.001)fx=W1-1.001;if(fy>W1-1.001)fy=W1-1.001;var a=fx|0,b=fy|0;fx-=a;fy-=b;var o=(b*W1+a)*4,o2=o+W1*4,k0=(1-fx)*(1-fy),k1=fx*(1-fy),k2=(1-fx)*fy,k3=fx*fy;
TX[0]=D[o]*k0+D[o+4]*k1+D[o2]*k2+D[o2+4]*k3;TX[1]=D[o+1]*k0+D[o+5]*k1+D[o2+1]*k2+D[o2+5]*k3;TX[2]=D[o+2]*k0+D[o+6]*k1+D[o2+2]*k2+D[o2+6]*k3;TX[3]=D[o+3]*k0+D[o+7]*k1+D[o2+3]*k2+D[o2+7]*k3;}
function sheet(p,solid){
var G=p.G,nA=p.nA,nB=p.nB,o=p.o,id=-1,X=p.tex;if(solid){id=FS.length;FS.push({x:X,x2:p.tex2,o:o});}
function q3(v){return v.at||(v.at=[(v.x-ox)*K,(v.y-oy)*K,v.z*Zs+zoS,v.n[0],v.n[1],v.n[2],v.u,v.v,v.P[0],v.P[1],v.P[2]]);}var zoS=(o.z||0)*M.kz*Zs*0.35;
function t3(a,b,c){var ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1],D=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(D)<1e-7)return;
var X0=Math.max(0,Math.floor(Math.min(ax,bx,cx)-0.5)),X1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx)-0.5)),Y0=Math.max(0,Math.floor(Math.min(ay,by,cy)-0.5)),Y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)-0.5)),iD=1/D,e=solid?-1e-4:0;
for(var y=Y0;y<=Y1;y++)for(var x=X0,s=y*w+X0;x<=X1;x++,s++){var px=x+0.5-ax,py=y+0.5-ay,u=(px*(cy-ay)-py*(cx-ax))*iD,v=((bx-ax)*py-(by-ay)*px)*iD;if(u<e||v<e||u+v>=1-e||(!solid&&(u+v>=1)))continue;var t=1-u-v,z=a[2]*t+b[2]*u+c[2]*v;if(z>=Z[s])continue;
var tu=a[6]*t+b[6]*u+c[6]*v,tv=a[7]*t+b[7]*u+c[7]*v,nx=a[3]*t+b[3]*u+c[3]*v,ny=a[4]*t+b[4]*u+c[4]*v,nz=a[5]*t+b[5]*u+c[5]*v,bk=nz>0;if(bk){nx=-nx;ny=-ny;nz=-nz;}
tex(bk&&p.tex2?p.tex2:X,tu,tv);if(TX[3]<0.004)continue;
if(solid){if(TX[3]<0.5)continue;Z[s]=z;F[s]=id;var q=s*10;A[q]=nx;A[q+1]=ny;A[q+2]=nz;A[q+3]=TX[0]/TX[3];A[q+4]=TX[1]/TX[3];A[q+5]=TX[2]/TX[3];A[q+6]=bk?1:0;A[q+7]=a[8]*t+b[8]*u+c[8]*v;A[q+8]=a[9]*t+b[9]*u+c[9]*v;A[q+9]=a[10]*t+b[10]*u+c[10]*v;}
else{var al=TX[3]*(o.a===undefined?1:o.a),ln=Math.hypot(nx,ny,nz)||1;shade(Math.sqrt(TX[0]/TX[3])*255,Math.sqrt(TX[1]/TX[3])*255,Math.sqrt(TX[2]/TX[3])*255,nx/ln,ny/ln,nz/ln,o,Sh[s]||1,1);
var gle=Math.max(O3[0],O3[1],O3[2]),ga=o.glint?Math.min(0.5,Math.max(0,gle-0.7)*o.glint*0.6):0,a2=al+(1-al)*ga,q4=s*4,ia=1-a2;C[q4]=C[q4]*ia+O3[0]*a2;C[q4+1]=C[q4+1]*ia+O3[1]*a2;C[q4+2]=C[q4+2]*ia+O3[2]*a2;C[q4+3]=C[q4+3]*ia+a2;}}}
for(var a=0;a<nA;a++)for(var b=0;b<nB;b++){var v0=q3(G[a*(nB+1)+b]),v1=q3(G[(a+1)*(nB+1)+b]),v2=q3(G[(a+1)*(nB+1)+b+1]),v3=q3(G[a*(nB+1)+b+1]);t3(v0,v1,v2);t3(v0,v2,v3);}}
// all is laid out: now each point is lit
var r1=Math.max(1.5,dp*0.03),r2=Math.max(3,dp*0.085),DR=[[1,0],[0.7,0.7],[0,1],[-0.7,0.7],[-1,0],[-0.7,-0.7],[0,-1],[0.7,-0.7]],OF=[];
DR.forEach(function(d,k){var r=k%2?r2:r1;OF.push([Math.round(d[0]*r),Math.round(d[1]*r),r]);OF.push([Math.round(-d[1]*r2*0.55),Math.round(d[0]*r2*0.55),r2*0.55]);});
var nS=EX<26?5:9,sl=dp*0.34/nS,bmp=M.dp*1>46;
for(var y=0,s=0;y<h;y++)for(var x=0;x<w;x++,s++){
var fi=F[s];if(fi<0){Sh[s]=1;continue;}
var S=FS[fi],os=S.o,q=s*10,nx=A[q],ny=A[q+1],nz=A[q+2],nl=Math.hypot(nx,ny,nz)||1,z0=Z[s],c;nx/=nl;ny/=nl;nz/=nl;if(nz>0){nx*=0.98;nz=-0.02;}
var ci,cr,cg,cb;
if(S.x){cr=Math.sqrt(A[q+3])*255;cg=Math.sqrt(A[q+4])*255;cb=Math.sqrt(A[q+5])*255;}
else{ci=S.c||S.f(A[q+3],A[q+4],A[q+5],A[q+6],A[q+7],A[q+8],A[q+9]);cr=ci[0];cg=ci[1];cb=ci[2];
if(os.bump&&bmp){var bx=A[q+7],by=A[q+8],bz=A[q+9],eb=0.004,h0=os.bump(bx,by,bz,A[q+3],A[q+4],A[q+5],A[q+6]),g0=(os.bump(bx+eb,by,bz,A[q+3],A[q+4],A[q+5],A[q+6])-h0)/eb,g1=(os.bump(bx,by+eb,bz,A[q+3],A[q+4],A[q+5],A[q+6])-h0)/eb,g2=(os.bump(bx,by,bz+eb,A[q+3],A[q+4],A[q+5],A[q+6])-h0)/eb,gx=g0*BV[0][0]+g1*BV[1][0]+g2*BV[2][0],gy=g0*BV[0][1]+g1*BV[1][1]+g2*BV[2][1],gz=g0*BV[0][2]+g1*BV[1][2]+g2*BV[2][2],gd=gx*nx+gy*ny+gz*nz;nx-=gx-gd*nx;ny-=gy-gd*ny;nz-=gz-gd*nz;nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;if(nz>-0.02)nz=-0.02;}}
var ao=1,sh=1;
if(!os.flat){var bi=(x&1)+(y&1)*w,sb=s-bi;
if(bi&&F[sb]===fi&&Math.abs(Z[sb]-z0)<dp*0.02){ao=Sa[sb];sh=(Sh[sb]-0.4)/0.6;}
else{
var oc=0,iz=1/Math.min(-0.25,nz);for(var k=0;k<16;k++){var D=OF[k],xx=x+D[0],yy=y+D[1];if(xx<0||yy<0||xx>=w||yy>=h)continue;var zn=Z[yy*w+xx];if(zn>1e8)continue;var pl=z0-(nx*D[0]+ny*D[1])*iz,df=(pl-zn)/D[2];if(df>0.12)oc+=df>2.6?0.25:Math.min(1,(df-0.12)*1.1);}
ao=1-oc/16*1.25;ao=ao<0.12?0.12:ao;
var hid=0,jt=(((x>>1)*7+(y>>1)*13)%5)/5;for(k=0;k<nS;k++){var tt=(k+0.6+jt*0.8)*sl,sx=Math.round(x+lx*tt),sy=Math.round(y+ly*tt);if(sx<0||sy<0||sx>=w||sy>=h)break;var zr=z0+lz*tt-dp*0.012-tt*0.06,zz=Z[sy*w+sx];if(zz<zr&&zz>zr-dp*0.22)hid++;}
sh=1-Math.min(1,hid/(nS<6?1.4:2.2))*0.78;}
Sa[s]=ao;}
Sh[s]=0.4+0.6*sh;
shade(cr,cg,cb,nx,ny,nz,os,sh,ao);q=s*4;C[q]=O3[0];C[q+1]=O3[1];C[q+2]=O3[2];C[q+3]=1;}
// what is seen through, and hairs and feelers finer than a point: far ones first
TR.sort(function(p,q){return q.d-p.d;});
function put(s,r,g,b,a){var q=s*4,ia=1-a;C[q]=C[q]*ia+r*a;C[q+1]=C[q+1]*ia+g*a;C[q+2]=C[q+2]*ia+b*a;C[q+3]=C[q+3]*ia+a;}
TR.forEach(function(p){var o=p.o,zo=(o.z||0)*M.kz*Zs*0.35-dp*0.004,a=o.a===undefined?1:o.a;
if(p.t===6)sheet(p,0);
else if(p.t===4){var f=flatF(p);shade(p.col[0],p.col[1],p.col[2],f.N[0],f.N[1],f.N[2],o,1,1);var r=O3[0],g=O3[1],b=O3[2];polyScan(f,function(s,z){if(z+zo<Z[s])put(s,r,g,b,a);});}
else if(p.t===2){var ax=(p.A.x-ox)*K,ay=(p.A.y-oy)*K,ra=Math.max(0.6,p.ra*K),zz=p.A.d*M.kz*Zs+zo-ra*0.5,c=p.col;for(var y=Math.max(0,Math.floor(ay-ra));y<=Math.min(h-1,Math.ceil(ay+ra));y++)for(var x=Math.max(0,Math.floor(ax-ra));x<=Math.min(w-1,Math.ceil(ax+ra));x++){var d=Math.hypot(x+0.5-ax,y+0.5-ay)/ra;if(d>1||zz>Z[y*w+x])continue;var k=o.glow?(1-d)*(1-d)*o.glow*1.2:a*Math.min(1,(1-d)*ra);put(y*w+x,c[0]*c[0]/65025*(o.glow?1.6:1),c[1]*c[1]/65025*(o.glow?1.6:1),c[2]*c[2]/65025*(o.glow?1.6:1),Math.min(1,k));}}
else if(p.t===3){var hw=Math.max(p.w*(p.ln?1:1+(SMK-1)*0.3),(o.min||0.4)*(p.ln?1:SMK)/sc)*K/2,m=p.P.length,ln=p.ln;for(var j=0;j+1<m;j++){var A1=p.P[j],B1=p.P[j+1],ax2=(A1.x-ox)*K,ay2=(A1.y-oy)*K,bx2=(B1.x-ox)*K,by2=(B1.y-oy)*K,az=A1.d*M.kz*Zs+zo,bz=B1.d*M.kz*Zs+zo,dx=bx2-ax2,dy=by2-ay2,l2=dx*dx+dy*dy||1e-9,l=Math.sqrt(l2),nn;
// (a thin thing is lit as the round thread it is; a hair, as the skin it stands on)
if(ln){nn=ln;}else{var tz=(bz-az)/l,ex=lx,ey=ly,tx=dx/l,ty=dy/l,tn=Math.hypot(tx,ty,tz),dd=(lx*tx+ly*ty+lz*tz)/(tn*tn);nn=[lx-tx*dd,ly-ty*dd,lz-tz*dd-0.4];var nl2=Math.hypot(nn[0],nn[1],nn[2])||1;nn=[nn[0]/nl2,nn[1]/nl2,nn[2]/nl2];}
shade(p.col[0],p.col[1],p.col[2],nn[0],nn[1],nn[2],{sp:(o.sp===undefined?0.35:o.sp)*0.25,gl:0.3,env:0.06,wrap:o.wrap,flat:o.flat},1,ln?0.95:0.9);var r3=O3[0],g3=O3[1],b3=O3[2],u0=j/(m-1),u1=(j+1)/(m-1),h0=o.tp!==undefined?hw*(1-(1-o.tp)*u0):hw,h1=o.tp!==undefined?hw*(1-(1-o.tp)*u1):hw,rm=Math.max(h0,h1)+1;
for(var y2=Math.max(0,Math.floor(Math.min(ay2,by2)-rm));y2<=Math.min(h-1,Math.ceil(Math.max(ay2,by2)+rm));y2++)for(var x2=Math.max(0,Math.floor(Math.min(ax2,bx2)-rm));x2<=Math.min(w-1,Math.ceil(Math.max(ax2,bx2)+rm));x2++){var qx=x2+0.5-ax2,qy=y2+0.5-ay2,u=(qx*dx+qy*dy)/l2;if(u<0){if(j)continue;u=0;}if(u>1)u=1;var d3=Math.hypot(qx-dx*u,qy-dy*u),hh=h0+(h1-h0)*u,cv=Math.min(1,hh-d3+0.5)*Math.min(1,hh*2);if(cv<=0.01)continue;var s2=y2*w+x2;if(az+(bz-az)*u>Z[s2])continue;put(s2,r3,g3,b3,a*cv);}}}
});
// drawn down to the picture's own points, out of the light's measure into colour
var cv=RB.cv||(RB.cv=mkCanvas(8,8));if(cv.width<pw||cv.height<ph){cv.width=Math.max(cv.width,pw+16);cv.height=Math.max(cv.height,ph+16);}
var xx2=cv.getContext('2d',{willReadFrequently:true}),im=xx2.createImageData(pw,ph),D8=im.data,iS=1/(SS*SS);
for(y=0;y<ph;y++)for(x=0;x<pw;x++){var R=0,G=0,Bb=0,Aa=0;for(j=0;j<SS;j++)for(i=0;i<SS;i++){q=((y*SS+j)*w+x*SS+i)*4;if(C[q+3]<=0)continue;R+=C[q];G+=C[q+1];Bb+=C[q+2];Aa+=C[q+3];}
if(Aa<=0)continue;q=(y*pw+x)*4;R/=Aa;G/=Aa;Bb/=Aa;   // (the brightest parts are eased off, not cut off)
if(R>0.8)R=0.8+0.2*(1-Math.exp(-(R-0.8)*3));if(G>0.8)G=0.8+0.2*(1-Math.exp(-(G-0.8)*3));if(Bb>0.8)Bb=0.8+0.2*(1-Math.exp(-(Bb-0.8)*3));
D8[q]=Math.sqrt(R)*255*T[0];D8[q+1]=Math.sqrt(G)*255*T[1];D8[q+2]=Math.sqrt(Bb)*255*T[2];D8[q+3]=Aa*iS*255;}
if(SMK>1.02){   // (and its edges and marks a little crisper)
var kq=(SMK-1)/1.15,E8=new Uint8ClampedArray(D8);for(y=1;y<ph-1;y++)for(x=1;x<pw-1;x++){q=(y*pw+x)*4;var aa=E8[q+3];if(aa<8)continue;for(j=0;j<3;j++){var sm9=0,wt=0,v9=E8[q+j],nb=[q-4,q+4,q-pw*4,q+pw*4];for(i=0;i<4;i++){var a9=E8[nb[i]+3];sm9+=E8[nb[i]+j]*a9;wt+=a9;}if(wt>0)v9+=(v9-sm9/wt)*0.5*kq;if(aa<235)v9*=1-0.3*kq*(1-aa/255);D8[q+j]=v9;}
if(aa<235)D8[q+3]=Math.min(255,aa*(1+0.22*kq));}}
if(C3RAS&&C3RAS.sh)rasShadow(ctx,M,sc,C3RAS.sh,lx,ly,EX,n,ox,oy,w,SS);
xx2.clearRect(0,0,pw+2,ph+2);xx2.putImageData(im,0,0);ctx.drawImage(cv,0,0,pw,ph,ox,oy,pw/sc,ph/sc);
}
var TX=[0,0,0,0];
// the shadow it throws on what it stands on: every point of it laid down along the light, soft at the edge
var SHB={n:0,a:null,b:null};
function rasShadow(ctx,M,sc,a,lx,ly,EX,n,ox,oy,w,SS){
var A=RB.a,F=RB.f,C=RB.c,p0=M.W(0,0,0),p1=M.W(1,0,0),p2=M.W(0,0,1),up=M.dp/sc,ex=p1.x-p0.x,ey=p1.y-p0.y,fx=p2.x-p0.x,fy=p2.y-p0.y,i,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,q,X,Y,h,sx=-lx*up*0.62,sy=-Math.min(0,ly)*up*0.1;
for(i=0;i<n;i++){if(C[i*4+3]<0.1||F[i]<0)continue;q=i*10+7;h=A[q+1];if(h<0)h=0;X=p0.x+ex*A[q]+fx*A[q+2]+sx*h;Y=p0.y+ey*A[q]+fy*A[q+2]+sy*h;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;}
if(x1<x0)return;var g=EX>150?2:1,k=sc/g,r=Math.max(1,Math.round(EX*0.017/g)),pad=r*2+2,W=Math.ceil((x1-x0)*k)+pad*2,H=Math.ceil((y1-y0)*k)+pad*2,m=W*H,xx,yy,s;if(m>1.5e6)return;
if(SHB.n<m)SHB={n:m,a:new Float32Array(m),b:new Float32Array(m)};var P=SHB.a,Q=SHB.b;P.fill(0,0,m);
for(i=0;i<n;i++){if(C[i*4+3]<0.1||F[i]<0)continue;q=i*10+7;h=A[q+1];if(h<0)h=0;X=((p0.x+ex*A[q]+fx*A[q+2]+sx*h-x0)*k+pad)|0;Y=((p0.y+ey*A[q]+fy*A[q+2]+sy*h-y0)*k+pad)|0;P[Y*W+X]=1;}
for(var it=0;it<2;it++){for(yy=0;yy<H;yy++){s=0;for(xx=0;xx<=r;xx++)s+=P[yy*W+xx];for(xx=0;xx<W;xx++){Q[yy*W+xx]=s/(2*r+1);s+=(xx+r+1<W?P[yy*W+xx+r+1]:0)-(xx-r>=0?P[yy*W+xx-r]:0);}}
for(xx=0;xx<W;xx++){s=0;for(yy=0;yy<=r;yy++)s+=Q[yy*W+xx];for(yy=0;yy<H;yy++){P[yy*W+xx]=s/(2*r+1);s+=(yy+r+1<H?Q[(yy+r+1)*W+xx]:0)-(yy-r>=0?Q[(yy-r)*W+xx]:0);}}}
var c=RB.sv||(RB.sv=mkCanvas(8,8));if(c.width<W+2||c.height<H+2){c.width=Math.max(c.width,W+16);c.height=Math.max(c.height,H+16);}
var x=c.getContext('2d'),im=x.createImageData(W,H),D=im.data;for(i=0;i<m;i++){s=i*4;D[s]=18;D[s+1]=16;D[s+2]=24;D[s+3]=Math.min(1,P[i]*1.12)*a*255;}
x.clearRect(0,0,W+2,H+2);x.putImageData(im,0,0);ctx.drawImage(c,0,0,W,H,x0-pad/k,y0-pad/k,W/k,H/k);
}
// ---------- the small creatures ----------
// Frog, crickets, grasshoppers, mantis, beetles (here); cicadas, bees, butterflies, dragonflies, water strider, bagworm (below). Each is modelled one long
// (a butterfly: its forewing one long): O.m is its length in the scene. o.t: the time, for what stirs in it. They are painted by c3Ras, so that their colours
// and reliefs may be told point by point: a colour is asked for with (k along the part, sn up, cs across, v, and the point x, y, z on the creature itself).
function s3L(a,b,u){return a+(b-a)*u;}
function s3C(v){return v<0?0:v>1?1:v;}
function s3S(a,b,x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}   // (a soft step from a to b)
function s3Col(c){return typeof c==='function'?c:function(){return c;};}
function s3Ell(M,c,r,col,o){   // an ellipsoid: r along, up, across
var S=[],i,n=9;for(i=0;i<=n;i++){var a=-Math.cos(i/n*3.14159)*0.997,w=Math.sqrt(1-a*a);S.push({p:[c[0]+a*r[0],c[1],c[2]],r:[r[2]*w,r[1]*w],v:a});}
var q={open:1},k;for(k in o||{})q[k]=o[k];return M.loft(S,0,s3Col(col),q);}
function s3Limb(M,P,R,col,o){   // a limb through the points P, its thickness R at each (or [across, up]); its ends rounded
var S=P.map(function(p,i){var r=R[i];return{p:p,r:r.length?r:[r,r],v:i/(P.length-1)};}),n=S.length,mr=0;S.forEach(function(q){mr=Math.max(mr,q.r[0],q.r[1]);});
if(M.dp*mr<2.1){var q9={min:0.42,tp:Math.max(0.35,Math.min(1,S[n-1].r[0]/(S[0].r[0]+1e-6)))},k9,md=P[n>>1];for(k9 in o||{})if(k9!=='bump')q9[k9]=o[k9];return M.line(P,(S[0].r[0]+S[n-1].r[0]),s3Col(col)(1,0.2,0.9,0.5,md[0],md[1],md[2]),q9);}   // (finer than a point or two: a thread will do)
function en(a,b,v){var d=[a.p[0]-b.p[0],a.p[1]-b.p[1],a.p[2]-b.p[2]],l=Math.hypot(d[0],d[1],d[2])||1,r=Math.max(a.r[0],a.r[1]);function q(k,w){return{p:[a.p[0]+d[0]/l*r*k,a.p[1]+d[1]/l*r*k,a.p[2]+d[2]/l*r*k],r:a.r.map(function(e){return e*w;}),v:v};}return[q(0.45,0.86),q(0.78,0.56),q(0.93,0.18)];}
if(M.dp*Math.max(S[0].r[0],S[0].r[1])>1.6)S=en(S[0],S[1],0).reverse().concat(S);if(M.dp*Math.max(S[S.length-1].r[0],S[S.length-1].r[1])>1.6)S=S.concat(en(S[S.length-1],S[S.length-2],1));
var q={open:1},k;for(k in o||{})q[k]=o[k];return M.loft(S,0,s3Col(col),q);}
function s3Eye(M,c,r,n,fn,o){   // an eye: a ball whose colour is told by where on it we look: x forward, y up, z out along n
var l=Math.hypot(n[0],n[1],n[2]);n=[n[0]/l,n[1]/l,n[2]/l];var fx=[1-n[0]*n[0],-n[0]*n[1],-n[0]*n[2]],fl=Math.hypot(fx[0],fx[1],fx[2]);fx=[fx[0]/fl,fx[1]/fl,fx[2]/fl];var uy=[n[1]*fx[2]-n[2]*fx[1],n[2]*fx[0]-n[0]*fx[2],n[0]*fx[1]-n[1]*fx[0]];if(uy[1]<0)uy=[-uy[0],-uy[1],-uy[2]];
var R=r.length?r:[r,r,r],q={sp:1.3,gl:0.92,env:0.9,wrap:0.1},k;for(k in o||{})q[k]=o[k];
return s3Ell(M,c,R,function(K,sn,cs,v,x,y,z){x=(x-c[0])/R[0];y=(y-c[1])/R[1];z=(z-c[2])/R[2];return fn(x*fx[0]+y*fx[1]+z*fx[2],x*uy[0]+y*uy[1]+z*uy[2],x*n[0]+y*n[1]+z*n[2]);},q);}
function s3Hairs(M,n,at,len,w,col,o){   // a coat of fine hairs: at(i) gives [point, the way it stands]
var q={ln:0,a:0.8,min:0.3,sp:0.2,gl:0.2,env:0.1,wrap:0.4,tp:0.3},k,i;for(k in o||{})q[k]=o[k];
for(i=0;i<n;i++){var h=at(i);if(!h||M.faces(h[0],h[1])<-0.35)continue;var l=len*(0.65+0.7*c3Hash(i*5+3)),d=h[1],b=h[2]||[0,0,0],qq={};for(k in q)qq[k]=q[k];qq.ln=d;
M.line([h[0],[h[0][0]+d[0]*l*0.6+b[0]*l*0.2,h[0][1]+d[1]*l*0.6+b[1]*l*0.2,h[0][2]+d[2]*l*0.6+b[2]*l*0.2],[h[0][0]+d[0]*l+b[0]*l*0.6,h[0][1]+d[1]*l+b[1]*l*0.6,h[0][2]+d[2]*l+b[2]*l*0.6]],w,typeof col==='function'?col(h[0],i):col,qq);}}
function s3BallPt(i,n){var u=1-2*(i+0.5)/n,a=i*2.39996,r=Math.sqrt(1-u*u);return[r*Math.cos(a),u,r*Math.sin(a)];}   // (points spread evenly over a ball)
function s3Paint(ctx,M,L){c3Paint(ctx,M,{ls:L.ls,tint:L.tint,night:L.night,fur:0});}
var S3SHELL={sp:1.0,gl:0.72,env:0.75,wrap:0.08},S3SKIN={sp:0.5,gl:0.5,env:0.3,wrap:0.35};
function s3Mat(a,b){var q={},k;for(k in a)q[k]=a[k];for(k in b||{})q[k]=b[k];return q;}

// The Japanese tree frog. o: {leap (0 sitting .. 1 stretched out in the air), croak (0..1 its throat blown out), up (its nose raised in the air), brown, blink}
function frog3(ctx,proj,O,o,L){
var M=c3Make(proj,O,ctx),mix=c3Mix,t=o.t||0,j=s3C(o.leap||0),cr=s3C(o.croak||0),fine=M.dp>50,i;
var G=o.brown?[150,130,92]:[116,178,44],GD=o.brown?[104,84,56]:[70,132,26],GY=o.brown?[178,160,118]:[164,204,74],BE=[246,243,228],ST=[66,48,34],PAD=mix(GY,BE,0.45);
var pa=s3L(0.5,0.08,j)+(o.up||0),ca=Math.cos(pa),sa=Math.sin(pa),R0=[-0.36,s3L(0.135,0.12,j)],br=Math.sin(t*7)*0.008*(1-j)*(1-cr);
function B(a,b,z){return[R0[0]+a*ca-b*sa,R0[1]+a*sa+b*ca,z||0];}
function BD(a,b,z){return[a*ca-b*sa,a*sa+b*ca,z||0];}
function inA(x,y){return(x-R0[0])*ca+(y-R0[1])*sa;}function inB(x,y){return-(x-R0[0])*sa+(y-R0[1])*ca;}
var skin={sp:0.55,gl:0.56,env:0.32,wrap:0.34,bump:fine?function(x,y,z){return rasN(x*46,y*46,z*46)*0.0032+rasN(x*110+7,y*110,z*110)*0.0011;}:null};
function sd0(z){return z<0?1:2;}
function green(x,y,z,k){var n=fine?rasN(x*9+3,y*9,z*9):0.5;return mix(mix(G,GD,s3S(0.52,0.85,n)*0.55),GY,k+s3S(0.5,0.12,n)*0.35);}
// the body: full in the flanks, the back humped where the hips are, the head broad and short
var S=[[0,0.01,0.05,0.035,0.04],[0.05,0.02,0.115,0.075,0.075],[0.17,0.04,0.178,0.125,0.125],[0.32,0.05,0.2,0.138,0.158],[0.47,0.045,0.19,0.122,0.155],[0.6,0.035,0.176,0.108,0.13],[0.71,0.032,0.183,0.104,0.114],[0.79,0.024,0.172,0.09,0.1],[0.855,0.01,0.142,0.07,0.08],[0.9,-0.003,0.1,0.048,0.056],[0.928,-0.01,0.05,0.026,0.031]];
M.loft(S.map(function(q){return{p:B(q[0],q[1]),r:[q[2],q[3],q[4]+(q[0]>0.5&&q[0]<0.85?br:0)],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){
var a=inA(x,y),b=inB(x,y),az=Math.abs(z);if(a>0.76)a=0.76+(a-0.76)*1.38;var up=s3S(-0.2,0.35,sn),c=green(x,y,z,0.35*s3S(0.45,-0.05,sn));
var lip=s3L(-0.028,-0.018,s3C((a-0.7)/0.28))-0.012*s3S(0.76,0.68,a);   // (where the mouth runs)
var line=a>0.66?lip+0.024:-0.035-0.02*s3S(0.6,0.2,a);
c=mix(c,BE,s3S(line+0.012,line-0.012-0.03*s3S(0.7,0.5,a),b));
if(a>0.4&&az>0.03){   // the dark stripe from its nostril through the eye, over the ear, to the shoulder
var wb=fine?(rasN(x*30,y*30,sd0(z)*9)-0.5)*0.012:0,mid=a>0.76?s3L(0.064,0.03,s3C((a-0.76)/0.2)):s3L(0.064,0.004,s3C((0.76-a)/0.32)),wd=a>0.76?s3L(0.013,0.0045,s3C((a-0.76)/0.2)):s3L(0.027,0.012,s3C((0.72-a)/0.3))*s3S(0.4,0.5,a),dd=Math.abs(b-mid+wb);
c=mix(c,BE,0.6*s3S(wd+0.012,wd+0.004,dd)*(b<mid?1:0.3)*s3S(0.72,0.64,a));c=mix(c,ST,0.95*s3S(wd+0.003,wd-0.003,dd));
var er=Math.hypot(a-0.655,b-0.044);c=mix(c,[128,96,62],s3S(0.026,0.022,er)*0.75);c=mix(c,ST,s3S(0.007,0.003,Math.abs(er-0.024)));}   // (the ear: a round drum)
if(a>0.69)c=mix(c,[92,70,50],s3S(0.0055,0.002,Math.abs(b-lip))*s3S(0.69,0.72,a)*0.9);
if(a>0.925&&a<0.955)c=mix(c,[40,28,22],s3S(0.007,0.003,Math.hypot(a-0.94,b-0.026))*s3S(0.02,0.03,az));   // (its nostrils)
return c;},s3Mat(skin,{ref:BD(0,1)}));
// its throat, blown out like a bubble as it calls
if(cr>0.04)s3Ell(M,B(0.78,-0.1-0.09*cr),[0.08+0.15*cr,0.07+0.15*cr,0.08+0.17*cr],function(k,sn){return mix([222,214,150],[244,238,206],s3S(-0.6,0.5,sn));},{sp:0.7,gl:0.7,env:0.5,wrap:0.5});
var bl=o.blink!==undefined&&o.blink<0.35,limb=s3Mat(skin,{bump:fine?function(x,y,z){return rasN(x*115+7,y*115,z*115)*0.0011;}:null,sp:0.42});
[1,-1].forEach(function(sd){
// the eye: under a green lid, gold netted with brown, a level black bar for a pupil
var ec=B(0.765,0.112,0.128*sd),er=0.066,n=BD(0.22,0.2,sd);
s3Ell(M,B(0.752,0.097,0.108*sd),[0.084,0.078,0.076],function(k,sn,cs,v,x,y,z){return green(x,y,z,0.1);},skin);
s3Eye(M,ec,er,n,function(x,y,z){
if(bl||z<0.36)return mix(GY,G,0.4);var r=Math.hypot(x,y),lid=y-0.62+x*x*0.35;
if(lid>0)return mix(G,GD,s3S(0.12,0,lid)*0.7);if(Math.hypot(x/0.5,y/0.25)<1)return[8,7,6];
var g=fine?rasN(x*9+5,y*9+sd,z*3):0.5,c=mix([224,176,78],[142,92,34],s3S(0.35,0.75,g)*0.8);c=mix(c,[250,214,128],s3S(0.68,0.54,Math.hypot(x/0.72,y/0.44))*0.55);
return mix(c,[52,34,20],s3S(0.72,0.86,r));},{});
// the hind leg folded in a Z beneath it, or flung straight out behind; five toes, a round pad on each
var hip=B(0.09,0.0,0.085*sd),kn=mix([0.03,0.185,0.315*sd],B(-0.2,0.0,0.25*sd),j),an=mix([-0.33,0.06,0.3*sd],B(-0.52,-0.03,0.2*sd),j),hl=mix([-0.05,0.022,0.355*sd],B(-0.76,-0.05,0.235*sd),j);
function LC(k,sn,cs,v,x,y,z){var c=green(x,y,z,0.15),q=fine?rasN(x*17+2,y*17,z*17):0.5;c=mix(c,GD,s3S(0.6,0.78,q)*0.4);return mix(c,mix(BE,GY,0.4),s3S(-0.2,-0.75,sn));}
s3Limb(M,[mix(hip,kn,-0.1),mix(hip,kn,0.12),mix(hip,kn,0.36),mix(hip,kn,0.62),mix(hip,kn,0.84),mix(hip,kn,0.99)],[[0.05,0.06],[0.074,0.088],[0.077,0.095],[0.064,0.076],[0.049,0.054],[0.04,0.041]],LC,limb);
s3Limb(M,[mix(kn,an,0.01),mix(kn,an,0.14),mix(kn,an,0.36),mix(kn,an,0.62),mix(kn,an,0.86),mix(kn,an,1.0)],[0.04,0.047,0.055,0.045,0.033,0.0295],LC,limb);
s3Ell(M,kn,[0.0425,0.0425,0.0425],LC,limb);s3Ell(M,an,[0.031,0.031,0.031],LC,limb);
s3Limb(M,[mix(an,hl,0.02),mix(an,hl,0.16),mix(an,hl,0.6),mix(an,hl,1)],[0.0295,0.033,0.03,0.026],LC,limb);
function toe(a,tp,r,pd){var md=[(a[0]+tp[0])/2,(a[1]+tp[1])/2+(j>0.5?0:0.012),(a[2]+tp[2])/2];s3Limb(M,[a,md,tp],[r*1.15,r*0.85,r*0.8],function(k,sn){return mix(GY,BE,s3S(0.2,-0.5,sn)*0.6);},limb);s3Ell(M,[tp[0]+0.004,tp[1]+0.002,tp[2]],[pd,pd*0.62,pd*0.95],PAD,limb);}
[[0.09,-0.085],[0.15,-0.045],[0.19,0.005],[0.225,0.055],[0.165,0.085]].forEach(function(q,ti){var tp=j>0.5?[hl[0]-q[0]*1.05,hl[1]-0.015,hl[2]+(q[1]*0.6)*sd]:[hl[0]+q[0],0.012,hl[2]+(q[1]+0.02)*sd];toe(hl,tp,0.0125,0.0175);
if(ti&&fine){var q0=[[0.09,-0.085],[0.15,-0.045],[0.19,0.005],[0.225,0.055]][ti-1],s0=j>0.5?-1:1;M.poly([hl,[hl[0]+q0[0]*0.5*s0,j>0.5?hl[1]-0.008:0.014,hl[2]+(q0[1]*0.55+(j>0.5?0:0.01))*sd],[hl[0]+(q0[0]+q[0])*0.21*s0,j>0.5?hl[1]-0.006:0.013,hl[2]+(q0[1]+q[1])*0.25*sd],[hl[0]+q[0]*0.5*s0,j>0.5?hl[1]-0.008:0.014,hl[2]+(q[1]*0.55+(j>0.5?0:0.01))*sd]],mix(GY,BE,0.25),{a:0.75,sp:0.5,gl:0.6});}});
// the foreleg, propping up its chest; four toes turned a little in
var sh=B(0.55,-0.055,0.125*sd),el=mix([sh[0]-0.055,sh[1]*0.5+0.035,0.29*sd],[sh[0]+0.02,sh[1]-0.12,0.24*sd],j),hd=mix([sh[0]+0.085,0.026,0.235*sd],B(0.86,-0.22,0.18*sd),j);
s3Limb(M,[mix(sh,el,-0.25),mix(sh,el,0.05),mix(sh,el,0.4),mix(sh,el,0.75),mix(sh,el,0.99)],[0.05,0.057,0.051,0.042,0.037],LC,limb);
s3Ell(M,el,[0.039,0.039,0.039],LC,limb);
s3Limb(M,[mix(el,hd,0.02),mix(el,hd,0.22),mix(el,hd,0.55),mix(el,hd,0.85),hd],[0.0375,0.043,0.04,0.028,0.025],LC,limb);
[[0.075,-0.075],[0.13,-0.035],[0.135,0.015],[0.09,0.062]].forEach(function(q){toe(hd,[hd[0]+q[0],j>0.5?hd[1]-0.02:0.012,hd[2]+(q[1]-0.012)*sd],0.0135,0.021);});
});
s3Paint(ctx,M,L);
}

// The jumpers and singers: koorogi (the field cricket), suzumushi (the bell cricket), kirigirisu (the katydid of the meadow), batta (the grasshopper).
// o: {kind, sing (0..1 its wings raised and shivering), leap (0..1 its hind legs flung out behind)}
var HOP3={
koorogi:{body:[58,36,24],hi:[132,92,58],wing:[92,60,36],vein:[52,32,20],leg:[104,66,40],head:[34,20,15],w:0.158,h:0.13,wl:0.615,wd:0.09,ant:1.45,antC:[84,58,40],kn:0.33,fem:0.068,cerci:0.34,brow:[222,196,146],sh:{sp:1.1,gl:0.8,env:0.85,wrap:0.08},hr:[0.105,0.135,0.152],fc:0},
suzumushi:{body:[46,34,30],hi:[120,96,74],wing:[92,70,56],vein:[42,30,26],leg:[132,108,82],head:[38,28,26],w:0.128,h:0.08,wl:0.66,wd:0.03,ant:2.2,antC:[236,230,218],kn:0.3,fem:0.042,cerci:0.24,sh:{sp:0.9,gl:0.7,env:0.6,wrap:0.1},hr:[0.075,0.08,0.09],fan:1},
kirigirisu:{body:[126,160,58],hi:[186,206,110],wing:[122,152,58],vein:[84,64,36],leg:[128,158,62],head:[132,166,62],w:0.12,h:0.17,wl:0.8,wd:0.16,ant:1.7,antC:[156,130,84],kn:0.6,fem:0.066,cerci:0.07,sh:{sp:0.3,gl:0.42,env:0.2,wrap:0.36},hr:[0.1,0.155,0.112],spots:1,fc:1},
batta:{body:[132,168,54],hi:[190,208,106],wing:[150,116,72],vein:[96,68,42],leg:[142,172,66],head:[138,174,60],w:0.112,h:0.145,wl:0.86,wd:0.13,ant:0.36,antC:[168,120,74],kn:0.4,fem:0.076,cerci:0,sh:{sp:0.3,gl:0.42,env:0.2,wrap:0.36},hr:[0.095,0.15,0.105],fc:1,spots:1}};
function hopWing(K,kind,S){   // its wing-case, drawn flat: along it to the right, from the ridge of the back (above) down to the edge at its side
return rasTex('hop'+kind,S,function(x,s){var i,j;x.scale(s,s);
x.beginPath();if(K.fan){x.moveTo(0,0.1);x.bezierCurveTo(0.2,0,0.8,0,0.97,0.35);x.bezierCurveTo(1.02,0.65,0.85,0.98,0.5,0.99);x.bezierCurveTo(0.2,0.97,0.02,0.6,0,0.1);}
else{x.moveTo(0,0.02);x.lineTo(0.9,0.0);x.bezierCurveTo(0.98,0.05,1.0,0.3,0.985,0.5);x.bezierCurveTo(0.96,0.8,0.86,0.94,0.7,0.97);x.lineTo(0.05,0.99);x.closePath();}
x.save();x.clip();x.fillStyle='rgb('+K.wing.join(',')+')';x.globalAlpha=K.fan?0.6:1;x.fillRect(0,0,1,1);x.globalAlpha=1;
var g=x.createLinearGradient(0,0,0,1);g.addColorStop(0,'rgba(255,240,200,.16)');g.addColorStop(0.5,'rgba(0,0,0,0)');g.addColorStop(0.62,'rgba(20,10,0,.3)');g.addColorStop(1,'rgba(20,10,0,.12)');x.fillStyle=g;x.fillRect(0,0,1,1);
if(kind==='batta'){var g2=x.createLinearGradient(0,0,0,1);g2.addColorStop(0,'rgba(140,176,60,1)');g2.addColorStop(0.3,'rgba(140,176,60,.9)');g2.addColorStop(0.42,'rgba(140,176,60,0)');x.fillStyle=g2;x.fillRect(0,0,1,1);}
x.strokeStyle='rgb('+K.vein.join(',')+')';x.lineCap='round';
function V(w,a,P){x.globalAlpha=a;x.lineWidth=w;x.beginPath();x.moveTo(P[0],P[1]);for(var q=2;q<P.length;q+=6)x.bezierCurveTo(P[q],P[q+1],P[q+2],P[q+3],P[q+4],P[q+5]);x.stroke();}
if(kind==='koorogi'||K.fan){   // the harp and the mirror it sings with
V(0.016,0.9,[0,0.12,0.2,0.1,0.28,0.2,0.3,0.42]);V(0.014,0.85,[0,0.3,0.2,0.34,0.35,0.5,0.95,0.54]);V(0.014,0.85,[0.02,0.62,0.3,0.62,0.6,0.62,0.98,0.62]);
for(i=0;i<5;i++)V(0.009,0.75,[0.3+i*0.055,0.04+i*0.01,0.36+i*0.06,0.18,0.32+i*0.07,0.3,0.42+i*0.07,0.47]);
V(0.012,0.85,[0.6,0.12,0.74,0.0,0.88,0.16,0.8,0.34,0.74,0.46,0.6,0.42,0.6,0.12]);for(i=0;i<6;i++){V(0.007,0.6,[0.82+i*0.02,0.02,0.86+i*0.02,0.2,0.85+i*0.02,0.36,0.8+i*0.03,0.52]);V(0.008,0.6,[0.02+i*0.15,0.64,0.1+i*0.15,0.8,0.2+i*0.14,0.9,0.3+i*0.14,0.98]);}}
else{for(i=0;i<7;i++)V(i%3===1?0.013:0.008,0.55,[0,0.1+i*0.13,0.3,0.08+i*0.13,0.7,0.06+i*0.14,1,0.12+i*0.13]);
for(i=0;i<46;i++)for(j=0;j<7;j++)V(0.0045,0.4,[i/46+j*0.004,0.09+j*0.13,i/46+0.004,0.13+j*0.13,i/46+0.004,0.17+j*0.13,i/46+0.006,0.22+j*0.13]);
if(K.spots){x.fillStyle='rgb('+(kind==='batta'?[84,58,36]:[92,66,36]).join(',')+')';for(i=0;i<(kind==='batta'?22:16);i++){x.globalAlpha=kind==='batta'?0.55:0.75;x.beginPath();x.ellipse(0.1+i*(kind==='batta'?0.04:0.053),(kind==='batta'?0.62:0.52)+c3Hash(i+4)*0.24,0.018+c3Hash(i+20)*0.012,0.03+c3Hash(i+60)*0.02,0,0,7);x.fill();}}}
x.restore();x.globalAlpha=0.8;x.lineWidth=0.012;x.strokeStyle='rgb('+K.vein.join(',')+')';x.stroke();});}
function hopper3(ctx,proj,O,o,L){
var kind=HOP3[o.kind]?o.kind:'koorogi',K=HOP3[kind],M=c3Make(proj,O,ctx),mix=c3Mix,t=o.t||0,j=s3C(o.leap||0),sg=s3C(o.sing||0),i,fine=M.dp>50,h=0.1+K.h*0.95,sh=K.sh,DK=mix(K.body,[14,9,8],0.6);
// abdomen: rings with a pale hem to each
M.loft([[-0.5,-0.2,0.03,0.03],[-0.46,-0.14,0.09,0.4],[-0.34,-0.05,0.8,0.72],[-0.14,0,0.95,0.88],[0.04,0,0.98,0.92],[0.14,0,0.9,0.9]].map(function(q){return{p:[q[0],h+q[1]*K.h,0],r:q[2]<0.05?[0.012,0.012]:[K.w*q[2],K.h*q[3]],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){
var c=mix(K.body,K.hi,s3S(0.1,-0.8,sn)*0.75),r=((x*11.5)%1+1)%1;c=mix(c,K.hi,s3S(0.84,0.95,r)*0.6);return mix(c,DK,s3S(0.12,0.0,r)*0.5);},s3Mat(sh,{bump:fine?function(x){var r=((x*11.5)%1+1)%1;return r>0.88?-(r-0.88)*0.05:0;}:null}));
if(kind!=='batta'||1)[1,-1].forEach(function(sd){if(K.cerci)s3Limb(M,[[-0.46,h-K.h*0.05,K.w*0.25*sd],[-0.46-K.cerci*0.45,h+K.h*0.12,(K.w*0.3+K.cerci*0.2)*sd],[-0.46-K.cerci,h-K.h*0.2,(K.w*0.4+K.cerci*0.38)*sd]],[0.017,0.011,0.003],K.leg,sh);
if(K.cerci&&fine)s3Hairs(M,18,function(n){var u=c3Hash(n+9)*0.9,a=n*2.4;return[[-0.46-K.cerci*u,h+K.h*0.1*Math.sin(u*3),(K.w*0.3+K.cerci*0.38*u)*sd],[-0.3,Math.cos(a)*0.8,Math.sin(a)*0.8]];},0.045,0.004,K.leg,{a:0.6});});
// the saddle behind its head
var px0=K.fc?-0.0:0.055;
M.loft([[px0,0.98,0.9],[px0+0.03,1.05,1.0],[0.17,1.05,1.02],[0.275,1.04,0.98],[0.31,0.97,0.9]].map(function(q){return{p:[q[0],h+0.008,0],r:[K.w*q[1],K.h*q[2]*(K.fc?1.06:1.04),K.h*q[2]*0.8],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){
var n=fine?rasN(x*22,y*22,z*22+4):0.5,c=mix(K.body,K.hi,s3S(0.45,0.8,n)*0.45*(K.fc?0.6:1));if(K.fc){c=mix(c,K.hi,s3S(-0.35,-0.75,sn)*0.8);if(Math.abs(z)<0.014&&sn>0)c=mix(c,K.hi,0.7);c=mix(c,[70,52,32],s3S(0.02,0.0,Math.abs(sn-0.42-0.1*Math.sin(x*12)))*0.35*(kind==='batta'?1.6:1));}
return mix(c,K.hi,s3S(px0+0.02,px0+0.006,x)*0.6+s3S(0.292,0.305,x)*0.5);},s3Mat(sh,{box:0.86,bump:fine?function(x,y,z){return rasN(x*60,y*60,z*60)*0.0016-0.006*Math.exp(-Math.pow((x-0.17)/0.012,2))*(K.fc?1:0)-Math.exp(-z*z/0.00008)*0.003*(y>h?1:0);}:null}));
// the head: round and shining (the crickets), or long-faced and slanting (the grasshoppers)
var hc=[K.fc?0.375:0.372,h+(K.fc?-0.0:0.0),0],HR=K.hr,HS=sh;
M.loft([[-1,0.62,0.7,0.6],[-0.7,0.9,0.92,0.9],[-0.2,1,1,1],[0.3,0.93,0.94,1.06],[0.68,0.74,0.66,1.0],[0.92,0.42,0.3,0.76],[1.0,0.14,0.08,0.4]].map(function(q){return{p:[hc[0]+q[0]*HR[0]*(K.fc?1.05:1),hc[1]+(K.fc?-0.02*(q[0]+1)*0.5:0),0],r:[HR[2]*q[1],HR[1]*q[2]*0.98,HR[1]*q[3]],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){
var c=K.head,az=Math.abs(z),yy=(y-hc[1])/HR[1];
if(K.brow){var bw=Math.abs(yy-0.56+0.5*Math.pow(s3C((x-hc[0])/HR[0]),2)-0.25*Math.abs(az/HR[2]-0.55));c=mix(c,K.brow,s3S(0.12,0.05,bw)*s3S(0.2,0.4,az/HR[2])*s3S(-0.45,-0.1,(x-hc[0])/HR[0])*0.95);c=mix(c,K.brow,s3S(-0.55,-0.95,yy)*0.6);}
if(K.fc){c=mix(c,K.hi,s3S(-0.1,-0.8,yy)*0.55);c=mix(c,[92,70,40],s3S(0.035,0.01,Math.abs(az-HR[2]*0.52-0.02))*s3S(0.3,-0.1,yy)*0.35);}return c;},s3Mat(HS,{}));
// its mouth and feelers
s3Limb(M,[[hc[0]+0.035,h-HR[1]*0.85,0],[hc[0]+0.055,h-HR[1]*1.15,0]],[HR[2]*0.42,HR[2]*0.24],mix(K.head,K.hi,0.55),sh);
[1,-1].forEach(function(sd){
var ec=K.fc?[hc[0]+0.022,h+HR[1]*0.42,HR[2]*0.74*sd]:[hc[0]+0.028,h+HR[1]*0.16,HR[2]*0.84*sd],eR=K.fc?[0.036,0.052,0.03]:[0.034,0.046,0.024];if(K.fan){eR=[0.026,0.03,0.02];}
s3Eye(M,ec,eR,[0.4,0.1,sd],function(x,y,z){return K.fc?mix([116,72,40],[176,128,72],s3S(0.3,-0.6,y)):mix([18,12,12],[60,36,26],s3S(0.6,0.98,Math.hypot(x,y)));},{});
if(fine)s3Limb(M,[[hc[0]+0.05,h-HR[1]*0.8,HR[2]*0.4*sd],[hc[0]+0.1,h-HR[1]*1.0,HR[2]*0.62*sd],[hc[0]+0.09,h-HR[1]*1.4,HR[2]*0.62*sd]],[0.011,0.01,0.008],K.leg,sh);
var ab=[hc[0]+HR[0]*(K.fc?0.72:0.86),h+HR[1]*(K.fc?0.52:0.2),HR[2]*0.36*sd];s3Ell(M,ab,[0.02,0.02,0.018],mix(K.head,K.hi,0.4),sh);
var A=[],w1=Math.sin(t*1.9+sd)*0.2,w2=Math.sin(t*2.7+sd*2)*0.14,n=14;for(i=0;i<=n;i++){var u=i/n;A.push([ab[0]+0.01+Math.cos(0.5+w1*u-u*0.5)*K.ant*u*0.72,ab[1]+Math.sin(0.9-u*1.0+w2*u)*K.ant*u*0.5,ab[2]+K.ant*u*(0.24+w1*0.25)*sd]);}
if(K.ant>2){M.line(A.slice(0,6),0.012,DK,{min:0.45,tp:0.8});M.line(A.slice(5,11),0.012,K.antC,{min:0.55,tp:0.7});M.line(A.slice(10),0.008,mix(DK,K.antC,0.3),{min:0.4,tp:0.4});}else M.line(A,K.ant<0.5?0.02:0.0125,K.antC,{min:0.45,tp:K.ant<0.5?0.7:0.25});
// the two front pairs of legs, spined
[[0.215,0.31,0.27],[0.08,-0.03,0.33]].forEach(function(q){var a=[q[0],h-K.h*0.62,K.w*0.62*sd],k2=[s3L(q[0],q[1],0.5),h*(0.98+K.kn*0.18),(K.w+0.12)*sd],f=[q[1]+0.03,0.012,(K.w+q[2]*0.55)*sd];if(j>0.4){f=[q[1]-0.1,h-0.2,(K.w+0.08)*sd];k2=[s3L(q[0],f[0],0.4),h-0.03,(K.w+0.09)*sd];}
s3Limb(M,[a,mix(a,k2,0.35),k2],[0.03,0.028,0.016],function(k,sn,cs,v){return mix(K.leg,K.body,s3S(0.2,0.6,Math.sin(v*14))*0.4);},sh);s3Limb(M,[k2,mix(k2,f,0.6),f],[0.016,0.0125,0.01],K.leg,sh);var fd=[f[0]+0.085,f[1]-0.002,f[2]+0.03*sd];s3Limb(M,[f,mix(f,fd,0.5),fd],[0.0115,0.01,0.007],K.leg,sh);
if(fine)for(i=1;i<5;i++){var sp=mix(k2,f,0.3+i*0.14);M.line([sp,[sp[0]+0.018,sp[1]-0.022,sp[2]+0.006*sd]],0.005,K.leg,{min:0.35,tp:0.3});}});
// the great hind leg
var hp=[-0.0,h-K.h*0.3,K.w*0.82*sd],kn=mix([-0.36,h+K.kn*0.62,(K.w+0.1)*sd],[-0.42,h-0.04,(K.w+0.05)*sd],j),ft=mix([-0.6,0.014,(K.w+0.15)*sd],[-0.96,h-0.14,(K.w+0.06)*sd],j);
s3Limb(M,[mix(hp,kn,-0.04),mix(hp,kn,0.1),mix(hp,kn,0.3),mix(hp,kn,0.6),mix(hp,kn,0.86),mix(hp,kn,0.96),mix(hp,kn,1.04)],[0.03,[K.fem*0.62,K.fem*0.95],[K.fem*0.7,K.fem*1.2],[K.fem*0.46,K.fem*0.72],[K.fem*0.3,K.fem*0.38],[K.fem*0.36,K.fem*0.44],0.012],function(k,sn,cs,v){
var hb=Math.sin(v*62-Math.abs(sn)*7),c=mix(K.leg,K.hi,s3S(0.2,0.9,hb)*0.35);c=mix(c,K.fc?[108,84,44]:K.body,s3S(0.0,0.7,-hb)*0.4);c=mix(c,DK,s3S(0.9,0.96,v)*0.7);return K.fc&&kind==='batta'?mix(c,[92,66,40],s3S(0.25,0.7,Math.sin(v*11+0.4))*0.45*s3S(-0.2,0.4,sn)):c;},s3Mat(sh,{bump:fine?function(x,y,z,k,sn,cs,v){return Math.sin(v*62-Math.abs(sn)*7)*0.0009;}:null}));
s3Limb(M,[mix(kn,ft,-0.02),mix(kn,ft,0.1),mix(kn,ft,0.6),ft],[K.fem*0.3,K.fem*0.24,K.fem*0.2,K.fem*0.2],K.leg,sh);
if(fine)for(i=0;i<9;i++){var s1=mix(kn,ft,0.25+i*0.082);[1,-1].forEach(function(q){M.line([s1,[s1[0]-0.036,s1[1]+0.016,s1[2]+0.012*q]],0.0068,mix(K.leg,DK,0.3),{min:0.35,tp:0.2});});}
var fe=[ft[0]-0.1,j>0.5?ft[1]-0.03:0.012,ft[2]+0.03*sd];s3Limb(M,[ft,mix(ft,fe,0.5),fe],[0.0145,0.012,0.007],K.leg,sh);M.line([ft,[ft[0]-0.045,ft[1]+0.02,ft[2]-0.012*sd]],0.007,K.leg,{min:0.35,tp:0.2});
});
// the wing-cases: laid flat over its back and folded down at the sides, or lifted and shivering as it sings
var X=hopWing(K,kind,M.dp>170?512:M.dp>45?256:128),wa=K.fan?sg*1.35:sg*0.55,tr=sg*Math.sin(t*95)*0.05,hx=K.fc||K.fan?0.115:0.13;
[-1,1].forEach(function(sd){
M.sheet(function(u,v){
var x=-u*K.wl,y,z,top=0.56;
if(K.fan){var ww=0.3+0.06*wa;y=0.014*Math.sin(u*3)-v*v*0.055*(1-wa*0.6)-u*0.05*(1-wa*0.7)+0.006*Math.sin(v*9+u*5);z=(v-0.12*wa)*ww;var ca3=Math.cos(wa*0.95),sa3=Math.sin(wa*0.95),x3=x*ca3+y*sa3*0,y3=-x*sa3+y*ca3;return[hx+x3,h+K.h*0.95+y3+0.004*sd,(z*(1-wa*0.08)+0.004)*sd];}
if(K.fc){var rz=K.w*0.3*(1-u*0.4);y=K.h*(1.16-0.3*u)-v*v*0.02-Math.max(0,v-0.12)*K.wd*1.75*(1-u*0.12);var tu=Math.max(0,(u-0.45)/0.55);z=(rz*Math.sin(Math.min(1,v*2.4)*1.57)+K.w*0.92*s3S(0.05,0.75,v))*(1-u*0.4)*(1-0.86*tu*tu);y=y-Math.pow(tu,2)*K.h*(0.55-v*0.9)+u*u*0.02;}
else{var a=v/top;if(v<top){z=K.w*1.02*a*(1-u*0.12);y=K.h*1.07-0.012*a*a;}else{a=(v-top)/(1-top);z=K.w*(1.02+0.07*Math.sin(a*1.57))*(1-u*0.12);y=K.h*1.055-0.012-a*K.wd*1.15;}y-=u*0.055;y+=0.006*Math.sin(u*9)*(1-a*0.5);if(!wa){var i9=s3S(0.08,0,u);z*=1-0.12*i9;y-=0.012*i9;}}
var ca2=Math.cos(wa+tr),sa2=Math.sin(wa+tr),x2=x*ca2,y2=y-x*sa2;return[hx+x2,h+y2+0.0045*(sd>0?1:0),(z*(1+wa*0.3)+0.002)*sd];},M.dp>60?14:7,M.dp>60?14:8,X,{solid:!K.fan,a:0.92,sp:0.7,gl:0.62,env:0.55,wrap:0.15,glint:K.fan?0.5:0});
});
s3Paint(ctx,M,L);
}

// Beetles. o.kind: kabuto (the rhinoceros beetle, horned), kanabun (bronze green), tentou (the seven-spot ladybird), tama (the jewel beetle), hotaru (the firefly: glow 0..1). o.walk (0..1), o.fly (its wing-cases open)
var BTL3={
kabuto:{c:[88,36,18],c2:[36,14,9],th:[62,26,15],hd:[46,20,13],leg:[50,22,14],w:0.262,h:0.235,m:{sp:1.0,gl:0.66,env:0.7,wrap:0.06},x0:-0.5,x1:0.13,horn:1,lg:1},
kanabun:{c:[142,160,58],c2:[92,86,34],th:[150,150,58],hd:[110,110,46],leg:[92,84,40],w:0.262,h:0.2,m:{sp:1.1,gl:0.7,env:1.5,wrap:0.05,metal:0.8},x0:-0.5,x1:0.16,lg:0.8,punc:1},
tentou:{c:[208,28,12],c2:[138,10,6],th:[20,16,16],hd:[18,14,14],leg:[26,20,17],w:0.385,h:0.36,m:{sp:0.55,gl:0.9,env:1.05,wrap:0.1},x0:-0.48,x1:0.24,dots:1,lg:0.7},
tama:{c:[30,168,84],c2:[12,96,58],th:[44,168,86],hd:[36,140,76],leg:[36,128,72],w:0.165,h:0.14,m:{sp:1.2,gl:0.76,env:1.9,wrap:0.04,metal:0.9,irid:0.35},x0:-0.5,x1:0.2,band:[206,52,34],lg:0.62},
hotaru:{c:[36,29,28],c2:[20,16,16],th:[226,116,104],hd:[22,18,18],leg:[30,24,22],w:0.165,h:0.105,m:{sp:0.45,gl:0.45,env:0.3,wrap:0.1},x0:-0.5,x1:0.2,lamp:1,lg:0.6}};
function beetle3(ctx,proj,O,o,L){
var K=BTL3[o.kind]||BTL3.kanabun,M=c3Make(proj,O,ctx),mix=c3Mix,t=o.t||0,wk=o.walk||0,i,fine=M.dp>50,round=!!K.dots,h=round?0.075:0.085+K.h*0.12,lm=K.m,op=o.fly?1:0,LX=K.x1-K.x0,cx=(K.x0+K.x1)/2;
function prof(u){return round?[Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1.02),2.3)),0.5),Math.pow(Math.max(0,1-Math.pow(Math.abs(u*2-1.0),2.2)),0.52)]:[Math.pow(Math.sin(Math.min(1,u*2.3)*1.5708),0.72)*(1-0.16*Math.pow(Math.max(0,(u-0.45)/0.55),2)),Math.pow(Math.sin(Math.min(1,u*2.0)*1.5708),0.8)*(1-0.12*Math.pow(Math.max(0,(u-0.5)/0.5),2))];}   // (u 0 at the tail .. 1 at the shoulders: how broad, how high)
// beneath
M.loft([0.02,0.12,0.3,0.6,0.85,1].map(function(u){var q=prof(u);return{p:[K.x0+0.01+u*LX,h,0],r:[K.w*q[0]*0.94,K.h*0.12,K.h*0.3],v:u};}),0,function(k,sn,cs,v,x){return mix(mix(K.leg,K.c2,0.5),[10,8,8],s3S(0.3,0,((x*13)%1+1)%1)*0.5);},s3Mat(lm,{env:0.4,gl:0.5}));
var DT=round?[[0.2,0],[0.03,0.62],[-0.13,0.3],[-0.24,0.78]]:null,dots=[];
if(DT)DT.forEach(function(d,di){(di?[1,-1]:[1]).forEach(function(sd){var u=(d[0]-K.x0)/LX,q=prof(u),an=1.5708-d[1]*1.3*sd;dots.push([d[0],h+K.h*q[1]*Math.sin(an),K.w*q[0]*Math.cos(an),di?0.072:0.066]);});});
var US=[0,0.015,0.05,0.11,0.2,0.32,0.46,0.6,0.72,0.82,0.9,0.96,1];
function elytra(side,rot){   // its wing-cases: one dome with the seam down the middle; in flight each half swung up and out
M.loft(US.map(function(u){var q=prof(Math.max(0.0005,u)),p=[K.x0+u*LX,h,0];if(side){var a=rot,dx=p[0]-K.x1;p=[K.x1+dx*Math.cos(a),h+K.h*0.45-dx*Math.sin(a)*0.75,(K.w*0.42-dx*Math.sin(a)*0.9)*side];}return{p:p,r:[Math.max(0.004,K.w*q[0]*(side?0.5:1)),Math.max(0.004,K.h*q[1]*(side?0.5:1)),K.h*(side?0.05:0.05)],v:u};}),0,function(k,sn,cs,v,x,y,z){
var c=mix(K.c,K.c2,s3S(0.5,-0.1,sn)*0.75),az=Math.abs(z);
if(dots.length&&!side){for(var d=0;d<dots.length;d++){var D=dots[d],r=Math.hypot(x-D[0],y-D[1],z-D[2]);if(r<D[3]+0.006){c=mix(c,[14,11,12],s3S(D[3]+0.004,D[3]-0.004,r));}}
c=mix(c,[250,242,226],s3S(0.012,0.0,Math.abs(az-0.07)-0.024)*s3S(K.x1-0.045,K.x1-0.03,x)*(sn>0.5?1:0));c=mix(c,[255,120,50],s3S(0.7,1,sn)*0.12);}
if(dots.length&&side){[[0.42,0.55],[0.3,-0.35],[0.72,0.1],[0.93,-0.75]].forEach(function(d){var r=Math.hypot((v-d[0])*LX*0.95,(cs*side-d[1])*K.w*0.5);if(sn>0)c=mix(c,[14,11,12],s3S(0.075,0.067,r));});}
if(K.band)c=mix(c,K.band,s3S(0.0,0.012,0.026-Math.abs(az-K.w*0.5*s3L(0.75,1,s3C(v*1.4))))*s3S(0.05,0.12,v));
if(K.lamp)c=mix(c,[78,66,60],s3S(0.86,0.96,Math.abs(cs))*0.6+s3S(0.006,0.002,az)*0.5);
if(K.horn&&fine)c=mix(c,K.c2,s3S(0.55,0.85,rasN(x*26,y*26,z*26))*0.25);
if(!side)c=mix(c,[10,6,5],s3S(0.0055,0.0015,az)*(sn>0?0.85:0));
return c;},s3Mat(lm,{bump:fine?function(x,y,z,k,sn){var b=(y>h&&!side?-0.007*Math.exp(-z*z/0.00006):0);if(K.punc)b+=-0.0018*Math.pow(Math.max(0,Math.sin(z*150)),3)*0.6-0.0009*s3S(0.6,0.88,rasN(x*105,y*105,z*105));if(K.horn)b-=0.0003*s3S(0.55,0.9,rasN(x*95,y*95,z*95))+0.0010*rasN(x*13,y*13,z*13);if(K.band)b-=0.0014*Math.sin(z*210)*0.6;if(K.lamp)b+=0.0025*rasN(x*90,y*90,z*90);return b;}:null}));}
if(op){elytra(1,1.0);elytra(-1,1.0);
M.loft([0.03,0.2,0.5,0.85,1].map(function(u){var q=prof(u);return{p:[K.x0+0.02+u*LX,h+0.01,0],r:[K.w*q[0]*0.86,K.h*0.45*q[1],K.h*0.1],v:u};}),0,function(k,sn,cs,v,x){return mix(mix(K.c2,[60,46,38],0.5),[10,8,8],s3S(0.25,0,((x*13)%1+1)%1)*0.6);},{});
var W2=rasTex('btlw',256,function(x,s){x.scale(s,s);x.beginPath();x.moveTo(0,0.45);x.bezierCurveTo(0.3,0.1,0.75,0.05,0.96,0.3);x.bezierCurveTo(1.02,0.6,0.7,0.95,0.35,0.85);x.bezierCurveTo(0.15,0.75,0.05,0.6,0,0.45);x.fillStyle='rgba(206,190,160,.42)';x.fill();x.strokeStyle='rgba(92,66,44,.75)';x.lineWidth=0.012;[[0.9,0.24],[0.94,0.45],[0.75,0.78],[0.45,0.82]].forEach(function(q){x.beginPath();x.moveTo(0,0.45);x.quadraticCurveTo(q[0]*0.5,q[1]*0.75,q[0],q[1]);x.stroke();});x.stroke();}),fl=Math.sin(t*70)*0.55;
[1,-1].forEach(function(sd){M.sheet(function(u,v){var b=u*0.92,a=(v-0.35)*0.5*(0.6+u*0.5);return[0.06-a-u*0.08,h+K.h*0.55+b*Math.sin(0.35+fl)+0.05*Math.sin(u*3),(0.06+b*Math.cos(0.35+fl))*sd];},8,4,W2,{a:0.8,sp:0.8,gl:0.7,env:0.5,glint:0.6});});}
else elytra(0,0);
if(!round&&!op){s3Limb(M,[[K.x1-0.075,h+K.h*0.975,0],[K.x1-0.04,h+K.h*0.965,0],[K.x1+0.005,h+K.h*0.9,0]],[[0.003,0.01],[K.w*0.09,0.014],[K.w*0.17,0.02]],mix(K.th,K.c2,0.3),lm);}   // (the little shield between them)
// the shield behind the head
var T0=K.x1-0.015,TL=round?0.15:K.horn?0.25:0.2,TW=round?0.66:K.horn?0.93:0.9,TH=round?0.62:K.horn?0.98:0.88;
M.loft([[0,0.93,0.9],[0.12,1,0.98],[0.42,0.98,1],[0.7,0.87,0.88],[0.9,0.68,0.66],[1,0.5,0.46]].map(function(q){return{p:[T0+q[0]*TL,h+0.004,0],r:[K.w*TW*q[1],K.h*TH*q[2],K.h*0.22],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){
var az=Math.abs(z)/(K.w*TW),c=mix(K.th,mix(K.c2,K.th,0.3),s3S(0.45,-0.1,sn)*0.8);
if(round){c=mix(c,[248,242,228],s3S(0.6,0.66,az+0.1*v)*s3S(0.22,0.34,v)*s3S(-0.15,0.0,sn));}
if(K.lamp){c=mix(c,[32,20,20],s3S(0.26,0.2,az)*(sn>0?1:0));}if(K.band)c=mix(c,K.band,s3S(0.02,0.0,Math.abs(az-0.5)-0.09)*0.85);return c;},s3Mat(lm,{bump:fine?function(x,y,z){return-(round?0.0001:0.00035)*s3S(0.6,0.9,rasN(x*95,y*95,z*95))-(K.horn&&y>h?0.004*Math.exp(-z*z/0.0002):0);}:null}));
// the head
var H0=T0+TL,hx=H0+(round?0.02:0.045),hr=round?[0.06,0.075,0.13]:K.horn?[0.075,0.07,0.095]:K.band?[0.055,0.075,0.115]:[0.075,0.062,0.105];if(K.lamp)hr=[0.05,0.05,0.085];
var hy=h+(round?0.035:K.h*0.16);
s3Ell(M,[hx,hy,0],hr,function(k,sn,cs,v,x,y,z){return round?mix(K.hd,[244,238,224],s3S(0.02,0.01,Math.hypot(Math.abs(z)-0.062,(y-hy-0.045)*1.2))*0.9):K.hd;},lm);
if(!round)s3Ell(M,[hx+hr[0]*0.85,hy-0.02,0],[0.045,0.026,hr[2]*0.55],mix(K.hd,K.leg,0.3),lm);
if(K.horn){   // the long horn from its head, forked twice; the short one from its shield, forked once
s3Limb(M,[[hx+0.0,hy+0.02,0],[hx+0.05,hy+0.06,0],[hx+0.17,hy+0.115,0],[hx+0.3,hy+0.215,0],[hx+0.375,hy+0.325,0],[hx+0.4,hy+0.385,0]],[[0.05,0.045],[0.034,0.034],[0.026,0.028],[0.025,0.025],[0.03,0.022],[0.034,0.016]],mix(K.hd,K.c,0.15),lm);
[1,-1].forEach(function(sd){var f0=[hx+0.395,hy+0.375,0.012*sd],f1=[hx+0.45,hy+0.45,0.085*sd];s3Limb(M,[f0,mix(f0,f1,0.5),f1],[0.02,0.018,0.015],K.hd,lm);s3Limb(M,[f1,[f1[0]+0.005,f1[1]+0.04,f1[2]+0.022*sd],[f1[0]-0.005,f1[1]+0.075,f1[2]+0.03*sd]],[0.015,0.011,0.003],K.hd,lm);s3Limb(M,[f1,[f1[0]+0.035,f1[1]+0.016,f1[2]+0.016*sd],[f1[0]+0.066,f1[1]+0.018,f1[2]+0.022*sd]],[0.015,0.011,0.003],K.hd,lm);
s3Limb(M,[[T0+TL*0.86,h+K.h*1.12,0],[T0+TL*0.98,h+K.h*1.19,0.018*sd],[T0+TL*1.1,h+K.h*1.2,0.036*sd]],[0.015,0.011,0.003],K.th,lm);});
s3Limb(M,[[T0+TL*0.36,h+K.h*0.86,0],[T0+TL*0.56,h+K.h*1.03,0],[T0+TL*0.88,h+K.h*1.13,0]],[[0.05,0.04],[0.026,0.026],[0.018,0.017]],K.th,lm);}
var lg=K.lg;
[1,-1].forEach(function(sd){
s3Eye(M,[hx+0.012,hy+hr[1]*0.12,hr[2]*(round?0.72:0.86)*sd],K.lamp?[0.036,0.036,0.028]:[0.026,0.028,0.022],[0.3,0.2,sd],function(){return[16,13,14];},{});
var A0=[hx+hr[0]*0.6,hy-hr[1]*0.1,hr[2]*0.62*sd];
if(K.lamp||K.band){M.line([A0,[A0[0]+0.12,A0[1]+0.06,A0[2]+0.07*sd],[A0[0]+0.24,A0[1]+0.03,A0[2]+0.15*sd]],0.014,K.leg,{min:0.4,tp:0.6});}
else{var A1=[A0[0]+0.045,A0[1]+0.01,A0[2]+0.05*sd],A2=[A1[0]+0.035,A1[1]-0.012,A1[2]+0.02*sd];s3Limb(M,[A0,A1],[0.008,0.007],K.leg,lm);s3Limb(M,[A1,mix(A1,A2,0.5),A2],[0.008,0.015,0.007],mix(K.leg,K.c,0.35),lm);}
// the legs: a stout thigh, a shin set with teeth, a thin jointed foot with two claws
[[0.2,0.4,0.15,0.03],[0.02,0.05,0.2,0],[-0.13,-0.33,0.17,0]].forEach(function(q,qi){
var sf=wk*Math.sin(t*9+qi*2.1+(sd>0?0:3.14))*0.07,dx=round?0.03:0,a=[q[0]*(round?0.8:1)+dx,h-K.h*0.02-0.01,K.w*0.42*sd],k2=[s3L(q[0],q[1],0.42)+sf*0.4,h+K.h*(round?0.02:0.2)+0.012,(K.w+(round?0.05:0.075))*sd],f=[q[1]+sf,0.016,(K.w+(round?0.08:q[2]))*sd],e=[f[0]+(qi===2?-0.11:qi?0.03:0.1),0.008,f[2]+(qi===1?0.09:0.05)*sd];if(op){k2=[k2[0],h+0.0,k2[2]*0.85];f=[f[0]*0.9,h-0.13,f[2]*0.8];e=[f[0]-0.06,h-0.2,f[2]];}
s3Limb(M,[a,mix(a,k2,0.4),k2],[0.034*lg,[0.036*lg,0.042*lg],0.02*lg],K.leg,lm);s3Limb(M,[k2,mix(k2,f,0.35),mix(k2,f,0.92),f],[0.018*lg,0.0185*lg,[0.022*lg,0.028*lg],0.012*lg],K.leg,lm);
if(fine&&!round)for(i=0;i<3;i++){var s0=mix(k2,f,0.42+i*0.22);s3Limb(M,[s0,[s0[0]+(qi===2?-0.022:0.022)*lg,s0[1]+0.012*lg,s0[2]+0.02*sd*lg]],[0.0085*lg,0.0015],K.leg,lm);}
for(i=0;i<4;i++){var g0=mix(f,e,i/4),g1=mix(f,e,(i+0.92)/4);s3Limb(M,[g0,g1],[0.0065*lg+0.0015,0.0088*lg+0.0015],K.leg,lm);}
[1,-1].forEach(function(c){M.line([e,[e[0]+(e[0]-f[0])*0.22+0.006*c,e[1]+0.004,e[2]+0.012*c+0.01*sd],[e[0]+(e[0]-f[0])*0.32,0.0,e[2]+0.022*c+0.012*sd]],0.007,K.leg,{min:0.35,tp:0.2});});});
});
if(K.lamp&&o.glow>0.02){s3Ell(M,[-0.44,h-0.015,0],[0.05,0.04,K.w*0.6],[226,255,120],{em:1.6*o.glow,flat:0});M.dot([-0.46,h-0.02,0],0.3,[226,255,120],{glow:Math.min(1,o.glow)*0.8,z:-0.6});}
s3Paint(ctx,M,L);
}

// The mantis: o: {strike (0..1), brown}
function mantis3(ctx,proj,O,o,L){
var M=c3Make(proj,O,ctx),mix=c3Mix,t=o.t||0,st=s3C(o.strike||0),G=o.brown?[158,126,82]:[122,176,52],GL=mix(G,[226,234,150],0.5),GD=mix(G,[52,86,22],0.45),i,fine=M.dp>50,w0=o.walk||0,h=0.235,sw=Math.sin(t*1.7)*0.05;
var sk={sp:0.6,gl:0.6,env:0.4,wrap:0.38};
// the abdomen, ringed, under long folded wings
M.loft([[-0.53,-0.05,0.012,0.012],[-0.5,-0.048,0.038,0.026],[-0.4,-0.03,0.068,0.044],[-0.26,-0.012,0.076,0.054],[-0.12,0.004,0.06,0.048],[-0.02,0.015,0.038,0.036]].map(function(q){return{p:[q[0],h+q[1],0],r:[q[2],q[3]],v:q[0]};}),0,function(k,sn,cs,v,x){var r=((x*13)%1+1)%1;return mix(mix(G,GL,s3S(0.2,-0.6,sn)),GD,s3S(0.12,0.0,r)*0.55);},sk);
[1,-1].forEach(function(sd){M.line([[-0.5,h-0.045,0.02*sd],[-0.57,h-0.02,0.045*sd]],0.012,GL,{min:0.4,tp:0.4});});
var X=rasTex(o.brown?'mantb':'mantg',M.dp>150?512:256,function(x,s){x.scale(s,s);x.beginPath();x.moveTo(0,0.05);x.bezierCurveTo(0.3,0.0,0.8,0.0,0.99,0.42);x.bezierCurveTo(0.98,0.62,0.8,0.86,0.5,0.95);x.bezierCurveTo(0.25,1.0,0.05,0.85,0,0.6);x.closePath();x.save();x.clip();x.fillStyle='rgb('+G.join(',')+')';x.fillRect(0,0,1,1);var g=x.createLinearGradient(0,0,0,1);g.addColorStop(0,'rgba(60,90,20,.35)');g.addColorStop(0.35,'rgba(255,255,170,.1)');g.addColorStop(0.75,'rgba(255,255,190,.18)');g.addColorStop(0.9,'rgba(255,255,220,.75)');x.fillStyle=g;x.fillRect(0,0,1,1);
x.strokeStyle='rgba(66,104,26,.6)';for(var i=0;i<9;i++){x.lineWidth=i%4===2?0.012:0.006;x.beginPath();x.moveTo(0,0.1+i*0.07);x.bezierCurveTo(0.3,0.06+i*0.1,0.7,0.06+i*0.1,0.99,0.36+i*0.02);x.stroke();}x.lineWidth=0.0035;for(i=0;i<60;i++){x.beginPath();x.moveTo(i/60,0);x.lineTo(i/60+0.03,1);x.stroke();}x.restore();});
[-1,1].forEach(function(sd){M.sheet(function(u,v){var wd=0.088*Math.sin(Math.min(1,0.35+u*1.6)*1.57)*(1-0.55*u*u*u);return[0.02-u*0.62,h+0.072-0.0*u-u*0.088-Math.pow(v,2.2)*0.055+0.012*Math.sin(u*3.1)+(sd>0?0.004:0),(v-0.08)*wd*1.12*sd];},M.dp>60?14:7,8,X,{solid:1,sp:0.6,gl:0.55,env:0.4,wrap:0.38});});
// the long neck of its thorax, raised, keeled and finely toothed at the edges
var th=[0.3+st*0.05,h+0.285-st*0.04,sw*0.5],N0=[-0.05,h+0.025,0];
s3Limb(M,[N0,[0.03,h+0.07,sw*0.05],[0.13,h+0.155,sw*0.18],[0.22,h+0.23,sw*0.34],mix([0.22,h+0.23,sw*0.34],th,0.7),th],[[0.044,0.036],[0.036,0.03],[0.027,0.024],[0.031,0.026],[0.037,0.028],[0.024,0.02]],function(k,sn,cs,v){var c=mix(G,GD,s3S(0.985,0.995,sn)*0.7);return mix(c,GL,s3S(0.0,-0.7,sn)*0.7+s3S(0.9,0.98,Math.abs(cs))*0.5);},sk);
[1,-1].forEach(function(sd){
// the walking legs, long and thin
[[0.0,0.16,0.31,0.6],[-0.075,-0.27,0.34,0.55]].forEach(function(q,qi){var sf=Math.sin(t*4*w0+qi*2+sd)*0.05*w0,a=[q[0],h+0.005,0.03*sd],f=[q[1]+sf,0.012,q[2]*sd],k2=[s3L(q[0],q[1],q[3])+sf*0.5,h+0.115,q[2]*0.62*sd],e=[f[0]+(qi?-0.035:0.04),0.006,f[2]+0.035*sd];
s3Limb(M,[a,mix(a,k2,0.3),k2],[0.016,0.0145,0.0095],G,sk);s3Limb(M,[mix(a,k2,0.97),mix(a,k2,1.02)],[0.0125,0.0115],GD,sk);s3Limb(M,[k2,f],[0.0095,0.0068],mix(G,GD,0.35),sk);s3Limb(M,[f,mix(f,e,0.5),e],[0.0068,0.0072,0.005],GD,sk);});
// the forelegs, folded as if in prayer: the hip reaches down and forward, the stout thigh stands up from it, and the shin shuts down along the thigh's
// under side like a clasp knife, spines against spines, its end a strong hook. In the strike all of it is flung forward and the shin opens.
var a=mix(N0,th,0.88),nd=Math.sin(t*1.1+(sd>0?0:0.9))*0.035+(sd>0?0.06:-0.05);a=[a[0]+0.012,a[1]-0.012,a[2]+0.02*sd];
function dr(g){return[Math.cos(g),Math.sin(g)];}
var g1=s3L(-1.08+nd*0.4,-0.22,st),g2=s3L(0.98+nd,0.06,st),ph=s3L(0.36+nd*0.5,2.75,st),c1=dr(g1),d=dr(g2),v=[d[1],-d[0]],Lc=0.185,Lf=0.255,Lt=0.15;
function at(p,q,r,z){return[p[0]+q[0]*r,p[1]+q[1]*r,z];}
var cx=at(a,c1,Lc,th[2]+0.05*sd),kn=at(cx,d,Lf,th[2]+0.062*sd),tz=th[2]+0.05*sd,tv=[-d[0]*Math.cos(ph)+v[0]*Math.sin(ph),-d[1]*Math.cos(ph)+v[1]*Math.sin(ph)],fv=[-(d[0]*Math.sin(ph)+v[0]*Math.cos(ph)),-(d[1]*Math.sin(ph)+v[1]*Math.cos(ph))];   // (d: along the thigh; v: out from its under side; tv: along the shin; fv: the side of the shin that shuts on the thigh)
var sz=s3S(170,55,M.dp),bz=1+0.28*sz,arm=s3Mat(sk,{ref:[-v[0],-v[1],0]}),DKS=[66,44,24],TIP=[34,22,16];
function lp(u){return Math.min(1,Math.max(0,u));}
// the hip, three-edged, finely toothed in front
s3Limb(M,[a,mix(a,cx,0.2),mix(a,cx,0.55),mix(a,cx,0.9),cx],[[0.015,0.019],[0.0175,0.023],[0.0155,0.02],[0.013,0.0155],0.0125],function(k,sn,cs,w){return mix(G,GL,s3S(0.3,0.9,cs*sd)*0.0+0.12+s3S(-0.2,-0.8,sn)*0.35);},s3Mat(sk,{ref:[-c1[1]*-1,c1[0]*-1,0]}));
s3Ell(M,cx,[0.0155,0.0155,0.0135],mix(G,GD,0.25),sk);
// the thigh: thick toward its root, its back straight, its under side full
var FP=[[-0.02,0.0105,0.013,0.013],[0.07,0.0145,0.017,0.024],[0.22,0.018,0.019,0.034],[0.4,0.0185,0.019,0.036],[0.6,0.016,0.017,0.029],[0.8,0.0125,0.014,0.02],[0.95,0.0105,0.0125,0.0145],[1.01,0.0095,0.011,0.012]];
M.loft(FP.map(function(q){var c=mix(cx,kn,q[0]);return{p:c,r:[q[1]*bz,q[2]*bz,q[3]*bz],v:q[0]};}),0,function(k,sn,cs,w,x,y,z){var c=mix(G,GL,0.18+s3S(0.0,-0.8,sn)*0.35);c=mix(c,GD,s3S(0.75,0.98,sn)*0.35);if(fine)c=mix(c,GD,(rasN(x*60,y*60,z*60)-0.5)*0.35);return c;},arm);
s3Ell(M,kn,[0.0128,0.0128,0.0118],mix(G,GD,0.3),sk);
// the shin: a little bowed, and the hook at its end
var K0=at(kn,v,0.006,s3L(kn[2],tz,0.4)),SB=[[0,0,0.0098],[0.18,0.004,0.0118],[0.5,0.0075,0.0118],[0.8,0.004,0.0105],[1,-0.003,0.0098]].map(function(q){return{p:[K0[0]+tv[0]*Lt*q[0]-fv[0]*q[1],K0[1]+tv[1]*Lt*q[0]-fv[1]*q[1],s3L(K0[2],tz,q[0])],r:q[2]};});
s3Limb(M,SB.map(function(q){return q.p;}),SB.map(function(q){return[q.r*0.82*bz,q.r*bz];}),function(k,sn,cs,w){return mix(mix(G,GL,0.15),GD,s3S(0.7,1,w)*0.45);},s3Mat(sk,{ref:[-fv[0],-fv[1],0]}));
var E0=SB[4].p,HK=[[0,0,0.0098],[0.35,0.03,0.0088],[0.72,0.2,0.0066],[0.98,0.52,0.004],[1.08,0.86,0.0011]].map(function(q){return{p:[E0[0]+(tv[0]*q[0]+fv[0]*q[1])*0.05,E0[1]+(tv[1]*q[0]+fv[1]*q[1])*0.05,E0[2]],r:q[2]};});
s3Limb(M,HK.map(function(q){return q.p;}),HK.map(function(q){return[q.r*0.8*(1+0.75*sz),q.r*(1+0.75*sz)];}),function(k,sn,cs,w){return mix(mix(GD,DKS,0.35+0.5*sz),TIP,s3S(0.25-0.2*sz,0.85-0.3*sz,w));},{sp:0.9,gl:0.7,env:0.5,wrap:0.15});
// its foot, thin and jointed, set on just above the hook and held away from it
var T0=mix(SB[3].p,SB[4].p,0.55),td=[tv[0]*0.62-fv[0]*0.78,tv[1]*0.62-fv[1]*0.78],TP=[0,0.3,0.52,0.7,0.85,1].map(function(u){return[T0[0]+td[0]*0.125*u+tv[0]*0.03*u*u,T0[1]+td[1]*0.125*u+tv[1]*0.03*u*u-0.012*u*u,T0[2]+0.012*sd*u];});
for(i=0;i<5;i++)s3Limb(M,[TP[i],mix(TP[i],TP[i+1],0.93)],[0.0044,0.0056-i*0.0004],mix(G,GD,0.4),sk);
[1,-1].forEach(function(c){M.line([TP[5],[TP[5][0]+td[0]*0.012,TP[5][1]+td[1]*0.012,TP[5][2]+0.007*c],[TP[5][0]+td[0]*0.018,TP[5][1]+td[1]*0.018-0.005,TP[5][2]+0.009*c]],0.0035,DKS,{min:0.35,tp:0.3});});
// the spines: along the under side of the thigh in two rows, long and short by turns, and a finer row on the shin, all leaning in upon what they hold
function spine(b,dx,dy,ln,z0,z1,r){r*=1+1.5*sz;ln*=1+0.3*sz;if(M.dp<130){M.line([[b[0],b[1],z0],[b[0]+dx*ln,b[1]+dy*ln,z1]],r*1.9,mix(DKS,TIP,0.5),{min:0.75,tp:0.35});return;}var e=[b[0]+dx*ln,b[1]+dy*ln,z1];s3Limb(M,[[b[0],b[1],z0],[(b[0]*0.45+e[0]*0.55),(b[1]*0.45+e[1]*0.55),(z0+z1)/2],e],[r,r*0.72,r*0.16],function(k,sn,cs,w){return mix(mix(GL,DKS,0.25),TIP,s3S(0.15,0.75,w));},{sp:0.7,gl:0.65,env:0.35,wrap:0.2});}
if(M.dp>32){for(i=0;i<13;i++){if(M.dp<130&&i%2)continue;var u=0.2+i*0.058,q=mix(cx,kn,u),fi=0;while(fi<FP.length-2&&FP[fi+1][0]<u)fi++;var rb=s3L(FP[fi][3],FP[fi+1][3],(u-FP[fi][0])/(FP[fi+1][0]-FP[fi][0]))*0.93,lg=i%2?0.6:1,b=at(q,v,rb,0);spine(b,v[0]*0.93-d[0]*0.36,v[1]*0.93-d[1]*0.36,0.0235*lg*(1-0.35*Math.max(0,u-0.6)),q[2]-0.008*sd,q[2]-0.0135*sd,0.0038*(0.7+0.3*lg));
if(i%3===0&&i<11)spine(at(q,v,rb*0.95,0),v[0]*0.95-d[0]*0.3,v[1]*0.95-d[1]*0.3,0.029,q[2]+0.009*sd,q[2]+0.017*sd,0.0045);}
if(fine)for(i=0;i<9;i++){if(M.dp<130&&i%2)continue;var u2=0.2+i*0.088,k2=Math.min(3,Math.floor(u2*4)),q2=null,f0=0;while(f0<3&&[0,0.18,0.5,0.8,1][f0+1]<u2)f0++;var uu=[0,0.18,0.5,0.8,1];q2=mix(SB[f0].p,SB[f0+1].p,(u2-uu[f0])/(uu[f0+1]-uu[f0]));var b2=at(q2,fv,SB[f0].r*0.85,0);[1,-1].forEach(function(c){spine(b2,fv[0]*0.8+tv[0]*0.6,fv[1]*0.8+tv[1]*0.6,0.0115+0.0045*u2,q2[2]+0.0035*c,q2[2]+0.0065*c,0.0029);});}}
});
// the head, a wide triangle that turns to look, all eyes
var yw=Math.sin(t*0.6)*0.6,cy=Math.cos(yw),sy=Math.sin(yw),H=[th[0]+0.035,th[1]+0.045,th[2]];function HP(a,b,c){return[H[0]+a*cy-c*sy,H[1]+b,H[2]+a*sy+c*cy];}
M.loft([[-0.03,0.0,0.03,0.016,0.02],[-0.014,0.005,0.062,0.028,0.034],[0.01,0.002,0.066,0.031,0.042],[0.03,-0.012,0.046,0.03,0.04],[0.046,-0.036,0.022,0.022,0.028],[0.056,-0.062,0.008,0.012,0.012]].map(function(q){return{p:HP(q[0],q[1],0),r:[q[2],q[3],q[4]]};}),0,function(k,sn){return mix(G,GL,0.35+s3S(0,-0.8,sn)*0.4);},s3Mat(sk,{ref:[0,1,0]}));
[1,-1].forEach(function(sd){var n=[cy*0.55-sy*sd*0.8,0.25,sy*0.55+cy*sd*0.8],vw=M.bv;
s3Eye(M,HP(0.006,0.02,0.062*sd),[0.033,0.04,0.03],n,function(x,y,z){var c=mix([124,166,62],[186,214,118],s3S(-0.2,0.95,y));c=mix(c,[96,132,46],s3S(0.35,0.95,Math.sin(x*26)*0.5+0.5)*0.22);c=mix(c,[86,112,44],s3S(0.7,1.0,Math.hypot(x,y))*0.6);return mix(c,[46,54,24],s3S(0.15,0.05,Math.hypot(x-0.1,y+0.05))*0.85);},{sp:1.1,gl:0.85,env:0.8,wrap:0.3});
M.line([HP(0.03,0.03,0.014*sd),HP(0.12,0.13+Math.sin(t*2+sd)*0.02,0.045*sd),HP(0.24,0.18,0.1*sd),HP(0.34,0.17,0.15*sd)],0.0066,mix(GD,[120,90,40],0.4),{min:0.4,tp:0.3});});
s3Paint(ctx,M,L);
}
// The way veins and patterns are drawn on a wing, laid out flat: x along the wing from its root (0) to its tip (1), y across it
function s3Vein(x,w,a,P,c){if(c)x.strokeStyle=c;x.globalAlpha=a;x.lineWidth=w*S3W;x.beginPath();x.moveTo(P[0],P[1]);if(P.length===4)x.lineTo(P[2],P[3]);else for(var q=2;q<P.length;q+=6)x.bezierCurveTo(P[q],P[q+1],P[q+2],P[q+3],P[q+4],P[q+5]);x.stroke();x.globalAlpha=1;}
function s3Rgb(c,a){return'rgba('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+','+(a===undefined?1:a)+')';}
function s3Tz(M,len){var s=M.dp*(len||1)*1.6;return s>300?512:s>120?256:s>52?128:s>24?64:32;}

// Cicadas. o.kind: abura (brown, clouded wings), minmin (green and black, clear wings), kuma (big, black), tsuku (small and slim), higurashi; o.sing (its body trembling), o.fly
var CIC3={
abura:{body:[42,30,24],mark:[150,86,44],col2:[176,108,58],wing:[134,84,46],vein:[74,46,26],clear:0,eye:[62,34,24],w:0.165},
minmin:{body:[28,32,28],mark:[104,168,120],col2:[156,200,176],wing:[222,234,222],vein:[74,112,66],clear:1,eye:[48,40,32],w:0.165},
kuma:{body:[24,23,24],mark:[206,120,60],col2:[210,206,190],wing:[222,232,216],vein:[112,164,74],clear:1,eye:[42,30,26],w:0.18},
tsuku:{body:[38,44,32],mark:[112,150,82],col2:[160,176,122],wing:[222,230,216],vein:[78,92,60],clear:1,eye:[52,40,30],w:0.128},
higurashi:{body:[84,52,32],mark:[112,152,74],col2:[196,130,74],wing:[224,226,210],vein:[104,84,54],clear:1,eye:[70,42,28],w:0.138}};
function cicWing(K,kind,S){
return rasTex('cic'+kind,S,function(x,s){var i;x.scale(s,s);x.lineCap='round';
function OL(){x.beginPath();x.moveTo(0,0.42);x.bezierCurveTo(0.05,0.75,0.3,0.97,0.55,0.98);x.bezierCurveTo(0.8,0.98,0.99,0.8,0.995,0.58);x.bezierCurveTo(0.99,0.4,0.86,0.2,0.62,0.12);x.bezierCurveTo(0.4,0.05,0.1,0.05,0,0.3);x.closePath();}
OL();x.save();x.clip();
x.fillStyle=s3Rgb(K.wing,K.clear?0.16*S3W:1);x.fillRect(0,0,1,1);
if(!K.clear){for(i=0;i<60;i++){x.fillStyle=i%2?'rgba(78,44,22,.5)':'rgba(196,136,82,.42)';x.beginPath();x.ellipse(c3Hash(i),c3Hash(i+99),0.03+c3Hash(i+7)*0.075,0.02+c3Hash(i+17)*0.04,c3Hash(i+3)*3,0,7);x.fill();}var g=x.createLinearGradient(0,1,0,0);g.addColorStop(0,'rgba(120,150,70,.55)');g.addColorStop(0.12,'rgba(120,150,70,0)');x.fillStyle=g;x.fillRect(0,0,1,1);}
else{var g3=x.createLinearGradient(0,0,0.4,0);g3.addColorStop(0,s3Rgb(K.mark,0.55));g3.addColorStop(1,s3Rgb(K.mark,0));x.fillStyle=g3;x.fillRect(0,0,1,1);}
var V=[[0.012,1,0,0.36,0.2,0.7,0.35,0.86,0.62,0.9],[0.011,0.95,0.16,0.62,0.35,0.7,0.6,0.72,0.97,0.7],[0.011,0.95,0.12,0.5,0.35,0.5,0.6,0.52,0.99,0.56],[0.01,0.95,0.06,0.36,0.3,0.3,0.6,0.34,0.95,0.42],[0.01,0.9,0.03,0.28,0.3,0.12,0.6,0.16,0.82,0.27]];
V.forEach(function(v){s3Vein(x,v[0],v[1],v.slice(2),s3Rgb(K.vein));});
[[0.36,0.71,0.4,0.51],[0.42,0.51,0.46,0.32],[0.6,0.9,0.66,0.715],[0.56,0.71,0.6,0.52],[0.6,0.52,0.63,0.36],[0.74,0.71,0.76,0.545],[0.72,0.54,0.76,0.37],[0.66,0.715,0.82,0.86],[0.76,0.71,0.92,0.8],[0.82,0.55,0.985,0.64],[0.82,0.55,0.97,0.48],[0.7,0.35,0.9,0.33],[0.5,0.32,0.62,0.13]].forEach(function(v){s3Vein(x,0.0085,0.9,v,s3Rgb(K.vein));});
if(K.clear){x.fillStyle=s3Rgb(K.vein,0.5);[[0.57,0.61],[0.61,0.8],[0.75,0.63],[0.74,0.46]].forEach(function(q){x.beginPath();x.ellipse(q[0],q[1],0.014,0.03,0.3,0,7);x.fill();});}
x.restore();OL();x.strokeStyle=s3Rgb(K.vein);x.lineWidth=0.02*S3W;x.stroke();s3Vein(x,0.034,1,[0,0.36,0.08,0.75,0.3,0.965,0.6,0.972],s3Rgb(c3Mix(K.vein,K.mark,0.3)));});}
function cicada3(ctx,proj,O,o,L){
var kind=CIC3[o.kind]?o.kind:'abura',K=CIC3[kind],M=c3Make(proj,O,ctx),mix=c3Mix,t=o.t||0,sg=o.sing||0,q=sg*Math.sin(t*60)*0.012,h=0.15,fine=M.dp>50,i,w=K.w,sh={sp:0.6,gl:0.62,env:0.5,wrap:0.1},BD=mix(K.body,[8,8,8],0.4);
// the abdomen, ringed
M.loft([[-0.34,-0.035,0.012,0.012],[-0.31,-0.03,0.06,0.045],[-0.22,-0.018,0.112,0.085],[-0.08,0,0.146,0.112],[0.04,0.004,0.15,0.118],[0.1,0.005,0.14,0.11]].map(function(e){return{p:[e[0],h+e[1]+q*(0.1-e[0])*3,0],r:[w/0.165*e[2],e[3]],v:e[0]};}),0,function(k,sn,cs,v,x,y,z){var r=((x*15)%1+1)%1,c=mix(K.body,K.mark,s3S(0.82,0.93,r)*0.75);c=mix(c,K.col2,s3S(-0.2,-0.7,sn)*0.45);c=mix(c,[236,232,222],s3S(0.55,0.9,Math.abs(cs))*s3S(0.0,-0.06,x)*(fine?rasN(x*30,y*30,z*30):0.5)*0.7);return c;},s3Mat(sh,{bump:fine?function(x){var r=((x*15)%1+1)%1;return r>0.86?-(r-0.86)*0.05:0;}:null}));
// the thorax: a broad back with its marks, and the collar before it
function back(x,z){   // the W on its back, and the raised cross behind
var a=Math.abs(z)/w,p=x-0.06;var nw=fine?(rasN(x*42,z*42,3)-0.5)*0.022:0,W=Math.min(Math.abs(p-0.02-0.13*a*1.1),Math.abs(p-0.14+0.12*Math.abs(a-0.42)*2.2))+nw;return s3S(0.018,0.004,W);}
M.loft([[0.02,0.86,0.12,0.09],[0.09,0.96,0.138,0.095],[0.17,1.0,0.142,0.095],[0.235,1.0,0.13,0.09],[0.262,0.96,0.115,0.085]].map(function(e){return{p:[e[0],h+0.008,0],r:[w*e[1],e[2],e[3]],v:e[0]};}),0,function(k,sn,cs,v,x,y,z){var c=mix(K.body,K.mark,sn>0.1?back(x,z)*0.95:0);c=mix(c,K.col2,s3S(0.022,0.008,Math.abs(Math.abs(z)-Math.abs(x-0.05)*1.1))*s3S(0.1,0.08,x)*(sn>0?0.55:0));return mix(c,[240,236,226],s3S(-0.05,-0.4,sn)*0.35);},s3Mat(sh,{bump:fine?function(x,y,z){return rasN(x*70,y*70,z*70)*0.0014+0.01*s3S(0.022,0.004,Math.min(Math.abs(Math.abs(z)-Math.abs(x-0.05)*1.1),1))*(x<0.1&&y>h?1:0);}:null}));
M.loft([[0.25,0.98,0.118,0.09],[0.275,1.07,0.12,0.09],[0.315,1.08,0.108,0.086],[0.345,1.05,0.092,0.08]].map(function(e){return{p:[e[0],h+0.006,0],r:[w*e[1],e[2],e[3]],v:e[0]};}),0,function(k,sn,cs,v,x,y,z){var a=Math.abs(z)/w,c=mix(K.body,K.mark,kind==='abura'?0.8:0.55*s3S(0.05,0.0,Math.abs(a-0.4)-0.12)+0.15);c=mix(c,BD,s3S(0.03,0.012,Math.min(Math.abs(a-0.25-(x-0.3)*4),a))*(sn>0?0.8:0));return mix(c,K.mark,s3S(0.262,0.255,x)*0.9);},s3Mat(sh,{bump:fine?function(x,y,z){return rasN(x*55,y*55,z*55)*0.003;}:null}));
// the head, short and broad, its striped brow bulging in front
M.loft([[0.335,1.0,0.085,0.075],[0.37,1.02,0.078,0.07],[0.405,0.82,0.062,0.06],[0.43,0.5,0.044,0.05],[0.445,0.2,0.02,0.03]].map(function(e){return{p:[e[0],h-0.002-(e[0]-0.335)*0.12,0],r:[w*e[1],e[2],e[3]],v:e[0]};}),0,function(k,sn,cs,v,x,y,z){var a=Math.abs(z)/w,c=mix(K.body,K.mark,(s3S(0.12,0.05,Math.abs(a-0.42)))*(sn>0?0.75:0.2));return mix(c,K.mark,s3S(0.03,0.01,a)*0.0);},sh);
s3Ell(M,[0.425,h-0.035,0],[0.04,0.05,w*0.34],function(k,sn,cs,v,x,y,z){return mix(K.body,K.mark,s3S(0.0,0.6,Math.sin(y*190))*s3S(0.01,0.02,Math.abs(z))*0.8);},s3Mat(sh,{bump:fine?function(x,y,z){return Math.sin(y*190)*0.0012;}:null}));
s3Limb(M,[[0.42,h-0.07,0],[0.33,h-0.105,0],[0.18,h-0.1,0]],[0.014,0.011,0.005],BD,sh);
[[0,0.014],[0.0,-0.014],[0.017,0]].forEach(function(d){s3Ell(M,[0.377+d[0],h+0.075-d[0]*0.3,d[1]],[0.0085,0.008,0.0085],[226,58,44],{sp:1.4,gl:0.9,env:0.8});});
[1,-1].forEach(function(sd){
s3Eye(M,[0.372,h+0.012,w*1.06*sd],[0.046,0.05,0.044],[0.25,0.2,sd],function(x,y,z){var r=Math.hypot(x,y);return mix(mix(K.eye,[150,96,66],0.35+0.25*y),[22,14,12],s3S(0.5,1.0,Math.hypot(x,y))*0.6);},{gl:0.85,sp:1.1,env:0.8});
M.line([[0.415,h+0.0,w*0.55*sd],[0.455,h+0.012,w*0.68*sd],[0.49,h+0.004,w*0.8*sd]],0.008,BD,{min:0.35,tp:0.2});
[[0.27,0.42,0.2,1.15],[0.17,0.24,0.24,1.05],[0.06,-0.04,0.25,1.0]].forEach(function(e,ei){var a=[e[0],h-0.075,w*0.45*sd],f=[e[1],0.008,(w+e[2]*0.36)*sd],k2=[s3L(e[0],e[1],0.45)+0.015,h*0.62,(w+0.06)*sd],g=[f[0]+(ei<2?0.035:-0.035),0.004,f[2]+0.02*sd];
s3Limb(M,[a,mix(a,k2,0.45),k2],[0.02,[0.02,ei?0.02:0.028],0.012],mix(K.body,K.mark,0.45),sh);s3Limb(M,[k2,f],[0.0115,0.0085],function(k,sn,cs,v){return mix(K.body,K.mark,s3S(0.12,0.05,Math.abs(v-0.4))*0.7);},sh);s3Limb(M,[f,g],[0.0085,0.005],BD,sh);
if(fine&&!ei)for(i=0;i<3;i++){var s0=mix(a,k2,0.35+i*0.22);M.line([s0,[s0[0]+0.02,s0[1]-0.022,s0[2]]],0.008,BD,{min:0.35,tp:0.2});}});
});
// the wings: the long fore pair held like a roof, reaching well past the body; the short hind pair beneath
var X=cicWing(K,kind,s3Tz(M,0.95)),up=o.fly?Math.sin(t*75)*0.9:0,WL=0.96;
var wm=K.clear?{a:1,sp:0.9,gl:0.72,env:0.5,wrap:0.2,glint:0.4,irid:0.3}:{solid:!o.fly,sp:0.5,gl:0.5,env:0.35,wrap:0.2};
[-1,1].forEach(function(sd){
if(o.fly){[[0,1],[1.6,0.55]].forEach(function(e){var up2=Math.sin(t*75+e[0])*0.75+0.15,cu=Math.cos(up2),su=Math.sin(up2);M.sheet(function(u,v){var b=u*0.92*e[1],a=(v-0.35)*0.36*e[1];return[0.18+a+u*0.03-(e[1]<1?0.1:0),h+0.1+b*su+0.03*Math.sin(u*3),(0.08+b*cu)*sd];},10,6,X,s3Mat(wm,{a:K.clear?0.8:0.9}));});return;}
M.sheet(function(u,v){   // v 1: the front edge, held low along its side; v 0: the hind edge, up on the back
var x=0.235-u*WL,r=s3S(0,0.16,u),y0=h+0.118+0.012*r-u*0.075,z0=0.012+0.055*(1-r)*1.4,y1=h+0.0-0.02*r-u*0.055,z1=w*(0.86+0.34*Math.sin(Math.min(1,u*1.5)*1.57))*(1-0.42*Math.max(0,u-0.55)),b=Math.sin(v*3.14)*0.028*(1-u*0.4);
return[x+v*0.03,s3L(y0,y1,v)+b,(s3L(z0,z1,v)+b*0.9)*sd+0.0];},16,9,X,wm);
});
s3Paint(ctx,M,L);
}

// Bees. o.kind: mitsu (the honey bee), kuma (the carpenter bee: big, black, its thorax yellow), abu (the hover fly). o.fly (0 at rest .. 1), its wings a blur
var BEE3={
mitsu:{ab:[206,128,42],st:[44,28,20],th:[150,108,62],hd:[52,38,28],w:0.15,leg:[58,38,24],fz:[222,180,112],fl:0.05,fn:170,ey:[34,24,22]},
kuma:{ab:[24,22,28],st:[18,16,22],th:[214,166,30],hd:[26,23,28],w:0.225,leg:[24,21,26],fz:[252,212,72],wc:[86,70,104],fl:0.062,fn:420,ey:[40,32,40]},
abu:{ab:[240,184,48],st:[30,24,22],th:[74,74,58],hd:[196,170,90],w:0.145,leg:[96,68,38],fz:[196,180,120],fl:0.022,fn:90,ey:[126,46,34],fly:1}};
function bee3(ctx,proj,O,o,L){
var kind=BEE3[o.kind]?o.kind:'mitsu',K=BEE3[kind],M=c3Make(proj,O,ctx),mix=c3Mix,t=o.t||0,fl=o.fly===undefined?1:o.fly,air=fl>0.3,h=air?0.0:0.19,fine=M.dp>50,i,w=K.w,gls=kind==='kuma'?{sp:1.0,gl:0.72,env:0.8,wrap:0.05}:{sp:0.7,gl:0.64,env:0.45,wrap:0.15},dr=K.fly?0:0.05;
// the abdomen: banded, bent a little under it
var AB=[[-0.51,-0.085,0.05],[-0.485,-0.075,0.28],[-0.42,-0.055,0.66],[-0.32,-0.03,0.95],[-0.2,-0.008,1.02],[-0.1,0.002,0.84],[-0.045,0.006,0.45],[-0.02,0.008,0.2]],fz2=K.fly?0.72:0.94;
M.loft(AB.map(function(q){return{p:[q[0],h+q[1]*(K.fly?0.5:1)-dr*0.2,0],r:[w*q[2],w*q[2]*fz2],v:(q[0]+0.51)/0.49};}),0,function(k,sn,cs,v,x,y,z){
var c;if(kind==='kuma'){c=mix(K.ab,[52,50,74],s3S(0.3,0.9,sn)*0.5);return mix(c,[10,9,12],s3S(0.1,0.0,((v*5.2)%1))*0.6);}
var r=((v*5.4+0.15)%1),b=K.fly?s3S(0.34,0.42,r)*(1-s3S(0.86,0.94,r)):s3S(0.42,0.52,r);c=mix(K.st,K.ab,b);if(K.fly)c=mix(c,K.st,s3S(0.012,0.004,Math.abs(z))*(sn>0?0.5:0));else{c=mix(c,mix(K.fz,[250,232,190],0.3),s3S(0.9,0.99,r)*0.8);c=mix(c,K.st,s3S(0.25,0.0,v)*0.8);}return c;},s3Mat(gls,{bump:fine?function(x,y,z,k,sn,cs,v){var r=((v*5.4+0.15)%1);return r>0.9?-(r-0.9)*0.05:0;}:null}));
if(!K.fly&&fine)s3Hairs(M,kind==='kuma'?90:200,function(n){var v=0.12+c3Hash(n*7+1)*0.8,a=c3Hash(n*7+2)*6.2832,x=-0.51+v*0.49,q=0;while(q<AB.length-2&&AB[q+1][0]<x)q++;var u=(x-AB[q][0])/(AB[q+1][0]-AB[q][0]),r=w*s3L(AB[q][2],AB[q+1][2],u),y=h+s3L(AB[q][1],AB[q+1][1],u);if(kind==='kuma'&&Math.sin(a)>0.2&&v>0.3)return null;return[[x,y+Math.sin(a)*r*fz2*0.98,Math.cos(a)*r*0.98],[-0.5,Math.sin(a)*0.8,Math.cos(a)*0.8]];},kind==='kuma'?0.05:0.032,0.0045,kind==='kuma'?[40,36,44]:K.fz,{a:0.6});
// the thorax, a ball of down
var TC=[0.1,h+0.022,0],TR=[w*0.98,w*0.96,w*0.98];
s3Ell(M,TC,TR,function(k,sn,cs,v,x,y,z){var c=mix(K.th,[60,40,14],s3S(0.0,-0.8,sn)*0.5);if(kind==='kuma')c=mix(c,[22,18,20],s3S(0.085,0.05,Math.hypot(x-0.08,z))*(sn>0?1:0)+s3S(-0.25,-0.6,sn)*0.8);if(K.fly)c=mix(c,[176,160,96],s3S(0.0,0.4,Math.sin(z*60))*0.4);return c;},{sp:0.15,gl:0.2,env:0.1,wrap:0.4});
var nh=Math.round(K.fn*(M.dp>200?7:M.dp>90?3:M.dp>40?1.4:0.5)),hw5=M.dp>200?0.0034:0.005;
s3Hairs(M,nh,function(n){var p=s3BallPt(n,nh);if(p[0]>0.86||p[0]<-0.9||p[1]<-0.75)return null;if(kind==='kuma'&&Math.hypot(p[0]+0.05,p[2])<0.3&&p[1]>0)return null;return[[TC[0]+p[0]*TR[0]*0.97,TC[1]+p[1]*TR[1]*0.97,p[2]*TR[2]*0.97],[p[0]*0.8-0.25+0.35*(c3Hash(n*3+8)-0.5),p[1]*0.9+0.3*(c3Hash(n*3+9)-0.5),p[2]*0.9+0.35*(c3Hash(n*3+10)-0.5)],[-0.75,-0.35,0]];},K.fl*(kind==='kuma'?0.95:0.95),hw5,function(p,n){var k=c3Hash(n+3);return mix(mix(K.fz,K.th,0.55*k),kind==='kuma'&&p[1]<TC[1]-0.08?[30,26,28]:K.fz,kind==='kuma'&&p[1]<TC[1]-0.08?1:0);},{a:0.7,wrap:0.5});
// the head
var hx=0.1+w*0.98+(K.fly?0.055:0.06),hy=h-0.004,hr=K.fly?[0.075,0.105,0.115]:[w*0.4,w*0.66,w*0.74];
s3Ell(M,[hx,hy,0],hr,function(k,sn,cs,v,x,y,z){var c=K.hd;if(K.face)c=mix(c,K.face,s3S(0.06,0.05,Math.abs(z))*s3S(hy+0.02,hy-0.01,y)*s3S(hx+0.01,hx+0.03,x)*0.95);return c;},gls);
s3Limb(M,[[hx+hr[0]*0.5,hy-hr[1]*0.75,0],[hx+hr[0]*0.72,hy-hr[1]*1.05,0]],[[w*0.24,0.026],[w*0.14,0.018]],mix(K.hd,K.leg,0.4),gls);
[1,-1].forEach(function(sd){
s3Eye(M,[hx+(K.fly?0.004:hr[0]*0.12),hy+hr[1]*(K.fly?0.12:0.12),hr[2]*(K.fly?0.58:0.74)*sd],K.fly?[0.072,0.098,0.075]:[hr[0]*0.66,hr[1]*0.72,hr[2]*0.3],[0.35,0.1,sd],function(x,y,z){return mix(mix(K.ey,[190,104,70],s3S(0.2,1,y)*(K.fly?0.5:0.12)),[14,9,10],s3S(0.45,1.0,Math.hypot(x,y))*0.5);},{gl:0.88});
var a0=[hx+hr[0]*0.92,hy+hr[1]*0.2,0.028*sd];if(K.fly)s3Limb(M,[a0,[a0[0]+0.03,a0[1]+0.006,a0[2]+0.012*sd]],[0.011,0.009],K.st,gls);
else{var a1=[a0[0]+0.045,a0[1]+0.075,a0[2]+0.045*sd];s3Limb(M,[a0,a1],[0.0085,0.0085],K.hd,gls);s3Limb(M,[a1,[a1[0]+0.05,a1[1]-0.012,a1[2]+0.02*sd],[a1[0]+0.095,a1[1]-0.055,a1[2]+0.03*sd]],[0.0095,0.011,0.0085],K.hd,gls);}
// the legs, hanging in flight; the honey bee's pollen baskets full
[[0.19,0.24,0.1],[0.1,0.08,0.13],[0.02,-0.12,0.14]].forEach(function(e,ei){
var a=[e[0],h-w*0.72,w*0.34*sd],k2,f,g;if(air){k2=[e[0]+(ei===2?-0.075:0.055),h-w*0.98,(w*0.5+0.045)*sd];f=[e[1]-0.02,h-w*1.18-0.045-(ei===2?0.035:0),(w*0.42+0.03)*sd];g=[f[0]-0.045,f[1]-0.035,f[2]*0.92];}else{k2=[s3L(e[0],e[1],0.5),h-w*0.45,(w+0.05)*sd];f=[e[1],0.03,(w+e[2]*0.5)*sd];g=[e[1]+(ei===2?-0.05:0.05),0.004,(w+e[2]*0.6)*sd];}
s3Limb(M,[a,mix(a,k2,0.5),k2],[0.018,0.0215,0.015],K.leg,gls);s3Limb(M,[k2,mix(k2,f,0.6),f],[0.0145,[0.013,ei===2?0.027:0.017],0.012],K.leg,gls);s3Limb(M,[f,g],[0.0095,0.006],K.leg,gls);
if(fine&&!K.fly)s3Hairs(M,26,function(n){var u=c3Hash(n+ei*30),a2=n*2.4,p=mix(k2,f,u);return[p,[-0.4,Math.sin(a2)*0.7,Math.cos(a2)*0.7]];},0.026,0.0045,kind==='kuma'?[34,30,34]:K.fz,{a:0.6});
if(ei===2&&kind==='mitsu')s3Ell(M,[(k2[0]+f[0])/2,(k2[1]+f[1])/2,(k2[2]+f[2])/2+0.012*sd],[0.036,0.03,0.022],[248,184,40],{sp:0.15,gl:0.2,env:0.05,wrap:0.45,bump:fine?function(x,y,z){return rasN(x*110,y*110,z*110)*0.004;}:null});});
});
// the wings, veined and glassy; in flight two of each to tell of the beat
var wc=K.wc||[232,236,240],vn=K.wc?[40,28,44]:[96,66,40],X=rasTex('bee'+kind,s3Tz(M,0.7),function(x,s){x.scale(s,s);x.lineCap='round';function A(){x.beginPath();x.moveTo(0,0.42);x.bezierCurveTo(0.25,0.62,0.7,0.98,0.9,0.86);x.bezierCurveTo(1.04,0.74,0.98,0.45,0.78,0.3);x.bezierCurveTo(0.55,0.14,0.15,0.18,0,0.36);x.closePath();}
A();x.fillStyle=s3Rgb(wc,K.wc?0.58:Math.min(0.6,0.26*S3W));x.fill();x.save();x.clip();if(K.wc){var g=x.createLinearGradient(0,0,1,1);g.addColorStop(0,'rgba(40,60,120,.3)');g.addColorStop(0.5,'rgba(130,60,120,.25)');g.addColorStop(1,'rgba(60,110,120,.35)');x.fillStyle=g;x.fillRect(0,0,1,1);}
[[0.018,0,0.4,0.3,0.62,0.55,0.78,0.78,0.84],[0.013,0.02,0.39,0.3,0.5,0.5,0.56,0.72,0.64],[0.012,0.04,0.36,0.3,0.34,0.5,0.36,0.68,0.4]].forEach(function(v){s3Vein(x,v[0],0.85,v.slice(1),s3Rgb(vn));});[[0.36,0.66,0.38,0.52],[0.4,0.52,0.44,0.35],[0.56,0.77,0.58,0.59],[0.66,0.81,0.7,0.63],[0.56,0.58,0.62,0.38],[0.72,0.64,0.88,0.7]].forEach(function(v){s3Vein(x,0.01,0.8,v,s3Rgb(vn));});x.restore();A();x.strokeStyle=s3Rgb(vn,0.75);x.lineWidth=0.012*S3W;x.stroke();});
[1,-1].forEach(function(sd){
var beat=air?[0.55+Math.sin(t*83)*0.3,-0.02+Math.sin(t*83)*0.3]:[0];
beat.forEach(function(bt,bi){[[0.62,0.26,0.13,0],[0.42,0.2,0.05,-0.045]].forEach(function(e,wi){if(K.fly&&wi)return;var c=Math.cos(bt+(wi?-0.12:0)),s=Math.sin(bt+(wi?-0.12:0));
M.sheet(function(u,v){if(air){var b=u*e[0],a=(v-0.5)*e[1]*1.5;return[0.13+e[3]*1.4+a-u*(wi?0.14:0.03),h+w*0.9+b*s+0.03*Math.sin(u*3.1)+a*0.18,(0.05+b*c)*sd];}
var b2=u*e[0]*0.92,a2=(v-0.5)*e[1]*1.5;return[0.12+e[3]-b2*0.93+a2*0.25,h+w*0.98-u*0.05+0.008*Math.sin(u*3)+(wi?-0.012:0),(0.035+b2*0.3-a2*0.9+0.0)*sd];},8,6,X,{a:air?(bi?0.5:0.75):0.95,sp:0.9,gl:0.78,env:0.6,wrap:0.3,glint:0.5,irid:K.wc?0.8:0.3});});});});
s3Paint(ctx,M,L);
}

// Butterflies (and a moth). Their size is the length of a forewing. o: {kind, open (0 wings shut over its back .. 1 spread flat .. below flat), rest}
// Each wing is drawn flat once, above and beneath, and laid on: x out along the wing, y from its hind edge (0) to its front edge (1).
var BFLY3={
white:{b:[74,70,70],fz:[236,234,226],fs:'round'},yellow:{b:[92,82,44],fz:[240,222,120],fs:'round'},
ageha:{b:[36,32,28],fz:[226,206,120],fs:'tail',bs:[240,224,150]},kuro:{b:[22,20,24],fz:[60,58,66],fs:'tail2'},aosuji:{b:[52,50,52],fz:[120,124,120],fs:'blade'},
shijimi:{b:[84,88,104],fz:[196,204,220],fs:'round',small:1},beni:{b:[78,58,44],fz:[190,140,90],fs:'round',small:1},asagi:{b:[36,30,32],fz:[230,230,226],fs:'long',dots:1},ga:{b:[150,128,98],fz:[206,186,150],fs:'moth',moth:1}};
// outlines [x,y]: fore, hind. (fore: x 0 root .. 1 tip, y in the wing's own breadth; hind likewise)
var BFO={
round:[[[0,0.42],[0.2,0.72,0.55,0.98,0.86,1.0],[0.99,1.0,1.02,0.88,0.97,0.72],[0.9,0.45,0.8,0.18,0.66,0.06],[0.45,-0.02,0.15,0.1,0,0.3]],[[0,0.72],[0.15,0.98,0.45,1.02,0.7,0.92],[0.95,0.8,1.03,0.5,0.92,0.26],[0.8,0.05,0.5,-0.02,0.3,0.06],[0.12,0.15,0.03,0.4,0,0.6]]],
tail:[[[0,0.36],[0.2,0.66,0.6,0.97,0.93,1.0],[1.02,0.99,1.01,0.9,0.96,0.78],[0.88,0.55,0.78,0.28,0.68,0.12],[0.5,0.0,0.15,0.08,0,0.26]],[[0,0.86],[0.12,1.0,0.4,1.02,0.56,0.94],[0.7,0.86,0.76,0.76,0.78,0.66],[0.82,0.64,0.81,0.58,0.8,0.54],[0.84,0.5,0.82,0.44,0.79,0.41],[0.86,0.33,0.94,0.24,0.99,0.13],[1.01,0.04,0.93,0.0,0.88,0.08],[0.82,0.18,0.74,0.27,0.66,0.3],[0.62,0.24,0.56,0.2,0.5,0.22],[0.3,0.28,0.08,0.5,0,0.72]]],
tail2:[[[0,0.36],[0.2,0.66,0.6,0.97,0.93,1.0],[1.02,0.99,1.01,0.9,0.96,0.78],[0.88,0.55,0.78,0.28,0.68,0.12],[0.5,0.0,0.15,0.08,0,0.26]],[[0,0.86],[0.12,1.0,0.4,1.02,0.58,0.94],[0.73,0.86,0.79,0.76,0.8,0.66],[0.85,0.62,0.83,0.56,0.81,0.53],[0.86,0.48,0.83,0.42,0.8,0.39],[0.87,0.31,0.94,0.24,0.98,0.14],[1.0,0.02,0.9,0.0,0.87,0.08],[0.82,0.18,0.74,0.25,0.66,0.27],[0.6,0.2,0.54,0.18,0.48,0.2],[0.28,0.28,0.08,0.5,0,0.72]]],
blade:[[[0,0.3],[0.2,0.6,0.62,0.95,0.95,1.0],[1.02,0.99,1.0,0.92,0.95,0.84],[0.82,0.6,0.68,0.34,0.58,0.12],[0.42,0.0,0.12,0.06,0,0.22]],[[0,0.9],[0.1,1.02,0.34,1.0,0.5,0.88],[0.62,0.76,0.68,0.66,0.7,0.56],[0.75,0.52,0.74,0.46,0.71,0.44],[0.78,0.36,0.82,0.26,0.86,0.16],[0.87,0.08,0.8,0.05,0.74,0.12],[0.68,0.2,0.6,0.24,0.52,0.24],[0.3,0.32,0.08,0.54,0,0.76]]],
long:[[[0,0.36],[0.2,0.66,0.6,0.95,0.9,1.0],[1.02,1.0,1.02,0.86,0.96,0.7],[0.88,0.46,0.74,0.22,0.6,0.1],[0.42,0.0,0.14,0.08,0,0.26]],[[0,0.76],[0.14,0.98,0.42,1.02,0.66,0.92],[0.88,0.8,0.98,0.54,0.88,0.3],[0.76,0.08,0.5,0.0,0.32,0.08],[0.14,0.18,0.03,0.42,0,0.62]]],
moth:[[[0,0.4],[0.2,0.66,0.6,0.92,0.92,0.99],[1.02,0.98,1.0,0.86,0.95,0.7],[0.88,0.45,0.76,0.2,0.62,0.08],[0.42,0.0,0.15,0.1,0,0.28]],[[0,0.72],[0.15,0.95,0.45,1.0,0.7,0.88],[0.92,0.76,0.98,0.48,0.88,0.26],[0.76,0.06,0.5,0.0,0.32,0.08],[0.14,0.18,0.03,0.42,0,0.6]]]};
function bfPath(x,Q){x.beginPath();x.moveTo(Q[0][0],Q[0][1]);for(var i=1;i<Q.length;i++)x.bezierCurveTo(Q[i][0],Q[i][1],Q[i][2],Q[i][3],Q[i][4],Q[i][5]);x.closePath();}
// the veins: a cell from the root, and from its end one to each place on the margin
var BFV=[[[0.98,0.86],[0.96,0.72],[0.91,0.55],[0.84,0.38],[0.76,0.23],[0.67,0.1]],[[0.72,0.88],[0.86,0.7],[0.9,0.5],[0.84,0.3],[0.66,0.12],[0.46,0.06]]];
function bfTex(kind,hw,un,S){
return rasTex('bf'+kind+hw+un,S,function(x,s){
var K=BFLY3[kind],Q=BFO[K.fs][hw],i,j,V=BFV[hw],C0=hw?[0.42,0.56]:[0.52,0.56],big=s>100;x.scale(s,s);x.lineCap='round';x.lineJoin='round';
bfPath(x,Q);x.save();x.clip();
function fill(c,a){x.fillStyle=s3Rgb(c,a);x.fillRect(-0.1,-0.1,1.2,1.2);}
function spot(a,b,r,c,al,r2,rt){x.fillStyle=s3Rgb(c,al);x.beginPath();x.ellipse(a,b,r,r2||r,rt||0,0,7);x.fill();}
function rad(a,b,r,c,al){var g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,s3Rgb(c,al));g.addColorStop(1,s3Rgb(c,0));x.fillStyle=g;x.fillRect(-0.1,-0.1,1.2,1.2);}
function rim(c,w,a){x.strokeStyle=s3Rgb(c,a);x.lineWidth=w*2;bfPath(x,Q);x.stroke();}
function poly(P,c,a){x.fillStyle=s3Rgb(c,a);x.beginPath();P.forEach(function(p,i){if(i)x.lineTo(p[0],p[1]);else x.moveTo(p[0],p[1]);});x.closePath();x.fill();x.strokeStyle=s3Rgb(c,a);x.lineWidth=0.012;x.stroke();}
function cell(){x.beginPath();if(hw){x.moveTo(0.02,0.72);x.quadraticCurveTo(0.2,0.82,0.4,0.74);x.quadraticCurveTo(0.47,0.6,0.38,0.44);x.quadraticCurveTo(0.2,0.46,0.02,0.68);}else{x.moveTo(0.02,0.36);x.quadraticCurveTo(0.25,0.62,0.54,0.74);x.quadraticCurveTo(0.6,0.6,0.5,0.42);x.quadraticCurveTo(0.25,0.3,0.02,0.32);}}
function veins(c,w,a,a2){V.forEach(function(v,k){var b=hw?[0.38+0.04*Math.sin(k),0.74-k*0.055]:[0.54-k*0.012,0.73-k*0.06];x.strokeStyle=s3Rgb(c,a);x.lineWidth=w;x.beginPath();x.moveTo(b[0],b[1]);x.quadraticCurveTo((b[0]+v[0])/2,(b[1]+v[1])/2+0.012,v[0],v[1]);x.stroke();});x.strokeStyle=s3Rgb(c,a2===undefined?a:a2);x.lineWidth=w;cell();x.stroke();x.beginPath();x.moveTo(0,0.3);x.quadraticCurveTo(0.3,hw?0.4:0.12,hw?0.46:0.62,hw?0.08:0.07);x.stroke();}
function between(k,u0,u1,w0,w1,c,a,bow){   // a pane between two veins, from u0 to u1 of the way out
var A=V[k],B=V[k+1],b0=hw?[0.38+0.04*Math.sin(k),0.74-k*0.055]:[0.54-k*0.012,0.73-k*0.06],b1=hw?[0.38+0.04*Math.sin(k+1),0.74-(k+1)*0.055]:[0.54-(k+1)*0.012,0.73-(k+1)*0.06];
function at(u,m){var p=[b0[0]+(A[0]-b0[0])*u,b0[1]+(A[1]-b0[1])*u],q=[b1[0]+(B[0]-b1[0])*u,b1[1]+(B[1]-b1[1])*u];return[p[0]+(q[0]-p[0])*m,p[1]+(q[1]-p[1])*m];}
var P=[at(u0,0.5-w0/2),at((u0+u1)/2,0.5-(w0+w1)/4-0.02),at(u1,0.5-w1/2)],e=at(u1+(bow||0),0.5);P.push(e,at(u1,0.5+w1/2),at((u0+u1)/2,0.5+(w0+w1)/4+0.02),at(u0,0.5+w0/2));poly(P,c,a);}
function scales(a){if(!big)return;for(var q=0;q<260;q++){var u=c3Hash(q*3+hw),v=c3Hash(q*3+1),l=c3Hash(q*3+2);x.strokeStyle=l>0.5?'rgba(255,255,255,'+a+')':'rgba(0,0,0,'+a+')';x.lineWidth=0.004;x.beginPath();x.moveTo(u,v);x.lineTo(u+0.03,v+0.012*(v-0.5));x.stroke();}}
var k;
if(kind==='white'){
if(un){fill(hw?[250,240,176]:[250,250,244]);if(!hw)rad(0.98,0.95,0.3,[248,236,170],0.9);else rad(0.1,0.6,0.5,[176,180,150],0.35);veins([150,150,130],0.007,0.35);if(!hw){spot(0.66,0.62,0.045,[70,68,74],0.85);spot(0.62,0.3,0.04,[70,68,74],0.7);}}
else{fill([253,253,249]);rad(0,0.4,0.42,[120,124,140],0.5);if(!hw){x.fillStyle=s3Rgb([58,54,62],0.92);x.beginPath();x.moveTo(0.66,1.05);x.quadraticCurveTo(0.8,0.96,0.86,0.86);x.quadraticCurveTo(0.9,0.74,0.93,0.54);x.lineTo(1.1,0.5);x.lineTo(1.1,1.1);x.closePath();x.fill();spot(0.69,0.62,0.052,[58,54,62],0.92,0.045);spot(0.6,0.28,0.042,[58,54,62],0.8);}else spot(0.6,0.9,0.05,[70,66,74],0.75);veins([170,170,165],0.006,0.35);}scales(0.05);}
else if(kind==='yellow'){
if(un){fill([244,222,92]);veins([176,140,50],0.006,0.4);for(i=0;i<8;i++)spot(c3Hash(i+hw*9)*0.7+0.15,c3Hash(i+40+hw*9)*0.6+0.2,0.018,[150,104,50],0.6);}
else{fill([253,222,52]);rad(0,0.4,0.4,[214,170,40],0.5);if(!hw){x.fillStyle=s3Rgb([46,36,30],0.95);x.beginPath();x.moveTo(0.7,1.05);x.quadraticCurveTo(0.78,0.86,0.82,0.72);x.quadraticCurveTo(0.76,0.56,0.84,0.46);x.quadraticCurveTo(0.74,0.3,0.7,0);x.lineTo(1.1,0);x.lineTo(1.1,1.1);x.closePath();x.fill();}else rim([46,36,30],0.035,0.9);veins([206,164,40],0.006,0.4);}scales(0.05);}
else if(kind==='ageha'){
var CR=un?[252,240,186]:[250,234,150],BK=[24,20,22];fill(BK);
if(!hw){for(i=0;i<5;i++){x.strokeStyle=s3Rgb(CR,0.95);x.lineWidth=0.021-0.0022*i;x.beginPath();x.moveTo(0.06+i*0.02,0.35-i*0.008);x.quadraticCurveTo(0.27,0.55-i*0.055,0.47-i*0.004,0.69-i*0.066);x.stroke();}
poly([[0.52,0.73],[0.565,0.75],[0.57,0.62],[0.525,0.6]],CR,1);poly([[0.62,0.79],[0.665,0.81],[0.685,0.74],[0.635,0.71]],CR,1);
for(k=0;k<5;k++){between(k,k<1?0.32:k<2?0.22:0.08,k<1?0.6:k<2?0.62:0.68,k<1?0.3:0.52,0.62,CR,1,-0.04);between(k,0.84,0.9,0.52,0.46,CR,1,0.03);}
poly([[0.08,0.26],[0.36,0.18],[0.55,0.12],[0.5,0.2],[0.3,0.25]],CR,1);poly([[0.62,0.115],[0.655,0.125],[0.64,0.15]],CR,1);}
else{x.fillStyle=s3Rgb(CR);cell();x.fill();for(k=0;k<5;k++){between(k,0.02,k<1?0.55:0.52,0.84,0.86,CR,1,-0.05);between(k,k===4?0.8:0.86,0.94,0.5,0.4,k===4?[232,110,44]:un?[240,160,80]:CR,1,0.03);}
poly([[0.04,0.6],[0.16,0.42],[0.34,0.3],[0.36,0.4],[0.2,0.5]],CR,1);
for(k=0;k<5;k++){var A5=V[k],B5=V[k+1],mx=(A5[0]+B5[0])/2,my=(A5[1]+B5[1])/2,px=0.41+(mx-0.41)*0.72,py=0.58+(my-0.58)*0.72;rad(px,py,0.062,un?[96,150,214]:[70,134,226],0.95);}
spot(0.56,0.285,0.052,[236,104,38],1,0.045);spot(0.56,0.285,0.02,[20,16,20],1);}
veins(BK,hw?0.011:0.009,1);scales(0.05);}
else if(kind==='kuro'){
fill(un?[42,40,46]:[20,19,27]);for(k=0;k<5;k++)between(k,0.05,0.96,0.6,0.62,un?[92,90,98]:[54,56,76],0.55);veins([8,8,12],0.012,1);rim([8,8,12],0.02,1);if(!hw)rad(0.2,0.4,0.6,[10,10,16],0.6);
if(hw){if(un)[[0.8,0.6],[0.84,0.45],[0.79,0.32],[0.62,0.2],[0.72,0.78]].forEach(function(q){x.strokeStyle=s3Rgb([214,48,40],0.95);x.lineWidth=0.028;x.beginPath();x.arc(q[0]-0.03,q[1],0.034,-1.6,1.6);x.stroke();});spot(0.55,0.265,0.04,[206,44,38],0.9);spot(0.55,0.265,0.018,[16,12,16],1);if(!un)poly([[0.12,0.92],[0.42,0.97],[0.4,0.93],[0.14,0.88]],[226,220,190],0.55);}scales(0.06);}
else if(kind==='aosuji'){
fill(un?[72,60,56]:[26,24,30]);var TQ=un?[120,214,206]:[64,208,214];x.save();x.globalCompositeOperation='source-over';
if(!hw){[[0.9,0.9,0.02],[0.82,0.82,0.026],[0.745,0.735,0.032],[0.67,0.64,0.038],[0.595,0.535,0.044],[0.52,0.42,0.05],[0.44,0.3,0.056],[0.345,0.18,0.062]].forEach(function(q){x.fillStyle=s3Rgb(TQ);x.beginPath();x.ellipse(q[0],q[1],q[2]*0.92,q[2]*0.72,0.9,0,7);x.fill();});}
else{poly([[0.12,0.88],[0.34,0.84],[0.42,0.6],[0.36,0.36],[0.2,0.46],[0.1,0.66]],TQ,1);veins([26,24,30],0.012,1);[[0.6,0.72],[0.63,0.58],[0.64,0.43],[0.56,0.33]].forEach(function(q){x.strokeStyle=s3Rgb(TQ);x.lineWidth=0.018;x.beginPath();x.arc(q[0]-0.02,q[1],0.03,-1.2,1.2);x.stroke();});if(un)[[0.5,0.74],[0.52,0.5],[0.44,0.34]].forEach(function(q){spot(q[0],q[1],0.022,[214,52,44],0.95);});}
x.restore();rad(0,0.4,0.3,[120,120,120],0.25);scales(0.06);}
else if(kind==='shijimi'){
if(un){fill([222,218,210]);for(i=0;i<9;i++){var a5=i/9*3.1-1.5;spot(0.42+Math.cos(a5)*0.36,0.5+Math.sin(a5)*0.38,0.024,[70,62,62],0.85);}for(i=0;i<8;i++){a5=i/8*3.0-1.45;spot(0.44+Math.cos(a5)*0.45,0.5+Math.sin(a5)*0.45,0.015,[110,100,98],0.7);}spot(0.42,0.52,0.026,[90,80,80],0.7,0.045);rad(0.1,0.5,0.35,[150,170,200],0.4);rim([140,130,126],0.012,0.6);}
else{fill([116,146,222]);rad(0.3,0.5,0.6,[176,200,250],0.6);veins([70,86,150],0.007,0.5);rim([54,50,66],0.055,0.95);rim([240,240,240],0.014,0.9);}scales(0.07);}
else if(kind==='beni'){
if(!hw){fill(un?[240,150,70]:[240,112,30]);rad(0,0.4,0.35,[170,80,30],0.6);rim([62,44,38],0.075,un?0.35:0.95);[[0.3,0.48],[0.46,0.56],[0.58,0.72],[0.66,0.6],[0.68,0.46],[0.62,0.34],[0.54,0.24],[0.48,0.4]].forEach(function(q){spot(q[0],q[1],0.033,[46,32,28],0.95,0.028);});}
else{fill(un?[206,182,150]:[82,60,48]);if(un){for(i=0;i<9;i++)spot(0.2+c3Hash(i+3)*0.55,0.2+c3Hash(i+43)*0.6,0.018,[70,56,48],0.8);rim([232,120,50],0.045,0.8);}else{x.strokeStyle=s3Rgb([240,120,40],0.95);x.lineWidth=0.09;x.beginPath();x.moveTo(0.9,0.62);x.quadraticCurveTo(0.9,0.24,0.5,0.1);x.stroke();for(i=0;i<5;i++)spot(0.9-i*0.085,0.5-i*0.09,0.02,[46,32,28],0.9);}}veins([90,60,44],0.006,0.4);scales(0.07);}
else if(kind==='asagi'){
var PB=[190,226,230],DB=hw?[132,66,40]:[36,28,32];fill(DB);x.fillStyle=s3Rgb(PB,0.96);cell();x.fill();for(k=0;k<5;k++){between(k,0.06,hw?0.66:0.62,0.72,0.66,PB,0.96,0.04);between(k,0.78,0.83,0.42,0.36,PB,0.9,0.03);between(k,0.9,0.93,0.36,0.3,PB,0.8,0.02);}poly(hw?[[0.03,0.6],[0.18,0.42],[0.32,0.2],[0.36,0.36],[0.2,0.52]]:[[0.06,0.28],[0.3,0.18],[0.52,0.13],[0.48,0.26],[0.26,0.28]],PB,0.96);veins(DB,0.012,1);x.strokeStyle=s3Rgb(DB,0.7);x.lineWidth=0.008;x.beginPath();x.moveTo(0.05,hw?0.7:0.36);x.lineTo(hw?0.38:0.5,0.6);x.stroke();scales(0.05);}
else{fill([190,168,132]);rad(0,0.4,0.5,[132,104,74],0.6);x.lineWidth=0.018;[0.32,0.55,0.74].forEach(function(r,q){x.strokeStyle=s3Rgb([112,84,58],0.8);x.beginPath();for(i=0;i<=20;i++){var yy=i/20,xx=r+0.03*Math.sin(yy*22+q)+(yy-0.5)*0.12;if(i)x.lineTo(xx,yy);else x.moveTo(xx,yy);}x.stroke();});rim([112,86,60],0.03,0.7);if(!hw){spot(0.5,0.62,0.045,[92,66,46],0.9);spot(0.5,0.62,0.022,[222,196,150],0.9);}veins([140,114,84],0.006,0.4);scales(0.09);}
x.restore();bfPath(x,Q);x.lineWidth=0.008*S3W;x.strokeStyle=s3Rgb(c3Mix(K.b,[20,18,20],0.3),kind==='white'?(S3W>2?0.6:0.4):0.8);x.stroke();});}
function butterfly3(ctx,proj,O,o,L){
var kind=BFLY3[o.kind]?o.kind:'white',K=BFLY3[kind],M=c3Make(proj,O,ctx),mix=c3Mix,op=o.open===undefined?1:o.open,hb=o.rest?0.2:0,fine=M.dp>40,i,fat=K.moth?1.5:1,dn={sp:0.12,gl:0.2,env:0.08,wrap:0.4};
// the body: downy thorax, slim abdomen
M.loft([[-0.43,-0.03,0.006],[-0.41,-0.028,0.018],[-0.3,-0.01,0.031],[-0.16,0.004,0.034],[-0.05,0.01,0.026],[0.0,0.012,0.022]].map(function(q){return{p:[q[0],hb+q[1],0],r:[q[2]*fat,q[2]*fat],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){var c=mix(K.b,[14,12,12],s3S(0.2,0.0,(((x+0.43)*17)%1))*0.35);if(K.bs)c=mix(c,K.bs,s3S(0.35,0.55,Math.abs(cs))*(1-s3S(0.8,0.95,Math.abs(cs)))*0.9+s3S(-0.4,-0.7,sn)*0.8);else c=mix(c,K.fz,s3S(-0.1,-0.7,sn)*0.7);return c;},{sp:0.3,gl:0.4,env:0.15,wrap:0.3});
s3Ell(M,[0.075,hb+0.014,0],[0.092,0.052*fat,0.054*fat],function(k,sn){return mix(K.b,K.fz,s3S(0.2,-0.6,sn)*0.6);},dn);
s3Hairs(M,fine?170:50,function(n){var p=s3BallPt(n,fine?170:50);return[[0.075+p[0]*0.088,hb+0.014+p[1]*0.05*fat,p[2]*0.052*fat],p,[-1,0,0]];},0.045,0.005,function(p,n){return mix(K.b,K.fz,0.35+0.5*c3Hash(n));},{a:0.7});
s3Ell(M,[0.19,hb+0.014,0],[0.032,0.032,0.033],function(k,sn,cs,v,x,y,z){var c=K.b;if(K.dots)c=mix(c,[250,250,246],s3S(0.4,0.6,Math.sin(x*300)*Math.sin(z*260)));return c;},dn);
[1,-1].forEach(function(sd){
s3Eye(M,[0.198,hb+0.017,0.024*sd],[0.021,0.023,0.018],[0.3,0.1,sd],function(){return kind==='white'?[96,110,96]:[34,26,28];},{});
var A=[];for(i=0;i<=8;i++){var u=i/8;A.push([0.21+u*0.29,hb+0.034+0.13*Math.sin(u*1.35),(0.012+0.15*Math.pow(u,1.2))*sd]);}M.line(A,K.moth?0.013:0.0065,K.b,{min:0.38,tp:K.moth?0.3:0.8});if(!K.moth)s3Limb(M,[A[7],A[8],[A[8][0]+0.022,A[8][1]+0.004,A[8][2]+0.012*sd]],[0.005,0.0115,0.007],mix(K.b,[10,8,8],0.4),{});
if(o.rest)[[0.11,0.2],[0.06,0.04],[0.0,-0.13]].forEach(function(q){M.line([[q[0],hb-0.02,0.02*sd],[(q[0]+q[1])/2,hb*0.55,0.09*sd],[q[1],0.004,0.075*sd],[q[1]+0.03,0,0.08*sd]],0.0095,K.b,{min:0.38,tp:0.6});});
});
// the wings, turning on the body's line; the hind pair under the fore
var th=(1-op)*1.52,S=s3Tz(M,1),nm=M.dp>60?14:M.dp>24?8:5,wm={solid:1,sp:0.08,gl:0.3,env:0.045,wrap:0.42,irid:0};if(kind==='kuro'||kind==='aosuji')wm=s3Mat(wm,{sp:0.07,env:0.07,gl:0.4});if(kind==='shijimi')wm=s3Mat(wm,{sp:0.3,gl:0.42,env:0.16});
var F=K.fs==='blade'?{f:[1.02,0.62,0.1,0.76],h:[0.72,0.86,-0.02,0]}:K.fs==='tail'||K.fs==='tail2'?{f:[1.02,0.7,0.1,0.7],h:[0.98,0.78,-0.01,0]}:K.fs==='long'?{f:[1.02,0.64,0.1,0.56],h:[0.74,0.7,0.0,0]}:K.fs==='moth'?{f:[1.0,0.62,0.12,0.34],h:[0.74,0.62,0.02,0]}:{f:[1.0,0.7,0.1,0.62],h:[0.78,0.74,0.0,0]};
[1,0].forEach(function(hw){var q=hw?F.h:F.f,X=bfTex(kind,hw,0,S),X2=bfTex(kind,hw,1,S),dir=hw?(K.fs==='tail'||K.fs==='tail2'?-0.92:K.fs==='blade'?-1.05:-0.62):0.4,cd=Math.cos(dir),sd2=Math.sin(dir);
[-1,1].forEach(function(sd){
M.sheet(function(u,v){
// flat first: out along the wing (its own line turned forward, or back for the hind one), then across it
var l=u*q[0],b=(v-(hw?0.72:0.34))*q[1],a=q[2]+l*sd2+b*cd,z=l*cd-b*sd2;if(z<0.0)z*=0.35;
var fold=th*(hw?0.95:1)+(hw?-0.035:0.02),cam=(op>0.15?0.085:0.02)*Math.sin(Math.min(1,z/0.95)*3.0)*(hw?0.75:1)+0.018*Math.sin(z*7+a*3)*u*(op>0.15?1:0.25)-(op>0.15?0.06*z*z*0.6:0),cz=Math.cos(fold),sz=Math.sin(fold);
return[a,hb+0.04+z*sz+cam*cz-(hw?0.006:0),(0.018+z*cz-cam*sz)*sd];},nm,nm,sd>0?X2:X,wm,sd>0?X:X2);
});});
s3Paint(ctx,M,L);
}

// Dragonflies. o: {kind, perched, t, bank}. shiokara (powder blue), gin (the emperor: green and sky blue), oni (black, banded yellow), aka (red), haguro (the broad-winged damselfly: black wings, a green body)
var DRG3={
shiokara:{ab:[150,178,216],ab2:[96,126,172],tip:[26,26,32],th:[104,120,130],thb:[74,86,96],eye:[60,110,140],eye2:[30,46,66],w:0.034,fc:[96,116,120],dust:1},
gin:{ab:[92,72,52],ab2:[70,96,120],tip:[56,46,40],waist:[104,196,236],th:[132,190,70],thb:[108,166,58],eye:[104,168,96],eye2:[50,96,70],w:0.034,fc:[196,206,96],amber:1},
oni:{ab:[24,21,24],ab2:[16,14,16],tip:[20,17,20],ring:[246,212,44],th:[28,24,26],thb:[246,212,44],eye:[54,206,120],eye2:[14,96,66],w:0.036,fc:[240,212,70]},
aka:{ab:[222,42,24],ab2:[168,22,14],tip:[150,20,14],th:[156,78,38],thb:[118,54,28],eye:[186,54,34],eye2:[92,40,28],w:0.03,fc:[206,110,60],tint:1},
haguro:{ab:[18,140,92],ab2:[8,84,60],tip:[14,86,62],th:[20,124,86],thb:[12,76,58],eye:[34,28,32],eye2:[14,12,14],w:0.0175,fc:[36,60,54],black:1,metal:1}};
function dfWing(K,kind,hw,S){
return rasTex('df'+kind+hw,S,function(x,s){var i,j,big=s>=200;x.scale(s,s);x.lineCap='round';
function OL(){x.beginPath();x.moveTo(0,0.62);if(K.black){x.bezierCurveTo(0.2,0.86,0.7,1.0,0.9,0.86);x.bezierCurveTo(1.03,0.72,1.0,0.36,0.84,0.2);x.bezierCurveTo(0.6,0.02,0.2,0.14,0,0.5);}
else if(hw){x.bezierCurveTo(0.2,0.88,0.55,0.99,0.9,0.92);x.bezierCurveTo(1.0,0.88,1.01,0.72,0.94,0.58);x.bezierCurveTo(0.76,0.32,0.5,0.1,0.26,0.02);x.bezierCurveTo(0.08,-0.02,0.0,0.16,0,0.4);}
else{x.bezierCurveTo(0.2,0.9,0.55,0.99,0.92,0.92);x.bezierCurveTo(1.01,0.88,1.01,0.7,0.94,0.56);x.bezierCurveTo(0.74,0.28,0.46,0.12,0.24,0.22);x.bezierCurveTo(0.1,0.28,0.02,0.42,0,0.52);}x.closePath();}
OL();x.save();x.clip();
if(K.black){var g=x.createLinearGradient(0,0,1,0);g.addColorStop(0,'rgba(40,32,40,.95)');g.addColorStop(1,'rgba(22,17,24,.98)');x.fillStyle=g;x.fillRect(0,0,1,1);x.strokeStyle='rgba(96,82,110,.5)';for(i=0;i<9;i++){x.lineWidth=0.006;x.beginPath();x.moveTo(0,0.56);x.quadraticCurveTo(0.4,0.25+i*0.08,0.98,0.2+i*0.08);x.stroke();}if(big)for(i=0;i<40;i++){x.lineWidth=0.003;x.beginPath();x.moveTo(i/40,0);x.lineTo(i/40+0.02,1);x.stroke();}}
else{
x.fillStyle=K.amber?'rgba(240,220,170,'+0.2*S3W+')':K.tint?'rgba(250,232,204,'+0.13*S3W+')':'rgba(232,240,248,'+0.13*S3W+')';x.fillRect(0,0,1,1);
if(K.tint||K.amber){var g2=x.createRadialGradient(0,0.5,0,0,0.5,0.34);g2.addColorStop(0,K.tint?'rgba(236,130,50,.75)':'rgba(222,168,80,.35)');g2.addColorStop(1,'rgba(236,140,60,0)');x.fillStyle=g2;x.fillRect(0,0,1,1);}
if(K.dust&&hw){x.fillStyle='rgba(40,34,34,.8)';x.beginPath();x.ellipse(0.03,0.3,0.07,0.16,0.2,0,7);x.fill();}
var vc='rgb(46,36,34)';
// the long veins, the strong ones to the front edge
[[0.017,1,0,0.6,0.2,0.86,0.55,0.965,0.93,0.895],[0.012,0.95,0,0.56,0.2,0.78,0.4,0.9,0.5,0.945],[0.013,1,0,0.54,0.2,0.72,0.55,0.87,0.94,0.82],[0.009,0.9,0.12,0.6,0.35,0.66,0.6,0.74,0.96,0.72],[0.009,0.9,0.1,0.52,0.35,0.5,0.62,0.56,0.93,0.6],[0.009,0.9,0.05,0.42,0.3,0.36,0.55,0.38,0.82,0.42],[0.008,0.85,0.03,0.34,0.2,0.2,0.4,0.2,0.6,0.24]].forEach(function(v){s3Vein(x,v[0],v[1],v.slice(2),vc);});
// the net between them: small cells, finer toward the hind edge
if(big||s>=100){for(i=0;i<(big?46:22);i++){var u=(i+0.5)/(big?46:22);s3Vein(x,0.0036,0.5,[u,0.98-0.02*u,u+0.006,0.76],vc);if(big)for(j=0;j<8;j++){var y0=0.8-j*0.095+((i*7+j*3)%5)*0.008;s3Vein(x,0.003,0.38,[u+((j%2)?0.011:0),y0,u+((j%2)?0.0:0.011),y0-0.1],vc);}}
if(big)for(j=0;j<7;j++){x.strokeStyle=vc;x.globalAlpha=0.34;x.lineWidth=0.003;x.beginPath();for(i=0;i<=92;i++){var ux=0.08+i/92*0.92,uy=0.7-j*0.09-0.03*Math.sin(ux*2)+(i%2?0.011:-0.011);if(i)x.lineTo(ux,uy);else x.moveTo(ux,uy);}x.stroke();x.globalAlpha=1;}}
s3Vein(x,0.013,1,[0.5,0.95,0.505,0.84],vc);   // (the node)
x.fillStyle=kind==='aka'?'rgb(150,48,30)':K.amber?'rgb(170,120,60)':'rgb(28,22,24)';x.beginPath();x.moveTo(0.8,0.94);x.lineTo(0.895,0.918);x.lineTo(0.9,0.868);x.lineTo(0.805,0.888);x.closePath();x.fill();}
x.restore();OL();x.lineWidth=S3W>2?0.05:0.008*S3W;x.strokeStyle=K.black?'rgba(10,8,12,1)':'rgba(46,36,34,.85)';x.stroke();});}
function dragonfly3(ctx,proj,O,o,L){
var kind=DRG3[o.kind]?o.kind:'shiokara',K=DRG3[kind],M=c3Make(proj,O,ctx),mix=c3Mix,t=o.t||0,pc=!!o.perched,h=pc?0.1:0,i,fine=M.dp>45,bk=o.bank||0,w=K.w*(1+0.55*s3S(34,12,M.dp)),cb=Math.cos(bk),sb=Math.sin(bk);
function R(p){var y=p[1]-h,z=p[2];return[p[0],h+y*cb-z*sb,y*sb+z*cb];}
var sh=K.metal?{sp:1.1,gl:0.74,env:1.6,wrap:0.05,metal:0.85,irid:0.25}:K.dust?{sp:0.25,gl:0.35,env:0.2,wrap:0.3}:{sp:0.85,gl:0.68,env:0.55,wrap:0.12};
// the long abdomen: swollen at its root, waisted, ringed, broadening again toward the end
var N=12,A=[];for(i=0;i<=N;i++){var u=i/N,r=K.metal?w*(u<0.08?1.5:1):w*(u<0.04?1.25:u<0.12?1.35:u<0.24?0.82:s3L(0.84,1.12,s3S(0.25,0.78,u))*(1-0.42*s3S(0.86,1,u)));A.push({p:R([0.155-u*0.655,h-0.004-0.022*Math.sin(u*2.6)+(pc&&kind==='aka'?0.03*u:0),0]),r:[r,r*(K.metal?1:kind==='aka'?0.86:0.94)],v:u});}
M.loft(A,0,function(k,sn,cs,v,x,y,z){var c=mix(K.ab,K.ab2,s3S(0.35,-0.35,sn)*0.8),g=((v*9.4)%1);
if(K.waist&&v<0.2&&v>0.03)c=mix(K.waist,K.ab,s3S(-0.1,-0.5,sn));
if(K.ring){var rg=((v*8.2+0.62)%1);c=mix(c,K.ring,s3S(0.16,0.12,rg)*s3S(0.05,0.1,v)*s3S(1.0,0.93,v)*(Math.abs(cs)<0.1&&sn>0?0.25:1));c=mix(c,K.ring,s3S(0.05,0.02,Math.abs(v-0.05))*0.9);}
if(K.waist&&v>0.22)c=mix(c,[104,150,180],s3S(0.25,0.6,Math.abs(cs))*s3S(0.5,0.1,g)*0.8);
c=mix(c,K.tip,s3S(0.76,0.84,v)*(K.ring?0:1));if(kind==='aka')c=mix(c,[40,20,16],s3S(0.02,0.0,Math.abs(sn-0.75))*0.0);
c=mix(c,[10,8,10],s3S(0.055,0.0,Math.min(g,1-g))*0.55);if(sn>0.985&&!K.metal)c=mix(c,[18,14,14],0.35);return c;},s3Mat(sh,{ref:[0,cb,sb],bump:fine?function(x,y,z,k,sn,cs,v){var g=((v*9.4)%1);return-0.0035*s3S(0.05,0,Math.min(g,1-g));}:null}));
[1,-1].forEach(function(sd){s3Limb(M,[R([-0.495,h-0.02,0.009*sd]),R([-0.52,h-0.017,0.017*sd]),R([-0.55,h-0.021,0.015*sd])],[0.0058,0.0062,0.002],K.tip,sh);});
// the thorax: humped and slanting, keeled along the back
M.loft([[0.115,0.004,1.15,1.35,1.2],[0.15,0.008,1.6,1.95,1.7],[0.2,0.014,1.85,2.3,2.1],[0.255,0.01,1.86,2.25,2.2],[0.3,0.002,1.6,1.75,1.9],[0.335,-0.004,1.0,1.1,1.2],[0.352,-0.006,0.6,0.6,0.7]].map(function(q){return{p:R([q[0],h+q[1],0]),r:[w*q[2]*(K.metal?1.5:1),w*q[3]*(K.metal?1.5:1),w*q[4]*(K.metal?1.4:1)],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){
var c=mix(K.th,mix(K.th,K.thb,0.7),s3S(0.2,-0.3,sn));var q=x+(y-h)*0.75,s1;
if(K.ring){s1=Math.min(Math.abs(q-0.285),Math.abs(q-0.185));c=mix(c,K.thb,s3S(0.0185,0.0135,s1)*(Math.abs(z)>w*0.45||sn<0.2?1:0));c=mix(c,K.thb,s3S(0.009,0.005,Math.abs(Math.abs(z)-w*0.75-(x-0.27)*0.4))*s3S(0.24,0.26,x)*(sn>0.3?1:0));}
else{s1=Math.min(Math.abs(q-0.25),Math.abs(q-0.18));c=mix(c,[36,28,26],s3S(0.006,0.002,s1)*(sn<0.75?0.75:0));}
return c;},s3Mat(sh,{ref:[0,cb,sb]}));
if(fine&&!K.metal)s3Hairs(M,90,function(n){var p=s3BallPt(n,90);if(p[1]<-0.8)return null;return[R([0.225+p[0]*0.085,h+0.008+p[1]*w*2.05,p[2]*w*1.75]),p,[-0.6,0,0]];},0.02,0.0035,mix(K.thb,[240,226,190],0.45),{a:0.4});
// the head: nearly all eyes, meeting on top (the damselfly's stand apart)
var ew=K.black?1.75:0.98,hx=K.black?0.392:0.382;
s3Ell(M,R([hx-0.004,h-0.012,0]),[w*0.8,w*0.95,w*(K.black?1.7:1.0)],K.black?K.fc:K.th,sh);
if(!K.black)s3Ell(M,R([hx-w*0.5,h+w*0.9,0]),[w*0.6,w*0.42,w*0.5],mix(K.th,[20,16,16],0.5),sh);
s3Ell(M,R([hx+w*0.95,h-0.03,0]),[w*0.7,w*0.8,w*0.95],function(k,sn,cs,v,x,y,z){return mix(K.fc,[36,28,26],s3S(0.004,0.0,Math.abs(y-h+0.03))*0.8);},{sp:0.6,gl:0.6,env:0.4,wrap:0.25});
[1,-1].forEach(function(sd){
var er=K.black?w*0.95:w*1.72,ec=R([hx-0.002,h+0.012,w*ew*sd]);
s3Eye(M,ec,K.black?[er,er,er*0.9]:[er*0.86,er*1.0,er*1.02],[0.45,0.35,sd*0.9],function(x,y,z){var c=mix(K.eye,K.eye2,s3S(0.25,-0.75,y));c=mix(c,mix(K.eye,[255,255,240],0.35),s3S(0.3,0.95,y)*0.45);if(fine)c=mix(c,K.eye2,(0.5+0.5*Math.sin(x*70)*Math.sin(y*70))*0.1);return mix(c,mix(K.eye2,[0,0,0],0.5),s3S(0.75,1.0,Math.hypot(x,y))*0.35);},{sp:1.4,gl:0.9,env:1.1,wrap:0.3});
M.line([R([hx+w*0.9,h+w*0.55,w*0.4*sd]),R([hx+w*1.7,h+w*1.1,w*0.7*sd])],0.004,[30,24,24],{min:0.3,tp:0.2});
var LG=[24,19,20];
if(pc)[[0.32,0.42],[0.29,0.33],[0.25,0.21]].forEach(function(q){s3Limb(M,[[q[0],h-w*1.3,0.018*sd],[(q[0]+q[1])/2+0.02,h*0.6,0.085*sd],[q[1],0.004,0.05*sd]],[0.0085,0.007,0.005],LG,{});});
else [[0.33,0.38],[0.3,0.33],[0.26,0.22]].forEach(function(q){s3Limb(M,[R([q[0],h-w*1.5,0.016*sd]),R([q[1],h-w*2.6,0.038*sd]),R([q[1]-0.045,h-w*2.75,0.022*sd])],[0.0075,0.006,0.004],LG,{});});
});
// two pairs of glassy wings, netted with veins: held out level, or shut over its back (the damselfly); flying, two of each tell of the beat
var S=s3Tz(M,0.7),n1=M.dp>60?12:6;
[1,0].forEach(function(wi){
var X=dfWing(K,kind,wi,S),ln=K.black?0.6:wi?0.63:0.66,ch=K.black?0.2:wi?0.235:0.165,rx=wi?0.168:0.248,pos;
if(pc)pos=[K.black?1.55:-0.14-(kind==='aka'?0.12:0)];
else if(K.black)pos=[Math.sin(t*22+wi*2.6)*0.95+0.35];
else{var ph=t*63+wi*1.7;pos=[0.12+Math.sin(ph)*0.4,0.12+Math.sin(ph+2.2)*0.4];}
var sw=pc&&!K.black?(kind==='aka'?0.3:0.1)*(wi?0.8:1):wi?0.07:-0.03;
[1,-1].forEach(function(sd){pos.forEach(function(an,pi){var c=Math.cos(an),s=Math.sin(an);
M.sheet(function(u,v){var b=u*ln,a=(v-0.62)*ch,rp=(fine?0.0045*Math.sin(v*24)*(0.4+0.6*(1-u)):0)+0.014*Math.sin(u*3.1);if(K.black&&pc)return[rx-b*0.72+a*0.7,h+w*1.7+b*0.7*s+a*0.35,(w*0.4+b*c+0.004*wi)*sd];return R([rx+a-b*sw,h+w*1.75+b*s+rp*c,(w*0.55+b*c-rp*s)*sd]);},n1,fine?10:5,X,K.black?{solid:1,sp:0.8,gl:0.62,env:0.6,wrap:0.2,irid:0.35}:{a:pc?1:pi?0.45:0.8,sp:1.0,gl:0.8,env:0.75,wrap:0.3,glint:0.22,irid:0.35});});});
});
s3Paint(ctx,M,L);
}

// The water strider: standing on the water on four long legs, each in its own dimple. o: {push (0..1: a stroke of the middle pair)}
function strider3(ctx,proj,O,o,L){
var M=c3Make(proj,O,ctx),mix=c3Mix,C=[62,46,34],CD=[30,22,18],h=0.185,pu=s3C(o.push||0),sh={sp:0.7,gl:0.6,env:0.5,wrap:0.15};
M.loft([[-0.5,-0.012,0.006,0.006],[-0.47,-0.01,0.028,0.022],[-0.34,-0.004,0.052,0.036],[-0.15,0.004,0.063,0.046],[0.06,0.01,0.07,0.054],[0.22,0.008,0.062,0.05],[0.34,0.002,0.046,0.04],[0.4,0,0.036,0.034]].map(function(q){return{p:[q[0],h+q[1],0],r:[q[2],q[3]],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){var c=mix(C,CD,s3S(0.5,0.9,Math.abs(cs))*0.6);c=mix(c,[126,96,64],s3S(0.0085,0.003,Math.abs(z))*(sn>0?0.9:0));c=mix(c,CD,s3S(0.012,0.006,Math.abs(Math.abs(z)-0.026-0.06*Math.max(0,-0.0-x)*0.2))*(sn>0?0.45:0));c=mix(c,CD,s3S(0.1,0.0,((x*13)%1+1)%1)*(x<-0.12?0.5:0));return mix(c,[226,226,222],s3S(-0.15,-0.4,sn));},sh);
s3Ell(M,[0.445,h+0.002,0],[0.062,0.038,0.042],mix(C,CD,0.4),sh);
s3Limb(M,[[0.5,h-0.012,0],[0.52,h-0.04,0],[0.45,h-0.055,0]],[0.0125,0.01,0.006],CD,sh);
[1,-1].forEach(function(sd){s3Eye(M,[0.455,h+0.012,0.04*sd],[0.026,0.026,0.02],[0.3,0.2,sd],function(){return[30,16,14];},{});M.line([[0.5,h+0.01,0.018*sd],[0.58,h+0.05,0.07*sd],[0.7,h+0.05,0.12*sd]],0.012,CD,{min:0.42,tp:0.7});
s3Limb(M,[[0.3,h-0.025,0.04*sd],[0.44,h-0.045,0.12*sd],[0.56,0.02,0.1*sd],[0.62,0.004,0.095*sd]],[0.02,0.018,0.0115,0.007],mix(C,CD,0.4),sh);
var mf=[s3L(0.74,-0.52,pu),0,s3L(0.95,0.8,pu)*sd],hf=[-0.97,0,0.55*sd],mk=[s3L(0.26,-0.05,pu),h+0.13,0.5*sd],hk=[-0.34,h+0.115,0.35*sd];
s3Limb(M,[[0.02,h-0.02,0.05*sd],mix([0.02,h-0.02,0.05*sd],mk,0.6),mk],[0.019,0.0135,0.01],C,sh);s3Limb(M,[mk,mix(mk,mf,0.6),mf],[0.01,0.0075,0.005],CD,sh);
s3Limb(M,[[-0.08,h-0.02,0.05*sd],mix([-0.08,h-0.02,0.05*sd],hk,0.6),hk],[0.018,0.013,0.0095],C,sh);s3Limb(M,[hk,mix(hk,hf,0.6),hf],[0.0095,0.007,0.005],CD,sh);});
s3Paint(ctx,M,L);
}

// The bagworm in its coat of twigs, hanging from a branch by a thread (it hangs from O down). o: {sway}
function minomushi3(ctx,proj,O,o,L){
var M=c3Make(proj,O,ctx),mix=c3Mix,s=o.sway||0,i,T=0.45,C=[126,100,72],bk={sp:0.12,gl:0.2,env:0.06,wrap:0.25};
function H(y,r,an){var x=Math.sin(s)*(-y);return[x+r*Math.cos(an),y,r*Math.sin(an)];}
M.line([[0,0,0],H(-T*0.5,0,0),H(-T,0,0)],0.011,[196,186,168],{min:0.4,a:0.85});
s3Limb(M,[H(-T,0,0),H(-T-0.1,0,0),H(-T-0.28,0,0),H(-T-0.55,0,0),H(-T-0.85,0,0),H(-T-1.0,0,0)],[0.03,0.085,0.145,0.165,0.125,0.05],function(k,sn,cs,v,x,y,z){return mix(C,[66,48,34],rasN(x*22,y*7,z*22));},s3Mat(bk,{bump:M.dp>40?function(x,y,z){return rasN(x*40,y*16,z*40)*0.02;}:null}));
var n=M.dp>40?72:30;for(i=0;i<n;i++){var an=i*2.39996,k=c3Hash(i+5),y=-T-0.1-(i/n)*0.72,ln=0.16+c3Hash(i+31)*0.2,yy=(-T-y),r=0.165*Math.sin(Math.min(1,yy/0.42+0.12)*1.57)*(yy>0.6?1-(yy-0.6)*0.7:1),a=H(y+0.03,r+0.004,an),b=H(y-ln,Math.max(0.05,r*(1-Math.max(0,yy+ln-0.75)*0.9)+0.022),an+0.12*(k-0.5));
var c1=mix([172,140,100],[74,54,38],c3Hash(i+77));s3Limb(M,[a,mix(a,b,0.5),b],[0.012+k*0.007,0.013+k*0.007,0.009+k*0.004],c1,bk);
if(k>0.8){var m2=mix(a,b,0.6),q=[Math.cos(an),0,Math.sin(an)];M.poly([m2,[m2[0]+q[0]*0.03-q[2]*0.05,m2[1]-0.05,m2[2]+q[2]*0.03+q[0]*0.05],[m2[0]+q[0]*0.035,m2[1]-0.13,m2[2]+q[2]*0.035],[m2[0]+q[0]*0.03+q[2]*0.045,m2[1]-0.05,m2[2]+q[2]*0.03-q[0]*0.045]],mix([150,96,50],[108,84,54],c3Hash(i+9)),s3Mat(bk,{wrap:0.4}));}}
s3Paint(ctx,M,L);
}
// ---------- the small birds ----------
// One long from the tip of the bill to the end of the tail (O.m and the kind's own length give its size). Body, neck and head are one skin, feathered; the wings
// are drawn feather by feather, folded or spread, and laid on. o: as for bird3 {fly, ph, glide, fold, bank, pitch, head:{pitch,yaw}, wings, crouch, flick, fluff, blink}
var B4NEW={ooruri:1,ruri:1,kawasemi:1,mejiro:1,uguisu:1};
var BIRD4={
suzume:{L:0.145,tl:0.35,br:0.162,hr:0.097,nk:-0.004,nu:1.0,bl:0.06,bd:0.0265,bw:0.025,ts:0.1,pt:0.56,sp:0.72,ch:0.4,tip:0.55,leg:[206,158,132],bill:[34,30,30],eye:[24,16,14],eyr:0.21,tail:[112,86,62],wl:0.5},
hato:{L:0.33,tl:0.33,br:0.148,hr:0.066,nk:0.06,nu:1.2,bl:0.055,bd:0.017,bw:0.017,ts:0.075,pt:0.3,sp:0.98,ch:0.42,tip:0.75,leg:[206,84,82],bill:[58,52,54],eye:[232,118,34],eyr:0.24,cere:[232,228,222],tail:[112,118,134],wl:0.62,ey2:1},
karasu:{L:0.55,tl:0.36,br:0.122,hr:0.075,nk:0.02,nu:0.85,bl:0.105,bd:0.036,bw:0.024,ts:0.09,pt:0.4,sp:0.92,ch:0.44,tip:0.35,leg:[24,22,24],bill:[24,22,24],eye:[28,20,18],eyr:0.17,tail:[26,26,36],wl:0.66,fg:1},
tobi:{L:0.62,tl:0.44,br:0.11,hr:0.064,nk:0.01,nu:0.8,bl:0.05,bd:0.022,bw:0.018,ts:0.06,pt:0.6,sp:1.25,ch:0.4,tip:0.3,leg:[214,184,90],bill:[46,42,44],eye:[74,48,30],eyr:0.2,tail:[122,92,66],wl:0.72,fg:1,hook:1,cere:[214,190,110]},
hiyodori:{L:0.275,tl:0.42,br:0.108,hr:0.07,nk:0.01,nu:0.7,bl:0.075,bd:0.015,bw:0.015,ts:0.07,pt:0.6,sp:0.7,ch:0.4,tip:0.6,leg:[92,70,64],bill:[36,34,36],eye:[84,40,26],eyr:0.2,tail:[108,100,96],wl:0.48,crest:1},
ooruri:{L:0.165,tl:0.4,br:0.138,hr:0.083,nk:0,nu:1.0,bl:0.06,bd:0.017,bw:0.02,ts:0.07,pt:0.85,sp:0.72,ch:0.4,tip:0.7,leg:[58,56,62],bill:[26,26,30],eye:[54,32,24],eyr:0.2,tail:[32,64,158],wl:0.55},
ruri:{L:0.14,tl:0.42,br:0.15,hr:0.09,nk:-0.003,nu:1.0,bl:0.055,bd:0.0145,bw:0.017,ts:0.115,pt:0.62,sp:0.72,ch:0.4,tip:0.6,leg:[56,48,48],bill:[30,28,28],eye:[40,26,20],eyr:0.215,tail:[52,96,198],wl:0.52},
kawasemi:{L:0.17,tl:0.17,br:0.135,hr:0.1,nk:-0.012,nu:0.7,bl:0.195,bd:0.0245,bw:0.02,ts:0.04,pt:0.95,sp:0.62,ch:0.36,tip:0.7,leg:[222,70,50],bill:[26,26,30],eye:[48,28,20],eyr:0.17,tail:[28,84,160],wl:0.5},
mejiro:{L:0.112,tl:0.37,br:0.152,hr:0.098,nk:-0.004,nu:0.8,bl:0.07,bd:0.0135,bw:0.014,ts:0.09,pt:0.55,sp:0.7,ch:0.4,tip:0.65,leg:[104,104,112],bill:[50,48,50],eye:[74,48,28],eyr:0.225,tail:[92,110,44],wl:0.5,ring:[250,250,246]},
uguisu:{L:0.15,tl:0.45,br:0.126,hr:0.08,nk:0,nu:0.7,bl:0.062,bd:0.013,bw:0.014,ts:0.11,pt:0.4,sp:0.62,ch:0.4,tip:0.3,leg:[206,170,150],bill:[92,76,62],eye:[70,42,28],eyr:0.19,tail:[118,106,68],wl:0.44},
tsubame:{L:0.17,tl:0.5,br:0.096,hr:0.075,nk:-0.005,nu:0.5,bl:0.035,bd:0.014,bw:0.022,ts:0.05,pt:0.7,sp:0.96,ch:0.27,tip:0.95,leg:[60,46,44],bill:[24,22,26],eye:[26,18,18],eyr:0.2,tail:[24,28,46],wl:0.86,fork:1}};
function h3Tex(what,kd,un,S){   // the wings of the egret (w), the crane (c) and the grey heron (g): folded, spread; un: from beneath
return rasTex('h3'+what+kd+un,S,function(x,s){var i,r,W=kd==='g'?[150,160,178]:[246,247,250],E=kd==='g'?[186,194,208]:[182,190,206],P=kd==='g'?[52,56,70]:W,PE=kd==='g'?[84,90,108]:E,SC=kd==='c'?[30,29,34]:kd==='g'?[70,76,92]:W,SE=kd==='c'?[66,66,78]:PE,sd=kd==='g'?0.25:0.1;if(un){W=c3Mix(W,[190,200,216],0.35);if(kd==='w')SC=P=W;}x.scale(s,s);x.lineJoin='round';
function F(ax,ay,an,ln,w,c,e,o){o=o||{};o.sd=c[0]<90?0.3:sd;o.ew=o.ew||0.07;o.ea=o.ea||0.75;b4Feather(x,ax,ay,an,ln,w,c,e,o);}
if(what==='fold'){for(i=0;i<7;i++)F(0.42+i*0.012,0.62-i*0.04,-0.12-i*0.02,0.56-i*0.05,0.1,P,PE);for(i=0;i<8;i++)F(0.26+i*0.02,0.86-i*0.075,-0.14-i*0.012,0.5,0.13,SC,SE);
for(i=0;i<5;i++)F(0.2+i*0.03,0.44-i*0.08,-0.04+i*0.03,0.62-i*0.05,0.12,kd==='c'?SC:W,kd==='c'?SE:E);for(i=0;i<9;i++)F(0.14,0.9-i*0.085,-0.1+i*0.01,0.3,0.12,W,E);for(r=5;r>=0;r--)for(i=0;i<10;i++)F(r*0.035,0.9-i*0.085-(r%2)*0.04,-0.03,0.12,0.1,W,E,{ea:0.6});
x.globalCompositeOperation='destination-in';x.beginPath();x.moveTo(0,0.45);x.bezierCurveTo(0,0.2,0.1,0.05,0.25,0.06);x.bezierCurveTo(0.5,0.08,0.75,0.2,1.0,0.42);x.bezierCurveTo(0.9,0.6,0.66,0.88,0.38,0.97);x.bezierCurveTo(0.15,1.0,0,0.8,0,0.45);x.fill();x.globalCompositeOperation='source-over';}
else{for(i=0;i<13;i++)F(0.01+i*0.042,0.34,1.52-i*0.02,0.6-0.015*Math.abs(i-5),0.13,SC,SE,{ew:0.045});for(i=0;i<11;i++){var u=i/10,an=1.42-u*1.22,ax=0.54+u*0.1,ay=0.28-u*0.1,ln=Math.min(0.62,(0.985-ax)/Math.max(0.05,Math.cos(an)));F(ax,ay,an,ln,0.09,P,PE,{pt:0.35,ew:0.05});}
for(i=0;i<11;i++)F(0.02+i*0.048,0.24,1.5-i*0.02,0.3,0.085,W,E);for(i=0;i<7;i++)F(0.54+i*0.024,0.23-i*0.012,1.35-i*0.15,0.24,0.06,P,PE);for(i=0;i<12;i++)F(0.01+i*0.047,0.16,1.48-i*0.02,0.2,0.08,W,E);for(r=1;r>=0;r--)for(i=0;i<15;i++)F(0.01+i*0.042+(r?0.02:0),0.08+r*0.04,1.45-i*0.02,0.12,0.07,W,E,{ea:0.5});
x.fillStyle=s3Rgb(W);x.beginPath();x.moveTo(0,0.18);x.lineTo(0,0.07);x.quadraticCurveTo(0.3,0.04,0.55,0.07);x.quadraticCurveTo(0.64,0.085,0.72,0.14);x.quadraticCurveTo(0.6,0.14,0.45,0.14);x.fill();}});}
function b4Feather(x,ax,ay,an,ln,w,col,edge,o){   // one feather: from its root (ax,ay), lying along an
o=o||{};x.save();x.translate(ax,ay);x.rotate(an);var p=o.pt||0;
x.beginPath();x.moveTo(0,-w*0.32);x.bezierCurveTo(ln*0.3,-w*0.62,ln*(0.72+p*0.1),-w*(0.56-p*0.2),ln,p*0.0);x.bezierCurveTo(ln*(0.76+p*0.1),w*(0.56-p*0.2),ln*0.3,w*0.6,0,w*0.32);x.closePath();
var g=x.createLinearGradient(0,-w*0.5,0,w*0.5);g.addColorStop(0,s3Rgb(c3Mix(col,[255,255,255],0.1)));g.addColorStop(0.5,s3Rgb(col));g.addColorStop(1,s3Rgb(c3Mix(col,[0,0,0],o.sd===undefined?0.3:o.sd)));x.fillStyle=g;x.fill();
if(o.tip){x.save();x.clip();x.fillStyle=s3Rgb(o.tip);x.fillRect(ln*(1-(o.tn||0.2)),-w,ln,w*2);x.restore();}
if(o.bar){x.save();x.clip();x.fillStyle=s3Rgb(o.bar,0.95);x.fillRect(ln*o.b0,-w,ln*(o.b1-o.b0),w*2);x.restore();}
if(o.bars){x.save();x.clip();x.fillStyle=s3Rgb(o.bars,0.5);for(var i=1;i<8;i++)x.fillRect(ln*i/8,-w,ln*0.035,w*2);x.restore();}
if(edge){x.strokeStyle=s3Rgb(edge,o.ea||0.9);x.lineWidth=w*(o.ew||0.13);x.stroke();}
x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=Math.max(0.002,w*0.05);x.beginPath();x.moveTo(0,0);x.lineTo(ln*0.96,0);x.stroke();
x.strokeStyle='rgba(12,8,6,.28)';x.lineWidth=0.003;x.restore();}
var B4C={   // the colours of the wing: lesser, middle, great coverts; the inner and the outer flight feathers, and their edges
suzume:{ls:[132,74,44],md:[52,40,32],mt:[238,228,210],gt:[58,44,36],ge:[186,138,92],gp:[226,206,176],ter:[56,44,36],te:[190,142,96],sc:[84,66,52],se:[168,124,84],pr:[72,60,50],pe:[170,136,98],un:[186,174,158],uf:[132,120,106]},
hato:{ls:[146,152,168],md:[158,164,178],gt:[164,170,184],ge:[182,188,200],ter:[156,162,176],te:[176,182,194],sc:[140,146,160],se:[166,172,186],pr:[92,96,110],pe:[126,130,146],un:[232,234,238],uf:[158,162,174]},
karasu:{ls:[30,30,44],md:[32,32,48],gt:[30,30,46],ge:[54,54,80],ter:[26,26,40],te:[52,52,80],sc:[24,24,38],se:[50,50,78],pr:[18,17,26],pe:[44,44,66],un:[30,29,38],uf:[40,38,48]},
tobi:{ls:[134,100,68],md:[122,90,62],gt:[104,78,56],ge:[182,150,112],ter:[96,72,52],te:[160,130,98],sc:[78,60,46],se:[128,102,76],pr:[46,38,34],pe:[92,74,58],un:[122,90,62],uf:[104,86,72],win:[222,212,196],bars:[60,46,38]},
hiyodori:{ls:[122,120,124],md:[112,108,110],gt:[100,95,96],ge:[146,140,140],ter:[96,88,86],te:[140,130,126],sc:[88,80,78],se:[130,120,116],pr:[72,66,66],pe:[122,114,112],un:[150,146,146],uf:[116,110,110]},
ooruri:{ls:[34,72,176],md:[30,62,158],gt:[24,46,118],ge:[52,92,190],ter:[24,34,74],te:[50,84,170],sc:[20,26,50],se:[44,76,160],pr:[18,20,34],pe:[40,62,130],un:[200,200,206],uf:[110,112,124]},
ruri:{ls:[62,112,212],md:[70,100,176],gt:[70,84,116],ge:[104,136,196],ter:[64,70,92],te:[112,124,150],sc:[48,54,74],se:[92,112,164],pr:[46,48,62],pe:[92,104,138],un:[214,212,208],uf:[130,128,132]},
kawasemi:{ls:[24,104,130],md:[28,112,138],mt:[96,204,226],gt:[22,92,122],ge:[40,130,156],gp:[96,200,224],ter:[24,88,118],te:[46,132,160],sc:[18,66,94],se:[36,122,156],pr:[24,44,60],pe:[32,96,130],un:[228,140,70],uf:[120,110,110]},
mejiro:{ls:[126,150,54],md:[116,140,50],gt:[84,102,46],ge:[148,168,70],ter:[78,92,48],te:[146,164,74],sc:[62,72,46],se:[130,150,62],pr:[54,58,46],pe:[118,134,70],un:[176,186,124],uf:[110,120,74]},
uguisu:{ls:[130,118,76],md:[124,112,72],gt:[104,92,60],ge:[148,134,90],ter:[100,86,58],te:[146,128,88],sc:[90,78,54],se:[140,120,80],pr:[80,68,50],pe:[130,112,78],un:[206,198,176],uf:[130,118,98]},
tsubame:{ls:[28,38,92],md:[26,36,84],gt:[24,32,72],ge:[44,58,120],ter:[22,26,48],te:[40,50,92],sc:[22,25,44],se:[38,46,84],pr:[18,19,30],pe:[36,42,70],un:[186,172,152],uf:[74,70,76]}};
function b4Fold(kind,S){   // the folded wing, flat: from the shoulder (left) to its tip (right), from the back (above) to the flank
return rasTex('b4f'+kind,S,function(x,s){var C=B4C[kind],i,K=BIRD4[kind];x.scale(s,s);x.lineJoin='round';
var e={ew:0.12,ea:0.95};
for(i=0;i<7;i++)b4Feather(x,0.36+i*0.018,0.6-i*0.045,-0.16-i*0.012,0.62-i*0.058+K.tip*0.0,0.085,C.pr,C.pe,{ew:0.1,pt:0.8});   // (the long outer feathers, stacked, making the point)
for(i=0;i<7;i++)b4Feather(x,0.24+i*0.022,0.8-i*0.075,-0.13-i*0.014,0.5-i*0.02,0.115,C.sc,C.se,{ew:0.14,bar:C.bar,b0:0.72,b1:0.92});
for(i=0;i<4;i++)b4Feather(x,0.2+i*0.03,0.42-i*0.085,-0.02+i*0.03,0.46-i*0.045,0.15,C.ter,C.te,{ew:0.2});   // (the inner ones, broad-edged)
for(i=0;i<9;i++)b4Feather(x,0.14+i*0.012,0.9-i*0.085,-0.1+i*0.008,0.28,0.125,C.gt,C.ge,{ew:0.16,tip:C.gp,tn:0.12,bar:C.bar,b0:0.7,b1:0.97});
for(i=0;i<9;i++)b4Feather(x,0.08+i*0.008,0.87-i*0.085,-0.06+i*0.006,0.17,0.12,C.md,C.ge,{ew:0.1,tip:C.mt,tn:0.38});
for(var r=4;r>=0;r--)for(i=0;i<10;i++)b4Feather(x,0.0+r*0.027,0.88-i*0.083-(r%2)*0.04,-0.03,0.095,0.1,c3Mix(C.ls,[255,255,255],0.05*(i%2)),c3Mix(C.ls,[0,0,0],0.35),{ew:0.07,ea:0.6});
if(kind==='hato'){x.globalCompositeOperation='source-atop';x.strokeStyle='rgba(44,46,60,.95)';x.lineCap='round';x.lineWidth=0.07;x.beginPath();x.moveTo(0.36,0.2);x.quadraticCurveTo(0.46,0.5,0.4,0.95);x.stroke();x.lineWidth=0.075;x.beginPath();x.moveTo(0.54,0.24);x.quadraticCurveTo(0.65,0.5,0.6,0.8);x.stroke();}
// all within the wing's own outline
x.globalCompositeOperation='destination-in';x.beginPath();x.moveTo(0.0,0.45);x.bezierCurveTo(0.0,0.2,0.1,0.05,0.25,0.06);x.bezierCurveTo(0.45,0.08,0.62,0.16,0.76,0.24);x.lineTo(1.0,0.36);x.lineTo(1.0,0.5);x.bezierCurveTo(0.8,0.62,0.6,0.86,0.36,0.96);x.bezierCurveTo(0.15,1.0,0.0,0.8,0,0.45);x.fillStyle='#000';x.fill();x.globalCompositeOperation='source-over';});}
function b4Wing(kind,un,S){   // the spread wing, flat: from its root (left) to its tip (right); its front edge above
return rasTex('b4w'+kind+un,S,function(x,s){var C=B4C[kind],K=BIRD4[kind],i,n;x.scale(s,s);x.lineJoin='round';
function c(a){return un?c3Mix(a===C.pr||a===C.sc||a===C.ter?C.uf:C.un,a,0.18):a;}var ed=function(a){return un?c3Mix(C.uf,[255,255,255],0.3):a;};
var fg=K.fg?1:0,pt=K.tip;
// secondaries, then primaries fanning from the wrist, the outermost nearly along the front edge
for(i=0;i<9;i++){b4Feather(x,0.02+i*0.058,0.36,1.5-i*0.035,0.6-0.02*Math.abs(i-4)-(kind==='tsubame'?0.12*i/9:0),0.1,c(C.sc),ed(C.se),{ew:0.1,bar:C.bar,b0:0.62,b1:0.8,bars:C.bars});}
for(i=0;i<10;i++){var u=i/9,an=1.36-u*(1.24+0.06*pt),ln=(0.56+0.1*Math.sin(u*2.6))*(fg?1.0:1)+pt*0.03;var ax=0.5+u*0.12,ay=0.3-u*0.12;ln=Math.min(ln,(0.985-ax)/Math.max(0.05,Math.cos(an))*1.0);b4Feather(x,ax,ay,an,ln,fg?0.066:0.085,un&&C.win&&i<6?C.win:c(C.pr),ed(C.pe),{ew:0.1,pt:fg?0.35:0.9,bars:un?C.bars:null,tip:un&&C.win&&i<6?c(C.pr):null,tn:0.42});}
for(i=0;i<8;i++)b4Feather(x,0.03+i*0.06,0.26,1.45-i*0.04,0.34,0.11,c(C.gt),ed(C.ge),{ew:0.13,tip:un?null:C.gp,tn:0.12,bar:un?null:C.bar,b0:0.62,b1:0.95});
for(i=0;i<8;i++)b4Feather(x,0.5+i*0.022,0.24-i*0.012,1.3-i*0.14,0.26,0.07,c(C.gt),ed(C.pe),{ew:0.1});
for(i=0;i<10;i++)b4Feather(x,0.02+i*0.055,0.18,1.45-i*0.045,0.22,0.1,c(C.md),ed(C.ge),{ew:0.08,tip:un?null:C.mt,tn:0.35});
for(var r=1;r>=0;r--)for(i=0;i<15;i++)b4Feather(x,0.01+i*0.043+(r?0.02:0),0.085+r*0.045,1.4-i*0.045,0.12,0.075,un?c3Mix(C.un,[255,255,255],0.05*(i%2)):C.ls,un?C.uf:c3Mix(C.ls,[0,0,0],0.3),{ew:0.07,ea:0.5});
x.fillStyle=s3Rgb(un?C.un:C.ls);x.beginPath();x.moveTo(0,0.2);x.lineTo(0,0.07);x.quadraticCurveTo(0.3,0.04,0.5,0.07);x.quadraticCurveTo(0.62,0.085,0.7,0.14);x.quadraticCurveTo(0.6,0.14,0.45,0.15);x.lineTo(0,0.2);x.fill();});}
function b4Tail(kind,un,S){   // the tail: from its root (left), spread a little
return rasTex('b4t'+kind+un,S,function(x,s){var K=BIRD4[kind],C=B4C[kind],i,c=un?c3Mix(K.tail,[230,226,220],kind==='tsubame'||kind==='karasu'?0.12:0.35):K.tail;x.scale(s,s);
for(i=0;i<6;i++)[1,-1].forEach(function(d){var k=5-i,q=k/5,ln=K.fork?0.42+0.56*Math.pow(q,3):kind==='karasu'?0.97-0.12*q:kind==='tobi'?0.9+0.08*q:kind==='suzume'?0.92+0.05*q:0.96-0.02*q;b4Feather(x,0,0.5+d*(0.02+q*0.07),d*q*(K.fork?0.3:0.27),ln,K.fork?0.13-0.05*q:0.16,c3Mix(c,[0,0,0],0.12*(k%2)),C.se,{ew:0.1,pt:K.fork&&k>4?0.9:0.15,tip:kind==='hato'?[52,54,68]:null,tn:0.2,bar:K.fork&&k<5&&k>0?[236,232,222]:null,b0:0.72,b1:0.86,bars:C.bars});});});}
function b4Head(kind,p,n,x,y,z){   // the colours of the head: x toward the bill, y up, z to the side, each as a part of its half-breadth
var c=n,az=Math.abs(z);if(B4NEW[kind]){var S9=BIRD3T[kind],l9=Math.hypot(y,z)||1;c=S9.headC(x,y/l9,az/l9,S9);if(az>0.2){if(kind==='mejiro'){c=c3Mix(c,[30,28,26],s3S(0.11,0.05,Math.abs(y-0.02+(x-0.62)*0.35))*s3S(0.6,0.68,x));}else if(S9.marks)S9.marks.forEach(function(m){for(var i=1;i<m.p.length;i++){var a=m.p[i-1],b=m.p[i],dx=b[0]-a[0],dy=b[1]-a[1],u=s3C(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)),d=Math.hypot(x-a[0]-dx*u,y-a[1]-dy*u);c=c3Mix(c,m.c,s3S(m.w*0.75,m.w*0.35,d)*(m.a||1));}});if(kind==='kawasemi'){var q9=Math.sin(x*19+y*4)*Math.sin(y*26+x*7);c=c3Mix(c,[110,206,232],s3S(0.3,0.75,q9)*s3S(0.22,0.36,y)*0.85);}}return c;}
if(kind==='suzume'){c=[246,241,230];c=c3Mix(c,[148,72,40],s3S(0.27,0.36,y+0.06*x));c=c3Mix(c,[24,20,20],s3S(0.25,0.18,Math.hypot((x+0.02)*0.85,y+0.26))*s3S(0.5,0.6,az));c=c3Mix(c,[24,20,20],s3S(0.62,0.74,x)*s3S(-0.2,-0.08,y)*s3S(0.24,0.12,y));c=c3Mix(c,[24,20,20],s3S(-0.38,-0.5,y)*s3S(0.4,0.3,az)*s3S(-0.2,0.05,x));}
else if(kind==='hato'){c=[98,106,128];}
else if(kind==='karasu'){c=[28,28,42];}
else if(kind==='tobi'){c=c3Mix([148,116,82],[88,64,46],s3S(0.35,0.1,Math.hypot((x-0.2)*0.8,y+0.05)));}
else if(kind==='hiyodori'){c=[150,152,160];c=c3Mix(c,[140,78,50],s3S(0.42,0.28,Math.hypot((x+0.2)*0.8,y+0.18))*s3S(0.4,0.6,az));}
else if(kind==='tsubame'){c=c3Mix([178,54,36],[26,36,98],s3S(-0.18,-0.02,y-0.42*s3S(0.35,0.7,x)));}
return c;}
function b4Body(kind,f,sn,cs,x){   // the colours of the body: f from the rump (0) to the neck (1), sn 1 the back .. -1 the belly
var a=Math.abs(cs),c,up=s3S(-0.05,0.25,sn);if(B4NEW[kind]){var S9=BIRD3T[kind];return S9.bodyC(-1+1.9*f,sn,a,S9);}
if(kind==='suzume'){c=c3Mix([232,224,208],[176,138,98],up);c=c3Mix(c,[206,182,150],s3S(-0.5,-0.05,sn)*(1-up)*0.8);c=c3Mix(c,[246,241,230],s3S(0.93,0.98,f)*s3S(0.95,0.8,sn));if(sn<-0.4)c=c3Mix(c,[30,24,24],s3S(0.97,1.02,f)*s3S(0.35,0.25,a));}
else if(kind==='hato'){c=c3Mix([142,148,166],[150,156,172],up);c=c3Mix(c,[236,238,240],s3S(0.2,0.12,f)*up*0.8);var g=s3S(0.68,0.86,f);c=c3Mix(c,c3Mix([134,98,150],[58,130,110],s3S(0.8,1.0,f)),g*0.92);}
else if(kind==='karasu'){c=c3Mix([26,25,32],[30,30,46],up);}
else if(kind==='tobi'){c=c3Mix([138,102,70],[112,82,58],up);c=c3Mix(c,[196,164,124],s3S(0.55,0.85,Math.sin(cs*21+x*8))*0.4);}
else if(kind==='hiyodori'){c=c3Mix([176,176,180],[126,122,124],up);c=c3Mix(c,[226,226,230],s3S(0.5,0.9,Math.sin(cs*19+x*40)*0.5+0.5)*0.35);c=c3Mix(c,[150,104,78],s3S(0.55,0.2,f)*s3S(-0.4,0,sn)*(1-up)*0.6);}
else{c=c3Mix([246,238,224],[26,36,98],up);c=c3Mix(c,[26,36,98],s3S(0.84,0.88,f)*s3S(0.97,0.93,f)*0.95);c=c3Mix(c,[178,54,36],s3S(0.95,0.99,f)*(1-up));}
return c;}
function b4Eye(M,c,r,n,K){var l=Math.hypot(n[0],n[1],n[2])||1;n=[n[0]/l,n[1]/l,n[2]/l];var u=[n[2],0,-n[0]],ul=Math.hypot(u[0],u[2])||1;u=[u[0]/ul,0,u[2]/ul];var v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];if(v[1]<0)v=[-v[0],-v[1],-v[2]];
M.eye({c:c,u:u,v:v,n:n,rx:r,ry:r,rz:r,kx:1,ky:1,ir:0.93,iris:K.eye,pw:K.ey2?0.45:0.6,ph:K.ey2?0.45:0.6});}
function bird4(ctx,proj,O,o,L){
var kind=BIRD4[o.kind]?o.kind:'suzume',K=BIRD4[kind],O2={},k;for(k in O)O2[k]=O[k];O2.m=(O.m||1)*K.L*(o.bv||1);
var M=c3Make(proj,O2,ctx),mix=c3Mix,fly=!!o.fly,shut=fly&&o.fold>0.5,fine=M.dp>70,hd=o.head||{},i,fl=o.fluff?1.13:1,cr=s3C(o.crouch||0),wgs=fly?1:s3C(o.wings||0),bk=fly?(o.bank||0):0;
var gloss=kind==='karasu'?{sp:0.55,gl:0.52,env:0.5,wrap:0.1}:kind==='tsubame'?{sp:0.7,gl:0.58,env:0.6,wrap:0.15}:{sp:0.16,gl:0.32,env:0.1,wrap:0.36,rim:0.25};
var pt=fly?(o.pitch||0)*0.6:K.pt*(1-cr*0.45)-(o.pitch||0)*0.9,ca=Math.cos(pt),sa=Math.sin(pt),cb=Math.cos(bk),sb=Math.sin(bk),br=K.br*fl*(fly?0.88:1),hr=K.hr*(o.fluff?1.05:1),tb=-0.5+K.tl,nb=0.5-K.bl-1.75*K.hr-Math.max(0,K.nk)*(fly?0.5:0.4),ts=fly?0:K.ts*(1-cr*0.55),hp=tb+(nb-tb)*0.42;
var hy=fly?0:ts+(br*0.93)*ca+0.0;   // (its hip over its feet)
function B(a,b,z){var y1=b*cb-(z||0)*sb,z1=b*sb+(z||0)*cb,x=a-hp;return[hp*(fly?1:0.0)+x*ca-y1*sa,hy+x*sa+y1*ca,z1];}
function BD(a,b,z){var y1=b*cb-(z||0)*sb,z1=b*sb+(z||0)*cb;return[a*ca-y1*sa,a*sa+y1*ca,z1];}
// body, neck and head: one skin
var F=[[0,0.24,0.2,0.2],[0.08,0.46,0.38,0.42],[0.22,0.76,0.62,0.78],[0.4,0.95,0.76,1.0],[0.58,1.0,0.78,1.02],[0.75,0.95,0.76,0.92],[0.9,0.78,0.68,0.72],[1.0,0.62,0.62,0.58]],BS=F.map(function(q){var sag=-0.03*br*Math.sin(q[0]*3.14);return{a:tb+(nb-tb)*q[0],f:q[0],b:sag,r:[br*q[1],br*q[2],br*q[3]]};});
var lq=BS[7],l6=BS[6];lq.r=[hr*1.04,hr*1.0,hr*1.04];l6.r=[Math.max(l6.r[0]*0.96,hr*1.08),Math.max(l6.r[1],hr*0.98),Math.max(l6.r[2],hr*1.06)];
var hyw=(hd.yaw||0)*0.9,hpt=(hd.pitch||0)*0.9,hv=fly?pt:pt*0.42,hvv=hv-hpt,cy=Math.cos(hyw),sy=Math.sin(hyw),cp=Math.cos(hvv),sp=Math.sin(hvv);
var nc=B(nb,BS[7].b,0),na=fly?pt:pt+(K.nu-pt)*0.85-hpt*0.9,nd=[Math.cos(na),Math.sin(na),0],nlk=K.nk*(fly?0.5:1)+hr*(fly?0.86:0.78),HC=[nc[0]+nd[0]*nlk,nc[1]+nd[1]*nlk+(fly?0.006:0),nc[2]];
function H(x,y,z){var a=x*cp-y*sp,b=x*sp+y*cp;return[HC[0]+a*cy*1.0-z*sy,HC[1]+b,HC[2]+a*sy+z*cy];}
function HD(x,y,z){var a=x*cp-y*sp,b=x*sp+y*cp;return[a*cy-z*sy,b,a*sy+z*cy];}
function hin(P){var dx=P[0]-HC[0],dy=P[1]-HC[1],dz=P[2]-HC[2],a=dx*cy+dz*sy,z=-dx*sy+dz*cy;return[(a*cp+dy*sp)/hr,(-a*sp+dy*cp)/hr,z/hr];}
var SEC=BS.map(function(q){return{p:B(q.a,q.b,0),r:q.r,v:q.f,ref:BD(0,1,0)};});
if(K.nk>0.045&&!fly)SEC.push({p:[nc[0]+nd[0]*nlk*0.45,nc[1]+nd[1]*nlk*0.45,0],r:[hr*0.93,hr*0.92,hr*0.98],v:1.04,ref:[-nd[1],nd[0],0]});
[[-0.72,-0.06,0.86,0.86,0.86],[-0.3,0.0,1.0,0.98,0.95],[0.15,0.0,0.99,0.96,0.92],[0.55,-0.03,0.84,0.78,0.78],[0.85,-0.1,0.55,0.48,0.52],[1.02,-0.14,0.25,0.22,0.26],[1.06,-0.15,0.08,0.07,0.08]].forEach(function(q,qi){if(fly&&!qi)return;SEC.push({p:H(q[0]*hr,q[1]*hr,0),r:[hr*q[2],hr*q[3],hr*q[4]],v:1.1+qi*0.1,ref:HD(0,1,0)});});
var nu=kind==='suzume'?12:kind==='hato'?19:15,fk1=kind==='karasu'||kind==='tsubame'?0.6:kind==='hato'?0.7:1;
var FW=0;function fth(v,sn,cs){   // how far out on its own feather a point lies: 0 its middle .. 1 its tip (FW: how far to its side)
var th=Math.atan2(sn,cs),hv5=v>1.05,u=(hv5?1.05+(v-1.05)*0.62:v)*nu,w=th*(hv5?3.0:3.6);
for(var r=Math.ceil(u)+1;r>u-1.2;r--){var od=(r&1)*0.5,cw=Math.floor(w-od)+0.5+od,du=(r-0.42-u)/1.02,dw=(w-cw)/0.64,d=du*du+dw*dw;if(d<1){FW=dw;return du>0?Math.sqrt(d):Math.sqrt(d)*0.4;}}FW=0;return 1;}
M.loft(SEC,0,function(k,sn,cs,v,x,y,z){
var c,q=fine?fth(v,sn,cs):0.5,fw=FW,h=hin([x,y,z]);
if(v<1.02)c=b4Body(kind,v,sn,cs,x);else{var n0=b4Body(kind,1,sn,cs,x);c=b4Head(kind,0,n0,h[0],h[1],h[2]);c=mix(n0,c,kind==='suzume'?s3S(1.0,1.08,v):s3S(1.0,1.12,v));}
if(kind==='suzume'&&sn>0.25&&v>0.3&&v<0.96)c=mix(c,[42,30,24],s3S(0.42,0.2,Math.abs(fw))*s3S(0.25,0.5,sn)*0.85);
var fk=fk1*(sn<0.05?0.45:1);if(fine){c=mix(c,[0,0,0],s3S(0.45,0.0,q)*0.1*fk);c=mix(c,kind==='suzume'||kind==='tobi'?[255,240,214]:[255,255,255],s3S(0.72,0.98,q)*0.13*fk);c=mix(c,[0,0,0],(rasN(x*70,y*70,z*70)-0.5)*0.16);}return c;},
s3Mat(gloss,{dense:76,fur:M.gl?(gloss.gl>0.5?0.55:1.25):0,fd:-1,body:M.gl?1.25:0,fk:M.gl?function(k,sn,cs,v){return v>1.02?0.5-0.32*s3S(1.4,1.62,v):0.8+0.5*s3S(0.1,-0.5,sn);}:null,bump:fine?function(x,y,z,k,sn,cs,v){return fth(v,sn,cs)*(v>1.05?0.0011:sn<0.05?0.0016:0.0028)*(gloss.gl>0.5?0.7:1)+(gloss.gl>0.5?0:rasN(x*120,y*120,z*120)*0.0007);}:null,irid:kind==='hato'?0.0:0}));
if(kind==='hato'&&fine){}
if(K.crest&&fine)s3Hairs(M,46,function(n){var u=c3Hash(n*3+1),w1=(c3Hash(n*3+2)-0.5)*1.4;return[H((0.35-u*0.9)*hr,Math.sqrt(Math.max(0,1-w1*w1*0.5))*hr*0.9,w1*hr*0.6),HD(-0.8,0.6,w1*0.3)];},0.05,0.009,[128,130,138],{a:0.8});
// the bill: two halves, the line between them clear
var b0=H(hr*0.84,-hr*0.12,0),blx=K.bl+hr*0.18;
M.loft([[0,1,1.25,1.15],[0.2,0.92,1.08,1.0],[0.55,0.58,0.72,0.62],[0.85,0.26,0.36,0.28],[1.0,0.05,0.08,0.06]].map(function(q){return{p:H(hr*0.84+blx*q[0],-hr*0.12-(K.hook?0.022*Math.pow(q[0],2.5):kind==='karasu'?0.022*Math.pow(q[0],2.2):kind==='suzume'?0.004*q[0]:0.003*q[0]),0),r:[K.bw*q[1],K.bd*q[2],K.bd*q[3]],v:q[0]};}),0,function(k,sn,cs,v){var c=K.bill;if(K.cere)c=mix(c,K.cere,s3S(0.34,0.24,v)*(sn>-0.2?1:0));return mix(c,[0,0,0],s3S(0.09,0.02,Math.abs(sn+0.12+v*0.1))*0.75);},{sp:0.35,gl:0.5,env:0.25,wrap:0.2,ref:HD(0,1,0)});
var bl=o.blink!==undefined&&o.blink<0.35;
[1,-1].forEach(function(sd){
var ec=H(hr*0.4,hr*0.16,hr*0.76*sd),er=hr*K.eyr;if(kind==='suzume')ec=H(hr*0.36,hr*0.15,hr*0.85*sd);
s3Ell(M,H(hr*(kind==='suzume'?0.36:0.4),hr*0.15,hr*(kind==='suzume'?0.8:0.72)*sd),K.ring?[er*1.52,er*1.48,er*0.92]:[er*1.22,er*1.16,er*1.0],K.ring?K.ring:kind==='suzume'?[52,34,26]:kind==='hato'?[150,146,152]:mix(K.eye,[20,18,18],0.6),{sp:0.2,gl:0.3});
if(M.gl){(M.bare||(M.bare=[])).push({p:ec,r:er*2.3,k:0.08});}if(!bl&&M.gl)b4Eye(M,ec,er,HD(0.25,0.08,sd),K);else if(!bl)s3Eye(M,ec,er,HD(0.25,0.08,sd),function(x,y,z){return Math.hypot(x,y)<(K.ey2?0.45:0.62)?[8,7,8]:K.eye;},{sp:1.6,gl:0.94});
// the legs
if(!fly){var hx0=B(hp+0.0,-br*0.72,br*0.42*sd),ft=[hx0[0]*0.4+0.012,0.0,(br*0.42+0.004)*sd],kn=[hx0[0]-0.012,ts*0.92+0.01,hx0[2]];
s3Limb(M,[mix(hx0,kn,-0.6),mix(hx0,kn,0.2),kn],[[0.036,0.045],[0.027,0.034],[0.012,0.014]],function(k,sn,cs,v,x,y,z){return b4Body(kind,0.35,-0.8,0.3,0);},s3Mat(gloss,{}));
s3Limb(M,[kn,[ft[0]-0.004,0.012,ft[2]]],[0.0095,0.0078],K.leg,{sp:0.3,gl:0.4,bump:fine?function(x,y){return Math.sin(y*420)*0.00025;}:null});
[[0.066,-0.022],[0.075,0.004],[0.062,0.03],[-0.046,0.0]].forEach(function(q){var a=[ft[0],0.01,ft[2]],e=[ft[0]+q[0]*0.95,0.0045,ft[2]+q[1]*sd];s3Limb(M,[a,mix(a,e,0.55),e],[0.0078,0.0068,0.0052],K.leg,{sp:0.3,gl:0.4});M.line([e,[e[0]+(q[0]>0?0.014:-0.014),0.001,e[2]+q[1]*0.15*sd]],0.0052,[40,34,32],{min:0.35,tp:0.2});});}
});
// the tail
var S=M.dp>260?512:M.dp>110?256:128,TT=b4Tail(kind,0,S),TU=b4Tail(kind,1,S),spr=fly?(o.glide?1.25:0.95):0.52,tup=fly?0:-0.06+(o.flick||0)*0.4;
M.sheet(function(u,v){var a=tb+0.05-u*(K.tl+0.04),z=(v-0.5)*K.tl*0.98*spr*(K.fork?0.85:1);return B(a,0.012-0.0*u+(-Math.sin(tup)*u*K.tl)*-1-Math.abs(v-0.5)*0.05*u-0.006*u,z);},8,8,TU,s3Mat(gloss,{solid:1,rim:0}),TT);
// the wings
function rad(a){var i=0;if(a<=BS[0].a)return[BS[0].b,BS[0].r[0],BS[0].r[1],BS[0].r[2]];while(i<BS.length-2&&BS[i+1].a<a)i++;var A=BS[i],C=BS[i+1],u=s3C((a-A.a)/(C.a-A.a));return[s3L(A.b,C.b,u),s3L(A.r[0],C.r[0],u),s3L(A.r[1],C.r[1],u),s3L(A.r[2],C.r[2],u)];}
if((!fly&&wgs<0.12)||shut){var FT=b4Fold(kind,S),a0=nb-0.015,a1=a0-K.wl*1.0-(nb-tb)*0.12;
[1,-1].forEach(function(sd){if(M.gl&&M.dirV(0,0.3,sd)[2]>0.3)return;M.sheet(function(u,v){var a=s3L(a0,a1,u),q=rad(a),th=s3L(0.2+0.12*u,1.95-1.0*u,v),pf=1+0.13*Math.sin(Math.min(1,u*1.6)*3.14*0.5)*Math.sin(v*3.14),rw=Math.max(q[1],0.045)*pf,rt=Math.max(q[2],0.03)*pf,rb=q[3]*pf,b=Math.cos(th);return B(a,q[0]+(b>0?rt:rb)*b+0.012+(u>0.6?(u-0.6)*0.0:0),(rw*Math.sin(th)+0.008)*sd);},14,9,FT,s3Mat(gloss,{solid:1,rim:0,outw:M.gl?sd:0}));});}
else{var W1=b4Wing(kind,0,S),W2=b4Wing(kind,1,S),ph=o.ph||0,gl=o.glide?1:0,A1,A2,fx;
if(fly){A1=gl?0.12:0.78*Math.cos(ph)+0.14;A2=gl?(kind==='hato'?0.45:kind==='tobi'?0.16:0.05):0.85*Math.cos(ph-0.55)+0.1;fx=gl?(kind==='tsubame'?0.35:0.12):Math.max(0,-Math.sin(ph))*0.75;}
else{A1=0.9;A2=1.15;fx=0.9-0.6*wgs;}
var hs=K.sp*(fly?1:0.55+0.35*wgs),ra=nb-0.03;
[1,-1].forEach(function(sd){var q=rad(ra-0.06);M.sheet(function(u,v){var ui=Math.min(u,0.42),uo=Math.max(0,u-0.42),sh=1-0.3*fx,l1=ui*hs*sh,l2=uo*hs*(1-0.28*fx),z=Math.cos(A1)*l1+Math.cos(A2)*l2,y=Math.sin(A1)*l1+Math.sin(A2)*l2,cb2=K.ch*(1-0.12*fx),sw=0.06*Math.sin(ui/0.42*1.57)-uo*hs*(0.2+1.0*fx)-u*u*0.05*(kind==='tsubame'?3.2:1),x=ra+sw-(v-0.1)*cb2,cm=0.045*Math.sin(v*3.0)*(1-0.6*u)*cb2/0.4;y+=cm*Math.cos(A1)-v*v*0.02;return B(x,q[0]+q[2]*0.55+y,(q[1]*0.62+z)*sd);},16,8,sd>0?W1:W2,s3Mat(gloss,{solid:1,rim:0,wrap:0.5}),sd>0?W2:W1);});}
s3Paint(ctx,M,L);
}
// The grey heron. o: {t, ext (its neck: 0 drawn in .. 1 stretched up), strike (0..1), step (the phase of a stride, or null), fly, ph, glide, blink}. In metres.
function h4Tex(what,un,S){
return rasTex('h4'+what+un,S,function(x,s){var i,r,BKc=[132,142,162],LT=[168,176,192],DK=un?[92,96,110]:[44,48,62],DE=un?[126,130,144]:[74,80,98],CV=un?[150,156,172]:BKc;x.scale(s,s);x.lineJoin='round';
if(what==='fold'){for(i=0;i<7;i++)b4Feather(x,0.42+i*0.012,0.62-i*0.04,-0.12-i*0.02,0.56-i*0.05,0.1,DK,DE,{ew:0.08});for(i=0;i<8;i++)b4Feather(x,0.26+i*0.02,0.86-i*0.075,-0.14-i*0.012,0.5,0.13,[96,104,124],[140,148,166],{ew:0.1});
for(i=0;i<5;i++)b4Feather(x,0.2+i*0.03,0.44-i*0.08,-0.04+i*0.03,0.62-i*0.05,0.12,BKc,LT,{ew:0.1});for(i=0;i<9;i++)b4Feather(x,0.14,0.9-i*0.085,-0.1+i*0.01,0.3,0.12,BKc,LT,{ew:0.12});for(r=5;r>=0;r--)for(i=0;i<10;i++)b4Feather(x,0.0+r*0.035,0.9-i*0.085-(r%2)*0.04,-0.03,0.12,0.1,c3Mix(BKc,[255,255,255],0.06*(i%2)),LT,{ew:0.08,ea:0.7});
for(i=0;i<9;i++){x.strokeStyle=i%2?'rgba(214,220,230,.85)':'rgba(176,184,200,.8)';x.lineWidth=0.011;x.beginPath();x.moveTo(0.16+i*0.012,0.12+i*0.02);x.bezierCurveTo(0.4,0.1+i*0.045,0.6,0.16+i*0.045,0.86-i*0.02,0.34+i*0.035);x.stroke();}   // (the long loose plumes of its back)
x.globalCompositeOperation='destination-in';x.beginPath();x.moveTo(0,0.45);x.bezierCurveTo(0,0.2,0.1,0.05,0.25,0.06);x.bezierCurveTo(0.5,0.08,0.75,0.2,1.0,0.42);x.bezierCurveTo(0.9,0.6,0.66,0.88,0.38,0.97);x.bezierCurveTo(0.15,1.0,0,0.8,0,0.45);x.fill();x.globalCompositeOperation='source-over';}
else if(what==='wing'){for(i=0;i<12;i++)b4Feather(x,0.02+i*0.044,0.34,1.52-i*0.02,0.6,0.085,DK,DE,{ew:0.09});for(i=0;i<10;i++){var u=i/9,an=1.4-u*1.2,ax=0.54+u*0.1,ay=0.28-u*0.1,ln=Math.min(0.62,(0.985-ax)/Math.max(0.05,Math.cos(an)));b4Feather(x,ax,ay,an,ln,0.066,DK,DE,{ew:0.09,pt:0.35});}
for(i=0;i<11;i++)b4Feather(x,0.02+i*0.048,0.24,1.5-i*0.02,0.3,0.085,c3Mix(CV,[0,0,0],0.15),LT,{ew:0.1});for(i=0;i<7;i++)b4Feather(x,0.54+i*0.024,0.23-i*0.012,1.35-i*0.15,0.24,0.06,DK,DE,{ew:0.09});for(i=0;i<12;i++)b4Feather(x,0.01+i*0.047,0.16,1.48-i*0.02,0.2,0.08,CV,LT,{ew:0.1});for(r=1;r>=0;r--)for(i=0;i<15;i++)b4Feather(x,0.01+i*0.042+(r?0.02:0),0.08+r*0.04,1.45-i*0.02,0.12,0.07,c3Mix(CV,[255,255,255],0.06*(i%2)),LT,{ew:0.07});
x.fillStyle=s3Rgb(un?LT:CV);x.beginPath();x.moveTo(0,0.18);x.lineTo(0,0.07);x.quadraticCurveTo(0.3,0.04,0.55,0.07);x.quadraticCurveTo(0.64,0.085,0.72,0.14);x.quadraticCurveTo(0.6,0.14,0.45,0.14);x.fill();if(!un){x.fillStyle='rgb(236,238,242)';x.beginPath();x.ellipse(0.52,0.085,0.05,0.022,0.1,0,7);x.fill();}}
else for(i=0;i<6;i++)[1,-1].forEach(function(d){var q=(5-i)/5;b4Feather(x,0,0.5+d*(0.02+q*0.08),d*q*0.2,0.95-q*0.04,0.17,[120,130,150],LT,{ew:0.1});});});}
function heron4(ctx,proj,O,o,L){
var M=c3Make(proj,O,ctx),mix=c3Mix,fly=!!o.fly,e=o.ext===undefined?0.5:s3C(o.ext),sk=s3C(o.strike||0),st=o.step,mv=!(st===null||st===undefined),fine=M.dp>90,i,ph=o.ph||0,gl=o.glide?1:0;
var GR=[136,146,166],WH=[240,241,244],BK=[26,26,32],LG=[134,118,82],FE={sp:0.16,gl:0.32,env:0.1,wrap:0.36,rim:0.25};
var pt=fly?0.02:0.36-sk*0.2,ca=Math.cos(pt),sa=Math.sin(pt),hy=fly?0:0.44;
function B(a,b,z){return[a*ca-b*sa,hy+a*sa+b*ca,z||0];}
var F=[[-0.27,0.0,0.02,0.018,0.018],[-0.21,0.002,0.05,0.045,0.045],[-0.12,0.004,0.08,0.075,0.075],[-0.02,0.004,0.092,0.088,0.092],[0.08,0.0,0.088,0.082,0.092],[0.16,-0.006,0.07,0.062,0.076],[0.215,-0.008,0.048,0.045,0.056]];
// the neck, an S: drawn in over its shoulders, stretched up, or shot forward
var A=B(0.2,-0.005,0),NK=fly?[[0.27,0.01],[0.335,-0.035],[0.36,0.02],[0.325,0.075],[0.355,0.1]]:null,NP;
if(fly)NP=NK.map(function(q){return[q[0],hy+q[1],0];});
else{var up=s3L(0.2,0.42,e),fw=s3L(0.02,0.07,e);NP=[[A[0]+0.055,A[1]+0.03],[A[0]+0.075+0.02*(1-e),A[1]+up*0.3],[A[0]+s3L(0.03,0.045,e),A[1]+up*0.58],[A[0]+fw*0.5-0.01,A[1]+up*0.82],[A[0]+fw+0.02,A[1]+up]].map(function(q){return[q[0],q[1],0];});
if(sk>0){var SP=[[A[0]+0.07,A[1]+0.0],[A[0]+0.15,A[1]-0.01],[A[0]+0.23,A[1]-0.08],[A[0]+0.29,A[1]-0.19],[A[0]+0.33,A[1]-0.3]];NP=NP.map(function(p,k){return mix(p,[SP[k][0],SP[k][1],0],sk);});}}
var ha=fly?0:s3L(0.02,-1.05,sk),hr=0.036,hc=NP[4],ch=Math.cos(ha),shh=Math.sin(ha);function H(x,y,z){return[hc[0]+0.012+x*ch-y*shh,hc[1]+0.008+x*shh+y*ch,z||0];}
function fth(v,sn,cs){var u=v*24,w=Math.atan2(sn,cs)*3.4;for(var r=Math.ceil(u)+1;r>u-1.2;r--){var od=(r&1)*0.5,cw=Math.floor(w-od)+0.5+od,du=(r-0.42-u)/1.02,dw=(w-cw)/0.64,d=du*du+dw*dw;if(d<1)return du>0?Math.sqrt(d):Math.sqrt(d)*0.4;}return 1;}
var SEC=F.map(function(q){return{p:B(q[0],q[1],0),r:[q[2],q[3],q[4]],v:(q[0]+0.27)/0.5,ref:[-sa,ca,0]};}),R=fly?[0.043,0.039,0.034,0.03,0.027]:[s3L(0.044,0.036,e),s3L(0.035,0.028,e),0.026,0.0235,0.0235];
NP.forEach(function(p,k){SEC.push({p:p,r:[R[k]*0.92,R[k]],v:1.05+k*0.2});});
M.loft(SEC,0,function(k,sn,cs,v,x,y,z){var c,q=fine?fth(v,sn,cs):0.5;if(v<1){c=mix(WH,GR,s3S(-0.1,0.2,sn)*s3S(1.0,0.8,v));c=mix(c,BK,s3S(0.18,0.06,Math.abs(sn+0.12))*s3S(0.6,0.9,v)*s3S(0.3,0.5,Math.abs(cs)));}else{c=mix(WH,[206,208,216],s3S(-0.2,0.6,sn)*0.6);}
if(fine){c=mix(c,[0,0,0],s3S(0.45,0,q)*0.08);c=mix(c,[255,255,255],s3S(0.75,1,q)*0.14);}return c;},s3Mat(FE,{ref0:[-1,0.4,0],bump:fine?function(x,y,z,k,sn,cs,v){return fth(v,sn,cs)*0.0011;}:null}));
// black dashes down the front of the neck, and the long plumes at its breast
if(fine)for(i=0;i<16;i++){var u=i/15*3.0,k0=Math.floor(u),fu=u-k0,p=mix(NP[k0],NP[Math.min(4,k0+1)],fu),p2=mix(NP[k0],NP[Math.min(4,k0+1)],Math.min(1,fu+0.13)),r=s3L(R[k0],R[Math.min(4,k0+1)],fu)*0.98,dx=p2[0]-p[0],dy=p2[1]-p[1],dl=Math.hypot(dx,dy)||1,nx=dy/dl,ny=-dx/dl,sd=i%2?1:-1;M.line([[p[0]+nx*r*0.93,p[1]+ny*r*0.93,0.009*sd],[p2[0]+nx*r*0.93,p2[1]+ny*r*0.93,0.0095*sd]],0.0052,BK,{z:-0.004,a:0.9,flat:0});}
if(!fly)for(i=0;i<14;i++){var zz=(i-6.5)*0.0052,a0=[A[0]+0.075-Math.abs(zz)*0.6,A[1]+0.0,zz];M.line([a0,[a0[0]+0.012,a0[1]-0.06,zz*1.2],[a0[0]-0.012,a0[1]-0.125-0.03*c3Hash(i),zz*1.3]],0.0055,i%3?[238,240,244]:[120,126,142],{tp:0.3,ln:[0.7,0.2,0.3],a:0.95});}
// the head: white, a black band from the eye to the long crest; the bill a dagger
M.loft([[-1.0,-0.02,0.3],[-0.8,0,0.62],[-0.3,0.04,0.96],[0.3,0.03,0.94],[0.85,-0.03,0.66],[1.25,-0.06,0.44],[1.5,-0.07,0.34]].map(function(q){return{p:H(q[0]*hr,q[1]*hr,0),r:[q[2]*hr*0.86,q[2]*hr*0.84],v:q[0]};}),0,function(k,sn,cs,v,x,y,z){var c=mix(WH,BK,s3S(0.2,0.34,sn)*s3S(0.95,0.75,sn+0.0*v)*s3S(0.75,0.45,v));return mix(c,[226,190,84],s3S(0.55,0.8,v)*s3S(-0.5,-0.1,sn)*s3S(0.75,0.5,sn));},s3Mat(FE,{ref:[-shh,ch,0]}));
M.loft([[0,1],[0.2,0.86],[0.6,0.5],[0.9,0.2],[1,0.04]].map(function(q){return{p:H(hr*1.2+q[0]*0.125,-hr*0.09-q[0]*0.004,0),r:[0.0098*q[1],0.0125*q[1],0.0125*q[1]],v:q[0]};}),0,function(k,sn,cs,v){var c=mix([238,176,64],[150,112,60],s3S(0.3,0.9,sn)*0.7);return mix(c,[70,50,30],s3S(0.09,0.02,Math.abs(sn))*0.7);},{sp:0.6,gl:0.6,env:0.35,wrap:0.25,ref:[-shh,ch,0]});
if(!(o.blink<0.35))[1,-1].forEach(function(sd){s3Eye(M,H(hr*0.55,hr*0.16,hr*0.62*sd),hr*0.24,[0.3,0.05,sd],function(x,y){return Math.hypot(x,y)<0.5?[8,8,8]:[246,206,54];},{sp:1.4,gl:0.92});});
[0.4,-0.4].forEach(function(z){M.line([H(-hr*0.7,hr*0.35,hr*z),H(-hr*2.0,hr*0.1,hr*z*1.1),H(-hr*(fly?4.4:3.8),-hr*(fly?0.0:1.3),hr*z*1.4)],0.0048,BK,{tp:0.25,min:0.4});});
// the legs: long, the joint high; trailed straight behind it in the air
[1,-1].forEach(function(sd,li){var z=0.036*sd;
if(fly){s3Limb(M,[[-0.12,hy-0.04,z*0.8],[-0.3,hy-0.03,z*0.6],[-0.52,hy-0.035,z*0.5]],[0.014,0.0085,0.007],LG,{sp:0.3,gl:0.4});[-0.012,0,0.012].forEach(function(q){M.line([[-0.52,hy-0.035,z*0.5],[-0.61,hy-0.04+q,z*0.5+q]],0.007,LG,{tp:0.4});});return;}
var hp=B(-0.03,-0.075,z),ps=mv?st+(li?3.1416:0):0,fx=mv?0.09*Math.cos(ps):0.012*(li?-1:1),lf=mv?Math.max(0,Math.sin(ps))*0.07:0,ft=[0.0+fx,lf,z*1.1],kn=[hp[0]*0.5+ft[0]*0.5-0.03-lf*0.7,(hp[1]+ft[1])*0.52,z*1.08];
s3Limb(M,[B(-0.02,-0.03,z*0.9),mix(hp,kn,0.22),mix(hp,kn,0.55)],[[0.026,0.034],[0.018,0.021],[0.0085,0.0095]],WH,FE);s3Limb(M,[mix(hp,kn,0.4),kn],[0.0085,0.0082],LG,{sp:0.3,gl:0.4});s3Ell(M,kn,[0.0108,0.013,0.0105],LG,{sp:0.3,gl:0.4});s3Limb(M,[kn,[ft[0]-0.004,ft[1]+0.012,ft[2]]],[0.0085,0.0075],LG,{sp:0.3,gl:0.4});
[[0.085,-0.03],[0.095,0.004],[0.08,0.036],[-0.05,0.0]].forEach(function(q){var dn=mv?Math.min(1,lf/0.07):0,a=[ft[0],ft[1]+0.009,ft[2]],t2=[ft[0]+q[0]*(1-0.4*dn),ft[1]+0.004-0.035*dn*(q[0]>0?1:0),ft[2]+q[1]*(1-0.6*dn)*sd];s3Limb(M,[a,mix(a,t2,0.5),t2],[0.0068,0.0058,0.0035],LG,{sp:0.3,gl:0.4});});});
// tail and wings
var S=M.dp>260?512:M.dp>90?256:128;
M.sheet(function(u,v){return B(-0.22-u*0.15,0.006-0.05*Math.abs(v-0.5)*u,(v-0.5)*(fly?0.13:0.07));},5,5,h4Tex('tail',0,S),s3Mat(FE,{solid:1,rim:0}));
function rad(a){var i=0;while(i<F.length-2&&F[i+1][0]<a)i++;var P=F[i],Q=F[i+1],u=s3C((a-P[0])/(Q[0]-P[0]));return[s3L(P[1],Q[1],u),s3L(P[2],Q[2],u),s3L(P[3],Q[3],u),s3L(P[4],Q[4],u)];}
if(!fly){var FT=h4Tex('fold',0,S);[1,-1].forEach(function(sd){M.sheet(function(u,v){var a=0.175-u*0.53,q=rad(a),th=s3L(0.12+0.1*u,1.9-1.0*u,v),pf=1+0.12*Math.sin(Math.min(1,u*1.6)*1.57)*Math.sin(v*3.14),rw=Math.max(q[1],0.036)*pf,rt=Math.max(q[2],0.026)*pf,rb=q[3]*pf,b=Math.cos(th);return B(a,q[0]+(b>0?rt:rb)*b+0.008,(rw*Math.sin(th)+0.006)*sd);},14,9,FT,s3Mat(FE,{solid:1,rim:0}));});}
else{var W1=h4Tex('wing',0,S),W2=h4Tex('wing',1,S),A1=gl?0.05:0.72*Math.cos(ph)+0.12,A2=gl?-0.12:0.82*Math.cos(ph-0.6)-0.02,fx2=gl?0.1:Math.max(0,-Math.sin(ph))*0.7;
[1,-1].forEach(function(sd){M.sheet(function(u,v){var hs=0.86,ui=Math.min(u,0.5),uo=Math.max(0,u-0.5),l1=ui*hs*(1-0.25*fx2),l2=uo*hs*(1-0.25*fx2),z=Math.cos(A1)*l1+Math.cos(A2)*l2,y=Math.sin(A1)*l1+Math.sin(A2)*l2,cb=0.34,x=0.17+0.05*Math.sin(ui/0.5*1.57)-uo*hs*(0.15+0.9*fx2)-(v-0.1)*cb;y+=0.045*Math.sin(v*3.0)*(1-0.6*u)*Math.cos(A1)-v*v*0.02;return[x,hy+0.045+y,(0.05+z)*sd];},16,8,sd>0?W1:W2,s3Mat(FE,{solid:1,rim:0,wrap:0.5}),sd>0?W2:W1);});}
s3Paint(ctx,M,L);
}
// the tree sparrow: a chestnut cap, white cheeks each with a black spot, a small black bib, a streaked brown back
BIRD3T.suzume={L:0.145,rx:0.215,ry:0.135,hr:0.085,crown:0.95,tail:0.36,bill:0.068,billD:0.05,billW:0.95,tars:0.05,pitch:-0.42,tipX:0.35,wW:1.1,up:[146,104,68],under:[216,208,194],wing:[136,92,58],flight:[84,66,52],tailC:[108,84,62],billC:[38,34,34],legs:[190,150,124],eye:[40,28,22],
marks:[{p:[[0.8,0.04],[0.6,0.1],[0.48,0.12]],w:0.1,c:[26,22,22]},{p:[[0.02,-0.2],[-0.1,-0.24]],w:0.34,c:[26,22,22]}],
bodyC:function(f,sn,a,S){var c=sn>0.12?S.up:c3Mix(S.up,S.under,c3Sm((0.12-sn)/0.22));if(sn>0.3&&f<0.75&&f>-0.6&&Math.sin(a*17+0.6)>0.35)c=c3Mix(c,[52,38,30],0.6);if(f>0.72&&sn<0.35&&a>0.3)c=c3Mix(c,[240,236,226],0.85*c3Sm((f-0.72)/0.12));if(f>0.86&&sn<-0.5&&a<0.75)c=c3Mix(c,[26,22,22],c3Sm((f-0.86)/0.1));return c;},
headC:function(a,sn,ac,S){var c=[142,76,46];if(sn<0.22)c=c3Mix(c,[242,238,228],c3Sm((0.22-sn)/0.12));if(a>0.35&&sn<-0.42)c=c3Mix(c,[26,22,22],c3Sm((-0.42-sn)/0.12)*c3Sm((a-0.35)/0.12));return c;},
wingC:function(k,sn,S){return k>0.35&&k<0.75&&sn>-0.6?[232,222,202]:null;}};
// the town pigeon: blue-grey, a neck that shines green and purple, two dark bars across the wing
BIRD3T.hato={L:0.33,rx:0.225,ry:0.13,hr:0.062,crown:0.95,tail:0.33,bill:0.055,billD:0.022,tars:0.05,pitch:-0.22,tipX:0.35,wW:1.25,up:[132,138,154],under:[146,150,166],wing:[158,164,178],flight:[78,80,94],tailC:[98,102,118],billC:[52,46,48],legs:[196,96,92],eye:[222,120,44],
bodyC:function(f,sn,a,S){var c=sn>0?S.up:c3Mix(S.up,S.under,c3Sm(-sn/0.3));if(f>0.45)c=c3Mix(c,f>0.78?[92,136,112]:[132,102,150],0.8*c3Sm((f-0.45)/0.2));return c;},headC:function(){return[104,110,128];},
wingC:function(k,sn,S){return(k>1.35&&k<1.7)||(k>2.1&&k<2.4)?[52,54,66]:null;}};
// the crow: black all over with a blue sheen, a heavy bill; the kite: brown, long-winged, a pale window beneath each wing
BIRD3T.karasu={L:0.55,rx:0.2,ry:0.1,hr:0.066,crown:1.05,tail:0.36,bill:0.11,billD:0.05,billW:0.8,tars:0.07,pitch:-0.35,tipX:0.5,wW:1.6,up:[34,34,46],under:[28,26,34],wing:[30,30,44],flight:[22,20,28],tailC:[24,24,32],billC:[20,18,20],legs:[22,20,22],eye:[24,18,16]};
BIRD3T.tobi={L:0.62,rx:0.19,ry:0.085,hr:0.056,crown:0.95,tail:0.42,bill:0.045,billD:0.03,tars:0.04,pitch:-0.5,tipX:0.6,wW:2.1,up:[112,82,58],under:[136,102,74],wing:[122,90,62],flight:[70,52,42],tailC:[118,88,64],billC:[44,38,34],legs:[214,184,90],eye:[58,38,26]};
// A small creature drawn where it is: (x,y) on the picture, k the picture's units to a metre there, psi the way it faces as seen (0 to the right, a quarter
// turn: away from us), el how far from above we look down, m its size, o its pose. With a key (its pose in words) it is painted once for each turn and size
// and kept, since many of them are only a few pixels long and come again and again; large ones, near by, are always painted anew.
var CRIT={frog:frog3,hopper:hopper3,mantis:mantis3,beetle:beetle3,cicada:cicada3,bee:bee3,butterfly:butterfly3,dragonfly:dragonfly3,strider:strider3,mino:minomushi3,bird:function(c,p,O,o,L){return(BIRD4[o.kind]?bird4:bird3)(c,p,O,o,L);},heron:heron4},CRITR={butterfly:1.2,hopper:1.9,beetle:1.15,strider:1.25,mino:1.75,mantis:1.1,dragonfly:1.0,bee:0.95,frog:1.3,cicada:1.1},CRITC={},CRITF={},CRITP=0,CRITT=0,CRITX=1e9,CRITO=0;   // (CRITP: how many points of picture are kept; CRITT, CRITX: how long has been spent painting since the last frame began, and how long may be)
function critNow(){return typeof performance!=='undefined'?performance.now():0;}
function crit(ctx,kind,x,y,k,psi,el,m,o,L,key,R){
var q=kind.split(':'),fn=CRIT[q[0]],T=ctx.getTransform(),sc=Math.hypot(T.a,T.b)||1,oo={},kk,S=k*m*sc,sp=null;if(!fn||!(S>0.4))return;
for(kk in o)oo[kk]=o[kk];if(q[1])oo.kind=q[1];
if(q[0]==='bird'){sp=BIRD3T[q[1]]||TSUBAME3;oo.spec=sp;oo.kind=q[1];oo.bv=1;R=R||sp.L*(oo.fly?0.62*(sp.wW||1)+0.55:1);S*=sp.L;}
R=R||CRITR[q[0]]||1.3;
function paint(c,ox,oy,s,ps,e){var ce=Math.cos(e),se=Math.sin(e);var r0=C3RAS;C3RAS={sh:o.sh||0};try{fn(c,function(X,Y,Z){return{x:ox+X*s,y:oy-(Y*ce+Z*se)*s,k:s,d:50+Z*ce-Y*se};},{x:0,y:0,z:0,hx:Math.cos(ps),hz:Math.sin(ps),m:1,pitch:sp?0:o.pitch||0},oo,L);}finally{C3RAS=r0;}}
if(!key||S>200){ctx.save();paint(ctx,x,y,k*m,psi,el);ctx.restore();return;}
var N=S<9?12:S<40?16:24,qp=((Math.round(psi/6.28319*N)%N)+N)%N,b=Math.round(Math.log(S)*4),s1=Math.exp(b/4)/(S/(k*m*sc)),qe=Math.round(el*4),tn=L.tint||[1,1,1];   // (s1: screen pixels to one of its units, in the picture that is kept)
var id=kind+'|'+key+'|'+qp+'|'+b+'|'+qe+'|'+Math.round(tn[0]*16)+','+Math.round(tn[1]*16)+','+Math.round(tn[2]*16)+(L.night?'n':'')+(L.ls?Math.round(Math.atan2(L.ls[1],L.ls[0])*3):'')+(o.pitch?'p'+Math.round(o.pitch*8):''),C=CRITC[id],kf=kind+(L.night?'n':''),rr;
if(!C&&CRITT>CRITX){   // (enough painted for this moment: the likest of those already kept will do until the next, if it is turned nearly so and as large; else it is painted all the same, two at most in a frame)
if(critNow()-CRITB>60){CRITT=0;CRITO=0;CRITB=critNow();}
else{var L6=CRITF[kf]||[],bs=null,bc=1e9,i6;for(i6=0;i6<L6.length;i6++){var Q=L6[i6],da=Math.abs(Q.ps-psi)%6.28319;if(da>3.14159)da=6.28319-da;var co=da*0.75+Math.abs(Math.log(Q.s1/s1))*2+(Q.ky===key?0:0.12)+Math.abs(Q.el-el)*0.4;if(co<bc){bc=co;bs=Q;}}
if(bs&&(bc<0.5||CRITO>=2))C=bs;else CRITO++;}}
if(!C){
var t0=critNow();if(CRITP>9e6){CRITC={};CRITF={};CRITP=0;}rr=Math.ceil((R+(o.sh?0.45:0))*s1)+2;
crit.made=(crit.made||0)+1;C=CRITC[id]=document.createElement('canvas');C.width=C.height=rr*2;CRITP+=rr*rr*4;var c=C.getContext('2d');paint(c,rr,rr,s1,qp/N*6.28319,qe/4);C.s1=s1;C.ps=qp/N*6.28319;C.el=qe/4;C.ky=key;CRITT+=critNow()-t0;var L7=CRITF[kf]||(CRITF[kf]=[]);L7.push(C);if(L7.length>48)L7.shift();
}
var w=C.width/C.s1*k*m;ctx.drawImage(C,x-w/2,y-w/2,w,w);
}

var CRITB=0;crit.begin=function(ms){CRITT=0;CRITO=0;CRITX=ms;CRITB=critNow();};
var COMMON={moonAt:moonAt,moonLit:moonLit,glOn:function(){return!!gl3Get();},frog3:frog3,hopper3:hopper3,mantis3:mantis3,beetle3:beetle3,cicada3:cicada3,bee3:bee3,butterfly3:butterfly3,dragonfly3:dragonfly3,strider3:strider3,minomushi3:minomushi3,crit:crit,c3Ras:c3Ras,rasTex:rasTex,rasN:rasN,toneGrade:toneGrade,fox3:fox3,heron3:heron3,tanuki3:tanuki3,cat3:cat3,dog3:dog3,deer3:deer3,hare3:hare3,bird3:bird3,TSUBAME3:TSUBAME3,BIRD3T:BIRD3T,koi3:koi3,shadeMap:shadeMap,shadeAt:shadeAt,skyBird:skyBird,grassBlades:grassBlades,waterLight:waterLight,CLOUD_NZ:CLOUD_NZ,FW_COLS:FW_COLS,FW_KEYS:FW_KEYS,LIGHT_BASE:LIGHT_BASE,LIGHT_TUNE:LIGHT_TUNE,SK:SK,SPR:SPR,WIND_SEASON:WIND_SEASON,WX_KINDS:WX_KINDS,WX_TABLE:WX_TABLE,afterRainAt:afterRainAt,calQuant:calQuant,calSteps:calSteps,calTag:calTag,cloudLayers:cloudLayers,cloudNoise:cloudNoise,ditherSky:ditherSky,drawFireworkPond:drawFireworkPond,drawFireworkReflections:drawFireworkReflections,drawFireworks:drawFireworks,drawLightning:drawLightning,drawLightningFlash:drawLightningFlash,drawRain:drawRain,fireworksAt:fireworksAt,fnv1a:fnv1a,fwBurst:fwBurst,fwFloor:fwFloor,fwLaunch:fwLaunch,fwStarPos:fwStarPos,knots:knots,leafAmt:leafAmt,lightFor:lightFor,lightName:lightName,lightningLevel:lightningLevel,lightsFor:lightsFor,makeBolt:makeBolt,makeFireworks:makeFireworks,makeRain:makeRain,moonCrisp:moonCrisp,newDrop:newDrop,paintCloudsS:paintCloudsS,paintDuskSun:paintDuskSun,paintFireworkHaze:paintFireworkHaze,paintFullMoon:paintFullMoon,paintRainbow:paintRainbow,paintSkyGradient:paintSkyGradient,paintStars:paintStars,paintSunGlow:paintSunGlow,rainSlant:rainSlant,rareBlock:rareBlock,rareDay:rareDay,sakuraCal:sakuraCal,seasonFor:seasonFor,seasonProgress:seasonProgress,sprite:sprite,stamp:stamp,stepFireworks:stepFireworks,stepRain:stepRain,tintedSprite:tintedSprite,toDate:toDate,weatherAt:weatherAt,windAt:windAt,windDayKey:windDayKey,windNoise:windNoise,wxBlock:wxBlock,wxFinal:wxFinal,wxRow:wxRow,wxSnowy:wxSnowy,wxWet:wxWet};
function create(world,host){
var V=WORLD[world](host),depth=0,api={world:world};
function wrap(f){return function(){if(depth++===0){try{V.pull();}catch(e){depth--;throw e;}}try{return f.apply(this,arguments);}finally{depth--;}};}
Object.keys(V.fn).forEach(function(k){api[k]=V.pure[k]?V.fn[k]:wrap(V.fn[k]);});
Object.keys(V.val).forEach(function(k){api[k]=V.val[k];});
Object.keys(V.mut).forEach(function(k){Object.defineProperty(api,k,{get:function(){return V.mut[k]();},set:function(v){V.mut[k](v);},enumerable:true});});
Object.keys(COMMON).forEach(function(k){if(!(k in api))api[k]=COMMON[k];});
return api;
}
var API={moonAt:moonAt,glOn:function(){return!!gl3Get();},frog3:frog3,hopper3:hopper3,mantis3:mantis3,beetle3:beetle3,cicada3:cicada3,bee3:bee3,butterfly3:butterfly3,dragonfly3:dragonfly3,strider3:strider3,minomushi3:minomushi3,crit:crit,c3Ras:c3Ras,rasTex:rasTex,rasN:rasN,create:create,src:SRC,skyBird:skyBird,fox3:fox3,heron3:heron3,tanuki3:tanuki3,cat3:cat3,dog3:dog3,deer3:deer3,hare3:hare3,bird3:bird3,TSUBAME3:TSUBAME3,BIRD3T:BIRD3T,koi3:koi3};
['weatherAt','afterRainAt','fireworksAt','windAt','seasonFor','lightFor','seasonProgress','sakuraCal','wxWet','wxSnowy'].forEach(function(k){if(COMMON[k])API[k]=COMMON[k];});
(typeof window!=='undefined'?window:self).MogiAtmos=API;
})();
