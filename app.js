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
const defCur=REG[region]||(EUR.includes(region)?'EUR':'USD');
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
const tile=e=>`<span class="tile${e.kind==='income'?' inc':''}">${ico(e.cat)}</span>`;
const CHEV='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
const XS='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const PERSON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/></svg>';
const MICI='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/></svg>';
const guil=(rx,ry,cls,op)=>`<g class="${cls}" stroke-opacity="${op}" stroke-width=".8">${Array.from({length:12},(_,i)=>`<ellipse rx="${rx}" ry="${ry}" transform="rotate(${i*15})"/>`).join('')}</g>`;

/* ---------- data ---------- */
const DEF={currency:defCur,budget:0,name:'',salary:0,payday:1,remind:true,remindAt:'21:00',theme:'auto',lang:'auto'};
function normSet(v){
  v=v||{};const o={...DEF};
  if(typeof v.currency==='string'&&/^[A-Z]{3}$/.test(v.currency))o.currency=v.currency;
  o.budget=+v.budget>0?r2(+v.budget):0;o.salary=+v.salary>0?r2(+v.salary):0;
  o.payday=Math.min(31,Math.max(1,Math.round(+v.payday)||1));
  o.name=typeof v.name==='string'?v.name.slice(0,40):'';
  o.remind=v.remind!==false;o.remindAt=/^\d\d:\d\d$/.test(v.remindAt)?v.remindAt:'21:00';
  o.theme=['auto','light','dark'].includes(v.theme)?v.theme:'auto';
  o.lang=LANGS.some(l=>l[0]===v.lang)?v.lang:'auto';
  return o;
}
function clean(id,v){
  if(!v||typeof v.amount!=='number'||!isFinite(v.amount)||!(v.amount>0)||typeof v.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.date))return null;
  const kind=v.kind==='income'?'income':'expense',list=kind==='income'?ICATS:CATS;
  return{id,kind,amount:r2(v.amount),date:v.date,note:typeof v.note==='string'?v.note.slice(0,80):'',cat:list.includes(v.cat)?v.cat:list[list.length-1],repeat:!!v.repeat,at:+v.at||0};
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
const kfmt=v=>v>=1e5&&S().currency==='INR'?(v/1e5).toFixed(v>=1e6?0:1)+'L':v>=1000?(v/1000).toFixed(v>=1e5?0:1)+'k':String(Math.round(v));

/* monthly bills: entries marked "repeat every month" */
const rkey=e=>e.kind+'|'+e.note.trim().toLowerCase()+'|'+e.cat;
const hsh=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
function repeatsDue(k){
  const latest=new Map(),lo=shift(k,-12);
  for(const e of all()){const m=e.date.slice(0,7);if(m>=k||m<lo)continue;const key=rkey(e),l=latest.get(key);if(!l||e.date>l.date||(e.date===l.date&&e.at>l.at))latest.set(key,e)}
  const have=new Set(ofMonth(k).map(rkey));
  return[...latest.entries()].filter(([key,e])=>e.repeat&&!have.has(key)).map(([key,e])=>({key,e,day:Math.min(+e.date.slice(8),dim(k))}));
}
function fixedOf(k){
  const paid=sum(exp(ofMonth(k)).filter(e=>e.repeat));
  const pending=k===CM()?repeatsDue(k).filter(r=>r.e.kind!=='income').reduce((s,r)=>s+r.e.amount,0):0;
  return{paid,pending,F:paid+pending};
}
/* pace for the running month: monthly bills count once, everything else is spread over the days */
function pace(k){
  const b=S().budget,n=dim(k),d=dayOf(k),st=mstats(k),fx=fixedOf(k),V=st.spent-fx.paid;
  const proj=fx.F+(d>0?V/d*n:0),varB=Math.max(0,b-fx.F);
  return{b,n,d,st,fx,V,proj,varB,limit:fx.paid+varB*d/n,left:n-d};
}
function statusOf(k){
  const b=S().budget;if(!(b>0))return null;
  const st=mstats(k),c=CM();
  if(st.spent>b)return{label:'Over budget',tone:'bad'};
  if(k===c){const p=pace(k);if(p.d>=3&&p.proj>b)return{label:'Spending fast',tone:'bad'};return{label:'On track',tone:'good'}}
  if(k<c)return{label:'Under budget',tone:'good'};
  return null;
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
function applyTheme(){const t=S().theme;if(t==='auto')document.documentElement.removeAttribute('data-theme');else document.documentElement.dataset.theme=t;if(NA)NA.theme(t==='dark'||t==='auto'&&nightMq.matches)}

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
  return{items,settings:normSet({name:'Rahul',budget:30000,salary:50000,payday:1,currency:'INR',theme:S().theme,lang:S().lang})};
}
function enterDemo(){DEMO=makeDemo();view=CM();applyTheme();render();toast('Showing sample data. Nothing is saved.')}
function exitDemo(){DEMO=null;view=CM();applyTheme();render()}
$('demoExit').addEventListener('click',exitDemo);

/* ---------- views ---------- */
let view=CM(),tab='home',insTab='over',hFilter='all',hQuery='';
function render(){
  $('demo').hidden=!DEMO;
  document.querySelectorAll('[data-ml]').forEach(e=>e.textContent=mLabel(view));
  document.querySelectorAll('[data-ms]').forEach(e=>e.textContent=mShort(view)+(view.slice(0,4)===CM().slice(0,4)?'':' '+view.slice(2,4)));
  renderHome();
  if(tab==='ins')renderIns();
  if(tab==='you')renderYou();
  if($('D-his').open)renderHis();
  if(!DEMO&&ready&&!status&&Date.now()-repT>5000){repT=Date.now();setTimeout(addRepeats,0)}
}

/* home: always this month */
function renderHome(){
  const s=S(),k=CM(),st=mstats(k),b=s.budget,nm=s.name.trim(),loading=!ready&&!DEMO;
  const t=today(),list=all().filter(e=>e.date===t).sort((a,b)=>b.at-a.at),MAX=8;
  $('homeDay').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
  $('avatar').innerHTML=nm?esc(nm[0].toUpperCase()):PERSON;
  let h=`<p class="lab">Spent today</p>`;
  if(loading)h+=`<p class="hero sk">Loading…</p>`;
  else{
    h+=`<p class="hero">${amt(sum(exp(list)))}</p>`;
    if(b>0){
      const left=b-st.spent,stt=statusOf(k),bad=left<0||!!stt&&stt.tone==='bad';
      h+=`<div class="bar"><i class="f${bad?' bad':''}" style="width:${Math.min(100,st.spent/b*100).toFixed(1)}%"></i></div>`
       +`<div class="budrow"><span>This month <b>${esc(money(st.spent))}</b></span><span>${left<0?`<b class="r">${esc(money(-left))}</b> over`:`<b>${esc(money(left))}</b> left of`} ${esc(money(b))}</span></div>`;
    }else h+=`<div class="budrow"><span>This month <b>${esc(money(st.spent))}</b></span><button type="button" class="lnk" data-act="profile">Set a monthly budget</button></div>`;
  }
  $('sumCard').innerHTML=h;
  $('nudges').innerHTML=nudgeHTML();
  $('todayTot').textContent=list.length?`${list.length} ${list.length===1?'entry':'entries'}`:'';
  $('allBtn').hidden=list.length<=MAX;$('allBtn').textContent=`See all ${list.length}`;
  if(loading){$('todayList').innerHTML='<p class="empty">Loading your entries…</p>';return}
  if(status&&!DEMO){$('todayList').innerHTML=`<p class="empty">${esc(status)}</p>`;return}
  if(!list.length){
    $('todayList').innerHTML=!all().length&&!DEMO
      ?`<div class="empty">Nothing here yet. Tap <b>Say it</b> and talk, or <b>Type it</b>.<br><button type="button" class="np o" data-act="demo">See it with sample data</button></div>`
      :`<p class="empty">Nothing added today yet.</p>`;
    return;
  }
  $('todayList').innerHTML=list.slice(0,MAX).map(e=>`<button type="button" class="tl" data-edit="${esc(e.id)}"><b>${esc(e.note||e.cat)}</b><span>${e.kind==='income'?'Income':esc(e.cat)}${e.repeat?' · every month':''}</span>${lineAmt(e)}</button>`).join('');
}
const lineAmt=e=>`<span class="ra${e.kind==='income'?' inc':''}">${e.kind==='income'?'+':''}${esc(money(e.amount))}</span>`;
function rowHTML(e){
  const isI=e.kind==='income';
  return`<button type="button" class="row" data-edit="${esc(e.id)}"><span class="rt"><span class="rn">${esc(e.note||e.cat)}</span><span class="rs">${isI?'Income · ':''}${esc(e.cat)}${e.repeat?' · every month':''}</span></span><span class="ra${isI?' inc':''}">${isI?'+':''}${esc(money(e.amount))}</span></button>`;
}
/* things you add often, from the last 60 days */
function nudgeHTML(){
  if(!ready&&!DEMO)return'';
  const s=S(),t=today(),k=CM(),now=new Date(),hm=pad(now.getHours())+':'+pad(now.getMinutes()),out=[],dis=ui.dis||{};
  if(s.remind&&hm>=s.remindAt&&!all().some(e=>e.date===t)&&dis.remind!==t)out.push(['remind','Anything to add from today?','Nothing added yet today.',[['speak','Say it'],['type','Type','o']]]);
  if(s.salary>0&&+t.slice(8)>=s.payday&&!inc(ofMonth(k)).some(e=>e.cat==='Salary')&&dis.salary!==k)out.push(['salary',`Got your ${mName(k)} salary?`,`Add ${money(s.salary)} as income.`,[['salary','Add']]]);
  const pk=shift(k,-1);
  if(+t.slice(8)<=7&&ofMonth(pk).length&&dis.card!==pk)out.push(['card',`Your ${mName(pk)} card is ready`,'See how the month went.',[['card:m:'+pk,'Open']]]);
  return out.map(([id,ti,tx,acts])=>`<div class="nudge"><p class="nt"><b>${esc(ti)}</b>${esc(tx)}</p>${acts.map(a=>`<button type="button" class="np${a[2]?' '+a[2]:''}" data-nact="${esc(a[0])}"${a[0]==='speak'?' data-speak':''}${a[0]==='type'?' data-type="expense"':''}>${esc(a[1])}</button>`).join('')}<button type="button" class="nx" data-ndis="${id}" aria-label="Dismiss">${XS}</button></div>`).join('');
}

/* insights */
const OPS=[1,.72,.52,.38,.27,.18,.12,.08];
const legLine=(cls,dash,w=1.6)=>`<svg width="16" height="4" aria-hidden="true"><line x1="0" y1="2" x2="16" y2="2" class="${cls}" stroke-width="${w}"${dash?` stroke-dasharray="${dash}"`:''}/></svg>`;
function paceSVG(k){
  const b=S().budget,n=dim(k),cur=k===CM(),d=cur?dayOf(k):n,E=exp(ofMonth(k)),fx=fixedOf(k);
  const per=new Array(n+1).fill(0);for(const e of E)per[+e.date.slice(8)]+=e.amount;
  let c=0;const pts=[[0,0]];for(let i=1;i<=d;i++){c+=per[i];pts.push([i,c])}
  const proj=cur&&d>0?pace(k).proj:c,maxY=Math.max(b,proj,c,1)*1.08,over=b>0&&proj>b;
  const X=i=>+(i/n*342).toFixed(1),Y=v=>+(150-v/maxY*134).toFixed(1);
  let g=`<line x1="0" y1="150" x2="342" y2="150" class="lh"/>`,leg=`<span>${legLine('li','',2)}Spent</span>`;
  if(b>0){g+=`<line x1="0" y1="${Y(Math.min(fx.F,b))}" x2="342" y2="${Y(b)}" class="lg2" stroke-opacity=".7" stroke-width="1" stroke-dasharray="4 5"/>`;leg+=`<span style="color:var(--grey)">${legLine('lg2','4 3',1.2)}On budget</span>`}
  if(cur&&d<n&&d>0){g+=`<polyline points="${X(d)},${Y(c)} 342,${Y(proj)}" fill="none" class="${over?'lr':'lg2'}" stroke-width="1.6" stroke-dasharray="1 4" stroke-linecap="round"/>`;leg+=`<span style="color:var(--grey)">${legLine(over?'lr':'lg2','1 3',1.8)}At this pace</span>`}
  g+=`<polyline points="${pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="none" class="li" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  const dx=X(d),dy=Y(c);
  g+=`<circle cx="${dx}" cy="${dy}" r="4.5" class="fr sb" stroke-width="2.5"/>`;
  if(cur&&d<n&&d>0)g+=`<text x="342" y="${Y(proj)<24?Y(proj)+20:Y(proj)-10}" text-anchor="end" class="${over?'rt2':'b'}">${esc(money(Math.round(proj)))}</text>`;
  g+=`<text x="${dx>200?dx-10:dx+10}" y="${Math.min(144,dy+20)}" text-anchor="${dx>200?'end':'start'}" class="b">${cur?'Today ':''}${esc(money(c))}</text>`;
  g+=`<text x="0" y="170">1 ${esc(mShort(k))}</text><text x="342" y="170" text-anchor="end">${n} ${esc(mShort(k))}</text>`;
  return`<div class="leg">${leg}</div><svg viewBox="0 0 342 176" role="img" aria-label="Spending through ${esc(mName(k))}${b>0?', against the pace that ends on budget':''}">${g}</svg>${b>0?`<p class="cap" style="margin-top:6px">The dashed line ends at your ${esc(money(b))} budget. It starts at your monthly bills${fx.F?' ('+esc(money(fx.F))+')':''}, since those come once.</p>`:''}`;
}
function daySVG(k){
  const b=S().budget,n=dim(k),c=CM(),cur=k===c,d=k>c?0:cur?dayOf(k):n,E=exp(ofMonth(k)),fx=fixedOf(k);
  const per=new Array(n+1).fill(0);for(const e of E)if(!e.repeat)per[+e.date.slice(8)]+=e.amount;
  const allow=b>0?Math.max(0,b-fx.F)/n:0,mx=Math.max(...per,allow*1.2,1),W=337,slot=W/n,bw=Math.max(3,slot*.56);
  let g='';
  for(let i=1;i<=n;i++){
    const x=+((i-1)*slot+(slot-bw)/2).toFixed(1),v=per[i];
    if(i>d)g+=`<circle cx="${(x+bw/2).toFixed(1)}" cy="79" r="1.5" class="ff"/>`;
    else if(v>0){const h=Math.max(3,v/mx*72);g+=`<rect x="${x}" y="${(80-h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" class="${allow&&v>allow?'fr':'fi'}"/>`}
    else g+=`<rect x="${x}" y="77" width="${bw.toFixed(1)}" height="3" rx="1.5" class="ff"/>`;
  }
  if(allow){const y=(80-allow/mx*72).toFixed(1);g+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" class="lg2" stroke-opacity=".7" stroke-dasharray="3 4"/>`}
  g+=`<text x="0" y="97">1</text>${cur&&d>2&&d<n-2?`<text x="${((d-.5)*slot).toFixed(1)}" y="97" text-anchor="middle" class="b">Today</text>`:''}<text x="${W}" y="97" text-anchor="end">${n}</text>`;
  const days=per.slice(1,d+1),big=Math.max(...days,0),bi=days.indexOf(big),zero=days.filter(v=>!v).length,over=allow?days.filter(v=>v>allow).length:0;
  let cap=big>0?`Biggest day was <b>${esc(dShort(k+'-'+pad(bi+1)))}, ${esc(money(big))}</b>.`:'';
  if(allow)cap+=` ${over?`<span class="r" style="font-weight:600">${over} ${over===1?'day':'days'}</span> went over ${esc(money(Math.round(allow)))}, your daily share of the budget (dashed line).`:`Every day stayed under ${esc(money(Math.round(allow)))}, your daily share of the budget.`}`;
  if(zero)cap+=` ${zero} ${zero===1?'day':'days'} with no spending.`;
  if(fx.paid)cap+=` Monthly bills (${esc(money(fx.paid))}) aren’t in these bars.`;
  return`<svg viewBox="0 0 ${W} 100" role="img" aria-label="Spending for each day of ${esc(mName(k))}" style="width:100%;height:auto;overflow:visible">${g}</svg><p class="cap">${cap}</p>`;
}
function catHTML(E,goHis){
  const by={};for(const e of E)by[e.cat]=(by[e.cat]||0)+e.amount;
  const rows=Object.entries(by).sort((a,b)=>b[1]-a[1]),tot=sum(E)||1;
  return`<div class="stack">${rows.map(([c,v],i)=>`<i style="width:${(v/tot*100).toFixed(2)}%;opacity:${OPS[Math.min(i,7)]}"></i>`).join('')}</div><div style="margin-top:6px">${rows.map(([c,v],i)=>`<button type="button" class="lgr"${goHis?` data-goh="${esc(c)}"`:''}><span class="sw2" style="opacity:${OPS[Math.min(i,7)]}"></span><span class="n">${esc(c)}</span><span class="a">${esc(money(v))}</span><span class="p">${Math.round(v/tot*100)}%</span></button>`).join('')}</div>`;
}
function renderIns(){
  document.querySelectorAll('[data-it]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.it===insTab)));
  if(insTab==='cmp'){renderCompare();return}
  const k=view,s=S(),b=s.budget,st=mstats(k),n=dim(k),cur=k===CM(),d=dayOf(k),stt=statusOf(k);
  let h=`<div class="irow">${stt?`<span class="pill ${stt.tone}">${esc(stt.label)}</span>`:'<span class="pill">'+esc(mName(k))+'</span>'}</div>`;
  if(!st.n){$('insBody').innerHTML=h+`<p class="itext" style="margin-top:24px">Nothing added in ${esc(mName(k))}${k>CM()?' yet, it hasn’t started':''}. Insights appear as you add entries.</p>`;return}
  if(b>0&&cur&&d>0){
    const p=pace(k),diff=b-p.proj,ld=p.left,room=b-st.spent-p.fx.pending,allow=room/Math.max(1,ld);
    h+=`<p class="ibig">${amt(Math.abs(Math.round(diff)),diff>=0?'pos':'neg')}</p><p class="isub">${diff>=0?'under':'over'} budget by ${n} ${esc(mShort(k))} at this pace</p>`;
    h+=`<p class="itext">You’ve spent <b>${esc(money(st.spent))}</b> in ${d} ${d===1?'day':'days'}${p.fx.paid?`, ${esc(money(p.fx.paid))} of it monthly bills`:''}. Day to day that’s about <b>${esc(money(Math.round(p.V/d)))}</b> a day. ${ld>0?(room>0?`To end on budget, keep to <b>${esc(money(Math.floor(allow)))}</b> a day for the next ${ld} ${ld===1?'day':'days'}${p.fx.pending?`, after ${esc(money(p.fx.pending))} of bills still to come`:''}.`:'There’s no room left in this month’s budget.'):''}</p>`;
  }else if(b>0){
    const diff=b-st.spent;
    h+=`<p class="ibig">${amt(st.spent)}</p><p class="isub">spent in ${esc(mName(k))}</p><p class="itext"><span class="${diff>=0?'g':'r'}" style="font-weight:600">${esc(money(Math.abs(diff)))} ${diff>=0?'under':'over'}</span> your ${esc(money(b))} budget${cur?' so far':''}.</p>`;
  }else{
    h+=`<p class="ibig">${amt(st.spent)}</p><p class="isub">${cur?'spent so far this month':'spent in '+esc(mName(k))}</p><p class="itext">About <b>${esc(money(Math.round(st.spent/Math.max(1,d||n))))}</b> a day. <button type="button" class="lnk" data-act="profile">Set a monthly budget</button> to see your pace.</p>`;
  }
  if(st.income>0){
    const sv=st.income-st.spent,rate=Math.round(sv/st.income*100);
    h+=`<div class="stat3"><div class="stat"><span>Income</span><b class="g">+${esc(money(st.income))}</b></div><div class="stat"><span>Spent</span><b>${esc(money(st.spent))}</b></div><div class="stat"><span>${sv>=0?'Saved':'Short by'}</span><b class="${sv>=0?'g':'r'}">${esc(money(Math.abs(sv)))}</b></div></div><p class="cap">${sv>=0?`You’ve kept <b class="g">${rate}%</b> of your income${cur?' so far':''}.`:`You spent <b class="r">${esc(money(-sv))}</b> more than you earned.`}</p>`;
  }
  if(st.E.length){
    h+=`<section class="cc"><h2>How the month is going</h2>${paceSVG(k)}</section>`;
    h+=`<section class="cc"><h2>Where it went</h2>${catHTML(st.E,true)}</section>`;
    h+=`<section class="cc"><h2>Day by day</h2>${daySVG(k)}</section>`;
  }
  h+=`<button type="button" class="linkrow" data-open="history">All entries in ${esc(mName(k))}<span>${st.n} ${CHEV}</span></button>`;
  h+=`<button type="button" class="linkrow dark" data-card="m:${k}">Your ${esc(mName(k))} card<span style="color:inherit;opacity:.7">Open ${CHEV}</span></button>`;
  $('insBody').innerHTML=h;
}

/* compare: a running month is compared with the same days of the month before */
function renderCompare(){
  const M=view,P=shift(M,-1),c=CM(),cur=M===c;
  if(M>c){$('insBody').innerHTML=`<p class="itext" style="margin-top:20px">${esc(mName(M))} hasn’t started yet.</p>`;return}
  const dM=cur?dayOf(M):dim(M),upto=cur?Math.min(dM,dim(P)):0;
  const a=mstats(M,cur?dM:0),p=mstats(P,upto);
  let h=`<p class="itext" style="margin-top:14px">${cur?`1 to ${dM} ${esc(mShort(M))}, against the same days of ${esc(mName(P))}. That keeps it fair while the month is still running.`:`${esc(mName(M))} against ${esc(mName(P))}, whole months.`}</p>`;
  if(!a.E.length&&!p.E.length){$('insBody').innerHTML=h+`<p class="itext" style="margin-top:20px">No spending in either month yet.</p>`;return}
  if(p.E.length){
    const diff=a.spent-p.spent;
    h+=`<p class="ibig" style="margin-top:14px">${amt(Math.abs(diff),diff<=0?'pos':'neg')}</p><p class="isub">${diff<=0?'less':'more'} than ${cur?`the same ${upto} days of `:''}${esc(mName(P))}</p>`;
    const per=v=>money(Math.round(v));
    h+=`<p class="itext">${esc(per(a.spent/Math.max(1,dM)))} a day now, against ${esc(per(p.spent/Math.max(1,cur?upto:dim(P))))} a day then.`;
    const prevs=[1,2,3].map(i=>shift(M,-i)).filter(k=>ofMonth(k).length);
    if(prevs.length>=2){const u=prevs.reduce((t,k)=>t+mstats(k,cur?Math.min(dM,dim(k)):0).spent,0)/prevs.length;h+=` Your usual ${cur?`by day ${dM}`:'month'} is <b>${esc(money(Math.round(u)))}</b> (average of the last ${prevs.length} months).`}
    h+='</p>';
    const nM=dim(M),nP=dim(P),cum=(k,n,lim)=>{const per2=new Array(n+1).fill(0);for(const e of exp(ofMonth(k)))per2[+e.date.slice(8)]+=e.amount;let s=0;const o=[[0,0]];for(let i=1;i<=lim;i++){s+=per2[i];o.push([i,s])}return o};
    const cA=cum(M,nM,dM),cP=cum(P,nP,nP),maxY=Math.max(cA[cA.length-1][1],cP[cP.length-1][1],1)*1.1;
    const X=i=>+(i/31*342).toFixed(1),Y=v=>+(150-v/maxY*130).toFixed(1);
    let g=`<line x1="0" y1="150" x2="342" y2="150" class="lh"/>`;
    g+=`<polyline points="${cP.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="none" class="lg2" stroke-opacity=".8" stroke-width="1.4" stroke-dasharray="5 4" stroke-linejoin="round"/>`;
    g+=`<polyline points="${cA.map(q=>X(q[0])+','+Y(q[1])).join(' ')}" fill="none" class="li" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    const ea=cA[cA.length-1],ep=cP[cP.length-1],pm=cP[Math.min(dM,cP.length-1)];
    if(cur)g+=`<circle cx="${X(pm[0])}" cy="${Y(pm[1])}" r="4" fill="var(--card)" class="lg2" stroke-width="1.6"/>`;
    g+=`<circle cx="${X(ea[0])}" cy="${Y(ea[1])}" r="4.5" class="fr sb" stroke-width="2.5"/>`;
    g+=`<text x="0" y="170">Day 1</text><text x="342" y="170" text-anchor="end">31</text>`;
    h+=`<section class="cc"><h2>Running total</h2><div class="leg"><span>${legLine('li','',2)}${esc(mShort(M))} ${esc(money(ea[1]))}${cur?' so far':''}</span><span style="color:var(--grey)">${legLine('lg2','5 3',1.6)}${esc(mShort(P))} ${esc(money(ep[1]))}</span></div><svg viewBox="0 0 342 176" role="img" aria-label="Running total of spending, ${esc(mName(M))} against ${esc(mName(P))}">${g}</svg>${cur?`<p class="cap" style="margin-top:6px">The hollow dot is where ${esc(mName(P))} was on day ${dM}: <b>${esc(money(pm[1]))}</b>.</p>`:''}</section>`;
  }else{
    h+=`<p class="ibig" style="margin-top:14px">${amt(a.spent)}</p><p class="isub">spent${cur?' so far':''}</p><p class="itext">Nothing was added in ${esc(mName(P))}, so there’s nothing to compare with yet.</p>`;
  }
  const ks=[5,4,3,2,1,0].map(i=>shift(M,-i)).filter(k=>ofMonth(k).length||k===M);
  if(ks.length>=2){
    const b=S().budget,rows=ks.map(k=>{const st=mstats(k),isC=k===c,d=dayOf(k);return{k,spent:st.spent,income:st.income,proj:isC&&d>0?Math.max(st.spent,pace(k).proj):st.spent,isC}});
    const mx=Math.max(...rows.map(r=>r.proj),b,1)*1.12,slot=342/rows.length,bw=Math.min(30,slot*.5),H=v=>v/mx*120;
    let g=`<line x1="0" y1="150" x2="342" y2="150" class="lh"/>`;
    if(b>0){const y=(150-H(b)).toFixed(1);g+=`<line x1="0" y1="${y}" x2="342" y2="${y}" class="lg2" stroke-opacity=".7" stroke-dasharray="3 4"/>`}
    rows.forEach((r,i)=>{
      const cx=i*slot+slot/2,x=(cx-bw/2).toFixed(1),over=b>0&&r.spent>b,cls=over?'fr':'fi',op=r.k===M?1:.45;
      if(r.isC&&r.proj>r.spent){const ph=H(r.proj);g+=`<rect x="${(cx-bw/2+.75).toFixed(1)}" y="${(150-ph).toFixed(1)}" width="${(bw-1.5).toFixed(1)}" height="${ph.toFixed(1)}" rx="4" fill="none" class="lg2" stroke-width="1.2" stroke-dasharray="3 3"/>`}
      const h2=Math.max(2,H(r.spent));g+=`<rect x="${x}" y="${(150-h2).toFixed(1)}" width="${bw.toFixed(1)}" height="${h2.toFixed(1)}" rx="4" class="${cls}" opacity="${over?1:op}"/>`;
      const top=150-Math.max(H(r.proj),h2);
      g+=`<text x="${cx.toFixed(1)}" y="${(top-7).toFixed(1)}" text-anchor="middle" class="${over?'rt2':'b'}" style="font-size:11.5px">${r.isC&&r.proj>r.spent?'~':''}${esc(kfmt(r.isC?r.proj:r.spent))}</text><text x="${cx.toFixed(1)}" y="170" text-anchor="middle"${r.k===M?' class="b"':''}>${esc(mShort(r.k))}</text>`;
    });
    h+=`<section class="cc"><h2>Month by month</h2><svg viewBox="0 0 342 176" role="img" aria-label="Spending in each of the last ${rows.length} months">${g}</svg>`;
    if(rows.some(r=>r.income>0))h+=`<table class="mtab"><thead><tr><th>Month</th><th>Income</th><th>Spent</th><th>Saved</th></tr></thead><tbody>${rows.map(r=>{const sv=r.income-r.spent;return`<tr><td>${esc(mShort(r.k))}${r.isC?' so far':''}</td><td class="g">${r.income?'+'+esc(money(r.income)):'—'}</td><td>${esc(money(r.spent))}</td><td class="${r.income?(sv>=0?'g':'r'):''}">${r.income?esc(money(sv)):'—'}</td></tr>`}).join('')}</tbody></table>`;
    h+=`<p class="cap">${b>0?`The dashed line is your ${esc(money(b))} budget. Orange bars went over it. `:''}${rows.some(r=>r.isC&&r.proj>r.spent)?'The dashed bar is where this month is heading at the current pace.':''}</p></section>`;
  }
  if(p.E.length&&a.E.length){
    const A={},Pc={};for(const e of a.E)A[e.cat]=(A[e.cat]||0)+e.amount;for(const e of p.E)Pc[e.cat]=(Pc[e.cat]||0)+e.amount;
    const cats=[...new Set([...Object.keys(A),...Object.keys(Pc)])].sort((x,y)=>(A[y]||0)-(A[x]||0));
    h+=`<section class="cc"><h2 style="margin-bottom:2px">By category</h2><p class="cap" style="margin:0 0 6px">${cur?`1 to ${dM} of each month`:'Whole months'}. Green means you spent less.</p>`;
    h+=cats.map(ct=>{const x=A[ct]||0,y=Pc[ct]||0;let ch;if(!y)ch='<span style="color:var(--grey)">new</span>';else{const pc=Math.round((x/y-1)*100);ch=pc===0?'<span style="color:var(--grey)">same</span>':`<span class="${pc<0?'g':'r'}" style="font-weight:600">${Math.abs(pc)}% ${pc<0?'less':'more'}</span>`}
      return`<div class="row" style="cursor:default">${tile({cat:ct})}<span class="rt"><span class="rn">${esc(ct)}</span><span class="rs">${esc(money(y))} in ${esc(mShort(P))}</span></span><span style="text-align:right"><span class="ra" style="display:block">${esc(money(x))}</span><span style="font-size:12.5px">${ch}</span></span></div>`}).join('')+'</section>';
  }
  $('insBody').innerHTML=h;
}

/* history */
function openHis(f){hFilter=f||'all';hQuery='';$('hq').value='';renderHis();if(!$('D-his').open)$('D-his').showModal();$('D-his').querySelector('.fs').scrollTop=0}
function renderHis(){
  const k=view,a=ofMonth(k),E=exp(a),I=inc(a);
  $('hisExport').hidden=!downloads;
  $('hisSum').innerHTML=`Spent <b>${esc(money(sum(E)))}</b>${I.length?` · Income <b class="g">+${esc(money(sum(I)))}</b>`:''} · ${a.length} ${a.length===1?'entry':'entries'}`;
  const by={};for(const e of E)by[e.cat]=(by[e.cat]||0)+e.amount;
  const keys=['all',...(I.length?['income']:[]),...Object.keys(by).sort((x,y)=>by[y]-by[x])];
  if(!keys.includes(hFilter))keys.push(hFilter);
  $('hisChips').innerHTML=keys.map(c=>`<button type="button" class="chip" data-hf="${esc(c)}" aria-pressed="${c===hFilter}">${c==='all'?'All':c==='income'?'Income':esc(c)}</button>`).join('');
  let list=hFilter==='all'?a:hFilter==='income'?I:E.filter(e=>e.cat===hFilter);
  const q=hQuery.trim().toLowerCase();
  if(q)list=list.filter(e=>(e.note+' '+e.cat+' '+e.amount).toLowerCase().includes(q));
  list.sort((x,y)=>y.date.localeCompare(x.date)||y.at-x.at);
  const days=[];for(const e of list){const l=days[days.length-1];if(l&&l.d===e.date)l.a.push(e);else days.push({d:e.date,a:[e]})}
  $('hisHint').hidden=!list.length;
  if(!list.length){$('hisList').innerHTML=`<p class="empty">${!ready&&!DEMO?'Loading…':q?'Nothing matches “'+esc(hQuery.trim())+'”.':'Nothing here for '+esc(mName(k))+'.'}</p>`;return}
  $('hisList').innerHTML=days.map(g=>{const se=sum(exp(g.a)),si=sum(inc(g.a));return`<div class="dh"><span>${esc(dayLabel(g.d))}</span><span>${se?esc(money(se)):''}${si?`${se?' · ':''}<span class="g">+${esc(money(si))}</span>`:''}</span></div><div class="dgrp">${g.a.map(e=>`<div class="sw" data-id="${esc(e.id)}"><button type="button" class="del" data-del="${esc(e.id)}" tabindex="-1" aria-hidden="true">Delete</button>${rowHTML(e)}</div>`).join('')}</div>`}).join('');
}

/* you: profile, cards, settings */
function cardKeys(){
  const ms=[...new Set(all().map(e=>e.date.slice(0,7)))].sort().reverse();
  const ys=[...new Set(ms.map(k=>k.slice(0,4)))];
  return[...ys.map(y=>'y:'+y),...ms.map(k=>'m:'+k)];
}
function renderYou(){
  const s=S(),b=s.budget,nm=s.name.trim();
  let h=`<div class="pcard"><svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(140,54,'pg','.14')}</svg>
    <div class="pc-top"><span class="pc-av">${nm?esc(nm[0].toUpperCase()):PERSON}</span><button type="button" class="pc-edit" data-act="profile">${nm?'Edit':'Add your details'}</button></div>
    <p class="pc-name">${esc(nm||'Your name')}</p>
    <div class="pc-grid"><div><span>Monthly budget</span><b>${b?esc(money(b)):'Not set'}</b></div><div><span>Salary</span><b>${s.salary?esc(money(s.salary)):'Not set'}</b></div><div><span>Payday</span><b>${esc(ord(s.payday))} of the month</b></div><div><span>Currency</span><b>${esc(s.currency)} ${esc(nf().sym)}</b></div></div></div>`;
  const keys=cardKeys();
  h+=`<p class="sl"><span>Your cards</span></p>`;
  h+=keys.length?`<div class="ctiles">${keys.map(cardTile).join('')}</div><p class="cap" style="margin-top:8px">A card for every month and one for each year: what you spent, earned and saved. Save one as an image.</p>`:`<p class="cap" style="margin:0 4px">Cards appear here once you add entries: one for every month, and one for the year.</p>`;
  h+=`<p class="sl"><span>Reminder</span></p><div class="grp"><div class="gr"><span class="t"><b>Remind me to add expenses</b><span>Shows in the app at this time if nothing was added that day.</span></span><button type="button" class="tg" role="switch" aria-checked="${s.remind}" data-set="remind" aria-label="Remind me to add expenses"></button></div>${s.remind?`<div class="gr"><span class="t"><b>Time</b></span><label class="sr" for="stRemAt">Reminder time</label><select id="stRemAt" data-set="remindAt">${['18:00','19:00','20:00','20:30','21:00','21:30','22:00','22:30','23:00'].map(t=>`<option value="${t}"${t===s.remindAt?' selected':''}>${esc(fmtTime(t))}</option>`).join('')}</select></div>`:''}</div>`;
  h+=`<p class="sl"><span>Voice</span></p><div class="grp"><div class="gr"><span class="t"><b>Language you speak</b><span>Speak any language, or mix them like Tanglish. Picking one helps the microphone hear you.</span></span><label class="sr" for="stLang">Language</label><select id="stLang" data-set="lang">${LANGS.map(([v,l])=>`<option value="${v}"${v===s.lang?' selected':''}>${esc(v==='auto'?'Auto':l)}</option>`).join('')}</select></div></div>`;
  h+=`<p class="sl"><span>Look</span></p><div class="grp"><div class="gr"><span class="t"><b>Appearance</b></span><div class="seg" role="group" aria-label="Appearance">${[['auto','Auto'],['light','Light'],['dark','Night']].map(([v,l])=>`<button type="button" data-th="${v}" aria-pressed="${s.theme===v}">${l}</button>`).join('')}</div></div></div>`;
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
  return{k,st,ps,top,bd,zero,saved:st.income-st.spent,b:S().budget};
}
function yearData(y){
  const a=all().filter(e=>e.date.startsWith(y)),E=exp(a),I=inc(a),ms=[...new Set(a.map(e=>e.date.slice(0,7)))].sort();
  const by={};for(const e of E)by[e.cat]=(by[e.cat]||0)+e.amount;
  const cats=Object.entries(by).sort((x,z)=>z[1]-x[1]).slice(0,3);
  const mrows=ms.map(k=>{const s=mstats(k);return{k,spent:s.spent,saved:s.income-s.spent,inc:s.income}});
  const best=mrows.filter(r=>r.k!==CM()).sort((x,z)=>(z.inc?z.saved:-z.spent)-(x.inc?x.saved:-x.spent))[0];
  const b=S().budget,under=b>0?mrows.filter(r=>r.k<CM()&&r.spent<=b).length:null,closed=mrows.filter(r=>r.k<CM()).length;
  const bigE=E.slice().sort((x,z)=>z.amount-x.amount)[0];
  return{y,a,E,I,spent:sum(E),income:sum(I),ms,cats,best,under,closed,bigE,mrows};
}
function cardTile(key){
  const[t,v]=key.split(':');
  if(t==='y'){const d=yearData(v),sv=d.income-d.spent;return`<button type="button" class="ctile yr" data-card="${key}"><svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(130,50,'pg','.1')}</svg><span class="m">${esc(v)}</span><span class="y">Year card</span><span class="a">${esc(money(d.spent))}</span><span class="s${d.income?(sv>=0?' g':' r'):''}">${d.income?(sv>=0?'Saved ':'Short ')+esc(money(Math.abs(sv))):'spent'}</span></button>`}
  const st=mstats(v),sv=st.income-st.spent,cur=v===CM();
  return`<button type="button" class="ctile" data-card="${key}"><svg viewBox="-150 -150 300 300" aria-hidden="true">${guil(130,50,'pg','.14')}</svg><span class="m">${esc(mShort(v))}</span><span class="y">${esc(v.slice(0,4))}${cur?' · so far':''}</span><span class="a">${esc(money(st.spent))}</span><span class="s${st.income?(sv>=0?' g':' r'):''}">${st.income?(sv>=0?'Saved ':'Short ')+esc(money(Math.abs(sv))):'spent'}</span></button>`;
}
/* a thin running-total line for a month card, or month bars for a year card */
function cardLine(key){
  const[t,v]=key.split(':'),b=S().budget;
  if(t==='y'){
    const d=yearData(v),rows=d.mrows;if(rows.length<2)return'';
    const mx=Math.max(...rows.map(r=>r.spent),b,1)*1.1,slot=300/12,bw=12;
    let g=`<line x1="0" y1="64" x2="300" y2="64" stroke="rgba(255,255,255,.14)"/>`;
    if(b>0){const y=(64-b/mx*56).toFixed(1);g+=`<line x1="0" y1="${y}" x2="300" y2="${y}" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 4"/>`}
    for(const r of rows){const i=+r.k.slice(5)-1,h=Math.max(2,r.spent/mx*56),x=(i*slot+(slot-bw)/2).toFixed(1);g+=`<rect x="${x}" y="${(64-h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="3" fill="${b>0&&r.spent>b?'#ff6a3d':'#f4f4f3'}" opacity="${b>0&&r.spent>b?1:.85}"/>`}
    return`<svg class="st-line" viewBox="0 0 300 70" aria-hidden="true">${g}</svg>`;
  }
  const n=dim(v),cur=v===CM(),d=cur?dayOf(v):n,per=new Array(n+1).fill(0);
  for(const e of exp(ofMonth(v)))per[+e.date.slice(8)]+=e.amount;
  let c=0;const pts=[[0,0]];for(let i=1;i<=d;i++){c+=per[i];pts.push([i,c])}
  const mx=Math.max(b,c,1)*1.08,X=i=>(i/n*300).toFixed(1),Y=x=>(64-x/mx*58).toFixed(1);
  let g=`<line x1="0" y1="64" x2="300" y2="64" stroke="rgba(255,255,255,.14)"/>`;
  if(b>0)g+=`<line x1="0" y1="${Y(b)}" x2="300" y2="${Y(b)}" stroke="rgba(255,255,255,.35)" stroke-dasharray="3 4"/>`;
  g+=`<polyline points="${pts.map(p=>X(p[0])+','+Y(p[1])).join(' ')}" fill="none" stroke="#f4f4f3" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  g+=`<circle cx="${X(d)}" cy="${Y(c)}" r="3.5" fill="#ff6a3d"/>`;
  return`<svg class="st-line" viewBox="0 0 300 70" aria-hidden="true">${g}</svg>`;
}
let cardList=[],cardIdx=0;
function openCard(key){cardList=cardKeys();if(!cardList.length){toast('Add an entry first to get a card.');return}cardIdx=Math.max(0,cardList.indexOf(key));showCard();if(!$('D-card').open)$('D-card').showModal()}
function cardModel(key){
  const[t,v]=key.split(':'),nm=S().name.trim(),who=nm?nm+'’s':'Your';
  if(t==='y'){
    const d=yearData(v),sv=d.income-d.spent;
    const g=[['Income',d.income?'+'+money(d.income):'—','',d.income?'g':''],[sv>=0?'Saved':'Short by',d.income?money(Math.abs(sv)):'—',d.income?Math.round(sv/d.income*100)+'% of income':'',d.income?(sv>=0?'g':'r'):''],['Best month',d.best?mName(d.best.k):'—',d.best?(d.best.inc?'saved '+money(d.best.saved):'spent '+money(d.best.spent)):'',''],['Top category',d.cats[0]?d.cats[0][0]:'—',d.cats[0]?money(d.cats[0][1]):'',''],['Biggest expense',d.bigE?(d.bigE.note||d.bigE.cat):'—',d.bigE?money(d.bigE.amount)+' · '+dShort(d.bigE.date):'',''],['Entries',String(d.a.length),d.ms.length+' months','']];
    const foot=d.under!==null&&d.closed?`${d.under} of ${d.closed} finished months under budget`:'';
    return{cats:catsOf(d.E),kick:`${who} year`,title:v+(v===CM().slice(0,4)?' so far':''),lab:'Spent this year',big:d.spent,g,foot,footCls:d.under!==null&&d.closed?(d.under>=d.closed/2?'g':'r'):'',file:`${(nm||'my').toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${v}-year-card.png`};
  }
  const d=monthData(v),cur=v===CM(),st=d.st;
  let vs='—',vsC='';
  if(d.ps.spent>0){const pc=Math.round((st.spent/d.ps.spent-1)*100);vs=pc===0?'Same':Math.abs(pc)+'% '+(pc<0?'less':'more');vsC=pc<0?'g':pc>0?'r':''}
  const g=[['Income',st.income?'+'+money(st.income):'—','',st.income?'g':''],[d.saved>=0?'Saved':'Short by',st.income?money(Math.abs(d.saved)):'—',st.income?Math.round(d.saved/st.income*100)+'% of income':'',st.income?(d.saved>=0?'g':'r'):''],['Top category',d.top?d.top[0]:'—',d.top?money(d.top[1])+' · '+Math.round(d.top[1]/(st.spent||1)*100)+'%':'',''],['Biggest day',d.bd?dShort(d.bd[0]):'—',d.bd?money(d.bd[1]):'',''],['Entries',String(st.n),d.zero>0?d.zero+' no-spend '+(d.zero===1?'day':'days'):'',''],['vs '+mName(shift(v,-1)),vs,cur&&d.ps.spent?'same days':'',vsC]];
  let foot='',fc='';if(d.b>0){const df=d.b-st.spent;foot=`${money(Math.abs(df))} ${df>=0?'under':'over'} budget${cur?' so far':''}`;fc=df>=0?'g':'r'}
  return{cats:catsOf(st.E),kick:`${who} month`,title:mName(v)+' '+v.slice(0,4)+(cur?' so far':''),lab:'Spent',big:st.spent,g,foot,footCls:fc,file:`${(nm||'my').toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${v}-card.png`};
}
function catsOf(E){const by={};for(const e of E)by[e.cat]=(by[e.cat]||0)+e.amount;const t=sum(E)||1;return Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([c,v])=>[c,v/t])}
function showCard(){
  const key=cardList[cardIdx];if(!key)return;const m=cardModel(key);
  $('cdPos').textContent=`${cardIdx+1} of ${cardList.length}`;
  $('cdStory').innerHTML=`<svg class="gl" viewBox="-150 -150 300 300" aria-hidden="true">${guil(140,54,'pg','.09')}</svg><p class="st-k">${esc(m.kick)}</p><h2 class="st-t" id="cdT">${esc(m.title)}</h2><p class="st-l">${esc(m.lab)}</p><p class="st-big">${amt(m.big)}</p>${cardLine(key)}<div class="st-g">${m.g.map(([l,v,s,c])=>`<div><span>${esc(l)}</span><b class="${c}">${esc(v)}</b>${s?`<small>${esc(s)}</small>`:''}</div>`).join('')}</div>${m.cats.length?`<div class="st-c"><span>Where it went</span><div class="stack">${m.cats.map(([c,f],i)=>`<i style="width:${(f*100).toFixed(2)}%;opacity:${OPS[Math.min(i,7)]}"></i>`).join('')}</div><p>${m.cats.slice(0,3).map(([c,f])=>`${esc(c)} <b>${Math.round(f*100)}%</b>`).join(' · ')}</p></div>`:''}${m.foot?`<p class="st-f ${m.footCls}">${esc(m.foot)}</p>`:''}`;
  $('cdPrev').disabled=cardIdx<=0;$('cdNext').disabled=cardIdx>=cardList.length-1;
  $('cdPrev').style.opacity=cardIdx<=0?.3:1;$('cdNext').style.opacity=cardIdx>=cardList.length-1?.3:1;
  $('cdSave').hidden=!downloads;
}
async function saveCard(){
  const m=cardModel(cardList[cardIdx]);if(!downloads)return;
  try{await document.fonts.load('600 100px Geist')}catch(e){}
  const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle='#0b0b0b';x.fillRect(0,0,W,H);
  x.save();x.translate(W-120,170);x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=1.6;for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/12);x.beginPath();x.ellipse(0,0,430,165,0,0,Math.PI*2);x.stroke();x.restore()}x.restore();
  const F=(w,s)=>`${w} ${s}px Geist, "Noto Sans Tamil", sans-serif`;
  x.fillStyle='#ff6a3d';x.beginPath();x.arc(92,138,10,0,Math.PI*2);x.fill();
  x.fillStyle='#9a9a98';x.font=F(600,34);x.fillText(m.kick,116,150);
  x.fillStyle='#f5f5f4';x.font=F(600,84);x.fillText(m.title,80,250);
  x.fillStyle='#9a9a98';x.font=F(500,32);x.fillText(m.lab,80,360);
  x.fillStyle='#9a9a98';x.font=F(400,72);x.fillText(nf().sym,80,470);const sw=x.measureText(nf().sym).width;
  x.fillStyle='#f5f5f4';x.font=F(600,170);x.fillText(num(m.big),80+sw+12,520);
  const col={g:'#4fd99a',r:'#ff8a65'};
  m.g.forEach(([l,v,s,c],i)=>{const cx=80+(i%2)*470,cy=650+Math.floor(i/2)*170;x.fillStyle='#9a9a98';x.font=F(500,28);x.fillText(l,cx,cy);x.fillStyle=col[c]||'#f5f5f4';x.font=F(600,46);let t=v;while(x.measureText(t).width>430&&t.length>3)t=t.slice(0,-2)+'…';x.fillText(t,cx,cy+56);if(s){x.fillStyle='#9a9a98';x.font=F(400,28);x.fillText(s,cx,cy+98)}});
  if(m.cats.length){x.fillStyle='#9a9a98';x.font=F(500,28);x.fillText('Where it went',80,1130);let cx=80;const bw=W-160-2*(m.cats.length-1);m.cats.forEach(([c,f],i)=>{const w=Math.max(4,bw*f);x.globalAlpha=OPS[Math.min(i,7)];x.fillStyle='#f5f5f4';x.beginPath();x.roundRect?x.roundRect(cx,1150,w,18,4):x.rect(cx,1150,w,18);x.fill();cx+=w+2});x.globalAlpha=1;x.fillStyle='#9a9a98';x.font=F(500,28);x.fillText(m.cats.slice(0,3).map(([c,f])=>c+' '+Math.round(f*100)+'%').join('  ·  '),80,1210)}
  if(m.foot){x.fillStyle=col[m.footCls]||'#f5f5f4';x.font=F(600,40);x.fillText(m.foot,80,1275)}
  x.fillStyle='#555';x.font=F(500,26);x.fillText('Expense Manager',W-80-x.measureText('Expense Manager').width,1318);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
  try{await downloads.save({filename:m.file,data:blob});toast('Card saved')}catch(e){if(e&&e.code!=='declined')toast('Couldn’t save the image here.')}
}

/* ---------- understanding what people say ---------- */
const KW={Food:['swiggy','zomato','lunch','dinner','breakfast','food','cafe','coffee','tea','chai','restaurant','hotel','pizza','burger','grocery','groceries','bigbasket','blinkit','zepto','instamart','dmart','milk','snack','bakery','canteen','dominos','mcdonalds','kfc','starbucks','fruit','vegetable','juice','biryani','saapadu','sapadu','tiffin','meal','idli','idly','dosa','parotta','poori','vada','chicken','mutton','fish','egg','rice','bread','curd','sweet','chocolate','ice cream','water can','water bottle'],
  Transport:['uber','ola','rapido','auto','rickshaw','taxi','cab','metro','bus','train','irctc','fuel','petrol','diesel','parking','toll','fastag','flight','indigo','redbus','bike service','bike','car service'],
  Shopping:['amazon','flipkart','myntra','ajio','meesho','nykaa','shopping','clothes','shirt','jeans','shoe','mall','decathlon','gift','dress','saree'],
  Bills:['bill','recharge','airtel','jio','electricity','current bill','eb','water bill','gas','broadband','wifi','internet','dth','emi','loan','insurance','bescom','postpaid','prepaid','lic','phone','fees','school fee','tuition','income tax'],
  Home:['rent','maintenance','furniture','repair','plumber','electrician','ikea','urban company','cleaning','society','maid'],
  Health:['pharmacy','medicine','medical','apollo','doctor','hospital','clinic','1mg','pharmeasy','netmeds','dentist','gym','tablet'],
  Fun:['movie','netflix','spotify','prime','hotstar','bookmyshow','pvr','inox','game','party','trip','concert','youtube','cinema'],
  Other:['haircut','hair cut','salon','saloon','barber','laundry','courier','donation','temple']};
const KWR=Object.entries(KW).map(([c,w])=>[c,new RegExp('\\b('+w.join('|')+')(s|es)?\\b','i')]);
const guess=t=>{for(const[c,r]of KWR)if(t&&r.test(t))return c;return null};
/* money in: sure words, and "it came" words that a bill can use too ("bill vanthuchu") */
const INCW=/\b(salary|sambalam|received|receive|got paid|credited|refund|cashback|income|bonus|interest|freelance|earned|earning|gave me|paid me|sent me|got\b.*\bfrom|kudu?thar|kudu?thaar|kudu?thanga|kudu?thaanga|kodu?thar|kodu?thaar|kodu?thanga|kodu?thaanga|vanthuchu|vandhuchu|vanthathu|kidaichuchu|kidaichathu|kidaichadhu|mila|mili|aaya|aayi)\b|சம்பளம்|சேலரி|இன்கம்|வருமானம்|கொடுத்தாங்க|குடுத்தாங்க|கொடுத்தார்|குடுத்தார்|வந்துச்சு|வந்தது|கிடைச்சுது|கிடைச்சது|கிடைத்தது|வரவு|मिला|मिले|मिली|आया|आए|सैलरी|तनख्वाह|वेतन/i;
const INCSURE=/\b(salary|sambalam|refund|cashback|received)\b|சம்பளம்|சேலரி|ரீஃபண்ட்/i;
const icat=(t,def='Other income')=>/salary|sambalam|bonus|சம்பளம்|सैलरी|वेतन|तनख्वाह/i.test(t)?'Salary':/refund|cashback/i.test(t)?'Refund':/interest|வட்டி|ब्याज/i.test(t)?'Interest':/freelance|client|project/i.test(t)?'Freelance':/\brent|rental|tenant|வாடகை|किराया/i.test(t)?'Rental':/gift|பரிசு|तोहफ/i.test(t)?'Gift':/business|sales|shop|customer/i.test(t)?'Business':def;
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
const CORRW=new Set(['no','nope','sorry','actually','wrong','not','correction','change','maathu','மாத்து','மாற்று','illa','illai','ille','இல்ல','இல்லை','இல்லே','தப்பு','nahi','nahin','नहीं','नही','galat','गलत']);
const FILL=new Set('im went go going came come coming after before there here had have has did do does done put add added take took taken used use make made eat ate drank drink watched watch saw see with without by from about some something also one please yes yeah ya hey hello hi thanks like want wanted need needed cost costs price worth each per now later again expense expenses amount money he she they him her them his you your he’s income kuduthar kuduthaar kuduthanga kuduthaanga koduthar koduthaar koduthanga koduthaanga pannu pannidu panniru pannunga podu potten pottuten pottu poten vaanginen vanginen saapten sapten ponen poiten pochu vandhu vanthu andha antha adhu athu indha oru onnu konjam ippo inga anga than dhan um kooda ellam பண்ணு பண்ணிடு பண்ணிரு பண்ணுங்க பண்ணி போட்டேன் போட்டு போட்டது வாங்கினேன் வாங்குனேன் சாப்பிட்டேன் சாப்டேன் போனேன் போய் போயிட்டு அது அத அதை அந்த இந்த இது ஒரு ஒன்னு ஒண்ணு தான் வந்து கொஞ்சம் இப்போ இப்ப அங்க இங்க கூட எல்லாம் ஆகிடுச்சு ஆயிடுச்சு சொல்லிட்டு மாதிரி பார்த்தேன் இன்கம் வருமானம் கொடுத்தாங்க குடுத்தாங்க கொடுத்தார் குடுத்தார் எக்ஸ்பென்ஸ் i me my we our the a an for on of to at in was is it its that this were are be been spent spend paid pay gave give bought buy got get received receive credited rs rs. rupees rupee rupay rupaye inr bucks dollar dollars only ku kku ki ka ke ko ne mein par pe ho hai tha thi the gaye gaya diye diya kiya kharch kharcha ah um uh okay ok so just about around approx yesterday today tonight nethu nethiku nethiki innaiku inniki kal aaj naan nan enaku enakku ennoda vanthuchu vandhuchu vanthathu kidaichuchu kidaichathu kidaichadhu aachu achu ayiduchu pannen panniten koduthen kuduthen kuduthan selavu mila mili aaya aayi spent. total mothum mottham ரூபாய் ரூபா ரூ நான் எனக்கு என் நேத்து நேற்று இன்னைக்கு இன்று செலவு ஆச்சு கொடுத்தேன் குடுத்தேன் பண்ணேன் வந்துச்சு வந்தது கிடைச்சுது கிடைச்சது கிடைத்தது மொத்தம் க்கு கு रुपये रुपए रूपये रुपया का की के को में पर दिए दिया दी खर्च किया मिला मिले मिली आया आए आज कल मैंने मेरा मेरी था थी है'.split(' '));
const NMAP=[['மூவி','Movie'],['ஸ்நாக்ஸ்','Snacks'],['ஸ்னாக்ஸ்','Snacks'],['ஹேர்','Haircut'],['முடி','Haircut'],['பிரேக்ஃபாஸ்ட்','Breakfast'],['ப்ரேக்ஃபாஸ்ட்','Breakfast'],['பிரேக்பாஸ்ட்','Breakfast'],['ஃபுட்','Food'],['புட்','Food'],['பார்க்கிங்','Parking'],['டீசல்','Diesel'],['ஷாப்பிங்','Shopping'],['மெடிசின்','Medicines'],['குரோசரி','Groceries'],['க்ரோசரி','Groceries'],['சேலரி','Salary'],['ரெண்ட்','Rent'],['டிரெயின்','Train'],['ட்ரெயின்','Train'],['டாக்ஸி','Taxi'],['ஜிம்','Gym'],['பஸ்ஸு','Bus'],['லன்ச்','Lunch'],['ரீஃபண்ட்','Refund'],['பில்','Bill'],['லஞ்ச்','Lunch'],['சாப்பாடு','Food'],['டிபன்','Tiffin'],['டிஃபன்','Tiffin'],['டீ','Tea'],['காபி','Coffee'],['காப்பி','Coffee'],['ஆட்டோ','Auto'],['பஸ்','Bus'],['பேருந்து','Bus'],['பெட்ரோல்','Petrol'],['மெட்ரோ','Metro'],['வாடகை','Rent'],['சம்பளம்','Salary'],['கரண்ட்','Electricity bill'],['மின்','Electricity bill'],['ரீசார்ஜ்','Recharge'],['மளிகை','Groceries'],['காய்கறி','Vegetables'],['பால்','Milk'],['மருந்து','Medicines'],['டாக்டர்','Doctor'],['சினிமா','Movie'],['படம்','Movie'],['துணி','Clothes'],['டிரஸ்','Clothes'],['டின்னர்','Dinner'],['ஸ்விக்கி','Swiggy'],['சொமாட்டோ','Zomato'],['ஜொமாட்டோ','Zomato'],['ஊபர்','Uber'],['கேப்','Cab'],['போனஸ்','Bonus'],['வட்டி','Interest'],['கிஃப்ட்','Gift'],['பரிசு','Gift'],['ஜூஸ்','Juice'],['பிரியாணி','Biryani'],['பரோட்டா','Parotta'],['ஐடி','Idli'],
  ['खाना','Food'],['लंच','Lunch'],['चाय','Tea'],['कॉफी','Coffee'],['कॉफ़ी','Coffee'],['ऑटो','Auto'],['किराया','Rent'],['सैलरी','Salary'],['तनख्वाह','Salary'],['वेतन','Salary'],['बिजली','Electricity bill'],['पेट्रोल','Petrol'],['दूध','Milk'],['दवाई','Medicines'],['दवा','Medicines'],['सब्जी','Vegetables'],['राशन','Groceries'],['बस','Bus'],['मेट्रो','Metro'],['रिचार्ज','Recharge'],['फिल्म','Movie'],['कपड़े','Clothes'],['डिनर','Dinner'],['नाश्ता','Breakfast'],['टैक्सी','Taxi'],
  ['sapadu','Food'],['saapadu','Food'],['saappadu','Food'],['chai','Tea'],['kiraya','Rent'],['vaadagai','Rent'],['vadagai','Rent'],['sambalam','Salary'],['khana','Food'],['doodh','Milk'],['paal','Milk'],['kaapi','Coffee'],['dabba','Tiffin']];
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
const VERBISH=/(தேன்|னேன்|டேன்|ச்சு|ாங்க|ிட்டு)$|^.{3,}(tten|pten|ndhen|nthen|inen)$/;
const DELW=/^(delete|deleted|remove|removed|erase|cancel|cancelled|clear|venam|venaam|vendam|vendaam|eduthudu|eduthuru|neekku|hatao|hata)$|^(வேண்டாம்|வேணாம்|வேணா|டெலிட்|டெலீட்|ரிமூவ்|கேன்சல்|நீக்கு|நீக்கி|எடுத்துடு|எடுத்துரு|हटाओ|हटा)/i;
const ALLW=/^(all|everything|ellam|ellame|ellathaiyum|sab)$|^(எல்லா|सब)/i,LASTW=/^(last|previous|kadaisi)$|^கடைசி/i;
const EACHW=/\b(each|per head|per person|apiece|thala|aalukku|aaluku)\b|தலா|ஒவ்வொ|ஆளுக்கு|ஒண்ணுக்கு|ஒன்னுக்கு/i;
const CURW=/₹|\b(rs|inr|rupees?|rupay|rupaye|bucks|dollars?)\b|ரூபா|ரூ\b|रुप|रूप/i;
const SPENDW=/\b(spent|spend|paid|pay|bought|buy|gave|give|cost|costs|pott\w*|potten|vaang\w*|vang\w*|kudu?th\w*|kodu?th\w*|selavu|kharch\w*|diya|kiya)\b|செலவ|கொடுத்த|குடுத்த|வாங்கி|வாங்கு|போட்ட|கட்டி|खर्च|दिए|दिया/i;
const mapWord=w=>{const m=NMAP.find(([k])=>w.startsWith(k));return m?m[1]:null};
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
    if(FILL.has(w)||CORRW.has(w)||DELW.test(w)||ALLW.test(w)||LASTW.test(w)||isUnit(w)){end();return}
    const m=mapWord(w);if(m){put(w,m);return}
    if(VERBISH.test(w)){end();return}
    const n=nwLook(w);
    if(n&&n[0]==='v'&&n[1]>1&&n[1]<10&&Number.isInteger(n[1])&&nx){count=n[1];cword=w;end();return}
    put(/[\u0B80-\u0BFF]/.test(w)?w.replace(/(ுக்கு|க்கு|கு)$/,''):w);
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
const newTalk=()=>({items:[],n:0,carry:[],corr:false,date:null,bare:0});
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
      if(toks.some(isCorr))st.corr=true;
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
      let a=amtOf(toks[ai]);const raw=ws.join(' '),date=dateIn(raw)||sd||st.date||today(),isC=ws.some(isCorr)||(j===0&&st.corr);
      if(j===0)st.corr=false;
      if(n.count&&EACHW.test(raw))a*=n.count;
      a=r2(a);
      if(isC){
        const same=n.note?findSaid(st,n.note.split(' ')):st.items[st.items.length-1];
        if(same){same.amount=a;if(date!==today())same.date=date;ev.push({t:'fix',e:same});return}
      }
      const kw=guess(n.note),income=kw?INCSURE.test(raw):INCW.test(raw)||INCW.test(seg)&&am.length===1;
      /* talk that only happens to hold a number is not an entry */
      if(!(n.known||income||cur||SPENDW.test(raw)||ws.length<=4)||a<10&&!(n.known||income||cur))return;
      const kind=income?'income':'expense',cat=income?icat(raw+' '+n.note):kw||'Other';
      const e={k:++st.n,kind,amount:a,note:n.note||(income?(cat==='Other income'?'Income':cat):cat),cat,date,repeat:false};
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
      const named=nameOf(goal).note||goal.some(amtOf),e=goal.some(w=>LASTW.test(bare(w)))||!named?st.items[st.items.length-1]:findSaid(st,goal);
      if(e)gone(e);else if(named&&!says(goal.filter(w=>!amtOf(w))))ev.push({t:'miss',note:''});else if(named)ev.push({t:'miss',note:nameOf(goal).note});
    }
    st.carry=[];st.corr=false;
    if(rest.length)run(rest);
  };
  for(const seg of segs){const toks=seg.trim().split(/\s+/).filter(w=>w&&!/^[,;!?।.]$/.test(w));if(toks.length)run(toks)}
  return ev;
}
const readLocal=t=>{const st=newTalk();hear(st,t);return st.items};
function fixAI(v){
  if(!v||typeof v!=='object')return null;
  const a=typeof v.amount==='number'?v.amount:parseFloat(String(v.amount||'').replace(/[^\d.]/g,''));
  if(!(a>0)||!isFinite(a))return null;
  const kind=v.kind==='income'?'income':'expense',note=String(v.note||'').trim().slice(0,60),list=kind==='income'?ICATS:CATS;
  const cat=list.includes(v.category)?v.category:kind==='income'?icat(note):(guess(note)||'Other');
  return{kind,amount:r2(a),note:note||cat,cat,date:okDate(v.date)?v.date:today(),repeat:false};
}
function aiPrompt(text,current){
  const d=new Date(),L=S().lang,ln=L==='auto'?'':(LANGS.find(x=>x[0]===L)||[])[1];
  return`You keep a live list of money entries from what a person is saying, while they are still talking. They may speak any language, or mix languages, for example Tamil, Tanglish (Tamil in English letters), Hindi, Hinglish, Telugu, Malayalam, Kannada, Marathi, Bengali, Gujarati, Punjabi, Urdu, Arabic, Spanish, French, German, Indonesian, Chinese or English.${ln?` They chose ${ln} as their language.`:''} The text comes from speech-to-text, so expect odd spellings.
Today is ${d.toLocaleDateString('en-GB',{weekday:'long'})}, ${today()} (YYYY-MM-DD). Their currency is ${S().currency}.
Expense categories, use exactly one: ${CATS.join(', ')}.
Income categories, use exactly one: ${ICATS.join(', ')}.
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
function webDict(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
  let rec=null,onLevel=()=>{},cbP=()=>{},cbF=()=>{},cbS=()=>{},stopping=false,reason=null;
  return{
    onLevel(f){onLevel=f},onPartial(f){cbP=f},onFinal(f){cbF=f},onState(f){cbS=f},
    start(o){return new Promise((res,rej)=>{
      try{rec=new SR()}catch(e){rej({code:'unavailable'});return}
      const L=o&&o.language,loc=L&&(LANGS.find(x=>x[0]===L)||[])[2];
      rec.continuous=true;rec.interimResults=true;rec.lang=loc||navigator.language||'en-IN';
      let started=false;stopping=false;reason=null;
      rec.onlevel=v=>onLevel(v);
      rec.onstart=()=>{started=true;cbS({state:'listening'});res()};
      rec.onresult=ev=>{let part='';for(let i=ev.resultIndex;i<ev.results.length;i++){const r=ev.results[i];if(r.isFinal)cbF({text:' '+r[0].transcript.trim()});else part+=r[0].transcript}if(part.trim())cbP({text:part.trim()})};
      rec.onerror=ev=>{const c=ev.error==='not-allowed'||ev.error==='service-not-allowed'?'not_granted':ev.error==='language-not-supported'?'unavailable':ev.error==='no-speech'||ev.error==='aborted'?null:'upstream_error';if(!started){rej({code:c||'dismissed'});return}if(c)reason=c};
      rec.onend=()=>{cbS({state:'idle',reason:reason||(stopping?'stopped':'ended')});rec=null};
      cbS({state:'starting'});
      try{rec.start()}catch(e){rej({code:'unavailable'})}
    })},
    stop(){stopping=true;try{rec&&rec.stop()}catch(e){}return Promise.resolve()}
  };
}
const webDl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:'text/csv;charset=utf-8'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}};
function wireDict(d){
  dict=d;
  d.onPartial(({text})=>{sp.part=text;if(useAI())schedule(1100);else renderItems()});
  d.onFinal(({text})=>{
    sp.part='';sp.fin=(sp.fin+' '+text.trim()).trim();
    if(useAI())schedule(250);else said(text);
  });
  d.onState(({state,reason})=>{
    sp.state=state;renderSpState();
    if(state!=='idle')return;
    if(sp.part){const p=sp.part;sp.part='';sp.fin=(sp.fin+' '+p).trim();if(!useAI())said(p)}
    if(reason==='not_granted'){sp.noVoice=true;showEdit();spMsg('Voice is off for this app. You can type instead.')}
    else if(reason==='unavailable')spMsg('Voice isn’t available here. Type instead.');
    else if(reason==='upstream_error'||reason==='rate_limited')spMsg('The microphone stopped. Tap it to go on.');
    if(sp.go){sp.go=false;finish()}else if(useAI())schedule(0);
  });
  if(d.onLevel)d.onLevel(v=>$('wave').style.setProperty('--lv',v.toFixed(2)));
}
if(window.claude&&window.claude.use){
  claude.use('dictation').then(d=>{const w=d||webDict();if(w)wireDict(w)}).catch(()=>{const w=webDict();if(w)wireDict(w)});
  claude.use('sample').then(s=>{sample=s}).catch(()=>{});
  claude.use('downloads').then(d=>{downloads=d||webDl;render()}).catch(()=>{downloads=webDl;render()});
}else{const w=webDict();if(w)wireDict(w);downloads=NA?NA.downloads:webDl}

/* ---------- say it ---------- */
/* Without AI each phrase changes the list at once (hear). With AI (inside Claude) the whole talk is read again each time. */
const sp={st:newTalk(),get items(){return this.st.items},set items(v){this.st.items=v},back:null,typed:null,fin:'',part:'',reply:'',edited:false,tok:0,timer:0,ctrl:null,pend:null,last:'',busy:false,state:'idle',go:false,noVoice:false,t0:0,clk:0,msg:'',undo:false};
const useAI=()=>!!sample&&!sampleOff;
const copy=o=>JSON.parse(JSON.stringify(o));
$('wave').innerHTML=[14,22,34,26,48,38,62,46,74,58,88,66,96,72,96,66,88,58,74,46,62,38,48,26,34,22,14].map((h,i)=>`<i style="height:${h}%;animation-delay:${-(i*37%110)/100}s"></i>`).join('');
const langName=()=>{const l=S().lang;return(LANGS.find(x=>x[0]===l)||LANGS[0])[1]};
function clearTalk(){sp.st=newTalk();sp.back=sp.typed=null;sp.fin=sp.part=sp.reply=sp.last='';sp.edited=false;sp.tok++;$('spEdit').value=''}
function openSpeak(){
  for(const id of['D-type','D-his','D-card'])if($(id).open)$(id).close();
  clearTalk();spMsg('');
  if(!$('D-speak').open)$('D-speak').showModal();
  if(dict&&!sp.noVoice){$('spEdit').hidden=true;startDict()}
  else{showEdit();spMsg(sp.noVoice?'Voice is off for this app. You can type instead.':'Voice isn’t available in this browser. You can type instead.')}
  renderItems();renderSpState();
}
function startDict(){
  if(!dict)return;const L=S().lang;
  sp.state='starting';renderSpState();
  (L==='auto'?dict.start():dict.start({language:L})).catch(e=>{
    const c=e&&e.code;
    if(c==='not_granted'){sp.noVoice=true;showEdit();spMsg('Voice is off for this app. You can type instead.')}
    else if(c==='unavailable'){if(L!=='auto')spMsg(`${langName()} voice isn’t available here yet. Pick Auto in You.`);else{sp.noVoice=true;showEdit();spMsg('Voice isn’t available here. You can type instead.')}}
    else if(c==='dismissed')spMsg('Tap the mic when you’re ready.');
    else if(c!=='stopped')spMsg('Couldn’t start the mic. Tap it to try again.');
    sp.state='idle';renderSpState();
  });
}
function spMsg(t,undo){
  sp.msg=t;sp.undo=!!undo;renderAi();
}
/* one phrase was heard: change the list and say what changed */
function said(text){
  const before=copy(sp.st),ev=hear(sp.st,text),x=ev[ev.length-1];
  if(x){
    sp.back=before;
    const adds=ev.filter(v=>v.t==='add');
    spMsg(x.t==='del'?`${x.e.note} removed`:x.t==='clear'?'Everything removed':x.t==='fix'?`${x.e.note} is now ${money(x.e.amount)}`:x.t==='wait'?`${x.note}: how much?`:x.t==='miss'?(x.note?`${x.note} isn’t in the list`:'That isn’t in the list'):adds.length>1?`${adds.length} added`:`${x.e.note} added${x.e.kind==='income'?' as income':''}`,x.t==='del'||x.t==='clear'||x.t==='fix');
  }
  renderItems();
}
function renderSpState(){
  const st=sp.state,on=st==='listening',busy=st!=='idle',voice=!!dict&&!sp.noVoice;
  $('spPill').classList.toggle('on',on);$('wave').classList.toggle('on',on);
  clearInterval(sp.clk);
  if(on){if(!sp.t0)sp.t0=Date.now();const f=()=>{const s=Math.floor((Date.now()-sp.t0)/1000);$('spState').textContent=`Listening ${Math.floor(s/60)}:${pad(s%60)}`};f();sp.clk=setInterval(f,500)}
  else{sp.t0=0;$('spState').textContent=st==='starting'?'Starting…':voice?'Paused':'Type it'}
  $('spMic').innerHTML=busy?'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>':MICI;
  $('spMic').setAttribute('aria-label',busy?'Pause':'Start speaking');
  $('spMic').hidden=$('wave').hidden=!voice;
  renderHint();
}
const renderHint=()=>{const none=!sp.items.length&&!$('spItems').children.length&&$('spEdit').hidden;$('spH').hidden=!none;$('D-speak').classList.toggle('fresh',none)};
/* typing in place of talking: the text is read again on every change, on top of what was said before it */
function showEdit(){sp.typed=copy(sp.st);$('spEdit').hidden=false;$('spEdit').value='';renderHint();try{$('spEdit').focus()}catch(e){}}
function renderAi(){
  const el=$('spAi'),t=sp.msg||(sp.busy?(sp.items.length?'Updating…':'Understanding…'):sp.reply||'');
  el.hidden=!t;$('spMsg').textContent=t;$('spUndo').hidden=!sp.undo||!sp.back;
}
function renderItems(){
  const ul=$('spItems'),prev=new Set([...ul.children].map(li=>li.dataset.k));
  let list=sp.items;const sure=new Set(list.map(e=>e.k));
  if(sp.part&&!useAI()){const t=copy(sp.st);hear(t,sp.part);list=t.items}
  ul.innerHTML=list.map((e,i)=>{const k=String(e.k||e.kind+e.note+e.amount),isI=e.kind==='income';return`<li data-k="${esc(k)}" class="${prev.has(k)?'':'new'}${e.k&&!sure.has(e.k)?' maybe':''}"><button type="button" class="spr" data-di="${i}"><b>${esc(e.note)}</b><span>${isI?'Income':esc(e.cat)}${e.date!==today()?' · '+esc(dayLabel(e.date)):''}</span>${lineAmt(e)}</button><button type="button" class="rm" data-drm="${i}" aria-label="Remove ${esc(e.note)}">${XS}</button></li>`}).reverse().join('');
  const E=list.filter(e=>e.kind!=='income'),I=list.filter(e=>e.kind==='income'),n=list.length;
  $('spTot').hidden=!n;
  $('spTot').innerHTML=n?`<span>${E.length?`Spent <b>${esc(money(sum(E)))}</b>`:''}</span><span>${I.length?`Income <b class="g">+${esc(money(sum(I)))}</b>`:''}</span>`:'';
  $('spDone').disabled=!n;
  $('spDone').textContent=!n?'Nothing to add yet':'Add '+[E.length?`${E.length} ${E.length===1?'expense':'expenses'}`:'',I.length?`${I.length} ${I.length===1?'income':'incomes'}`:''].filter(Boolean).join(', ');
  renderAi();renderHint();
}
function schedule(ms){clearTimeout(sp.timer);sp.timer=setTimeout(()=>{runAI()},ms)}
function runAI(){
  const text=(sp.fin+' '+sp.part).trim();
  if(!text)return Promise.resolve();
  if(text===sp.last)return sp.pend||Promise.resolve();
  sp.last=text;const my=++sp.tok;
  if(sp.ctrl)try{sp.ctrl.abort()}catch(e){}
  sp.ctrl=null;
  if(!useAI()||SMSRE.test(text)){sp.items=readLocal(text);sp.reply='';renderItems();return Promise.resolve()}
  const ctrl=sp.ctrl=new AbortController();sp.busy=true;sp.msg='';renderAi();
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
    }finally{if(my===sp.tok){sp.busy=false;renderItems()}}
  })();
  sp.pend=p;p.finally(()=>{if(sp.pend===p)sp.pend=null});
  return p;
}
async function finish(){
  clearTimeout(sp.timer);if(useAI())await runAI();
  if(!$('D-speak').open)return;
  if(sp.items.length)await saveAll();
}
async function saveAll(){
  const list=sp.items.slice();if(!list.length)return;
  $('spDone').disabled=true;
  const t0=Date.now(),ids=list.map(()=>newId());
  try{await Promise.all(list.map((f,i)=>put(ids[i],{kind:f.kind,amount:f.amount,note:f.note,cat:f.cat,date:f.date,repeat:!!f.repeat,at:t0+i})))}
  catch(err){$('spDone').disabled=false;toast(errMsg(err));return}
  clearTalk();
  $('D-speak').close();setTab('home');
  const E=list.filter(e=>e.kind!=='income'),I=list.filter(e=>e.kind==='income');
  toast(list.length===1?`Added ${list[0].kind==='income'?'+':''}${money(list[0].amount)} · ${list[0].note}`:`Added ${list.length} · ${[E.length?money(sum(E))+' spent':'',I.length?'+'+money(sum(I))+' income':''].filter(Boolean).join(', ')}`,'Undo',async()=>{try{await Promise.all(ids.map(id=>del(id)))}catch(e){toast(errMsg(e))}});
}
function stopDict(go){if(dict&&sp.state!=='idle'){sp.go=go;dict.stop().catch(()=>{});if(go)setTimeout(()=>{if(sp.go){sp.go=false;sp.state='idle';renderSpState();finish()}},2500)}}
/* a row was tapped: words still being heard count as said first, so the row is the one on screen */
function settle(){if(sp.part&&!useAI()){const p=sp.part;sp.part='';said(p)}}
$('spMic').addEventListener('click',()=>{
  if(!dict)return;
  if(sp.state!=='idle')stopDict(false);else{spMsg('');startDict()}
});
$('spDone').addEventListener('click',()=>{if(dict&&sp.state!=='idle')stopDict(true);else finish()});
$('spUndo').addEventListener('click',()=>{if(sp.back){sp.st=sp.back;sp.back=null;sp.edited=true;spMsg('');renderItems()}});
$('spEdit').addEventListener('input',()=>{
  const v=$('spEdit').value;
  if(useAI()){sp.fin=v;schedule(700);return}
  sp.st=copy(sp.typed||newTalk());hear(sp.st,v);spMsg('');renderItems();
});
$('spEdit').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();finish()}});
$('spItems').addEventListener('click',e=>{
  const r=e.target.closest('[data-drm]'),b=e.target.closest('[data-di]');if(!r&&!b)return;
  const i=+(r?r.dataset.drm:b.dataset.di);settle();const it=sp.items[i];if(!it)return;
  if(r){sp.back=copy(sp.st);sp.items.splice(i,1);sp.edited=true;spMsg(it.note+' removed',true);renderItems()}
  else{stopDict(false);openEdit(it,'draft',i)}
});
$('D-speak').addEventListener('close',()=>{clearInterval(sp.clk);clearTimeout(sp.timer);if(dict&&sp.state!=='idle'){sp.go=false;dict.stop().catch(()=>{})}});

/* ---------- type it ---------- */
const ty={amt:'',kind:'expense',cat:'Food',date:'',repeat:false,pick:false,picked:false};
$('kp').innerHTML=[...'123456789'].map(k=>`<button type="button" data-kp="${k}">${k}</button>`).join('')+`<button type="button" data-kp="." aria-label="Decimal point">.</button><button type="button" data-kp="0">0</button><button type="button" data-kp="b" aria-label="Delete last digit"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4"/></svg></button>`;
function openType(kind){
  for(const id of['D-speak','D-his'])if($(id).open)$(id).close();
  Object.assign(ty,{amt:'',kind:kind==='income'?'income':'expense',cat:kind==='income'?'Salary':'Food',date:today(),repeat:false,pick:false,picked:false});$('tyNote').value='';
  renderType();$('D-type').showModal();
}
function key(k){
  let a=ty.amt;
  if(k==='b')a=a.slice(0,-1);
  else if(k==='.'){if(!a.includes('.'))a=(a||'0')+'.'}
  else{const[i,d]=a.split('.');if(d!==undefined){if(d.length<2)a+=k}else if((i||'').length<9)a=(a==='0'?'':a)+k}
  ty.amt=a;renderType();
}
function recentFor(kind){
  const seen=new Set(),out=[];
  for(const e of all().filter(x=>x.kind===kind).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at)){const k=e.note.trim().toLowerCase();if(!k||seen.has(k))continue;seen.add(k);out.push(e);if(out.length>=6)break}
  return out;
}
function renderCats(){
  const cats=ty.kind==='income'?ICATS:CATS;if(!cats.includes(ty.cat))ty.cat=cats[0];
  $('tyCats').innerHTML=cats.map(c=>`<button type="button" class="ct" data-tc="${esc(c)}" aria-pressed="${c===ty.cat}">${ico(c,20)}<span>${esc(c==='Other income'?'Other':c)}</span></button>`).join('');
}
function renderType(){
  const isI=ty.kind==='income',[i,d]=ty.amt.split('.');
  const shown=(i?nf().n0.format(+i):'0')+(ty.amt.includes('.')?'.'+(d||''):'');
  const a=parseFloat(ty.amt)||0,s=S(),c=CM(),st=mstats(c);
  $('tyAmt').innerHTML=`<span class="amt${a?'':' zero'}${isI&&a?' pos':''}"><span class="c">${esc(nf().sym)}</span><span class="d">${esc(shown)}</span></span><span class="caret" aria-hidden="true"></span>`;
  for(const b of $('tyKind').children)b.setAttribute('aria-pressed',String(b.dataset.k===ty.kind));
  if(isI)$('tyLeft').innerHTML=a&&ty.date.startsWith(c)?`Income this month becomes <b class="g">+${esc(money(st.income+a))}</b>`:'Money you earned or got back';
  else if(s.budget>0&&ty.date.startsWith(c)){const left=s.budget-st.spent-a;$('tyLeft').innerHTML=left<0?`<b class="r">${esc(money(-left))}</b> over budget after this`:`<b>${esc(money(left))}</b> left this month after this`}
  else $('tyLeft').textContent='';
  $('tyNote').placeholder=isI?'Where is it from?':'What did you spend on?';
  const rec=recentFor(ty.kind);
  $('tySug').innerHTML=rec.map(e=>`<button type="button" data-sug="${esc(e.id)}">${esc(e.note)}</button>`).join('');
  $('tySug').hidden=!rec.length;
  renderCats();
  const t=today(),yd=daysAgo(1),other=ty.date!==t&&ty.date!==yd;
  $('tyDates').innerHTML=`<button type="button" class="chip" data-td="${t}" aria-pressed="${ty.date===t}">Today</button><button type="button" class="chip" data-td="${yd}" aria-pressed="${ty.date===yd}">Yesterday</button>`+(ty.pick||other?`<label class="sr" for="tyDate">Date</label><input type="date" class="datein" id="tyDate" value="${esc(ty.date)}" max="${t}">`:`<button type="button" class="chip" data-td="pick" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/></svg>Pick a date</button>`);
  $('tyRep').setAttribute('aria-checked',String(ty.repeat));
  $('tyRepS').textContent=isI?'Good for salary and rent you get':'Good for rent and bills';
  $('tyAdd').disabled=!(a>0);
  $('tyAdd').textContent=a>0?(isI?`Save income · +${money(a)}`:`Save expense · ${money(a)}`):'Enter an amount';
}
$('kp').addEventListener('click',e=>{const b=e.target.closest('[data-kp]');if(b)key(b.dataset.kp)});
$('tyKind').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==ty.kind){ty.kind=b.dataset.k;ty.cat=ty.kind==='income'?'Salary':'Food';ty.picked=false;renderType()}});
$('tyCats').addEventListener('click',e=>{const b=e.target.closest('[data-tc]');if(b){ty.cat=b.dataset.tc;ty.picked=true;renderCats()}});
$('tySug').addEventListener('click',e=>{const b=e.target.closest('[data-sug]');if(!b)return;const it=data().items.get(b.dataset.sug);if(!it)return;$('tyNote').value=it.note;ty.cat=it.cat;ty.picked=true;if(!ty.amt)ty.amt=String(it.amount);renderType()});
$('tyNote').addEventListener('input',()=>{
  if(ty.picked)return;const v=$('tyNote').value.trim();if(!v)return;
  const n=noteOf(v.split(/\s+/))||v,g=ty.kind==='income'?icat(v+' '+n,null):(guess(n)||guess(v));
  if(g&&g!==ty.cat){ty.cat=g;renderCats()}
});
$('tyDates').addEventListener('click',e=>{const b=e.target.closest('[data-td]');if(!b)return;if(b.dataset.td==='pick'){ty.pick=true;renderType();const i=$('tyDate');if(i){i.focus();try{i.showPicker()}catch(err){}}}else{ty.pick=false;ty.date=b.dataset.td;renderType()}});
$('tyDates').addEventListener('change',e=>{if(e.target.id==='tyDate'&&okDate(e.target.value)){ty.date=e.target.value;renderType()}});
$('tyRep').addEventListener('click',()=>{ty.repeat=!ty.repeat;renderType()});
$('D-type').addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(/^[0-9.]$/.test(e.key)){key(e.key);e.preventDefault()}else if(e.key==='Backspace'){key('b');e.preventDefault()}else if(e.key==='Enter'&&!$('tyAdd').disabled&&!e.target.closest('button')){$('tyAdd').click();e.preventDefault()}});
$('tyNote').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!$('tyAdd').disabled)$('tyAdd').click()}});
$('tyAdd').addEventListener('click',async()=>{
  const a=r2(parseFloat(ty.amt)||0);if(!(a>0))return;
  const raw=$('tyNote').value.trim().slice(0,60),note=raw?raw[0].toUpperCase()+raw.slice(1):ty.cat,id=newId(),rec={kind:ty.kind,amount:a,note,cat:ty.cat,date:ty.date,repeat:ty.repeat,at:Date.now()};
  $('tyAdd').disabled=true;
  try{await put(id,rec)}catch(e){$('tyAdd').disabled=false;toast(errMsg(e));return}
  $('D-type').close();setTab('home');
  toast(`Saved ${ty.kind==='income'?'+':''}${money(a)} · ${note}`,'Undo',async()=>{try{await del(id)}catch(e){toast(errMsg(e))}});
});

/* ---------- edit ---------- */
const ed={mode:'item',id:null,idx:-1,kind:'expense',cat:'Food',repeat:false};
function openEdit(e,mode,idx){
  Object.assign(ed,{mode,id:e.id||null,idx:idx??-1,kind:e.kind||'expense',cat:e.cat,repeat:!!e.repeat});
  $('edT').textContent=mode==='draft'?'Fix this entry':'Edit';
  $('edAmt').value=e.amount;$('edNote').value=e.note;$('edDate').value=e.date;$('edDate').max=today();
  $('edDel').textContent=mode==='draft'?'Remove':'Delete';
  renderEd();$('D-edit').showModal();
}
function renderEd(){
  for(const b of $('edKind').children)b.setAttribute('aria-pressed',String(b.dataset.k===ed.kind));
  const cats=ed.kind==='income'?ICATS:CATS;if(!cats.includes(ed.cat))ed.cat=cats[cats.length-1];
  $('edCats').innerHTML=cats.map(c=>`<button type="button" class="chip" data-ec="${esc(c)}" aria-pressed="${c===ed.cat}">${ico(c,16)}${esc(c)}</button>`).join('');
  $('edRep').setAttribute('aria-checked',String(ed.repeat));
}
$('edKind').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b&&b.dataset.k!==ed.kind){ed.kind=b.dataset.k;ed.cat=ed.kind==='income'?'Salary':'Food';renderEd()}});
$('edCats').addEventListener('click',e=>{const b=e.target.closest('[data-ec]');if(b){ed.cat=b.dataset.ec;renderEd()}});
$('edRep').addEventListener('click',()=>{ed.repeat=!ed.repeat;renderEd()});
$('edF').addEventListener('submit',async ev=>{
  ev.preventDefault();
  const a=parseFloat($('edAmt').value.replace(/[^\d.]/g,''));
  if(!(a>0)){$('edAmt').focus();return}
  const date=okDate($('edDate').value)?$('edDate').value:today();
  const rec={kind:ed.kind,amount:r2(a),note:$('edNote').value.trim().slice(0,80)||ed.cat,cat:ed.cat,date,repeat:ed.repeat};
  if(ed.mode==='draft'){Object.assign(sp.items[ed.idx],rec);sp.edited=true;$('D-edit').close();renderItems();return}
  const old=data().items.get(ed.id);if(!old){$('D-edit').close();return}
  try{await put(ed.id,{...rec,at:old.at})}catch(e){toast(errMsg(e));return}
  $('D-edit').close();toast('Changes saved');
});
$('edDel').addEventListener('click',async()=>{
  if(ed.mode==='draft'){sp.items.splice(ed.idx,1);sp.edited=true;$('D-edit').close();renderItems();return}
  $('D-edit').close();removeEntry(ed.id);
});
async function removeEntry(id){
  const e=data().items.get(id);if(!e)return;const rec=recOf(e);
  try{await del(id)}catch(err){toast(errMsg(err));return}
  toast('Deleted '+(e.note||e.cat),'Undo',async()=>{try{await put(id,rec)}catch(err){toast(errMsg(err))}});
}

/* ---------- export ---------- */
let exP='month';
function exRange(){const c=view,y=CM().slice(0,4);return{month:[c,mName(c)],last:[shift(CM(),-1),mName(shift(CM(),-1))],year:[y,'All of '+y],all:['','Everything']}}
function exList(){const p=exRange()[exP][0];return all().filter(e=>e.date.startsWith(p)).sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at)}
function renderExport(){
  const r=exRange();
  $('exPer').innerHTML=[['month',r.month[1]],['last','Last month'],['year',r.year[1]],['all','Everything']].filter((x,i)=>!(i===1&&r.last[0]===r.month[0])).map(([k,l])=>`<button type="button" class="chip" data-ex="${k}" aria-pressed="${k===exP}">${esc(l)}</button>`).join('');
  const l=exList(),E=exp(l),I=inc(l);
  $('exSum').innerHTML=l.length?`${l.length} ${l.length===1?'entry':'entries'} · spent <b style="color:var(--ink)">${esc(money(sum(E)))}</b>${I.length?` · income <b class="g">+${esc(money(sum(I)))}</b>`:''}`:'Nothing in this period.';
  $('exGo').disabled=!l.length;$('exGo').textContent=l.length?`Download ${l.length} ${l.length===1?'entry':'entries'}`:'Download';$('exErr').textContent='';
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
$('exPer').addEventListener('click',e=>{const b=e.target.closest('[data-ex]');if(b){exP=b.dataset.ex;renderExport()}});
$('exGo').addEventListener('click',async()=>{
  const l=exList();if(!l.length||!downloads)return;
  const p=exRange()[exP][0]||'all',name=`expenses-${p}.csv`;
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
  try{await downloads.save({filename:`${BK}-${today()}.json`,data:new Blob([JSON.stringify(file)],{type:'application/json'})})}
  catch(e){if(!e||e.code!=='declined')toast('Couldn’t save the backup here.');return}
  ui.backup=today();saveUi();render();
  const msg=`Backed up ${n} ${n===1?'entry':'entries'}`;
  if(NA&&NA.share)toast(msg+' to Downloads','Send to Drive',()=>NA.share());else toast(msg);
}
async function restore(f){
  if(!f)return;
  let d=null;try{if(f.size<5e7)d=JSON.parse(await f.text())}catch(e){}
  if(!d||d.app!==BK||!d.items||typeof d.items!=='object'){toast('That isn’t an Expense Manager backup.');return}
  await storeP;
  const fresh=!REAL.items.size,old=REAL.settings;
  const add=Object.entries(d.items).filter(([id,v])=>/^[\w-]{1,80}$/.test(id)&&!REAL.items.has(id)&&clean(id,v));
  if(!add.length){toast('Everything in this backup is already here.');return}
  if(d.repeatsDone&&typeof d.repeatsDone==='object'){ui.rep={...ui.rep};for(const[k,v]of Object.entries(d.repeatsDone))if(typeof v==='string')ui.rep[k]=v;saveUi()}
  try{if(fresh)await saveSet(d.settings);await putMany(add)}catch(e){toast(errMsg(e));return}
  toast(`Restored ${add.length} ${add.length===1?'entry':'entries'}`,'Undo',async()=>{try{await delMany(add.map(([id])=>id));if(fresh)await saveSet(old)}catch(e){toast(errMsg(e))}});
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
  if(act){const b=document.createElement('button');b.type='button';b.textContent=act;b.onclick=()=>{hideToast();fn()};t.append(b)}else s.style.paddingRight='10px';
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
  if(!document.querySelector('dialog[open]'))toast('Time to add today’s expenses','Say it',()=>openSpeak());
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
  const d=dstack.filter(x=>x.open).pop();
  if(d){d.close();return true}
  if(tab!=='home'){setTab('home');return true}
  return false;
};

/* ---------- navigation and wiring ---------- */
function setTab(t){
  tab=t;document.body.dataset.view=t;
  for(const[k,id]of[['home','v-home'],['ins','v-ins'],['you','v-you']])$(id).hidden=k!==t;
  document.querySelectorAll('.tab').forEach(b=>{if(b.dataset.tab===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  render();window.scrollTo(0,0);
}
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tab==='ins'&&tab!=='ins')view=CM();setTab(b.dataset.tab)}));
let suppress=false;
document.addEventListener('click',e=>{
  const t=e.target;
  if(t.closest('[data-speak]')){openSpeak();return}
  const ty2=t.closest('[data-type]');if(ty2){openType(ty2.dataset.type);return}
  const m=t.closest('[data-m]');if(m){view=shift(view,+m.dataset.m);render();return}
  const gt=t.closest('[data-gotab]');if(gt){setTab(gt.dataset.gotab);return}
  const it=t.closest('[data-it]');if(it){insTab=it.dataset.it;renderIns();return}
  const o=t.closest('[data-open]');
  if(o){const w=o.dataset.open;if(w==='history'){if(tab!=='ins')view=CM();openHis()}else if(w==='export'){if(!downloads)return;exP='month';renderExport();$('D-export').showModal()}return}
  const a=t.closest('[data-act]');
  if(a){const w=a.dataset.act;
    if(w==='profile')openProfile();
    else if(w==='backup')backup();
    else if(w==='restore'){if(DEMO)toast('Turn off sample data first');else $('bkFile').click()}
    else if(w==='upcheck')checkUpdate(true);
    else if(w==='upgo')goUpdate();
    else if(w==='uplater'){ui.upLater={code:up.rel&&up.rel.code,day:today()};saveUi();up.shown=false;renderUp()}
    else if(w==='upnotes'){up.notes=!up.notes;renderUp()}
    else if(w==='demo')enterDemo();
    else if(w==='demotg'){DEMO?exitDemo():enterDemo()}
    return}
  const nd=t.closest('[data-ndis]');if(nd){ui.dis=ui.dis||{};ui.dis[nd.dataset.ndis]=nd.dataset.ndis==='remind'?today():nd.dataset.ndis==='salary'?CM():shift(CM(),-1);saveUi();renderHome();return}
  const na=t.closest('[data-nact]');
  if(na){const w=na.dataset.nact;
    if(w==='salary'){const s=S(),id=newId(),k=CM(),day=Math.min(s.payday,dim(k),+today().slice(8));put(id,{kind:'income',amount:s.salary,note:'Salary',cat:'Salary',date:k+'-'+pad(day),repeat:true,at:Date.now()}).then(()=>toast(`Saved +${money(s.salary)} · Salary`,'Undo',()=>del(id))).catch(err=>toast(errMsg(err)))}
    else if(w.startsWith('card:'))openCard(w.slice(5));
    return}
  const cd=t.closest('[data-card]');if(cd){openCard(cd.dataset.card);return}
  const gh=t.closest('[data-goh]');if(gh){openHis(gh.dataset.goh);return}
  const hf=t.closest('[data-hf]');if(hf){hFilter=hf.dataset.hf;renderHis();return}
  const th=t.closest('[data-th]');if(th){saveSet({...S(),theme:th.dataset.th});return}
  const ts=t.closest('[data-set]');if(ts&&ts.classList.contains('tg')){const k=ts.dataset.set;saveSet({...S(),[k]:!S()[k]});return}
  const dl=t.closest('[data-del]');if(dl){removeEntry(dl.dataset.del);return}
  const ed2=t.closest('[data-edit]');
  if(ed2){if(suppress)return;const w=ed2.closest('.sw');if(w&&w.classList.contains('open')){w.classList.remove('open');return}const it2=data().items.get(ed2.dataset.edit);if(it2)openEdit(it2,'item');return}
  const c=t.closest('[data-close]');if(c){c.closest('dialog').close();return}
  if(t.tagName==='DIALOG'&&t.classList.contains('sh')){const r=t.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)t.close()}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.set&&t.tagName==='SELECT')saveSet({...S(),[t.dataset.set]:t.value})});
$('hq').addEventListener('input',e=>{hQuery=e.target.value;renderHis()});
$('cdPrev').addEventListener('click',()=>{if(cardIdx>0){cardIdx--;showCard()}});
$('cdNext').addEventListener('click',()=>{if(cardIdx<cardList.length-1){cardIdx++;showCard()}});
$('cdSave').addEventListener('click',saveCard);
document.addEventListener('keydown',e=>{if(!$('D-card').open)return;if(e.key==='ArrowLeft')$('cdPrev').click();else if(e.key==='ArrowRight')$('cdNext').click()});

/* swipe to delete */
let swp=null;
const hl=$('hisList');
function closeSwipes(except){hl.querySelectorAll('.sw.open').forEach(w=>{if(w!==except)w.classList.remove('open')})}
hl.addEventListener('pointerdown',e=>{const w=e.target.closest('.sw');if(!w||e.target.closest('.del'))return;closeSwipes(w);swp={w,row:w.querySelector('.row'),dl:w.querySelector('.del'),x0:e.clientX,y0:e.clientY,base:w.classList.contains('open')?-88:0,dx:0,drag:false,id:e.pointerId}});
hl.addEventListener('pointermove',e=>{
  if(!swp||e.pointerId!==swp.id)return;const dx=e.clientX-swp.x0,dy=e.clientY-swp.y0;
  if(!swp.drag){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){swp.drag=true;swp.dl.style.transition='none';try{swp.row.setPointerCapture(e.pointerId)}catch(err){}}else if(Math.abs(dy)>10){swp=null;return}else return}
  swp.dx=Math.min(0,Math.max(-88,swp.base+dx));swp.dl.style.transform=`translateX(${88+swp.dx}px)`;
});
const endSwipe=()=>{if(!swp)return;const s=swp;swp=null;if(!s.drag)return;s.dl.style.transition='';s.dl.style.transform='';const open=s.dx<-44;s.w.classList.toggle('open',open);suppress=true;setTimeout(()=>suppress=false,60)};
hl.addEventListener('pointerup',endSwipe);hl.addEventListener('pointercancel',endSwipe);

/* profile */
$('prPay').innerHTML=Array.from({length:31},(_,i)=>`<option value="${i+1}">${ord(i+1)}</option>`).join('');
$('prCur').innerHTML=CURS.map(c=>`<option value="${c}">${c}</option>`).join('');
function openProfile(){
  const s=S();$('prName').value=s.name;$('prSal').value=s.salary||'';$('prPay').value=String(s.payday);$('prBud').value=s.budget||'';
  if(![...$('prCur').options].some(o=>o.value===s.currency))$('prCur').add(new Option(s.currency,s.currency));$('prCur').value=s.currency;
  $('D-profile').showModal();
}
$('prF').addEventListener('submit',e=>{
  e.preventDefault();const n=v=>Math.max(0,r2(parseFloat(String(v).replace(/[^\d.]/g,''))||0));
  saveSet({...S(),name:$('prName').value.trim(),salary:n($('prSal').value),payday:+$('prPay').value,budget:n($('prBud').value),currency:$('prCur').value});
  $('D-profile').close();toast('Details saved');
});

/* test hook for the local parser */
window.__readLocal=readLocal;
render();
})();
