/* Asks Gemini what a recording changes in the list. Used by the page (with the owner's own key) and by api/voice.mjs (the
   server, which holds the key for everyone else), so both ask in the same words. Audio is never written anywhere here. */
(()=>{
'use strict';
const URL_='https://generativelanguage.googleapis.com/v1beta/';
/* light models, both on the free plan. `think`: they answer almost without thinking unless told to, and then take any word for
   a thing that was bought. (gemini-helium was tried first in December 2026: it never answered in time on the free plan.) */
const MODELS=[{id:'gemini-3.5-flash-lite',think:'low'},{id:'gemini-3.1-flash-lite'}],HEDGE=3000,LIMIT=15000,rest=new Map();
function prompt(q){
  return`You are a quick, careful friend who keeps a list of money entries while a person talks. They often tell it as a story, with side remarks, pauses, repeats and changes of mind. They speak any language or a mix, often Tamil, Tanglish, Hindi or Indian English.${q.language?` They chose ${q.language} as their language.`:''}
The recording is only the newest piece of their talk. Return only what this piece changes in the list.
Today is ${q.weekday}, ${q.today} (YYYY-MM-DD). Their currency is ${q.currency}.
Expense categories, use exactly one, or one they just asked for: ${q.expense.join(', ')}.
Income categories, use exactly one, or one they just asked for: ${q.income.join(', ')}.
The story so far, before this piece: ${JSON.stringify(q.heard.join(' '))}
All of that is done already and is in the list. Use it only to understand this piece; never do any of it again.
The list now (amount 0 means the thing was named and waits for its amount; the highest id is the newest): ${JSON.stringify(q.list)}
Work in this order:
1. heard: the words of this piece only, as you hear them. Empty when there is no speech.
2. meaning: in a few words, what this piece says as a part of the story.
3. about: "money" if this piece belongs in the list or changes it, otherwise "other": talk to someone near them, talk about this app, thinking aloud, a question. With "other", actions is empty. That is common and correct.
4. actions, one for each change:
- "add": a new entry with kind, amount, said, note, category.
- "wait": they bought, paid for or received something and gave no amount yet. Give note, kind, category. Only a real thing, person, shop or bill. Words like which, this, that, sent, Google, app, okay are never a name.
- "change": fix an entry of the list. Give its id and only what changes. The amount for a waiting entry is a change of that entry. "No, 250", "make it 80", "that was income", "it was yesterday", "rename", "call it", "not bread, sambar" are changes.
- "delete": take an entry out. Give its id. "Delete", "remove", "cancel", "don't want it", "vendam", "வேண்டாம்", "எடுத்துடு", "தூக்கு", "hatao". Also when a waiting entry turns out to be no purchase.
- "clear": they want everything removed.
- "category": they ask for a new category. Give its name in category, in English, and kind, before the actions that use it.
- "missing": they want to change or delete something that is not in the list. Give its name in note.
How to understand:
- Connect this piece with the story. "Cinema ticket book panne" and then "adhu oru 500" is the amount 500 for the waiting Cinema ticket. "So we went to that new hotel", then "Priya came too, it came to eight hundred" is one entry, Hotel food 800. "Two hundred", then "and fifty" makes the last amount 250.
- People repeat and sum up. The same thing with the same amount that is already in the list is not a new entry, unless they say another, one more, again, innoru, innum, இன்னொரு.
- One payment is one entry. Several things with one total are one entry with a name for all of them. Several things each with a price are separate entries. "2 movies 400 each" is one entry of 800.
- The last word counts inside this piece: "bread, no, not bread, sambar" is only Sambar.
- "That", "it", "the last one" is the thing they just talked about. "The income which is 1000" is the income entry with 1000. "The gift" can be the money from grandma: look at name, category, amount and who it was from, in any language.
- A price somebody asked, a price they refused, a thing they did not buy, a plan ("tomorrow I will buy") or a total they only mention is not an entry.
- Never guess an amount or use a usual price. An amount counts only if they said the number. Put the exact words of the number, copied from heard, in said. Weights, counts, times and sizes are not amounts: "half kg 200 rupees" is 200.
- amount: a positive number in digits. "Two fifty" is 250, "2.5k" is 2500, "aayirathi ainooru" is 1500, "dedh hazaar" is 1500.
- kind: "income" for money they received or earned (salary, sambalam, refund, got, received, vandhuchu), otherwise "expense".
- note: 1 to 3 words in English, first letter capital, such as "Lunch", "Electricity bill". Keep shop and app names.
- date: only when they name a day ("yesterday", "nethu", "kal", "on Monday"), as YYYY-MM-DD.
- keys: the words of heard that made the actions, copied exactly.`;
}
const SCHEMA={type:'object',properties:{heard:{type:'string'},meaning:{type:'string'},about:{type:'string',enum:['money','other']},actions:{type:'array',items:{type:'object',properties:{do:{type:'string',enum:['add','change','delete','clear','missing','wait','category']},id:{type:'integer'},kind:{type:'string',enum:['expense','income']},amount:{type:'number'},said:{type:'string'},note:{type:'string'},category:{type:'string'},date:{type:'string'}},required:['do']}},keys:{type:'array',items:{type:'string'}}},required:['heard','meaning','about','actions']};
/* the last check, whatever the model says: talk that is not about money changes nothing, and a word that only joins a sentence is
   never the name of an entry */
const JOIN=new Set(('a an the this that these those it its which what who whom whose how when where why is am are was were be been being do does did done have has had i me my mine you your he she they them his her their we us our '+
  'and or but so then than also just only again now here there to from of for in on at by with into about after before if because as not no yes yeah ok okay hello hi hey please thanks thank sorry well right see look let lets '+
  'thing things something anything nothing everything stuff item items one ones some any all more go going went come say said says tell told send sent sending google app voice test testing working work want need like know think understand '+
  'idhu adhu ithu athu enna eppadi inga anga ippo appo naan nee avan aval sari illa illai aama seri இது அது என்ன எப்படி இங்க அங்க இப்போ அப்போ நான் நீ சரி இல்ல இல்லை ஆமா yeh ye woh wo kya kaise haan nahi nahin aur यह वह क्या हाँ नहीं और').split(' '));
const named=t=>String(t||'').toLowerCase().split(/[^\p{L}\p{M}\p{N}]+/u).some(w=>w&&!JOIN.has(w));
function tidy(v){
  if(v.about==='other')return{...v,keys:[],actions:[]};
  return{...v,actions:v.actions.filter(a=>a&&(a.do!=='wait'||named(a.note))).map(a=>a.note&&!named(a.note)&&(a.do==='add'||a.do==='change')?{...a,note:''}:a)};
}
/* one try with a time limit; stops when the caller stops */
async function call(url,o,stop,ms){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms),off=()=>c.abort();if(stop)stop.addEventListener('abort',off);
  try{const r=await fetch(url,{...o,method:'POST',signal:c.signal}),text=await r.text();return{status:r.status,text}}
  catch(e){if(stop&&stop.aborted)throw{why:'stopped'};return{status:0,text:''}}
  finally{clearTimeout(t);if(stop)stop.removeEventListener('abort',off)}
}
const read=t=>{try{const v=JSON.parse(t);return v&&Array.isArray(v.actions)?tidy(v):null}catch(e){return null}};
/* a question about the money: only what is asked comes back. The app works out the answer itself; no entries are sent */
function promptAsk(q){
  return`A person asks one question about their own money records, by voice or in writing, in any language or a mix, often Tamil, Tanglish, Hindi or Indian English.${q.language?` They chose ${q.language} as their language.`:''}
Today is ${q.weekday}, ${q.today} (YYYY-MM-DD). A week starts on Monday.
Their last question was: ${JSON.stringify(q.last||null)}. "And last month?" asks the same for another time.
Expense categories: ${q.expense.join(', ')}.
Income categories: ${q.income.join(', ')}.
Return:
- heard: the words as you hear them. Empty when there is no speech.
- what: which answer they want, one of:
  "spent" (how much was spent), "income" (how much came in), "biggest" (their largest single spends), "balance" (how much is left now),
  "compare" (this time against the one before; from and to are the later one, with "compare with last month" that is this month),
  "month_high", "month_low" (which month was the highest or lowest), "day_high" (which day had the most), "categories" (what the most went to, or a split by category),
  "average" (how much a day or a month), "count" (how many times), "last" (when something was last bought or paid), "saved" (what was left over from the income),
  "afford" (can I buy or spend this much; the price goes in amount), "owe" (who owes whom),
  or "none" when it is not a question about their money or none of these answers it.
- from, to: the days that are meant, as YYYY-MM-DD. "This month" is from the 1st to today; "last month" is that whole month. No time said: this month, but for month_high and month_low the last 12 months.
- kind: "income" when it is about money that came in, otherwise "expense".
- category: only when they mean one of the categories, exactly as written above.
- note: only when they mean one thing or shop, such as "petrol" or "Swiggy": one word in English. With "owe", the name of the person if one is said.
- amount: only a price they said, in digits.`;
}
const SCHEMA_ASK={type:'object',properties:{heard:{type:'string'},what:{type:'string',enum:['spent','income','biggest','balance','compare','month_high','month_low','day_high','categories','average','count','last','saved','afford','owe','none']},from:{type:'string'},to:{type:'string'},kind:{type:'string',enum:['expense','income']},category:{type:'string'},note:{type:'string'},amount:{type:'number'}},required:['heard','what']};
const readAsk=t=>{try{const v=JSON.parse(t);return v&&typeof v.heard==='string'&&typeof v.what==='string'?{...v,actions:[]}:null}catch(e){return null}};
/* one model, one answer. A model at its limit rests for as long as Google says, so the next question does not lose time on it */
async function ask(m,key,q,stop){
  const r=await call(URL_+'interactions',{headers:{'Content-Type':'application/json','x-goog-api-key':key},
    body:JSON.stringify({model:m.id,store:false,...(m.think&&{generation_config:{thinking_level:m.think}}),system_instruction:q.ask?promptAsk(q):prompt(q),input:[q.text?{type:'text',text:q.text}:{type:'audio',data:q.audio,mime_type:'audio/wav'}],response_format:{type:'text',mime_type:'application/json',schema:q.ask?SCHEMA_ASK:SCHEMA}})},stop,LIMIT);
  if(r.status===200){
    let j=null;try{j=JSON.parse(r.text)}catch(e){}
    const v=(q.ask?readAsk:read)((j&&j.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(x=>x.type==='text').map(x=>x.text).join(''));
    if(v)return v;
  }
  if(r.status===401||r.status===403||/API_KEY_INVALID/.test(r.text))throw{why:'key',status:r.status};
  const limit=r.status===429,wait=limit?(/per ?day/i.test(r.text)?36e5:1000*((/"retryDelay":\s*"(\d+)/.exec(r.text)||[])[1]||60)):15000;
  rest.set(m.id,Date.now()+wait);
  throw{why:limit?'limit':'net',wait,status:r.status};
}
/* asks the first model; when it fails, or takes longer than HEDGE, the next one is asked as well and the first good answer
   counts. Throws {why}: key (wrong or blocked), limit (free limit reached, with `wait` in ms), off (not offered here), net */
function google(key,q,stop){
  const now=Date.now(),up=MODELS.filter(m=>!(rest.get(m.id)>now)),line=up.length?up:MODELS,c=new AbortController(),tries=[];
  return new Promise((ok,no)=>{
    let i=0,live=0,over=false,timer=0;const bad=[];
    const off=()=>end(no,{why:'stopped'}),end=(f,v)=>{if(over)return;over=true;clearTimeout(timer);if(stop)stop.removeEventListener('abort',off);f(v);c.abort()};
    const next=()=>{
      clearTimeout(timer);if(over||i>=line.length)return;
      const m=line[i++],t=Date.now(),mark=s=>tries.push(`${m.id} ${s} ${Date.now()-t}`);live++;
      if(i<line.length)timer=setTimeout(next,HEDGE);
      ask(m,key,q,c.signal).then(v=>{mark(200);end(ok,{...v,by:m.id,tries})},e=>{
        live--;if(over)return;mark(e.status);bad.push(e);
        if(e.why==='key')end(no,{why:'key',tries});
        else if(i<line.length)next();
        else if(!live){const l=bad.every(x=>x.why==='limit');end(no,{why:l?'limit':'net',wait:Math.min(...bad.map(x=>x.wait||0)),tries})}
      });
    };
    if(stop){if(stop.aborted)return off();stop.addEventListener('abort',off)}
    next();
  });
}
async function server(url,id,q,stop){
  const r=await call(url,{headers:{'Content-Type':'application/json'},body:JSON.stringify({id,...q})},stop,30000),v=r.status===200&&read(r.text);
  if(v)return v;
  throw{why:r.status===429?'limit':r.status===451?'off':'net'};
}
globalThis.VoiceAsk={google,server,tidy,url:URL_};
})();
