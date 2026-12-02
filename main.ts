// Tiny spreadsheet: make.fun's formula subset (SPEC.md). Reads workbooks from
// MAKEFUN_INPUT_DIR (/input), writes values.txt per instance to MAKEFUN_OUTPUT_DIR.
import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const D0=Date.UTC(1899,11,30);
const[EV,EA,ED,ER,EU,EC,EN]=['#VALUE!','#N/A','#DIV/0!','#REF!','#NUM!','#CIRC!','#NAME?'].map(c=>({e:c}));
const E=v=>v!==null&&typeof v==='object'&&typeof v.e==='string';
const N=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(E(v))return v;if(typeof v==='boolean')return v?1:0;const m=NT.exec(v);return m?m[2]?+m[1]/100:+m[1]:EV};
const T=v=>{if(typeof v==='string')return v;if(v===null)return'';if(E(v))return v;if(typeof v==='boolean')return v?'TRUE':'FALSE';return v===0?'0':String(Number(v.toPrecision(15)))};
const B=v=>{if(typeof v==='boolean')return v;if(E(v))return v;if(v===null)return false;if(typeof v==='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:EV};
const F=x=>Number.isFinite(x)?x:EU;
const K=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const R=(a,b)=>{if(a===null)a=typeof b==='number'?0:typeof b==='string'?'':false;if(b===null)b=typeof a==='number'?0:typeof a==='string'?'':false;const x=K(a),y=K(b);if(x!==y)return x<y?-1:1;if(x===1){const s=a.toLowerCase(),t=b.toLowerCase();return s<t?-1:s>t?1:0}return a<b?-1:a>b?1:0};
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function P(s){const t=[];let m;RX.lastIndex=0;while(RX.lastIndex<s.length&&(m=RX.exec(s)))t.push(m);let i=0;
const op=v=>t[i]&&t[i][5]===v;
const bin=(n,os)=>()=>{let a=n();while(t[i]&&os.includes(t[i][5]))a=['b',t[i++][5],a,n()];return a};
const pr=()=>{const g=t[i++];
if(g[1])return['l',+g[1]];
if(g[2])return['l',g[2].slice(1,-1).replaceAll('""','"')];
if(g[3]){const p=g[3].replaceAll('$','').split(':'),a=[p[0].charCodeAt(0)-64,+p[0].slice(1)];if(p.length<2)return['r',a[0],a[1]];const b=[p[1].charCodeAt(0)-64,+p[1].slice(1)];return['R',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]}
if(g[4]){const w=g[4].toUpperCase();if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['x'];i++;const a=[];if(!op(')')){a.push(cm());while(op(',')){i++;a.push(cm())}}i++;return['c',w,a]}
const e=cm();i++;return e};
const un=()=>(op('-')||op('+'))?['u',t[i++][5],un()]:pr();
const pc=()=>{let a=un();while(op('%')){i++;a=['u','%',a]}return a};
const cm=bin(bin(bin(bin(bin(pc,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cm()}
const J=(n,ss,gs)=>{const k=n[0];if(k==='r')ss.push(n);else if(k==='R')gs.push(n);else if(k==='b'){J(n[2],ss,gs);J(n[3],ss,gs)}else if(k==='u')J(n[2],ss,gs);else if(k==='c')for(const a of n[2])J(a,ss,gs)};
function wb(text){
const cells=new Map(),fr=[];
for(const ln of text.split('\n')){if(!ln)continue;const[ref,s]=ln.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r};
if(s[0]==='='){x.a=P(s.slice(1));fr.push(ref)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x)}
const fs=[...cells.values()].filter(x=>x.a);
const named=f=>{const ss=[],gs=[];J(f.a,ss,gs);const o=[];for(const s of ss){const g=cells.get(s[2]*32+s[1]);if(g&&g.a)o.push(g)}for(const q of gs)for(const g of fs)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])o.push(g);return o};
const circ=new Set();
for(const f of fs){const s=new Set([f]),q=named(f);while(q.length){const w=q.pop();if(w===f){circ.add(f);break}if(!s.has(w)){s.add(w);q.push(...named(w))}}}
const V=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(circ.has(x))return EC;if(x.v===undefined)x.v=ev(x.a)??0;return x.v};
const Q=n=>n[0]==='R'?n:n[0]==='r'?['R',n[1],n[2],n[1],n[2]]:null;
const A=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(V(c,r));return o};
const S=a=>{const o=[];for(const n of a){const q=Q(n);if(q){for(const v of A(q)){if(E(v))return v;if(typeof v==='number')o.push(v)}}else{const v=N(ev(n));if(E(v))return v;o.push(v)}}return o};
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||E(x)||K(x)!==K(v))continue;const o=R(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const W=v=>E(v)?v:Math.trunc(v);
const Z=n=>W(N(ev(n)));
const A2=(a,f)=>{const x=S(a);return E(x)?x:f(x)};
const M=x=>x.reduce((s,v)=>s+v,0);
const H={
SUM:a=>A2(a,x=>F(M(x))),
AVERAGE:a=>A2(a,x=>x.length?F(M(x)/x.length):ED),
MIN:a=>A2(a,x=>x.length?Math.min(...x):0),
MAX:a=>A2(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=Q(x);if(q){for(const v of A(q))if(typeof v==='number')n++;continue}const v=ev(x);if(typeof v==='number')n++;else if(typeof v==='boolean'||(typeof v==='string'&&!E(N(v))))n++}return n},
IF:a=>{if(a.length<2||a.length>3)return EV;const c=B(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a.length>2?ev(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a.length>4)return EV;const v=ev(a[0]);if(E(v))return v;if(v===null)return EA;const q=Q(a[1]);if(!q)return EV;const c=Z(a[2]);if(E(c))return c;const p=a.length>3?B(ev(a[3])):true;if(E(p))return p;if(c<1)return EV;if(c>q[3]-q[1]+1)return ER;const k=L(v,A(['R',q[1],q[2],q[1],q[4]]),p?1:0);return k<0?EA:V(q[1]+c-1,q[2]+k)},
INDEX:a=>{if(a.length<2||a.length>3)return EV;const q=Q(a[0]);if(!q)return EV;let r=Z(a[1]);if(E(r))return r;let c=1;if(a.length>2){c=Z(a[2]);if(E(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return EV;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return ER;return V(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{if(a.length<2||a.length>3)return EV;const v=ev(a[0]);if(E(v))return v;if(v===null)return EA;const q=Q(a[1]);if(!q)return EV;let t=1;if(a.length>2){t=Z(a[2]);if(E(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return EA;const k=L(v,A(q),t);return k<0?EA:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=Q(x);for(const v of q?A(q):[ev(x)]){const t=T(v);if(E(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!==1)return EV;const t=T(ev(a[0]));return E(t)?t:t.length},
DATE:a=>{if(a.length!==3)return EV;const p=[];for(const x of a){const v=Z(x);if(E(v))return v;p.push(v)}const[y,m,d]=p;if(y<1900||y>9999)return EU;const s=Math.round((Date.UTC(y,m-1,d)-D0)/864e5);return s!==s||s<61||s>2958465?EU:s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function side(a,l){if(a.length<1||a.length>2)return EV;const t=T(ev(a[0]));if(E(t))return t;const n=a.length>1?Z(a[1]):1;if(E(n))return n;if(n<0)return EV;return l?t.slice(0,n):n===0?'':t.slice(-n)}
function part(a,k){if(a.length!==1)return EV;let n=N(ev(a[0]));if(E(n))return n;n=Math.floor(n);if(n<61||n>2958465)return EU;const d=new Date(D0+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function ev(n){const k=n[0];
if(k==='l')return n[1];
if(k==='r')return V(n[1],n[2]);
if(k==='R')return EV;
if(k==='x')return EN;
if(k==='u'){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);if(E(x))return x;return n[1]==='%'?x/100:x===0?0:-x}
if(k==='c'){const f=H[n[1]];return f?f(n[2]):EN}
return bn(n[1],ev(n[2]),ev(n[3]))}
function bn(op,a,b){
if(op==='&'){const s=T(a);if(E(s))return s;const t=T(b);return E(t)?t:s+t}
if(op==='='||op==='<>'||op==='<'||op==='>'||op==='<='||op==='>='){if(E(a))return a;if(E(b))return b;const o=R(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
const x=N(a);if(E(x))return x;const y=N(b);if(E(y))return y;
if(op==='+')return F(x+y);
if(op==='-')return F(x-y);
if(op==='*')return F(x*y);
if(op==='/')return y===0?ED:F(x/y);
if(x===0&&y===0)return EU;
if(x===0&&y<0)return ED;
const p=Math.pow(x,y);return Number.isNaN(p)?EU:F(p)}
const fmt=v=>E(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':String(v===0?0:v);
return fr.map(ref=>ref+'\t'+fmt(V(ref.charCodeAt(0)-64,+ref.slice(1)))+'\n').join('')}
for(const id of readdirSync(I)){const d=O+'/'+id;mkdirSync(d,{recursive:true});writeFileSync(d+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
