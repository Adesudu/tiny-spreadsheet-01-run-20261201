import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs'
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output'
const D0=Date.UTC(1899,11,30)
let SF=0
const[EV,EA,ED,ER,EU,EC,EN]=['#VALUE!','#N/A','#DIV/0!','#REF!','#NUM!','#CIRC!','#NAME?'].map(c=>({e:c}))
const E=v=>typeof v?.e==='string'
const N=v=>{if(v===+v)return v;if(v===null)return 0;if(E(v))return v;if(typeof v==='boolean')return+v;const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return m?m[2]?+m[1]/100:+m[1]:EV}
const T=v=>{if(typeof v==='string')return v;if(v===null)return'';if(E(v))return v;if(typeof v==='boolean')return v?'TRUE':'FALSE';return''+(+v.toPrecision(15))}
const B=v=>{if(typeof v==='boolean')return v;if(E(v))return v;if(v===null)return false;if(v===+v)return v!==0;return{TRUE:true,FALSE:false}[v.toUpperCase()]??EV}
const F=x=>isFinite(x)?x:EU
const K=v=>v===+v?0:typeof v==='string'?1:2
const Y=(x,y)=>x??(typeof y==='number'?0:typeof y==='string'?'':false)
const R=(a,b)=>{a=Y(a,b);b=Y(b,a);const x=K(a),y=K(b);return x!==y?x-y:x===1?(a=a.toLowerCase(),b=b.toLowerCase(),a<b?-1:a>b?1:0):a<b?-1:a>b?1:0}
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y
function P(s,C,R){const t=[];let m;RX.lastIndex=0;while(RX.lastIndex<s.length&&(m=RX.exec(s)))t.push(m);let i=0
const op=v=>t[i]?.[5]===v
const bin=(n,os)=>()=>{let a=n();while(os.includes(t[i]?.[5]))a=['b',t[i++][5],a,n()];return a}
const pr=()=>{const g=t[i++]
if(g[1])return['l',+g[1]]
if(g[2])return['l',g[2].slice(1,-1).replaceAll('""','"')]
if(g[3]){const p=g[3].replaceAll('$','').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)]),a=p[0],b=p[1]||a;if(a[0]<=C&&C<=b[0]&&a[1]<=R&&R<=b[1])SF=1;return['R',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),p[1]?0:1]}
if(g[4]){const w=g[4].toUpperCase();if(!op('('))return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['x'];i++;const a=[];if(!op(')')){a.push(cm());while(op(',')){i++;a.push(cm())}}i++;return['c',w,a]}
const e=cm();i++;return e}
const un=()=>(op('-')||op('+'))?['u',t[i++][5],un()]:pr()
const pc=()=>{let a=un();while(op('%')){i++;a=['u','%',a]}return a}
const cm=bin(bin(bin(bin(bin(pc,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>='])
return cm()}
function wb(text){
const cells=new Map(),fr=[]
for(const ln of text.split('\n'))if(ln){const[ref,s]=ln.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref}
if(s[0]==='='){x.a=P(s.slice(1),c,r);x.sl=SF;SF=0;fr.push(x)}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s
cells.set(r*32+c,x)}
const V=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(x.b||x.sl)return EC;if(x.v===undefined){x.b=1;x.v=ev(x.a)??0;x.b=0}return x.v}
const Q=n=>n[0]==='R'?n:null
const A=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(V(c,r));return o}
const S=a=>{const o=[];for(const n of a){const q=Q(n);if(q){for(const v of A(q)){if(E(v))return v;if(v===+v)o.push(v)}}else{const v=N(ev(n));if(E(v))return v;o.push(v)}}return o}
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||E(x)||K(x)!==K(v))continue;const o=R(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f}
const Z=n=>{const v=N(ev(n));return E(v)?v:Math.trunc(v)}
const A2=(a,f)=>{const x=S(a);return E(x)?x:f(x)}
const M=x=>x.reduce((s,v)=>s+v,0)
const H={
SUM:a=>A2(a,x=>F(M(x))),
AVERAGE:a=>A2(a,x=>x.length?F(M(x)/x.length):ED),
MIN:a=>A2(a,x=>x.length?Math.min(...x):0),
MAX:a=>A2(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=Q(x);if(q){for(const v of A(q))if(v===+v)n++;continue}const v=ev(x);if(v===+v)n++;else if(v!==null&&!E(N(v)))n++}return n},
IF:a=>{if(a.length<2||a.length>3)return EV;const c=B(ev(a[0]));if(E(c))return c;return c?ev(a[1]):a.length>2?ev(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a.length>4)return EV;const v=ev(a[0]);if(E(v))return v;if(v===null)return EA;const q=Q(a[1]);if(!q)return EV;const c=Z(a[2]);if(E(c))return c;const p=a.length>3?B(ev(a[3])):true;if(E(p))return p;if(c<1)return EV;if(c>q[3]-q[1]+1)return ER;const k=L(v,A([0,q[1],q[2],q[1],q[4]]),p?1:0);return k<0?EA:V(q[1]+c-1,q[2]+k)},
INDEX:a=>{if(a.length<2||a.length>3)return EV;const q=Q(a[0]);if(!q)return EV;let r=Z(a[1]);if(E(r))return r;let c=1;if(a.length>2){c=Z(a[2]);if(E(c))return c}else if(q[2]===q[4]&&q[3]>q[1]){c=r;r=1}if(r<1||c<1)return EV;if(r>q[4]-q[2]+1||c>q[3]-q[1]+1)return ER;return V(q[1]+c-1,q[2]+r-1)},
MATCH:a=>{if(a.length<2||a.length>3)return EV;const v=ev(a[0]);if(E(v))return v;if(v===null)return EA;const q=Q(a[1]);if(!q)return EV;let t=1;if(a.length>2){t=Z(a[2]);if(E(t))return t;t=Math.sign(t)}if(q[2]!==q[4]&&q[1]!==q[3])return EA;const k=L(v,A(q),t);return k<0?EA:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=Q(x);for(const v of q?A(q):[ev(x)]){const t=T(v);if(E(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(a.length!==1)return EV;const t=T(ev(a[0]));return E(t)?t:t.length},
DATE:a=>{if(a.length!==3)return EV;const p=a.map(Z);if(p.some(E))return p.find(E);if(p[0]<1900||p[0]>9999)return EU;const s=Math.round((Date.UTC(p[0],p[1]-1,p[2])-D0)/864e5);return s!==s||s<61||s>2958465?EU:s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)}
function side(a,l){if(a.length<1||a.length>2)return EV;const t=T(ev(a[0]));if(E(t))return t;const n=a.length>1?Z(a[1]):1;if(E(n))return n;if(n<0)return EV;return l?t.slice(0,n):n===0?'':t.slice(-n)}
function part(a,k){if(a.length!==1)return EV;let n=N(ev(a[0]));if(E(n))return n;n=Math.floor(n);if(n<61||n>2958465)return EU;const d=new Date(D0+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]}
function ev(n){const k=n[0]
if(k==='l')return n[1]
if(k==='R')return n[5]?V(n[1],n[2]):EV
if(k==='x')return EN
if(k==='u'){const v=ev(n[2]);if(n[1]==='+')return v;const x=N(v);return E(x)?x:n[1]==='%'?x/100:x===0?0:-x}
if(k==='c'){const f=H[n[1]];return f?f(n[2]):EN}
return bn(n[1],ev(n[2]),ev(n[3]))}
function bn(op,a,b){
if(op==='&'){const s=T(a);if(E(s))return s;const t=T(b);return E(t)?t:s+t}
if('=<>'.includes(op[0])){if(E(a))return a;if(E(b))return b;const o=R(a,b);return{'=':o===0,'<>':o!==0,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}
const x=N(a),y=N(b);if(E(x))return x;if(E(y))return y
if(op==='/')return y===0?ED:F(x/y)
if(op==='^'){if(x===0&&y===0)return EU;if(x===0&&y<0)return ED;const p=Math.pow(x,y);return p!==p?EU:F(p)}
return F({'+':x+y,'-':x-y,'*':x*y}[op])}
const fmt=v=>E(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):''+v
return fr.map(x=>x.ref+'\t'+fmt(V(x.c,x.r))+'\n').join('')}
for(const id of readdirSync(I)){const d=O+'/'+id;mkdirSync(d,{recursive:true});writeFileSync(d+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
