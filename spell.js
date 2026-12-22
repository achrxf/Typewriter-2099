/* Spelling, in a worker so that typing never waits. */
importScripts('vendor/nspell.js');let sp=null,lang='';
onmessage=async e=>{const{op,id,w,l}=e.data;try{
  if(op==='load'){if(l!==lang){sp=null;const r=await fetch(`vendor/spell-${l}.json`);if(!r.ok)throw 0;const[a,d]=await r.json();sp=self.nspell(a,d);lang=l}postMessage({op:'ready',l})}
  else if(op==='check'&&sp)postMessage({op:'checked',l:lang,r:w.map(x=>[x,sp.correct(x)||sp.correct(x.toLowerCase())&&x!==x.toLowerCase()])});
  else if(op==='suggest')postMessage({op:'suggested',id,r:sp?sp.suggest(w).slice(0,5):[]})}catch{postMessage({op:op==='suggest'?'suggested':'failed',id,r:[]})}};
