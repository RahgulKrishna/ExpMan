(()=>{
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS=['Food','Transport','Shopping','Bills','Home','Health','Fun','Other'];
const ICATS=['Salary','Business','Freelance','Rental','Gift','Refund','Interest','Other income'];
const IC={Food:'M4 11h16a8 8 0 01-16 0zM9 7.5c0-1 1-1.5 1-2.5M14 7.5c0-1 1-1.5 1-2.5',Transport:'M5 16v-5l2-4h10l2 4v5M4 16h16M6 16v2M18 16v2M5 11h14',Bills:'M13 3L6 13h5l-1 8 7-10h-5l1-8z',Shopping:'M6 8h12l-1 12H7L6 8zM9 8V6a3 3 0 016 0v2',Home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',Health:'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',Fun:'M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14 7v10',Other:'M6 12h.01M12 12h.01M18 12h.01',
  Salary:'M3 7h18v10H3zM7 12h.01M17 12h.01M12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z',Business:'M4 8h16v11H4zM9 8V5h6v3M4 13h16',Freelance:'M4 17l5-5 3 3 8-8M15 7h5v5',Rental:'M4 11a4 4 0 108 0 4 4 0 00-8 0zM12 11h9M17 11v3M20 11v2',Gift:'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',Refund:'M4 12a8 8 0 108-8H8M11 1L8 4l3 3',Interest:'M19 5L5 19M7 9a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z','Other income':'M12 5v14M5 12h14'};
/* [setting value, label, speech-recognition locale] */
const LANGS=[['auto','Auto · any language',''],['en-IN','English','en-IN'],['ta','தமிழ்','ta-IN'],['hi','हिन्दी','hi-IN'],['te','తెలుగు','te-IN'],['ml','മലയാളം','ml-IN'],['kn','ಕನ್ನಡ','kn-IN'],['mr','मराठी','mr-IN'],['bn','বাংলা','bn-IN'],['gu','ગુજરાતી','gu-IN'],['pa','ਪੰਜਾਬੀ','pa-IN'],['ur','اردو','ur-PK'],['es','Español','es-ES'],['fr','Français','fr-FR'],['de','Deutsch','de-DE'],['ar','العربية','ar-SA'],['id','Bahasa Indonesia','id-ID'],['zh','中文','zh-CN']];
const CURS=['INR','USD','EUR','GBP','CAD','AUD','NZD','AED','SAR','QAR','SGD','JPY','CNY','PKR','BDT','LKR','NPR','ZAR','NGN','KES','PHP','MYR','IDR','THB','BRL','MXN','CHF'];
const REG={IN:'INR',US:'USD',GB:'GBP',CA:'CAD',AU:'AUD',NZ:'NZD',AE:'AED',SA:'SAR',QA:'QAR',SG:'SGD',JP:'JPY',CN:'CNY',PK:'PKR',BD:'BDT',LK:'LKR',NP:'NPR',ZA:'ZAR',NG:'NGN',KE:'KES',PH:'PHP',MY:'MYR',ID:'IDR',TH:'THB',BR:'BRL',MX:'MXN',CH:'CHF'};
const EUR=['DE','FR','ES','IT','NL','BE','AT','IE','PT','FI','GR','SK','SI','LU','LT','LV','EE','MT','CY','HR'];
const region=((navigator.language||'en-US').split('-')[1]||'').toUpperCase();
const india=(()=>{try{return/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)}catch(e){return false}})();
const defCur=india?'INR':REG[region]||(EUR.includes(region)?'EUR':'USD');
const NA=window.NativeApp||null; /* the Android app; null in a browser (native.js) */
const LSK='expense-manager.v1',UIK='expense-manager.ui';

const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>ymd(new Date());
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return ymd(d)};
const CM=()=>today().slice(0,7);
const shift=(k,n)=>{const[y,m]=k.split('-').map(Number);const d=new Date(y,m-1+n,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
const mDate=k=>{const[y,m]=k.split('-').map(Number);return new Date(y,m-1,1)};
const mName=k=>mDate(k).toLocaleDateString('en-IN',{month:'long'});
const mShort=k=>mDate(k).toLocaleDateString('en-IN',{month:'short'});
const mLabel=k=>k.slice(0,4)===CM().slice(0,4)?mName(k):mName(k)+' '+k.slice(0,4);
const dim=k=>{const[y,m]=k.split('-').map(Number);return new Date(y,m,0).getDate()};
const dayOf=k=>{const c=CM();return k<c?dim(k):k>c?0:+today().slice(8)};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const sum=a=>a.reduce((s,e)=>s+e.amount,0);
const r2=v=>Math.round(v*100)/100;
const okDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=(parse(s)-new Date())/864e5;return d<1&&d>-800};
const ord=n=>n+(n%100>10&&n%100<14?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'));
const dayLabel=s=>{if(s===today())return'Today';if(s===daysAgo(1))return'Yesterday';return parse(s).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'short'})};
const dShort=s=>parse(s).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const errMsg=e=>({invalid_argument:'You can’t save changes on this page.',quota_exceeded:'Storage is full. Delete some old entries first.',resource_exhausted:'Too many changes at once. Try again in a moment.'}[e&&e.code]||'Couldn’t save. Check your connection and try again.');
const ico=(c,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[c]||IC.Other}"/></svg>`;
/* each category has its own quiet colour; one the person made gets the next free one by its name */
const HUE={Food:28,Transport:212,Shopping:328,Bills:48,Home:168,Health:0,Fun:272,Salary:145,Business:200,Freelance:260,Rental:35,Gift:320,Refund:185,Interest:60};
const hueOf=c=>{if(c==='Other'||c==='Other income')return[40,6];let u=HUE[c];if(u===undefined){let n=7;for(const x of c)n=(n*31+x.codePointAt(0))>>>0;u=[96,190,300,72,240,14,130,345][n%8]}return[u,48]};
const colOf=c=>{const[u,s]=hueOf(c);return`hsl(${u} ${s}% 54%)`};
const tint=c=>{const[u,s]=hueOf(c);return`style="--h:${u};--s:${s}%"`};
const tag=c=>`<span class="tag" ${tint(c)}>${esc(catText(c))}</span>`;
const catText=c=>c==='Other income'?'From others':c;
/* the short list to pick from; voice still knows the rest (Refund, Interest and so on) */
const IPICK=['Salary','Business','Other income'];
const catsFor=(kind,cur,every)=>{const own=S().cats[kind==='income'?'income':'expense'],base=kind==='income'?(every?ICATS:IPICK):CATS,l=[...base.slice(0,-1),...own,base[base.length-1]];if(cur&&!l.includes(cur))l.splice(-1,0,cur);return l};
const UPD=up=>`<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${up?'M5 15l7-7 7 7':'M5 9l7 7 7-7'}"/></svg>`;
const PEN='<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>';
const CHEV='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const XS='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const PERSON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>';
const PLUSI='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const MICI='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M5 10v4M9.7 5v14M14.3 8v8M19 10.5v3"/></svg>';
const EYE='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',EYEX='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l16 16M9.5 5.8A10 10 0 0112 5.5c6.4 0 10 6.5 10 6.5a17 17 0 01-3 3.6M6 7.6A17 17 0 002 12s3.6 6.5 10 6.5a10 10 0 004-.8"/></svg>';
const guil=(rx,ry,cls,op)=>`<g class="${cls}" stroke-opacity="${op}" stroke-width=".8">${Array.from({length:12},(_,i)=>`<ellipse rx="${rx}" ry="${ry}" transform="rotate(${i*15})"/>`).join('')}</g>`;

/* the colour of the liquid: [light, strong, the same as numbers, what turns the blue drop into it] */
const COLOURS={blue:['#7cc4ff','#0a6cff','110 190 255','none'],orange:['#ffb27a','#e8590c','255 160 100','hue-rotate(172deg) saturate(1.4)'],green:['#7ee0b0','#0a9a5a','90 210 150','hue-rotate(-65deg)'],purple:['#c4a8ff','#7c4dff','170 140 255','hue-rotate(50deg)']};
const DROPS={sky:'none',sunset:'hue-rotate(165deg) saturate(1.4)',mint:'hue-rotate(-60deg)',silver:'saturate(0) brightness(1.1)'};
/* ---------- data ---------- */
const DEF={currency:defCur,budget:0/* no longer shown; kept so old backups stay whole */,name:'',salary:0,payday:1,remind:true,remindAt:'21:00',theme:'auto',lang:'auto',cats:{expense:[],income:[]},opening:null,colour:'blue',drop:'auto',owe:[]};
function normSet(v){
  v=v||{};const o={...DEF};
  if(typeof v.currency==='string'&&/^[A-Z]{3}$/.test(v.currency))o.currency=v.currency;
  o.budget=+v.budget>0?r2(+v.budget):0;o.salary=+v.salary>0?r2(+v.salary):0;
  o.payday=Math.min(31,Math.max(1,Math.round(+v.payday)||1));
  o.name=typeof v.name==='string'?v.name.slice(0,40):'';
  o.remind=v.remind!==false;o.remindAt=/^\d\d:\d\d$/.test(v.remindAt)?v.remindAt:'21:00';
  o.theme=['auto','light','dark'].includes(v.theme)?v.theme:'auto';
  o.lang=LANGS.some(l=>l[0]===v.lang)?v.lang:'auto';
  o.opening=typeof v.opening==='number'&&isFinite(v.opening)?r2(v.opening):null;
  o.colour=COLOURS[v.colour]?v.colour:'blue';o.drop=v.drop==='auto'||DROPS[v.drop]?v.drop:'auto';
  o.owe=(Array.isArray(v.owe)?v.owe:[]).filter(x=>x&&typeof x.id==='string'&&typeof x.who==='string'&&x.who.trim()&&typeof x.amount==='number'&&isFinite(x.amount)&&x.amount&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)).slice(-1000).map(x=>({id:x.id.slice(0,80),who:x.who.trim().slice(0,30),amount:r2(x.amount),date:x.date,at:+x.at||0}));
  const own=(l,base)=>[...new Set((Array.isArray(l)?l:[]).filter(c=>typeof c==='string').map(c=>c.trim().slice(0,24)).filter(c=>c&&!base.includes(c)))].slice(0,30);
  o.cats={expense:own(v.cats&&v.cats.expense,CATS),income:own(v.cats&&v.cats.income,ICATS)};
  return o;
}
function clean(id,v){
  if(!v||typeof v.amount!=='number'||!isFinite(v.amount)||!(v.amount>0)||typeof v.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.date))return null;
  const kind=v.kind==='income'?'income':'expense',list=kind==='income'?ICATS:CATS;
  return{id,kind,amount:r2(v.amount),date:v.date,note:typeof v.note==='string'?v.note.slice(0,80):'',cat:typeof v.cat==='string'&&v.cat.trim()?v.cat.trim().slice(0,24):list[list.length-1],repeat:!!v.repeat,at:+v.at||0};
}
const REAL={items:new Map(),settings:{...DEF}};
let DEMO=null,ready=false,status='',syncMsg='Connecting…';
const data=()=>DEMO||REAL,S=()=>data().settings;
const all=()=>[...data().items.values()];
const ofMonth=k=>all().filter(e=>e.date.startsWith(k));
const exp=a=>a.filter(e=>e.kind!=='income'),inc=a=>a.filter(e=>e.kind==='income');
function mstats(k,upto){
  const a=ofMonth(k).filter(e=>!upto||+e.date.slice(8)<=upto),E=exp(a),I=inc(a);
  return{a,E,I,spent:sum(E),income:sum(I),n:a.length};
}
const ui=(()=>{try{return JSON.parse(localStorage.getItem(UIK)||'{}')||{}}catch(e){return{}}})();
const saveUi=()=>{try{localStorage.setItem(UIK,JSON.stringify(ui))}catch(e){}};

/* money */
let NF={};
function nf(){
  const c=S().currency;
  if(NF.c!==c){
    const loc=c==='INR'?'en-IN':undefined;
    const mk=(st,n)=>{const o={style:st,minimumFractionDigits:n,maximumFractionDigits:n};if(st==='currency'){o.currency=c;o.currencyDisplay='narrowSymbol'}try{return new Intl.NumberFormat(loc,o)}catch(e){return new Intl.NumberFormat(loc,{...o,currency:'USD'})}};
    NF={c,m0:mk('currency',0),m2:mk('currency',2),n0:mk('decimal',0),n2:mk('decimal',2),sym:c};
    try{NF.sym=NF.m0.formatToParts(0).find(p=>p.type==='currency').value}catch(e){}
  }
  return NF;
}
const money=v=>{v=r2(+v||0);const f=nf();return(Number.isInteger(v)?f.m0:f.m2).format(v)};
const num=v=>{v=r2(Math.abs(+v||0));const f=nf();return(Number.isInteger(v)?f.n0:f.n2).format(v)};
const amt=(v,cls='')=>`<span class="amt ${cls}"><span class="c">${esc(nf().sym)}</span><span class="d">${esc(num(v))}</span></span>`;
const kfmt=v=>(v>=1e5&&S().currency==='INR'?(v/1e5).toFixed(v>=1e6?0:1)+'L':v>=1000?(v/1000).toFixed(v>=1e5?0:1)+'k':String(Math.round(v))).replace('.0','');

/* monthly bills: entries marked "repeat every month" */
const rkey=e=>e.kind+'|'+e.note.trim().toLowerCase()+'|'+e.cat;
const hsh=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
function repeatsDue(k){
  const latest=new Map(),lo=shift(k,-12);
  for(const e of all()){const m=e.date.slice(0,7);if(m>=k||m<lo)continue;const key=rkey(e),l=latest.get(key);if(!l||e.date>l.date||(e.date===l.date&&e.at>l.at))latest.set(key,e)}
  const have=new Set(ofMonth(k).map(rkey));
  return[...latest.entries()].filter(([key,e])=>e.repeat&&!have.has(key)).map(([key,e])=>({key,e,day:Math.min(+e.date.slice(8),dim(k))}));
}

/* ---------- storage ---------- */
async function local(){
  /* a web view writes localStorage to disk seconds later, so the phone also keeps a copy at once; the newer one counts */
  const read=f=>{try{return JSON.parse(f()||'null')}catch(e){return null}};
  let d=read(()=>localStorage.getItem(LSK));const kept=NA&&read(NA.kept);if(kept&&(kept.saved||0)>(d&&d.saved||0))d=kept;
  d=d||{};REAL.items=new Map();
  for(const[k,v]of Object.entries(d.items||{})){const c=clean(k,v);if(c)REAL.items.set(k,c)}
  REAL.settings=normSet(d.settings);ready=true;
  let saved=d.saved||0;
  const save=()=>{saved=Math.max(Date.now(),saved+1);const j=JSON.stringify({saved,items:Object.fromEntries([...REAL.items].map(([k,{id,...r}])=>[k,r])),settings:REAL.settings});try{localStorage.setItem(LSK,j)}catch(e){}if(NA)NA.keep(j)};
  return{mode:'local',put:async(id,r)=>{const c=clean(id,r);if(c)REAL.items.set(id,c);save();render()},del:async id=>{REAL.items.delete(id);save();render()},
    putMany:async l=>{for(const[id,r]of l){const c=clean(id,r);if(c)REAL.items.set(id,c)}save();render()},delMany:async ids=>{for(const id of ids)REAL.items.delete(id);save();render()},saveSettings:async s=>{REAL.settings=s;save()}};
}
async function cloud(){
  if(!(window.claude&&window.claude.use))return null;
  const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
  if(!db||!user)return null;
  const uid=await user.id();if(!uid)return null;
  const base='data/users/'+uid,col=db.doc(base+'/app').collection('expenses'),sdoc=db.doc(base+'/settings');
  const timer=setTimeout(()=>{if(!ready){ready=true;status='Can’t reach your saved entries yet. Still trying…';render()}},10000);
  col.onSnapshot(snap=>{
    const m=new Map();for(const d of snap.docs){const c=clean(d.id,d.data());if(c)m.set(d.id,c)}
    REAL.items=m;if(!snap.metadata.fromCache){ready=true;status='';clearTimeout(timer)}
    render();
  },()=>{clearTimeout(timer);ready=true;status='Couldn’t load your saved entries. Reopen the page to try again.';render()});
  sdoc.onSnapshot(s=>{if(s.exists){REAL.settings=normSet(s.data());applyTheme();render()}},()=>{});
  let chain=Promise.resolve();
  return{mode:'cloud',put:(id,r)=>col.doc(id).set(r),del:id=>col.doc(id).delete(),saveSettings:s=>(chain=chain.catch(()=>{}).then(()=>sdoc.set(s)))};
}
const storeP=(async()=>{
  let s=null;try{s=await cloud()}catch(e){s=null}
  if(!s)s=await local();
  syncMsg=s.mode==='cloud'?'Saved privately to your Claude account. Open this page on any device to see the same entries.':NA?'Saved only on this phone.':'Saved in this browser only, on this device.';
  applyTheme();render();return s;
})();
async function put(id,rec){if(DEMO){const c=clean(id,rec);if(c)DEMO.items.set(id,c);render();return}const s=await storeP;await s.put(id,rec)}
async function del(id){if(DEMO){DEMO.items.delete(id);render();return}const s=await storeP;await s.del(id)}
async function saveSet(n){
  n=normSet(n);
  if(DEMO){DEMO.settings=n;applyTheme();render();return}
  REAL.settings=n;applyTheme();render();
  const s=await storeP;try{await s.saveSettings(n)}catch(e){toast(errMsg(e))}
}
/* many at once (restore): one save instead of one for each entry */
async function putMany(l){const s=await storeP;if(s.putMany)return s.putMany(l);await Promise.all(l.map(([id,r])=>s.put(id,r)))}
async function delMany(ids){const s=await storeP;if(s.delMany)return s.delMany(ids);await Promise.all(ids.map(id=>s.del(id)))}
const recOf=e=>({kind:e.kind,amount:e.amount,note:e.note,cat:e.cat,date:e.date,repeat:!!e.repeat,at:e.at||Date.now()});
const nightMq=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){const t=S().theme;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.dataset.theme=t;
  /* the browser's bar at the top: a look chosen here wins over the phone's */
  document.querySelectorAll('meta[name=theme-color]').forEach((m,i)=>{m.content=(t==='auto'?i:t==='dark')?'#000000':'#f4f4f2'});
  if(NA)NA.theme(t==='dark'||t==='auto'&&nightMq.matches);
  const c=COLOURS[S().colour]||COLOURS.blue,st=document.documentElement.style;['--l1','--l2','--lc'].forEach((k,i)=>st.setProperty(k,c[i]));st.setProperty('--df',DROPS[S().drop]||c[3])}

/* ---------- sample data ---------- */
function makeDemo(){
  let s=20261216;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const R=(a,b)=>Math.round(a+rnd()*(b-a)),pick=a=>a[Math.floor(rnd()*a.length)];
  const items=new Map();let n=0;const t=today(),cm=CM();
  for(let back=5;back>=0;back--){
    const k=shift(cm,-back),last=back?dim(k):+t.slice(8),D=x=>k+'-'+pad(x);
    const add=(day,amount,note,cat,kind='expense',repeat=false)=>{if(day>last)return;const id='demo'+(n++);items.set(id,{id,kind,amount:r2(amount),note,cat,date:D(day),repeat,at:n})};
    add(1,50000,'Salary','Salary','income',true);
    if(rnd()<.45)add(R(12,26),R(3,9)*1000,'Freelance project','Freelance','income');
    add(2,9000,'Rent','Home','expense',true);add(5,R(1150,1700),'Electricity bill','Bills');add(8,299,'Phone recharge','Bills','expense',true);add(10,799,'Broadband','Bills','expense',true);add(12,199,'Netflix','Fun','expense',true);
    for(let d=1;d<=dim(k);d++){
      if(rnd()<.5)add(d,R(10,22)*10,'Lunch','Food');
      if(rnd()<.3)add(d,R(4,12)*10,pick(['Coffee','Tea and snacks']),'Food');
      if(rnd()<.09)add(d,R(30,80)*10,'Dinner out','Food');
      if(d%7===3)add(d,R(50,110)*10,'Groceries','Food');
      if(rnd()<.4)add(d,R(4,14)*10,'Auto','Transport');
      if(rnd()<.2)add(d,R(3,6)*10,'Metro','Transport');
      if(rnd()<.05)add(d,R(18,40)*10,'Uber','Transport');
    }
    for(let i=R(1,2);i>0;i--)add(R(3,27),R(5,25)*100,pick(['Clothes','Shoes','Amazon order','Gift']),'Shopping');
    if(rnd()<.5)add(R(3,25),R(2,9)*100,'Medicines','Health');
    if(rnd()<.6)add(R(5,26),R(30,70)*10,'Movie','Fun');
    if(back===1)add(9,6400,'Festival shopping','Shopping');
  }
  if(+t.slice(8)>=1){const id1='demo'+(n++),id2='demo'+(n++);items.set(id1,{id:id1,kind:'expense',amount:180,note:'Lunch',cat:'Food',date:t,repeat:false,at:n});items.set(id2,{id:id2,kind:'expense',amount:60,note:'Auto',cat:'Transport',date:t,repeat:false,at:n+1})}
  return{items,settings:normSet({name:'Rahul',budget:30000,salary:50000,payday:1,currency:'INR',theme:S().theme,lang:S().lang,cats:S().cats,opening:-150000,colour:S().colour,drop:S().drop,owe:[{id:'o1',who:'Ravi',amount:500,date:t,at:1},{id:'o2',who:'Priya',amount:1200,date:t,at:2},{id:'o3',who:'Kumar',amount:-250,date:t,at:3}]})};
}
function enterDemo(){DEMO=makeDemo();view=CM();applyTheme();render();toast('Showing sample data. Nothing is saved.')}
function exitDemo(){DEMO=null;view=CM();applyTheme();render()}
$('demoExit').addEventListener('click',exitDemo);

/* ---------- views ---------- */
/* a very long amount is written smaller instead of being cut off or running into the next one; all others keep their size */
const wide=e=>{const a=e.querySelector('.amt');if(a)return a.offsetWidth;const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect().width};
function shrink(l,fits){
  l=l.filter(e=>e&&e.offsetParent);if(!l.length)return;for(const e of l)e.style.fontSize='';
  for(let z=parseFloat(getComputedStyle(l[0]).fontSize);z>9&&!fits();){z=Math.max(9,z*.96);for(const e of l)e.style.fontSize=z.toFixed(1)+'px'}
}
const inside=(l,max)=>shrink(l,()=>l.every(e=>wide(e)<=max+.5));
const room=e=>{const c=getComputedStyle(e);return e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)};
function fit(){
  const Q=q=>[...document.querySelectorAll(q)];
  const card=$('sumCard');inside([$('bal')],room(card)-52); /* the eye button stands beside it */
  for(const g of Q('#sums .pc-grid')){
    /* the columns are as wide as they need: together they must fit into the card */
    const cols=[...g.children],gap=(parseFloat(getComputedStyle(g).columnGap)||0)*(cols.length-1);
    shrink([...g.querySelectorAll('b')],()=>cols.reduce((n,c)=>n+Math.max(...[...c.children].map(wide)),gap)<=g.clientWidth+1);
  }
  {const t=$('todayTot'),r=t.parentElement;shrink([...t.querySelectorAll('b')],()=>wide(t)<=r.clientWidth-$('todayH').offsetWidth-8)}
  for(const e of Q('#insBody .ibig,#cdStory .st-big'))inside([e],room(e));
  for(const g of Q('#insBody .two'))inside([...g.querySelectorAll('b')],(room(g)-12)/2);
  for(const g of Q('#cdStory .st-g'))inside([...g.querySelectorAll('b.g,b.r')],(room(g)-16)/2);
  for(const e of Q('.ctile .a'))inside([e],room(e.parentElement));
}
addEventListener('resize',fit);if(document.fonts)document.fonts.addEventListener('loadingdone',fit); /* the letters get their real width only then */
let view=CM(),tab='home',hFilter='all',hQuery='';
function render(){
  $('demo').hidden=!DEMO;
  document.querySelectorAll('[data-ml]').forEach(e=>e.textContent=mLabel(view));
  document.querySelectorAll('[data-ms]').forEach(e=>e.textContent=mShort(view)+(view.slice(0,4)===CM().slice(0,4)?'':' '+view.slice(2,4)));
  renderHome();
  if(tab==='ins')renderIns();
  if(tab==='you')renderYou();
  if($('D-his').open)renderHis();
  keepTalk();fit();
  if(!DEMO&&ready&&!status&&Date.now()-repT>5000){repT=Date.now();setTimeout(addRepeats,0)}
}

/* who owes what: a bubble for each person, the bigger the sum the bigger the bubble. Kept in the settings, never counted as spending */
const owes=()=>{const m=new Map();for(const x of S().owe){const k=x.who.toLowerCase(),v=m.get(k)||{k,who:x.who,v:0,n:0,d:x.date};v.v=r2(v.v+x.amount);v.n++;if(x.date<v.d)v.d=x.date;m.set(k,v)}return[...m.values()].filter(x=>x.v).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v))};
const oweLine=()=>{const l=owes(),a=sum(l.filter(x=>x.v>0).map(x=>({amount:x.v}))),b=-sum(l.filter(x=>x.v<0).map(x=>({amount:x.v})));return[a?`You get ${money(a)}`:'',b?`you owe ${money(b)}`:''].filter(Boolean).join(', ').replace(/^y/,'Y')||'All settled'};
let owSel='';
function bubs(l,plus){
  const mx=Math.max(1,...l.map(x=>Math.abs(x.v)));
  return l.map((x,i)=>`<button type="button" class="bub${x.v<0?' me':''}" data-ob="${esc(x.k)}" style="--w:${Math.round(76+34*Math.sqrt(Math.abs(x.v)/mx))}px;--dl:-${(i*1.3).toFixed(1)}s" aria-label="${esc(x.v>0?`${x.who} owes you ${money(x.v)}`:`You owe ${x.who} ${money(-x.v)}`)}"><span>${esc(x.who)}</span><b>${esc(money(Math.abs(x.v)))}</b><small>${x.v>0?'owes you':'you owe'}</small></button>`).join('')+(plus?'<button type="button" class="bub plus" data-act="owe" aria-label="Add someone"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>':'');
}
function renderOwe(){
  const l=owes();$('oweBox').hidden=!l.length;$('oweHome').innerHTML=l.length?bubs(l,true):'';
  if(!$('D-owe').open)return;
  const x=l.find(y=>y.k===owSel);
  $('owBody').innerHTML=x?`<p class="owen">${esc(money(Math.abs(x.v)))}</p><p class="dsub" style="margin-top:2px">${esc(x.v>0?`${x.who} owes you`:`You owe ${x.who}`)}, since ${esc(dShort(x.d))}</p><button type="button" class="pri" style="margin-top:14px" data-paid="${esc(x.k)}">${x.v>0?'Paid back':'I paid it back'}</button>`
    :l.length?`<div class="bubs" style="margin-top:14px">${bubs(l)}</div>`:'<p class="dsub">Lent someone money, or borrowed some? Write it here so nobody forgets.</p>';
}
function openOwe(k){owSel=k||'';const x=owes().find(y=>y.k===owSel);$('owWho').value=x?x.who:'';$('owAmt').value='';if(!$('D-owe').open)$('D-owe').showModal();renderOwe()}
/* a bubble bursts into small drops */
function burst(el){
  if(!el||calm())return Promise.resolve();
  const R=el.getBoundingClientRect(),[x,y]=mid(R),host=el.closest('dialog')||document.body;
  for(let i=0;i<9;i++){const f=document.createElement('div'),a=i/9*6.28,q=R.width*(.75+.35*(i%3)/2);f.className='fly';host.append(f);
    f.animate([{transform:`translate(${x}px,${y}px) scale(.16)`},{transform:`translate(${x+q*Math.cos(a)}px,${y+q*Math.sin(a)+18}px) scale(.02)`}],{duration:520,easing:'cubic-bezier(.1,.7,.3,1)',fill:'forwards'}).finished.catch(()=>{}).then(()=>f.remove())}
  return el.animate([{transform:'none',opacity:1},{transform:'scale(1.16)',opacity:1,offset:.5},{transform:'scale(1.3)',opacity:0}],{duration:240,fill:'forwards'}).finished.catch(()=>{});
}
async function paidBack(k){
  const x=owes().find(y=>y.k===k),old=S().owe;if(!x)return;
  $('D-owe').close();if(tab==='home'){const b=[...document.querySelectorAll('#oweHome [data-ob]')].find(b=>b.dataset.ob===k);if(b){b.scrollIntoView({block:'nearest'});snd.wake();snd.go('save');await burst(b)}}
  await saveSet({...S(),owe:old.filter(y=>y.who.toLowerCase()!==k)});
  toast(x.v>0?`${x.who} paid you back`:`Paid back to ${x.who}`,'Undo',()=>saveSet({...S(),owe:old}));
}
$('owF').addEventListener('submit',e=>{
  e.preventDefault();const who=$('owWho').value.trim().replace(/\s+/g,' ').slice(0,30),a=r2(parseFloat($('owAmt').value.replace(/[^\d.]/g,''))||0),dir=+(e.submitter&&e.submitter.dataset.ow||1);
  if(!who){$('owWho').focus();return}if(!(a>0)){$('owAmt').focus();return}
  const old=S().owe,now=owes().find(x=>x.k===who.toLowerCase());
  saveSet({...S(),owe:[...old,{id:newId(),who:now?now.who:who[0].toUpperCase()+who.slice(1),amount:a*dir,date:today(),at:Date.now()}]});
  $('D-owe').close();toast(dir>0?`You gave ${who} ${money(a)}`:`${who} gave you ${money(a)}`,'Undo',()=>saveSet({...S(),owe:old}));
});
$('owF').querySelector('[data-ow="-1"]').type='submit';

/* balance, today, this week: which of the three cards is in front */
let sumI=0;
function goSum(n,slow=true){
  sumI=Math.max(0,Math.min(2,n));const k=$('strk');k.classList.toggle('set',slow&&!calm());k.style.setProperty('--p',sumI);
  [...k.children].forEach((c,i)=>{c.inert=i!==sumI});[...$('sdots').children].forEach((b,i)=>{if(i===sumI)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});
}
/* home: always this month */
/* everything before this month, carried over; what the person typed fills in money the app never saw */
const before=k=>{let n=0;for(const e of all())if(e.date.slice(0,7)<k)n+=e.kind==='income'?e.amount:-e.amount;return r2(n)};
const startOf=k=>{const n=before(k),o=S().opening;return o===null?Math.max(0,n):r2(o+n)};
/* the one line under the name: the most useful thing to know now */
function topLine(k,st,list){
  const p=shift(k,-1),was=sum(exp(inR(p+'-01',p+'-'+pad(Math.min(dayOf(k),dim(p)))))),pc=was?Math.round((st.spent/was-1)*100):0;
  if(pc)return`${Math.abs(pc)}% ${pc<0?'less':'more'} spent than last month`;
  return list.length?`${list.length} added today`:'Nothing added yet today';
}
/* hidden amounts are dots, never blurred numbers */
const HID='••••••',hid4=t=>ui.hide?'••••':t;
const balHTML=v=>ui.hide?HID:`${v<0?'<span class="mn">−</span>':''}${amt(Math.abs(v))}`;
const balNow=()=>{const k=CM(),m=mstats(k);return r2(startOf(k)+m.income-m.spent)};
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate;
/* something was added: a drop falls into the balance, the number runs to its new value and the new rows slide in.
   `pour.at` is the number to show at this moment, so a render in between never jumps */
let pour=null;const fresh=new Map();
function splash(was,ids,fall){
  const now=performance.now(),to=balNow(),card=$('sumCard');
  if(tab==='home')goSum(0,false);
  if(calm()||document.hidden||tab!=='home')return;
  for(const id of ids)fresh.set(id,now);
  if(was===to){renderHome();return}
  const t0=now+430,len=850,c=card.getBoundingClientRect(),x=c.left+c.width/2,y=c.top+c.height*.45;
  const me=pour={at(v){const k=Math.max(0,Math.min(1,(performance.now()-t0)/len)),q=was+(v-was)*(1-(1-k)**3);return k===1?v:Number.isInteger(was)&&Number.isInteger(v)?Math.round(q):r2(q)}};
  card.setAttribute('aria-busy','true');renderHome();
  const run=()=>{
    if(pour!==me)return;const el=$('bal'),end=performance.now()>=t0+len;if(end)pour=null;
    if(el)el.innerHTML=balHTML(end?balNow():me.at(to));
    if(end){card.removeAttribute('aria-busy');fit()}else requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
  const d=document.createElement('div');d.className='fly';document.body.append(d);
  d.animate([{transform:`translate(${fall?fall[0]:x}px,${fall?fall[1]:-60}px) scale(${fall?fall[2]:.5})`,easing:'cubic-bezier(.6,0,.9,.6)'},{transform:`translate(${x}px,${y}px) scale(.44,.58)`,opacity:1,offset:.86},{transform:`translate(${x}px,${y+8}px) scale(1.1,.06)`,opacity:0}],{duration:500,fill:'forwards'}).finished.then(()=>d.remove(),()=>d.remove());
  const p=document.createElement('div');p.className='pool';p.style.cssText=`left:${c.left}px;top:${c.top}px;width:${c.width}px;height:${c.height}px`;p.innerHTML='<i></i><i></i>';document.body.append(p);
  [...p.children].forEach((i,n)=>i.animate([{transform:'scale(.2)',opacity:n?.7:1},{transform:'scale(12)',opacity:0}],{duration:1100,delay:430+n*170,easing:'ease-out',fill:'forwards'}));
  setTimeout(()=>p.remove(),1900);
  card.animate([{transform:'none'},{transform:'scale(.975,.95)',offset:.2},{transform:'scale(1.012)',offset:.6},{transform:'none'}],{duration:480,delay:420});
}
function renderHome(){
  renderOwe();
  const s=S(),k=CM(),st=mstats(k),nm=s.name.trim(),loading=!ready&&!DEMO;
  const t=today(),list=all().filter(e=>e.date===t).sort((a,b)=>b.at-a.at),MAX=5;
  const hr=new Date().getHours(),hi=hr<5?'Good night':hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  $('hi').textContent=nm?`Hi ${nm.split(/\s+/)[0]}`:hi;
  $('hiSub').textContent=topLine(k,st,list);
  $('homeDay').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
  /* what the month began with + what came in − what went out */
  const start=startOf(k),bal=r2(start+st.income-st.spent),had=start+st.income,pc=had>0?Math.min(100,st.spent/had*100):st.spent?100:0;
  const face=(lab,hero,pc,cells)=>`<svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(140,54,'pg','.14')}</svg><button type="button" class="eye" data-hide aria-label="${ui.hide?'Show':'Hide'} the amounts">${ui.hide?EYEX:EYE}</button><p class="lab">${lab}</p>`
    +(loading?'<p class="hero sk">Loading…</p>':`${hero}<div class="split" aria-hidden="true"><i style="flex:${pc} 0 0"></i>${pc<100?`<i class="l" style="flex:${100-pc} 0 0"></i>`:''}</div><div class="pc-grid">${cells}</div>`);
  const cell=(n,v)=>`<div><span>${n}</span><b>${hid4(esc(v))}</b></div>`,cents=v=>`<p class="hero">${ui.hide?HID:amt(v)}</p>`;
  $('sumCard').innerHTML=face('Balance',`<p class="hero${bal<0&&!ui.hide?' over':''}" id="bal">${balHTML(pour?pour.at(bal):bal)}</p>`,pc,
    `<button type="button" data-act="start"><span>Starting balance${PEN}</span><b>${s.opening===null&&!start?'Set':hid4(esc(money(start)))}</b></button>`+cell(UPD(1)+'Income',money(st.income))+cell(UPD(0)+'Spent',money(st.spent)));
  /* the same card for today and for this week */
  const w0=monOf(t),day=sum(exp(list)),wE=exp(inR(w0,t)),wk7=sum(wE),lw=sum(exp(inR(addD(w0,-7),addD(w0,-1)))),wd=gap(w0,t)+1,byD={};for(const e of wE)byD[e.date]=(byD[e.date]||0)+e.amount;
  $('sumDay').innerHTML=face('Spent today',cents(day),wk7?Math.min(100,day/wk7*100):0,cell('Yesterday',money(sum(exp(inR(daysAgo(1),daysAgo(1))))))+cell('This week',money(wk7))+cell('Entries',String(list.length)));
  $('sumWeek').innerHTML=face('Spent this week',cents(wk7),lw?Math.min(100,wk7/lw*100):wk7?100:0,cell('Last week',money(lw))+cell('A day',money(Math.round(wk7/wd)))+cell('Biggest day',money(Math.max(0,...Object.values(byD)))));
  $('nudges').innerHTML=nudgeHTML();
  const tO=sum(exp(list)),tI=sum(inc(list));
  $('todayTot').innerHTML=(tI?`<b class="in"><i class="sr">Income </i>+${esc(money(tI))}</b>`:'')+(tO?`<b class="out"><i class="sr">Spent </i>−${esc(money(tO))}</b>`:'');
  $('allBtn').hidden=list.length<=MAX;$('allBtn').textContent=`See all ${list.length}`;
  if(loading){$('todayList').innerHTML='<p class="empty">Loading your entries…</p>';return}
  if(status&&!DEMO){$('todayList').innerHTML=`<p class="empty">${esc(status)}</p>`;return}
  if(!list.length){
    const now=new Date(),late=s.remind&&pad(now.getHours())+':'+pad(now.getMinutes())>=s.remindAt,h=(late?'l':'')+(!all().length&&!DEMO?'n':'');
    if($('todayList').firstElementChild&&$('todayList').firstElementChild.dataset.call===h)return; /* it is there: its words go on */
    $('todayList').innerHTML=`<div class="call" data-call="${h}"><span class="fly drop" aria-hidden="true"></span><b>${late?'Anything to add from today?':'What did you spend today?'}</b><span class="say" aria-hidden="true"><i>“tea 20, auto 80”</i><i>“lunch 150 yesterday”</i><i>“salary 50,000 came”</i></span><div class="go2"><button type="button" data-type="expense">${PLUSI}Add</button><button type="button" class="v" data-speak>${MICI.replace(/26/g,'19')}Voice</button></div>${h.includes('n')?'<button type="button" class="np o" style="margin-top:14px" data-act="demo">See it with sample data</button>':''}</div>`;
    return;
  }
  /* a row that was just added slides in; a later render goes on from where it was */
  const nu=id=>{const a=performance.now()-fresh.get(id);if(!(a<1500)){fresh.delete(id);return'"'}return` nu" style="--from:-${Math.round(a)}ms"`};
  $('todayList').innerHTML=list.slice(0,MAX).map(e=>swipe(e,`<button type="button" class="tl${nu(e.id)} data-edit="${esc(e.id)}"><b>${esc(e.note||e.cat)}</b>${e.repeat?'<i class="rep">monthly</i>':''}${tag(e.cat)}${lineAmt(e)}</button>`)).join('');
}
/* a row that a finger can pull: left takes it out, right adds it again */
const swipe=(e,row)=>`<div class="sw" data-id="${esc(e.id)}"><span class="swu" aria-hidden="true"><span class="a">+ Again</span><span class="x">Delete</span></span>${row}</div>`;
const lineAmt=e=>`<span class="ra${e.kind==='income'?' inc':''}">${e.kind==='income'?'+':''}${esc(money(e.amount))}</span>`;
function rowHTML(e){
  const isI=e.kind==='income';
  return`<button type="button" class="row" data-edit="${esc(e.id)}"><i class="cdot" style="background:${colOf(e.cat)}"></i><span class="rn">${esc(e.note||e.cat)}</span><span class="sr">${isI?'Income, ':''}${esc(catText(e.cat))}</span>${e.repeat?'<i class="rep">monthly</i>':''}<span class="ra${isI?' inc':''}">${isI?'+':''}${esc(money(e.amount))}</span></button>`;
}
/* things you add often, from the last 60 days */
function nudgeHTML(){
  if(!ready&&!DEMO)return'';
  const s=S(),t=today(),k=CM(),out=[],dis=ui.dis||{};
  if(s.salary>0&&+t.slice(8)>=s.payday&&!inc(ofMonth(k)).some(e=>e.cat==='Salary')&&dis.salary!==k)out.push(['salary',`Got your ${mName(k)} salary?`,`Add ${money(s.salary)} as income.`,[['salary','Add']]]);
  const pk=shift(k,-1);
  if(+t.slice(8)<=7&&ofMonth(pk).length&&dis.card!==pk)out.push(['card',`Your ${mName(pk)} card is ready`,'See how the month went.',[['card:m:'+pk,'Open']]]);
  const yr=t.slice(5)>='12-20'?t.slice(0,4):t.slice(5)<='01-15'?String(+t.slice(0,4)-1):'';
  if(yr&&dis.year!==yr&&exp(all().filter(e=>e.date.startsWith(yr))).length>9)out.push(['year',`Your ${yr} story is ready`,'The year in a minute.',[['year:'+yr,'Play']]]);
  return out.map(([id,ti,tx,acts])=>`<div class="nudge"><p class="nt"><b>${esc(ti)}</b>${esc(tx)}</p>${acts.map(a=>`<button type="button" class="np${a[2]?' '+a[2]:''}" data-nact="${esc(a[0])}"${a[0]==='speak'?' data-speak':''}${a[0]==='type'?' data-type="expense"':''}>${esc(a[1])}</button>`).join('')}<button type="button" class="nx" data-ndis="${id}" aria-label="Dismiss">${XS}</button></div>`).join('');
}

const OPS=[1,.72,.52,.38,.27,.18,.12,.08];
/* insights: one week, month or year at a time, always set against the same days before it */
const addD=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const gap=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const monOf=s=>addD(s,-((parse(s).getDay()+6)%7));
const inR=(a,b)=>all().filter(e=>e.date>=a&&e.date<=b);
let per='month',wk=monOf(today()),hR=null,chart=null;
function insRange(){
  const t=today(),k=view,y=k.slice(0,4);let a,b,pa,pb,name,prev;
  if(per==='week'){a=wk;b=addD(wk,6);pa=addD(wk,-7);pb=addD(wk,-1);const on=t>=a&&t<=b;name=on?'This week':dShort(a)+' to '+dShort(b);prev=on?'last week':'the week before'}
  else if(per==='year'){a=y+'-01-01';b=y+'-12-31';const q=y-1;pa=q+'-01-01';pb=q+'-12-31';name=y;prev=String(q)}
  else{const q=shift(k,-1);a=k+'-01';b=k+'-'+pad(dim(k));pa=q+'-01';pb=q+'-'+pad(dim(q));name=mLabel(k);prev=mName(q)}
  const n=gap(a,b)+1,pn=gap(pa,pb)+1,cur=t>=a&&t<=b,d=t<a?0:cur?gap(a,t)+1:n;
  const du=addD(pa,Math.min(Math.max(d,1),pn)-1),vs=!cur?prev:per==='week'?(d>1?'Mon to '+WD[d-1]:'Mon')+' last week':per==='year'?`${dShort(pa)} to ${dShort(du)} ${prev}`:d>1?'1 to '+dShort(du):dShort(du);
  const L=inR(a,b),P=inR(pa,cur?addD(pa,Math.min(d,pn)-1):pb);
  return{a,b,pa,name,prev,vs,n,pn,cur,d,L,E:exp(L),I:inc(L),PE:exp(P)};
}
const byCat=E=>{const o={};for(const e of E)o[e.cat]=(o[e.cat]||0)+e.amount;return o};
const niceStep=v=>{const p=10**Math.floor(Math.log10(v));return[1,2,5,10].map(x=>x*p).find(x=>x>=v)};
/* running total as steps: flat on a day with no spending, straight up on a day with some */
function stepSVG(R){
  const m=Math.max(1,R.d),run=(E,a)=>{const v=new Array(m+1).fill(0);for(const e of E){const i=gap(a,e.date)+1;if(i<=m)v[i]+=e.amount}for(let i=1;i<=m;i++)v[i]=r2(v[i]+v[i-1]);return v};
  const A=run(R.E,R.a),B=run(R.PE,R.pa),mx=Math.max(A[m],B[m],1),st=niceStep(mx/3),top=Math.ceil(mx/st)*st,L=40,W=342;
  const X=i=>+(L+i/m*(W-L)).toFixed(1),Y=v=>+(150-v/top*138).toFixed(1);
  const path=v=>{let p=`M${L} 150`;for(let i=1;i<=m;i++)p+=`V${Y(v[i])}H${X(i)}`;return p};
  let g='';for(let v=0;v<=top+st/2;v+=st)g+=`<line x1="${L}" y1="${Y(v)}" x2="${W}" y2="${Y(v)}" class="lh"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${esc(kfmt(v))}</text>`;
  g+=`<path d="${path(B)}" fill="none" class="lg2" stroke-width="2" stroke-opacity=".55"/><path d="${path(A)}V150H${L}Z" fill="var(--sp)" opacity=".12"/><path d="${path(A)}" fill="none" stroke="var(--sp)" stroke-width="2"/><line id="chX" y1="8" y2="150" class="li" stroke-width="1" visibility="hidden"/><text x="${L}" y="170">${esc(dShort(R.a))}</text>${m>1?`<text x="${W}" y="170" text-anchor="end">${esc(R.cur?'Today':dShort(R.b))}</text>`:''}`;
  chart={A,B,m,L,W,a:R.a};
  return`<div class="cmpk"><div><span><i style="background:var(--sp)"></i>${esc(R.name)}</span><b id="chA">${esc(money(A[m]))}</b></div><div><span><i style="background:var(--grey);opacity:.6"></i>${esc(R.prev[0].toUpperCase()+R.prev.slice(1))}</span><b id="chB">${esc(money(B[m]))}</b></div><small id="chD">${R.cur?'up to today':'in total'}</small></div><svg id="chart" viewBox="0 0 342 176" role="img" aria-label="Running total of spending, ${esc(R.name)} ${esc(money(A[m]))}, ${esc(R.prev)} ${esc(money(B[m]))}${R.cur?' by the same day':''}">${g}</svg>`;
}
function chartAt(e){
  const s=e.target.closest&&e.target.closest('#chart');if(!s||!chart)return;
  const c=chart,r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*342,i=Math.min(c.m,Math.max(1,Math.ceil((x-c.L)/(c.W-c.L)*c.m))),l=$('chX'),px=c.L+(i-.5)/c.m*(c.W-c.L);
  l.setAttribute('x1',px);l.setAttribute('x2',px);l.setAttribute('visibility','visible');
  $('chA').textContent=money(c.A[i]);$('chB').textContent=money(c.B[i]);$('chD').textContent='by '+dShort(addD(c.a,i-1));
}
document.addEventListener('pointerdown',chartAt);document.addEventListener('pointermove',chartAt);
let openCat='';
/* what is inside one category, by name: the biggest first */
function catIn(R,c){
  const g=new Map(),L=R.E.filter(e=>e.cat===c);for(const e of L){const n=e.note||catText(c),k=n.toLowerCase(),v=g.get(k)||[n,0,0];v[1]+=e.amount;v[2]++;g.set(k,v)}
  return`<div class="in">${[...g.values()].sort((x,y)=>y[1]-x[1]).slice(0,5).map(([n,v,k])=>`<div class="lr2"><span>${esc(n)}</span><small>${k>1?k+' times':''}</small><b>${esc(money(v))}</b></div>`).join('')}<button type="button" class="lr2 see" data-goh="${esc(c)}"><span>All ${L.length} ${L.length===1?'entry':'entries'}</span>${CHEV}</button></div>`;
}
function expand(b){
  const c=b.dataset.exp,on=openCat!==c,R=insRange();openCat=on?c:'';
  document.querySelectorAll('#insBody .cb').forEach(x=>{const o=x.dataset.exp===openCat,box=x.nextElementSibling;x.setAttribute('aria-expanded',String(o));if(o)box.firstElementChild.innerHTML=catIn(R,c);box.classList.toggle('on',o);box.inert=!o});
}
function catBars(R){
  const now=byCat(R.E),was=byCat(R.PE),rows=Object.entries(now).sort((x,y)=>y[1]-x[1]),mx=rows[0][1],tot=sum(R.E);
  return rows.map(([c,v])=>{const o=was[c],pc=o?Math.round((v/o-1)*100):0;
    return`<button type="button" class="cb" data-exp="${esc(c)}" aria-expanded="${openCat===c}" ${tint(c)}><span class="cbt"><span>${esc(catText(c))}</span><small>${Math.round(v/tot*100)}%${pc?` · ${pc<0?'↓':'↑'}${Math.min(999,Math.abs(pc))}%`:''}</small><b>${esc(money(v))}</b></span><i style="width:${Math.max(1.5,v/mx*100).toFixed(1)}%"></i></button><div class="cbx${openCat===c?' on':''}"${openCat===c?'':' inert'}><div>${openCat===c?catIn(R,c):''}</div></div>`}).join('')+(R.PE.length?`<p class="cap">↓ less, ↑ more than ${esc(R.vs)}.</p>`:'');
}
/* plain columns: the tallest one is strong and carries its amount */
function colsSVG(vals,labs,alt){
  const mx=Math.max(...vals,1),n=vals.length,slot=342/n,bw=Math.min(24,slot*.6),hi=vals.indexOf(Math.max(...vals));let g='<line x1="0" y1="128" x2="342" y2="128" class="lh"/>';
  vals.forEach((v,i)=>{const cx=i*slot+slot/2,h=v?Math.max(3,v/mx*100):0,x=cx-bw/2,r=Math.min(4,h);
    if(h)g+=`<path d="M${x.toFixed(1)} 128v${(r-h).toFixed(1)}q0-${r} ${r}-${r}h${(bw-2*r).toFixed(1)}q${r} 0 ${r} ${r}V128z" fill="var(--sp)" opacity="${i===hi?1:.38}"><title>${esc(labs[i]+': '+money(v))}</title></path>`;
    if(n<=7?v>0:i===hi)g+=`<text x="${Math.min(322,Math.max(20,cx)).toFixed(1)}" y="${(121-h).toFixed(1)}" text-anchor="middle" class="b">${esc(n<=7?kfmt(v):money(Math.round(v)))}</text>`;
    g+=`<text x="${cx.toFixed(1)}" y="146" text-anchor="middle"${i===hi?' class="b"':''}>${esc(n>7?labs[i][0]:labs[i])}</text>`});
  return`<svg viewBox="0 0 342 150" role="img" aria-label="${esc(alt)}">${g}</svg>`;
}
const WD=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],WDL=['Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays','Sundays'];
function wdHTML(R){
  const v=new Array(7).fill(0),c=new Array(7).fill(0),i0=(parse(R.a).getDay()+6)%7;
  for(let i=0;i<R.d;i++)c[(i0+i)%7]++;
  for(const e of R.E)if(!e.repeat)v[(parse(e.date).getDay()+6)%7]+=e.amount;
  const a=v.map((x,i)=>c[i]?x/c[i]:0),hi=a.indexOf(Math.max(...a));
  return a[hi]>0?colsSVG(a.map(Math.round),WD,'Average spending on each day of the week')+`<p class="cap">You spend most on <b>${WDL[hi]}</b>, about ${esc(money(Math.round(a[hi])))} each time. Monthly bills are left out.</p>`:'';
}
/* income and spending, month by month */
function flowHTML(ks){
  const rows=ks.map(k=>({k,...mstats(k)})),mx=Math.max(...rows.map(r=>Math.max(r.income,r.spent)),1),slot=342/rows.length,bw=Math.min(16,slot*.34);
  let g='<line x1="0" y1="128" x2="342" y2="128" class="lh"/>';
  const bar=(x,v,f)=>{if(!v)return'';const h=Math.max(3,v/mx*112),r=Math.min(4,h,bw/2);return`<path d="M${x.toFixed(1)} 128v${(r-h).toFixed(1)}q0-${r} ${r}-${r}h${(bw-2*r).toFixed(1)}q${r} 0 ${r} ${r}V128z" fill="var(--${f})"/>`};
  rows.forEach((r,i)=>{const cx=i*slot+slot/2;g+=bar(cx-bw-1,r.income,'in')+bar(cx+1,r.spent,'sp')+`<text x="${cx.toFixed(1)}" y="146" text-anchor="middle"${r.k===CM()?' class="b"':''}>${esc(rows.length>7?mShort(r.k)[0]:mShort(r.k))}</text>`});
  const has=rows.filter(r=>r.n);
  return`<div class="leg"><span><i class="dot" style="background:var(--in)"></i>Income</span><span><i class="dot" style="background:var(--sp)"></i>Spent</span></div><svg viewBox="0 0 342 150" role="img" aria-label="Income and spending for each month">${g}</svg><table class="mtab"><thead><tr><th>Month</th><th>Income</th><th>Spent</th><th>Left</th></tr></thead><tbody>${has.reverse().map(r=>{const l=r2(r.income-r.spent);return`<tr><td>${esc(mShort(r.k))}</td><td>${esc(money(r.income))}</td><td>${esc(money(r.spent))}</td><td class="${l<0?'r':'g'}">${l<0?'−':''}${esc(money(Math.abs(l)))}</td></tr>`}).join('')}</tbody></table>`;
}
/* months from the one that cost most to the one that cost least */
function rankHTML(ks){
  const rows=ks.map(k=>({k,v:sum(exp(ofMonth(k)))})).filter(r=>r.v>0).sort((x,y)=>y.v-x.v);
  return rows.length<2?'':rows.map((r,i)=>`<div class="rk${i?'':' top'}"><em>${i+1}</em><span>${esc(mName(r.k))}${r.k===CM()?'<small>so far</small>':''}</span><u><i style="width:${Math.max(3,r.v/rows[0].v*100).toFixed(1)}%"></i></u><b>${esc(money(r.v))}</b></div>`).join('');
}
function miniCard(key,spent,came,left){
  const y=key[0]==='y',v=key.slice(2),n=y?v:mName(v)+' '+v.slice(0,4);
  return`<div class="mcard"><svg class="net" viewBox="-150 -150 300 300" aria-hidden="true">${guil(130,50,'pg','.16')}</svg><button type="button" class="go" data-card="${key}" aria-label="Open your ${esc(y?v:mName(v))} card"></button><div class="t"><span>${esc(n)} card</span><b>${esc(money(spent))}</b><i class="${came?left<0?'r':'':'n'}">${came?(left<0?'Overspent ':'Left over ')+esc(money(Math.abs(left))):'spent'}</i></div><span class="op" aria-hidden="true">Open</span>${downloads?`<button type="button" class="dl" data-dl="${key}" aria-label="Download your ${esc(y?v:mName(v))} card"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg></button>`:''}</div>`;
}
function renderIns(){
  document.querySelectorAll('[data-per]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.per===per)));
  const R=insRange(),k=view,month=per==='month',spent=sum(R.E),was=sum(R.PE),sec=(t,x)=>x?`<section class="cc"><h2>${t}</h2>${x}</section>`:'';
  $('insT').textContent=R.name;
  document.querySelectorAll('#v-ins .mnav [data-m]').forEach(x=>x.setAttribute('aria-label',(x.dataset.m<0?'Previous ':'Next ')+per));
  if(!R.L.length){$('insBody').innerHTML=`<p class="itext" style="margin-top:24px">${R.d?`Nothing added ${per==='week'?'in this week':'in '+esc(R.name)}.`:`${esc(R.name)} hasn’t started yet.`} Insights appear as you add entries.</p>`;return}
  const pc=was?Math.round((spent/was-1)*100):0,came=sum(R.I),left=r2(came-spent);
  let h=`<section class="cc"><p class="lab">${R.cur?'Spent so far':'Spent'}</p><p class="ibig">${amt(spent)}</p>${R.PE.length&&R.E.length?`<p class="vs"><b class="${pc<0?'g':pc>0?'r':''}">${pc<0?'↓ ':pc>0?'↑ ':''}${Math.min(999,Math.abs(pc))}%</b>${pc?pc<0?'less':'more':'the same'} ${pc?'than':'as'} ${esc(R.vs)}</p>`:''}`;
  if(came>0||per==='year')h+=`<div class="two inl"><div><span>Income</span><b>${esc(money(came))}</b></div><div><span>${left<0?'Overspent':'Left over'}</span><b class="${left<0?'r':'g'}">${esc(money(Math.abs(left)))}</b></div></div><p class="cap">${left<0?'Overspent = spent − income':'Left over = income − spent'}</p>`;
  h+='</section>';
  if(R.E.length){
    h+=sec('Where it went',catBars(R));
    h+=R.PE.length?sec('Compared with '+esc(R.prev),stepSVG(R)):'';
    if(per==='week'){const v=new Array(7).fill(0);for(const e of R.E)v[gap(R.a,e.date)]+=e.amount;h+=sec('Day by day',colsSVG(v,WD,'Spending on each day of the week'))}
    if(per!=='week'&&R.d>=7)h+=sec('By day of the week',wdHTML(R));
  }
  if(per!=='week'){
    const ks=month?[5,4,3,2,1,0].map(i=>shift(k,-i)):Array.from({length:12},(_,i)=>k.slice(0,4)+'-'+pad(i+1));
    h+=sec(month?'Income and spending, 6 months':'Income and spending',flowHTML(ks));
    h+=sec(month?'Highest spending month, last 6':'Highest spending month',rankHTML(ks));
  }
  h+=`<button type="button" class="linkrow" data-goh="all">All entries<span>${R.L.length} ${CHEV}</span></button>`;
  if(per!=='week')h+=miniCard(month?'m:'+k:'y:'+k.slice(0,4),spent,came,left);
  $('insBody').innerHTML=h;fit();
}

/* each part of Insights wakes up once, when it is first seen after the page opens or another time is chosen */
let seen=null;
function wake(){
  if(seen)seen.disconnect();seen=null;if(calm()||!window.IntersectionObserver)return;
  const big=document.querySelector('#insBody .ibig'),R=insRange(),v=sum(R.E),t0=performance.now();
  if(big&&v){const f=()=>{if(!big.isConnected)return;const k=Math.min(1,(performance.now()-t0)/750);big.innerHTML=amt(k===1||!Number.isInteger(v)&&k>.98?v:Math.round(v*(1-(1-k)**3)));if(k<1)requestAnimationFrame(f)};f()}
  const ob=seen=new IntersectionObserver(l=>{for(const{target:c,isIntersecting:on}of l)if(on){ob.unobserve(c);c.classList.add('go');setTimeout(()=>c.classList.remove('wt','go'),2200)}},{threshold:.12});
  document.querySelectorAll('#insBody .cc').forEach(c=>{c.querySelectorAll('.cb i,.rk i,svg:not(#chart) path').forEach((x,i)=>{x.style.transitionDelay=Math.min(i*55,600)+'ms'});c.classList.add('wt');ob.observe(c)});
}
/* history */
const hisFind=on=>{$('hisSrow').hidden=!on;$('hisFind').setAttribute('aria-expanded',String(on));hQuery='';$('hq').value=''};
function openHis(f,r){hR=r||null;hFilter=f||'all';hisFind(false);renderHis();if(!$('D-his').open)$('D-his').showModal();$('D-his').querySelector('.fs').scrollTop=0}
function renderHis(){
  const k=view,a=hR?inR(hR.a,hR.b):ofMonth(k),E=exp(a),I=inc(a);
  $('hisT').textContent=hR?hR.name:mLabel(k);$('D-his').querySelector('.mbox').hidden=!!hR;
  const by={};for(const e of E)by[e.cat]=(by[e.cat]||0)+e.amount;
  const L=Object.entries(by).sort((x,y)=>y[1]-x[1]),T=sum(E),f=hFilter,v=f==='all'?T:f==='income'?sum(I):by[f]||0;
  $('hisSum').innerHTML=`<span>${f==='all'?'Spent':f==='income'?'Income':esc(catText(f))}</span><b${f==='income'?' class="g"':''}>${f==='income'?'+':''}${esc(money(v))}</b>${f!=='all'?'<button type="button" data-hf="all">Show everything</button>':I.length?`<button type="button" class="g" data-hf="income">+${esc(money(sum(I)))} came in</button>`:''}`;
  /* where the money went, as one bar: a tap on a colour shows only that, a second tap everything again */
  $('hisBar').hidden=!L.length;
  $('hisBar').innerHTML=`<div class="hbar">${L.map(([c,a])=>`<button type="button" data-hf="${esc(c)}" tabindex="-1" aria-hidden="true" class="${f==='all'||f===c?'':'off'}" style="flex:${Math.max(a,T*.06).toFixed(2)} 0 0;background:${colOf(c)}"></button>`).join('')}</div><div class="hleg" role="group" aria-label="Show only">${L.map(([c,a])=>`<button type="button" data-hf="${esc(c)}" aria-pressed="${f===c}" aria-label="${esc(catText(c)+' '+money(a))}"><i style="background:${colOf(c)}"></i>${esc(catText(c))}</button>`).join('')}</div>`;
  let list=hFilter==='all'?a:hFilter==='income'?I:E.filter(e=>e.cat===hFilter);
  const q=hQuery.trim().toLowerCase();
  if(q)list=list.filter(e=>(e.note+' '+e.cat+' '+e.amount).toLowerCase().includes(q));
  list.sort((x,y)=>y.date.localeCompare(x.date)||y.at-x.at);
  const days=[];for(const e of list){const l=days[days.length-1];if(l&&l.d===e.date)l.a.push(e);else days.push({d:e.date,a:[e]})}
  $('hisHint').hidden=!list.length;
  if(!list.length){$('hisList').innerHTML=`<p class="empty">${!ready&&!DEMO?'Loading…':q?'Nothing matches “'+esc(hQuery.trim())+'”.':'Nothing here for '+esc(hR?hR.name:mName(k))+'.'}</p>`;return}
  $('hisList').innerHTML=days.map(g=>{const se=sum(exp(g.a)),si=sum(inc(g.a));return`<div class="dh"><span>${esc(dayLabel(g.d))}</span><span>${se?esc(money(se)):''}${si?`${se?' · ':''}<span class="g">+${esc(money(si))}</span>`:''}</span></div><div class="dgrp">${g.a.map(e=>swipe(e,rowHTML(e))).join('')}</div>`}).join('');
}

/* you: profile, cards, settings */
function cardKeys(){
  const ms=[...new Set(all().map(e=>e.date.slice(0,7)))].sort().reverse();
  const ys=[...new Set(ms.map(k=>k.slice(0,4)))];
  return[...ys.map(y=>'y:'+y),...ms.map(k=>'m:'+k)];
}
const curOpts=cur=>[...new Set([...CURS,cur])].map(c=>{let n=c,g='';try{n=new Intl.DisplayNames('en',{type:'currency'}).of(c);g=new Intl.NumberFormat('en-IN',{style:'currency',currency:c,currencyDisplay:'narrowSymbol'}).formatToParts(0).find(p=>p.type==='currency').value}catch(e){}return`<option value="${c}"${c===cur?' selected':''}>${esc(g&&g!==c?g+'  '+n:n)}</option>`}).join('');
function renderYou(){
  const s=S(),nm=s.name.trim(),ck=CM(),cs=mstats(ck),bal=r2(startOf(ck)+cs.income-cs.spent);
  let h=`<div class="pcard"><svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(140,54,'pg','.14')}</svg>
    <div class="pc-top"><span class="pc-av">${nm?esc(nm[0].toUpperCase()):PERSON}</span><button type="button" class="pc-edit" data-act="profile">${nm?'Edit':'Add your details'}</button></div>
    <p class="pc-name">${esc(nm||'Your name')}</p>
    <div class="pc-grid"><div><span>Balance now</span><b>${hid4((bal<0?'−':'')+esc(money(Math.abs(bal))))}</b></div><div><span>Salary</span><b>${s.salary?esc(money(s.salary)):'Not set'}</b></div><div><span>Payday</span><b>${esc(ord(s.payday))} of the month</b></div><div><span>Currency</span><b>${esc(s.currency)} ${esc(nf().sym)}</b></div></div></div>`;
  const keys=cardKeys();
  h+=`<p class="sl"><span>Your cards</span></p>`;
  h+=keys.length?`<div class="ctiles">${(keys.length>3?[keys[0],keys.find(k=>k[0]==='m')]:keys).map(cardTile).join('')}${keys.length>3?`<button type="button" class="ctile all" data-act="cards"><svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(130,50,'pg','.12')}</svg><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i><b>All ${keys.length} cards</b></button>`:''}</div><p class="cap" style="margin-top:8px">A card for every month and one for each year: what came in, what you spent and what was left over. Download one as an image.</p>`:`<p class="cap" style="margin:0 4px">Cards appear here once you add entries: one for every month, and one for the year.</p>`;
  h+=`<p class="sl"><span>Reminder</span></p><div class="grp"><div class="gr"><span class="t"><b>Remind me to add expenses</b><span>Shows in the app at this time if nothing was added that day.</span></span><button type="button" class="tg" role="switch" aria-checked="${s.remind}" data-set="remind" aria-label="Remind me to add expenses"></button></div>${s.remind?`<div class="gr"><span class="t"><b>Time</b></span><label class="sr" for="stRemAt">Reminder time</label><select id="stRemAt" data-set="remindAt">${['18:00','19:00','20:00','20:30','21:00','21:30','22:00','22:30','23:00'].map(t=>`<option value="${t}"${t===s.remindAt?' selected':''}>${esc(fmtTime(t))}</option>`).join('')}</select></div>`:''}</div>`;
  h+=`<p class="sl"><span>Voice</span></p><div class="grp"><div class="gr"><span class="t"><b>Language you speak</b><span>Speak any language, or mix them like Tanglish. Picking one helps the microphone hear you.</span></span><label class="sr" for="stLang">Language</label><select id="stLang" data-set="lang">${LANGS.map(([v,l])=>`<option value="${v}"${v===s.lang?' selected':''}>${esc(v==='auto'?'Auto':l)}</option>`).join('')}</select></div>${window.claude?'':VOICE_URL&&!gkey?`<div class="gr"><span class="t"><b>Google voice</b><span>Understands free talk better. Your voice goes to Google, which may use it to improve its products.</span></span><button type="button" class="tg" role="switch" aria-checked="${!!ui.gv}" data-act="gvtg" aria-label="Google voice"></button></div>`:`<button type="button" class="gr" data-act="gkey"><span class="t"><b>Google voice</b><span>${gkey?'On. Google listens and changes the list.':'Off. Understands free talk better. Needs your own free key.'}</span></span>${CHEV}</button>`}</div>`;
  h+=`<p class="sl"><span>Money</span></p><div class="grp"><div class="gr"><span class="t"><b>Currency</b><span>Changes the sign only, not the amounts</span></span><label class="sr" for="stCur">Currency</label><select id="stCur" data-set="currency">${curOpts(s.currency)}</select></div><button type="button" class="gr" data-act="owe"><span class="t"><b>Who owes what</b><span>${s.owe.length?esc(oweLine()):'Money you lent or borrowed, kept apart'}</span></span>${CHEV}</button>${['expense','income'].map(k=>s.cats[k].length?`<div class="gr"><span class="t"><b>Your ${k} categories</b><span class="mycats">${s.cats[k].map(c=>`<button type="button" class="cat" ${tint(c)} data-cdel="${k}" data-name="${esc(c)}" aria-label="Remove ${esc(c)}">${esc(c)}${XS}</button>`).join('')}</span></span></div>`:'').join('')}</div>`;
  h+=`<p class="sl"><span>Look</span></p><div class="grp"><div class="gr"><span class="t"><b>Appearance</b></span><div class="seg" role="group" aria-label="Appearance">${[['auto','Auto'],['light','Light'],['dark','Night']].map(([v,l])=>`<button type="button" data-th="${v}" aria-pressed="${s.theme===v}">${l}</button>`).join('')}</div></div>
    <div class="gr"><span class="t"><b>Your colour</b><span>The light round Add, the drop and the dots</span></span><div class="sws" role="group" aria-label="Your colour">${Object.entries(COLOURS).map(([k,c])=>`<button type="button" data-colour="${k}" style="--c:${c[1]}" aria-label="${k[0].toUpperCase()+k.slice(1)}" aria-pressed="${s.colour===k}"></button>`).join('')}</div></div>
    <div class="gr"><span class="t"><b>Voice drop</b><span>${s.drop==='auto'?'Same as your colour':s.drop[0].toUpperCase()+s.drop.slice(1)+'. Tap again for your colour'}</span></span><div class="sws" role="group" aria-label="Voice drop">${Object.entries(DROPS).map(([k,f])=>`<button type="button" class="dr" data-drop="${k}" style="--f:${f}" aria-label="${k[0].toUpperCase()+k.slice(1)}" aria-pressed="${s.drop===k}"></button>`).join('')}</div></div></div>`;
  h+=`<p class="sl"><span>Data</span></p><div class="grp"><button type="button" class="gr" data-open="history"><span class="t"><b>All entries</b><span>Search, edit or delete anything</span></span>${CHEV}</button>${downloads?`<button type="button" class="gr" data-open="export"><span class="t"><b>Export</b><span>A spreadsheet of any period</span></span>${CHEV}</button><button type="button" class="gr" data-act="backup"><span class="t"><b>Back up</b><span>${ui.backup?'Last backup: '+esc(dShort(ui.backup)):'Not backed up yet. Saves everything in one file.'}</span></span>${CHEV}</button>`:''}<button type="button" class="gr" data-act="restore"><span class="t"><b>Restore</b><span>Bring entries back from a backup file</span></span>${CHEV}</button><div class="gr"><span class="t"><b>Sample data</b><span>Try every screen with six months of made-up entries. Nothing is saved.</span></span><button type="button" class="tg" role="switch" aria-checked="${!!DEMO}" data-act="demotg" aria-label="Sample data"></button></div></div>`;
  if(NA)h+=`<p class="sl"><span>App</span></p><div class="grp"><button type="button" class="gr" data-act="upcheck"><span class="t"><b>Check for updates</b><span id="upRow">${esc(upRow())}</span></span>${CHEV}</button></div>`;
  h+=`<div class="note"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="color:var(--ink)"><path d="M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z"/></svg><span><b>Private to you</b>${esc(DEMO?'You’re looking at sample data. Your own entries are untouched.':syncMsg)} The app never reads your SMS or bank messages.</span></div>`;
  $('youBody').innerHTML=h;
}
const fmtTime=t=>{const[H,M]=t.split(':').map(Number);return`${H%12||12}${M?':'+pad(M):''} ${H<12?'AM':'PM'}`};

/* cards */
function monthData(k){
  const st=mstats(k),P=shift(k,-1),ps=mstats(P,k===CM()?Math.min(dayOf(k),dim(P)):0),by={};
  for(const e of st.E)by[e.cat]=(by[e.cat]||0)+e.amount;
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0];
  const per={};for(const e of st.E)per[e.date]=(per[e.date]||0)+e.amount;
  const bd=Object.entries(per).sort((a,b)=>b[1]-a[1])[0];
  const d=dayOf(k)||dim(k),zero=d-Object.keys(per).filter(x=>+x.slice(8)<=d).length;
  return{k,st,ps,top,bd,zero,saved:st.income-st.spent};
}
function yearData(y){
  const a=all().filter(e=>e.date.startsWith(y)),E=exp(a),I=inc(a),ms=[...new Set(a.map(e=>e.date.slice(0,7)))].sort();
  const by={};for(const e of E)by[e.cat]=(by[e.cat]||0)+e.amount;
  const cats=Object.entries(by).sort((x,z)=>z[1]-x[1]).slice(0,3);
  const mrows=ms.map(k=>{const s=mstats(k);return{k,spent:s.spent,saved:s.income-s.spent,inc:s.income}});
  const best=mrows.filter(r=>r.k!==CM()).sort((x,z)=>(z.inc?z.saved:-z.spent)-(x.inc?x.saved:-x.spent))[0];
  const bigE=E.slice().sort((x,z)=>z.amount-x.amount)[0];
  return{y,a,E,I,spent:sum(E),income:sum(I),ms,cats,best,bigE,mrows};
}
/* every card, a year at a time: the year's own card, then January onwards */
function openCards(){
  const ks=cardKeys(),ys=ks.filter(x=>x[0]==='y');
  $('csList').innerHTML=ys.map(y=>`<p class="sl"><span>${esc(y.slice(2))}</span></p><div class="ctiles">${[y,...ks.filter(x=>x.startsWith('m:'+y.slice(2))).reverse()].map(cardTile).join('')}</div>`).join('');
  $('D-cards').showModal();$('csList').scrollTop=0;
}
function cardTile(key){
  const[t,v]=key.split(':');
  if(t==='y'){const d=yearData(v),sv=d.income-d.spent;return`<button type="button" class="ctile yr" data-card="${key}"><svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(130,50,'pg','.1')}</svg><span class="m">${esc(v)}</span><span class="y">Year card</span><span class="a">${esc(money(d.spent))}</span><span class="s${d.income?(sv>=0?' g':' r'):''}">${d.income?(sv>=0?'Left ':'Overspent ')+esc(money(Math.abs(sv))):'spent'}</span></button>`}
  const st=mstats(v),sv=st.income-st.spent,cur=v===CM();
  return`<button type="button" class="ctile" data-card="${key}"><svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(130,50,'pg','.14')}</svg><span class="m">${esc(mShort(v))}</span><span class="y">${esc(v.slice(0,4))}${cur?' · so far':''}</span><span class="a">${esc(money(st.spent))}</span><span class="s${st.income?(sv>=0?' g':' r'):''}">${st.income?(sv>=0?'Left ':'Overspent ')+esc(money(Math.abs(sv))):'spent'}</span></button>`;
}
/* a thin running-total line for a month card, or month bars for a year card */
function cardLine(key){
  const[t,v]=key.split(':');
  if(t==='y'){
    const d=yearData(v),rows=d.mrows;if(rows.length<2)return'';
    const mx=Math.max(...rows.map(r=>r.spent),1)*1.1,slot=300/12,bw=12,most=Math.max(...rows.map(r=>r.spent));
    let g=`<line x1="0" y1="64" x2="300" y2="64" stroke="rgba(255,255,255,.14)"/>`;
    for(const r of rows){const i=+r.k.slice(5)-1,h=Math.max(2,r.spent/mx*56),x=(i*slot+(slot-bw)/2).toFixed(1);g+=`<rect x="${x}" y="${(64-h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${r.spent===most?'#ff6a3d':'#f4f4f3'}" opacity="${r.spent===most?1:.85}"/>`}
    return`<svg class="st-line" viewBox="0 0 300 70" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${g}</svg>`;
  }
  const n=dim(v),cur=v===CM(),d=cur?dayOf(v):n,per=new Array(n+1).fill(0);
  for(const e of exp(ofMonth(v)))per[+e.date.slice(8)]+=e.amount;
  let c=0;const pts=[[0,0]];for(let i=1;i<=d;i++){c+=per[i];pts.push([i,c])}
  const mx=Math.max(c,1)*1.08,X=i=>(i/n*300).toFixed(1),Y=x=>(64-x/mx*58).toFixed(1);
  let g=`<line x1="0" y1="64" x2="300" y2="64" stroke="rgba(255,255,255,.14)"/>`;
  g+=`<polyline points="${pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="none" stroke="#f4f4f3" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  g+=`<circle cx="${X(d)}" cy="${Y(c)}" r="3.5" fill="#ff6a3d"/>`;
  return`<svg class="st-line" viewBox="0 0 300 70" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${g}</svg>`;
}
let cardList=[],cardIdx=0;
function openCard(key){cardList=cardKeys();if(!cardList.length){toast('Add an entry first to get a card.');return}cardIdx=Math.max(0,cardList.indexOf(key));showCard();if(!$('D-card').open)$('D-card').showModal();fit()}
function cardModel(key){
  const[t,v]=key.split(':'),nm=S().name.trim(),who=nm?nm+'’s':'Your';
  if(t==='y'){
    const d=yearData(v),sv=d.income-d.spent;
    const g=[['Income',d.income?'+'+money(d.income):'—','',d.income?'g':''],[sv>=0?'Left over':'Overspent',d.income?money(Math.abs(sv)):'—',d.income?Math.round(sv/d.income*100)+'% of income':'',d.income?(sv>=0?'g':'r'):''],['Best month',d.best?mName(d.best.k):'—',d.best?(d.best.inc?money(d.best.saved)+' left over':'spent '+money(d.best.spent)):'',''],['Top category',d.cats[0]?d.cats[0][0]:'—',d.cats[0]?money(d.cats[0][1]):'',''],['Biggest expense',d.bigE?(d.bigE.note||d.bigE.cat):'—',d.bigE?money(d.bigE.amount)+' · '+dShort(d.bigE.date):'',''],['Entries',String(d.a.length),d.ms.length+' months','']];
    return{cats:catsOf(d.E),kick:`${who} year`,title:v+(v===CM().slice(0,4)?' so far':''),lab:'Spent this year',big:d.spent,g,file:`${(nm||'my').toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${v}-year-card.png`};
  }
  const d=monthData(v),cur=v===CM(),st=d.st;
  let vs='—',vsC='';
  if(d.ps.spent>0){const pc=Math.round((st.spent/d.ps.spent-1)*100);vs=pc===0?'Same':Math.abs(pc)+'% '+(pc<0?'less':'more');vsC=pc<0?'g':pc>0?'r':''}
  const g=[['Income',st.income?'+'+money(st.income):'—','',st.income?'g':''],[d.saved>=0?'Left over':'Overspent',st.income?money(Math.abs(d.saved)):'—',st.income?Math.round(d.saved/st.income*100)+'% of income':'',st.income?(d.saved>=0?'g':'r'):''],['Top category',d.top?d.top[0]:'—',d.top?money(d.top[1])+' · '+Math.round(d.top[1]/(st.spent||1)*100)+'%':'',''],['Biggest day',d.bd?dShort(d.bd[0]):'—',d.bd?money(d.bd[1]):'',''],['Entries',String(st.n),d.zero>0?d.zero+' no-spend '+(d.zero===1?'day':'days'):'',''],['vs '+mName(shift(v,-1)),vs,cur&&d.ps.spent?'same days':'',vsC]];
  return{cats:catsOf(st.E),kick:`${who} month`,title:mName(v)+' '+v.slice(0,4)+(cur?' so far':''),lab:'Spent',big:st.spent,g,file:`${(nm||'my').toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${v}-card.png`};
}
function catsOf(E){const by={};for(const e of E)by[e.cat]=(by[e.cat]||0)+e.amount;const t=sum(E)||1;return Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>[c,v/t,v])}
let cardBack=false;
function showCard(back){
  const key=cardList[cardIdx];if(!key)return;const m=cardModel(key);cardBack=back===true;
  const story=$('cdStory');story.classList.remove('shine');if(!cardBack){void story.offsetWidth;story.classList.add('shine')}story.scrollTop=0;
  const FL=`<button type="button" class="flip${back===undefined?' hello':''}" data-flip aria-label="${cardBack?'Front of the card':'Turn the card over'}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18" stroke-dasharray="2 3"/><path d="M9 6L3 18h6zM15 6l6 12h-6z"/></svg></button>`;
  if(cardBack){
    const v=key.slice(2),E=exp(all().filter(e=>e.date.startsWith(v))),by=Object.entries(byCat(E)).sort((a,b)=>b[1]-a[1]),t=sum(E)||1,mx=by.length?by[0][1]:1,n=c=>E.filter(e=>e.cat===c).length;
    story.innerHTML=`<svg class="gl" viewBox="-150 -150 300 300" aria-hidden="true">${guil(140,54,'pg','.09')}</svg>${FL}<p class="st-k">Where it went</p><h2 class="st-t" id="cdT">${esc(m.title)}</h2>${by.length?by.slice(0,9).map(([c,x])=>`<div class="bk" ${tint(c)}><p><span>${esc(catText(c))}</span><small>${n(c)}× · ${Math.round(x/t*100)}%</small><b>${esc(money(x))}</b></p><i style="width:${Math.max(2,x/mx*100).toFixed(1)}%"></i></div>`).join(''):'<p class="st-l">Nothing spent.</p>'}`;
    return;
  }
  $('cdPos').textContent=`${cardIdx+1} of ${cardList.length}`;
  $('cdStory').innerHTML=`<svg class="gl" viewBox="-150 -150 300 300" aria-hidden="true">${guil(140,54,'pg','.09')}</svg>${FL}<p class="st-k">${esc(m.kick)}</p><h2 class="st-t" id="cdT">${esc(m.title)}</h2><p class="st-l">${esc(m.lab)}</p><p class="st-big">${amt(m.big)}</p>${key[0]==='y'?`<button type="button" class="playy" data-year="${key.slice(2)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Play the story of ${key.slice(2)}</button>`:''}${cardLine(key)}<div class="st-g">${m.g.map(([l,v,s,c])=>`<div><span>${esc(l)}</span><b class="${c}">${esc(v)}</b>${s?`<small>${esc(s)}</small>`:''}</div>`).join('')}</div>${m.cats.length?`<div class="st-c"><span>Where it went</span><div class="stack">${m.cats.map(([c,f],i)=>`<i style="width:${(f*100).toFixed(2)}%;opacity:${OPS[Math.min(i,7)]}"></i>`).join('')}</div><p>${m.cats.slice(0,3).map(([c,f])=>`${esc(c)} <b>${Math.round(f*100)}%</b>`).join(' · ')}</p></div>`:''}`;
  $('cdPrev').disabled=cardIdx<=0;$('cdNext').disabled=cardIdx>=cardList.length-1;
  $('cdPrev').style.opacity=cardIdx<=0?.3:1;$('cdNext').style.opacity=cardIdx>=cardList.length-1?.3:1;
  $('cdSave').hidden=!downloads;fit();
}
/* over it goes: the card turns on its edge, and the other side is there */
async function flipCard(){
  const b=$('cdStory'),to=!cardBack;if(calm()){showCard(to);return}
  const P='perspective(1100px) rotateY(';
  try{await b.animate([{transform:P+'0deg)'},{transform:P+(to?90:-90)+'deg)'}],{duration:190,easing:'ease-in'}).finished}catch(e){}
  showCard(to);b.classList.remove('shine');b.animate([{transform:P+(to?-90:90)+'deg)'},{transform:P+'0deg)'}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});
}
$('cdStory').addEventListener('click',e=>{if(!e.target.closest('.playy'))flipCard()});
/* the year as a story that plays by itself: tap right for the next, left for the one before, hold to stop */
const ys={l:[],i:0,y:''};
function openYear(y){
  const d=yearData(y),E=d.E,by={},left=r2(d.income-d.spent);if(!E.length)return;
  for(const e of E){if(e.repeat)continue;const n=(e.note||catText(e.cat)),k=n.toLowerCase(),v=by[k]||(by[k]=[n,0,0]);v[1]++;v[2]+=e.amount}
  const often=Object.values(by).sort((a,b)=>b[1]-a[1])[0],top=d.mrows.slice().sort((a,b)=>b.spent-a.spent)[0],days=new Set(E.map(e=>e.date)).size,first=E.reduce((a,e)=>e.date<a?e.date:a,'9'),span=gap(first,y===CM().slice(0,4)?today():y+'-12-31')+1;
  ys.y=y;ys.i=0;ys.l=[['#0b0b0b',`Your ${y}`,money(d.spent),`spent in ${d.ms.length} ${d.ms.length===1?'month':'months'}, ${E.length} times`],
    d.ms.length>1&&['#0a3f8f','Biggest month',mName(top.k),money(top.spent)],
    often&&often[1]>2&&['#7a2a0b','You went back most for',often[0],`${often[1]} times, ${money(often[2])} in all`],
    d.cats[0]&&['#14532d','Most of it went to',catText(d.cats[0][0]),`${money(d.cats[0][1])}, ${Math.round(d.cats[0][1]/d.spent*100)}% of the year`],
    d.bigE&&['#4a1d6b','The biggest single spend',d.bigE.note||catText(d.bigE.cat),`${money(d.bigE.amount)} on ${dShort(d.bigE.date)}`],
    span>days&&['#0f4c5c','Days with nothing spent',String(span-days),`out of ${span}`],
    d.income&&[left<0?'#7a2a0b':'#14532d',left<0?'You overspent':'And you kept',money(Math.abs(left)),`from ${money(d.income)} that came in`]].filter(Boolean);
  $('yNet').innerHTML=guil(140,54,'pg','.22');yShow(0);if(!$('D-year').open)$('D-year').showModal();
}
function yShow(i){
  if(i<0)i=0;if(i>=ys.l.length)return;ys.i=i;const[c,a,b,z]=ys.l[i],end=i===ys.l.length-1;
  $('D-year').style.background=c;$('yBars').innerHTML=ys.l.map((_,n)=>`<i class="${n<i||calm()&&n===i?'was':n===i?'now':''}"></i>`).join('');
  $('yStory').innerHTML=`<p>${esc(a)}</p><b>${esc(b)}</b><span>${esc(z)}</span>${end?`<button type="button" data-ycard>See the ${esc(ys.y)} card</button>`:''}`;
}
$('yBars').addEventListener('animationend',()=>yShow(ys.i+1));
$('D-year').addEventListener('pointerdown',()=>$('D-year').classList.add('wait'));
for(const n of['pointerup','pointercancel','close'])$('D-year').addEventListener(n,()=>$('D-year').classList.remove('wait'));
{let t0=0;$('D-year').addEventListener('pointerdown',()=>{t0=performance.now()},true);
$('yStory').addEventListener('click',e=>{if(e.target.closest('[data-ycard]')){$('D-year').close();const k='y:'+ys.y;if($('D-card').open&&cardList[cardIdx]===k)showCard();else openCard(k);return}if(performance.now()-t0<400)yShow(ys.i+(e.clientX<innerWidth*.35?-1:1))})}
/* the same card is drawn once: two drawings can differ by a hair, and the phone would then save it twice */
let drawn={};
async function cardImage(key){
  /* black or white, like the app is now; a tall picture with both sides of the card on it */
  const m=cardModel(key),dark=S().theme==='dark'||S().theme==='auto'&&nightMq.matches,same=JSON.stringify([m,dark,nf().sym,num(m.big)]);if(drawn.same===same)return drawn.im;
  try{await Promise.all([400,500,600].map(w=>document.fonts.load(w+' 100px Geist')))}catch(e){}
  const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const[bg,ink,grey,net,col]=dark?['#0b0b0b','#f5f5f4','#a3a3a0','rgba(255,255,255,.08)',{g:'#4fd99a',r:'#ff8a65'}]:['#f7f7f5','#111','#6b6b68','rgba(0,0,0,.08)',{g:'#15803d',r:'#c2410c'}];
  const F=(w,s)=>`${w} ${s}px Geist, "Noto Sans Tamil", sans-serif`,wide=(t,f)=>{x.font=f;return x.measureText(t).width};
  const T=(t,X,Y,f,c=ink,max=0)=>{x.font=f;if(max)while(x.measureText(t).width>max&&t.length>3)t=t.slice(0,-2)+'…';x.fillStyle=c;x.fillText(t,X,Y)};
  x.fillStyle=bg;x.fillRect(0,0,W,H);
  x.save();x.translate(W-120,200);x.strokeStyle=net;x.lineWidth=1.6;for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/12);x.beginPath();x.ellipse(0,0,520,200,0,0,Math.PI*2);x.stroke();x.restore()}x.restore();
  T(m.kick,80,170,F(600,34),grey,900);T(m.title,80,270,F(600,84),ink,920);
  T(m.lab,80,385,F(500,34),grey);
  let z=176;const n=num(m.big),sym=nf().sym;while(wide(n,F(600,z))+wide(sym,F(400,z*.42))+12>W-160)z-=6;
  T(sym,80,385+z*.62,F(400,z*.42),grey);T(n,80+wide(sym,F(400,z*.42))+12,385+z*.93,F(600,z));
  m.g.forEach(([l,v,s,c],i)=>{const cx=80+(i%2)*470,cy=660+Math.floor(i/2)*160;T(l,cx,cy,F(500,30),grey);T(v,cx,cy+56,F(600,48),col[c]||ink,430);if(s)T(s,cx,cy+98,F(400,28),grey,430)});
  if(m.cats.length){
    /* the back of the card: where it went */
    const L=m.cats.length>6?[...m.cats.slice(0,5),[`${m.cats.length-5} more`,0,r2(sum(m.cats.slice(5).map(c=>({amount:c[2]}))))]]:m.cats,mx=Math.max(...L.map(c=>c[2]));
    T('Where it went',80,1180,F(500,34),grey);
    L.forEach(([c,f,v],i)=>{const y=1252+i*100,a=money(v),w=wide(a,F(600,38));T(a,W-80-w,y,F(600,38));T(f?catText(c):c,80,y,F(600,38),ink,W-200-w);x.fillStyle=f?colOf(c):grey;x.beginPath();const bw=Math.max(8,(W-160)*v/mx);x.roundRect?x.roundRect(80,y+20,bw,20,[0,6,6,0]):x.rect(80,y+20,bw,20);x.fill()});
  }
  T('Money Drop',W-80-wide('Money Drop',F(500,28)),1872,F(500,28),grey);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  const im={filename:m.file,data:blob};if(blob)drawn={same,im};return im;
}
async function saveCard(key){
  if(!downloads)return;
  try{await downloads.save(await cardImage(key));toast('Card downloaded')}catch(e){if(e&&e.code!=='declined')toast('Couldn’t save the image here.')}
}
/* straight to WhatsApp; without it, the phone's own share sheet */
async function shareCard(key){
  try{
    const im=await cardImage(key);
    if(NA){if(await NA.shareFile(im))toast('Couldn’t share the card.');return}
    const f=new File([im.data],im.filename,{type:'image/png'});
    if(!navigator.canShare||!navigator.canShare({files:[f]})){toast('Sharing works in the phone app');return}
    await navigator.share({files:[f]});
  }catch(e){if(e&&e.name!=='AbortError')toast('Couldn’t share the card.')}
}

/* ---------- understanding what people say ---------- */
const KW={Food:['swiggy','cake','sambar','rasam','zomato','lunch','dinner','breakfast','food','cafe','coffee','tea','chai','restaurant','hotel','pizza','burger','grocery','groceries','bigbasket','blinkit','zepto','instamart','dmart','milk','snack','bakery','canteen','dominos','mcdonalds','kfc','starbucks','fruit','vegetable','juice','biryani','saapadu','sapadu','tiffin','meal','idli','idly','dosa','parotta','poori','vada','chicken','mutton','fish','egg','rice','bread','curd','sweet','chocolate','ice cream','water(?! (bill|tax|purifier|heater|tank))','cake','biscuit','noodles','maggi','soup','samosa','puffs','bajji','onion','tomato','potato','oil can','meals','veg','veggies','sandwich','shawarma','milkshake','buttermilk','supermarket','cooldrinks','cool drinks'],
  Transport:['uber','ola','rapido','auto','rickshaw','taxi','cab','metro','bus','train','irctc','fuel','petrol','diesel','parking','toll','fastag','flight','indigo','redbus','bike service','bike','car service','transport','travels?','cng','puncture','tyre','cycle'],
  Shopping:['amazon','flipkart','myntra','ajio','meesho','nykaa','shopping','clothes','shirt','jeans','shoe','mall','decathlon','gift','dress','saree'],
  Bills:['bill','recharge','airtel','jio','electricity','current bill','eb','water bill','gas','broadband','wifi','internet','dth','emi','loan','insurance','bescom','postpaid','prepaid','lic','phone','fees','school fee','tuition','income tax','cylinder','electric','current','water bill','water tax','credit card','sim card'],
  Home:['rent','maintenance','furniture','repair','plumber','electrician','ikea','urban company','cleaning','society','maid','house rent','furnishing'],
  Health:['pharmacy','medicine','medical','apollo','doctor','hospital','clinic','1mg','pharmeasy','netmeds','dentist','gym','tablet','injection','scan','checkup','blood test'],
  Fun:['movie','netflix','spotify','prime','hotstar','bookmyshow','pvr','inox','game','party','trip','concert','youtube','cinema','film','outing'],
  Other:['haircut','hair cut','salon','saloon','barber','laundry','courier','donation','temple']};
const KWR=Object.entries(KW).map(([c,w])=>[c,new RegExp('\\b('+w.join('|')+')(s|es)?\\b','i')]);
const ownIn=(t,kind)=>{const x=' '+String(t||'').toLowerCase()+' ';return S().cats[kind].find(c=>x.includes(' '+c.toLowerCase()+' '))||null};
/* the name of a category is a name too: "transport 300", "others 100" */
const CATN=[['Food',/\bfoods?\b/i],['Transport',/\btransports?\b/i],['Shopping',/\bshopping\b/i],['Bills',/\bbills?\b/i],['Home',/\bhome\b/i],['Health',/\bhealth\b/i],['Fun',/\b(fun|entertainment)\b/i],['Other',/\bothers?\b/i]];
const catSaid=t=>{const m=t&&CATN.find(([,r])=>r.test(t));return m?m[0]:null};
const guess=t=>{const o=ownIn(t,'expense');if(o)return o;for(const[c,r]of KWR)if(t&&r.test(t))return c;return catSaid(t)};
/* money in: sure words, and "it came" words that a bill can use too ("bill vanthuchu") */
const INCW=/\b(salary|sambalam|received|receive|got paid|credited|refund|cashback|income|bonus|interest|freelance|earned|earning|gave me|paid me|sent me|got\b.*\bfrom|kudu?thar|kudu?thaar|kudu?thanga|kudu?thaanga|kodu?thar|kodu?thaar|kodu?thanga|kodu?thaanga|vanthuchu|vandhuchu|vanthathu|kidaichuchu|kidaichathu|kidaichadhu|mila|mili|aaya|aayi)\b|சம்பளம்|சேலரி|இன்கம்|வருமானம்|கொடுத்தாங்க|குடுத்தாங்க|கொடுத்தார்|குடுத்தார்|வந்துச்சு|வந்தது|கிடைச்சுது|கிடைச்சது|கிடைத்தது|வரவு|मिला|मिले|मिली|आया|आए|सैलरी|तनख्वाह|वेतन/i;
const INCSURE=/\b(salary|sambalam|refund|cashback|received)\b|சம்பளம்|சேலரி|ரீஃபண்ட்/i;
const icat=(t,def='Other income')=>ownIn(t,'income')||(/salary|sambalam|bonus|சம்பளம்|सैलरी|वेतन|तनख्वाह/i.test(t)?'Salary':/refund|cashback/i.test(t)?'Refund':/interest|வட்டி|ब्याज/i.test(t)?'Interest':/freelance|client|project/i.test(t)?'Freelance':/\brent|rental|tenant|வாடகை|किराया/i.test(t)?'Rental':/gift|பரிசு|तोहफ/i.test(t)?'Gift':/business|sales|shop|customer/i.test(t)?'Business':def);
/* bank messages are never read; this only keeps a pasted one from being sent to the AI */
const SMSRE=/\b(a\/c|acct|txn|vpa|avl|avbl|ref ?no)\b/i;

/* number words in English, Hindi, Tamil and Tanglish become digits: "இருநூறு" → 200, "do sau" → 200, "two fifty" → 250 */
const NW=new Map();
{
  const V=(s,n)=>{for(const w of s.split('|'))NW.set(w,['v',n])},M=(s,n)=>{for(const w of s.split('|'))NW.set(w,['m',n])},T=(w,n)=>{if(!NW.has(w))NW.set(w,['T',n])};
  [['one',1],['two',2],['three',3],['four',4],['five',5],['six',6],['seven',7],['eight',8],['nine',9],['ten',10],['eleven',11],['twelve',12],['thirteen',13],['fourteen',14],['fifteen',15],['sixteen',16],['seventeen',17],['eighteen',18],['nineteen',19],['twenty',20],['thirty',30],['forty|fourty',40],['fifty',50],['sixty',60],['seventy',70],['eighty',80],['ninety',90],
   ['ek',1],['teen',3],['char|chaar',4],['paanch|panch',5],['chhe|chhah',6],['saat',7],['aath',8],['nau',9],['das',10],['gyarah',11],['barah',12],['pandrah',15],['bees',20],['pachees|pachchis',25],['tees',30],['chalis|chaalis',40],['pachas|pachaas',50],['sattar',70],['assi',80],['nabbe',90],['dedh',1.5],['dhai|dhaai|adhai',2.5],
   ['एक',1],['दो',2],['तीन',3],['चार',4],['पांच|पाँच',5],['छह|छः',6],['सात',7],['आठ',8],['नौ',9],['दस',10],['ग्यारह',11],['बारह',12],['पंद्रह',15],['बीस',20],['पच्चीस',25],['तीस',30],['चालीस',40],['पचास',50],['साठ',60],['सत्तर',70],['अस्सी',80],['नब्बे',90],['डेढ़|डेढ',1.5],['ढाई',2.5]
  ].forEach(([s,n])=>V(s,n));
  V('do',2);
  M('hundred|hundreds|sau|सौ',100);M('thousand|thousands|grand|hazaar|hazar|hajar|hajaar|हज़ार|हजार',1000);M('lakh|lakhs|lac|lacs|laksh|लाख|latcham|lacham|latchathu|lakshathu|லட்சம்|லட்சத்து|லச்சம்',1e5);M('million',1e6);M('crore|crores|करोड़|கோடி',1e7);
  const TA=[['ஒன்று|ஒண்ணு|ஒரு',1],['இரண்டு|ரெண்டு',2],['மூன்று|மூணு',3],['நான்கு|நாலு',4],['ஐந்து|அஞ்சு',5],['ஆறு',6],['ஏழு',7],['எட்டு',8],['ஒன்பது',9],['பத்து',10],['பதினொன்று',11],['பன்னிரண்டு',12],['பதினைந்து|பதினஞ்சு',15],['இருபது',20],['இருபத்தஞ்சு|இருபத்தைந்து',25],['முப்பது',30],['நாற்பது|நாப்பது',40],['ஐம்பது|அம்பது',50],['அறுபது',60],['எழுபது',70],['எண்பது',80],['தொண்ணூறு',90]];
  const TR=[['onnu|oru|onru',1],['rendu|randu|irandu',2],['moonu|munu|moondru',3],['naalu|nalu',4],['anju|ainthu|aindhu',5],['aaru',6],['ezhu|yezhu',7],['ettu',8],['ombadhu|onbadhu|ombodhu|onbathu',9],['pathu|patthu|paththu',10],['irupathu|irubadhu',20],['muppathu|mupadhu',30],['naapathu|narpathu',40],['ambathu|aimbathu|ambadhu|aimbadhu',50],['arubathu|arupathu',60],['ezhubathu',70],['enbathu|embathu',80],['thonnooru|tonnuru',90]];
  for(const[s,n]of TA){V(s,n);for(const w of s.split('|'))if(w.endsWith('ு')){const st=w.slice(0,-1);T(st+'ாயிரம்',n);T(st+'ாயிரத்து',n);T(st+'ாயிரத்தி',n)}}
  for(const[s,n]of TR){V(s,n);for(const w of s.split('|'))if(w.endsWith('u')){const st=w.slice(0,-1);for(const e of['aayiram','ayiram','aayirathu','ayirathu','aayirathi'])T(st+e,n)}}
  T('மூவாயிரம்',3);T('ஐயாயிரம்',5);T('moovaayiram',3);T('aiyaayiram',5);
  V('இருபத்தி|இருபத்து|irupathi|irubathi',20);V('முப்பத்தி|முப்பத்து|muppathi',30);V('நாற்பத்தி|நாப்பத்தி|naapathi',40);V('ஐம்பத்தி|அம்பத்தி|ஐம்பத்து|ambathi|aimbathi',50);V('அறுபத்தி',60);V('எழுபத்தி',70);V('எண்பத்தி',80);V('தொண்ணூத்தி|தொண்ணூற்று',90);
  M('நூறு|நூத்தி|நூற்றி|நூற்று|nooru|nuru|noothi|nutthi',100);
  V('இருநூறு|இருநூத்தி|இருநூற்று|இருநூற்றி|irunooru|irunoothi|irunuru',200);V('முந்நூறு|முன்னூறு|முன்னூத்தி|முந்நூற்று|munnooru|munnoothi',300);V('நானூறு|நானூத்தி|நாநூறு|naanooru|nanuru',400);V('ஐநூறு|ஐநூத்தி|ஐந்நூறு|ஐநூற்று|அஞ்சுநூறு|ainooru|ainoothi|anjunooru',500);V('அறுநூறு|அறுநூத்தி|arunooru',600);V('எழுநூறு|எழுநூத்தி|ezhunooru',700);V('எண்ணூறு|எண்ணூத்தி|ennooru',800);V('தொள்ளாயிரம்|தொள்ளாயிரத்து|thollayiram',900);
  M('ஆயிரம்|ஆயிரத்து|ஆயிரத்தி|aayiram|ayiram|aayirathu|ayirathu',1000);
}
const TASUF=['க்கு','ுக்கு','கு','ும்','ம்','ுல','ல','ா','க்கா','தான்','ே'];
function nwLook(w){
  const l=w.toLowerCase();if(NW.has(l))return NW.get(l);
  if(/[\u0B80-\u0BFF]/.test(l))for(let i=l.length-1;i>=2;i--){const p=l.slice(0,i);if(NW.has(p)&&TASUF.includes(l.slice(i)))return NW.get(p)}
  return null;
}
const DIGRE=/^(?:₹|rs\.?|inr|\$|€|£)?(\d+(?:\.\d+)?)(k|rs|₹|\/-)?$/i;
function numify(text){
  const toks=text.split(/\s+/).filter(Boolean),out=[];
  let run=[],total=0,cur=0,prev=null,hasDig=false,hasM=false;
  const flush=()=>{
    if(run.length){const v=total+cur;if(v>0&&(hasDig||hasM||v>=10))out.push(String(r2(v)));else out.push(...run)}
    run=[];total=0;cur=0;prev=null;hasDig=false;hasM=false;
  };
  for(let i=0;i<toks.length;i++){
    const w=toks[i];let t=null,v=0,dig=false;
    const dm=w.match(DIGRE);
    if(dm){t='v';v=parseFloat(dm[1])*(/k/i.test(dm[2]||'')?1000:1);dig=true}
    else{const f=nwLook(w);if(f){t=f[0];v=f[1]}}
    if(!t){
      if(run.length&&/^(and|um|n)$/i.test(w)&&i+1<toks.length&&!DIGRE.test(toks[i+1])&&nwLook(toks[i+1])&&prev==='m'){run.push(w);continue}
      flush();out.push(w);continue;
    }
    if(run.length&&dig&&prev==='d'){flush()}
    if(t==='m'){if(!cur)cur=1;if(v===100)cur*=100;else{total+=cur*v;cur=0}hasM=true;run.push(w);prev='m';continue}
    if(t==='T'){total+=(cur+v)*1000;cur=0;hasM=true;run.push(w);prev='m';continue}
    if(!run.length){cur=v;run.push(w);prev=dig?'d':'v';hasDig=hasDig||dig;continue}
    if(cur===0){cur=v;run.push(w);prev=dig?'d':'v';hasDig=hasDig||dig;continue}
    const place=cur%10?1:cur%100?10:cur%1000?100:1000;
    if(v<place){cur+=v}
    else if(prev!=='m'&&cur<100&&v>=10&&v<100&&!(cur%10===0&&cur>=20)){cur=cur*100+v}
    else{flush();cur=v;run.push(w);prev=dig?'d':'v';hasDig=dig;continue}
    run.push(w);prev=dig?'d':'v';hasDig=hasDig||dig;
  }
  flush();return out.join(' ');
}
const CORRW=new Set(['no','nope','sorry','actually','wrong','not','correction','change','changed','update','updated','edit','modify','replace','instead','maathu','maathidu','maathiru','maathunga','maatru','badlo','மாத்து','மாத்தி','மாத்திடு','மாத்திரு','மாத்துங்க','மாத்தணும்','மாற்று','மாற்றி','மாற்றவும்','बदलो','illa','illai','ille','இல்ல','இல்லை','இல்லே','தப்பு','nahi','nahin','नहीं','नही','galat','गलत']);
const FILL=new Set('im went go going came come coming after before there here had have has did do does done put add added take took taken used use make made eat ate drank drink watched watch saw see with without by from about some something also one please yes yeah ya hey hello hi thanks like want wanted need needed cost costs price worth each per now later again expense expenses amount money he she they him her them his you your he’s income kuduthar kuduthaar kuduthanga kuduthaanga koduthar koduthaar koduthanga koduthaanga pannu pannidu panniru pannunga podu potten pottuten pottu poten vaanginen vanginen saapten sapten ponen poiten pochu vandhu vanthu andha antha adhu athu indha oru onnu konjam ippo inga anga than dhan um kooda ellam பண்ணு பண்ணிடு பண்ணிரு பண்ணுங்க பண்ணி போட்டேன் போட்டு போட்டது வாங்கினேன் வாங்குனேன் சாப்பிட்டேன் சாப்டேன் போனேன் போய் போயிட்டு அது அத அதை அந்த இந்த இது ஒரு ஒன்னு ஒண்ணு தான் வந்து கொஞ்சம் இப்போ இப்ப அங்க இங்க கூட எல்லாம் ஆகிடுச்சு ஆயிடுச்சு சொல்லிட்டு மாதிரி பார்த்தேன் இன்கம் வருமானம் கொடுத்தாங்க குடுத்தாங்க கொடுத்தார் குடுத்தார் எக்ஸ்பென்ஸ் i me my we our the a an for on of to at in was is it its that this were are be been spent spend paid pay gave give bought buy got get received receive credited rs rs. rupees rupee rupay rupaye inr bucks dollar dollars only ku kku ki ka ke ko ne mein par pe ho hai tha thi the gaye gaya diye diya kiya kharch kharcha ah um uh okay ok so just about around approx yesterday today tonight nethu nethiku nethiki innaiku inniki kal aaj naan nan enaku enakku ennoda vanthuchu vandhuchu vanthathu kidaichuchu kidaichathu kidaichadhu aachu achu ayiduchu pannen panniten koduthen kuduthen kuduthan selavu mila mili aaya aayi spent. total mothum mottham entry entries item la pathen paathen paarthen adha idha adhai idhai idhu ithu kitta kitte irundhu irunthu irundu panna pandu panu bannu pannidunga pannirunga panninen pannuna selavachu ஆட் ஆக ன்னு னு என்று கிட்ட இருந்து போடு சேர் சேர்த்து சேத்து சேத்துடு சாமான் பண்ணியிருக்கேன் ரூபாய் ரூபா ரூ நான் எனக்கு என் நேத்து நேற்று இன்னைக்கு இன்று செலவு ஆச்சு கொடுத்தேன் குடுத்தேன் பண்ணேன் வந்துச்சு வந்தது கிடைச்சுது கிடைச்சது கிடைத்தது மொத்தம் க்கு கு रुपये रुपए रूपये रुपया का की के को में पर दिए दिया दी खर्च किया मिला मिले मिली आया आए आज कल मैंने मेरा मेरी था थी है'.split(' '));
const NMAP=[['மூவி','Movie'],['ஸ்நாக்ஸ்','Snacks'],['ஸ்னாக்ஸ்','Snacks'],['ஹேர்','Haircut'],['முடி','Haircut'],['பிரேக்ஃபாஸ்ட்','Breakfast'],['ப்ரேக்ஃபாஸ்ட்','Breakfast'],['பிரேக்பாஸ்ட்','Breakfast'],['ஃபுட்','Food'],['புட்','Food'],['பார்க்கிங்','Parking'],['டீசல்','Diesel'],['ஷாப்பிங்','Shopping'],['மெடிசின்','Medicines'],['குரோசரி','Groceries'],['க்ரோசரி','Groceries'],['சேலரி','Salary'],['ரெண்ட்','Rent'],['டிரெயின்','Train'],['ட்ரெயின்','Train'],['டாக்ஸி','Taxi'],['ஜிம்','Gym'],['பஸ்ஸு','Bus'],['லன்ச்','Lunch'],['ரீஃபண்ட்','Refund'],['பில்','Bill'],['லஞ்ச்','Lunch'],['சாப்பாடு','Food'],['டிபன்','Tiffin'],['டிஃபன்','Tiffin'],['டீ','Tea'],['காபி','Coffee'],['காப்பி','Coffee'],['ஆட்டோ','Auto'],['பஸ்','Bus'],['பேருந்து','Bus'],['பெட்ரோல்','Petrol'],['மெட்ரோ','Metro'],['வாடகை','Rent'],['சம்பளம்','Salary'],['கரண்ட்','Electricity bill'],['ரீசார்ஜ்','Recharge'],['மளிகை','Groceries'],['காய்கறி','Vegetables'],['பால்','Milk'],['மருந்து','Medicines'],['டாக்டர்','Doctor'],['சினிமா','Cinema'],['படம்','Movie'],['துணி','Clothes'],['புடவை','Saree'],['சேலை','Saree'],['டிரஸ்','Dress'],['டின்னர்','Dinner'],['ஸ்விக்கி','Swiggy'],['சொமாட்டோ','Zomato'],['ஜொமாட்டோ','Zomato'],['ஊபர்','Uber'],['கேப்','Cab'],['போனஸ்','Bonus'],['வட்டி','Interest'],['கிஃப்ட்','Gift'],['பரிசு','Gift'],['ஜூஸ்','Juice'],['பிரியாணி','Biryani'],['பரோட்டா','Parotta'],['ஐடி','Idli'],['இட்லி','Idli'],['தோசை','Dosa'],['மீல்ஸ்','Meals'],['டிரான்ஸ்போர்ட்','Transport'],['டிரான்ஸ்போட்','Transport'],['டிராவல்','Travel'],['அதர்ஸ்','Others'],['அதர்','Other'],['ஹெல்த்','Health'],['ஃபன்','Fun'],['ஸ்விகி','Swiggy'],['சுவிகி','Swiggy'],['சொமேட்டோ','Zomato'],['ஜொமேட்டோ','Zomato'],['ஜோமாட்டோ','Zomato'],['ஷூ','Shoes'],['செருப்பு','Slippers'],['அமேசான்','Amazon'],['அமேசன்','Amazon'],['பிளிப்கார்ட்','Flipkart'],['ஃப்ளிப்கார்ட்','Flipkart'],['மீஷோ','Meesho'],['கேஸ்','Gas'],['சிலிண்டர்','Cylinder'],['மின்சார','Electricity bill'],['மின்கட்டண','Electricity bill'],['படத்து','Movie'],['பிஸ்ஸா','Pizza'],['பீட்சா','Pizza'],['பர்கர்','Burger'],['கேக்','Cake'],['முட்டை','Eggs'],['சிக்கன்','Chicken'],['மட்டன்','Mutton'],['மீன்','Fish'],['பழம்','Fruits'],['பழங்கள்','Fruits'],['அரிசி','Rice'],['தண்ணி','Water'],['தண்ணீர்','Water'],['வாட்டர்','Water'],['ஸ்கூல்ஃபீஸ்','School fees'],['ஃபீஸ்','Fees'],['லோன்','Loan'],['இஎம்ஐ','EMI'],['இன்சூரன்ஸ்','Insurance'],['வைஃபை','Wifi'],['இன்டர்நெட்','Internet'],['ஹாஸ்பிடல்','Hospital'],['ஆஸ்பத்திரி','Hospital'],['மாத்திரை','Tablets'],['ரேபிடோ','Rapido'],['ஓலா','Ola'],['ரயில்','Train'],['பைக்','Bike'],['பார்ட்டி','Party'],['கேம்','Game'],['டிக்கெட்','Ticket'],['சலூன்','Salon'],['பார்பர்','Barber'],['பூ','Flowers'],['ஹோம்','Home'],['பில்ஸ்','Bills'],
  ['खाना','Food'],['लंच','Lunch'],['चाय','Tea'],['कॉफी','Coffee'],['कॉफ़ी','Coffee'],['ऑटो','Auto'],['किराया','Rent'],['सैलरी','Salary'],['तनख्वाह','Salary'],['वेतन','Salary'],['बिजली','Electricity bill'],['पेट्रोल','Petrol'],['दूध','Milk'],['दवाई','Medicines'],['दवा','Medicines'],['सब्जी','Vegetables'],['राशन','Groceries'],['बस','Bus'],['मेट्रो','Metro'],['रिचार्ज','Recharge'],['फिल्म','Movie'],['कपड़े','Clothes'],['डिनर','Dinner'],['नाश्ता','Breakfast'],['टैक्सी','Taxi'],
  ['sapadu','Food'],['saapadu','Food'],['saappadu','Food'],['chai','Tea'],['kiraya','Rent'],['vaadagai','Rent'],['vadagai','Rent'],['sambalam','Salary'],['khana','Food'],['doodh','Milk'],['paal','Milk'],['kaapi','Coffee'],['dabba','Tiffin'],['sappadu','Food'],['saapaadu','Food'],['kaaikari','Vegetables'],['kaikari','Vegetables'],['kaaykari','Vegetables'],['kaigari','Vegetables'],['maligai','Groceries'],['marunthu','Medicines'],['marundhu','Medicines'],['maruthu','Medicines'],['thanni','Water'],['tanni','Water'],['thanneer','Water'],['pazham','Fruits'],['muttai','Eggs'],['meen','Fish'],['arisi','Rice'],['thuni','Clothes'],['padam','Movie'],['poo','Flowers'],['mudi vettu','Haircut'],['vatti','Interest'],['sabzi','Vegetables'],['dawai','Medicines'],['bijli','Electricity bill']];
/* Tamil letters write one English word in many ways (டிலீட், டெலிட்; பஸ், பஸ்ஸு), and endings join on (ஃபுட்டுக்கு).
   tn() makes them alike; a short word must then match whole or with a known ending, a long one by its start */
const tn=w=>w.replace(/ஃ/g,'').replace(/([\u0B95-\u0BB9])்\1/g,'$1').replace(/ீ/g,'ி').replace(/ூ/g,'ு').replace(/ோ/g,'ொ').replace(/ே/g,'ெ').replace(/[ணந]/g,'ன').replace(/ஞ்ச/g,'ன்ச').replace(/[ளழ]/g,'ல').replace(/ற/g,'ர').replace(/([டபகத])்ர/g,'$1ிர');
const TEND=[/^(ய|யை|வ|வை|வுகு|வுக|கு|ல|யில|வில|யும்|வும்|ஸ்)?$/,/^(்|ு|ை|ா|ஸ்|்ஸ்|கு|ுகு|ுகாக|ுக|ல|ுல|ில|ும்|ுனு|களுகு)?$/];
const TNMAP=NMAP.filter(([k])=>/[\u0B80-\u0BFF]/.test(k)).map(([k,v])=>[tn(k).replace(/்$/,''),v,/்$/.test(k)?1:0]).sort((a,b)=>b[0].length-a[0].length);
/* endings Tanglish puts on English words: "foodku", "foodai", "busla" */
const LATK=new Set([...Object.values(KW).flat(),'transport','shopping','bills','health','home','salary','others',...NMAP.map(([k])=>k)].filter(w=>/^[a-z]+$/.test(w)));
const latStem=w=>{if(!/^[a-z]+$/.test(w)||LATK.has(w))return w;for(const e of['ukku','kku','ku','ai','ah','la','um','a']){const b=w.slice(0,-e.length);if(w.endsWith(e)&&b.length>2&&LATK.has(b))return b}return w};
const DAY2=/day before yesterday|munthanethu|முந்தா நேத்து|முந்தாநேத்து|परसों/i,DAY1=/\b(yesterday|nethu|nethiku|nethiki|kal)\b|நேத்து|நேற்று|कल/i;
const dateIn=s=>DAY2.test(s)?daysAgo(2):DAY1.test(s)?daysAgo(1):/\b(today|innaiku|inniki|aaj)\b|இன்னைக்கு|இன்று|आज/i.test(s)?today():null;
const bare=w=>w.toLowerCase().replace(/^[^\p{L}\p{N}\p{M}]+|[^\p{L}\p{N}\p{M}]+$/gu,'');
const isCorr=w=>CORRW.has(bare(w));
const amtOf=w=>{const m=w.match(DIGRE);return m?parseFloat(m[1])*(/k/i.test(m[2]||'')?1000:1):0};
/* time words name nothing by themselves ("morning petrol 100"), except before food: "evening snacks" */
const TIMEW={morning:'Morning',evening:'Evening',afternoon:'Afternoon',night:'Night',noon:'Noon',kaalaila:'Morning',kaalai:'Morning','காலை':'Morning','காலைல':'Morning','காலையில':'Morning','காலையில்':'Morning','மார்னிங்':'Morning','ஈவினிங்':'Evening','சாயங்காலம்':'Evening','மாலை':'Evening','மதியம்':'Afternoon','இரவு':'Night','நைட்':'Night'};
const MEALW=/^(snack|tea|coffee|tiffin|food|juice)/i;
/* numbers before these are not money: "5 o’clock", "10 minutes", "2 kg" */
const isUnit=w=>/^(am|pm|o'?clock|o’clock|clock|mani|manikku|minutes?|mins?|hours?|hrs?|days?|weeks?|months?|years?|km|kms|kilomet(er|re)s?|kgs?|kilos?|grams?|lit(er|re)s?|percent|%|people|persons?|times|th|st|nd|rd)$/i.test(w)||/^(மணி|நிமிஷ|நிமிட|கிலோ|லிட்ட|நாள்|பேர்|வருஷ|மாசம்)/.test(w);
const VERBISH=/(தேன்|னேன்|டேன்|ச்சேன்|ச்சு|ாங்க|ிட்டு)$|^.{2,}(tten|pten|ndhen|nthen|dhen|athen|uthen|ichen|echen|duchu|dhuchu|thuchu)$|^.{3,}inen$/;
const DELW=/^(delete|deleted|remove|removed|erase|cancel|cancelled|clear|undo|venam|venaam|vendam|vendaam|venda|vendaa|eduthudu|eduthuru|neekku|hatao|hata)$|^(வேண்டா|வேணா|டெலி|டெலீ|டிலி|டிலீ|ரிமூவ்|ரீமூவ்|கேன்சல்|கேன்ஸல்|நீக்கு|நீக்கி|நீக்க|எடுத்துடு|எடுத்துரு|எடுத்திடு|தூக்கிடு|தூக்கிரு|அழிச்சிடு|हटाओ|हटा)/i;
const ALLW=/^(all|everything|ellam|ellame|ellathaiyum|sab)$|^(எல்லா|सब)/i,LASTW=/^(last|previous|kadaisi)$|^கடைசி/i,FIRSTW=/^(first|mudhal|modhal|muthal)$|^முதல/i,ITW=/^(it|that|this|adhu|athu|adha|atha|idhu|ithu|அது|அதை|அத|இது|இதை|इसे|उसे)$/i;
const EACHW=/\b(each|per head|per person|apiece|thala|aalukku|aaluku)\b|தலா|ஒவ்வொ|ஆளுக்கு|ஒண்ணுக்கு|ஒன்னுக்கு/i;
const CURW=/₹|\b(rs|inr|rupees?|rupay|rupaye|bucks|dollars?)\b|ரூபா|ருபா|ரூ\b|रुप|रूप/i;
const SPENDW=/\b(spent|spend|paid|pay|bought|buy|gave|give|cost|costs|pott\w*|potten|vaang\w*|vang\w*|kudu?th\w*|kodu?th\w*|selavu|kharch\w*|diya|kiya)\b|செலவ|கொடுத்த|குடுத்த|வாங்கி|வாங்கு|போட்ட|கட்டி|खर्च|दिए|दिया/i;
const mapWord=w=>{
  let m;
  if(/[\u0B80-\u0BFF]/.test(w)){if(NW.has(w))return null;const x=tn(w); /* ரெண்டு is two, not rent */m=TNMAP.find(([k,,end])=>x.startsWith(k)&&(k.length>4||TEND[end].test(x.slice(k.length))))}
  else if(/^[a-z]/.test(w))m=NMAP.find(([k])=>w===k);
  else m=NMAP.find(([k])=>w.startsWith(k));
  return m?m[1]:null;
};
/* what phones write down in place of the word that was said, and other ways to say delete or change */
const HEARD=[[/\b(foot|fud|phud)\b(?! (massage|wear|ball))/gi,'food'],[/\btee\b(?! shirt)/gi,'tea'],[/\bt(?= (₹|rs|\d))/gi,'tea'],[/\b(otto|oto|aato)\b/gi,'auto'],[/\b(patrol|petrole|pertol)\b/gi,'petrol'],
  [/\bdiner\b/gi,'dinner'],[/\blaunch\b/gi,'lunch'],[/\bsnakes?\b/gi,'snacks'],[/\b(movi|moovie|movy)\b/gi,'movie'],[/\bhair cut(ting)?\b/gi,'haircut'],[/\b(break|brake) ?fasts?\b/gi,'breakfast'],[/\bre charge\b/gi,'recharge'],
  [/\btrans ?(fort|port)\b/gi,'transport'],[/\bgro(ss|s|c)er(i|is|es|ie)\b/gi,'groceries'],[/\bveg[ie]tab\w*/gi,'vegetables'],[/\bboss(?= (₹|rs|\d{1,2}\b))/gi,'bus'],[/\bcelery(?=.*\d{4})/gi,'salary'],[/\b(sallary|selary|salery)\b/gi,'salary'],
  [/\b(r(oo|u)ba(ai|i|y)?|r(oo|u)pai)\b/gi,'rupees'],[/(\d) (rubies|ruby)\b/gi,'$1 rupees'],[/\b(delit|dilit|deleet|deleat|dilate)\b/gi,'delete'],
  [/(\d)(rupees?)\b/gi,'$1 $2'],[/(\d)-?(?=[\u0900-\u097F\u0B80-\u0BFF])/g,'$1 '],
  [/\bmake (?!up\b)(?=.*\d)/gi,'change '],[/\bnot (₹|rs\.? ?)?\d[\d,.]*( rupees?| rs)?( but)?(?=\s|$)/gi,' no '],[/\b\d+( rupees?)? (illa|illai|nahi|no|sorry) (?=(₹|rs )?\d)/gi,'no '],[/(^|\s)\d+( ரூபாய்?)? (இல்ல|இல்லை|नहीं) (?=₹?\d)/g,' no ']];
const GOAWAY=[[/\b(i |i'd |we )?(do not|don['’]?t) (want|need|add|keep)\b/gi,'delete'],[/\b(take|get|throw) (\S+ )?(out|off|away)\b/gi,'delete $2']];
function asSaid(t){
  for(const[a,b]of HEARD)t=t.replace(a,b);
  if(!/\d/.test(t))for(const[a,b]of GOAWAY)t=t.replace(a,(...m)=>b.replace('$2',m[2]||''));
  return t.replace(/[A-Za-z]+/g,w=>latStem(w.toLowerCase())===w.toLowerCase()?w:latStem(w.toLowerCase()));
}
const cap=n=>n?n[0].toUpperCase()+n.slice(1):'';
/* the name in some words: a known thing if there is one ("today morning I put petrol" → Petrol), else what is left */
function nameOf(words,first){
  const runs=[];let run=null,count=0,cword='';
  const end=()=>{if(run)runs.push(run);run=null},put=(w,m)=>{run=run||{w:[],m:null};run.w.push(w);if(m&&!run.m)run.m=m};
  words.forEach((raw,i)=>{
    const w=bare(raw);if(!w)return;
    const nx=bare(words[i+1]||''),nm=mapWord(nx)||nx,a=amtOf(w);
    if(a){if(a>1&&a<10&&Number.isInteger(a)&&!isUnit(nx))count=a;end();return}
    if(TIMEW[w]){end();if(MEALW.test(nm))put(TIMEW[w].toLowerCase());return}
    if(FILL.has(w)||CURW.test(w)||CORRW.has(w)||DELW.test(w)||ALLW.test(w)||LASTW.test(w)||isUnit(w)){end();return}
    const m=mapWord(w);if(m){put(w,m);return}
    if(VERBISH.test(w)){end();return}
    const n=nwLook(w);
    if(n&&n[0]==='v'&&n[1]>1&&n[1]<10&&Number.isInteger(n[1])&&nx){count=n[1];cword=w;end();return}
    put(/[\u0B80-\u0BFF]/.test(w)?w.replace(/ுக்கு$/,'்').replace(/(க்கு|கு)$/,''):w);
  });
  end();
  const text=r=>r.m?(/^(morning|evening|afternoon|night|noon)$/.test(r.w[0])?r.w[0]+' '+r.m.toLowerCase():r.m):r.w.slice(-4).join(' ');
  const isK=r=>!!r.m||!!guess(r.w.join(' ')),k=runs.filter(isK),known=k.length>0;
  const pick=known?(first?k[0]:k[k.length-1]):(first?runs[0]:runs[runs.length-1]);
  let note=pick?text(pick).trim().slice(0,60):'';
  if(note&&cword&&!known)note=cword+' '+note;
  if(known&&count)note=note.replace(/s$/i,'').replace(/^(.*[^v])ie$/i,'$1y')+' × '+count;
  return{note:cap(note),known,count:known?count:0,kept:runs.reduce((n,r)=>n+r.w.length,0)};
}
const noteOf=words=>nameOf(words,true).note;
/* the spoken list so far. Every phrase changes it: adds, corrects ("no, auto 80") or deletes ("haircut venam") */
/* base: the day picked on the screen, for everything said without a day of its own */
const newTalk=base=>({items:[],waits:[],n:0,base:base||null,carry:[],corr:false,date:null,bare:0});
const stem=w=>w.toLowerCase().replace(/s$/,'');
function findSaid(st,words){
  const want=words.flatMap(raw=>{const w=bare(raw),m=mapWord(w);return!w||amtOf(w)||FILL.has(w)&&!m||CORRW.has(w)||DELW.test(w)?[]:(m||w).split(' ').map(stem)});
  const am=words.map(amtOf).filter(Boolean);let best=null,top=0;
  st.items.forEach(e=>{
    const have=e.note.split(' ').map(stem);
    const hit=want.filter(w=>have.some(h=>h===w||w.length>3&&h.length>3&&(h.startsWith(w)||w.startsWith(h)))).length;
    const sc=hit*2+(am.includes(e.amount)&&(hit||!want.length)?1:0);
    if(sc&&sc>=top){best=e;top=sc}
  });
  return best;
}
function hear(st,text){
  const ev=[];
  let t=String(text||'').trim();if(!t)return ev;
  t=asSaid(t);
  t=t.replace(/\b\d{1,3}(?:,\d{2,3})*,\d{3}\b/g,m=>m.replace(/,/g,'')).replace(/\b(rs|inr)\.\s*/gi,'$1 ').replace(/([₹$€£])\s+(?=\d)/g,'$1');
  const segs=numify(t.replace(/\n+/g,' ; ').replace(/([;!?।]|,(?!\d)|\.(?!\d))/g,' $1 ')).split(/\s(?:[,;!?।\n.]|and|then|also|plus|aur|और|apram|appuram|அப்புறம்|அப்றம்|அப்புறமேட்டா|மற்றும்|matrum)(?=\s|$)/i);
  const gone=e=>{st.items.splice(st.items.indexOf(e),1);ev.push({t:'del',e})};
  const add=toks=>{
    if(!toks.length)return;
    const seg=toks.join(' '),nx=i=>bare(toks[i+1]||''),cur=CURW.test(seg);
    const content=i=>{const w=bare(toks[i]||'');return!!w&&!FILL.has(w)&&!CORRW.has(w)&&!amtOf(w)&&!TIMEW[w]&&!isUnit(w)};
    const sd=dateIn(seg);if(sd)st.date=sd;
    /* "2 coffees 120": a small number right before a word is a count; "at 5 pm" is a time */
    const am=[];toks.forEach((w,i)=>{const v=amtOf(w);if(v>0&&!isUnit(nx(i))&&!(v<10&&Number.isInteger(v)&&content(i+1)&&!/^(₹|rs)/i.test(w)))am.push(i)});
    if(!am.length){
      if(toks.some(isCorr)){
        const l=toks.filter(w=>!isCorr(w));
        for(let i=1;i<l.length;i++){
          const a=l.slice(0,i),to=nameOf(l.slice(i));if(!to.known)break;
          const e=nameOf(a).note?findSaid(st,a):a.some(w=>ITW.test(bare(w)))?st.items[st.items.length-1]:null;
          if(!e||e.note===to.note)continue;
          const c=e.kind==='income'?icat(to.note):guess(to.note)||'Other',plain=CATN.some(([,r])=>r.test(to.note))&&to.note.split(' ').length===1;
          if(!(plain&&stem(e.note)!==stem(e.cat)))e.note=to.note;
          e.cat=c;ev.push({t:'fix',e,to:to.note});return;
        }
        st.corr=true;
      }
      const n=nameOf(toks);if(!n.note)return;
      const b=st.bare&&st.items.find(e=>e.k===st.bare);
      if(b&&n.known&&!toks.some(isCorr)){b.note=n.note;b.cat=b.kind==='income'?icat(n.note):guess(n.note)||'Other';st.bare=0;ev.push({t:'add',e:b});return}
      if(n.known||n.kept<=3){st.carry=toks;if(n.known)ev.push({t:'wait',note:n.note})}
      return;
    }
    let fc=toks.findIndex((w,i)=>content(i));if(fc<0)fc=toks.length;
    const lead=am[0]<fc,last=am.length-1;
    am.forEach((ai,j)=>{
      const from=j?am[j-1]+1:0,to=j<last?am[j+1]:toks.length;
      const bef=lead&&j?[]:toks.slice(from,ai),aft=lead||j===last?toks.slice(ai+1,to):[];
      let ws=bef.concat(aft),A=nameOf(bef),B=nameOf(aft,true),n=A.known?A:B.known?B:A.note?A:B;
      if(!n.note&&j===0&&st.carry.length){n=nameOf(st.carry);ws=st.carry.concat(ws)}
      st.carry=j===last?[]:st.carry;
      let a=amtOf(toks[ai]);const raw=ws.join(' '),day=dateIn(raw)||sd||st.date,date=day||st.base||today(),isC=ws.some(isCorr)||(j===0&&st.corr);
      if(j===0)st.corr=false;
      if(n.count&&EACHW.test(raw))a*=n.count;
      a=r2(a);
      if(isC){
        const same=n.note?findSaid(st,n.note.split(' ')):st.items[st.items.length-1];
        if(same){same.amount=a;if(day){same.date=day;same.day=true}ev.push({t:'fix',e:same});return}
      }
      const kw=guess(n.note),income=kw?INCSURE.test(raw):INCW.test(raw)||INCW.test(seg)&&am.length===1;
      /* talk that only happens to hold a number is not an entry */
      if(!(n.known||income||cur||SPENDW.test(raw)||ws.length<=4)||a<10&&!(n.known||income||cur))return;
      const kind=income?'income':'expense',cat=income?icat(raw+' '+n.note):kw||'Other';
      const e={k:++st.n,kind,amount:a,note:n.note||(income?(cat==='Other income'?'Income':cat):cat),cat,date,day:!!day,repeat:false};
      st.items.push(e);st.bare=n.note||income?0:e.k;ev.push({t:'add',e});
    });
  };
  const run=toks=>{
    const d=toks.findIndex(w=>DELW.test(bare(w)));
    if(d<0||/\b(refund|cashback)\b/i.test(toks.join(' '))){add(toks);return}
    let la=-1;for(let i=0;i<d;i++)if(amtOf(toks[i]))la=i;
    const bef=toks.slice(la+1,d),aft=toks.slice(d+1);
    const says=l=>!!nameOf(l).note||l.some(w=>ALLW.test(bare(w))||LASTW.test(bare(w)));
    let goal,rest=[];
    if(says(bef)){add(toks.slice(0,la+1));goal=bef;rest=aft}
    else if(says(aft)||aft.some(amtOf)){
      add(toks.slice(0,la+1));
      let n=aft.findIndex(amtOf);if(n<0)n=aft.length;
      goal=aft.slice(0,n);
      if(!says(goal)){goal=aft.slice(0,n+1);rest=aft.slice(n+1)} /* "delete the 200" */
      else{ /* "delete haircut petrol 200": the first name goes, the rest is new */
        for(let i=1;i<=goal.length;i++)if(findSaid(st,goal.slice(0,i))){const more=nameOf(aft.slice(i,n)).note;rest=more?aft.slice(i):aft.slice(n+1);goal=goal.slice(0,i);break}
      }
    }else goal=toks.slice(0,d);
    if(goal.some(w=>ALLW.test(bare(w)))){if(st.items.length)ev.push({t:'clear',n:st.items.length});st.items=[]}
    else{
      const named=nameOf(goal).note||goal.some(amtOf),e=goal.some(w=>LASTW.test(bare(w)))||!named?st.items[st.items.length-1]:findSaid(st,goal)||(goal.some(w=>FIRSTW.test(bare(w)))?st.items[0]:null);
      if(e)gone(e);else if(named&&!says(goal.filter(w=>!amtOf(w))))ev.push({t:'miss',note:''});else if(named)ev.push({t:'miss',note:nameOf(goal).note});
    }
    st.carry=[];st.corr=false;
    if(rest.length)run(rest);
  };
  for(const seg of segs){const toks=seg.trim().split(/\s+/).filter(w=>w&&!/^[,;!?।.]$/.test(w));if(toks.length)run(toks)}
  return ev;
}
/* the phone gives a few guesses of what it heard; take the first one that makes the most sense */
function pickHeard(st,texts){
  const read=t=>{const ev=hear(JSON.parse(JSON.stringify(st)),t);return{t,am:ev.filter(v=>v.t==='add').map(v=>v.e.amount).join(),q:ev.length?Math.min(...ev.map(v=>v.t==='miss'?1:v.t==='wait'?2:v.t==='add'&&v.e.kind==='expense'&&!guess(v.e.note)?2:3)):0}};
  const all=texts.map(t=>String(t||'').trim()).filter(Boolean).slice(0,5).map(read);
  let best=all[0];for(const r of all.slice(1))if(r.q>best.q&&(!best.am||r.am===best.am))best=r;
  return best?best.t:'';
}
const readLocal=(...said)=>{const st=newTalk();for(const t of said)hear(st,t);return st.items};
function fixAI(v){
  if(!v||typeof v!=='object')return null;
  const a=typeof v.amount==='number'?v.amount:parseFloat(String(v.amount||'').replace(/[^\d.]/g,''));
  if(!(a>0)||!isFinite(a))return null;
  const kind=v.kind==='income'?'income':'expense',note=String(v.note||'').trim().slice(0,60),list=catsFor(kind,null,true);
  const cat=list.includes(v.category)?v.category:kind==='income'?icat(note):(guess(note)||'Other');
  return{kind,amount:r2(a),note:note||cat,cat,date:okDate(v.date)?v.date:today(),repeat:false};
}
function aiPrompt(text,current){
  const d=new Date(),L=S().lang,ln=L==='auto'?'':(LANGS.find(x=>x[0]===L)||[])[1];
  return`You keep a live list of money entries from what a person is saying, while they are still talking. They may speak any language, or mix languages, for example Tamil, Tanglish (Tamil in English letters), Hindi, Hinglish, Telugu, Malayalam, Kannada, Marathi, Bengali, Gujarati, Punjabi, Urdu, Arabic, Spanish, French, German, Indonesian, Chinese or English.${ln?` They chose ${ln} as their language.`:''} The text comes from speech-to-text, so expect odd spellings.
Today is ${d.toLocaleDateString('en-GB',{weekday:'long'})}, ${today()} (YYYY-MM-DD). Their currency is ${S().currency}.
Expense categories, use exactly one: ${catsFor('expense').join(', ')}.
Income categories, use exactly one: ${catsFor('income',null,true).join(', ')}.
Rules:
- Read the WHOLE text and return the final list after every correction. Words like "no", "sorry", "not that", "wrong", "actually", "change", "இல்ல", "இல்லை", "illa", "nahi", "galat", "no, espera" fix or remove earlier entries. Never keep both the old and the corrected version. "No, lunch is 50 and auto is 200" changes those two amounts.
- One entry per separate amount: "200 lunch and 50 auto" is two entries.
- kind is "income" for money they received or earned (salary, sambalam, சம்பளம், got, received, credited, refund, bonus, rent received, வந்துச்சு, கிடைச்சுது, मिला, आया, sueldo, salaire), otherwise "expense".
- amount is a positive number. Turn number words in any language into digits: இருநூறு=200, ஐம்பது=50, ஆயிரத்து ஐநூறு=1500, ரெண்டாயிரம்=2000, ஒரு லட்சம்=100000, "fifteen hundred"=1500, "two fifty"=250, "2.5k"=2500, "do sau"=200, "dedh hazaar"=1500, "doscientos"=200.
- note: 1 to 3 words in English naming it, first letter capital, such as "Lunch", "Auto", "Electricity bill", "Salary". Keep shop and app names.
- date: YYYY-MM-DD. Use today unless they name a day: "yesterday", "நேத்து", "nethu", "kal" (yesterday when talking about spending), "ayer", "hier", "on Monday", or a date.
- Words like "delete", "remove", "cancel", "venam", "வேண்டாம்", "hatao" take that entry out of the list.
- Leave out anything without an amount yet, and talk that is not about money, for example when the sentence is cut off mid-way.
- reply: one short friendly line in the language they mostly used (Tamil script for Tamil), summing up the counts and totals, for example "3 expenses, ₹1,750 in total." or "3 செலவுகள், மொத்தம் ₹1,750." Mention income separately.
${current?`What is on their screen now (they may have edited it by hand; keep their edits unless their words change that entry): ${JSON.stringify(current)}
`:''}Reply with only JSON like {"items":[{"kind":"expense","amount":200,"note":"Lunch","category":"Food","date":"${today()}"}],"reply":"..."}.

What they said:
"""${text.slice(0,4000)}"""`;
}

/* ---------- capabilities, with browser fallbacks when opened on its own ---------- */
let dict=null,sample=null,downloads=null,sampleOff=false;
const OFF=['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed','unavailable'];
/* words this person is likely to say: categories, commands and names used before */
const voiceHints=()=>[...new Set([...catsFor('expense'),...catsFor('income'),'rupees','delete','change','salary','petrol','auto','tea','lunch',...all().slice(-300).map(e=>e.note)])].filter(w=>w&&w.length<30).slice(0,120);
function webDict(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
  let rec=null,onLevel=()=>{},cbP=()=>{},cbF=()=>{},cbS=()=>{},stopping=false,reason=null;
  return{
    onLevel(f){onLevel=f},onPartial(f){cbP=f},onFinal(f){cbF=f},onState(f){cbS=f},
    start(o){return new Promise((res,rej)=>{
      try{rec=new SR()}catch(e){rej({code:'unavailable'});return}
      const L=o&&o.language,loc=L&&(LANGS.find(x=>x[0]===L)||[])[2];
      rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=5;rec.hints=voiceHints();
      /* a phone set to US or UK English still hears Indian English better as en-IN */
      rec.lang=loc||(/^en/i.test(navigator.language||'en')&&S().currency==='INR'?'en-IN':navigator.language);
      let started=false;stopping=false;reason=null;
      rec.onlevel=v=>onLevel(v);
      rec.onstart=()=>{started=true;cbS({state:'listening'});res()};
      rec.onresult=ev=>{let part='';for(let i=ev.resultIndex;i<ev.results.length;i++){const r=ev.results[i];if(r.isFinal)cbF({text:' '+r[0].transcript.trim(),guesses:Array.from(r,x=>x.transcript)});else part+=r[0].transcript}if(part.trim())cbP({text:part.trim()})};
      rec.onerror=ev=>{const c=ev.error==='not-allowed'||ev.error==='service-not-allowed'?'not_granted':ev.error==='language-not-supported'?'unavailable':ev.error==='no-speech'||ev.error==='aborted'?null:'upstream_error';if(!started){rej({code:c||'dismissed'});return}if(c)reason=c};
      rec.onend=()=>{cbS({state:'idle',reason:reason||(stopping?'stopped':'ended')});rec=null};
      cbS({state:'starting'});
      try{rec.start()}catch(e){rej({code:'unavailable'})}
    })},
    stop(){stopping=true;try{rec&&rec.stop()}catch(e){}return Promise.resolve()}
  };
}
const webDl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
function dictState({state,reason}){
  if(state==='listening'&&sp.state!=='listening')snd.go('on');
  sp.state=state;renderSpState();
  if(state!=='idle')return;
  if(sp.part){const p=sp.part;sp.part='';sp.fin=(sp.fin+' '+p).trim();if(!useAI())said(p)}
  sp.mute=false;
  if(!$('D-speak').open){sp.again=false;renderItems();return}
  if(sp.again){sp.again=false;renderItems();startDict();return}
  if(reason&&reason!=='stopped'&&reason!=='ended'&&!sp.go)grow();
  if(reason==='not_granted'){sp.noVoice=true;showEdit();spMsg('Voice is off for this app. You can type instead.')}
  else if(reason==='unavailable')spMsg('Voice isn’t available here. Type instead.');
  else if(reason==='upstream_error'||reason==='rate_limited')spMsg('The microphone stopped. Tap it to go on.');
  if(sp.go){sp.go=false;finish()}else if(useAI())schedule(0);
}
function wireDict(d){
  dict=d;
  d.onPartial(({text})=>{if(sp.mute)return;sp.part=text;if(sp.mode==='ask')renderHint();else if(useAI())schedule(1100);else renderItems()});
  d.onFinal(({text,guesses})=>{
    if(sp.mute)return; /* thrown away */
    sp.part='';sp.fin=(sp.fin+' '+text.trim()).trim();
    if(useAI()&&sp.mode==='add')schedule(250);else said(guesses&&guesses.length>1?pickHeard(sp.st,guesses):text);
  });
  d.onState(dictState);
  if(d.onLevel)d.onLevel(v=>orb.level(v));
}
if(window.claude&&window.claude.use){
  claude.use('dictation').then(d=>{const w=d||webDict();if(w)wireDict(w)}).catch(()=>{const w=webDict();if(w)wireDict(w)});
  claude.use('sample').then(s=>{sample=s}).catch(()=>{});
  claude.use('downloads').then(d=>{downloads=d||webDl;render()}).catch(()=>{downloads=webDl;render()});
}else{const w=webDict();if(w)wireDict(w);downloads=NA?NA.downloads:webDl}

/* ---------- choosing a day and a category ---------- */
function dayChips(v,pick,id){
  if(pick)return`<label class="sr" for="${id}">Date</label><input type="date" class="dayp" id="${id}" value="${esc(v)}" max="${today()}">`;
  const l=[[today(),'Today'],[daysAgo(1),'Yesterday']];if(!l.some(x=>x[0]===v))l.push([v,dShort(v)]);l.push(['pick','Pick a date…']);
  return`<label class="sr" for="${id}">Which day</label><select class="dayp" id="${id}">${l.map(([d,t])=>`<option value="${d}"${d===v?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
}
function wireDays(el,id,draw,set){
  $(el).addEventListener('change',e=>{
    const v=e.target.value;
    if(v==='pick'){draw(true);const i=$(id);i.focus();try{i.showPicker()}catch(err){}}
    else if(okDate(v))set(v);
  });
}
function catChips(el,kind,cur,front){
  const adding=$(el).dataset.add==='1',list=catsFor(kind,cur);if(front&&list.includes(front))list.unshift(...list.splice(list.indexOf(front),1));
  $(el).innerHTML=list.map(c=>`<button type="button" class="cat" ${tint(c)} data-c="${esc(c)}" aria-pressed="${c===cur}">${esc(catText(c))}</button>`).join('')
    +(adding?`<span class="catnew"><input maxlength="24" placeholder="New category" aria-label="New category"><button type="button" data-cadd>Add</button></span>`:`<button type="button" class="cat plus" data-cnew>+ Add category</button>`);
}
function wireCats(el,kind,set){
  const box=$(el),add=()=>{
    const v=box.querySelector('input').value.trim().replace(/\s+/g,' ').slice(0,24);if(!v){box.querySelector('input').focus();return}
    const k=kind()==='income'?'income':'expense',old=catsFor(k,null,true).find(c=>c.toLowerCase()===v.toLowerCase()||catText(c).toLowerCase()===v.toLowerCase()),name=old||v[0].toUpperCase()+v.slice(1);
    box.dataset.add='';if(!old)saveSet({...S(),cats:{...S().cats,[k]:[...S().cats[k],name]}});set(name);
  };
  box.addEventListener('click',e=>{
    const b=e.target.closest('[data-c]');
    if(b){box.dataset.add='';set(b.dataset.c)}
    else if(e.target.closest('[data-cnew]')){box.dataset.add='1';set(null);box.querySelector('input').focus()}
    else if(e.target.closest('[data-cadd]'))add();
  });
  box.addEventListener('keydown',e=>{if(e.target.matches('input')){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();add()}}});
}

/* ---------- say it ---------- */
/* Without AI each phrase changes the list at once (hear). With AI (inside Claude) the whole talk is read again each time. */
const sp={mode:'add',ask:null,chat:[],saved:false,story:[],born:new Map(),marks:new Map(),gone:[],cap:[],quiet:false,hide:0,reading:false,mic:null,st:newTalk(),get items(){return this.st.items},set items(v){const b=this.st.base;this.st.items=b?v.map(e=>e.date===today()?{...e,date:b}:e):v},pick:false,back:null,typed:null,fin:'',part:'',reply:'',edited:false,tok:0,timer:0,ctrl:null,pend:null,last:'',busy:false,state:'idle',go:false,noVoice:false,t0:0,msg:'',undo:false};
const useAI=()=>!!sample&&!sampleOff;
const copy=o=>JSON.parse(JSON.stringify(o));
/* the voice screen's own sounds, all made here from water drops: a tone that slides up like a bubble, or down when something leaves.
   [start, from Hz, to Hz, length, loudness] */
const snd=(()=>{
  const S={
    on:[[0,170,540,.36,1],[.1,900,1500,.07,.3],[.15,1250,1900,.06,.24],[.23,760,1300,.09,.3],[.27,1500,2200,.05,.2],[.36,1100,1750,.07,.2]],
    off:[[0,520,190,.28,.7]],
    ask:[[0,360,520,.13,.7],[.14,540,1180,.22,.8]],
    add:[[0,400,1080,.17,1],[.08,1450,2100,.06,.28]],
    fix:[[0,560,840,.11,.8],[.09,880,600,.15,.8]],
    del:[[0,820,170,.27,1],[.2,300,210,.1,.35]],
    cat:[[0,300,760,.18,.9],[.1,620,1200,.13,.6],[.19,1000,1800,.1,.45]],
    no:[[0,300,215,.16,.8],[.15,250,185,.18,.7]],
    save:[[0,200,700,.32,1],[.09,700,1250,.09,.4],[.16,950,1600,.08,.36],[.22,1250,1950,.07,.3],[.29,1600,2400,.06,.24]]};
  let c=null,out=null,until=0;
  /* a little echo, as in a well */
  const room=x=>{const g=x.createGain(),d=x.createDelay(.3),f=x.createBiquadFilter(),b=x.createGain();g.gain.value=.2;d.delayTime.value=.085;f.type='lowpass';f.frequency.value=2200;b.gain.value=.27;g.connect(x.destination);g.connect(d);d.connect(f);f.connect(b);b.connect(d);b.connect(x.destination);return g};
  const play=(x,to,name,t)=>{for(const[at,a,z,len,v]of S[name]){
    const o=x.createOscillator(),g=x.createGain(),s=t+at;
    o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(z,s+len*.7);
    g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.006);g.gain.exponentialRampToValueAtTime(.0001,s+len);
    o.connect(g);g.connect(to);o.start(s);o.stop(s+len+.02);
  }};
  const long=name=>Math.max(...S[name].map(d=>d[0]+d[3]));
  return{names:Object.keys(S),room,play,long,
    /* called from a tap, so the browser allows sound */
    wake(){try{if(!c){c=new AudioContext();out=room(c)}if(c.state==='suspended')c.resume().catch(()=>{})}catch(e){c=null}},
    go(name){if(!c||c.state==='closed')return;try{play(c,out,name,c.currentTime+.01);until=performance.now()+long(name)*1000+220;snd.last=name}catch(e){}},
    /* true while a sound of our own is in the air: the microphone must not take it for talk */
    ours:()=>performance.now()<until};
})();
/* the liquid drop: a round of sky that swells and ripples with the voice, and rests when paused. When it has something to say
   ("Thinking", "Oh, Lunch?", "How much?") a bubble leaves it with the words inside and later melts back; the drop itself
   never has words on it */
const orb=(()=>{
  const box=$('wave'),cv=document.createElement('canvas'),x=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)');
  box.append(cv);
  let toneT=0,raf=0,last=0,t=0,lv=0,to=0,live=0,think=0,heard=0,says=0,frames=[],end=0,txt='',ta=0,since=0,out=0,vo=0,rb=36,lay=null;
  const TAU=Math.PI*2,fam=getComputedStyle(box).fontFamily,at=(X,Y,a,r)=>[X+r*Math.cos(a),Y+r*Math.sin(a)];
  const glow=(X,Y,r,c)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.45,`rgba(${c},.55)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)};
  const blob=(X,Y,r,w,k)=>{x.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,q=r+w*(Math.sin(a*2+t*1.3+k)+.7*Math.sin(a*3-t*1.9+1+k)+.45*Math.sin(a*5+t*2.7+2)),p=at(X,Y,a,q);i?x.lineTo(...p):x.moveTo(...p)}x.closePath()};
  /* the liquid neck between two rounds; it gets thin as they part and is gone at `far` */
  function neck(X,Y,r,X2,Y2,r2,far){
    const d=Math.hypot(X2-X,Y2-Y),v=.55*Math.min(1,1-(d-r-r2)/far);if(v<=.09||d<=Math.abs(r-r2)+1)return;
    const ac=n=>Math.acos(Math.max(-1,Math.min(1,n))),near=d<r+r2,u=near?ac((r*r+d*d-r2*r2)/(2*r*d)):0,u2=near?ac((r2*r2+d*d-r*r)/(2*r2*d)):0;
    const g=Math.atan2(Y2-Y,X2-X),s=ac((r-r2)/d),A=u+(s-u)*v,B=Math.PI-u2-(Math.PI-u2-s)*v,p1=at(X,Y,g+A,r),p2=at(X,Y,g-A,r),p3=at(X2,Y2,g+B,r2),p4=at(X2,Y2,g-B,r2);
    const h=Math.min(v*2.4,Math.hypot(p1[0]-p3[0],p1[1]-p3[1])/(r+r2))*Math.min(1,d*2/(r+r2)),Q=Math.PI/2;
    x.beginPath();x.moveTo(...p1);x.bezierCurveTo(...at(...p1,g+A-Q,r*h),...at(...p3,g+B+Q,r2*h),...p3);x.lineTo(...p4);x.bezierCurveTo(...at(...p4,g-B-Q,r2*h),...at(...p2,g-A+Q,r*h),...p2);x.closePath();x.fill();
  }
  /* words set in a round: the split into lines that needs the smallest bubble; smaller letters, then a cut, when it is too long */
  function fit(s,px,max){
    const w=s.split(' '),n=w.length,sets=[[s]];
    for(let i=1;i<n;i++){sets.push([w.slice(0,i).join(' '),w.slice(i).join(' ')]);for(let j=i+1;j<n;j++)sets.push([w.slice(0,i).join(' '),w.slice(i,j).join(' '),w.slice(j).join(' ')])}
    const need=(l,p)=>{x.font=`600 ${p}px ${fam}`;return Math.max(...l.map((q,i)=>Math.hypot(x.measureText(q).width/2,(Math.abs(i-(l.length-1)/2)*1.18+.36)*p)))+p*.62};
    let l=sets.reduce((a,b)=>need(b,px)<need(a,px)-1?b:a),r=need(l,px);
    while(r>max&&px>11){px-=.5;r=need(l,px)}
    while(r>max){const i=l.reduce((a,q,k)=>x.measureText(q).width>x.measureText(l[a]).width?k:a,0),q=l[i].replace(/…$/,'');if(q.length<3)break;l=l.map((z,k)=>k===i?q.slice(0,-1)+'…':z);r=need(l,px)}
    return{l,px,r:Math.max(max*.62,Math.min(max,r))};
  }
  function draw(d){
    const dpr=Math.min(3,window.devicePixelRatio||1),W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
    const cw=Math.round(W*dpr),ch=Math.round(H*dpr);if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
    x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
    const m=H/2,r=m*(.58+.03*live+.13*lv),w=r*(.008+.01*live+.036*lv+.01*think);
    if(txt){const max=Math.min(62,H*.355,(W-m*1.36-26)/2),key=txt+'|'+Math.round(H)+'|'+W;if(!lay||lay.key!==key)lay={key,...fit(txt,H>200?18:16,max)}}
    if(lay)rb+=(lay.r-rb)*(1-Math.exp(-d*14));
    /* the pair stays in the middle: the drop makes room, the bubble comes out to the right and a little up. While Google
       reads, the bubble touches the drop and parts again */
    const o=Math.max(0,out),b=rb*(.3+.7*Math.min(1.06,o)),sway=still.matches?0:Math.sin(t*1.5),gap=13+2*sway-think*(still.matches?0:11+11*Math.sin(t*1.25)),D=Math.max(0,r+b+gap)*o,an=-.3+.05*sway;
    const cx=W/2-o*(rb+7),cy=m+o*H*.05,X=cx+D*Math.cos(an),Y=Math.max(b+8,cy+D*Math.sin(an));
    x.fillStyle='#7cc4ff';blob(cx,cy,r,w,0);x.fill();
    if(o>.02){neck(cx,cy,r*.93,X,Y,b*.96,r*.07+b*.04+9);blob(X,Y,b,b*.012,2);x.fill()}
    /* colour only where the liquid is */
    x.globalCompositeOperation='source-atop';
    const g=x.createLinearGradient(0,cy-r,0,cy+r);g.addColorStop(0,'#d9f0ff');g.addColorStop(.42,'#7cc4ff');g.addColorStop(1,'#0a6cff');x.fillStyle=g;x.fillRect(0,0,W,H);
    const s=t*.55,p=r*(.42+.12*lv);
    glow(cx+p*Math.cos(s),cy+r*.5+p*.4*Math.sin(s*1.3),r*.8,'0,88,240');
    glow(cx+p*Math.cos(s*.8+2.2),cy-r*.05+p*.7*Math.sin(s+1),r*.72,'120,214,255');
    glow(cx+p*1.1*Math.cos(s*1.1+4),cy-r*.42+p*.5*Math.sin(s*.9+3),r*(.7+.1*lv),'255,255,255');
    glow(cx+p*Math.cos(s*.7+5.4),cy+r*.12+p*.6*Math.sin(s*1.2+.5),r*(.62+.16*lv),'214,240,255');
    if(o>.02){
      /* the bubble is the same sky, lighter, so the words are easy to read */
      const k=x.createRadialGradient(X-b*.25,Y-b*.35,b*.1,X,Y,b*1.12);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.55,'rgba(214,238,255,1)');k.addColorStop(.88,'rgba(126,196,255,1)');k.addColorStop(1,'rgba(126,196,255,0)');
      x.globalAlpha=Math.min(1,o*1.4);x.fillStyle=k;x.beginPath();x.arc(X,Y,b*1.12,0,TAU);x.fill();x.globalAlpha=1;
    }
    /* the light around it goes behind */
    x.globalCompositeOperation='destination-over';
    const halo=(X,Y,r,R,f)=>{const h=x.createRadialGradient(X,Y,r*.8,X,Y,R);h.addColorStop(0,`rgba(70,160,255,${f*(.1+.12*live+.3*lv)})`);h.addColorStop(.6,`rgba(70,160,255,${f*(.03+.03*live+.06*lv)})`);h.addColorStop(1,'rgba(70,160,255,0)');x.fillStyle=h;x.fillRect(0,0,W,H)};
    halo(cx,cy,r,H-cy,1);
    x.globalCompositeOperation='source-over';
    if(ta>.02&&lay&&txt){
      x.globalAlpha=ta;x.fillStyle='#04214d';x.font=`600 ${lay.px*b/rb}px ${fam}`;x.textAlign='center';x.textBaseline='middle';
      lay.l.forEach((q,i)=>x.fillText(q,X,Y+(i-(lay.l.length-1)/2)*lay.px*1.18));x.globalAlpha=1;
    }
    cv.style.opacity=(.5+.5*Math.max(live,think,Math.min(1,o))).toFixed(2);
  }
  function step(n){
    raf=0;if(!$('D-speak').open)return;
    const d=Math.min(.05,(n-last)/1000||.016);last=n;
    const on=sp.state==='listening',mix=(a,b,k)=>a+(b-a)*(1-Math.exp(-d*k));
    /* a browser that gives no sound level gets a calm swell of its own */
    const goal=n<says?.3+.4*Math.abs(Math.sin(n/115)*Math.sin(n/290)):!on?0:n-heard<400?to:.22+.16*Math.sin(n/520)+.08*Math.sin(n/210);
    lv=mix(lv,goal,goal>lv?16:6);live=mix(live,on?1:0,5);think=mix(think,sp.reading?1:0,5);
    box.classList.toggle('reading',sp.reading);$('askMic').classList.toggle('reading',sp.reading);
    if(frames.length){if(!end)end=n+frames[0][1];else if(n>end){frames.shift();end=0}}
    /* a quick answer needs no "Thinking" */
    if(!sp.reading)since=n;
    const want=frames.length?frames[0][0]:sp.reading&&n-since>900?'Thinking':'';
    /* paused with nothing to say: it lies down flat */
    box.classList.toggle('sleep',sp.state==='idle'&&!want&&out<.06&&sp.mode==='add'&&!sp.saving);
    if(want!==txt){ta=mix(ta,0,20);if(ta<.06){txt=want;box.dataset.says=txt}}else ta=mix(ta,txt&&out>.7?1:0,12);
    if(still.matches)out=want?1:0;else{vo+=((want?1:0)-out)*150*d-vo*17*d;out+=vo*d}
    if(!still.matches)t+=d*(.35+.75*live+2.4*lv+1.6*think);
    draw(d);raf=requestAnimationFrame(step);
  }
  return{still:()=>still.matches,
    /* orange for money that went, green for money that came, for a moment */
    tone(k){box.dataset.tone=k;clearTimeout(toneT);toneT=setTimeout(()=>{delete box.dataset.tone},1500)},
    /* each part: the words and for how long, in ms. Nothing: quiet again */
    say(...f){frames=f;end=0;if(f.length)says=performance.now()+(f.length>1?1300:500)},level(v){to=Math.max(0,Math.min(1,v));heard=performance.now()},run(){if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}};
})();
const langName=()=>{const l=S().lang;return(LANGS.find(x=>x[0]===l)||LANGS[0])[1]};
function clearTalk(base){sp.story=[];sp.pick=false;sp.st=newTalk(base);sp.back=sp.typed=null;sp.fin=sp.part=sp.reply=sp.last='';sp.edited=false;sp.born=new Map();sp.marks=new Map();sp.gone=[];sp.cap=[];orb.say();$('spItems').innerHTML='';sp.tok++;$('spEdit').value=''}
const spDay=()=>sp.st.base||today();
const renderDays=()=>{$('spDates').innerHTML=dayChips(spDay(),sp.pick,'spDate')};
function setSpDay(d){
  const old=spDay(),move=st=>{if(!st)return;st.base=d===today()?null:d;st.date=null;for(const e of st.items)if(e.date===old&&!e.day)e.date=d};
  move(sp.st);move(sp.typed);sp.back=null;sp.pick=false;sp.undo=false;renderDays();renderItems();
}
/* what was said and not added yet is kept (also when the phone closes the app) and waits in a bar above the tabs */
const spN=()=>sp.st.items.length+sp.st.waits.length;
function keepTalk(){
  const n=spN(),L=sp.st.items,E=exp(L),I=inc(L),shut=!$('D-speak').open,j=n&&!sp.quick?sp.st:null;
  if(!DEMO&&JSON.stringify(j)!==JSON.stringify(ui.talk||null)){ui.talk=j&&copy(j);saveUi()}
  $('spWait').hidden=!(n&&shut);document.body.classList.toggle('waiting',!!(n&&shut));if(!n||!shut)return;
  $('spWaitN').textContent=`${n} waiting`+(E.length?' · '+money(sum(E)):I.length?' · +'+money(sum(I)):'');$('spWaitAdd').hidden=!L.length;
}
{const t=ui.talk,ok=l=>Array.isArray(l)&&l.every(e=>e&&typeof e.note==='string'&&typeof e.cat==='string'&&typeof e.amount==='number'&&(e.kind==='income'||e.kind==='expense'));if(t&&ok(t.items)&&ok(t.waits)&&t.items.every(e=>okDate(e.date)))sp.st={...newTalk(),...t}}
$('spWaitAdd').addEventListener('click',()=>saveAll());
/* the drop grows out of the button that was tapped and becomes the voice screen; closing, it goes back into the dock */
const mid=r=>[r.left+r.width/2,r.top+r.height/2];
function flyIn(a){
  const d=$('D-speak'),w=$('wave');d.classList.toggle('open1',!calm()&&!w.hidden&&!!a.width);if(calm()||w.hidden||!a.width)return;
  const D=d.getBoundingClientRect(),W=w.getBoundingClientRect(),[x,y]=mid(a),[X,Y]=mid(W),at=`at ${x-D.left}px ${y-D.top}px`,o={duration:560,easing:'cubic-bezier(.4,0,.15,1)'};
  d.animate([{clipPath:`circle(${a.width/2}px ${at})`},{clipPath:`circle(${Math.hypot(D.width,D.height)}px ${at})`}],{...o,duration:620});
  const f=document.createElement('div');f.className='fly';d.append(f);
  f.animate([{transform:`translate(${x}px,${y}px) scale(${a.width/100})`},{transform:`translate(${X}px,${Y}px) scale(${W.height*.0062})`,offset:.8},{transform:`translate(${X}px,${Y}px) scale(${W.height*.0058})`}],{...o,fill:'forwards'}).finished.catch(()=>{}).then(()=>f.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).finished).catch(()=>{}).then(()=>f.remove());
  w.animate([{opacity:0},{opacity:0,offset:.75},{opacity:1}],{duration:740});
}
function flyOut(){
  const d=$('D-speak'),w=$('wave'),b=spN()?document.querySelector('.spwait .fly'):document.querySelector('.voice');if(!d.open||calm()||!w.offsetWidth||sp.saved||sp.quick)return;
  if(spN())$('spWait').hidden=false;
  const D=d.getBoundingClientRect(),B=b.getBoundingClientRect(),W=w.getBoundingClientRect(),[x,y]=mid(B),[X,Y]=mid(W),at=`at ${x-D.left}px ${y-D.top}px`,o={duration:400,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'};
  const g=document.createElement('div'),f=document.createElement('div');g.className='ghost';g.style.cssText=`left:${D.left}px;top:${D.top}px;width:${D.width}px`;f.className='fly';document.body.append(g,f);
  g.animate([{clipPath:`circle(${Math.hypot(D.width,D.height)}px ${at})`},{clipPath:`circle(${B.width/2}px ${at})`}],o);
  f.animate([{transform:`translate(${X}px,${Y}px) scale(${W.height*.0058})`},{transform:`translate(${x}px,${y}px) scale(${B.width/100})`}],o);
  setTimeout(()=>{g.remove();f.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'});setTimeout(()=>f.remove(),200)},400);
}
$('D-speak').close=function(){flyOut();HTMLDialogElement.prototype.close.call(this)};
$('D-speak').addEventListener('cancel',e=>{if(sure(false))e.preventDefault();else flyOut()});
/* only Cancel throws the list away, and it asks first */
function sure(on){const was=!$('spSure').hidden;$('spSure').hidden=!on;$('D-speak').classList.toggle('sure',on);if(on){$('spSureT').textContent=`Throw away ${spN()} ${spN()===1?'item':'items'}?`;$('spKeep').focus()}return was}
const throwAway=()=>{sure(false);if(sp.mic===gVoice)gVoice.drop();else sp.mute=sp.state!=='idle';clearTalk();$('D-speak').close();keepTalk()};
$('spCancel').addEventListener('click',()=>{settle();if(spN())sure(true);else throwAway()});
$('spKeep').addEventListener('click',()=>sure(false));$('spDrop').addEventListener('click',()=>{snd.go('del');throwAway()});
/* the grabber can also be pulled down */
$('spGrab').addEventListener('pointerdown',e=>{const y=e.clientY,g=$('spGrab');try{g.setPointerCapture(e.pointerId)}catch(x){}g.addEventListener('pointerup',u=>{if(u.clientY-y>30&&$('D-speak').open)$('D-speak').close()},{once:true})});
function openSpeak(day,from,quick){
  const a=(from||document.querySelector('.voice')).getBoundingClientRect();sp.saved=sp.saving=false;
  if(VOICE_URL&&!gkey&&ui.gv===undefined){$('D-gask').dataset.day=day||'';$('D-gask').showModal();return}
  for(const id of['D-type','D-his','D-card'])if($(id).open)$(id).close();
  sure(false);sp.chat=[];if(spN()){sp.pick=false;orb.say()}else clearTalk(okDate(day)&&day!==today()?day:null);
  spMsg('');renderDays();$('spWait').hidden=true;document.body.classList.remove('waiting');
  sp.quick=!!quick;$('D-speak').classList.toggle('quick',sp.quick);
  if(!$('D-speak').open)sp.quick?$('D-speak').show():$('D-speak').showModal();
  setMode('add');orb.run();keepTalk();
  /* the last words of before are still being read: listening starts right after */
  if(mic()&&!sp.noVoice){$('spEdit').hidden=true;if(sp.state==='idle')startDict();else sp.again=true}
  else{showEdit();spMsg(sp.noVoice?'Voice is off for this app. You can type instead.':'Voice isn’t available in this browser. You can type instead.')}
  renderItems();renderSpState();if(!sp.quick)flyIn(a);
}
/* hold the voice button and talk; let go and it is added, without the big screen. When something is missing (an amount, a
   microphone) the big screen comes after all, with what was said so far */
function grow(){if(!sp.quick)return;sp.quick=false;const d=$('D-speak');d.classList.remove('quick');if(d.open){HTMLDialogElement.prototype.close.call(d);d.showModal();orb.run()}}
function quickOff(t){if(!sp.quick)return;clearTalk();$('D-speak').close();if(t)toast(t)}
{let ht=0,held=false;const b=document.querySelector('.voice'),up=()=>{
  clearTimeout(ht);if(!held)return;held=false;suppress=true;setTimeout(()=>suppress=false,80);
  if(!sp.quick)return;
  if(sp.state==='starting')quickOff('Hold the button, talk, then let go');
  else if(sp.state==='idle')finish();else{$('spH').textContent='One moment…';stopDict(true)}
};
b.addEventListener('pointerdown',e=>{if(e.button||!mic()||sp.noVoice||document.body.classList.contains('slim'))return;clearTimeout(ht);ht=setTimeout(()=>{held=true;if(spN()){openSpeak(null,b);return}openSpeak(null,b,true);$('spH').textContent='Talk, then let go'},340)});
b.addEventListener('contextmenu',e=>e.preventDefault());
for(const n of['pointerup','pointercancel'])document.addEventListener(n,up)}
function startDict(){
  snd.wake();
  const d=mic();if(!d)return;const L=S().lang;sp.mic=d;
  sp.state='starting';renderSpState();
  (L==='auto'?d.start():d.start({language:L})).catch(e=>{
    const c=e&&e.code;
    if(d===gVoice&&c==='unavailable'&&dict){gOff=Date.now()+6e5;sp.state='idle';startDict();return}
    if(c==='not_granted'){sp.noVoice=true;showEdit();spMsg('Voice is off for this app. You can type instead.')}
    else if(c==='unavailable'){if(L!=='auto')spMsg(`${langName()} voice isn’t available here yet. Pick Auto in You.`);else{sp.noVoice=true;showEdit();spMsg('Voice isn’t available here. You can type instead.')}}
    else if(c==='dismissed')spMsg('Tap the voice button when you’re ready.');
    else if(c!=='stopped')spMsg('Couldn’t start the mic. Tap it to try again.');
    sp.state='idle';renderSpState();
  });
}
/* how: 'quiet' the list already shows it (only a screen reader gets it), else a small note at the bottom */
function spMsg(t,undo,how){
  clearTimeout(sp.hide);sp.quiet=how==='quiet';sp.msg=t;sp.undo=!!undo;
  if(sp.msg&&!sp.quiet)sp.hide=setTimeout(()=>{if(sp.state!=='idle'){sp.msg='';sp.undo=false;renderAi()}},undo?7000:5000);
  renderAi();renderHint();
}
/* A thing that was named and has no amount yet is a row of its own (st.waits): amount 0, same numbering as the entries, so
   it keeps its place when the amount comes. */
const rowsOf=st=>[...st.items,...st.waits].sort((a,b)=>(a.k||0)-(b.k||0));
const sameThing=(a,b)=>{const A=String(a||'').split(' ').map(stem),B=String(b||'').split(' ').map(stem);return A.every(w=>B.includes(w))||B.every(w=>A.includes(w))};
const catOf=(kind,note)=>kind==='income'?icat(note):guess(note)||'Other';
function addWait(st,kind,note,cat){const e={k:++st.n,kind,amount:0,note,cat:cat||catOf(kind,note)};st.waits.push(e);return{t:'wait',note,e}}
const dropWait=(st,w)=>{st.waits=st.waits.filter(x=>x!==w)};
/* entry e is what w was waiting for */
function fillWait(st,w,e){dropWait(st,w);if(st.bare===e.k)st.bare=0;e.k=w.k;if(!st.items.includes(e))st.items.push(e);st.items.sort((a,b)=>a.k-b.k)}
/* hear(), with the waiting names kept as rows */
const QTY=/(^|\s)(half|quarter|one|two|three|[½¼¾]|\d+(?:\.\d+)?|அரை|கால்|முக்கால்|ஒரு|arai|kaal|oru|aadha)\s*(a\s+)?(kgs?|kilos?|grams?|gms?|lit(?:er|re)s?|கிலோ|கிராம்|லிட்டர்)(?=\s|$)/gi;
function listen(st,text){
  if(st.waits.length)text=String(text||'').replace(QTY,' '); /* "half kg 200": how much of it, not a name */
  const toks=asSaid(String(text||'')).split(/\s+/).filter(Boolean),del=toks.some(w=>DELW.test(bare(w))),corr=toks.some(isCorr),last=st.waits[st.waits.length-1],out=[];
  if(del&&last){
    if(toks.some(w=>ALLW.test(bare(w)))){st.waits=[];const ev=hear(st,text);return ev.length?ev:[{t:'clear'}]}
    const top=st.items[st.items.length-1];
    if(!(top&&top.k>last.k)&&!nameOf(toks).note&&!toks.some(amtOf)){dropWait(st,last);st.carry=[];return[{t:'del',e:last}]}
  }
  /* "not bread, sambar": the waiting name becomes the other one */
  if(corr&&last&&!del){
    const own=w=>sameThing(mapWord(bare(w))||bare(w),last.note),rest=toks.filter(w=>!isCorr(w)&&!own(w)),n=nameOf(rest);
    if(n.note&&(n.known||n.kept<=2)&&(toks.some(own)||!findSaid(st,rest))){
      last.note=n.note;last.cat=catOf(last.kind,n.note);st.carry=rest.filter(w=>!amtOf(w));out.push({t:'fix',e:last,to:n.note});
      if(!rest.some(amtOf))return out;
      text=rest.join(' ');
    }
  }
  for(const v of hear(st,text)){
    if(v.t==='wait'){
      if(corr&&last&&st.waits.includes(last)&&!sameThing(last.note,v.note)){last.note=v.note;last.cat=catOf(last.kind,v.note);out.push({t:'fix',e:last,to:v.note})}
      else if(!st.waits.some(w=>sameThing(w.note,v.note)))out.push(addWait(st,'expense',v.note));
    }else if(v.t==='add'){
      const w=st.waits.find(w=>sameThing(w.note,v.e.note)),one=st.waits.length===1&&st.bare===v.e.k?st.waits[0]:null,to=w||one||(corr&&st.waits.includes(last)?last:null);
      if(one&&!w)v.e.note=one.note;
      if(to){if((w||one)&&to.kind===v.e.kind)v.e.cat=to.cat;fillWait(st,to,v.e)}
      out.push(v);
    }else if(v.t==='miss'){
      const w=v.note&&st.waits.find(w=>sameThing(w.note,v.note));
      if(w){dropWait(st,w);out.push({t:'del',e:w})}else out.push(v);
    }else out.push(v);
  }
  return out;
}
/* a category said by voice; the name the app already has wins, so "groceries" never becomes a second Groceries */
const findCat=(kind,name)=>{const n=String(name||'').trim().toLowerCase();return n?catsFor(kind,null,true).find(c=>c.toLowerCase()===n||catText(c).toLowerCase()===n):undefined};
function newCat(kind,name){
  const old=findCat(kind,name),v=String(name||'').trim().replace(/\s+/g,' ').slice(0,24);if(old||!v)return old;
  const n=v[0].toUpperCase()+v.slice(1);saveSet({...S(),cats:{...S().cats,[kind]:[...S().cats[kind],n]}});return n;
}
/* without Google: "create a category groceries and put coffee in it" */
function sayCat(text){
  const m=/\b(?:create|add|make|open|new)\b(?:\s+(?:a|one|the|new))*\s+category\s+(?:(?:called|named|name|as|for)\s+)?([a-z][a-z&]*)(?:\s+(?!and\b|put\b|move\b|add\b|for\b|in\b)([a-z][a-z&]*))?/i.exec(text);
  if(!m)return null;
  const had=findCat('expense',[m[1],m[2]].filter(Boolean).join(' ')),name=newCat('expense',[m[1],m[2]].filter(Boolean).join(' ')),ev=had?[]:[{t:'cat',name}],rest=text.slice(m.index+m[0].length),put=/\b(put|move|add|in it)\b/i.test(rest);
  const words=rest.replace(/\b(and|then|put|move|add|in|it|into|to|that|this|the|there)\b/gi,' ').trim();
  if(/\d/.test(words)){for(const v of listen(sp.st,words)){if((v.t==='add'||v.t==='wait')&&v.e.kind==='expense')v.e.cat=name;ev.push(v)}}
  else if(put){const all=rowsOf(sp.st),e=words?findSaid({items:all},words.split(/\s+/)):all[all.length-1];if(e&&e.kind==='expense'){e.cat=name;ev.push({t:'fix',e})}else if(words)ev.push({t:'miss',note:words})}
  return ev;
}
/* ---------- asking about the money ---------- */
/* Voice has two sides: Add and Ask, a chat. A question becomes {what, from, to, category, note, amount}: read here, or by Google
   from the words. The answer is always worked out here, from the entries on this phone; they are never sent anywhere. */
const ASKX=['Compare with last month','Which month was the highest?','How much this year?','Food this month?','Biggest spend?','What is my balance?','How much a day?'];
const MON='january february march april may june july august september october november december'.split(' ');
const ASKSTOP=new Set('how much many what whats which was were is are am my me i we you us our it this that these those did do does done the a an and or for on of in at to with than from per by show tell about total all spent spend spending spends expense expenses cost costs money rupees rs have has had last previous past month months week weeks year years day days today yesterday so far big biggest highest most largest more less least lowest low high top income earned earn received balance left savings saved save keep kept compare compared comparison versus vs difference average usually normally can could afford buy get purchase if when time times often entries entry category categories now currently please hey ok okay give need want will would be go gone went put use used paid pay evlo evvalavu selavu maasam vaaram kitna kharcha enna eppo ethana mudiyuma vaanga vangalama owe owes who whom'.split(' '));
function askRead(text,last){
  const raw=' '+String(text||'').toLowerCase().replace(/(\d),(?=\d)/g,'$1').replace(/[?!,“”"]|\.(?!\d)/g,' ')+' ',t=raw,T=today(),is=x=>x.test(t),prev=is(/\b(last|previous|pona|pichle|pichhle)\b|போன|கடந்த|पिछले/),y0=+T.slice(0,4);
  const cmpW=is(/\b(compare|compared|comparison|vs|versus|difference|than)\b|ஒப்பிட|வித்தியாச|तुलना/),most=is(/\b(biggest|highest|most|largest|top|adhigam|athigam)\b|அதிக|பெரிய|सबसे/),low=is(/\b(lowest|least|smallest|kammi)\b|குறைந்த|குறைவா|கம்மி|कम से कम/);
  let from=CM()+'-01',to=T,timed=true;const mon=MON.findIndex(m=>new RegExp(`\\b(${m}|${m.slice(0,3)}${m==='september'?'|sept':''})\\b`).test(t)),nM=(/\b(?:last|past)\s+(\d+|two|three|four|five|six)\s+months?\b/.exec(t)||[])[1];
  if(is(/\b(yesterday|nethu|netru)\b|நேற்று|நேத்து/))from=to=daysAgo(1);
  else if(is(/\b(today|innaiku|inniku|innikku|aaj)\b|இன்று|இன்னைக்கு|இன்னிக்கு|आज/))from=to=T;
  else if(nM)from=shift(CM(),1-Math.min(24,{two:2,three:3,four:4,five:5,six:6}[nM]||+nM||6))+'-01';
  else if(is(/\bweek\b|vaaram|hafte|வார|हफ्त/)){from=monOf(T);if(prev&&!cmpW){to=addD(from,-1);from=addD(from,-7)}}
  else if(is(/\byear\b|varusham|varudam|\bsaal\b|வருஷ|வருட|ஆண்டு|साल/)){const y=y0-(prev&&!cmpW?1:0);from=y+'-01-01';to=y<y0?y+'-12-31':T}
  else if(mon>=0&&!(MON[mon]==='may'&&!is(/\b(in|last|this) may\b/))){const y=y0-(mon+1>+T.slice(5,7)?1:0),k=y+'-'+pad(mon+1);from=k+'-01';to=k===CM()?T:k+'-'+pad(dim(k))}
  else if(prev&&!cmpW){const k=shift(CM(),-1);from=k+'-01';to=k+'-'+pad(dim(k))}
  else timed=is(/month|maasam|masam|mahin|மாச|மாத|मही/);
  const kindI=is(/\b(income|earn|earned|salary|received|sambalam|varumanam|kamai)\b|வருமான|சம்பள|कमाई/),amount=(/(?:^|[^\w.])(\d+(?:\.\d+)?)\s*(k|thousand|lakh|lakhs)?\b/.exec(numify(raw))||[]).slice(1),A=amount[0]?+amount[0]*({k:1e3,thousand:1e3,lakh:1e5,lakhs:1e5}[amount[1]]||1):0;
  const timed0=from!==CM()+'-01'||to!==T||is(/\b(this|last) month\b/);
  const what=is(/\bowes?\b|kadan|கடன்|उधार/)?'owe'
    :is(/\b(afford|buy|purchase|vaanga|vangalama|vaangalama|kharid)\b|வாங்க|खरीद/)&&!is(/\b(when|did|last)\b/)?'afford'
    :cmpW?'compare'
    :is(/\b(which|what|any)?\s*(month|months|maasam)\b|மாச|மாத/)&&(most||low)&&!is(/\b(this|last) month\b/)?low?'month_low':'month_high'
    :is(/\b(which|what) day\b|entha naal|எந்த நாள்/)?'day_high'
    :is(/\bcategor|\bon what\b|\bwhere\b.*\b(go|goes|went|money)\b|எதுக்கு|எதுல/)&&!is(/\bbiggest spend\b/)?'categories'
    :is(/\b(average|usually|normally|a day|per day|daily|each day|a month|per month|every month|each month)\b|சராசரி|தினமும்|औसत/)?'average'
    :is(/\b(how many|how often|ethana|kitni baar)\b|எத்தனை|कितनी बार/)?'count'
    :is(/\b(when)\b|eppo|எப்போ|எப்ப|कब/)?'last'
    :is(/\b(save|saved|savings|kept|left over)\b|சேமி|बचत/)?'saved'
    :is(/\b(balance|remaining|left|meedhi|meethi|bacha)\b|மீதி|பேலன்ஸ்|बाकी|बचा/)?'balance':kindI?'income':most?'biggest':'spent';
  const kind=kindI&&['income','count','last','average','compare','month_high','month_low'].includes(what)?'income':'expense',ws=t.split(/\s+/).filter(w=>w.length>1&&!ASKSTOP.has(w)&&!MON.includes(w)&&!/^\d/.test(w));
  let category,note;
  /* "should I invest" asks for advice, not for a number */
  if(is(/\b(invest|investing|investment)\b/)&&is(/\bshould\b/))return{what:'none'};
  if(what==='owe')note=(owes().find(x=>x.who.toLowerCase().split(/\s+/).some(n=>n.length>1&&ws.includes(n)))||{}).who;
  /* "how much a month": whole months, the last six, when there are any */
  if(what==='average'&&!timed0&&is(/\b(a|per|every|each) (month|maasam)\b|\bmonthly\b/)&&all().some(e=>e.kind===kind&&e.date<CM()+'-01')){const k=shift(CM(),-1);from=shift(CM(),-6)+'-01';to=k+'-'+pad(dim(k))}
  if(what!=='afford'&&what!=='owe'&&what!=='balance'){
    for(const w of ws){const c=catsFor(kind,null,true).find(c=>stem(c)===stem(w)||stem(catText(c))===stem(w));if(c&&!(kind==='income'&&c==='Salary'&&!is(/salary|sambalam|சம்பள/))){category=c;break}}
    if(!category)for(const w of ws)if(w.length>2&&all().some(e=>e.kind===kind&&e.note.toLowerCase().split(/\s+/).some(n=>stem(n)===stem(w)))){note=stem(w);break}
    if(!category&&!note&&kind==='expense')category=guess(ws.join(' '))||undefined;
  }
  /* "and last month?", "what about food?" go on from the question before */
  if(last&&what==='spent'&&!is(/spen[dt]|how much|total|evlo|kitna|எவ்வளவு|செலவு/)&&(is(/^\s*(and|what about|how about|then|appo)\b|அப்போ/)||ws.length<=1&&(timed||category||note)))return{...last,...(timed&&{from,to}),...((category||note)&&{category,note})};
  const clear=what!=='spent'||category||note||timed||is(/how much|spen[dt]|total|evlo|evvalavu|selavu|kitna|kharch|எவ்வளவு|எவ்ளோ|செலவு|மொத்த|कितना|खर्च/);
  return{what:clear?what:'none',from,to,category,note,amount:A||undefined,kind,timed};
}
function spanName(a,b){
  const T=today(),k=a.slice(0,7),z=b.slice(0,7);
  if(a===b)return a===T?'today':a===daysAgo(1)?'yesterday':'on '+dShort(a);
  if(a===monOf(T)&&b>=T)return'this week';if(a===addD(monOf(T),-7)&&b===addD(a,6))return'last week';
  if(a.slice(5)==='01-01'&&(b.slice(5)==='12-31'||b>=T)&&k!==CM())return a.slice(0,4)===T.slice(0,4)?'this year':'in '+a.slice(0,4);
  if(a.slice(8)==='01'&&z===k&&(b>=T||+b.slice(8)===dim(k)))return k===CM()?'this month':'in '+mLabel(k);
  if(a.slice(8)==='01'&&(b>=T||+b.slice(8)===dim(z)))return'from '+mLabel(k)+' to '+mLabel(z);
  return dShort(a)+' to '+dShort(b);
}
/* the pictures inside an answer */
const kshort=v=>nf().sym+kfmt(v);
function aCols(l,hi){const m=Math.max(1,...l.map(x=>x[1]));return`<div class="acols" role="img" aria-label="${esc(l.map(([n,v])=>n+' '+money(v)).join(', '))}">${l.map(([n,v],i)=>`<div class="${i===hi?'on':''}">${l.length<8||i===hi?esc(kshort(v)):''}<i style="height:${Math.round(v/m*84)}px"></i>${esc(n)}</div>`).join('')}</div>`}
const aBars=(l,n=5)=>{const m=Math.max(1,...l.map(x=>x[1]));return l.slice(0,n).map(([c,v])=>`<div class="abar"><p><b>${esc(catText(c))}</b><span>${esc(money(v))}</span></p><i style="width:${Math.max(1.5,v/m*100).toFixed(1)}%;background:${colOf(c)}"></i></div>`).join('')};
const aRows=l=>l.length?`<div class="aska">${l.map(([n,d,v])=>`<p><b>${esc(n)}</b><small>${esc(d)}</small><span>${esc(typeof v==='number'?money(v):v)}</span></p>`).join('')}</div>`:'';
const monthsIn=(a,b)=>{const l=[];for(let k=a.slice(0,7);k<=b.slice(0,7)&&l.length<36;k=shift(k,1))l.push(k);return l};
/* {t: the headline, s: one line under it, h: a chart or a few rows}; null when it is no question we can work out */
function askAnswer(q){
  const T=today(),cap=s=>s[0].toUpperCase()+s.slice(1),sg=n=>(n<0?'−':'')+money(Math.abs(n)),what=q.what;
  if(what==='balance'){const k=CM(),m=mstats(k);return{t:sg(balNow()),s:'Your balance now',h:aRows([['Starting balance','',startOf(k)],['Income','this month',m.income],['Spent','this month',m.spent]])}}
  if(what==='owe'){const l=owes(),w=String(q.note||'').toLowerCase().trim(),x=w&&l.find(x=>x.who.toLowerCase()===w||x.who.toLowerCase().split(/\s+/).includes(w));if(x)return{t:x.v>0?`${x.who} owes you ${money(x.v)}`:`You owe ${x.who} ${money(-x.v)}`,s:'Kept apart from your balance'};return{t:oweLine(),s:l.length?'Kept apart from your balance':'Nobody owes you, and you owe nobody',h:aRows(l.slice(0,6).map(x=>[x.who,x.v>0?'owes you':'you owe',Math.abs(x.v)]))}}
  if(what==='afford'){const b=balNow(),a=+q.amount;if(!(a>0))return{t:sg(b),s:'is your balance now. Say the price, and I work out what would be left.'};
    const l=r2(b-a);return l>=0?{t:`Yes, ${money(l)} would be left`,s:`Your balance now is ${sg(b)}`}:{t:`No, ${money(-l)} short`,s:`Your balance now is ${sg(b)}`}}
  if(!['spent','income','biggest','compare','month_high','month_low','day_high','categories','average','count','last','saved'].includes(what))return null;
  let a=/^\d{4}-\d\d-\d\d$/.test(q.from)?q.from:CM()+'-01',b=/^\d{4}-\d\d-\d\d$/.test(q.to)?q.to:T;if(a>b)[a,b]=[b,a];if(b>T&&a<=T)b=T;
  const kind=what==='income'||q.kind==='income'?'income':'expense',cat=findCat(kind,q.category),nt=String(q.note||'').toLowerCase().trim(),has=e=>e.note.toLowerCase().includes(nt);
  const mine=all().filter(e=>e.kind===kind),byNote=!!nt&&(!cat||mine.some(has)),pick=l=>l.filter(e=>e.kind===kind&&(byNote?has(e):!cat||e.cat===cat)),within=(x,y)=>pick(inR(x,y));
  const name=byNote?cap((mine.map(e=>e.note.toLowerCase().split(/\s+/).find(n=>n.startsWith(nt))).find(Boolean))||nt):cat?catText(cat):'',of=name?' on '+name.toLowerCase():'',ofI=kind==='income'?name?' from '+name.toLowerCase():'':of,one=e=>[e.note||catText(e.cat),dayLabel(e.date),e.amount],times=n=>n===1?'once':n+' times',first=mine.reduce((x,e)=>e.date<x?e.date:x,T);
  const span=a===T&&b===T&&q.say||spanName(a,b),L=within(a,b),n=sum(L),byC=l=>{const m={};for(const e of l)m[e.cat]=(m[e.cat]||0)+e.amount;return Object.entries(m).sort((x,y)=>y[1]-x[1])},verb=kind==='income'?'came in':'spent';
  const cols=l=>aCols(l.map(k=>[mShort(k),sum(within(k+'-01',k+'-31'))]),-1);
  if(what==='compare'){
    /* the same days on both sides, so half a month is never set against a whole one */
    const wk=a===monOf(T)||gap(a,b)<=7&&a!==b&&a.slice(8)!=='01',yr=a.slice(5)==='01-01'&&b.slice(0,7)>a.slice(0,7),back=d=>{if(wk)return addD(d,-7);if(yr)return String(d.slice(0,4)-1)+d.slice(4);const k=shift(d.slice(0,7),-1);return k+'-'+pad(Math.min(+d.slice(8),dim(k)))};
    const full=!yr&&!wk&&+b.slice(8)===dim(b.slice(0,7)),c=back(a),d=full?c.slice(0,8)+pad(dim(c.slice(0,7))):back(b),O=within(c,d),o=sum(O),x=r2(n-o),A=wk?'This week':yr?a.slice(0,4):mName(a.slice(0,7)),B=wk?'last week':yr?c.slice(0,4):mName(c.slice(0,7)),part=b>=T&&!full;
    const m1=Object.fromEntries(byC(L)),m2=Object.fromEntries(byC(O)),ks=[...new Set([...Object.keys(m1),...Object.keys(m2)])].sort((p,r)=>Math.max(m1[r]||0,m2[r]||0)-Math.max(m1[p]||0,m2[p]||0)).slice(0,6),mx=Math.max(1,...ks.flatMap(k=>[m1[k]||0,m2[k]||0]));
    if(!n&&!o)return{t:'Nothing to compare yet',s:`No entries${ofI} in ${A} or ${B}`};
    return{t:x?`${money(Math.abs(x))} ${x<0?'less':'more'} than ${B}`:`The same as ${B}`,s:`${A}${part?' so far':''} ${money(n)}, ${B}${part?wk?' by the same day':' until '+dShort(d):''} ${money(o)}${name?'. Only '+name+'.':''}`,
      h:ks.map(k=>{const p=m1[k]||0,r=m2[k]||0,g=r2(p-r);return`<div class="abar"><p><b>${esc(catText(k))}</b><span class="${g&&(g<0)===(kind==='expense')?'g':g?'r':''}">${g?(g<0?'↓ ':'↑ ')+esc(money(Math.abs(g))):'same'}</span></p><i style="width:${(p/mx*100).toFixed(1)}%;background:${colOf(k)}"></i><i style="width:${(r/mx*100).toFixed(1)}%"></i></div>`}).join('')+`<p class="akey">Colour: ${esc(A)}. Grey: ${esc(B)}.</p>`};
  }
  if(what==='month_high'||what==='month_low'){
    /* no time said: the last twelve months. The month that still runs can't be the lowest */
    const wide=q.timed===false||a.slice(0,7)===b.slice(0,7),s=wide?shift(CM(),-11)+'-01':a,ks=monthsIn(s<first?first:s,wide?T:b),v=ks.map(k=>[k,sum(within(k+'-01',k+'-31'))]),r=v.filter(x=>x[1]>0&&(what==='month_high'||x[0]!==CM())).sort((x,y)=>what==='month_high'?y[1]-x[1]:x[1]-y[1])[0];
    if(!r)return{t:'Nothing yet',s:`No ${what==='month_low'?'whole month':'entries'}${ofI} to look at`};
    return{t:`${mLabel(r[0])}, ${money(r[1])}`,s:`The ${what==='month_high'?'highest':'lowest'} of ${ks.length} ${ks.length===1?'month':'months'}${ofI}`,h:v.length>1?aCols(v.slice(-12).map(([k,x])=>[mShort(k),x]),v.slice(-12).findIndex(x=>x[0]===r[0])):''};
  }
  if(what==='last'){const l=pick(all()).sort((x,y)=>y.date.localeCompare(x.date)||y.at-x.at);return l.length?{t:dayLabel(l[0].date),s:`${l[0].note||catText(l[0].cat)}, ${money(l[0].amount)}`,h:l.length>1?aRows(l.slice(1,4).map(one)):''}:{t:'Not found',s:`No entries${ofI}`}}
  if(what==='saved'){const I=sum(inc(inR(a,b))),E=sum(exp(inR(a,b))),v=r2(I-E);return{t:v<0?`${money(-v)} more went out than came in`:`${money(v)} left over`,s:cap(span),h:aRows([['Income','',I],['Spent','',E]])}}
  if(!L.length)return{t:kind==='income'?'Nothing came in':'Nothing spent',s:cap(`${span}${ofI}`)};
  if(what==='biggest'){L.sort((x,y)=>y.amount-x.amount);return{t:`${L[0].note||catText(L[0].cat)}, ${money(L[0].amount)}`,s:`The biggest spend${name?of:''} ${span}`,h:aRows(L.slice(0,4).map(one))}}
  if(what==='day_high'){const m={};for(const e of L)m[e.date]=(m[e.date]||0)+e.amount;const l=Object.entries(m).sort((x,y)=>y[1]-x[1]);return{t:`${dayLabel(l[0][0])}, ${money(l[0][1])}`,s:`The day with the most ${verb}${ofI}, ${span}`,h:aRows(L.filter(e=>e.date===l[0][0]).sort((x,y)=>y.amount-x.amount).slice(0,4).map(e=>[e.note||catText(e.cat),catText(e.cat),e.amount]))}}
  if(what==='categories'){const l=byC(L);return{t:`${catText(l[0][0])}, ${money(l[0][1])}`,s:`The most ${span}, ${Math.round(l[0][1]/n*100)}% of ${money(n)}`,h:aBars(l,6)}}
  if(what==='count')return{t:cap(times(L.length)),s:`${name?name+' ':''}${span}, ${money(n)} in all`,h:aRows(L.sort((x,y)=>y.date.localeCompare(x.date)).slice(0,4).map(one))};
  if(what==='average'){
    /* only days since the first entry count */
    const s=a<first?first:a,days=gap(s,b)+1,ks=monthsIn(s,b);
    return ks.length>1?{t:`${money(Math.round(n/ks.length))} a month`,s:`${cap(verb)}${ofI}, ${ks.length} months, ${money(n)} in all`,h:cols(ks.slice(-12))}:{t:`${money(Math.round(n/days))} a day`,s:`${cap(verb)}${ofI} ${span}, ${days} ${days===1?'day':'days'}, ${money(n)} in all`};
  }
  /* spent, income: weeks for a month, months for longer, else the entries */
  const ks=monthsIn(a<first?first:a,b),many=ks.length>1,whole=!many&&a.slice(8)==='01'&&gap(a,b)>8;let s=`${cap(verb)}${ofI} ${span}`,h='';
  if(many){s+=`, about ${money(Math.round(n/ks.length))} a month`;h=cols(ks.slice(-12))}
  else if(kind==='income'||L.length<=4)h=aRows(L.sort((x,y)=>y.amount-x.amount).slice(0,4).map(one));
  else if(!name)h=aBars(byC(L));
  else{
    const all2=sum(inR(a,b).filter(e=>e.kind===kind)),by={};for(const e of L){const k=e.note||catText(e.cat);by[k]=(by[k]||0)+e.amount}const top=Object.entries(by).sort((x,y)=>y[1]-x[1])[0];
    s+=`, ${Math.round(n/all2*100)}% of what you spent.`+(byNote?` ${cap(times(L.length))}.`:` ${top[0]} was the most, ${money(top[1])}.`);
    if(whole){const w=[0,0,0,0,0];for(const e of L)w[Math.min(4,Math.floor((+e.date.slice(8)-1)/7))]+=e.amount;const last=Math.min(4,Math.floor((+b.slice(8)-1)/7));h=aCols(w.slice(0,last+1).map((v,i)=>[`${i*7+1}–${i===last&&i*7+7>+b.slice(8)||i===4?+b.slice(8):i*7+7}`,v]),w.indexOf(Math.max(...w)))}
    else h=aRows(L.sort((x,y)=>y.amount-x.amount).slice(0,4).map(one));
  }
  return{t:money(n),s,h};
}
function askShow(q,heard){
  /* on the 1st (or a Monday) "this month" is only today: the answer still says the time that was asked for */
  const w=String(heard||''),say=/\b(today|innaiku|inniku|innikku|aaj)\b|இன்று|இன்னைக்கு|இன்னிக்கு|आज/i.test(w)?'':/year|varusham|varudam|வருஷ|வருட|साल/i.test(w)?'this year':/week|vaaram|வார|हफ्त/i.test(w)?'this week':!q.from||q.from===CM()+'-01'?'this month':'';
  q={...q,say};const a=askAnswer(q);sp.chat.push({q,heard:String(heard||'').trim(),a});sp.chat=sp.chat.slice(-30);if(a)sp.ask={q,heard};
  snd.go(a?'add':'no');spMsg('');renderAsk(true);
}
function renderAsk(add){
  const on=sp.mode==='ask',box=$('askBox'),l=sp.chat;
  $('D-speak').classList.toggle('asking',on);box.hidden=!on;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===sp.mode)));
  if(on){
    const used=l.slice(-3).map(x=>x.heard);
    box.innerHTML=(l.length?'':'<div class="bbl"><h3>Ask about your money</h3><p>By voice or by typing, in your own words.</p></div>')+l.map((x,i)=>{const c=add&&i===l.length-1?' in':'';return`<div class="bbl me${c}">${esc(x.heard)}</div><div class="bbl${c}">${x.a?`<h3>${esc(x.a.t)}</h3><p>${esc(x.a.s)}</p>${x.a.h||''}`:'<h3>I can’t work that out</h3><p>Ask about your spending, income or balance, like one of these.</p>'}</div>`}).join('')
      +`<div class="achs">${ASKX.filter(q=>!used.includes(q)).slice(0,5).map(q=>`<button type="button" data-askx="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;
    const q=[...box.querySelectorAll('.me')].pop();box.scrollTop=q?q.offsetTop-box.offsetTop-4:0;
  }
  renderHint();
}
function setMode(m){settle();sp.mode=m;spMsg('');orb.say();if(!$('spEdit').hidden)showEdit();renderAsk();renderItems()}
$('spMode').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b&&b.dataset.mode!==sp.mode)setMode(b.dataset.mode)});
$('askBox').addEventListener('click',e=>{const b=e.target.closest('[data-askx]');if(b)askShow(askRead(b.dataset.askx),b.dataset.askx)});
/* a typed question: Google reads the words when it is there, else they are read here */
async function askTyped(v){
  $('askIn').value='';const near=askRead(v,sp.ask&&sp.ask.q);if(!gReady()||!gkey){askShow(near,v);return}
  sp.reading=true;let q=near;
  try{const r=await gAsk(null,[],undefined,v);if(r.what&&r.what!=='none')q=r}catch(e){}
  sp.reading=false;if($('D-speak').open)askShow(q,v);
}
$('askF').addEventListener('submit',e=>{e.preventDefault();const v=$('askIn').value.trim();if(v)askTyped(v)});
$('askIn').addEventListener('focus',()=>{if(sp.state!=='idle')stopDict(false)});
$('askMic').addEventListener('click',()=>$('spMic').click());
/* one phrase was heard: change the list and say what changed */
function said(text){
  if(sp.mode==='ask'){askShow(askRead(text,sp.ask&&sp.ask.q),text);return}
  const before=copy(sp.st);sp.cap=[...sp.cap,{t:text.trim(),keys:localKeys(text)}].slice(-2);told(sayCat(text)||listen(sp.st,text),before);
}
function told(ev,before){
  /* only a repeat: its row lights up, nothing changes. Beside a real change a repeat is not worth a word */
  const real=ev.filter(v=>v.t!=='same'),x=(real.length?real:ev)[(real.length||ev.length)-1],now=performance.now(),old=rowsOf(before);
  if(x){
    sp.back=before;
    /* the row that is meant lights up first, then changes or leaves */
    for(const v of ev){
      const i=v.e?old.findIndex(e=>e.k===v.e.k):-1;
      if((v.t==='fix'||v.t==='add'||v.t==='same')&&i>=0)sp.marks.set(String(v.e.k),{at:now,old:old[i]});
      else if(v.t==='del'&&i>=0)sp.gone.push({e:v.e,i,at:now});
      else if(v.t==='clear')old.forEach((e,i)=>sp.gone.push({e,i,at:now}));
    }
    const adds=ev.filter(v=>v.t==='add'),cat=ev.find(v=>v.t==='cat'),was=x.t==='fix'&&old.find(e=>e.k===x.e.k)||{};
    /* the drop answers, with a sound */
    const w=ev.findLast(v=>v.t==='wait');
    if((x.t==='add'||x.t==='fix')&&x.e)orb.tone(x.e.kind);
    if(x.t!=='same')snd.go(w?'ask':x.t==='del'||x.t==='clear'?'del':x.t==='miss'?'no':cat?'cat':x.t==='fix'?'fix':'add');
    orb.say(...w?[[`Oh, ${w.note}?`,1300],['How much?',3200]]:[[x.t==='del'?'Removed':x.t==='clear'?'All removed':x.t==='same'?'Already here':x.t==='miss'?'Which one?':cat?'New category':x.t==='fix'?'Changed':adds.length>1?`Got all ${adds.length}`:`Got it, ${money(x.e.amount)}`,1700]]);
    if(x.t==='same')spMsg(`${x.e.note} is already in the list. Say “one more ${x.e.note.toLowerCase()}” to add it again`);
    else if(x.t==='wait')spMsg(`${x.note}, how much?`,false,'quiet');
    else if(x.t==='miss')spMsg(x.note?`${x.note} isn’t in the list`:'That isn’t in the list');
    else if(cat)spMsg(`${cat.name} is a category now`);
    else if(x.t==='add')spMsg(adds.length>1?`${adds.length} added`:`${x.e.note} added${x.e.kind==='income'?' as income':''}`,false,'quiet');
    else spMsg(x.t==='del'?`${x.e.note} removed`:x.t==='clear'?'Everything removed':x.to?`Changed to ${x.to}`:was.amount!==x.e.amount?`${x.e.note} is now ${money(x.e.amount)}`:was.date!==x.e.date?`${x.e.note} is on ${dayLabel(x.e.date)}`:was.cat!==x.e.cat?`${x.e.note} is in ${catText(x.e.cat)}`:`${x.e.note} changed`,true);
  }
  renderItems();
}
function renderSpState(){
  const st=sp.state,on=st==='listening',busy=st!=='idle',voice=!!mic()&&!sp.noVoice;
  $('wave').classList.toggle('on',on);$('askMic').classList.toggle('on',busy);$('askMic').setAttribute('aria-label',busy?'Stop listening':'Ask by voice');$('askMic').hidden=!voice;
  $('spState').textContent=on?'Drop AI is listening':st==='starting'?'Starting…':voice?'Paused. Tap the round button to go on':'Write it';
  $('spMic').innerHTML=busy?'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>':MICI;
  $('spMic').setAttribute('aria-label',busy?'Pause':'Start speaking');
  $('spMic').hidden=$('wave').hidden=!voice;
  renderHint();
}
const renderHint=()=>{
  const asks=sp.mode==='ask',none=asks?false:!sp.items.length&&!sp.st.waits.length&&!$('spItems').children.length&&$('spEdit').hidden,c=!$('spEdit').hidden?'':asks?esc(sp.part||''):capHTML();
  $('askIn').placeholder=asks&&(sp.part||sp.state==='listening')?sp.part||'Ask, or type here':'Ask Drop AI';
  $('spH').hidden=!none||!!c;$('spCap').hidden=!c;$('spCap').innerHTML=c?`<span>${c}</span>`:'';$('D-speak').classList.toggle('fresh',none);
};
/* the words just heard, small, under the drop: the ones the list used are bright */
const localKeys=t=>asSaid(t).split(/\s+/).map(bare).filter(w=>w&&(amtOf(w)||nwLook(w)||mapWord(w)||LATK.has(w)||guess(w)||DELW.test(w)||CORRW.has(w)));
function capHTML(){
  const l=sp.part&&!useAI()?[...sp.cap,{t:sp.part,keys:localKeys(sp.part)}]:sp.cap;
  const names=rowsOf(sp.st).flatMap(e=>e.note.split(' ')).filter(w=>w.length>2);
  return l.slice(-2).map(({t,keys})=>{
    const k=[...new Set([...(keys||[]),...names].map(x=>String(x).trim()).filter(Boolean))].sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
    if(!k.length)return esc(t);
    return t.split(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(${k.join('|')})`,'giu')).map((x,i)=>i%2?`<b>${esc(x)}</b>`:esc(x)).join('');
  }).join(' ');
}
/* typing in place of talking: the text is read again on every change, on top of what was said before it */
function showEdit(){grow();sp.typed=copy(sp.st);$('spEdit').hidden=false;$('spEdit').value='';renderHint();try{$('spEdit').focus()}catch(e){}}
function renderAi(){
  const t=sp.msg||sp.reply||'';
  $('spAi').hidden=!t;$('spAi').classList.toggle('sr',!!sp.quiet&&!!sp.msg);$('spMsg').textContent=t;$('spUndo').hidden=!sp.undo||!sp.back;
}
function renderItems(){
  const ul=$('spItems'),now=performance.now(),calm=orb.still();
  let st=sp.st;const sure=new Set(rowsOf(st).map(e=>e.k));
  if(sp.part&&!useAI()&&sp.mode==='add'){st=copy(st);listen(st,sp.part)}
  const list=rowsOf(st),paid=st.items;
  const keys=list.map(e=>String(e.k||e.kind+e.note+e.amount)),was=sp.born;
  sp.born=new Map(keys.map(k=>[k,was.get(k)||now]));
  sp.gone=calm?[]:sp.gone.filter(g=>now-g.at<1000);
  for(const[k,m]of sp.marks)if(now-m.at>1900)sp.marks.delete(k);
  const from=t=>now>t?` style="--from:-${Math.round(now-t)}ms"`:'';
  /* the old value steps out while the new one steps in */
  const swap=(a,b,cls='')=>a===b||calm?b:`<span class="sv ${cls}"><span class="old" aria-hidden="true">${a}</span><span class="nw">${b}</span></span>`;
  const inside=(e,o)=>{const p=o||e,nm=x=>`<b>${esc(x.note)}</b>`;return swap(nm(p),nm(e),'nm')+(e.date&&e.date!==spDay()?`<i class="rep">${esc(dayLabel(e.date))}</i>`:'')+swap(tag(p.cat),tag(e.cat),'tg2')+swap(amt(p),amt(e),'am')},amt=e=>e.amount?lineAmt(e):'<span class="ra hm">How much?</span>';
  const rows=list.map((e,i)=>{
    const k=keys[i],m=sp.marks.get(k),b=sp.born.get(k),fresh=now-b<600;
    return`<li data-k="${esc(k)}" class="${m?'sel':fresh?'new':''}${e.k&&e.amount&&!sure.has(e.k)?' maybe':''}"${m?from(m.at):fresh?from(b):''}>${e.amount?`<button type="button" class="spr" data-di="${paid.indexOf(e)}">${inside(e,m&&m.old)}</button>`:`<span class="spr">${inside(e,m&&m.old)}</span>`}<button type="button" class="rm" data-drm="${esc(e.k||'')}" data-i="${paid.indexOf(e)}" aria-label="Remove ${esc(e.note)}">${XS}</button></li>`;
  });
  for(const g of sp.gone)rows.splice(Math.min(g.i,rows.length),0,`<li class="gone" aria-hidden="true"${from(g.at)}><span class="spr">${inside(g.e)}</span></li>`);
  ul.innerHTML=rows.reverse().join('');
  const lit=ul.querySelector('.sel,.gone');if(lit)lit.scrollIntoView({block:'nearest'});
  const E=paid.filter(e=>e.kind!=='income'),I=paid.filter(e=>e.kind==='income'),n=paid.length;
  $('spTot').hidden=!n;
  $('spTot').innerHTML=n?(I.length?`<b class="g"><i class="sr">Income </i>+${esc(money(sum(I)))}</b>`:'')+(E.length?`<b><i class="sr">Spent </i>${esc(money(sum(E)))}</b>`:''):'';
  keepTalk();$('spDone').disabled=!n;
  $('spDone').textContent=n?'Add '+n:'Nothing yet';
  renderAi();renderHint();
}
$('spItems').addEventListener('animationend',e=>{
  if(e.animationName==='gone'){e.target.remove();sp.gone=sp.gone.filter(g=>performance.now()-g.at<950);renderHint()}
  else if(e.animationName==='old')e.target.remove();
});
function schedule(ms){clearTimeout(sp.timer);sp.timer=setTimeout(()=>{runAI()},ms)}
function runAI(){
  const text=(sp.fin+' '+sp.part).trim();
  if(!text)return Promise.resolve();
  if(text===sp.last)return sp.pend||Promise.resolve();
  sp.last=text;const my=++sp.tok;
  if(sp.ctrl)try{sp.ctrl.abort()}catch(e){}
  sp.ctrl=null;
  if(!useAI()||SMSRE.test(text)){sp.items=readLocal(text);sp.reply='';renderItems();return Promise.resolve()}
  const ctrl=sp.ctrl=new AbortController();sp.busy=sp.reading=true;sp.msg='';renderAi();
  const cur=sp.edited?sp.items.map(e=>({kind:e.kind,amount:e.amount,note:e.note,category:e.cat,date:e.date})):null;
  const p=(async()=>{
    try{
      const v=await sample.json(aiPrompt(text,cur),{modelTier:'quick',signal:ctrl.signal});
      if(my!==sp.tok)return;
      const arr=Array.isArray(v)?v:v&&Array.isArray(v.items)?v.items:null;
      if(arr){sp.items=arr.map(fixAI).filter(Boolean);sp.reply=v&&typeof v.reply==='string'?v.reply.slice(0,200):''}
      else{sp.items=readLocal(text);sp.reply=''}
    }catch(e){
      if(my!==sp.tok)return;
      if(OFF.includes(e&&e.code))sampleOff=true;
      sp.items=readLocal(text);sp.reply='';sp.msg=sampleOff?'':'Read on this device, so check the amounts.';
    }finally{if(my===sp.tok){sp.busy=sp.reading=false;renderItems()}}
  })();
  sp.pend=p;p.finally(()=>{if(sp.pend===p)sp.pend=null});
  return p;
}
async function finish(){
  if(sp.mode==='ask')return;
  clearTimeout(sp.timer);if(useAI())await runAI();
  if(!$('D-speak').open)return;
  if(sp.quick&&sp.st.waits.length){grow();spMsg('How much was it?');renderItems();if($('spMic').hidden)showEdit();else startDict();return}
  if(sp.items.length)await saveAll();
  else quickOff('Heard nothing. Hold the button and say, like, “tea 20”');
}
/* the rows go into the drop, one after the other; returns where the drop is, so it falls from there */
async function sip(){
  const w=$('wave'),L=[...document.querySelectorAll('#spItems li:not(.gone)')].slice(0,7);if(calm()||!w.offsetWidth||sp.quick||document.hidden||!$('D-speak').open)return null;
  const W=w.getBoundingClientRect(),[X,Y]=mid(W),d=$('D-speak');sp.saving=true;orb.say();
  L.forEach((l,i)=>{const R=l.getBoundingClientRect(),c=l.cloneNode(true);if(R.bottom<0||R.top>innerHeight)return;c.classList.add('sip');c.removeAttribute('data-k');c.querySelectorAll('button').forEach(b=>{b.tabIndex=-1});c.style.cssText=`left:${R.left}px;top:${R.top}px;width:${R.width}px;height:${R.height}px`;c.setAttribute('aria-hidden','true');d.append(c);l.style.visibility='hidden';
    c.animate([{transform:'none',opacity:1},{transform:`translate(${(X-R.left-R.width/2)*.6}px,${(Y-R.top-R.height/2)*.55}px) scale(.5,.7)`,opacity:1,offset:.6},{transform:`translate(${X-R.left-R.width/2}px,${Y-R.top-R.height/2}px) scale(.06,.2)`,opacity:.2}],{duration:360,delay:i*55,easing:'cubic-bezier(.5,0,.8,.5)',fill:'both'}).finished.catch(()=>{}).then(()=>c.remove())});
  const T=330+L.length*55;w.animate([{transform:'none'},{transform:'scale(1.16)',offset:.75},{transform:'scale(1.04)'}],{duration:T,easing:'ease-in'});
  await new Promise(ok=>setTimeout(ok,T));return[X,Y,W.height*.0058];
}
async function saveAll(){
  const list=sp.items.slice(),left=sp.st.waits.map(w=>w.note);if(!list.length)return;
  $('spDone').disabled=$('spWaitAdd').disabled=true;
  const t0=Date.now(),ids=list.map(()=>newId()),was=balNow();
  try{await Promise.all(list.map((f,i)=>put(ids[i],{kind:f.kind,amount:f.amount,note:f.note,cat:f.cat,date:f.date,repeat:!!f.repeat,at:t0+i})))}
  catch(err){$('spDone').disabled=$('spWaitAdd').disabled=false;toast(errMsg(err));return}
  const day=spDay(),fall=await sip();$('spWaitAdd').disabled=false;sp.saving=false;clearTalk();snd.go('save');
  sp.saved=true;if($('D-speak').open)$('D-speak').close();keepTalk();setTab('home');splash(was,ids,fall);
  const E=list.filter(e=>e.kind!=='income'),I=list.filter(e=>e.kind==='income');
  const what=list.length===1?`Added ${list[0].kind==='income'?'+':''}${money(list[0].amount)} · ${list[0].note}`:`Added ${list.length} · ${[E.length?money(sum(E))+' spent':'',I.length?'+'+money(sum(I))+' income':''].filter(Boolean).join(', ')}`;
  toast(what+(day===today()?'':' · '+dayLabel(day))+(left.length?` · ${left.join(', ')} left out, no amount`:''),'Undo',async()=>{try{await Promise.all(ids.map(id=>del(id)))}catch(e){toast(errMsg(e))}});
}
function stopDict(go){const d=mic();if(d&&sp.state!=='idle'){sp.go=go;d.stop().catch(()=>{});if(go&&d!==gVoice)setTimeout(()=>{if(sp.go){sp.go=false;sp.state='idle';renderSpState();finish()}},2500)}}
/* a row was tapped: words still being heard count as said first, so the row is the one on screen */
function settle(){if(sp.part&&!useAI()){const p=sp.part;sp.part='';said(p)}}
$('spMic').addEventListener('click',()=>{
  if(!mic())return;
  if(sp.state!=='idle'){snd.go('off');orb.say();stopDict(false)}else{spMsg('');startDict()}
});
$('spDone').addEventListener('click',()=>{if(mic()&&sp.state!=='idle')stopDict(true);else finish()});
$('spUndo').addEventListener('click',()=>{if(sp.back){sp.st=sp.back;sp.back=null;sp.edited=true;snd.go('fix');orb.say(['It’s back',1500]);spMsg('');renderItems()}});
$('spEdit').addEventListener('input',()=>{
  const v=$('spEdit').value;
  if(useAI()){sp.fin=v;schedule(700);return}
  sp.st=copy(sp.typed||newTalk(sp.st.base));listen(sp.st,v);spMsg('');renderItems();
});
wireDays('spDates','spDate',p=>{sp.pick=p;renderDays()},setSpDay);
$('spEdit').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();finish()}});
$('spItems').addEventListener('click',e=>{
  const r=e.target.closest('[data-drm]'),b=e.target.closest('[data-di]');if(!r&&!b)return;
  settle();
  const w=r&&sp.st.waits.find(x=>String(x.k)===r.dataset.drm),i=+(r?r.dataset.i:b.dataset.di),it=w||sp.items[i];if(!it)return;
  if(r){sp.back=copy(sp.st);if(w){dropWait(sp.st,w);sp.st.carry=[]}else sp.items.splice(i,1);sp.edited=true;snd.go('del');orb.say(['Removed',1500]);spMsg(it.note+' removed',true);renderItems()}
  else{stopDict(false);openEdit(it,'draft',i)}
});
/* going down loses nothing: the last words are still read, then the microphone is off */
$('D-speak').addEventListener('close',()=>{clearTimeout(sp.timer);sp.go=false;if(sp.state!=='idle')stopDict(false);keepTalk()});

/* ---------- Google voice (optional) ---------- */
/* With the owner's own free Gemini key, the recording itself goes to Google and changes to the list come back.
   The key stays under its own name in this browser: never in the settings, a backup file or the repo.
   When Google can't answer, the voice this device has goes on. */
const GKEY='expense-manager.gkey',GVID='expense-manager.vid';
/* the server that holds the key for everyone (api/voice.mjs). Empty: not set up yet, so only a phone with its own key uses Google */
const VOICE_URL=window.VOICE_URL||'';
/* a random name for this phone, only so the server can share the free limit fairly */
const vid=()=>{let v='';try{v=localStorage.getItem(GVID)||'';if(!v){v=newId();localStorage.setItem(GVID,v)}}catch(e){}return v||'none'};
const RATE=16000;
let gkey='',gOff=0;try{gkey=localStorage.getItem(GKEY)||''}catch(e){}
const gReady=()=>!!(gkey||VOICE_URL&&ui.gv)&&!sample&&Date.now()>gOff&&navigator.onLine!==false&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.AudioWorkletNode);
function wavB64(chunks){
  const n=chunks.reduce((a,c)=>a+c.length,0),b=new DataView(new ArrayBuffer(44+n*2)),str=(o,s)=>{for(let i=0;i<s.length;i++)b.setUint8(o+i,s.charCodeAt(i))};
  str(0,'RIFF');b.setUint32(4,36+n*2,true);str(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,RATE,true);b.setUint32(28,RATE*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);str(36,'data');b.setUint32(40,n*2,true);
  let o=44;for(const c of chunks)for(const v of c){b.setInt16(o,Math.max(-1,Math.min(1,v))*32767,true);o+=2}
  const u=new Uint8Array(b.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
  return btoa(s);
}
const gAsk=(chunks,heard,stop,text)=>{
  const L=S().lang,ask={...(chunks?{audio:wavB64(chunks)}:{text}),heard,today:today(),weekday:new Date().toLocaleDateString('en-GB',{weekday:'long'}),currency:S().currency,language:L==='auto'?'':(LANGS.find(x=>x[0]===L)||[])[1],
    expense:catsFor('expense'),income:catsFor('income',null,true),list:rowsOf(sp.st).map(e=>({id:e.k,kind:e.kind,amount:e.amount,note:e.note,category:e.cat,date:e.date}))};
  if(sp.mode==='ask'){ask.ask=true;ask.list=[];ask.last=sp.ask?{heard:sp.ask.heard,...sp.ask.q}:null}
  return gkey?VoiceAsk.google(gkey,ask,stop):VoiceAsk.server(VOICE_URL,vid(),ask,stop);
};
const MORE=/\b(another|one more|more|again|also one|second|innoru|innonu|innum|marubadi|thirumba|aur ek|ek aur|phir se)\b|இன்னொரு|இன்னொன்னு|இன்னும்|மறுபடி|திரும்ப|और एक|एक और|फिर/i;
/* puts Google's changes on the list; the answer has the same shape as hear() */
function gApply(v,prev){
  const st=sp.st,had=st.n,ev=[],find=id=>rowsOf(st).find(e=>e.k===id),flat=t=>String(t||'').toLowerCase().replace(/[\s,.₹$€£]+/g,'');
  /* an amount counts only when it was really said: its words, or its digits, are in what was heard */
  const talk=`${prev||''} ${v.heard||''}`,nums=(talk+' '+numify(talk)).replace(/(\d),(?=\d)/g,'$1');
  const spoke=a=>a.amount>0&&(!!flat(a.said)&&flat(talk).includes(flat(a.said))||new RegExp(`(^|[^\\d.])${String(a.amount).replace('.','\\.')}(?![\\d]|\\.\\d)`).test(nums));
  for(const a0 of v.actions.slice(0,40)){
    if(!a0||typeof a0!=='object')continue;
    const kd=a0.kind==='income'||a0.kind!=='expense'&&(find(a0.id)||{}).kind==='income'?'income':'expense',a={...a0,category:findCat(kd,a0.category)||a0.category};
    if(a.do==='category'){const had=findCat(kd,a.category),name=newCat(kd,a.category);if(name&&!had)ev.push({t:'cat',name});continue}
    const note=String(a.note||'').trim().slice(0,60),day=okDate(a.date)?a.date:null;
    if(a.do==='wait'||a.do==='add'&&!spoke(a)){
      const top=st.items[st.items.length-1];
      if(note&&!st.waits.some(w=>sameThing(w.note,note))&&!(top&&top.note.toLowerCase()===note.toLowerCase()))ev.push(addWait(st,kd,note,findCat(kd,a.category)));
    }else if(a.do==='add'){
      const f=fixAI({...a,date:day||st.base||today()});if(!f)continue;
      /* people repeat and sum up: the same thing for the same amount is one entry, unless they say there is another */
      const twin=!MORE.test(v.heard||'')&&st.items.find(x=>x.k<=had&&x.kind===f.kind&&x.amount===f.amount&&x.date===f.date&&x.note.toLowerCase()===f.note.toLowerCase());
      if(twin){ev.push({t:'same',e:twin});continue}
      const e={k:++st.n,...f,day:!!day},w=st.waits.find(w=>sameThing(w.note,f.note));if(w)fillWait(st,w,e);else st.items.push(e);ev.push({t:'add',e});
    }else if(a.do==='change'){
      const e=find(a.id);if(!e){ev.push({t:'miss',note});continue}
      const was=e.note,kind=a.kind==='income'||a.kind==='expense'?a.kind:e.kind,wait=!e.amount,amount=spoke(a)?a.amount:e.amount,category=a.category||(kind===e.kind?e.cat:'');
      if(!amount){Object.assign(e,{kind,note:note||e.note,cat:findCat(kind,category)||catOf(kind,note||e.note)});ev.push({t:'fix',e,to:e.note!==was?e.note:''});continue}
      const f=fixAI({kind,amount,note:note||e.note,category,date:day||e.date||st.base||today()});if(!f)continue;
      if(wait){Object.assign(e,f,{day:!!day});fillWait(st,e,e);ev.push({t:'add',e});continue}
      Object.assign(e,f,{repeat:e.repeat,day:!!day||e.day});ev.push({t:'fix',e,to:f.note!==was?f.note:''});
    }else if(a.do==='delete'){
      const e=find(a.id);if(e){if(e.amount)st.items.splice(st.items.indexOf(e),1);else dropWait(st,e);ev.push({t:'del',e})}else ev.push({t:'miss',note});
    }else if(a.do==='clear'){if(rowsOf(st).length)ev.push({t:'clear'});st.items=[];st.waits=[]}
    else if(a.do==='missing')ev.push({t:'miss',note});
  }
  return ev;
}
const TAP=`registerProcessor('tap',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(1024);this.n=0}process(i){const c=i[0][0];if(c)for(const v of c){this.b[this.n++]=v;if(this.n===1024){this.port.postMessage(this.b);this.b=new Float32Array(1024);this.n=0}}return true}})`;
/* the same start and stop as the phone's voice. A pause in the talk sends what was said; the mic stays open meanwhile */
const gVoice=(()=>{
  let on=null; /* one listening: stream, ctx, what is being said, what waits to be sent */
  const shut=s=>{if(s.shut)return;s.shut=true;if(s.stream)s.stream.getTracks().forEach(t=>t.stop());if(s.ctx)s.ctx.close().catch(()=>{})};
  const end=(s,reason)=>{if(on!==s)return;on=null;shut(s);sp.busy=sp.reading=false;dictState({state:'idle',reason})};
  const cut=s=>{if(s.voiced>=3)s.queue.push(...s.said,new Float32Array(RATE/4));s.said=[];s.voiced=s.quiet=0;s.talk=false;send(s)};
  async function send(s){
    if(s.sending||on!==s)return;
    if(!s.queue.length){if(s.done)end(s,'stopped');return}
    const q=s.queue;s.queue=[];s.sending=true;s.sentAt=performance.now();sp.busy=sp.reading=true;
    const knew=rowsOf(sp.st).map(e=>e.k),mode=sp.mode;
    try{
      const v=await gAsk(q,sp.story,s.stop.signal);s.tries=0;
      while($('D-edit').open)await new Promise(ok=>$('D-edit').addEventListener('close',ok,{once:true}));
      if(on!==s)return;
      if(mode==='ask'||sp.mode==='ask'){ /* a question, or the side was changed meanwhile: nothing goes into the list */
        sp.busy=sp.reading=!!s.queue.length;const h=String(v.heard||'').trim().slice(0,200);
        if(mode===sp.mode&&h)askShow(v.what&&v.what!=='none'?v:askRead(h,sp.ask&&sp.ask.q),h);
        s.sending=false;send(s);return;
      }
      /* a row taken out by hand meanwhile is simply gone */
      v.actions=v.actions.filter(a=>!(a&&knew.includes(a.id)&&!rowsOf(sp.st).some(e=>e.k===a.id)));
      const back=copy(sp.st),h=String(v.heard||'').trim().slice(0,400),ev=gApply(v,sp.story.slice(-2).join(' '));
      if(h){sp.story=[...sp.story,h].slice(-12);sp.cap=[...sp.cap,{t:h,keys:Array.isArray(v.keys)?v.keys.slice(0,30):[]}].slice(-2)}
      sp.busy=sp.reading=!!s.queue.length;told(ev,back);
    }catch(e){
      if(on!==s)return;
      /* a short trouble, or the limit of one minute: the same words are asked again, so nothing has to be said twice */
      const why=e&&e.why,wait=why==='net'?400:why==='limit'&&e.wait<=15000?e.wait+300:0;
      if(!wait||(s.tries=(s.tries||0)+1)>2||why==='net'&&s.tries>1){fail(s,why,e&&e.wait);return}
      s.queue=[...q,...s.queue];await new Promise(ok=>setTimeout(ok,wait));if(on!==s)return;
    }
    s.sending=false;send(s);
  }
  function fail(s,why,wait){
    gOff=Date.now()+(why==='key'||why==='off'?36e5:why==='limit'?wait||6e4:2e4);sp.go=false;end(s,'stopped');
    const m=why==='key'?'Google didn’t accept the key. Check it in Profile.':why==='limit'?'Google’s free limit is reached for now.':why==='off'?'Google voice isn’t offered in this country.':'Couldn’t reach Google.';
    if(!$('D-speak').open){toast(m+' The last words were not added.');return}
    if(dict&&!sp.noVoice){startDict();spMsg(m+' Say that again, this phone’s own voice is listening.')}
    else{showEdit();spMsg(m+' You can type instead.')}
  }
  function hearing(s,c){
    let e=0;for(const v of c)e+=v*v;const r=Math.sqrt(e/c.length),ours=!s.talk&&snd.ours(),loud=!ours&&r>Math.max(.006,s.noise*2.5);
    s.noise=r<s.noise?s.noise*.7+r*.3:Math.min(.05,s.noise*1.01);
    orb.level(r*9);
    s.said.push(c);
    if(loud){s.talk=true;s.voiced++;s.quiet=0;s.still=0}else{s.quiet++;s.still++}
    if(!s.talk){while(s.said.length>(ours?16:6))s.said.shift();if(s.still>940&&!s.sending)end(s,'ended')} /* a minute without a word */
    else if(s.quiet>=(performance.now()-(s.sentAt||0)>2500?9:14)||s.said.length>=400)cut(s); /* 0.6 s of quiet, 0.9 s right after the last question (Google's limit per minute), or 25 s of talk */
    /* long talk without a pause: what was said so far goes at a small gap between words, so a name shows while they still talk.
       At most every 4 s, for Google's limit per minute */
    else if(!s.sending&&s.voiced>=45&&s.quiet>=(s.voiced>=120?3:5)&&performance.now()-(s.sentAt||0)>4000)cut(s);
  }
  return{
    async start(){
      if(!$('gPre')){const l=document.createElement('link');l.id='gPre';l.rel='preconnect';l.href=new URL(gkey?VoiceAsk.url:VOICE_URL).origin;l.crossOrigin='anonymous';document.head.append(l)} /* the line is open before the first words */
      const s=on={queue:[],said:[],voiced:0,quiet:0,still:0,noise:.003,stop:new AbortController()};
      try{
        /* the microphone and the recorder open side by side, so the first words are not lost */
        const c=s.ctx=new AudioContext({sampleRate:RATE}),u=URL.createObjectURL(new Blob([TAP],{type:'text/javascript'})),tap=c.audioWorklet.addModule(u).finally(()=>URL.revokeObjectURL(u));
        tap.catch(()=>{});
        /* no echo cancelling: with it Android goes into phone-call mode, where the app's own sounds are faint or gone. snd.ours()
           keeps the microphone from taking them for talk */
        s.stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:true,autoGainControl:true}});
        if(on===s)await tap;
        if(on!==s){s.stream.getTracks().forEach(t=>t.stop());throw{code:'stopped'}}
        const n=new AudioWorkletNode(s.ctx,'tap',{numberOfOutputs:0});
        n.port.onmessage=m=>{if(on===s&&!s.done)hearing(s,m.data)};
        s.ctx.createMediaStreamSource(s.stream).connect(n);await s.ctx.resume();
        s.stream.getTracks()[0].onended=()=>{if(on===s&&!s.done)this.stop()};
      }catch(e){if(on===s)on=null;shut(s);throw e&&e.code==='stopped'?e:{code:e&&e.name==='NotAllowedError'?'not_granted':'unavailable'}}
      s.live=true;dictState({state:'listening'});
    },
    /* what was said last is still read before it ends */
    async stop(){const s=on;if(!s||s.done)return;if(!s.live){on=null;shut(s);sp.state='idle';return}s.done=true;shut(s);sp.state='ending';renderSpState();cut(s)},
    drop(){const s=on;if(!s)return;on=null;s.stop.abort();shut(s);sp.busy=sp.reading=false;sp.state='idle'}
  };
})();
const mic=()=>sp.state!=='idle'&&sp.mic||(gReady()?gVoice:dict);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sp.mic===gVoice&&sp.state==='listening')gVoice.stop()});
for(const[id,v]of[['gaYes',true],['gaNo',false]])$(id).addEventListener('click',()=>{ui.gv=v;saveUi();$('D-gask').close();render();openSpeak($('D-gask').dataset.day||null)});
function openKey(){$('gkIn').value='';$('gkIn').placeholder=gkey?'Saved. Paste a new one to change it':'Paste your key';$('gkOff').hidden=!gkey;$('gkMsg').textContent='';$('D-gkey').showModal()}
$('gkOff').addEventListener('click',()=>{gkey='';try{localStorage.removeItem(GKEY)}catch(e){}$('D-gkey').close();render();toast('Google voice is off. The key is removed.')});
$('gkF').addEventListener('submit',async e=>{
  e.preventDefault();const k=$('gkIn').value.trim(),say=t=>{$('gkMsg').textContent=t};
  if(!k){$('gkIn').focus();return}
  if(!/^[\w.-]{20,200}$/.test(k)){say('That doesn’t look like a key. Copy it again from Google.');return}
  $('gkSave').disabled=true;say('Checking the key…');
  try{
    const r=await fetch(VoiceAsk.url+'models?pageSize=1',{headers:{'x-goog-api-key':k}});
    if(r.ok||r.status===429){gkey=k;gOff=0;try{localStorage.setItem(GKEY,k)}catch(err){}$('D-gkey').close();render();toast('Google voice is on')}
    else say(r.status<500?'Google didn’t accept this key. Copy it again from Google.':'Google isn’t answering now. Try again in a minute.');
  }catch(err){say('Couldn’t reach Google. Look at your connection.')}
  $('gkSave').disabled=false;
});

/* ---------- type it ---------- */
const ty={amt:'',kind:'expense',cat:'Food',date:'',repeat:false,pick:false,picked:false};
{const k=(n,c='',t=n,l='')=>`<button type="button"${c&&` class="${c}"`} data-kp="${n}"${l&&` aria-label="${l}"`}>${t}</button>`;
$('kp').innerHTML=k(1)+k(2)+k(3)+k('b','kside','<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4"/></svg>','Delete last digit')+[4,5,6,7,8,9].map(n=>k(n)).join('')+k('+','kside','+','Plus')+k('.','','.','Decimal point')+k(0)+k('00')}
function openType(kind){
  for(const id of['D-speak','D-his'])if($(id).open)$(id).close();
  Object.assign(ty,{amt:'',was:'',front:'',kind:kind==='income'?'income':'expense',cat:kind==='income'?'Salary':'Food',date:today(),repeat:false,pick:false,picked:false});$('tyNote').value='';$('tyCats').dataset.add='';
  renderType();$('D-type').showModal();
}
/* "120+80" is a sum: what is typed, and what it comes to */
const tySum=()=>r2(ty.amt.split('+').reduce((n,x)=>n+(parseFloat(x)||0),0));
function key(k){
  const kb=$('kp').querySelector(`[data-kp="${k}"]`);if(kb)hit(kb);
  let a=ty.amt;const cut=a.lastIndexOf('+')+1,head=a.slice(0,cut);let n=a.slice(cut);
  if(k==='b')a=a.slice(0,-1);
  else if(k==='+'){if(n&&a.length<40)a=a.replace(/\.$/,'')+k}
  else{
    if(k==='.'){if(!n.includes('.'))n=(n||'0')+'.'}
    else for(const c of k){const[i,d]=n.split('.');if(d!==undefined){if(d.length<2)n+=c}else if((i||'').length<9)n=(n==='0'?'':n)+c}
    a=head+n;
  }
  ty.amt=a;renderType();
}
/* digits that leave fall down */
function fall(els){
  if(calm())return;
  els.forEach((d,i)=>{const R=d.getBoundingClientRect(),f=document.createElement('span'),c=getComputedStyle(d);if(!R.width)return;f.className='fall';f.setAttribute('aria-hidden','true');f.textContent=d.textContent;f.style.cssText=`left:${R.left}px;top:${R.top}px;font-size:${c.fontSize};line-height:${R.height}px;color:${c.color}`;$('D-type').append(f);
    f.animate([{transform:'none',opacity:1},{transform:`translate(${(i%2?1:-1)*(6+i*3)}px,130px) rotate(${(i%2?1:-1)*(24+i*7)}deg)`,opacity:0}],{duration:430,delay:i*28,easing:'cubic-bezier(.5,0,.9,.6)',fill:'both'}).finished.catch(()=>{}).then(()=>f.remove())});
}
/* hold the delete key: everything goes */
{const b=$('kp').querySelector('[data-kp=b]');let t=0,an=null;const off=()=>{clearTimeout(t);if(an)an.cancel();an=null};
b.addEventListener('pointerdown',e=>{if(e.button||!ty.amt)return;off();if(!calm())an=b.animate([{transform:'scaleX(0)'},{transform:'scaleX(0)',offset:.25},{transform:'none'}],{duration:620,pseudoElement:'::after'});
  t=setTimeout(()=>{off();fall([...document.querySelectorAll('#tyAmt .dg')]);ty.amt=ty.was='';renderType();suppress=true;document.addEventListener('pointerup',()=>setTimeout(()=>suppress=false,80),{once:true})},620)});
for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,off);b.addEventListener('contextmenu',e=>e.preventDefault())}
function recentFor(kind){
  const seen=new Set(),out=[];
  for(const e of all().filter(x=>x.kind===kind).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at)){const k=e.note.trim().toLowerCase();if(!k||seen.has(k))continue;seen.add(k);out.push(e);if(out.length>=60)break}
  return out;
}
/* the category that fits the words jumps to the front; the others make room. Its colour glows behind the amount */
function renderCats(){
  const box=$('tyCats'),old=new Map([...box.querySelectorAll('[data-c]')].map(b=>[b.dataset.c,b.getBoundingClientRect()]));
  catChips('tyCats',ty.kind,ty.cat,ty.front);
  if(ty.shownFront!==ty.front)box.scrollLeft=0;
  {const b=box.querySelector('[aria-pressed=true]'),R=b&&b.getBoundingClientRect(),B=box.getBoundingClientRect();if(R&&B.width&&(R.left<B.left+8||R.right>B.right-8))box.scrollLeft+=R.left-B.left-B.width/3}
  const[u,q]=hueOf(ty.cat),g=$('tyGlow').style;g.setProperty('--h',u);g.setProperty('--s',q+'%');
  if(calm()||!$('D-type').open||ty.shownFront===ty.front){ty.shownFront=ty.front;return}ty.shownFront=ty.front;
  for(const b of box.querySelectorAll('[data-c]')){const o=old.get(b.dataset.c),n=b.getBoundingClientRect();if(!o)continue;const x=o.left-n.left,y=o.top-n.top;if(x||y)b.animate([{transform:`translate(${x}px,${y}px)`},...(b.dataset.c===ty.front?[{transform:'scale(1.14)',offset:.6}]:[]),{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.9,.25,1)'})}
}
function renderType(){
  const isI=ty.kind==='income',calc=ty.amt.includes('+'),a=calc?tySum():parseFloat(ty.amt)||0,[i,d]=ty.amt.split('.');
  const shown=calc?num(a):(i?nf().n0.format(+i):'0')+(ty.amt.includes('.')?'.'+(d||''):'');
  const was=ty.was,wasD=[...document.querySelectorAll('#tyAmt .dg')];ty.was=ty.amt;
  $('tyExp').classList.toggle('on',calc);$('tyExp').textContent=calc?ty.amt.replace(/\d+/g,(n,at)=>ty.amt[at-1]==='.'?n:nf().n0.format(+n)).replace(/\+/g,' + '):'';
  if(!calc&&ty.amt.length<was.length&&!was.includes('+')&&was.startsWith(ty.amt)&&wasD.length)fall(wasD.slice(-1));
  $('tyAmt').innerHTML=`<span class="amt${a?'':' zero'}${isI&&a?' pos':''}"><span class="c">${esc(nf().sym)}</span><span class="d">${[...shown].map(x=>`<span class="dg">${esc(x)}</span>`).join('')}</span></span><span class="caret" aria-hidden="true"></span>`;
  if(!calm()&&ty.amt.length>was.length){const n=[...document.querySelectorAll('#tyAmt .dg')].pop();n.animate([{transform:'translateY(-.55em) scale(1.3)',opacity:0},{transform:'translateY(.06em) scale(.94)',opacity:1,offset:.6},{transform:'none'}],{duration:260,easing:'cubic-bezier(.3,.9,.4,1)'})}
  $('tyAmt').style.fontSize=shown.length>6?Math.round(62*6.6/shown.length)+'px':'';
  for(const b of $('tyKind').children)b.setAttribute('aria-pressed',String(b.dataset.k===ty.kind));
  $('tyNote').placeholder=isI?'Where from?':'What for?';
  const q=$('tyNote').value.trim().toLowerCase(),rec=q?recentFor(ty.kind).filter(e=>e.note.toLowerCase().startsWith(q)&&e.note.toLowerCase()!==q).slice(0,4):[];
  $('tySug').innerHTML=rec.map(e=>`<button type="button" data-sug="${esc(e.id)}">${esc(e.note)}</button>`).join('');
  $('tySug').hidden=!rec.length;
  renderCats();
  $('tyDates').innerHTML=dayChips(ty.date,ty.pick,'tyDate');
  $('tyRep').setAttribute('aria-checked',String(ty.repeat));
  $('tyAdd').disabled=!(a>0);
  $('tyAdd').textContent=a>0?`Add ${isI?'income':'expense'} · ${money(a)}`:'Enter an amount';
}
$('tyAdd').addEventListener('mousedown',e=>e.preventDefault()); /* keeps the keyboard up, so the button stays under the finger */
$('kp').addEventListener('click',e=>{const b=e.target.closest('[data-kp]');if(b)key(b.dataset.kp)});
$('tyKind').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==ty.kind){ty.kind=b.dataset.k;ty.cat=ty.kind==='income'?'Salary':'Food';ty.picked=false;ty.front='';renderType()}});
wireCats('tyCats',()=>ty.kind,c=>{if(c){ty.cat=c;ty.picked=true}renderCats()});
$('tySug').addEventListener('click',e=>{const b=e.target.closest('[data-sug]');if(!b)return;const it=data().items.get(b.dataset.sug);if(!it)return;$('tyNote').value=it.note;ty.cat=it.cat;ty.picked=true;if(!ty.amt)ty.amt=String(it.amount);renderType()});
$('tyNote').addEventListener('input',()=>{
  renderType();
  if(ty.picked)return;const v=$('tyNote').value.trim();if(!v)return;
  const n=noteOf(v.split(/\s+/))||v,g=ty.kind==='income'?icat(v+' '+n,null):(guess(n)||guess(v));
  if(g&&(g!==ty.cat||g!==ty.front)){ty.cat=ty.front=g;renderCats()}
});
wireDays('tyDates','tyDate',p=>{ty.pick=p;renderType()},d=>{ty.pick=false;ty.date=d;renderType()});
$('tyRep').addEventListener('click',()=>{ty.repeat=!ty.repeat;renderType()});
$('D-type').addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(/^[0-9.+]$/.test(e.key)){key(e.key);e.preventDefault()}else if(e.key==='Backspace'){key('b');e.preventDefault()}else if(e.key==='Enter'&&!$('tyAdd').disabled&&!e.target.closest('button')){$('tyAdd').click();e.preventDefault()}});
$('tyNote').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!$('tyAdd').disabled)$('tyAdd').click()}});
$('tyAdd').addEventListener('click',async()=>{
  const a=tySum();if(!(a>0))return;
  const raw=$('tyNote').value.trim().slice(0,60),note=raw?raw[0].toUpperCase()+raw.slice(1):ty.cat,id=newId(),rec={kind:ty.kind,amount:a,note,cat:ty.cat,date:ty.date,repeat:ty.repeat,at:Date.now()};
  $('tyAdd').disabled=true;const was=balNow();
  try{await put(id,rec)}catch(e){$('tyAdd').disabled=false;toast(errMsg(e));return}
  $('D-type').close();setTab('home');splash(was,[id]);
  toast(`Saved ${ty.kind==='income'?'+':''}${money(a)} · ${note}${ty.date===today()?'':' · '+dayLabel(ty.date)}`,'Undo',async()=>{try{await del(id)}catch(e){toast(errMsg(e))}});
});

/* ---------- edit ---------- */
const ed={mode:'item',id:null,idx:-1,kind:'expense',cat:'Food',repeat:false};
function openEdit(e,mode,idx){
  Object.assign(ed,{mode,id:e.id||null,idx:idx??-1,kind:e.kind||'expense',cat:e.cat,repeat:!!e.repeat});
  $('edT').textContent=mode==='draft'?'Fix this entry':'Edit';
  $('edAmt').value=e.amount;$('edNote').value=e.note;$('edDate').value=e.date;$('edDate').max=today();
  $('edDel').textContent=mode==='draft'?'Remove':'Delete';
  $('edCats').dataset.add='';renderEd();$('D-edit').showModal();
}
function renderEd(){
  for(const b of $('edKind').children)b.setAttribute('aria-pressed',String(b.dataset.k===ed.kind));
  catChips('edCats',ed.kind,ed.cat);
  $('edRep').setAttribute('aria-checked',String(ed.repeat));
}
$('edKind').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==ed.kind){ed.kind=b.dataset.k;ed.cat=ed.kind==='income'?'Salary':'Food';renderEd()}});
wireCats('edCats',()=>ed.kind,c=>{if(c)ed.cat=c;renderEd()});
$('edRep').addEventListener('click',()=>{ed.repeat=!ed.repeat;renderEd()});
$('edF').addEventListener('submit',async ev=>{
  ev.preventDefault();
  const a=parseFloat($('edAmt').value.replace(/[^\d.]/g,''));
  if(!(a>0)){$('edAmt').focus();return}
  const date=okDate($('edDate').value)?$('edDate').value:today();
  const rec={kind:ed.kind,amount:r2(a),note:$('edNote').value.trim().slice(0,80)||ed.cat,cat:ed.cat,date,repeat:ed.repeat};
  if(ed.mode==='draft'){Object.assign(sp.items[ed.idx],rec);sp.edited=true;snd.go('fix');orb.say(['Changed',1500]);$('D-edit').close();renderItems();return}
  const old=data().items.get(ed.id);if(!old){$('D-edit').close();return}
  try{await put(ed.id,{...rec,at:old.at})}catch(e){toast(errMsg(e));return}
  $('D-edit').close();toast('Changes saved');
});
$('edDel').addEventListener('click',async()=>{
  if(ed.mode==='draft'){sp.items.splice(ed.idx,1);sp.edited=true;snd.go('del');orb.say(['Removed',1500]);$('D-edit').close();renderItems();return}
  $('D-edit').close();removeEntry(ed.id);
});
async function removeEntry(id){
  const e=data().items.get(id);if(!e)return;const rec=recOf(e);
  try{await del(id)}catch(err){toast(errMsg(err));return}
  toast('Deleted '+(e.note||e.cat),'Undo',async()=>{try{await put(id,rec)}catch(err){toast(errMsg(err))}});
}

/* ---------- export ---------- */
/* any month, any year, any two dates, or everything */
const ex={how:'month',m:'',y:'',a:'',b:''};
function openExport(){
  const k=CM();
  Object.assign(ex,{how:'month',m:k,y:k.slice(0,4),a:k+'-01',b:today()});
  renderExport();$('D-export').showModal();
}
const exSpan=()=>ex.how==='month'?[ex.m+'-01',ex.m+'-31',ex.m]:ex.how==='year'?[ex.y+'-01-01',ex.y+'-12-31',ex.y]:ex.how==='all'?['','9999','all']:ex.a<=ex.b?[ex.a,ex.b,ex.a+'-to-'+ex.b]:[ex.b,ex.a,ex.b+'-to-'+ex.a];
const exFile=()=>`expenses-${exSpan()[2]}.csv`;
function exList(){const[a,b]=exSpan();return all().filter(e=>e.date>=a&&e.date<=b).sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at)}
function renderExport(){
  for(const b of $('exPer').children)b.setAttribute('aria-pressed',String(b.dataset.ex===ex.how));
  const ms=[...new Set([...all().map(e=>e.date.slice(0,7)),ex.m])].sort().reverse(),ys=[...new Set([...ms.map(k=>k.slice(0,4)),ex.y])].sort().reverse();
  const pick=(id,label,vals,now,name)=>`<label class="fl" for="${id}">${label}</label><select class="inp" id="${id}">${vals.map(v=>`<option value="${v}"${v===now?' selected':''}>${esc(name(v))}</option>`).join('')}</select>`;
  $('exPick').innerHTML=ex.how==='month'?pick('exM','Which month?',ms,ex.m,k=>mName(k)+' '+k.slice(0,4)):ex.how==='year'?pick('exY','Which year?',ys,ex.y,y=>y)
    :ex.how==='dates'?`<div class="two"><div><label class="fl" for="exA">From</label><input class="inp" type="date" id="exA" value="${ex.a}"></div><div><label class="fl" for="exB">To</label><input class="inp" type="date" id="exB" value="${ex.b}"></div></div>`:'';
  exInfo();
}
function exInfo(){
  const l=exList(),E=exp(l),I=inc(l);
  $('exSum').innerHTML=l.length?`${l.length} ${l.length===1?'entry':'entries'} · spent <b style="color:var(--ink)">${esc(money(sum(E)))}</b>${I.length?` · income <b class="g">+${esc(money(sum(I)))}</b>`:''}`:'Nothing in this period.';
  $('exGo').disabled=!l.length;$('exGo').innerHTML=`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>`+(l.length?`Download ${l.length} ${l.length===1?'entry':'entries'}`:'Download');$('exErr').textContent='';
}
function csv(l){
  const q=v=>{v=String(v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return/[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  return'\ufeff'+[['Date','Type','Item','Category','Amount','Currency','Repeats monthly'],...l.map(e=>[e.date,e.kind==='income'?'Income':'Expense',e.note,e.cat,e.amount,S().currency,e.repeat?'Yes':''])].map(r=>r.map(q).join(',')).join('\r\n');
}
/* after an export the owner may clear what was saved; Undo puts it all back */
async function removeExported(l){
  const recs=l.map(e=>[e.id,recOf(e)]);
  try{await Promise.all(recs.map(([id])=>del(id)))}catch(err){toast(errMsg(err));return}
  toast(`Deleted ${recs.length} ${recs.length===1?'entry':'entries'}`,'Undo',async()=>{try{await Promise.all(recs.map(([id,r])=>put(id,r)))}catch(err){toast(errMsg(err))}});
}
$('exPer').addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(b){ex.how=b.dataset.ex;renderExport()}});
$('exPick').addEventListener('change',e=>{const k={exM:'m',exY:'y',exA:'a',exB:'b'}[e.target.id];if(k&&e.target.value){ex[k]=e.target.value;exInfo()}});
$('exGo').addEventListener('click',async()=>{
  const l=exList();if(!l.length||!downloads)return;
  const name=exFile();
  try{await downloads.save({filename:name,data:csv(l)});$('D-export').close();toast('Saved '+name+'. Delete these from the app?',`Delete ${l.length}`,()=>removeExported(l))}
  catch(e){const c=e&&e.code;$('exErr').textContent=c==='declined'?'':c==='host_unavailable'?'This app can’t save files. Open it in a browser or on a computer.':'Couldn’t save the file here.'}
});

/* ---------- backup and restore ---------- */
/* one JSON file with every entry and the settings. Restoring only adds what is missing: nothing here is changed or lost */
const BK='expense-manager-backup';
async function backup(){
  if(DEMO){toast('Turn off sample data first');return}
  if(!ready||!downloads)return;
  if(!REAL.items.size){toast('Nothing to back up yet');return}
  const n=REAL.items.size,file={app:BK,version:1,made:new Date().toISOString(),settings:REAL.settings,repeatsDone:ui.rep||{},items:Object.fromEntries([...REAL.items].map(([k,e])=>[k,recOf(e)]))};
  try{await downloads.save({filename:`money-drop-backup-${today()}.json`,data:new Blob([JSON.stringify(file)],{type:'application/json'})})}
  catch(e){if(!e||e.code!=='declined')toast('Couldn’t save the backup here.');return}
  ui.backup=today();saveUi();render();
  const msg=`Backed up ${n} ${n===1?'entry':'entries'}`;
  if(NA&&NA.share)toast(msg+' to Downloads','Send to Drive',()=>NA.share());else toast(msg);
}
async function restore(f){
  if(!f)return;
  let d=null;try{if(f.size<5e7)d=JSON.parse(await f.text())}catch(e){}
  if(!d||d.app!==BK||!d.items||typeof d.items!=='object'){toast('That isn’t a Money Drop backup.');return}
  await storeP;
  const fresh=!REAL.items.size,old=REAL.settings;
  const add=Object.entries(d.items).filter(([id,v])=>/^[\w-]{1,80}$/.test(id)&&!REAL.items.has(id)&&clean(id,v));
  if(!add.length){toast('Everything in this backup is already here.');return}
  if(d.repeatsDone&&typeof d.repeatsDone==='object'){ui.rep={...ui.rep};for(const[k,v]of Object.entries(d.repeatsDone))if(typeof v==='string')ui.rep[k]=v;saveUi()}
  try{if(fresh)await saveSet(d.settings);else{const o=normSet(d.settings).owe.filter(x=>!old.owe.some(y=>y.id===x.id));if(o.length)await saveSet({...old,owe:[...old.owe,...o]})}await putMany(add)}catch(e){toast(errMsg(e));return}
  toast(`Restored ${add.length} ${add.length===1?'entry':'entries'}`,'Undo',async()=>{try{await delMany(add.map(([id])=>id));if(fresh||S().owe.length!==old.owe.length)await saveSet(old)}catch(e){toast(errMsg(e))}});
}
$('bkFile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';restore(f)});

/* ---------- toast ---------- */
/* a toast must live inside the top open dialog, or the dialog makes it untappable */
const dstack=[];
{const sm=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){sm.call(this);const i=dstack.indexOf(this);if(i>=0)dstack.splice(i,1);dstack.push(this)}}
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{const i=dstack.indexOf(d);if(i>=0)dstack.splice(i,1)}));
let toastT=0;
if('popover' in HTMLElement.prototype)$('toast').popover='manual'; /* set here: older phones log an error for the attribute */
function toast(msg,act,fn){
  const t=$('toast');clearTimeout(toastT);try{t.hidePopover()}catch(e){}
  const host=dstack.filter(d=>d.open).pop()||document.body;if(t.parentNode!==host)host.append(t);
  t.textContent='';
  const s=document.createElement('span');s.textContent=msg;t.append(s);
  if(act){const b=document.createElement('button');b.type='button';b.textContent=act;b.onclick=()=>{hideToast();fn()};if(act==='Undo'){b.className='ur';b.insertAdjacentHTML('beforeend','<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="8" pathLength="10" stroke-dasharray="10"/></svg>')}t.append(b)}else s.style.paddingRight='10px';
  t.classList.add('on');try{t.showPopover()}catch(e){}
  toastT=setTimeout(hideToast,act?7000:3200);
}
function hideToast(){const t=$('toast');t.classList.remove('on');try{t.hidePopover()}catch(e){}}

/* ---------- monthly repeats ---------- */
let repBusy=false,repT=0;
async function addRepeats(){
  if(DEMO||!ready||status||repBusy)return;
  const k=CM(),dnow=+today().slice(8),done=ui.rep||(ui.rep={});
  const todo=repeatsDue(k).filter(r=>r.day<=dnow).map(r=>({...r,id:'rep-'+k+'-'+hsh(r.key)})).filter(r=>!done[r.id]&&!data().items.has(r.id));
  if(!todo.length)return;
  repBusy=true;
  try{
    for(const r of todo){await put(r.id,{kind:r.e.kind,amount:r.e.amount,note:r.e.note,cat:r.e.cat,date:k+'-'+pad(r.day),repeat:true,at:Date.now()});done[r.id]=k}
    for(const id of Object.keys(done))if(done[id]<shift(k,-2))delete done[id];
    saveUi();
    toast(todo.length===1?`Added your monthly ${todo[0].e.note}, ${money(todo[0].e.amount)}`:`Added ${todo.length} monthly entries, like ${todo[0].e.note}`);
  }catch(e){}finally{repBusy=false}
}

/* ---------- reminder ---------- */
function checkRemind(){
  const s=S();if(!s.remind||(!ready&&!DEMO))return;
  const t=today(),now=new Date(),hm=pad(now.getHours())+':'+pad(now.getMinutes());
  if(hm<s.remindAt||ui.reminded===t||all().some(e=>e.date===t))return;
  ui.reminded=t;saveUi();
  if(!document.querySelector('dialog[open]'))toast('Time to add today’s expenses','Voice',()=>openSpeak());
  renderHome();
}
setInterval(checkRemind,30000);

/* ---------- updates (Android app only) ---------- */
/* GitHub's latest release is the newest version; tags are v1.0.7, where the last number is the build */
const up={stage:'idle',rel:null,pct:0,shown:false,notes:false,asked:false,at:0};
function newerRelease(json,current){
  let r=null;try{r=JSON.parse(json)}catch(e){}
  const m=r&&/^v(\d+(?:\.\d+){1,2}\.(\d+))$/.exec(r.tag_name||'');
  if(!m||+m[2]<=current||!(r.assets||[]).some(a=>a.name==='ExpenseManager.apk'))return null;
  const notes=String(r.body||'').split('\n').map(l=>l.trim()).filter(l=>/^[-*•] /.test(l)).map(l=>l.slice(2).trim()).slice(0,4);
  return{version:m[1],code:+m[2],notes};
}
const upRow=()=>up.stage==='checking'&&up.asked?'Checking…':up.stage==='offline'&&up.asked?'Couldn’t check. Look at your connection and try again.':up.stage==='downloading'?`Updating ${up.pct}%`:up.rel?`Version ${up.rel.version} is ready to get. You have ${NA.version}.`:up.stage==='latest'&&up.asked?`Version ${NA.version}. You have the latest.`:`Version ${NA.version}`;
function checkUpdate(asked){
  if(asked)up.asked=true;
  if(['checking','downloading','ready'].includes(up.stage)){if(asked){up.shown=true;renderUp()}return}
  up.stage='checking';up.at=Date.now();renderUp();NA.check();
}
function goUpdate(){
  if(up.stage==='ready'){NA.install(up.rel.code);return}
  if(!up.rel||up.stage==='downloading')return;
  up.stage='downloading';up.pct=0;up.notes=false;up.shown=true;renderUp();NA.download(up.rel.version,up.rel.code);
}
function renderUp(){
  const row=$('upRow');if(row)row.textContent=upRow();
  const el=$('upd'),s=up.stage,bad=s==='failed'||s==='space';
  el.hidden=!up.rel||!up.shown;if(el.hidden)return;
  if(s==='downloading'){el.innerHTML=`<p class="up-t"><b>Updating</b><span>${up.pct}%</span></p><div class="bar"><div class="f" style="width:${up.pct}%"></div></div>`;return}
  const[t,d,go]=s==='ready'?['Update ready','Your entries stay.','Install']:s==='space'?['Not enough space','Free up about 60 MB, then try again.','Try again']:bad?['The update stopped',up.why,'Try again']:['New version',`Version ${up.rel.version}`,'Update'];
  el.innerHTML=`<p class="up-t"><b>${t}</b><span>${esc(d)}</span></p>${up.notes?`<ul>${up.rel.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}<div class="up-b"><button type="button" data-act="uplater">Later</button>${up.rel.notes.length&&!bad&&s!=='ready'?`<button type="button" data-act="upnotes" aria-expanded="${up.notes}">${up.notes?'Hide':'What’s new'}</button>`:''}<button type="button" class="go" data-act="upgo">${go}</button></div>`;
}
if(NA){
  NA.onUpdate((type,text)=>{
    if(type==='resume'){if(ready&&Date.now()-up.at>36e5)checkUpdate();return}
    if(type==='up-latest'){
      up.rel=newerRelease(text,NA.code);up.stage=up.rel?'new':'latest';
      const l=ui.upLater;up.shown=!!up.rel&&(up.asked||!(l&&l.code===up.rel.code&&l.day===today()));
    }
    else if(type==='up-offline')up.stage='offline';
    else if(type==='up-progress'){if(up.stage!=='downloading')return;up.pct=+text}
    else if(type==='up-ready'){up.stage='ready';up.shown=true}
    else if(type==='up-space'){up.stage='space';up.shown=true}
    else if(type==='up-failed'){up.why=up.stage==='ready'?'Android couldn’t install it.':'Check your connection and try again.';up.stage='failed';up.shown=true}
    renderUp();
  });
  setTimeout(()=>checkUpdate(),1500);
}
/* the phone's Back button: close the top sheet, then Home; false lets the app close */
window.__back=()=>{
  if($('D-speak').open&&!$('D-edit').open&&sure(false))return true;
  const d=dstack.filter(x=>x.open).pop();
  if(d){d.close();return true}
  if(tab!=='home'){setTab('home');return true}
  return false;
};

/* ---------- navigation and wiring ---------- */
/* a tap always shows, however quick */
function hit(b){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.dock button,.kp button,.tab,.addb,.pri,.padd,.ctile,.mcard,.cnav button');if(b&&!b.disabled)hit(b)});
document.addEventListener('animationend',e=>{if(e.target.classList.contains('hit'))e.target.classList.remove('hit')});
const TABS=['home','ins','you'],VIEW={home:'v-home',ins:'v-ins',you:'v-you'};
let suppress=false; /* a finger that swiped does not also tap */
document.addEventListener('click',e=>{if(suppress&&e.isTrusted){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('pointerdown',()=>{suppress=false},true); /* a new touch always counts */
function setTab(t){
  tab=t;document.body.dataset.view=t;
  for(const[k,id]of[['home','v-home'],['ins','v-ins'],['you','v-you']])$(id).hidden=k!==t;
  document.querySelectorAll('.tab').forEach(b=>{if(b.dataset.tab===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  render();window.scrollTo(0,0);document.body.classList.remove('slim');if(t==='ins')wake();
}
/* small at the side, a tap on the voice button only brings the dock back; nothing starts by itself */
const slimTap=b=>{const L=document.body.classList,s=L.contains('slim')&&!!b.closest('.dock');if(s)L.remove('slim');return s};
/* the dock steps aside while the page is read downwards, and comes back on the way up or at the top */
{let y0=0;addEventListener('scroll',()=>{const y=Math.max(0,scrollY),max=document.documentElement.scrollHeight-innerHeight;if(y<16)document.body.classList.remove('slim');else if(y>y0+6)document.body.classList.add('slim');else if(y<y0-6&&y<max-4)document.body.classList.remove('slim');else return;y0=y},{passive:true})}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{
  const to=b.dataset.tab,n=TABS.indexOf(to)-TABS.indexOf(tab);if(to==='ins'&&tab!=='ins')view=CM();setTab(to);
  if(n&&!calm())$(VIEW[to]).animate([{transform:`translateX(${Math.sign(n)*70}px)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.9,.25,1)'});
}));
document.addEventListener('click',e=>{
  const t=e.target;
  const sk=t.closest('[data-speak]');if(sk&&slimTap(sk))return;if(sk){openSpeak(null,sk);return}
  const ty2=t.closest('[data-type]');if(ty2){openType(ty2.dataset.type);return}
  const m=t.closest('[data-m]');if(m){const n=+m.dataset.m;if(tab==='ins'&&!m.closest('#D-his')&&per==='week')wk=addD(wk,7*n);else view=shift(view,n*(tab==='ins'&&!m.closest('#D-his')&&per==='year'?12:1));render();if(tab==='ins'&&!m.closest('#D-his')){slideIns(n);wake()}return}
  const pr=t.closest('[data-per]');if(pr){per=pr.dataset.per;if(per==='week')wk=monOf(view===CM()?today():view+'-01');renderIns();wake();return}
  const xp=t.closest('[data-exp]');if(xp){expand(xp);return}
  if(t.closest('[data-hide]')){ui.hide=!ui.hide;saveUi();render();$('strk').children[sumI].querySelector('.eye').focus({preventScroll:true});return}
  const sd=t.closest('[data-sum]');if(sd){goSum(+sd.dataset.sum);return}
  const yy=t.closest('[data-year]');if(yy){openYear(yy.dataset.year);return}
  const ob=t.closest('[data-ob]');if(ob){openOwe(ob.dataset.ob);return}
  const pb=t.closest('[data-paid]');if(pb){paidBack(pb.dataset.paid);return}
  const co=t.closest('[data-colour]');if(co){saveSet({...S(),colour:co.dataset.colour});return}
  const dp=t.closest('[data-drop]');if(dp){const k=dp.dataset.drop;saveSet({...S(),drop:S().drop===k?'auto':k});return}
  const o=t.closest('[data-open]');
  if(o){const w=o.dataset.open;if(w==='history'){if(tab!=='ins')view=CM();openHis()}else if(w==='export'&&downloads)openExport();return}
  const a=t.closest('[data-act]');
  if(a){const w=a.dataset.act;
    if(w==='profile')openProfile();
    else if(w==='start'){$('stAmt').value=S().opening===null&&!startOf(CM())?'':startOf(CM());stSum();$('D-start').showModal()}
    else if(w==='owe')openOwe();
    else if(w==='cards')openCards();
    else if(w==='gkey')openKey();
    else if(w==='gvtg'){ui.gv=!ui.gv;saveUi();render()}
    else if(w==='backup')backup();
    else if(w==='restore'){if(DEMO)toast('Turn off sample data first');else $('bkFile').click()}
    else if(w==='upcheck')checkUpdate(true);
    else if(w==='upgo')goUpdate();
    else if(w==='uplater'){ui.upLater={code:up.rel&&up.rel.code,day:today()};saveUi();up.shown=false;renderUp()}
    else if(w==='upnotes'){up.notes=!up.notes;renderUp()}
    else if(w==='demo')enterDemo();
    else if(w==='demotg'){DEMO?exitDemo():enterDemo()}
    return}
  const nd=t.closest('[data-ndis]');if(nd){ui.dis=ui.dis||{};ui.dis[nd.dataset.ndis]=nd.dataset.ndis==='remind'?today():nd.dataset.ndis==='salary'?CM():nd.dataset.ndis==='year'?(today().slice(5)>='12-20'?today().slice(0,4):String(+today().slice(0,4)-1)):shift(CM(),-1);saveUi();renderHome();return}
  const na=t.closest('[data-nact]');
  if(na){const w=na.dataset.nact;
    if(w==='salary'){const s=S(),id=newId(),k=CM(),day=Math.min(s.payday,dim(k),+today().slice(8));put(id,{kind:'income',amount:s.salary,note:'Salary',cat:'Salary',date:k+'-'+pad(day),repeat:true,at:Date.now()}).then(()=>toast(`Saved +${money(s.salary)} · Salary`,'Undo',()=>del(id))).catch(err=>toast(errMsg(err)))}
    else if(w.startsWith('card:'))openCard(w.slice(5));
    else if(w.startsWith('year:'))openYear(w.slice(5));
    return}
  const dc=t.closest('[data-dl]');if(dc){saveCard(dc.dataset.dl);return}
  const cd=t.closest('[data-card]');if(cd){openCard(cd.dataset.card);return}
  const gh=t.closest('[data-goh]');if(gh){const r=insRange();openHis(gh.dataset.goh,per==='month'?null:{a:r.a,b:r.b,name:r.name});return}
  const hf=t.closest('[data-hf]');if(hf){hFilter=hFilter===hf.dataset.hf?'all':hf.dataset.hf;renderHis();return}
  const th=t.closest('[data-th]');if(th){
    /* the new look spreads as a circle from the finger */
    const go=()=>saveSet({...S(),theme:th.dataset.th}),R=th.getBoundingClientRect(),x=e.clientX||R.left+R.width/2,y=e.clientY||R.top+R.height/2,v=th.dataset.th,dark=v==='dark'||v==='auto'&&nightMq.matches,now=S().theme==='dark'||S().theme==='auto'&&nightMq.matches;
    if(calm()||dark===now||!document.startViewTransition){go();return}
    document.startViewTransition(()=>{go()}).ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))}px at ${x}px ${y}px)`]},{duration:560,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});return}
  const own=t.closest('[data-cdel]');if(own){const k=own.dataset.cdel,old=S().cats,name=own.dataset.name;saveSet({...S(),cats:{...old,[k]:old[k].filter(c=>c!==name)}});toast(`${name} removed from the list. Its entries stay.`,'Undo',()=>saveSet({...S(),cats:old}));return}
  const ts=t.closest('[data-set]');if(ts&&ts.classList.contains('tg')){const k=ts.dataset.set;saveSet({...S(),[k]:!S()[k]});return}
  const su=t.closest('.swu');if(su){const el=su.closest('.sw');if(el===swOpen)swDo(el,swX);return}
  const ed2=t.closest('[data-edit]');if(ed2&&swOpen&&swOpen.contains(ed2)){swShut(swOpen,swX);return}
  if(ed2){const it2=data().items.get(ed2.dataset.edit);if(it2)openEdit(it2,'item');return}
  const c=t.closest('[data-close]');if(c){c.closest('dialog').close();return}
  if(t.tagName==='DIALOG'&&t.classList.contains('sh')){const r=t.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)t.close()}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.set&&t.tagName==='SELECT')saveSet({...S(),[t.dataset.set]:t.value})});
$('hisFind').addEventListener('click',()=>{const on=$('hisSrow').hidden;hisFind(on);renderHis();if(on){$('D-his').querySelector('.fs').scrollTop=0;$('hq').focus()}});
$('hq').addEventListener('input',e=>{hQuery=e.target.value;renderHis()});
$('cdPrev').addEventListener('click',()=>{if(cardIdx>0){cardIdx--;showCard()}});
$('cdNext').addEventListener('click',()=>{if(cardIdx<cardList.length-1){cardIdx++;showCard()}});
$('cdSave').addEventListener('click',()=>saveCard(cardList[cardIdx]));
$('cdShare').addEventListener('click',()=>shareCard(cardList[cardIdx]));
document.addEventListener('keydown',e=>{if(!$('D-card').open)return;if(e.key==='ArrowLeft')$('cdPrev').click();else if(e.key==='ArrowRight')$('cdNext').click()});

/* ---------- swipes ----------
   one finger, one thing: on the balance card the cards move, on a row the row, on the month's heading the month, anywhere else the
   page */
const slideIns=n=>{if(!calm())for(const id of['insT','insBody'])$(id).animate([{transform:`translateX(${n*60}px)`,opacity:0},{transform:'none',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.9,.25,1)'})};
async function again(id){
  const e=data().items.get(id);if(!e)return;const nid=newId(),was=balNow();
  try{await put(nid,{...recOf(e),date:today(),repeat:false,at:Date.now()})}catch(err){toast(errMsg(err));return}
  if(!$('D-his').open)splash(was,[nid]);
  toast(`Added again · ${e.note||e.cat} ${money(e.amount)}`,'Undo',async()=>{try{await del(nid)}catch(err){toast(errMsg(err))}});
}
const ease='cubic-bezier(.2,.9,.25,1)',back=(el,dx)=>{el.style.transform='';if(!calm())el.animate([{transform:`translateX(${dx}px)`},{transform:'none'}],{duration:260,easing:ease})};
/* a row moves in two steps: at the first stop it buzzes and stays open, at the second it buzzes again and letting go does it */
const SW1=84,SW2=176,buzz=ms=>{try{if(NA)NA.buzz(ms);else if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
let swOpen=null,swX=0;
function swPut(el,x){el.querySelector('[data-edit]').style.transform=x?`translateX(${x}px)`:'';el.classList.toggle('dl',x<0);el.classList.toggle('ag',x>0);el.classList.toggle('go',Math.abs(x)>=SW2);
  el.querySelector('.a').textContent=x>=SW2?'Let go to add':'+ Again';el.querySelector('.x').textContent=x<=-SW2?'Let go to delete':'Delete'}
/* the row goes from x to a stop: open there, or closed at 0 */
function swShut(el,x,to=0){
  if(to){swOpen=el;swX=to}else if(swOpen===el)swOpen=null;
  const row=el.querySelector('[data-edit]');swPut(el,to||x);row.style.transform=to?`translateX(${to}px)`:'';
  const end=()=>{if(!to&&swOpen!==el)swPut(el,0)};if(calm()){end();return}
  const a=row.animate([{transform:`translateX(${x}px)`},{transform:`translateX(${to}px)`}],{duration:240,easing:ease});a.onfinish=end}
async function swDo(el,x){
  const id=el.dataset.id,row=el.querySelector('[data-edit]');if(x>0){swShut(el,x);again(id);return}
  if(swOpen===el)swOpen=null;
  if(!calm()){try{await row.animate([{transform:`translateX(${x}px)`},{transform:'translateX(-105%)'}],{duration:150,fill:'forwards'}).finished;await el.animate([{height:el.offsetHeight+'px'},{height:'0px'}],{duration:170,easing:ease,fill:'forwards'}).finished}catch(e){}}
  removeEntry(id)}
document.addEventListener('pointerdown',e=>{
  const o=swOpen,w=e.target.closest&&e.target.closest('.sw');if(!o||w===o)return;swOpen=null;if(!o.isConnected)return;swShut(o,swX);
  /* a tap on another row only closes the open one */
  if(w){suppress=true;for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>setTimeout(()=>suppress=false,80),{once:true})}});
const DRAG={
  card(el){const w=$('strk').firstElementChild.offsetWidth+20;$('strk').classList.remove('set');return{
    move(dx){let p=sumI-dx/w;if(p<0)p*=.3;if(p>2)p=2+(p-2)*.3;$('strk').style.setProperty('--p',p)},
    end(dx,v){goSum(sumI+(dx<-w*.28||v<-.45?1:dx>w*.28||v>.45?-1:0))}}},
  row(el){const row=el.querySelector('[data-edit]'),from=swOpen===el?swX:0;let x=from,at=from?1:0;row.getAnimations().forEach(a=>a.cancel());return{
    move(dx){x=from+dx;if(from&&x*from<0)x=0;let a=Math.abs(x);
      /* it catches at the first stop, and needs a real pull to go on */
      if(!from&&a>SW1)a=a<SW1+46?SW1:SW1+(a-SW1-46)*1.25;
      x=Math.sign(x)*a;const n=a>=SW2?2:a>=SW1?1:0;if(n>at)buzz(n===2?40:22);at=n;swPut(el,x)},
    end(dx,v,ok){
      if(ok&&at===2)swDo(el,x);
      else if(ok&&at===1||!ok&&from)swShut(el,x,Math.sign(x||from)*SW1);
      else swShut(el,x,0)}}},
  month(){const E=['insT','insBody'].map($);return{
    move(dx){E.forEach(x=>{x.style.transform=`translateX(${dx*.55}px)`;x.style.opacity=String(Math.max(.25,1-Math.abs(dx)/320))})},
    end(dx,v,ok){E.forEach(x=>x.style.opacity='');const n=ok&&(Math.abs(dx)>70||Math.abs(v)>.45)?dx<0?1:-1:0;if(n){E.forEach(x=>x.style.transform='');document.querySelector(`#v-ins .mnav [data-m="${n}"]`).click()}else E.forEach(x=>back(x,dx*.55))}}},
  page(){const cur=$(VIEW[tab]),i=TABS.indexOf(tab),W=innerWidth,top=scrollY+cur.offsetTop;let side=null,dir=0;
    const clear=()=>{if(side){side.classList.remove('side');side.style.top=side.style.transform='';side.hidden=side.id!==VIEW[tab];side=null}dir=0};
    const show=n=>{clear();const t=TABS[i+n];if(!t)return;dir=n;side=$(VIEW[t]);if(t==='ins'){view=CM();render();renderIns()}if(t==='you')renderYou();side.hidden=false;side.classList.add('side');side.style.top=top+'px'};
    document.body.classList.add('sliding');return{
    move(dx){const n=dx<0?1:-1;if(n!==dir)show(n);if(!side)dx*=.22;cur.style.transform=`translateX(${dx}px)`;if(side)side.style.transform=`translateX(${dx+n*W}px)`},
    async end(dx,v,ok){
      const go=ok&&side&&(Math.abs(dx)>W*.27||v*-dir>.45),n=dir,s=side,to=go?-n*W:0,from=side?dx:dx*.22;
      if(!calm()){const o={duration:230,easing:ease,fill:'forwards'},A=[cur.animate([{transform:`translateX(${from}px)`},{transform:`translateX(${to}px)`}],o)];if(s)A.push(s.animate([{transform:`translateX(${from+n*W}px)`},{transform:`translateX(${to+n*W}px)`}],o));try{await Promise.all(A.map(a=>a.finished))}catch(e){}A.forEach(a=>a.cancel())}
      cur.style.transform='';clear();document.body.classList.remove('sliding');if(go&&tab===TABS[i])setTab(TABS[i+n])}}}
};
{let g=null;const root=document.documentElement;
/* what this finger is on */
const kind=t=>{const r=t.closest('.sw');if(r)return['row',r];if(!t.closest('.app')||t.closest('#chart,input,select,textarea'))return null;if(t.closest('#sums'))return['card',t];if(t.closest('#v-ins .mnav'))return['month',t];return['page',t]};
const move=(x,y,e)=>{
  if(!g)return;const dx=x-g.x,dy=y-g.y,t=performance.now();
  if(!g.d){
    if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.3)g.d=DRAG[g.k[0]](g.k[1]);
    else if(Math.abs(dy)>9){g=null;return}else return;
    g.x0=Math.sign(dx)*9;try{root.setPointerCapture(g.id)}catch(err){}
  }
  if(e&&e.cancelable)e.preventDefault();
  if(t>g.t)g.v=.6*g.v+.4*((x-g.px)/(t-g.t));g.px=x;g.t=t;g.dx=dx-g.x0;g.d.move(g.dx);
};
const end=ok=>{if(!g)return;const s=g;g=null;if(!s.d)return;suppress=true;setTimeout(()=>suppress=false,80);s.d.end(s.dx||0,performance.now()-s.t>90?0:s.v,ok)};
document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button){end(false);return}if(g)end(false);
  const top=dstack.filter(d=>d.open).pop();if(top&&top!==$('D-his')||$('D-speak').open)return;
  const k=e.target.closest&&kind(e.target);if(!k||top&&k[0]!=='row'||k[0]==='page'&&document.body.classList.contains('sliding'))return;
  g={k,x:e.clientX,y:e.clientY,px:e.clientX,t:performance.now(),v:0,dx:0,id:e.pointerId}});
document.addEventListener('pointermove',e=>{if(g&&e.pointerId===g.id)move(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{if(g&&e.pointerId===g.id)end(true)});
document.addEventListener('pointercancel',e=>{if(g&&e.pointerId===g.id)end(false)});
}

/* profile */
$('prPay').innerHTML=Array.from({length:31},(_,i)=>`<option value="${i+1}">${ord(i+1)}</option>`).join('');
function openProfile(){
  const s=S();$('prName').value=s.name;$('prSal').value=s.salary||'';$('prPay').value=String(s.payday);
  $('prCur').innerHTML=curOpts(s.currency);
  $('D-profile').showModal();
}
/* the sum behind the balance, live while the starting balance is typed */
function stSum(){
  const k=CM(),st=mstats(k),v=parseFloat($('stAmt').value.replace(/[^\d.-]/g,''))||0,l=r2(v+st.income-st.spent),m=n=>(n<0?'−':'')+esc(money(Math.abs(n)));
  $('stSum').innerHTML=`<div class="lr2"><span>Starting balance</span><b>${m(v)}</b></div><div class="lr2"><span>+ Income in ${esc(mName(k))}</span><b class="g">${m(st.income)}</b></div><div class="lr2"><span>− Spent in ${esc(mName(k))}</span><b class="r">${m(st.spent)}</b></div><div class="lr2 tot"><span>Balance now</span><b>${m(l)}</b></div>`;
  $('stSub').textContent=`On 1 ${mName(shift(k,1))} the balance left becomes the new starting balance by itself. You only type this once.`;
}
$('stAmt').addEventListener('input',stSum);
$('stF').addEventListener('submit',e=>{
  e.preventDefault();const t=$('stAmt').value.trim(),v=parseFloat(t.replace(/[^\d.-]/g,''));
  if(t&&!isFinite(v)){$('stAmt').focus();return}
  saveSet({...S(),opening:t?r2(v-before(CM())):null});$('D-start').close();toast('Starting balance saved');
});
$('prF').addEventListener('submit',e=>{
  e.preventDefault();const n=v=>Math.max(0,r2(parseFloat(String(v).replace(/[^\d.]/g,''))||0));
  saveSet({...S(),name:$('prName').value.trim(),salary:n($('prSal').value),payday:+$('prPay').value,currency:$('prCur').value});
  $('D-profile').close();toast('Details saved');
});

/* test hook for the local parser */
window.__readLocal=readLocal;window.__snd=snd;
render();
})();
