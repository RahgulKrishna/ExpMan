/* The page's half of the Android app (android/, MainActivity.java is the other half). In a browser it does nothing.
   A web view has no speech recognition, no downloads, so this gives app.js the phone's own. */
(()=>{
'use strict';
const N=window.ExpenseNative;if(!N)return;
let sr=null,onUp=()=>{};

/* the phone stops listening by itself; this starts it again and joins the phrases into the browser's SpeechRecognition */
const ERR={9:'not-allowed',100:'language-not-supported',12:'language-not-supported',13:'language-not-supported',3:'audio-capture'};
class PhoneSpeech{
  start(){
    if(sr)throw new Error('already listening');
    sr=this;this.on=false;this.ending=false;this.part='';this.quiet=0;this.busy=0;this.listen();
  }
  listen(){N.listen(this.lang||navigator.language||'en-IN')}
  stop(){if(sr!==this||this.ending)return;this.ending=true;N.stopListening();this.t=setTimeout(()=>this.end(),1500)}
  abort(){if(sr===this){this.part='';this.end()}}
  say(text,isFinal){const r=[{transcript:text}];r.isFinal=isFinal;this.onresult&&this.onresult({resultIndex:0,results:[r]})}
  keep(text){text=(text||this.part).trim();this.part='';if(text)this.say(text,true);return !!text}
  end(error){
    if(sr!==this)return;
    clearTimeout(this.t);this.keep('');sr=null;N.cancelListening();
    if(error&&this.onerror)this.onerror({error});
    if(this.onend)this.onend();
  }
  got(type,v){
    if(type==='sr-ready'){if(!this.on){this.on=true;this.onstart&&this.onstart()}}
    else if(type==='sr-partial'){if(v.trim()){this.part=v;this.quiet=this.busy=0;this.say(v,false)}}
    else if(type==='sr-segment'){if(this.keep(v))this.quiet=this.busy=0}
    else if(type==='sr-level')this.onlevel&&this.onlevel(+v);
    else if(type==='sr-final'){if(this.keep(v))this.quiet=0;else this.quiet++;this.next()}
    else if(type==='sr-cancel')this.end();
    else if(type==='sr-error'){
      const c=+v;
      if(this.ending){this.end();return}
      if(c===6||c===7){if(this.keep(''))this.quiet=0;else this.quiet++;this.next()} /* a pause, nothing heard */
      else if([1,2,4,5,8,10,11].includes(c)&&this.busy++<4){this.keep('');setTimeout(()=>{if(sr===this&&!this.ending)this.listen()},400)} /* still busy, or the line dropped: go on */
      else this.end(ERR[c]||'network');
    }
  }
  next(){
    if(this.ending||!this.continuous)this.end();
    else if(this.quiet>=12)this.end('no-speech'); /* about a minute without a word */
    else this.listen();
  }
}
window.SpeechRecognition=window.webkitSpeechRecognition=PhoneSpeech;

const b64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(r.error);r.readAsDataURL(blob)});
window.NativeApp={
  version:N.version(),code:N.code(),
  theme:dark=>N.theme(dark),
  downloads:{save:async({filename,data})=>{
    const blob=data instanceof Blob?data:new Blob([data],{type:'text/csv'});
    const why=N.save(filename,blob.type.split(';')[0],await b64(blob));
    if(why)throw new Error(why);
  }},
  keep:text=>N.keep(text),kept:()=>N.kept(),
  share:()=>N.share(),
  onUpdate:f=>{onUp=f},
  check:()=>N.checkUpdate(),download:(version,code)=>N.downloadUpdate(version,code),install:code=>N.installUpdate(code)
};
window.__native=(type,text)=>{if(type.startsWith('sr-')){if(sr)sr.got(type,text)}else onUp(type,text)};
})();
