import fs from'fs';
const E=process.env,I=E.MAKEFUN_INPUT_DIR??'/input',O=E.MAKEFUN_OUTPUT_DIR??'/output';
const D={e:0},V={e:1},Q={e:2},N={e:3},K={e:4},U={e:5},e=v=>v?.e>=0;
const at=s=>[s.toUpperCase().charCodeAt(0)-64,+s.slice(1)];
const G=['<=<>=','&','+-','*/','^'];
function ps(s){const R=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/igy;let T=[...s.matchAll(R)],i=0
const op=v=>T[i]?.[5]===v
const cm=d=>{let a=un();while(op('%')){i++;a=['p',0,a]}for(let g;(g=G.findIndex(s=>s.includes(T[i]?.[5])))>=0&&g+1>=d;)a=['b',T[i++][5],a,cm(g+2)];return a};
const pr=()=>{let t=T[i++];if(t[1]||t[2])return['l',t[1]?+t[1]:t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){let[p,q]=t[3].replaceAll('$','').split(':'),A=at(p);if(!q)return['r',A[0],A[1]];let B=at(q);return['g',Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1])]}
if(t[4]){let w=t[4].toUpperCase();if(op('(')){i++;let a=[];while(!op(')')){a.push(cm(1));if(op(','))i++}i++;return['f',w,a]}return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['n',w]}
let z=cm(1);return++i,z};
const un=()=>op('-')||op('+')?['u',T[i++][5],un()]:pr()
return cm(1)}
function wb(t){const M={},Fs=[];
for(const L of t.split(/\r?\n/)){if(!L)continue;const[r,s]=L.split('\t'),[c,w]=at(r),x={c,r:w,k:r};
if(s[0]==='='){x.a=ps(s.slice(1));Fs.push(x)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?!0:s==='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s;M[w*32+c]=x}
const dp={};
const wk=(n,o)=>{if(n[0]==='r'){const g=M[n[2]*32+n[1]];if(g&&g.a)o.add(g)}else if(n[0]==='g'){for(const g of Fs)if((g.c-n[1])*(n[3]-g.c)>=0&&(g.r-n[2])*(n[4]-g.r)>=0)o.add(g)}else if(n[0]==='b'){wk(n[2],o);wk(n[3],o)}else if(n[0]==='u'||n[0]==='p')wk(n[2],o);else if(n[0]==='f')for(const a of n[2])wk(a,o)};
for(const f of Fs){const o=new Set();wk(f.a,o);dp[f.k]=[...o]}
const cc={};
for(const f of Fs){const sn={[f.k]:1},q=[...dp[f.k]];let h=0;while(q.length){const v=q.pop();if(v===f){h=1;break}if(!sn[v.k]){sn[v.k]=1;q.push(...dp[v.k])}}if(h)cc[f.k]=1}
const gv=(c,r)=>{const x=M[r*32+c];if(!x)return null;if(x.a){if(cc[x.k])return{e:6};if(!('v'in x))x.v=rs(ev(x.a))}return x.v};
const rs=v=>v===null?0:v??V;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>{if(v===null)return 0;if(v===+v||e(v))return v;if(v===v+''){const m=NT.exec(v);return m?+m[1]/(m[2]?100:1):V}return+v};
const tx=v=>{if(v===v+''||e(v))return v;if(v===null)return'';if(v===+v)return v===0?'0':''+ +v.toPrecision(15);return v?'TRUE':'FALSE'};
const tb=v=>{if(v===!0||v===!1||e(v))return v;if(v===null)return false;if(v===+v)return!!v;return{TRUE:true,FALSE:false}[v.toUpperCase()]??V};
const rk=v=>({n:0,s:1,b:2})[(typeof v)[0]]??2;
const or=(a,b)=>{if(a===null)a=[0,'',false][rk(b)];if(b===null)b=[0,'',false][rk(a)];const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1)a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0};
const f=x=>isFinite(x)?x:U;
const rc=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null;
const cl=q=>{const o=[];for(let r=q[2],c;r<=q[4];r++)for(c=q[1];c<=q[3];c++)o.push(gv(c,r));return o};
const ns=a=>{const o=[];for(const n of a){const q=rc(n);if(q){for(const v of cl(q)){if(e(v))return v;if(v===+v)o.push(v)}}else{const v=tn(ev(n));if(e(v))return v;o.push(v)}}return o};
const lk=(v,l,t)=>{let f2=-1,k=0;for(const x of l){if(typeof x===typeof v){const o=or(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f2=k;else break}k++}return f2};
const n=a=>{const v=tn(ev(a));return e(v)?v:Math.trunc(v)};
const A=(a,g)=>{const x=ns(a);return e(x)?x:g(x)};
function sd(a,l){const t=tx(ev(a[0]));if(e(t))return t;const m=a[1]?n(a[1]):1;if(e(m))return m;if(m<0)return V;return l?t.slice(0,m):m?t.slice(-m):''}
function pt(a,k){let z=tn(ev(a[0]));if(e(z))return z;z=Math.floor(z);if(z<61||z>2958465)return U;const d=new Date((z-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
const FN={
SUM:a=>A(a,x=>f(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>A(a,x=>x.length?f(x.reduce((s,v)=>s+v,0)/x.length):D),
MIN:a=>A(a,x=>x.length?Math.min(...x):0),
MAX:a=>A(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let z=0;for(const x of a){const q=rc(x);if(q)z+=cl(q).filter(v=>v===+v).length;else{const v=ev(x);if(v===+v||v===!0||v===!1||v===v+''&&!e(tn(v)))z++}}return z},
IF:[a=>{const c=tb(ev(a[0]));if(e(c))return c;return c?ev(a[1]):a[2]?ev(a[2]):false},2,3],
VLOOKUP:[a=>{const v=ev(a[0]);if(e(v))return v;if(v===null)return K;const q=rc(a[1]);if(!q)return V;const c=n(a[2]);if(e(c))return c;const p=a[3]?tb(ev(a[3])):true;if(e(p))return p;if(c<1)return V;if(c>q[3]-q[1]+1)return Q;const k=lk(v,cl(['g',q[1],q[2],q[1],q[4]]),p?1:0);return k<0?K:gv(q[1]+c-1,q[2]+k)},3,4],
INDEX:[a=>{const q=rc(a[0]);if(!q)return V;let r=n(a[1]);if(e(r))return r;let c=a[2]?n(a[2]):1;if(e(c))return c;if(!a[2]&&q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return V;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return Q;return gv(q[1]+c-1,q[2]+r-1)},2,3],
MATCH:[a=>{const v=ev(a[0]);if(e(v))return v;if(v===null)return K;const q=rc(a[1]);if(!q)return V;let t=1;if(a[2]){t=n(a[2]);if(e(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return K;const k=lk(v,cl(q),t);return k<0?K:k+1},2,3],
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?cl(q):[ev(x)]){const t=tx(v);if(e(t))return t;s+=t}}return s},
LEFT:[a=>sd(a,1),1,2],RIGHT:[a=>sd(a,0),1,2],
LEN:[a=>{const t=tx(ev(a[0]));return e(t)?t:t.length},1,1],
DATE:[a=>{const p=a.map(n);for(const v of p)if(e(v))return v;const[y,m,d]=p;if(y<1900||y>9999)return U;const s=Date.UTC(y,m-1,d)/864e5+25569;return s<61||s>2958465?U:s},3,3],
YEAR:[a=>pt(a,0),1,1],MONTH:[a=>pt(a,1),1,1],DAY:[a=>pt(a,2),1,1]};
function bn2(o,a,b){if(o==='&'){const s=tx(a);if(e(s))return s;const t=tx(b);return e(t)?t:s+t}
if(G[0].includes(o)){if(e(a))return a;if(e(b))return b;const r=or(a,b);return o==='='?!r:o==='<>'?!!r:o==='<'?r<0:o==='>'?r>0:o==='<='?r<=0:r>=0}
const x=tn(a);if(e(x))return x;const y=tn(b);if(e(y))return y;
if(o==='/')return y===0?D:f(x/y);
if(o==='^'){if(x===0&&y===0)return U;if(x===0&&y<0)return D;const p=Math.pow(x,y);return p!==p?U:f(p)}
return f(o==='+'?x+y:o==='-'?x-y:x*y)}
function ev(n){const k=n[0];
if(k==='l')return n[1];if(k==='r')return gv(n[1],n[2]);if(k==='g')return V;if(k==='n')return N;
if(k==='u'){const v=ev(n[2]);if(n[1]==='+')return v;const x=tn(v);return e(x)?x:-x||0}
if(k==='p'){const x=tn(ev(n[2]));return e(x)?x:x/100}
if(k==='f'){const h=FN[n[1]];if(!h)return N;if(n[2].length>h[2]||n[2].length<h[1])return V;return h[0]?h[0](n[2]):h(n[2])}
return bn2(n[1],ev(n[2]),ev(n[3]))}
const fm=v=>e(v)?'#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ')[v.e]:v===v+''?JSON.stringify(v):v===null?'0':v===+v?''+(v||0):v?'TRUE':'FALSE';
return Fs.map(x=>x.k+'\t'+fm(gv(x.c,x.r))+'\n').join('')}
for(const i of fs.readdirSync(I))fs.mkdirSync(O+'/'+i,{recursive:true}),fs.writeFileSync(O+'/'+i+'/values.txt',wb(fs.readFileSync(I+'/'+i+'/workbook.txt','utf8')));
