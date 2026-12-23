/* Who reads aloud: the eight readers, each with a short sample to hear at once, before anything is downloaded. */
function makeReaders(A){
const {$,E,Voice,toast}=A,box=()=>$('ask');let agreed='',au=null,ctx=null,have={};
const hush=()=>{if(au){au.pause();au=null}box().querySelectorAll('[data-hear]').forEach(b=>{b.setAttribute('aria-pressed',false);b.querySelector('path').setAttribute('d',PLAY)})};
const PLAY='M6 3.6l10 6.4-10 6.4z',STOP='M5 4h3.4v12H5zM11.6 4H15v12h-3.4z';
/* c: {title, voice(), set(k), rate(), setRate(n), start()} */
async function open(c){ctx=c;Voice.stop();const keys=Object.keys(Voice.OWN);await Promise.all(keys.map(async k=>have[k]=await Voice.have(k).catch(()=>false)));draw();const b=box();b.hidden=false;b.querySelector('[aria-checked=true],[data-pick]')?.focus();
  b.onclick=e=>{const h=e.target.closest('[data-hear]');if(h)return hear(h);const p=e.target.closest('[data-pick]');if(p){ctx.set(p.dataset.pick);const v=p.dataset.pick;draw();box().querySelector(`[data-pick="${CSS.escape(v)}"]`)?.focus();return}
    if(e.target.closest('[data-go]')){agreed=ctx.voice();shut();ctx.start();return}if(e.target===b||e.target.closest('[data-shut]'))shut()};
  b.onchange=e=>{if(e.target.id==='vdev'&&e.target.value){ctx.set(e.target.value);draw()}if(e.target.id==='vrate')ctx.setRate(+e.target.value)};
  b.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')shut()}}
function shut(){hush();const b=box();b.hidden=true;b.onclick=b.onkeydown=b.onchange=null}
function hear(b){const on=b.getAttribute('aria-pressed')==='true';hush();if(on)return;au=new Audio(`say/${b.dataset.hear}.webm`);b.setAttribute('aria-pressed',true);b.querySelector('path').setAttribute('d',STOP);au.onended=hush;au.onerror=()=>{hush();toast('That sample needs a connection the first time')};au.play().catch(()=>{})}
function draw(){const v=ctx.voice(),own=Voice.OWN[v],dev=Voice.device('').slice(0,40),st=box().querySelector('.vox')?.scrollTop||0;
  box().innerHTML=`<div role="dialog" aria-label="Who should read?" class="vbox"><h2>Who should read?</h2><p>${E(ctx.title)} Press play to hear each one say the same lines.</p><div class="vox" role="radiogroup" aria-label="Readers">${Object.entries(Voice.OWN).map(([k,o])=>{const [n,...d]=o[0].split(', ');return`<div class="vr ${v===k?'on':''}"><button data-hear="${k}" aria-pressed="false" aria-label="Hear ${E(n)}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${PLAY}"/></svg></button><button data-pick="${k}" role="radio" aria-checked="${v===k}"><b>${E(n)}</b><small>${E(d.join(', ').replace(/^./,x=>x.toUpperCase()))}</small></button><i>${have[k]?'Ready':o[3]+' MB'}</i></div>`}).join('')}</div>
<p class="note">A reader is downloaded once and then works without a connection. The last six come together.</p>
<div class="vopt"><label class="f"><span>Speed</span><select id="vrate">${[[80,'Slow'],[95,'Normal'],[115,'Quick'],[140,'Fast']].map(([n,t])=>`<option value="${n}" ${ctx.rate()===n?'selected':''}>${t}</option>`).join('')}</select></label>${dev.length?`<label class="f"><span>Or a voice of this device, for other languages</span><select id="vdev"><option value="">Choose</option>${dev.map(d=>`<option value="${E(d.voiceURI)}" ${d.voiceURI===v?'selected':''}>${E(d.name.replace(/^Microsoft |^Google /,''))}</option>`).join('')}</select></label>`:''}</div>
<div class="acts"><button class="b main" data-go>${own&&!have[v]?`Get ${E(own[0].split(',')[0])} and read, ${own[3]} MB`:'Read to me'}</button><button class="b" data-shut>Close</button></div></div>`;const s=box().querySelector('.vox');if(s)s.scrollTop=st}
/* the size was on the button, so it is not asked about again */
return{open,ok(v){const y=agreed===v;agreed='';return y}}}
