/* The reading voice, off the main thread: words to sounds (eSpeak NG), sounds to speech (Piper). Nothing leaves the device. */
import {phonemize} from './vendor/phonemizer.js';
import * as ort from './vendor/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths=new URL('./vendor/',self.location.href).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
let ses=null,cfg=null,lang='en-gb',chain=Promise.resolve();
async function sounds(t){let o='';const add=async w=>{const p=(await phonemize(w.trim().replace(/[’‘]/g,"'"),lang)).join(' ').trim();o+=(o&&!/\s$/.test(o)?' ':'')+p};
  for(const m of t.matchAll(/([^,.;:!?…—–“”"«»()\[\]]+)|([,.;:!?…—–“”"«»()\[\]]+)/g)){if(m[1]){if(/[\p{L}\p{N}]/u.test(m[1]))await add(m[1]);continue}const c=m[2],q=/[!?]/.exec(c)?.[0]||(/[.…]/.test(c)?'.':/[;:]/.exec(c)?.[0]||(/[,—–()]/.test(c)?',':''));if(q&&o&&!/[,.;:!?]$/.test(o))o+=q}
  return/[.!?]$/.test(o)?o:o.replace(/[,;:]$/,'')+'.'}
onmessage=e=>{chain=chain.then(()=>work(e.data)).catch(x=>postMessage({op:'error',id:e.data.id,m:String(x?.message||x)}))};
let dead=0;async function work(d){
  if(d.op==='load'){ses?.release?.();cfg=d.cfg;lang=d.lang;ses=await ort.InferenceSession.create(new Uint8Array(d.model),{executionProviders:['wasm']});postMessage({op:'ready',id:d.id})}
  if(d.op==='drop'){dead=d.before}
  if(d.op==='say'){if(d.id<dead)return;const p=await sounds(d.text),ids=[1,0];for(const c of p.normalize('NFD')){const q=cfg.ids[c];if(q)ids.push(...q,0)}ids.push(2);
    const o=await ses.run({...(d.sid===undefined?{}:{sid:new ort.Tensor('int64',BigInt64Array.from([BigInt(d.sid)]),[1])}),input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.from([BigInt(ids.length)]),[1]),scales:new ort.Tensor('float32',Float32Array.from([cfg.noise*.9,cfg.len*d.slow,cfg.noisew*.95]),[3])}),a=o[ses.outputNames[0]].data.slice();if(d.gain)for(let i=0;i<a.length;i++)a[i]=Math.max(-1,Math.min(1,a[i]*d.gain));postMessage({op:'said',id:d.id,a,rate:cfg.rate},[a.buffer])}}
