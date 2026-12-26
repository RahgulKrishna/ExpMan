/* Asks Gemini what a recording changes in the list. Used by the page (with the owner's own key) and by api/voice.mjs (the
   server, which holds the key for everyone else), so both ask in the same words. Audio is never written anywhere here. */
(()=>{
'use strict';
const URL_='https://generativelanguage.googleapis.com/v1beta/',MODELS=['gemini-3.5-flash-lite','gemini-3.1-flash-lite'];
function prompt(q){
  return`You keep a list of money entries for a person who is talking to an expense app. Listen to the recording and return only the changes it makes to the list. They speak naturally in any language or a mix, often Tamil, Tanglish, Hindi or Indian English.${q.language?` They chose ${q.language} as their language.`:''}
Today is ${q.weekday}, ${q.today} (YYYY-MM-DD). Their currency is ${q.currency}.
Expense categories, use exactly one, or one they just asked for: ${q.expense.join(', ')}.
Income categories, use exactly one, or one they just asked for: ${q.income.join(', ')}.
The list now (amount 0 means the thing was named and still waits for its amount): ${JSON.stringify(q.list)}
What they said just before this recording: ${JSON.stringify(q.heard)}
Actions:
- "add": a new entry, with kind, amount, note, category. One for each amount: "200 lunch and 50 auto" is two. "2 movies 400 each" is one entry of 800.
- "change": fix an entry in the list. Give its id and only the fields that change. "No, lunch is 150", "make it 80", "that was income", "it was yesterday" are changes, not new entries. An amount for a waiting entry is a change of that entry. "Rename", "call it", "name it" change note, to exactly the name they give. "Not bread, sambar" changes the note of Bread to Sambar. When it becomes a different thing, give category too.
- "delete": take an entry out. Give its id. "Delete", "remove", "cancel", "take it out", "don't want it", "vendam", "வேண்டாம்", "எடுத்துடு", "தூக்கு", "hatao" all mean this. "That", "the last one" is the newest entry.
- "clear": they want everything removed.
- "missing": they want to change or delete something and nothing in the list comes close. Put its name in note. First look for the entry they mean by its name, category, amount, kind, who it was from, or the same word in another language: "the gift" is the money from grandma. If one could be it, use that one.
- "category": they ask for a new category. Put its name in category, in English, first letter capital, and kind. Return it before the actions that use it: "make a category Groceries and put the coffee there" is "category", then "change" with the id of the coffee and category "Groceries". Never make one they did not ask for.
- "wait": they started talking about something they bought, paid for or received, and gave no amount yet. Put its name in note, and kind and category. Return it at once, even in the middle of a long story: "today I went and bought a cake" is "wait" for Cake. Not for something already in the list.
Rules:
- A short pause can split one sentence over two recordings. If this one goes on with what they said just before ("phone" then "1600", or "two hundred" then "fifty"), finish or change that entry instead of adding another.
- If they correct themselves inside this recording, return only the final result.
- kind is "income" for money they received or earned (salary, sambalam, refund, bonus, got, received, vandhuchu), otherwise "expense".
- amount is a positive number in digits. "Two fifty" is 250, "2.5k" is 2500, "aayirathi ainooru" is 1500, "dedh hazaar" is 1500.
- note: 1 to 3 words in English, first letter capital, such as "Lunch", "Electricity bill". Keep shop and app names.
- date: only when they name a day ("yesterday", "nethu", "kal", "on Monday"), as YYYY-MM-DD.
- Never guess an amount or use a usual price. An amount counts only if they said the number in this recording, or just before it. No number means "wait". Weights, counts and sizes are not amounts: "half kg 200 rupees" is 200.
- said: with every amount, the exact words of the number, copied from heard.
- They may talk a lot around it. Pick out only the things, the amounts and what they want done.
- Several things under one name ("put them all together as bike service") is one entry: change one, delete the others.
- Never invent an entry. For silence, noise, or talk that is not about money, return no actions.
- heard: the words they said, as you heard them; empty when there was no speech.
- keys: the words of heard that you used (things, amounts, categories, commands), copied exactly.`;
}
const SCHEMA={type:'object',properties:{heard:{type:'string'},keys:{type:'array',items:{type:'string'}},actions:{type:'array',items:{type:'object',properties:{do:{type:'string',enum:['add','change','delete','clear','missing','wait','category']},id:{type:'integer'},kind:{type:'string',enum:['expense','income']},amount:{type:'number'},said:{type:'string'},note:{type:'string'},category:{type:'string'},date:{type:'string'}},required:['do']}}},required:['heard','actions']};
/* one try with a time limit; stops when the caller stops */
async function call(url,o,stop,ms){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms),off=()=>c.abort();if(stop)stop.addEventListener('abort',off);
  try{const r=await fetch(url,{...o,method:'POST',signal:c.signal}),text=await r.text();return{status:r.status,text}}
  catch(e){if(stop&&stop.aborted)throw{why:'stopped'};return{status:0,text:''}}
  finally{clearTimeout(t);if(stop)stop.removeEventListener('abort',off)}
}
const read=t=>{try{const v=JSON.parse(t);return v&&Array.isArray(v.actions)?v:null}catch(e){return null}};
/* both throw {why}: key (wrong or blocked), limit (free limit reached), off (not offered here), net (no line or no answer) */
async function google(key,q,stop){
  let why='net';
  for(const model of MODELS){
    const r=await call(URL_+'interactions',{headers:{'Content-Type':'application/json','x-goog-api-key':key},
      body:JSON.stringify({model,store:false,system_instruction:prompt(q),input:[{type:'audio',data:q.audio,mime_type:'audio/wav'}],response_format:{type:'text',mime_type:'application/json',schema:SCHEMA}})},stop,20000);
    if(r.status===200){
      let j=null;try{j=JSON.parse(r.text)}catch(e){}
      const v=read((j&&j.steps||[]).filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(x=>x.type==='text').map(x=>x.text).join(''));
      if(v)return v;
    }else if(r.status===401||r.status===403||/API_KEY_INVALID/.test(r.text))throw{why:'key'};
    else why=r.status===429?'limit':'net';
  }
  throw{why};
}
async function server(url,id,q,stop){
  const r=await call(url,{headers:{'Content-Type':'application/json'},body:JSON.stringify({id,...q})},stop,30000),v=r.status===200&&read(r.text);
  if(v)return v;
  throw{why:r.status===429?'limit':r.status===451?'off':'net'};
}
globalThis.VoiceAsk={google,server,url:URL_};
})();
