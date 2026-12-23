/* The front room: the first thing on opening. The left side is the page where it was left, one key away.
   The right side has a door to each part of the app, showing what is really in it, and the strip below offers what has not been tried yet. */
function makeHome(A){
const {$,E,N,S,PICS}=A,box=$('home'),KEY='typewriter2099.';
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(KEY+k);localStorage.setItem(KEY+k,v)}catch{return null}};
let seen=new Set((store('used')||'').split(' ').filter(Boolean)),tip=0;
const shown=()=>!box.hidden,hide=()=>{if(shown()){box.hidden=true;document.body.classList.remove('athome')}};
/* remembers what has been opened, so that the strip only offers what is new */
function used(k){hide();if(!k||A.book().demo||seen.has(k))return;seen.add(k);store('used',[...seen].join(' '))}
const starts=()=>store('start')!=='page',setStart=v=>store('start',v);

/* what there is to discover: key, name, what it is good for, the words on the button, how to get there */
const TRY=[
['scraps','The scrap board','A wall for loose ideas: pin notes, draw, add pictures and tie things together with string.','Open the board',()=>A.go.scraps()],
['listen','Have your chapter read to you','A mistake the eye forgives, the ear catches. Eight readers, and each book can have its own.','Listen now',()=>A.go.listen()],
['mood','Give this book a mood','Six whole looks, from a cathedral at night to sea fog, for this book only.','See the moods',()=>A.go.look()],
['loose','Leave a gap and keep going','Stuck on a name or a date? Type it in [square brackets]. The app collects them all for later.','See loose ends',()=>A.go.review('loose')],
['rhythm','See the rhythm of your sentences','One bar for each sentence. A flat row means they all run the same length.','See the rhythm',()=>A.go.review('rhythm')],
['notes','Keep track of your people','Write down who everyone is. The app counts the chapters where each one appears.','Open the notes',()=>A.go.notes()],
['lib','Read with a pencil','Add PDFs and e-books, highlight them, write in the margins, and send passages to your notes.','Open the library',()=>A.go.lib()],
['classics','Read what the great ones wrote','Dostoevsky, Tolstoy, Nietzsche, Kafka and more: who they were, what to learn from them, and their books.','Meet the writers',()=>A.go.classics()],
['sprint','Write against the clock','Twenty-five minutes and nothing else. A thin line on the rail shows the time going.','Start 25 minutes',()=>A.go.sprint()],
['publish','See it as a real book','Real pages with margins, ornaments and a title page, ready to save as PDF, Word or e-book.','See the pages',()=>A.go.publish()],
['worlds','Start a second world','Every book has its own page, light, board, music and shelf. Step from one to the next.','See your worlds',()=>A.go.worlds()],
['echo','Catch the word you just used','The app finds the same word repeated within a few lines.','Find echoes',()=>A.go.review('echo')],
['watch','Name your bad habits','List the words you lean on, and see each one underlined on the page.','Make a list',()=>A.go.review('watch')],
['cards','Your story on one table','Every chapter as a card. Write a summary on each and drag them into order.','Lay out the cards',()=>A.go.cards()],
['versions','Go back in time','A copy is kept each day you change a chapter. Compare it with today, or bring it back.','See the versions',()=>A.go.panel('versions')],
['focus','One sentence at a time','Everything but the sentence you are writing can fade away.','Try it',()=>A.go.focus()],
['picture','Hang a picture beside a line','In the printed book, the words run around it.','Add a picture',()=>A.go.picture()],
['progress','Set a goal','Words a day, a length and a date. The slit on the carriage fills as you get there.','Set a goal',()=>A.go.panel('progress')],
['sound','Write to music','Piano for fifteen moods, and rain, wind or a fire to sit beside.','Choose the music',()=>A.go.panel('sound')]];
const news=()=>TRY.filter(t=>!seen.has(t[0]));

/* the last words, set as the page sets them: the final line ends at the carriage */
let cx=null;function tail(w){const f=A.font(),t=A.cur().text.replace(/\{picture [^}]*\}/g,'').replace(/\*/g,'').trim(),z=innerWidth<760?19:22;cx??=document.createElement('canvas').getContext('2d');cx.font=`${z}px ${f}`;const last=t.split('\n').filter(l=>l.trim()&&!/^\s*(\*|#|⁂)/.test(l)).pop()?.trim()||'',W=last.split(/\s+/).filter(Boolean),L=[];let l='';for(const x of W){const q=l?l+' '+x:x;if(cx.measureText(q).width>w&&l){L.push(l);l=x}else l=q}if(l)L.push(l);const end=L.at(-1)||'';return{L:L.slice(-3),more:L.length>3,x:Math.min(w,cx.measureText(end).width),z}}
const hello=()=>{const h=new Date().getHours();return h<5?'Still up':h<12?'Good morning':h<18?'Good afternoon':'Good evening'};

/* ---------- small pictures of what is behind each door ---------- */
const CARDS={cream:'#f6edd6',yellow:'#f7dc7c',rose:'#eeb4ae',blue:'#b4cfe4',green:'#bdd6ac',white:'#fbfaf6',black:'#25232a'},BG={cork:'#b98d5c',wall:'#8d8a86',slate:'#33383c',page:'#efe8d8'};
function boardPic(){const b=A.book().board,I=(b?.items||[]).filter(i=>i.k==='note'||i.k==='pic'||i.k==='text').slice(-14);
  if(!I.length)return`<i class="hb" style="background:${BG.cork}"><svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M20 14Q36 40 52 25M52 25Q68 34 81 10"/></svg><u style="left:9%;top:20%;background:${CARDS.cream};--r:-4deg">What if she never opens the letter?</u><u style="left:40%;top:38%;background:${CARDS.yellow};--r:3deg">The clock stops here</u><u style="left:70%;top:14%;background:${CARDS.rose};--r:-2deg">Rain, again</u></i>`;
  const h=i=>i.h||150,x0=Math.min(...I.map(i=>i.x)),y0=Math.min(...I.map(i=>i.y)),x1=Math.max(...I.map(i=>i.x+i.w)),y1=Math.max(...I.map(i=>i.y+h(i))),w=Math.max(x1-x0,(y1-y0)*2.1,500)*1.08,H=w/2.1,ox=(w-(x1-x0))/2,oy=(H-(y1-y0))/2,p=(v,t)=>(v/t*100).toFixed(1)+'%';
  return`<i class="hb" style="background:${BG[b.bg]||BG.cork}">${I.map(i=>{const at=`left:${p(i.x-x0+ox,w)};top:${p(i.y-y0+oy,H)};width:${p(i.w,w)};--r:${i.r||0}deg`;if(i.k==='pic'){const s=PICS.get(i.p);return s?`<u class="ph" style="${at}"><img src="${E(s)}" alt=""></u>`:''}return`<u class="${i.k}" style="${at};${i.k==='note'?`height:${p(h(i),H)};background:${CARDS[i.c]||CARDS.cream};${i.c==='black'?'color:#efe9de':''}`:''}">${E((i.t||'').slice(0,46))}</u>`}).join('')}</i>`}
const worldPic=()=>{const L=A.worlds();return`<i class="hw n${Math.min(3,L.length)}">${L.slice(0,3).map(w=>A.tile(w)).join('')}</i>`};
function libPic(){const L=A.lib().slice().sort((a,b)=>(b.opened||b.added||0)-(a.opened||a.added||0)).slice(0,3);const C=L.length?L.map(m=>m.cover?`<u><img src="${E(m.cover)}" alt=""></u>`:`<u class="pl">${E(m.name.slice(0,30))}</u>`):['fyodor-dostoevsky.the-idiot','fyodor-dostoevsky.crime-and-punishment','friedrich-nietzsche.thus-spake-zarathustra'].map(t=>`<u><img src="classics/covers/${t}.webp" alt=""></u>`);return`<i class="hs">${C.join('')}</i>`}
function pubPic(){const b=A.book(),f=A.titleFont();return`<i class="hp2"><u class="tp"><b style="font-family:${f}">${E(b.title)}</b><svg viewBox="0 0 240 40"><path d="${A.rule()}"/></svg><em>${E(b.author||'')}</em></u><u class="tx"><b style="font-family:${f}">${E(A.cur().title||'One')}</b>${'<s></s>'.repeat(9)}</u></i>`}
function rhythmPic(){const t=A.cur().text,s=(t.match(/[^.!?…\n]+[.!?…]*/g)||[]).map(x=>x.trim().split(/\s+/).filter(Boolean).length).filter(Boolean).slice(-26),L=s.length>5?s:[7,3,14,22,5,9,2,17,11,4,26,8,6,13,3,19,9,5,15,7],m=Math.max(...L,8);return`<i class="hr2">${L.map(n=>`<u style="height:${Math.max(5,n/m*100)}%"></u>`).join('')}</i>`}
function daysPic(){let d=A.days(14);const none=!d.some(Boolean);if(none)d=[120,0,340,260,90,0,410,380,150,220,0,300,470,360];const m=Math.max(A.book().goal||0,1,...d);return`<i class="hr2 dy ${none?'gh':''}">${d.map(n=>`<u class="${n?'':'z'}" style="height:${Math.max(3,n/m*100)}%"></u>`).join('')}</i>`}
function peoplePic(){const b=A.book(),L=[...b.people,...b.places].filter(c=>c.name.trim()).slice(0,4);return`<i class="hn">${(L.length?L.map(c=>[c.name,c.text]):[['Who is she?','Tall. Never finishes a sentence.'],['The house','Three floors, one of them locked.'],['An idea','He was there the whole time.']]).map(([a,t])=>`<u class="${L.length?'':'gh'}"><b>${E(a.slice(0,26))}</b> ${E((t||'').slice(0,60))}</u>`).join('')}</i>`}
function musicPic(){const s=S(),M=A.sets(),on=s.mus!=='none'&&M[s.mus];const pick=on?[s.mus]:[];for(const k of ['underground','snow','ballroom','lamp','tales'])if(pick.length<3&&!pick.includes(k)&&M[k])pick.push(k);return`<i class="hm">${pick.map(k=>`<button data-h="play" data-v="${k}" aria-pressed="${s.mus===k&&!A.quiet()}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${s.mus===k&&!A.quiet()?'M5 4h3.4v12H5zM11.6 4H15v12h-3.4z':'M6 3.6l10 6.4-10 6.4z'}"/></svg>${E(M[k][0])}</button>`).join('')}</i>`}

function draw(){const b=A.book(),c=A.cur(),n=A.total(),began=n>0,w=Math.min(innerWidth<760?innerWidth-56:innerWidth*.4-96,560),t=tail(w),un=b.title==='Untitled',R=(k,h,p,pic,cl='')=>`<div class="door ${cl}"><button data-h="${k}"><span class="pic" aria-hidden="true">${cl==='mu'?'':pic}</span><b>${h}</b><small>${p}</small></button>${cl==='mu'?pic:''}</div>`,L=A.lib(),W=A.worlds(),B=(b.board?.items||[]).filter(i=>i.k!=='link').length,P=b.people.length+b.places.length+b.ideas.length,today=A.days(1)[0],T=news();
  box.innerHTML=`<header><span class="hi">${hello()}</span><span class="gap"></span><button data-h="menu" title="Everything, by name (Ctrl K)">Menu</button><button data-h="settings">Settings</button><button data-h="flip">${document.documentElement.hasAttribute('data-dark')?'Light':'Dark'}</button></header>
<div class="hall"><div class="desk"><div class="hd"><h1 style="font-family:${A.titleFont()}">${un?(began?'Your book':'A new book'):E(b.title)}</h1><svg viewBox="0 0 240 40" aria-hidden="true"><path d="${A.rule()}"/></svg><p>${E(c.part?c.part+', ':'')}${E(c.title||'Untitled chapter')}${began?`<br>${N(n)} words${today?`, ${N(today)} of them today`:''}`:''}</p></div>
<button class="last" data-h="write" aria-label="Continue writing where you stopped" style="font-family:${E(A.font()).replace(/&quot;/g,"'")};font-size:${t.z}px;--x:${t.L.length?t.x:34}px;width:${w}px">${t.L.length?t.L.map((l,i)=>`<span style="opacity:${[.35,.62,1].slice(-t.L.length)[i]}">${E(l)}</span>`).join(''):'<span class="em">Every book starts with one bad sentence.</span>'}<i class="hlamp"></i><i class="hrail"></i><i class="hcar"></i></button>
<div class="acts"><button class="b main" data-h="write" id="hGo">${began?'Continue writing':'Start writing'}</button><span class="or">or just start typing</span></div></div>
<div class="doors">
${R('scraps','Scrap board',B?`${N(B)} thing${B>1?'s':''} pinned up`:'Pin notes, draw, tie ideas together',boardPic())}
${R('worlds','Worlds',W.length>1?`${W.length} books, each in its own place`:'A place of its own for every book',worldPic())}
${R('lib','Library',L.length?`${N(L.length)} on your shelf, and the classics`:'Dostoevsky, Kafka and 66 more',libPic())}
${R('sound','Music','Piano, rain, wind and fire',musicPic(),'mu')}
${R('notes','People, places, ideas',P?`${N(P)} card${P>1?'s':''} so far`:'Everything you must not forget',peoplePic())}
${R('review','Review','Spelling, slips, echoes and rhythm',rhythmPic())}
${R('listen','Read and listen','Eight voices, one for each book',`<i class="hv"><svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M0 30${Array.from({length:50},(_,i)=>{const a=Math.abs(Math.sin(i*.9)*Math.cos(i*.31))*26*Math.sin(i/50*Math.PI)+1.5;return`M${2+i*4} ${30-a}V${30+a}`}).join('')}"/></svg></i>`)}
${R('publish','Publish','As PDF, Word or an <span>e-book</span>',pubPic())}
${R('progress','Progress',today?`${N(today)} words today`:'Goals, sprints and good days',daysPic())}
</div></div>
${strip(T)}`;box.style.setProperty('--hx',t.x+'px')}
function strip(T){if(T.length){const [k,h,p,go]=T[tip%T.length];return`<div class="try"><div><small>You haven’t tried this yet</small><p><b>${h}.</b> ${E(p)}</p></div><button class="b" data-h="try" data-v="${k}">${go}</button>${T.length>1?'<button class="lnk" data-h="other">Show me another</button>':''}<button class="lnk" data-h="tutorial">Take the whole tour</button></div>`}
  return`<div class="try"><div><small>You have been everywhere</small><p>The tutorial shows every tool at work on <i>Notes from Underground</i>.</p></div><button class="b" data-h="tutorial">Take the tour</button></div>`}
const redraw=()=>{if(!shown())return;const f=box.querySelector(':focus'),k=f?.dataset.h,v=f?.dataset.v||'';draw();if(k)(box.querySelector(`[data-h="${k}"][data-v="${v}"]`)||box.querySelector(`[data-h="${k}"]`))?.focus()};
function open(){A.closeAll();tip=Math.floor(Math.random()*TRY.length);draw();box.hidden=false;document.body.classList.add('athome');box.scrollTop=0;$('hGo').focus({preventScroll:true})}
function write(){hide();A.focus()}
box.addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(!b)return;const k=b.dataset.h,v=b.dataset.v;
  if(k==='write')return write();if(k==='menu')return A.menu();if(k==='flip'){A.flip();return redraw()}if(k==='other'){tip++;return redraw()}
  if(k==='play'){A.play(v);return redraw()}
  if(k==='try'){const t=TRY.find(x=>x[0]===v);used(v);return t[4]()}
  hide();({scraps:A.go.scraps,worlds:A.go.worlds,lib:A.go.lib,sound:()=>A.go.panel('sound'),notes:A.go.notes,review:()=>A.go.review('helper'),listen:A.go.readers,publish:A.go.publish,progress:()=>A.go.panel('progress'),settings:()=>A.go.panel('settings'),tutorial:A.go.tutorial})[k]()});
/* a letter typed here is the next letter of the book */
addEventListener('keydown',e=>{if(!shown()||!$('pal').hidden||!$('ask').hidden||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;if(e.key.length===1&&(e.key!==' '||!e.target.closest?.('button')))write()},true);
let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(redraw,120)});
return{open,hide,used,mark(k){if(!seen.has(k)){seen.add(k);store('used',[...seen].join(' '))}},write,redraw,starts,setStart,get shown(){return shown()}}}
