{
const $=i=>document.getElementById(i),root=document.documentElement,body=document.body,stage=$('stage'),ta=$('ta'),mirror=$('mirror');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,framed=self!==top;
const N=n=>Math.round(n).toLocaleString('en');

/* ---------- looks ---------- */
const LIGHT={ // page centre, page edge, ink, sheet, sheet 2, sheet ink, dim, line, lamp strength, dark
dusk:['Dusk','#a9abb8','#7e7f8d','#1a1921','#f1f0f3','#e3e2e8','#1e1d25','#62606e','#d0ced8',.84,0],
day:['Daylight','#f6f5f1','#dcdad4','#1f1d1a','#ffffff','#efeeea','#1f1d1a','#696660','#dddbd5',.62,0],
linen:['Linen','#d9cbb4','#ae9d84','#241b12','#f7f1e7','#eae0d0','#2a2118','#6f6150','#d9ccb8',.7,0],
fog:['Fog','#b9c4c2','#8b9997','#17201f','#f0f4f3','#e0e7e5','#1b2423','#5a6866','#cbd5d3',.76,0],
oxblood:['Oxblood','#43191f','#1d090d','#f0ddd2','#2a1216','#3b1b20','#f3e4da','#bb9b92','#55292f',.62,1],
midnight:['Midnight','#222735','#0d1018','#dfe2ec','#191d28','#272c3a','#e6e8f0','#979db0','#363c4d',.56,1]};
const LAMP={amber:['Amber','255,192,102'],candle:['Candle','255,146,62'],pearl:['Pearl','255,232,196'],moon:['Moon','176,205,255'],rose:['Rose','255,150,142'],none:['Off','255,192,102']};
const CASE={plum:['Plum','#77669a','#372c4d','#150f20','#4e3f6e'],graphite:['Graphite','#75777d','#2d2f34','#0e0f12','#34363c'],garnet:['Garnet','#a8404c','#561019','#22050a','#7c1a26'],brass:['Brass','#ecca86','#8f6a2b','#3a270a','#75541c'],bottle:['Bottle','#4d8576','#163f35','#061a15','#1d5346'],ivory:['Ivory','#ffffff','#d5cec0','#8b8272','#665d4d']};
const RAIL={steel:['Steel','#dfe6ee','#6f7f90','#1d2630'],brass:['Brass','#fbe5ae','#a37c39','#3e2a0c'],copper:['Copper','#f8cdb0','#a35c3b','#3c1a0d'],black:['Black','#8a8a90','#2c2c31','#08080a']};
const FONT={courier:['Courier','"Courier Prime","Courier New",monospace'],elite:['Worn typewriter','"Special Elite","Courier New",monospace'],plex:['Plain mono','"IBM Plex Mono",Consolas,monospace'],garamond:['Garamond','"EB Garamond",Georgia,serif'],literata:['Book serif','"Literata",Georgia,serif'],fell:['Old print','"IM Fell English",Georgia,serif']};
const DEF={light:'dusk',lamp:'amber',glow:100,cas:'plum',rail:'steel',font:'courier',size:20,cols:62,space:1.75,line:62,focus:'none',move:'head',para:'indent',curly:true,spell:false,quiet:true,room:'none',vol:35};
const STAT={idea:'Idea',draft:'Draft',revise:'Revising',done:'Done'};
const WATCH=['suddenly','just','very','really','seemed','began to','felt'];

/* ---------- the book ---------- */
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const words=t=>(t.match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}'’\-.]*/gu)||[]).length;
const chapter=o=>({id:String(o?.id||uid()),title:String(o?.title??'Chapter One'),part:String(o?.part||''),text:String(o?.text||'').replace(/\r\n?/g,'\n'),note:String(o?.note||''),status:STAT[o?.status]?o.status:'draft',pos:+o?.pos||0,versions:Array.isArray(o?.versions)?o.versions.filter(v=>typeof v?.text==='string').map(v=>({t:+v.t||0,text:v.text,by:v.by==='you'?'you':'auto'})):[]});
const cardOf=o=>({id:String(o?.id||uid()),name:String(o?.name||''),text:String(o?.text||'')});
function clean(o){
  const s={...DEF};for(const k in DEF)if(typeof o?.set?.[k]===typeof DEF[k])s[k]=o.set[k];
  for(const [k,m] of [['light',LIGHT],['lamp',LAMP],['cas',CASE],['rail',RAIL],['font',FONT]])if(!Object.hasOwn(m,s[k]))s[k]=DEF[k];
  const list=a=>Array.isArray(a)?a:[],ch=list(o?.chapters).map(chapter);if(!ch.length)ch.push(chapter());
  const days={};for(const k in o?.days||{})if(/^\d{4}-\d\d-\d\d$/.test(k)&&+o.days[k])days[k]=+o.days[k];
  return{v:2,saved:+o?.saved||0,title:String(o?.title||'Untitled'),author:String(o?.author||''),lang:/^[a-z]{2}$/.test(o?.lang)?o.lang:'en',chapters:ch,cur:clamp(o?.cur|0,0,ch.length-1),bin:list(o?.bin).map(chapter),
    people:list(o?.people).map(cardOf),places:list(o?.places).map(cardOf),ideas:list(o?.ideas).map(cardOf),offcuts:list(o?.offcuts).map(cardOf),
    goal:Math.max(0,+(o?.goal??500)||0),target:Math.max(0,+o?.target||0),due:/^\d{4}-\d\d-\d\d$/.test(o?.due)?o.due:'',days,day:typeof o?.day?.start==='number'?o.day:null,watch:Array.isArray(o?.watch)?o.watch.map(String):[...WATCH],set:s}}
let B=clean(null);const cur=()=>B.chapters[B.cur],S=()=>B.set;
const wc=new Map(),cw=c=>{const m=wc.get(c.id);if(m&&m.t===c.text)return m.n;const n=words(c.text);wc.set(c.id,{t:c.text,n});return n};
const total=()=>B.chapters.reduce((a,c)=>a+cw(c),0);
const joinParas=ps=>ps.map((p,i)=>B.set.para==='blank'?(i?'\n\n':'')+p:(i?'\n':'')+(B.set.para==='indent'&&i&&p!=='#'&&ps[i-1]!=='#'?'    ':'')+p).join('');

/* ---------- saving ---------- */
let dbp;const db=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('typewriter2099',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('kv',m),r=f(t.objectStore('kv'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const get=k=>tx('readonly',s=>s.get(k)),put=(k,v)=>tx('readwrite',s=>s.put(v,k));
const JR='typewriter2099.last';let st=0,dirty=false,resting=false,failed=false,ready=false;
function save(){if(resting||!ready)return;dirty=true;clearTimeout(st);st=setTimeout(flush,400)}
async function flush(){clearTimeout(st);if(!dirty||resting)return;dirty=false;B.saved=Date.now();
  try{await put('book',B);failed=false;try{localStorage.removeItem(JR)}catch{}folderSoon()}catch{dirty=true;if(!failed)toast('This browser is not saving. Export your book from the Menu now.',12000);failed=true}}
function journal(){if(!dirty||resting)return;try{localStorage.setItem(JR,JSON.stringify({id:cur().id,text:cur().text,t:Date.now()}))}catch{}flush()}
addEventListener('pagehide',journal);document.addEventListener('visibilitychange',()=>document.hidden&&journal());
let tt=0;function toast(m,ms=3400){$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,ms)}
function version(c,by){const t=c.text;if(!t.trim()||c.versions[0]?.text===t)return false;c.versions.unshift({t:Date.now(),text:t,by});let a=0;c.versions=c.versions.filter(v=>v.by==='you'||++a<=15);return true}

/* a copy in a folder on the computer (Chrome and Edge) */
let folder=null,fstate='none',ft=0;const canFolder=!!self.showDirectoryPicker&&!framed;
const fileName=x=>(B.title.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'Book')+x;
function folderSoon(){if(folder){clearTimeout(ft);ft=setTimeout(folderWrite,4000)}}
async function folderOk(ask){if(!folder)return false;const o={mode:'readwrite'};let p=await(folder.queryPermission?.(o)??'granted');if(p!=='granted'&&ask)p=await folder.requestPermission(o);fstate=p==='granted'?'on':'ask';return p==='granted'}
async function folderWrite(){clearTimeout(ft);try{if(!await folderOk())return;
    const w=async(n,d)=>{const h=await folder.getFileHandle(n,{create:true}),s=await h.createWritable();await s.write(d);await s.close()};
    const main=fileName('.json'),old=await folder.getFileHandle(main).then(h=>h.getFile()).catch(()=>null);
    if(old?.size){const dn=fileName(' '+day()+'.json');if(!await folder.getFileHandle(dn).catch(()=>null))await w(dn,await old.text())}
    await w(main,JSON.stringify(B));await w(fileName('.md'),Files.md(B));fstate='on'}catch{fstate='ask'}}
async function pickFolder(){try{folder=await showDirectoryPicker({mode:'readwrite',id:'book'});await put('folder',folder);await folderOk(true);await folderWrite();toast(fstate==='on'?'Your book now saves to that folder too':'The folder could not be written')}catch(e){if(e?.name!=='AbortError')toast('That folder could not be used')}if(panelR==='files')sheets.files()}

/* ---------- the page: a textarea with a drawn copy beneath it ---------- */
let lines=[],nodes=[],geo={lh:35,tw:600},peek=0,caret={x:0,y:0,p:0,k:0},freshAt=-1,drag=false,mark=null,slim=false;
function runs(i){
  const t=lines[i],iv=[];
  const add=(re,f)=>{re.lastIndex=0;for(const m of t.matchAll(re))f(m,m.index,m.index+m[0].length)};
  add(/\*(?!\s)([^*\n]*[^*\s])\*/g,(m,a,b)=>iv.push([a,a+1,'mk'],[a+1,b-1,'it'],[b-1,b,'mk']));
  add(/\[[^\]\n]*\]|\bTK\b/g,(m,a,b)=>iv.push([a,b,'tk']));
  if(mark)add(mark.re,(m,a,b)=>b>a&&iv.push([a,b,mark.c]));
  if(i===caret.p){if(freshAt>=0)iv.push([freshAt,freshAt+1,'new']);
    if(S().focus==='sentence'){const [a,b]=sentence(t,caret.k);if(a)iv.push([0,a,'off']);if(b<t.length)iv.push([b,t.length,'off'])}}
  if(!iv.length)return null;
  const cuts=[...new Set([0,t.length,...iv.flatMap(v=>[v[0],v[1]])])].filter(x=>x>=0&&x<=t.length).sort((a,b)=>a-b),out=[];
  for(let j=0;j<cuts.length-1;j++){const a=cuts[j],b=cuts[j+1];out.push([t.slice(a,b),[...new Set(iv.filter(v=>v[0]<=a&&v[1]>=b).map(v=>v[2]))].join(' ')])}
  return out}
function sentence(t,k){let a=0;for(const m of t.matchAll(/[.!?…]+["”’')\]]*\s+/g)){const e=m.index+m[0].length;if(e<=k&&e<t.length)a=e;else if(e>k)return[a,e]}return[a,t.length]}
function draw(i){const n=nodes[i];if(!n)return;const t=lines[i];n.className=(Files.BRK.test(t)?'brk':'')+(i===caret.p?' cur':'');
  if(!t){n.textContent='\u200b';return}const r=runs(i);if(!r){n.textContent=t;return}
  n.replaceChildren(...r.map(([s,c])=>{if(!c)return document.createTextNode(s);const e=document.createElement('span');e.className=c;e.textContent=s;return e}))}
const drawAll=()=>{for(let i=0;i<nodes.length;i++)draw(i)};
function sync(){
  const nx=ta.value.split('\n'),o=lines;let a=0,b=0;
  while(a<nx.length&&a<o.length&&nx[a]===o[a])a++;
  while(b<nx.length-a&&b<o.length-a&&nx[nx.length-1-b]===o[o.length-1-b])b++;
  const del=o.length-a-b,ins=nx.length-a-b,same=Math.min(del,ins);lines=nx;
  for(let i=same;i<del;i++)nodes[a+i].remove();
  const add=Array.from({length:ins-same},()=>document.createElement('div'));
  const f=document.createDocumentFragment();f.append(...add);mirror.insertBefore(f,nodes[a+del]||null);nodes.splice(a+same,del-same,...add);
  for(let i=0;i<ins;i++)draw(a+i)}
function at(pos){let p=0,s=0;while(p<lines.length-1&&s+lines[p].length<pos){s+=lines[p].length+1;p++}return{p,k:pos-s}}
function rect(n,k){let c=0;for(const x of n.childNodes){const t=x.nodeType===3?x:x.firstChild,l=t.length;if(k<c+l){const r=document.createRange();r.setStart(t,k-c);r.setEnd(t,k-c+1);const q=r.getClientRects();return q[q.length-1]}c+=l}}
function locate(redraw){
  const back=ta.selectionDirection==='backward',pos=back?ta.selectionStart:ta.selectionEnd,w=at(pos),old=caret.p,moved=w.p!==old;
  caret.p=w.p;caret.k=w.k;if(moved&&nodes[old])draw(old);if(moved||redraw||S().focus==='sentence')draw(w.p);
  const n=nodes[w.p],o=mirror.getBoundingClientRect(),len=lines[w.p].length,lh=geo.lh,row=r=>Math.round((r.top+r.height/2-o.top)/lh-.5);
  let x=0,y=Math.round(n.offsetTop/lh);
  if(len){const a=rect(n,Math.max(0,w.k-1));if(a){x=(w.k?a.right:a.left)-o.left;y=row(a)}if(w.k&&w.k<len){const b=rect(n,w.k);if(b&&row(b)>y){x=b.left-o.left;y=row(b)}}}
  caret.x=clamp(x,0,geo.tw);caret.y=y*lh;
  slim=!!ta.value.slice(pos).trim()||ta.selectionStart!==ta.selectionEnd;stage.classList.toggle('slim',slim);$('hint').hidden=!!ta.value}
const ctx=document.createElement('canvas').getContext('2d');
function measure(){
  const s=S(),W=innerWidth,H=Math.round(self.visualViewport?.height||innerHeight),fs=s.size,lh=Math.round(fs*s.space);
  stage.style.height=H+'px';root.style.setProperty('--fs',fs+'px');root.style.setProperty('--lh',lh+'px');
  ctx.font=`${fs}px ${FONT[s.font][1]}`;const ch=ctx.measureText('she sat by the window and waited for it').width/39;
  const wide=W>1080,L=wide&&!$('left').hidden?400:0,R=wide&&!$('right').hidden?400:0,av=W-L-R,tw=Math.floor(Math.min(s.cols*ch,av-(W<700?44:110)));
  geo={W,H,lh,fs,ch,tw,mid:L+av/2,line:Math.round(H*(W<760?Math.min(s.line,56):s.line)/100-lh/2)};
  $('mover').style.width=tw+'px';$('caret').style.height=Math.round(fs*1.15)+'px'}
const tr=(e,x,y)=>e.style.transform=`translate3d(${Math.round(x*10)/10}px,${Math.round(y)}px,0)`;
function place(ms=80){
  const g=geo,s=S();root.style.setProperty('--t',(calm?0:ms)+'ms');
  const max=Math.max(0,mirror.offsetHeight-g.lh);peek=clamp(peek,-caret.y,max-caret.y);
  const px=s.move==='paper'?g.mid-caret.x:g.mid-g.tw/2,y=g.line-caret.y-peek,ry=g.line+g.lh/2+g.fs*.5+(slim?3:33);
  tr($('mover'),px,y);tr($('hint'),px+g.ch*2,g.line);tr($('rail'),0,ry);
  const hx=px+caret.x+(slim?0:g.ch/2);tr($('head'),hx,ry);tr($('lamp'),hx,ry-6);
  $('caret').style.top=g.line+g.lh/2-g.fs*.58-ry+'px';stage.classList.toggle('peek',Math.abs(peek)>g.lh*.6);
  const a=g.line+g.lh,m=Math.abs(peek)>1?'linear-gradient(#0000 34px,#000 120px)':`linear-gradient(#0000 34px,#000 ${Math.min(170,g.line)}px ${a}px,#000a ${a+6}px)`;$('win').style.maskImage=$('win').style.webkitMaskImage=m;hidePill()}
const settle=(ms=0)=>{measure();if(nodes.length){locate(false);place(ms)}};

/* ---------- typing ---------- */
const type=s=>document.execCommand('insertText',false,s);
function strike(){if(calm||slim||!$('bar').animate)return;const up=-(33+geo.fs*.1);
  $('bar').animate([{transform:'none',opacity:1},{transform:`translateY(${up}px)`,opacity:.55,offset:.3},{transform:`translateY(${up*.9}px)`,opacity:.4,offset:.42},{transform:'none',opacity:1}],{duration:125,easing:'ease-out'});
  $('puck').animate([{transform:'none'},{transform:'translateY(1.5px)',offset:.35},{transform:'none'}],{duration:130})}
let skip=false;
ta.addEventListener('beforeinput',e=>{
  if(skip||e.isComposing)return;const a=ta.selectionStart,b=ta.selectionEnd,pre=ta.value.slice(Math.max(0,a-5),a),t=e.inputType,s=S();
  const go=x=>{e.preventDefault();skip=true;try{type(x)}finally{skip=false}};
  if(t==='insertLineBreak'||t==='insertParagraph'){if(s.para==='indent')go('\n    ');else if(s.para==='blank'&&!/\n$/.test(pre))go('\n\n')}
  else if(t==='deleteContentBackward'&&a===b&&/\n {4}$/.test(pre)){e.preventDefault();ta.setSelectionRange(a-5,a);skip=true;document.execCommand('delete');skip=false}
  else if(t==='insertText'&&s.curly){const p=pre.slice(-1),open=!p||/[\s(\[“‘—*]/.test(p);
    if(e.data==='"')go(open?'“':'”');else if(e.data==="'")go(open?'‘':'’');
    else if(e.data==='-'&&p==='-'&&a===b){ta.setSelectionRange(a-1,a);go('—')}else if(e.data==='.'&&/\.\.$/.test(pre)&&a===b){ta.setSelectionRange(a-2,a);go('…')}}});
ta.addEventListener('input',e=>{
  if(resting)return;const c=cur(),t=e.inputType||'',old=caret.y,typed=/^insert(Text|CompositionText|FromComposition)$/.test(t);
  if(c._d!==day()){Object.defineProperty(c,'_d',{value:day(),writable:true,enumerable:false,configurable:true});const last=c.versions[0];if(!last||day(new Date(last.t))!==day())version(c,'auto')}
  c.text=ta.value;peek=0;freshAt=-1;sync();
  if(typed&&!/\n/.test(e.data||'')){freshAt=at(ta.selectionEnd).k-1}
  locate(true);place(caret.y!==old?240:75);if(typed||/Line|Para/.test(t))strike();
  count();save();hush();wakeLamp()});
ta.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){e.preventDefault();type('    ')}});
document.addEventListener('selectionchange',()=>{if(document.activeElement!==ta||drag)return;const{x,y}=caret,w=slim;freshAt=-1;locate(false);if(x!==caret.x||y!==caret.y||w!==slim){peek=0;place(150)}});
ta.addEventListener('pointerdown',()=>{drag=true;hidePill()});
addEventListener('pointerup',e=>{if(!drag)return;drag=false;setTimeout(()=>{const y=caret.y;locate(false);const sel=ta.selectionStart!==ta.selectionEnd;peek=sel?peek+y-caret.y:0;place(220);if(sel){$('pill').hidden=false;$('pill').style.left=clamp(e.clientX,150,innerWidth-150)+'px';$('pill').style.top=Math.max(58,e.clientY-geo.lh*.9)+'px'}},0)});
addEventListener('pointercancel',()=>drag=false);const hidePill=()=>$('pill').hidden=true;
stage.addEventListener('wheel',e=>{if(e.ctrlKey)return;peek+=e.deltaY*(e.deltaMode===1?geo.lh:1)*.8;place(70)},{passive:true});
let ty=null;stage.addEventListener('touchstart',e=>ty=e.touches[0].clientY,{passive:true});stage.addEventListener('touchmove',e=>{const y=e.touches[0].clientY;if(ty!==null&&Math.abs(ty-y)>1){peek+=ty-y;place(0)}ty=y},{passive:true});
stage.addEventListener('click',e=>{if(e.target!==ta)focus()});const focus=()=>ta.focus({preventScroll:true});
let ht=0,it=0;const hush=()=>{if(!S().quiet)return;clearTimeout(ht);ht=setTimeout(()=>{if($('left').hidden&&$('right').hidden)body.classList.add('quiet')},700)},wake=()=>{clearTimeout(ht);body.classList.remove('quiet')};
const wakeLamp=()=>{stage.classList.remove('idle');clearTimeout(it);it=setTimeout(()=>stage.classList.add('idle'),6000)};
let mx=0,my=0;addEventListener('pointermove',e=>{if(Math.abs(e.clientX-mx)+Math.abs(e.clientY-my)>6)wake();mx=e.clientX;my=e.clientY});addEventListener('pointerdown',wake);
function italic(){const a=ta.selectionStart,b=ta.selectionEnd,t=ta.value.slice(a,b);if(a===b){type('**');ta.setSelectionRange(a+1,a+1);return}
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(t);if(/^\*.+\*$/.test(m[2]))type(m[1]+m[2].slice(1,-1)+m[3]);else type(m[1]+m[2].split('\n').map(l=>l.replace(/^(\s*)(.*?)(\s*)$/,(x,p,q,r)=>q?`${p}*${q}*${r}`:x)).join('\n')+m[3])}
function sceneBreak(){const a=ta.selectionStart,pre=ta.value.slice(0,a);const need=/\S[^\n]*$/.test(pre)?'\n':'';if(!need&&/\n {1,4}$/.test(pre))ta.setSelectionRange(pre.lastIndexOf('\n')+1,a);type(need+'#\n')}
function offcut(){const a=ta.selectionStart,b=ta.selectionEnd,t=ta.value.slice(a,b).trim();if(!t)return toast('Select the passage first');B.offcuts.unshift({id:uid(),name:'From '+cur().title,text:t});skip=true;document.execCommand('delete');skip=false;save();if(panelR==='notes')sheets.notes();toast('Moved to offcuts, in Notes')}

/* ---------- counting ---------- */
function count(){const t=total(),d=day();if(B.day?.d!==d){B.day={d,start:t};save()}
  const n=Math.max(0,t-B.day.start);if(n)B.days[d]=n;else delete B.days[d];
  $('tCount').textContent=B.goal?`${N(n)} of ${N(B.goal)} today`:`${N(cw(cur()))} words`;$('fill').style.width=B.goal?clamp(n/B.goal*100,0,100)+'%':0;const l=document.querySelector('.ch.on>button small');if(l&&+l.closest('.ch').dataset.i===B.cur)l.textContent=`${N(cw(cur()))} · ${STAT[cur().status]}`}
const still=f=>{count();const a=total();f();B.day.start+=total()-a;count()}; // changes that are not today's writing
let sp=null;function sprint(m){clearInterval(sp?.i);if(!m){sp=null;$('sprintbar').style.width=0;return}sp={end:Date.now()+m*6e4,m,start:total()};const f=()=>{const l=sp.end-Date.now();$('sprintbar').style.width=clamp(100-l/(sp.m*600),0,100)+'%';if(l<=0){const w=Math.max(0,total()-sp.start);toast(`${sp.m} minutes done, ${N(w)} words. Rest your hands.`,9000);sprint(0);if(panelR==='progress')sheets.progress()}};sp.i=setInterval(f,1000);f()}

/* ---------- chapters ---------- */
function open(i,sel,keep){
  cur().pos=ta.selectionEnd;B.cur=clamp(i,0,B.chapters.length-1);const c=cur();ta.value=c.text;lines=[];nodes=[];mirror.replaceChildren();freshAt=-1;peek=0;caret.p=0;sync();
  const p=sel??[Math.min(c.pos||c.text.length,c.text.length)];ta.setSelectionRange(p[0],p[1]??p[0]);locate(true);place(0);$('tChap').textContent=c.title||'Untitled';ta.lang=B.lang;count();if(!$('left').hidden)sheets.book();if(panelR==='review')sheets.review();else if(panelR==='notes'&&tab.notes==='chapter')sheets.notes();if(!keep)focus();save()}
function jump(i,a,b){if(i===B.cur){focus();ta.setSelectionRange(a,b??a);freshAt=-1;locate(true);peek=0;place(260)}else open(i,[a,b])}
const NUM='One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty'.split(' ');
const nextTitle=()=>{const n=B.chapters.filter(c=>/^chapter /i.test(c.title)).length;return'Chapter '+(NUM[n]||n+1)};
function newChapter(split){const c=cur();let text='';if(split){const a=ta.selectionStart;version(c,'auto');text=c.text.slice(a).replace(/^\s+/,'');c.text=c.text.slice(0,a).trimEnd()}B.chapters.splice(split?B.cur+1:B.chapters.length,0,chapter({title:nextTitle(),text}));open(split?B.cur+1:B.chapters.length-1,[0])}
function move(from,to){if(to<0||to>=B.chapters.length||from===to)return;const id=cur().id;B.chapters.splice(to,0,B.chapters.splice(from,1)[0]);B.cur=B.chapters.findIndex(c=>c.id===id);save();sheets.book()}
function removeCh(){still(()=>{B.bin.unshift(B.chapters.splice(B.cur,1)[0]);if(!B.chapters.length)B.chapters.push(chapter())});const i=Math.min(B.cur,B.chapters.length-1);B.cur=i;ta.setSelectionRange(0,0);const c=cur(),p=c.pos;open(i,[Math.min(p||0,c.text.length)],true);toast('Moved to Removed chapters')}

/* ---------- sheets ---------- */
let panelR='';const tab={notes:'chapter',review:'loose'};let find={q:'',r:'',w:false},verOpen=false;
const head=t=>`<header><h2>${t}</h2><button class="close" data-act="close" aria-label="Close">×</button></header>`;
const seg=(name,on,o)=>`<div class="seg">${Object.entries(o).map(([k,v])=>`<button data-act="tab" data-t="${name}" data-v="${k}" aria-pressed="${k===on}">${v}</button>`).join('')}</div>`;
const ago=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const fill=(el,h)=>{const y=el.scrollTop;el.innerHTML=h;el.scrollTop=y};
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const phrase=(q,w)=>new RegExp((w?'(?<![\\p{L}\\p{N}])':'')+esc(q).replace(/['’‘]/g,"['’‘]").replace(/["“”]/g,'["“”]')+(w?'(?![\\p{L}\\p{N}])':''),'giu');
const hits=(t,re)=>[...t.matchAll(re)].filter(m=>m[0]).map(m=>[m.index,m.index+m[0].length]);
const bit=(t,a,b)=>`${E(t.slice(Math.max(0,a-28),a)).replace(/\n/g,' ')}<b>${E(t.slice(a,b))}</b>${E(t.slice(b,b+40)).replace(/\n/g,' ')}`;
const row=(i,a,b,h,r='')=>`<button class="it-row" data-act="jump" data-i="${i}" data-a="${a}" data-b="${b}"><span>${h}</span>${r?`<small>${r}</small>`:''}</button>`;
const COMMON=new Set('about above after again against almost along already always among another around because been before began behind being below between could didn does doing down each even every from hand have having herself himself into itself just know like looked made make many might more most much must myself never nothing once only other over right said same seemed should since some something still such than that their them themselves then there these they thing things think this those though through told took toward towards turned under until upon very want well went were what when where which while whom whose will with without would your yours yourself went back came come'.split(' '));
function echoes(t){const seen=new Map(),out=new Map();let i=0;for(const m of t.matchAll(/[\p{L}][\p{L}’']*/gu)){i++;const w=m[0].toLowerCase();if(w.length<5||COMMON.has(w)||(m[0]!==w&&!/(^|[.!?…”"\n]\s*)$/.test(t.slice(Math.max(0,m.index-4),m.index))))continue;const p=seen.get(w);if(p&&i-p.i<=45){const o=out.get(w)||{n:1,at:m.index};o.n++;out.set(w,o)}seen.set(w,{i})}return[...out].sort((a,b)=>b[1].n-a[1].n)}
function setMark(m){const a=mark&&mark.re.source+mark.c,b=m&&m.re.source+m.c;mark=m;if(a!==b)drawAll()}
function watching(){const x=cur().text,L=B.watch.map(w=>w.trim()).filter(Boolean);setMark(L.length?{re:new RegExp(L.map(w=>phrase(w,true).source).join('|'),'giu'),c:'w'}:null);
  $('wl').innerHTML=L.map(w=>{const re=phrase(w,true),n=hits(x,re).length,all=B.chapters.reduce((n,c)=>n+hits(c.text,re).length,0);return`<button class="it-row" data-act="cycle" data-w="${E(w)}"><span>${E(w)}</span><small>${n} here, ${all} in the book</small></button>`}).join('')}
function planText(){if(!B.target)return'';const left=Math.max(0,B.target-total());let p=`<p>${N(left)} words to go.`;if(B.due&&left){const dd=Math.ceil((new Date(B.due+'T23:59')-new Date())/864e5);p+=dd>0?` That is ${N(Math.ceil(left/dd))} a day to finish on time.`:' The date has passed.'}return p+'</p>'}
const sheets={
book(){fill($('left'),head('Chapters')+`<label class="f"><span>Book title</span><input type="text" id="fTitle" value="${E(B.title)}"></label>`+B.chapters.map((c,i)=>{const on=i===B.cur;return(c.part?`<p class="part">${E(c.part)}</p>`:'')+`<div class="ch ${on?'on':''}" draggable="${!on}" data-i="${i}"><button data-act="open" data-i="${i}"><span>${E(c.title||'Untitled')}</span><small>${N(cw(c))} · ${STAT[c.status]}</small></button>${on?`<div class="in"><label class="f"><span>Title</span><input type="text" id="fCh" value="${E(c.title)}"></label><label class="f"><span>What happens here</span><textarea id="fNote">${E(c.note)}</textarea></label><div class="two"><label class="f"><span>Stage</span><select id="fStat">${Object.entries(STAT).map(([k,v])=>`<option value="${k}" ${k===c.status?'selected':''}>${v}</option>`).join('')}</select></label><label class="f"><span>Begins a part</span><input type="text" id="fPart" value="${E(c.part)}" placeholder="Part One"></label></div><div class="acts"><button class="b" data-act="up" ${i?'':'disabled'}>Move up</button><button class="b" data-act="down" ${i<B.chapters.length-1?'':'disabled'}>Move down</button><button class="b" data-act="versions">Versions</button><button class="b" data-act="rm">Remove</button></div></div>`:''}</div>`}).join('')+`<div class="acts"><button class="b main" data-act="new">New chapter</button><button class="b" data-act="files">Export and backup</button></div>`+(B.bin.length?`<h3>Removed chapters</h3>`+B.bin.map((c,i)=>`<button class="it-row" data-act="unbin" data-i="${i}"><span>${E(c.title||'Untitled')}</span><small>Restore</small></button>`).join(''):''))},
notes(){const t=tab.notes,k={people:'people',places:'places',ideas:'ideas',offcuts:'offcuts'}[t];let h=head('Notes')+seg('notes',t,{chapter:'Chapter',people:'People',places:'Places',ideas:'Ideas',offcuts:'Offcuts'});
  if(t==='chapter')h+=`<label class="f"><span>${E(cur().title)}: what happens here</span><textarea id="fNote" style="min-height:46vh">${E(cur().note)}</textarea></label>`;
  else{if(t==='offcuts')h+=`<p class="note">Passages you cut but may want back. Select text on the page and choose Move to offcuts.</p>`;else h+=`<div class="acts"><button class="b main" data-act="card" data-k="${k}">${{people:'New person',places:'New place',ideas:'New idea'}[k]}</button></div>`;
    h+=B[k].map(c=>{let where='';if(k!=='offcuts'&&k!=='ideas'&&c.name.trim()){const re=phrase(c.name.trim(),true),n=B.chapters.filter(x=>x.text.search(re)>=0).length;where=n?`In ${n} chapter${n>1?'s':''}`:'Not in the text yet'}return`<div class="card" data-k="${k}" data-id="${c.id}"><input type="text" data-f="name" value="${E(c.name)}" placeholder="Name" aria-label="Name"><textarea data-f="text" aria-label="Notes">${E(c.text)}</textarea><footer><span>${where}</span><span>${k==='offcuts'?`<button class="lnk" data-act="back" data-id="${c.id}">Put back at the cursor</button> `:''}<button class="lnk" data-act="uncard" data-k="${k}" data-id="${c.id}">Delete</button></span></footer></div>`}).join('')}
  fill($('right'),h)},
review(){const t=tab.review,c=cur(),x=c.text;let h=head('Review')+seg('review',t,{loose:'Loose ends',watch:'Watch',echo:'Echoes',rhythm:'Rhythm'});
  if(t==='loose'){setMark(null);const l=B.chapters.flatMap((c,i)=>hits(c.text,/\[[^\]\n]*\]|\bTK\b/g).map(([a,b])=>row(i,a,b,E(c.text.slice(a,b)),E(c.title))));h+=`<p class="note">Stuck on a detail? Type it in [square brackets], or TK, and keep going. Every one is collected here.</p>`+(l.join('')||'<p>No loose ends.</p>')}
  if(t==='watch')h+=`<p class="note">Words and phrases you lean on too much. They are underlined on the page while this is open.</p><div id="wl"></div><label class="f"><span>Your list, one per line</span><textarea id="fWatch">${E(B.watch.join('\n'))}</textarea></label>`;
  if(t==='echo'){const l=echoes(x);setMark(l.length?{re:new RegExp('(?<![\\p{L}])(?:'+l.map(e=>esc(e[0])).join('|')+')(?![\\p{L}])','giu'),c:'echo'}:null);h+=`<p class="note">The same word again within a few lines. Often fine, sometimes a slip.</p>`+(l.slice(0,60).map(([w,o])=>row(B.cur,o.at,o.at+w.length,E(w),o.n+' close together')).join('')||'<p>Nothing repeats too closely.</p>')}
  if(t==='rhythm'){setMark(null);const s=[];let k=0;for(const m of x.matchAll(/[^.!?…\n]+(?:[.!?…]+["”’')\]*]*|(?=\n)|$)/g)){const n=words(m[0]);if(n)s.push([m.index+(m[0].length-m[0].trimStart().length),m.index+m[0].length,n])}const av=s.length?s.reduce((a,b)=>a+b[2],0)/s.length:0;
    h+=`<p class="note">One bar for each sentence, as tall as it is long. A flat row means every sentence runs the same length.</p><div class="two"><div><div class="big">${av.toFixed(0)}</div>words in an average sentence</div><div><div class="big">${s.length?Math.max(...s.map(v=>v[2])):0}</div>in the longest</div></div><h3>${E(c.title)}</h3><div id="rhythm">${s.slice(0,1500).map(([a,b,n])=>`<button data-act="jump" data-i="${B.cur}" data-a="${a}" data-b="${b}" title="${n} words" aria-label="${n} words" style="height:${clamp(n*1.8,3,110)}px"></button>`).join('')}</div>`}
  fill($('right'),h);if(t==='watch')watching()},
progress(){const n=B.days[day()]||0,t=total(),D=[];for(let i=29;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);D.push([day(d),B.days[day(d)]||0])}const mx=Math.max(B.goal,1,...D.map(d=>d[1]));let k=0;for(let i=D[29][1]?0:1;;i++){const d=new Date();d.setDate(d.getDate()-i);if(B.days[day(d)])k++;else break}
  fill($('right'),head('Progress')+`<div class="two"><div><div class="big">${N(n)}</div>words today</div><div><div class="big">${N(t)}</div>in the book</div></div><div id="days" role="img" aria-label="Words a day over the last 30 days">${D.map(([d,v])=>`<i class="${B.goal&&v>=B.goal?'met':''}" style="height:${v/mx*100}%" title="${d}: ${N(v)} words"></i>`).join('')}</div><p class="note">Last 30 days. ${k?`You have written ${k} day${k>1?'s':''} in a row.`:'Write today to start a run.'}</p><h3>Writing sprint</h3>${sp?`<p>${Math.max(1,Math.ceil((sp.end-Date.now())/6e4))} minutes left. The rail lights up as time passes.</p><div class="acts"><button class="b" data-act="sprint" data-m="0">Stop</button></div>`:`<div class="acts">${[10,25,45].map(m=>`<button class="b" data-act="sprint" data-m="${m}">${m} minutes</button>`).join('')}</div>`}<h3>Goals</h3><label class="f"><span>Words a day</span><input type="number" id="fGoal" min="0" step="50" value="${B.goal}"></label><div class="two"><label class="f"><span>Book length</span><input type="number" id="fTarget" min="0" step="1000" value="${B.target||''}" placeholder="90000"></label><label class="f"><span>Finish by</span><input type="date" id="fDue" value="${B.due}"></label></div><div id="plan">${planText()}</div>`)},
desk(){const s=S(),sw=(k,m,c,sm)=>`<div class="sws ${sm?'sm':''}">${Object.entries(m).map(([i,v])=>`<button data-act="set" data-k="${k}" data-v="${i}" aria-pressed="${s[k]===i}"><i style="background:${c(v,i)}"></i>${v[0]}</button>`).join('')}</div>`,rg=(k,l,a,b,u,p=1)=>`<label class="f"><span>${l}<output>${s[k]}${u}</output></span><input type="range" id="d-${k}" data-k="${k}" data-u="${u}" min="${a}" max="${b}" step="${p}" value="${s[k]}"></label>`,sl=(k,l,o)=>`<label class="f"><span>${l}</span><select id="d-${k}" data-k="${k}">${Object.entries(o).map(([i,v])=>`<option value="${i}" ${s[k]===i?'selected':''}>${Array.isArray(v)?v[0]:v}</option>`).join('')}</select></label>`,ck=(k,l)=>`<label class="chk"><input type="checkbox" id="d-${k}" data-k="${k}" ${s[k]?'checked':''}>${l}</label>`;
  fill($('right'),head('Desk')+`<h3 style="margin-top:4px">Page</h3>`+sw('light',LIGHT,v=>`linear-gradient(#0000 74%,#c8d0d8 75% 78%,#0000 79%),radial-gradient(ellipse 48% 78% at 50% 76%,rgba(${LAMP[s.lamp][1]},${s.lamp==='none'?0:v[9]}),rgba(${LAMP[s.lamp][1]},0)),linear-gradient(${v[1]},${v[2]})`)+`<h3>Lamp</h3>`+sw('lamp',LAMP,(v,i)=>i==='none'?'#26252c':`radial-gradient(circle at 50% 120%,#fff6dc,rgb(${v[1]}) 60%)`,1)+rg('glow','Brightness',20,130,'%')+`<h3>Carriage</h3>`+sw('cas',CASE,v=>`linear-gradient(${v[1]},${v[2]} 45%,${v[3]})`,1)+`<h3>Rail</h3>`+sw('rail',RAIL,v=>`linear-gradient(${v[3]},${v[2]} 20%,${v[1]} 45%,${v[3]})`,1)+`<h3>Type</h3>`+sl('font','Typeface',FONT)+rg('size','Size',15,34,'')+rg('cols','Line length',40,84,' letters')+rg('space','Line spacing',1.5,2.4,'',.05)+`<h3>Writing</h3>`+sl('focus','Dim the rest of the page',{none:'Never',sentence:'All but this sentence',paragraph:'All but this paragraph'})+sl('para','New paragraph',{indent:'Indented, like a novel',blank:'Blank line between',plain:'Just a new line'})+sl('move','As you type',{head:'The carriage moves',paper:'The paper moves'})+rg('line','Where the line sits',35,78,'%')+ck('curly','Curly quotes, long dashes and ellipses')+ck('spell','Underline spelling')+ck('quiet','Hide everything while I type')+`<h3>Room</h3>`+sl('room','Background sound',{none:'Silence',rain:'Rain',fire:'Fireplace',wind:'Wind'})+rg('vol','Volume',0,100,'%')+`<div class="acts"><button class="b" data-act="reset">Reset the desk</button></div>`)},
find(){const re=find.q?phrase(find.q,find.w):null;setMark(re?{re,c:'hit'}:null);let n=0;const l=re?B.chapters.flatMap((c,i)=>hits(c.text,re).map(([a,b])=>++n<=200?row(i,a,b,bit(c.text,a,b),E(c.title)):'')).join(''):'';
  if(!$('fq'))$('right').innerHTML=head('Find')+`<label class="f"><span>Find in the whole book</span><input type="text" id="fq" value="${E(find.q)}"></label><label class="chk"><input type="checkbox" id="fw" ${find.w?'checked':''}>Whole words only</label><label class="f"><span>Replace with</span><input type="text" id="fr" value="${E(find.r)}"></label><div class="acts"><button class="b" data-act="replace">Replace all</button></div><div id="fl"></div>`;
  $('fl').innerHTML=find.q?`<p class="note">${n?`${N(n)} found${n>200?', first 200 shown':''}`:'Nothing found'}</p>${l}`:''},
versions(){const c=cur();fill($('right'),head('Versions')+`<p class="note">A copy of “${E(c.title)}” is kept the first time you change it each day. Keep one yourself before a big rewrite. Going back keeps what you have now as a version too.</p><div class="acts"><button class="b main" data-act="keep">Keep a version now</button></div>`+c.versions.map((v,i)=>`<div class="card"><b>${ago(v.t)}</b><p class="note">${N(words(v.text))} words, ${v.by==='you'?'kept by you':'kept automatically'}</p><p>${E(v.text.trim().slice(0,170))}…</p><div class="acts"><button class="b" data-act="restore" data-i="${i}">Go back to this</button><button class="b" data-act="vcopy" data-i="${i}">Copy it</button></div></div>`).join(''))},
files(){const loose=B.chapters.reduce((n,c)=>n+hits(c.text,/\[[^\]\n]*\]|\bTK\b/g).length,0);fill($('right'),head('Export and backup')+`<label class="f"><span>Your name, for the title page</span><input type="text" id="fAuthor" value="${E(B.author)}"></label><label class="f"><span>Language</span><select id="fLang">${Object.entries({en:'English',fr:'French',ar:'Arabic',es:'Spanish',de:'German'}).map(([k,v])=>`<option value="${k}" ${B.lang===k?'selected':''}>${v}</option>`).join('')}</select></label><h3>Export the book</h3>${loose?`<p class="note">${loose} loose end${loose>1?'s are':' is'} still in the text.</p>`:''}`+(framed?`<p class="note">This is the preview. Files download once the app is on your GitHub page.</p>`:`<div class="acts"><button class="b main" data-act="x" data-x="docx">Word manuscript</button><button class="b" data-act="x" data-x="epub">EPUB for e-readers</button><button class="b" data-act="print">Print or PDF</button><button class="b" data-act="x" data-x="md">Markdown</button><button class="b" data-act="x" data-x="txt">Plain text</button></div>`)+`<div class="acts"><button class="b" data-act="copy">Copy the whole book</button></div><h3>Keep it safe</h3><p class="note">The book is saved in this browser on this device. Clearing the browser's data would erase it, so keep a second copy.</p>`+(canFolder?(folder?`<p>${fstate==='on'?`Also saving to the folder “${E(folder.name)}”.`:`The folder “${E(folder.name)}” needs your permission again.`}</p><div class="acts">${fstate==='on'?'':'<button class="b main" data-act="refolder">Reconnect</button>'}<button class="b" data-act="folder">Choose another folder</button></div>`:`<div class="acts"><button class="b main" data-act="folder">Save to a folder on my computer</button></div>`):framed?'':`<p class="note">In Chrome or Edge on a computer, the app can also save to a folder by itself.</p>`)+(framed?'':`<div class="acts"><button class="b" data-act="x" data-x="json">Download a backup</button></div>`)+`<h3>Bring writing in</h3><p class="note">Word, Markdown or text files are split into chapters by their headings. A backup replaces the book, and the chapters here move to Removed chapters.</p><input type="file" id="fImp" multiple accept=".docx,.md,.txt,.json" aria-label="Choose files">`)}
};
function show(n){const l=n==='book',el=l?$('left'):$('right');if(l){const was=!el.hidden;el.hidden=was;if(!was){if(innerWidth<1080)closeR();sheets.book()}}
  else{if(panelR===n){closeR()}else{panelR=n;el.hidden=false;el.innerHTML='';if(innerWidth<1080)$('left').hidden=true;if(!['review','find'].includes(n))setMark(null);sheets[n]();el.scrollTop=0}}
  bars();settle(320);if((l?!el.hidden:panelR)&&n!=='find')el.querySelector('.close')?.focus({preventScroll:true});else if(n==='find'&&panelR){$('fq').focus();$('fq').select()}else focus()}
function closeR(){panelR='';$('right').hidden=true;setMark(null)}
function bars(){$('bBook').setAttribute('aria-expanded',!$('left').hidden);$('bProg').setAttribute('aria-expanded',panelR==='progress');document.querySelectorAll('#top [data-open]').forEach(b=>b.setAttribute('aria-expanded',panelR===b.dataset.open));if(panelR||!$('left').hidden)wake()}
const down=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9000)};
const copy=t=>navigator.clipboard.writeText(t).then(()=>toast('Copied'),()=>toast('The browser refused to copy'));
const OUT={docx:()=>Files.docx(B,total()),epub:()=>Files.epub(B),md:()=>new Blob([Files.md(B)]),txt:()=>new Blob([Files.txt(B)]),json:()=>new Blob([JSON.stringify(B)])};
function setText(c,t){if(c===cur()){focus();ta.setSelectionRange(0,ta.value.length);skip=true;if(t)type(t);else document.execCommand('delete');skip=false}else c.text=t}
const ACT={
close(e,b){if(b.closest('#left'))$('left').hidden=true;else closeR();bars();settle(320);focus()},
tab(e,b){tab[b.dataset.t]=b.dataset.v;sheets[b.dataset.t]();$('right').scrollTop=0},
open(e,b){const i=+b.dataset.i;if(i!==B.cur)open(i,null,true);if(innerWidth<760){$('left').hidden=true;bars();settle();focus()}},
new(){newChapter()},up(){move(B.cur,B.cur-1)},down(){move(B.cur,B.cur+1)},rm(){removeCh()},versions(){if(panelR!=='versions')show('versions')},files(){if(panelR!=='files')show('files')},
unbin(e,b){still(()=>B.chapters.push(B.bin.splice(+b.dataset.i,1)[0]));save();sheets.book()},
card(e,b){B[b.dataset.k].unshift(cardOf());save();sheets.notes();document.querySelector('.card input')?.focus()},
uncard(e,b){const k=b.dataset.k,i=B[k].findIndex(c=>c.id===b.dataset.id);if(b.textContent!=='Really delete?'){b.textContent='Really delete?';return}B[k].splice(i,1);save();sheets.notes()},
back(e,b){const i=B.offcuts.findIndex(c=>c.id===b.dataset.id);focus();type(B.offcuts[i].text);B.offcuts.splice(i,1);save();sheets.notes()},
jump(e,b){jump(+b.dataset.i,+b.dataset.a,+b.dataset.b)},
cycle(e,b){const h=hits(ta.value,phrase(b.dataset.w,true));if(!h.length)return;const n=h.find(x=>x[0]>ta.selectionStart)||h[0];jump(B.cur,...n)},
sprint(e,b){sprint(+b.dataset.m);sheets.progress()},
set(e,b){S()[b.dataset.k]=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));look();save();if(b.dataset.k==='lamp')sheets.desk()},
reset(){B.set={...DEF};look();settle();room();sheets.desk();save()},
replace(){if(!find.q)return;const re=phrase(find.q,find.w);let n=0;B.chapters.forEach(c=>{const k=hits(c.text,re).length;if(!k)return;n+=k;version(c,'auto');setText(c,c.text.replace(re,()=>find.r))});count();save();sheets.find();toast(n?`${N(n)} replaced. The earlier text is in Versions.`:'Nothing to replace')},
keep(){toast(version(cur(),'you')?'Version kept':'Nothing has changed since the last version');save();if(panelR==='versions')sheets.versions()},
restore(e,b){const c=cur(),t=c.versions[+b.dataset.i].text;version(c,'auto');still(()=>{setText(c,t);c.text=t});save();sheets.versions();toast('Done. What you had is kept as a version.')},
vcopy(e,b){copy(cur().versions[+b.dataset.i].text)},
x(e,b){down(fileName('.'+b.dataset.x),OUT[b.dataset.x]())},copy(){copy(Files.md(B))},
print(){read(true);setTimeout(()=>{print();},60)},
folder(){pickFolder()},async refolder(){try{await folderOk(true);await folderWrite()}catch{}sheets.files()},
italic(){focus();italic()},offcut(){focus();offcut();hidePill()},findsel(){find.q=ta.value.slice(ta.selectionStart,ta.selectionEnd).trim().slice(0,120);if(panelR==='find')sheets.find();else show('find')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)ACT[b.dataset.act](e,b);else{const o=e.target.closest('[data-open]');if(o)show(o.dataset.open)}});
$('pill').addEventListener('pointerdown',e=>e.preventDefault());
document.addEventListener('input',e=>{const t=e.target,v=t.value,c=cur();if(t===ta)return;
  const f={fTitle:()=>B.title=v,fCh:()=>{c.title=v;$('tChap').textContent=v||'Untitled';const s=document.querySelector('.ch.on>button span');if(s)s.textContent=v||'Untitled'},fNote:()=>c.note=v,fStat:()=>{c.status=v;const s=document.querySelector('.ch.on>button small');if(s)s.textContent=`${N(cw(c))} · ${STAT[v]}`},fPart:()=>{c.part=v;const o=document.querySelector('.ch.on');let p=o.previousElementSibling;if(!p?.matches('.part')){p=document.createElement('p');p.className='part';o.before(p)}p.textContent=v;p.hidden=!v},fAuthor:()=>B.author=v,fLang:()=>{B.lang=v;ta.lang=v},fWatch:()=>{B.watch=v.split('\n');watching()},
    fGoal:()=>{B.goal=Math.max(0,Math.round(+v)||0);count()},fTarget:()=>{B.target=Math.max(0,Math.round(+v)||0);$('plan').innerHTML=planText()},fDue:()=>{B.due=v;$('plan').innerHTML=planText()},fq:()=>{find.q=v;sheets.find()},fr:()=>find.r=v,fw:()=>{find.w=t.checked;sheets.find()}}[t.id];
  if(f){f();save();return}
  const card=t.closest?.('.card');if(card&&t.dataset.f){const o=B[card.dataset.k].find(x=>x.id===card.dataset.id);if(o)o[t.dataset.f]=v;save();return}
  const k=t.dataset?.k;if(k&&k in DEF){S()[k]=t.type==='checkbox'?t.checked:t.type==='range'?+v:v;if(t.type==='range')t.parentNode.querySelector('output').textContent=v+t.dataset.u;if(k==='room'||k==='vol')room(k);else{look();settle(['line','move'].includes(k)?200:0);if(k==='focus'){drawAll();locate(true);place()}}save()}});
document.addEventListener('change',async e=>{const id=e.target.id;
  if(id==='fImp'){const fs=[...e.target.files];let n=0,bad=0;for(const f of fs){try{
      if(/\.json$/i.test(f.name)){const o=JSON.parse(await f.text());if(!Array.isArray(o?.chapters))throw 0;const nb=clean(o);const ids=new Set([...nb.chapters,...nb.bin].map(c=>c.id));const old=[...B.chapters,...B.bin].filter(c=>c.text.trim()&&![...nb.chapters,...nb.bin].some(x=>x.text===c.text)).map(c=>ids.has(c.id)?{...c,id:uid()}:c);nb.bin.unshift(...old);nb.day={d:day(),start:nb.chapters.reduce((a,c)=>a+words(c.text),0)-(nb.days[day()]||0)};B=nb;n++;look()}
      else{const cs=await Files.read(f,joinParas);if(!cs.length)throw 0;still(()=>{const blank=B.chapters.length===1&&!B.chapters[0].text.trim();if(blank)B.chapters=[];B.chapters.push(...cs.map(chapter))});n+=cs.length}}catch{bad++}}
    B.cur=clamp(B.cur,0,B.chapters.length-1);ta.value='';open(B.cur,null,true);save();$('left').hidden=false;if(innerWidth<1080)closeR();sheets.book();bars();settle();toast(bad?`${bad} file${bad>1?'s':''} could not be read`:'Your writing is in')}});
let dg=null;$('left').addEventListener('dragstart',e=>{const c=e.target.closest?.('.ch');if(c){dg=+c.dataset.i;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','')}});
const over=e=>e.target.closest?.('.ch'),unmark=()=>document.querySelectorAll('.over,.under').forEach(x=>x.classList.remove('over','under')),low=(e,o)=>{const r=o.getBoundingClientRect();return e.clientY>r.top+r.height/2};
$('left').addEventListener('dragover',e=>{if(dg===null)return;e.preventDefault();unmark();const o=over(e);o?.classList.add(low(e,o)?'under':'over')});
$('left').addEventListener('drop',e=>{const o=over(e);if(dg===null||!o)return;e.preventDefault();let to=+o.dataset.i+(low(e,o)?1:0);if(to>dg)to--;move(dg,to)});$('left').addEventListener('dragend',()=>{dg=null;unmark()});

/* ---------- menu ---------- */
let pi=0,pl=[];const MENU=()=>[['Chapters','Ctrl B',()=>show('book')],['Notes: people, places, ideas','Ctrl J',()=>show('notes')],['Find and replace','Ctrl F',()=>show('find')],['Read the chapter','Ctrl R',()=>read(false)],['Review: loose ends, repeats, rhythm','',()=>show('review')],['Progress and sprints','',()=>show('progress')],['Desk: page, lamp, type, sound','',()=>show('desk')],['Export and backup','',()=>show('files')],['New chapter','',()=>newChapter()],['Split the chapter at the cursor','',()=>newChapter(true)],['Scene break','Ctrl Enter',()=>{focus();sceneBreak()}],['Italic','Ctrl I',()=>{focus();italic()}],['Move selection to offcuts','',()=>{focus();offcut()}],['Keep a version','Ctrl S',()=>ACT.keep()],['See earlier versions','',()=>show('versions')],['Import a manuscript','',()=>show('files')],['Start a 25 minute sprint','',()=>{sprint(25);focus()}],['Full screen','',()=>{(document.fullscreenElement?document.exitFullscreen():root.requestFullscreen?.())?.catch?.(()=>toast('Full screen is not available here'));focus()}],...['none','sentence','paragraph'].map(f=>[{none:'Focus: whole page',sentence:'Focus: this sentence',paragraph:'Focus: this paragraph'}[f],'',()=>{S().focus=f;look();drawAll();settle();save();focus()}]),...Object.entries(LIGHT).map(([k,v])=>['Page: '+v[0],'',()=>{S().light=k;look();save();focus()}])];
function pal(open=true){$('pal').hidden=!open;if(open){hidePill();$('palq').value='';plist();$('palq').focus()}else focus()}
function plist(){const q=$('palq').value.trim().toLowerCase(),all=[...MENU(),...B.chapters.map((c,i)=>[c.title||'Untitled',N(cw(c))+' words',()=>open(i)])];pl=q?all.filter(x=>q.split(/\s+/).every(w=>x[0].toLowerCase().includes(w))):[...all.slice(0,9),...all.slice(MENU().length)];if(q)pl.push([`Find “${$('palq').value.trim()}” in the book`,'',()=>{find.q=q;if(panelR==='find'){$('right').innerHTML='';sheets.find()}else show('find')}]);pi=0;$('pall').innerHTML=pl.map((x,i)=>`<button role="option" data-n="${i}" aria-selected="${!i}"><span>${E(x[0])}</span><small>${x[1]}</small></button>`).join('')}
$('palq').addEventListener('input',plist);$('pall').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){const f=pl[+b.dataset.n][2];pal(false);f()}});$('pal').addEventListener('pointerdown',e=>{if(e.target===$('pal')){e.preventDefault();pal(false)}});
$('palq').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();pi=(pi+(e.key==='ArrowDown'?1:-1)+pl.length)%pl.length;[...$('pall').children].forEach((b,i)=>b.setAttribute('aria-selected',i===pi));$('pall').children[pi]?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'){e.preventDefault();const f=pl[pi]?.[2];pal(false);f?.()}});
$('bMenu').onclick=()=>pal();$('bBook').onclick=()=>show('book');$('bProg').onclick=()=>show('progress');$('bRead').onclick=()=>read(false);

/* ---------- reading and listening ---------- */
let whole=false,say=null;const synth=self.speechSynthesis;
function read(all){whole=all;stopSay();flush();const L=all?B.chapters.map((c,i)=>[c,i]):[[cur(),B.cur]];let h=all?`<h1>${E(B.title)}</h1>`:'';
  for(const [c,i] of L){if(c.part&&all)h+=`<h1>${E(c.part)}</h1>`;h+=`<h2>${E(c.title)}</h2>`;let pos=0;for(const l of c.text.split('\n')){const t=l.trim(),a=pos+l.indexOf(t);pos+=l.length+1;if(!t)continue;if(Files.BRK.test(t)){h+='<p class="br">* * *</p>';continue}
    h+=`<p data-i="${i}" data-a="${a}">`+(t.match(/[^.!?…]+[.!?…]*["”’')\]*]*\s*|[.!?…]+\s*/g)||[t]).map(s=>`<span>${E(s)}</span>`).join('')+'</p>'}}
  // italics run across sentences, so they are applied to the finished paragraph
  $('rbody').innerHTML=h.replace(/<p data-[^]*?<\/p>/g,p=>{let on=false;return p.replace(/<span>([^]*?)<\/span>/g,(m,s)=>{let o=on?'<em>':'';s=s.replace(/\*/g,()=>{on=!on;return on?'<em>':'</em>'});return'<span>'+o+s+(on?'</em>':'')+'</span>'})});
  $('rbody').lang=B.lang;$('rScope').textContent=all?'This chapter':'Whole book';$('rListen').hidden=!synth;$('reader').hidden=false;$('reader').scrollTop=0;$('rBack').focus({preventScroll:true})}
function endRead(){stopSay();$('reader').hidden=true;focus()}
function stopSay(){if(!say)return;const s=say;say=null;s.el?.classList.remove('say');synth.cancel();$('rListen').textContent='Listen'}
function listen(){if(say)return stopSay();const L=[...$('rbody').querySelectorAll('h2,p:not(.br) span')],y=$('reader').getBoundingClientRect().top+60;let i=Math.max(0,L.findIndex(e=>e.getBoundingClientRect().bottom>y));say={};const me=say;$('rListen').textContent='Stop';
  const next=()=>{if(say!==me)return;me.el?.classList.remove('say');const e=L[i++];if(!e)return stopSay();const t=e.textContent.trim();if(!/[\p{L}\p{N}]/u.test(t))return next();me.el=e;e.classList.add('say');e.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});const u=me.u=new SpeechSynthesisUtterance(t);u.lang=B.lang;u.rate=.95;u.onend=next;u.onerror=()=>{if(say===me){stopSay();toast('No voice is available on this device')}};synth.speak(u)};next()}
$('rBack').onclick=endRead;$('rScope').onclick=()=>read(!whole);$('rListen').onclick=listen;$('rbody').addEventListener('dblclick',e=>{const p=e.target.closest('p[data-a]');if(p){endRead();jump(+p.dataset.i,+p.dataset.a)}});

/* ---------- keys ---------- */
addEventListener('keydown',e=>{if(resting)return;const c=(e.ctrlKey||e.metaKey)&&!e.altKey,k=e.key.toLowerCase();
  if(e.key==='Escape'){if(!$('pal').hidden)pal(false);else if(!$('reader').hidden)endRead();else if(!$('left').hidden||panelR){$('left').hidden=true;closeR();bars();settle(320);focus()}else wake();return}
  const m={k:()=>pal($('pal').hidden),b:()=>show('book'),j:()=>show('notes'),f:()=>show('find'),r:()=>$('reader').hidden?read(false):endRead(),i:()=>{focus();italic()},s:()=>ACT.keep(),enter:()=>{focus();sceneBreak()}};
  if(c&&!e.shiftKey&&m[k]&&($('reader').hidden||k==='r')&&($('pal').hidden||k==='k')){e.preventDefault();m[k]()}
  else if(e.altKey&&!e.ctrlKey&&(k==='arrowup'||k==='arrowdown')){e.preventDefault();const i=B.cur+(k==='arrowup'?-1:1);if(i>=0&&i<B.chapters.length)open(i)}});

/* ---------- room sound, generated, off unless chosen ---------- */
let ac,rn;function room(k){const s=S();if(k==='vol'&&rn){rn.g.gain.setTargetAtTime(s.vol/100,ac.currentTime,.1);return}
  if(rn){const o=rn;rn=null;clearInterval(o.iv);o.g.gain.setTargetAtTime(0,ac.currentTime,.3);setTimeout(()=>o.src.forEach(x=>x.stop()),1500)}if(s.room==='none')return;
  ac??=new(self.AudioContext||self.webkitAudioContext)();ac.resume();const nb=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const g=ac.createGain(),src=[];g.gain.value=0;g.gain.setTargetAtTime(s.vol/100,ac.currentTime,.9);g.connect(ac.destination);
  const n=(type,f,q,v)=>{const a=ac.createBufferSource(),b=ac.createBiquadFilter(),c=ac.createGain();a.buffer=nb;a.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;c.gain.value=v;a.connect(b).connect(c).connect(g);a.start(0,Math.random()*3);src.push(a);return{b,c}},lfo=(p,f,a)=>{const o=ac.createOscillator(),c=ac.createGain();o.frequency.value=f;c.gain.value=a;o.connect(c).connect(p);o.start();src.push(o)};let iv=0;
  if(s.room==='rain'){n('highpass',2600,.4,.09);n('bandpass',650,.5,.16);lfo(n('bandpass',1400,.6,.06).c.gain,.07,.03)}
  if(s.room==='wind'){const w=n('bandpass',400,2.2,.6);lfo(w.b.frequency,.08,180);lfo(w.c.gain,.12,.3)}
  if(s.room==='fire'){n('lowpass',230,.5,.5);iv=setInterval(()=>{if(document.hidden||Math.random()<.5)return;const t=ac.currentTime,a=ac.createBufferSource(),b=ac.createBiquadFilter(),c=ac.createGain();a.buffer=nb;b.type='bandpass';b.frequency.value=900+Math.random()*3000;b.Q.value=3;c.gain.setValueAtTime(.15+Math.random()*.6,t);c.gain.exponentialRampToValueAtTime(.001,t+.03);a.connect(b).connect(c).connect(g);a.start(t,Math.random()*3,.05)},120)}
  rn={g,src,iv}}

/* ---------- dress and start ---------- */
function look(){const s=S(),l=LIGHT[s.light],c=CASE[s.cas],r=RAIL[s.rail],v=(k,x)=>root.style.setProperty(k,x);
  ['--p1','--p2','--ink','--ui','--ui2','--uink','--dim','--line'].forEach((k,i)=>v(k,l[i+1]));v('--lampa',s.lamp==='none'?0:Math.min(1,l[9]*s.glow/100));v('--lamp',LAMP[s.lamp][1]);
  v('--c1',c[1]);v('--c2',c[2]);v('--c3',c[3]);v('--acc',l[10]&&['plum','graphite','garnet','bottle'].includes(s.cas)?`color-mix(in srgb,${c[1]} 88%,#fff)`:c[4]);v('--r1',r[1]);v('--r2',r[2]);v('--r3',r[3]);v('--font',FONT[s.font][1]);
  root.toggleAttribute('data-dark',!!l[10]);stage.className=stage.className.replace(/\s*f-\w+/g,'')+(s.focus==='none'?'':' f-'+s.focus);document.querySelector('meta[name=theme-color]').content=l[2];if(ta.spellcheck!==s.spell)ta.spellcheck=s.spell;if(!s.quiet)wake()}
{const c=document.createElement('canvas');c.width=c.height=200;const x=c.getContext('2d'),d=x.createImageData(200,200);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);root.style.setProperty('--noise',`url(${c.toDataURL()})`)}
const me=uid();let bc,waiting=false,goneCb;try{bc=new BroadcastChannel('typewriter2099');bc.onmessage=async e=>{if(e.data?.id===me)return;if(e.data?.t==='gone')goneCb?.();if(e.data?.t==='wait')waiting=true;if(e.data?.t==='here'&&ready&&!resting){bc.postMessage({t:'wait',id:me});await flush();resting=true;$('lock').hidden=false;ta.blur();bc.postMessage({t:'gone',id:me})}}}catch{}
$('bTake').onclick=()=>location.reload();
(async()=>{
  bc?.postMessage({t:'here',id:me});if(bc){const gone=new Promise(r=>goneCb=r);await new Promise(r=>setTimeout(r,60));if(waiting)await Promise.race([gone,new Promise(r=>setTimeout(r,3000))])}
  let o=null;try{o=await get('book')}catch{}
  if(!o)try{const old=JSON.parse(localStorage.getItem('typewriter2099.v1'));if(old){old.set=null;old.chapters=old.chapters.filter(c=>!/^The paper is in\. The ribbon is wet\./.test(c.text));o=old}}catch{}
  B=clean(o);try{const j=JSON.parse(localStorage.getItem(JR)),c=j&&j.t>B.saved&&B.chapters.find(c=>c.id===j.id);if(c&&c.text!==j.text){version(c,'auto');c.text=j.text}}catch{}
  look();measure();const c=cur();ta.value='';ready=true;lines=[];const p=Math.min(c.pos||c.text.length,c.text.length);open(B.cur,[p]);wakeLamp();
  if(S().room!=='none')addEventListener('pointerdown',()=>room(),{once:true});
  const ro=new ResizeObserver(()=>settle());ro.observe(root);self.visualViewport?.addEventListener('resize',()=>settle());
  document.fonts?.ready.then(()=>settle());document.fonts?.addEventListener?.('loadingdone',()=>settle());
  navigator.storage?.persist?.().catch(()=>{});
  if(canFolder)try{folder=await get('folder')||null;if(folder){await folderOk();if(fstate==='ask')toast('Your backup folder needs permission again: Menu, Export and backup',7000)}}catch{}
  if(!framed&&location.protocol==='https:')navigator.serviceWorker?.register('sw.js').catch(()=>{})
})();
}
