import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const VL='#VALUE!',DV='#DIV/0!',RF='#REF!',NM='#NAME?',NA='#N/A',NN='#NUM!';
const TH=c=>{throw{E:c}};
let m;
const tn=v=>v==null?0:v===+v?v:v===!!v?+v:(m=/^\s*([+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?)(%?)\s*$/.exec(v))?+m[1]*(m[4]?.01:1):TH(VL);
const tt=v=>v==null?'':''+v===v?v:v===!!v?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const tb=v=>v==null?false:v===!!v?v:v===+v?v!==0:(v=v.toLowerCase())=='true'?true:v=='false'?false:TH(VL);
const ti=v=>tn(v)|0;
function*rc(g){for(let r=g[1];r<=g[3];r++)for(let c=g[0];c<=g[2];c++)yield c*1000+r}
const OPS=['<>=<=','&','+-','*/','^'];
const RR=q=>(q=/^\$?([a-z])\$?(\d+)$/i.exec(q))&&(q[1].charCodeAt(0)%32-1)*1000+ +q[2];
const parse=f=>{
let T=f.match(/"(?:[^"]|"")*"|\$?[a-z]+\$?\d*|\d*\.?\d+|<>|<=|>=|[(),&+*/^%:=<>-]/gi)||[],i=0;
const prim=()=>{
const q=T[i++]||'';
if(q[0]=='"')return['s',q.slice(1,-1).replace(/""/g,'"')];
if(+q==q&&q)return+q;
if(q=='('){const e=ex(0);T[i++];return['p',e]}
const v=RR(q);
if(v){
if(T[i]==':'){T[i++];const x=RR(T[i++]),p=v/1000|0,b=v%1000,c=x/1000|0,d=x%1000;return['g',p<c?p:c,b<d?b:d,p<c?c:p,b<d?d:b]}
return['r',v];
}
if(q=='TRUE'||q=='FALSE')return q=='TRUE';
if(T[i]=='('){
T[i++];
const A=[];
for(;T[i]!=')';T[i++]){A.push(ex(0));if(T[i]!=',')break}
T[i++];
return['c',q.toUpperCase(),A];
}
return{E:NM};
};
const un=()=>{
if(T[i]=='-'||T[i]==='+'){const c=T[i++];return['u',c,un()]}
let e=prim();
while(T[i]=='%'){T[i++];e=['u','%',e]}
return e;
};
const ex=l=>{
if(l>4)return un();
let e=ex(l+1);
while(OPS[l].includes(T[i])){const o=T[i++];e=['o',o,e,ex(l+1)]}
return e;
};
return ex(0);
};
let P;
const bc=(v,o)=>v==null?(o===+o?0:o===!!o?false:''):v;
const cmpv=(a,b)=>{
a=bc(a,b);b=bc(b,a);
const x=typeof a,y=typeof b;
if(x!=y)return x=='number'||x=='string'&&y=='boolean'?-1:1;
x=='string'&&(a=a.toLowerCase(),b=b.toLowerCase());
return a<b?-1:a>b?1:0;
};
const val=i=>{
if(!(i in P))return null;
const f=P[i];
if(!Array.isArray(f))return f;
try{return P[i]=ev(f)}catch(e){return P[i]=e}
};
const cell=i=>{const v=val(i);if(v&&v.E)throw v;return v};
const arith=(o,a,b)=>{
a=tn(a);b=tn(b);
const r=o=='/'?b==0?TH(DV):a/b:o=='^'?!a&&!b?TH(NN):!a&&b<0?TH(DV):isNaN(a**b)?TH(NN):a**b:o=='*'?a*b:o=='-'?a-b:a+b;
isFinite(r)||TH(NN);
return r;
};
const lookup=(v,A,ty)=>{
let b=-1;
for(let i=0;i<A.length;i++){
const c=A[i];
if(c==null||c.E||typeof c!=typeof v)continue;
const k=cmpv(c,v);
if(!ty&&!k)return i;
if(ty*k>0)break;
ty&&(b=i);
}
return b;
};
const RA=a=>'rg'.includes(a[0])?(a[0]=='r'?[a[1]/1000|0,a[1]%1000,a[1]/1000|0,a[1]%1000]:a.slice(1)):TH(VL);
const it=(A,f,c,r=cell)=>{A.forEach(a=>{if(a[0]=='r')f(r(a[1]),1);else if(a[0]=='g')for(const i of rc(a.slice(1)))f(r(i),1);else f(c?c(ev(a)):ev(a),0)})};
const agg=(A,md)=>{
let s=0,n=0,lo=1/0,hi=-1/0;
it(A,v=>{if(v===+v){s+=v;n++;if(v<lo)lo=v;if(v>hi)hi=v}},tn);
if(!md)return isFinite(s)?s:TH(NN);
if(md<2)return n?isFinite(s)?s/n:TH(NN):TH(DV);
return n?(md==2?lo:hi):0;
};
const txt=(A,l)=>{
const n=A.length;
!n|n>2&&TH(VL);
const t=tt(ev(A[0])),k=n>1?ti(ev(A[1])):1;
k<0&&TH(VL);
return t.slice(l?0:-k||1/0,l?k:1/0);
};
const ymd=(A,w)=>{
A.length==1||TH(VL);
let s=tn(ev(A[0]));
s|=0;
s<61|s>2958465&&TH(NN);
const d=new Date((s-25569)*864e5);
return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][w];
};
const VM=A=>{
const n=A.length;
n<2|n>4&&TH(VL);
return[n,ev(A[0])??TH(NA),RA(A[1])];
};
const FN={
SUM:A=>agg(A,0),AVERAGE:A=>agg(A,1),MIN:A=>agg(A,2),MAX:A=>agg(A,3),
COUNT:A=>{
let k=0;
it(A,(v,rf)=>{if(rf)v===+v&&k++;else if(''+v===v){try{tn(v);k++}catch{}}else(v===+v||v===!!v)&&k++},0,val,a=>{try{return ev(a)}catch(e){return e}});
return k;
},
CONCAT:A=>{
let o='';
it(A,v=>o+=tt(v));
return o;
},
IF:A=>{
const n=A.length;
n<2|n>3&&TH(VL);
return tb(ev(A[0]))?ev(A[1]):n>2&&ev(A[2]);
},
VLOOKUP:A=>{
const[n,v,[a,b,c,d]]=VM(A),col=ti(ev(A[2])),ap=n<4||tb(ev(A[3]));
col<1&&TH(VL);
a+col-1>c&&TH(RF);
const f=[...rc([a,b,a,d])].map(val);
const p=lookup(v,f,+ap);
p<0&&TH(NA);
return cell((a+col-1)*1000+b+p);
},
INDEX:A=>{
const n=A.length;
n<2|n>3&&TH(VL);
const[p,q,u,s]=RA(A[0]),w=u-p+1,h=s-q+1;
let r,c;
if(n==2){const x=ti(ev(A[1]));r=h>1?x:1;c=h>1?1:x}
else{r=ti(ev(A[1]));c=ti(ev(A[2]))}
r<1|c<1&&TH(VL);
r>h|c>w&&TH(RF);
return cell((p+c-1)*1000+q+r-1);
},
MATCH:A=>{
const[n,v,g]=VM(A),t=n>2?ti(ev(A[2])):1;
g[3]>g[1]&&g[2]>g[0]&&TH(NA);
const L=[...rc(g)].map(val);
const p=lookup(v,L,Math.sign(t));
p<0&&TH(NA);
return p+1;
},
LEFT:A=>txt(A,1),RIGHT:A=>txt(A,0),
LEN:A=>{A.length==1||TH(VL);return tt(ev(A[0])).length},
DATE:A=>{
const[y,mo,d]=A.map(a=>ti(ev(a)));
y<1900|y>9999&&TH(NN);
const s=Date.UTC(y,mo-1,d)/864e5+25569;
s<61|s>2958465&&TH(NN);
return s;
},
YEAR:A=>ymd(A,0),MONTH:A=>ymd(A,1),DAY:A=>ymd(A,2)
};
const ev=n=>{
if(n===+n||n===!!n)return n;
n.E&&TH(n.E);
const t=n[0];
if('spr'.includes(t))return t=='s'?n[1]:t=='p'?ev(n[1]):cell(n[1]);
if(t=='u'){const v=tn(ev(n[2]));return n[1]=='-'?-v:n[1]=='%'?v/100:v}
if(t=='o'){
const o=n[1],a=ev(n[2]),b=ev(n[3]),k=cmpv(a,b);
return o=='&'?tt(a)+tt(b):o=='='?k==0:o=='<>'?k!=0:o=='<'?k<0:o=='>'?k>0:o=='<='?k<=0:o=='>='?k>=0:arith(o,a,b);
}
return(FN[n[1]]||TH(NM))(n[2]);
};
for(const id of fs.readdirSync(I)){
P={};
const order=[];
for(const ln of fs.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n')){
if(!ln)continue;
const[rf,ct]=ln.split('\t'),idx=RR(rf);
P[idx]=ct[0]=='='?(order.push([rf,idx]),parse(ct.slice(1))):ct=='TRUE'?true:ct=='FALSE'?false:ct[0]=="'"?ct.slice(1):/^-?[\d.]+$/.test(ct)?+ct:ct;
}
const each=(n,f)=>{if(!Array.isArray(n))return;if(n[0]=='r')f(n[1]);else if(n[0]=='g')for(const i of rc(n.slice(1)))f(i);else n.forEach(c=>each(c,f))};
const cyc=s=>{const v={},q=[s];for(;q.length;){const x=q.pop();let h=0;each(P[x],y=>{if(y==s)h=1;else if(!v[y]){v[y]=1;q.push(y)}});if(h)return 1}return 0};
for(const k in P)if(cyc(k))P[k]={E:'#CIRC!'};
let o='';
for(const[rf,idx]of order){const v=val(idx);o+=rf+'\t'+(v==null?'0':v&&v.E?v.E:v===!!v?(v?'TRUE':'FALSE'):v===+v?''+v:'"'+v+'"')+'\n'}
fs.mkdirSync(O+'/'+id,{recursive:true});
fs.writeFileSync(O+'/'+id+'/values.txt',o);
}
