/* Reading aloud. The app's own voices are the same on every device; the device's voice is the fallback and the choice for other languages. */
function makeVoice(A){
/* name, accent, file, size in MB, and for the shared file: which speaker, how slowly, how loud */
const OWN={cori:['Cori, British, clear and warm','en-gb','cori',63,undefined,1,1.8],john:['John, American, an even reader','en-us','john',63,undefined,1,2],
ilya:['Ilya, very deep and weary','en-us','company',79,797,1.16,.85],anton:['Anton, low and bitter','en-us','company',79,822,1.06,.75],lev:['Lev, deep and calm','en-us','company',79,687,1.04,.8],pavel:['Pavel, restless','en-us','company',79,842,.98,.8],vera:['Vera, warm and unhurried','en-us','company',79,352,1.02,.62],nadya:['Nadya, soft and quick','en-us','company',79,626,1,.75]},STORE='typewriter-voices';
let w=null,loaded='',wait=new Map(),n=0,ctx=null,now=null;const synth=self.speechSynthesis;
const own=()=>typeof Worker!=='undefined'&&typeof WebAssembly!=='undefined';
/* device voices, the natural ones first */
const score=v=>(/natural|neural/i.test(v.name)?8:0)+(/premium|enhanced|siri/i.test(v.name)?6:0)+(/google/i.test(v.name)?3:0)-(/compact|espeak|eloquence|desktop/i.test(v.name)?4:0)+(v.localService?0:1);
function device(l){return(synth?.getVoices()||[]).filter(v=>v.lang.toLowerCase().startsWith(l??'en')).sort((a,b)=>score(b)-score(a))}
async function file(name,tick){const u=new URL('voices/'+name,location.href).href;let c=null;try{if(self.desk)throw 0;c=await caches.open(STORE);const h=await c.match(u);if(h)return h.arrayBuffer()}catch{}
  const r=await fetch(u);if(!r.ok)throw new Error('voice '+r.status);const total=+r.headers.get('content-length')||70e6,rd=r.body.getReader(),parts=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;tick?.(Math.min(.99,got/total))}
  const b=new Blob(parts);try{await c?.put(u,new Response(b,{headers:{'content-type':'application/octet-stream'}}))}catch{}return b.arrayBuffer()}
async function have(v){if(self.desk)return self.desk.have('voices/'+OWN[v][2]+'.bin');try{return!!(await(await caches.open(STORE)).match(new URL('voices/'+OWN[v][2]+'.bin',location.href).href))}catch{return false}}
const ask=(m,t)=>new Promise((ok,no)=>{const id=++n;wait.set(id,{ok,no});w.postMessage({...m,id},t||[])});
async function load(k,tick){const v=OWN[k][2];if(loaded===v)return;w??=(()=>{const k=new Worker('voice-worker.js',{type:'module'});k.onmessage=({data:d})=>{const q=wait.get(d.id);wait.delete(d.id);if(q)d.op==='error'?q.no(new Error(d.m)):q.ok(d)};k.onerror=e=>{for(const q of wait.values())q.no(new Error(e.message||'voice'));wait.clear();loaded='';w=null};return k})();
  const [model,cfg]=await Promise.all([file(v+'.bin',tick),file(v+'.json').then(b=>JSON.parse(new TextDecoder().decode(b)))]);tick?.(1);await ask({op:'load',model,cfg,lang:OWN[k][1]},[model]);loaded=v}
const clean=t=>t.replace(/\*/g,'').replace(/\s+/g,' ').trim(),spoken=t=>/[\p{L}\p{N}]/u.test(t);
/* long sentences are read in pieces, cut at a natural pause */
function pieces(t){const o=[];while(t.length>260){let k=-1;for(const m of t.slice(60,260).matchAll(/[;:,—–]\s?/g))k=60+m.index+m[0].length;if(k<0)k=t.lastIndexOf(' ',240)+1||240;o.push(t.slice(0,k));t=t.slice(k)}if(spoken(t))o.push(t);return o}
/* items: [{text, gap, on()}]; from: index; end(reason) */
async function play(items,from,o){stop();const me=now={end:o.end},live=()=>now===me;let i=from;
  const useOwn=OWN[o.voice]&&/^en/.test(o.lang)&&own();if(!useOwn&&!/^en/.test(o.lang)&&!device(o.lang.slice(0,2)).length){stop();return A.toast('This device has no voice for that language yet. The readers of the app speak English.',6000)}
  if(useOwn){try{ctx??=new AudioContext();ctx.resume();await load(o.voice,o.tick);if(!live())return}catch(e){console.warn(e);if(!live())return;A.toast('The reading voice could not start, so this device’s voice is reading');return dev()}
    o.ready?.();const q=[];let t=ctx.currentTime+.08,next=i;const slow=1.06*100/o.rate;
    const fill=()=>{while(live()&&q.length<4&&next<items.length){const it=items[next++],s=clean(it.text);if(!spoken(s))continue;pieces(s).forEach((p,k,a)=>q.push({it,first:!k,gap:k<a.length-1?.06:it.gap||.24,snd:ask({op:'say',text:p,slow:slow*(OWN[o.voice][5]||1),sid:OWN[o.voice][4],gain:OWN[o.voice][6]}).catch(()=>null)}))}};
    me.src=new Set();fill();while(live()&&q.length){const x=q.shift();fill();const d=await x.snd;if(!live())return;if(!d)continue;const b=ctx.createBuffer(1,d.a.length,d.rate);b.copyToChannel(d.a,0);const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);t=Math.max(t,ctx.currentTime+.03);s.start(t);me.src.add(s);const at=t;t+=b.duration+x.gap;
      if(x.first)setTimeout(()=>live()&&x.it.on(),Math.max(0,(at-ctx.currentTime)*1000));
      /* stay about two pieces ahead */
      while(live()&&t-ctx.currentTime>9)await new Promise(r=>setTimeout(r,250))}
    if(!live())return;await new Promise(r=>setTimeout(r,Math.max(0,(t-ctx.currentTime)*1000)));if(live())finish();return}
  return dev();
  function dev(){if(!synth){stop();return A.toast('This device has no reading voice')}o.ready?.();const l=o.lang.slice(0,2),v=synth.getVoices().find(v=>v.voiceURI===o.voice)||device(l)[0];const step=()=>{if(!live())return;const it=items[i++];if(!it)return finish();const s=clean(it.text);if(!spoken(s))return step();it.on();const u=me.u=new SpeechSynthesisUtterance(s);u.lang=v?.lang||o.lang;if(v)u.voice=v;u.rate=o.rate/100;u.onend=()=>setTimeout(step,(it.gap||.15)*500);u.onerror=()=>{if(live()){finish();A.toast('This device has no reading voice')}};synth.speak(u)};step()}
  function finish(){const e=me.end;now=null;e?.()}}
function stop(){if(!now)return;const m=now;now=null;w?.postMessage({op:'drop',before:n+1});m.src?.forEach(s=>{try{s.stop()}catch{}});synth?.cancel();m.end?.()}
return{OWN,size:v=>OWN[v][3],own,have,device,play,stop,playing:()=>!!now,score}}
