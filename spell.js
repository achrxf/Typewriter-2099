/* Spelling, in a worker so that typing never waits. */
importScripts('vendor/nspell.js');let sp=null,lang='';
const SHORT={im:"I'm",ive:"I've",id:"I'd",youre:"you're",youve:"you've",theyre:"they're",theyve:"they've",weve:"we've",thats:"that's",whats:"what's",hes:"he's",shes:"she's",theres:"there's",lets:"let's",whos:"who's",alot:'a lot',untill:'until'},cap=(w,s)=>/^[A-Z]/.test(w)?s[0].toUpperCase()+s.slice(1):s;
function first(w){const l=w.toLowerCase(),n=/^(do|does|did|is|are|was|were|has|have|had|could|would|should|must|ca|wo|ai)nt$/.exec(l);return SHORT[l]?[cap(w,SHORT[l])]:n?[cap(w,n[1]+"n't")]:[]}
onmessage=async e=>{const{op,id,w,l}=e.data;try{
  if(op==='load'){if(l!==lang){sp=null;const r=await fetch(`vendor/spell-${l}.json`);if(!r.ok)throw 0;const[a,d]=await r.json();sp=self.nspell(a,d);lang=l}postMessage({op:'ready',l})}
  else if(op==='check'&&sp)postMessage({op:'checked',l:lang,r:w.map(x=>[x,sp.correct(x)||sp.correct(x.toLowerCase())&&x!==x.toLowerCase()])});
  else if(op==='suggest')postMessage({op:'suggested',id,r:sp?[...new Set([...(lang.startsWith('en')?first(w):[]),...sp.suggest(w).filter(x=>!/^(bitch|shit|fuck|cunt|nigger|whore|slut)/i.test(x))])].slice(0,5):[]})}catch{postMessage({op:op==='suggest'?'suggested':'failed',id,r:[]})}};
