/* Sets the book in real pages. One layout feeds the preview on screen and the PDF, so they always match. */
const Book=(()=>{
const MM=72/25.4;
const SIZES={a5:['A5',148,210],trade:['6 × 9 in',152.4,228.6],digest:['5.5 × 8.5 in',139.7,215.9],pocket:['5 × 8 in',127,203.2],a4:['A4',210,297],letter:['US Letter',215.9,279.4]};
const FONTS={garamond:['Garamond','EB Garamond'],literata:['Literata','Literata'],fell:['Old print','IM FELL English'],times:['Times','Tinos'],courier:['Courier','Courier Prime']};
const TITLES={same:['Same as the text',''],gothic:['Blackletter','Pirata One'],script:['Swirling script','Pinyon Script'],decorative:['Decorated capitals','Cinzel Decorative'],display:['Tall and sharp','Playfair Display'],almendra:['Calligraphic','Almendra']};
const DEF={preset:'novel',page:'a5',mt:20,mb:22,mi:20,mo:18,font:'garamond',size:11.5,lead:1.4,indent:5,gap:0,justify:true,tfont:'decorative',tsize:24,drop:true,orn:'vine',sides:false,ornT:true,ornB:true,nums:true,heads:true,titlep:true,toc:true,right:false,pics:true,ms:false,brk:'* * *',cover:'',dedication:'',ptf:'',porn:'',hyph:true};
const PRESETS={novel:['Novel',{}],ornate:['Ornate',{ptf:'script',tsize:34,sides:true,porn:'filigree',mo:23,mi:23,page:'trade',size:12}],manuscript:['Manuscript',{ms:true,page:'a4',mt:25.4,mb:25.4,mi:25.4,mo:25.4,font:'times',size:12,lead:2,indent:12.7,justify:false,hyph:false,ptf:'same',tsize:12,drop:false,ornT:false,ornB:false,toc:false,brk:'#'}],plain:['Plain',{page:'a4',mt:25,mb:25,mi:28,mo:28,size:12.5,lead:1.5,ptf:'same',tsize:22,drop:false,ornT:false,ornB:false,heads:false}]};
const cx=document.createElement('canvas').getContext('2d');cx.fontKerning='none';const mem=new Map();
const css=f=>`"P ${f}"`,face=(f,s)=>`${f.endsWith('-i')?'italic ':''}${s}px ${css(f.replace(/-i$/,''))}, serif`;
const wid=(t,f,s)=>{const k=f+t;let w=mem.get(k);if(w===undefined){cx.font=face(f,100);w=cx.measureText(t).width/100;mem.set(k,w)}return w*s};
const capH=f=>{cx.font=face(f,100);return cx.measureText('H').actualBoundingBoxAscent/100||.66};
const load=async D=>{D=print(D);mem.clear();if(D.hyph)await script('vendor/hyphen.js').catch(()=>{});return Promise.all([...new Set([D.font,D.font+'-i',tf(D)])].map(f=>document.fonts.load(face(f,20),'Aaé“')))};
const tf=D=>D.tfont==='same'?D.font:D.tfont;
/* the printed book may wear other lettering than the writing page */
const print=D=>({...D,tfont:D.ptf||D.tfont,orn:D.porn||D.orn});
const pct={s:.42,m:.68,l:1};

function layout(B,D){D=print(D);const hy=D.hyph&&!D.ms?globalThis.Hyphen?.(B.lang,B.set?.dict):null;
  const [,pw,ph]=SIZES[D.page],W=pw*MM,H=ph*MM,mt=D.mt*MM,mb=D.mb*MM,mi=D.mi*MM,mo=D.mo*MM,cw=W-mi-mo,z=D.size,lh=z*D.lead,bottom=H-mb,F=D.font,I=F+'-i',T=tf(D),pages=[];
  let pg,y=0,flt=null;const total=B.chapters.reduce((a,c)=>a+Files.paras(c.text).reduce((n,p)=>n+(p.raw?p.raw.split(/\s+/).length:0),0),0);
  const page=(kind,chap='')=>{pg={kind,chap,it:[],recto:pages.length%2===0};pg.x=D.ms?mi:pg.recto?mi:mo;pages.push(pg);y=mt;flt=null;return pg};
  const txt=(t,f,s,x,b,o)=>pg.it.push({k:'t',t,f,s,x,b,...o});
  const mid=(t,f,s,top,w=cw,x=pg.x)=>{const out=[];let l='';for(const q of t.split(/\s+/)){const n=l?l+' '+q:q;if(l&&wid(n,f,s)>w){out.push(l);l=q}else l=n}if(l)out.push(l);for(const q of out){txt(q,f,s,x+(w-wid(q,f,s))/2,top+s*.98);top+=s*1.22}return top};
  const orn=(top,w)=>{const s=w/240;pg.it.push({k:'p',d:Orn.rule(D.orn),x:pg.x+(cw-w)/2,y:top,s});return top+40*s};
  /* text -> pieces: a piece breaks after a space or a long dash; it may mix roman and italic */
  const pieces=runs=>{const P=[];let sp=false,cur=null;const end=()=>{if(cur){P.push(cur);cur=null}};
    for(const r of runs)for(const m of r.t.matchAll(/([ \t\n\r]+)|((?:[^\s—]|[\u00a0\u202f])*—+|(?:[^\s—]|[\u00a0\u202f])+)/g)){if(m[1]){end();sp=true;continue}const f=r.i?I:F;if(!cur)cur={sp,p:[],w:0};sp=false;const bits=hy&&/^\p{P}*\p{Ll}{6,}\p{P}*$/u.test(m[2])?hy(m[2]):[m[2]];bits.forEach((q,n)=>{if(!cur)cur={sp:false,p:[],w:0};cur.p.push([q,f]);cur.w+=wid(q,f,z);if(n<bits.length-1){cur.hy=wid('-',f,z);end()}});if(/—$/.test(m[2]))end()}end();if(P[0])P[0].sp=false;return P};
  const S=wid(' ',F,z);
  function even(P,first){ /* choose all the breaks of a paragraph together, for even spacing */
    const n=P.length,best=Array(n+1).fill(1e18),from=Array(n+1).fill(0);best[0]=0;
    for(let i=0;i<n;i++){if(best[i]>=1e18)continue;const av=cw-(i?0:first);let w=0,g=0;
      for(let j=i;j<n;j++){if(j>i&&P[j].sp){w+=S;g++}w+=P[j].w;const hw=P[j].hy&&j<n-1?P[j].hy:0;if(w>av&&j>i)break;if(w+hw>av&&j>i)continue;const last=j===n-1,sl=Math.max(0,av-w-hw);let c=last?(j===i&&n>1&&P[j].w<z*2?av*av*.3:0):g?(sl/g/S)**2*900+sl*sl*.02:sl*sl*4;if(hw)c+=260+(i&&P[i-1].hy?1200:0);if(w>av)c=1e6;if(best[i]+c<best[j+1]){best[j+1]=best[i]+c;from[j+1]=i}}}
    const L=[];for(let e=n;e>0;e=from[e])L.unshift([from[e],e]);return L}
  const line=(P,a,b,x,av,last)=>{let w=0,g=0;for(let i=a;i<b;i++){if(i>a&&P[i].sp){w+=S;g++}w+=P[i].w}const hx=!last&&P[b-1].hy?P[b-1].hy:0;w+=hx;const ex=D.justify&&!last&&g?Math.min((av-w)/g,z*1.1):0;let u=x;const bl=y+(lh-z)/2+z*.76;for(let i=a;i<b;i++){if(i>a&&P[i].sp)u+=S+ex;let q=0;for(;q<P[i].p.length;q++){let [t,f]=P[i].p[q],e=q===P[i].p.length-1;let v=wid(t,f,z);while(e&&P[i].hy&&i+1<b&&P[i+1].p[0][1]===f){i++;q=0;t+=P[i].p[0][0];v+=wid(P[i].p[0][0],f,z);e=P[i].p.length===1}if(e&&i===b-1&&hx)t+='-';txt(t,f,z,u,bl,{sp:e&&i+1<b&&P[i+1].sp});u+=v}}y+=lh};
  const next=()=>page('text',pg.chap);
  function para(runs,ind,drop){
    let P=pieces(runs);if(!P.length)return;let dw=0,dl=0;
    if(drop){const m=/^([“"«‘]?\s?)([\p{L}])/u.exec(P[0].p[0][0]),wide=P.reduce((a,p)=>a+p.w+S,0);
      if(m&&wide>cw*2.6&&y+lh*3<bottom){const f=T==='script'||T==='courier'?F:T,ds=(2*lh+z*capH(F))/capH(f),L=m[0].trim(),p0=P[0].p[0];P[0].w-=wid(p0[0],p0[1],z);p0[0]=p0[0].slice(m[0].length);P[0].w+=wid(p0[0],p0[1],z);
        const q=L.length>1?wid(L[0],F,z*1.6):0;if(q)txt(L[0],F,z*1.6,pg.x-q*.2,y+(lh-z)/2+z*1.25);txt(L.slice(-1),f,ds,pg.x+q*.8,y+2*lh+(lh-z)/2+z*.76);dw=q*.8+wid(L.slice(-1),f,ds)+z*.28;dl=3;ind=0;if(!P[0].p[0][0]){P[0].p.shift();if(!P[0].p.length)P.shift()}if(P[0])P[0].sp=false}}
    if(!dl&&!(flt&&y<flt.y)){const L=even(P,ind);let r=Math.floor((bottom-y+.5)/lh);if(r<1||(r===1&&L.length>1)){next();r=1e3}
      for(let i=0;i<L.length;i++){const left=L.length-i,fit=Math.floor((bottom-y+.5)/lh);if(fit<1||(fit===1&&left===2&&i>1))next();line(P,L[i][0],L[i][1],pg.x+(i?0:ind),cw-(i?0:ind),i===L.length-1)}}
    else for(let i=0,n=0;i<P.length;n++){if(y+lh>bottom+.5)next();const f=flt&&y<flt.y-1?flt:null,off=(n?0:ind)+(n<dl?dw:0),av=cw-off-(f?f.w:0),x=pg.x+off+(f&&f.side==='left'?f.w:0);let w=P[i].w,j=i+1;while(j<P.length){const q=(P[j].sp?S:0)+P[j].w;if(w+q>av)break;w+=q;j++}while(j-1>i&&j<P.length&&P[j-1].hy&&w+P[j-1].hy>av){j--;w-=P[j].w+(P[j].sp?S:0)}line(P,i,j,x,av,j===P.length);i=j}
    y+=D.gap*z}
  function pic(id){const p=B.pics[id];if(!p||!D.pics)return;const side=p.place==='left'||p.place==='right',w=cw*(side?Math.min(.5,pct[p.size]||.5):pct[p.size]||.68);let iw=w,ih=w*p.h/p.w;const mh=(bottom-mt)*.86;if(ih>mh){iw*=mh/ih;ih=mh}const cs=z*.84,ch=p.cap?Math.ceil(wid(p.cap,I,cs)/(side?iw:cw*.85))*cs*1.22+cs*.5:0;
    if(flt&&y<flt.y)y=flt.y;flt=null;if(y+ih+ch+lh*.5>bottom)next();
    const x=side?(p.place==='left'?pg.x:pg.x+cw-iw):pg.x+(cw-iw)/2,top=y+(y>mt+1?lh*.45:0);pg.it.push({k:'i',id,x,y:top,w:iw,h:ih});if(p.cap)mid(p.cap,I,cs,top+ih+cs*.45,side?iw:cw*.85,side?x:pg.x+cw*.075);
    if(side)flt={side:p.place,w:iw+z*1.1,y:top+ih+ch+lh*.25};else y=top+ih+ch+lh*.75}
  /* front matter */
  if(D.cover&&B.pics[D.cover]&&!D.ms){page('cover').it.push({k:'i',id:D.cover,cover:true});page('blank')}
  const start=pages.length;
  if(D.titlep){page('front');if(D.ms){txt(B.author||'',F,z,mi,mt+z);const c=`about ${(total<1000?total:Math.round(total/1000)*1000).toLocaleString('en')} words`;txt(c,F,z,W-mo-wid(c,F,z),mt+z);y=mid(B.title,F,z,H*.4)+lh*.4;if(B.author)mid('by '+B.author,F,z,y)}
    else{y=mid(B.title,T,D.tsize*1.65,H*.26);if(D.ornT)y=orn(y+z,Math.min(cw*.66,240));if(B.author)mid(B.author,F,z*1.35,y+z*1.5)}
    if(D.dedication.trim()&&!D.ms){page('front');page('front');mid(D.dedication.trim(),I,z*1.05,H*.32,cw*.75,pg.x+cw*.125)}}
  const tocL=[],tocLines=B.chapters.length+B.chapters.filter(c=>c.part).length,tl=lh*1.15,per0=Math.floor((bottom-mt-D.tsize*3)/tl),per=Math.floor((bottom-mt)/tl);let tocAt=-1;
  if(D.toc&&B.chapters.length>1){if(D.titlep&&pages.length%2)page('front');tocAt=pages.length;page('front');for(let n=tocLines-per0;n>0;n-=per)page('front')}
  const zero=pages.length;const odd=()=>{if((pages.length-zero)%2)page('blank')};if(zero%2&&!D.ms)page('blank');const base=pages.length;
  /* chapters */
  B.chapters.forEach((c,ci)=>{
    if(c.part){if(D.right)while((pages.length-base)%2)page('blank');page('open',c.title);tocL.push([c.part,pages.length,1]);y=mid(c.part,T,D.tsize*1.35,H*.36);if(D.ornT)orn(y+z*.6,Math.min(cw*.55,200))}
    if(D.right)while((pages.length-base)%2)page('blank');page('open',c.title);tocL.push([c.title,pages.length,0]);
    y=mt+(bottom-mt)*(D.ms?.3:.12);y=mid(c.title,T,D.tsize,y);if(D.ornT)y=orn(y+z*.5,Math.min(cw*.55,190));y=Math.max(y+lh*1.2,mt+(bottom-mt)*(D.ms?.4:.27));
    let first=true,fresh=true;for(const p of Files.paras(c.text)){
      if(p.brk){if(flt&&y<flt.y)y=flt.y;if(y+lh*3>bottom)next();y+=lh*.5;if(D.ornB&&!D.ms)orn(y-lh*.05,Math.min(cw*.3,(lh)*6)),y+=lh;else{txt(D.brk,F,z,pg.x+(cw-wid(D.brk,F,z))/2,y+(lh-z)/2+z*.76);y+=lh}y+=lh*.5;first=true;continue}
      if(p.pic){pic(p.pic);continue}
      para(p.runs,first&&!D.ms?0:D.indent*MM,fresh&&D.drop);first=fresh=false}});
  /* contents, now that the pages are known */
  const num=i=>D.ms?i-start+1:i-base+1;
  if(tocAt>=0){let i=tocAt;pg=pages[i];y=mid({fr:'Table des matières'}[B.lang]||'Contents',T,D.tsize,mt)+z*1.4;const parts=tocL.some(q=>q[2]);for(const [t,p,part] of tocL){if(y+tl>bottom){pg=pages[++i];y=mt}if(!pg)break;const n=String(num(p-1)),nw=wid(n,F,z),b=y+z;let s=t;while(wid(s,part?I:F,z)>cw-nw-z*2)s=s.slice(0,-2);txt(s,part?I:F,z,pg.x+(part||!parts?0:z),b,{to:p-1});txt(n,F,z,pg.x+cw-nw,b);y+=tl}}
  pages.forEach((p,i)=>{if(!/text|open/.test(p.kind)||i<(D.ms?start:base))return;pg=p;const n=String(num(i));
    if(D.ms){const s=[(B.author||'').trim().split(/\s+/).pop(),B.title.toUpperCase(),n].filter(Boolean).join(' / ');txt(s,F,z,W-mo-wid(s,F,z),mt*.55);return}
    if(D.nums)txt(n,F,z*.92,p.x+(cw-wid(n,F,z*.92))/2,H-mb*.45);
    if(D.heads&&p.kind==='text'){let s=p.recto?p.chap:B.title;while(wid(s,I,z*.92)>cw)s=s.slice(0,-2);txt(s,I,z*.92,p.x+(cw-wid(s,I,z*.92))/2,mt*.62)}
    if(D.sides&&p.kind==='text'){const g=8,room=Math.min(mi,mo)-g,w=Math.min(44,room*.82),sc=w/80,h=bottom-mt;if(w>12)for(const x of [p.x/2-w/2,p.x+cw+(W-p.x-cw)/2-w/2])p.it.push({k:'p',d:Orn.side(D.orn,h/sc),x:x+10*sc,y:mt,s:sc,soft:true})}});
  return{pages,W,H,toc:tocL,base}}

const imgs=new Map();const img=src=>{let i=imgs.get(src);if(!i){i=new Image();i.src=src;imgs.set(src,i)}return i.decode().then(()=>i,()=>null)};
async function draw(cv,L,n,pics,hpx){
  const p=L.pages[n],k=hpx/L.H,d=Math.min(3,devicePixelRatio||1),c=cv.getContext('2d');cv.width=L.W*k*d;cv.height=hpx*d;cv.style.width=L.W*k+'px';cv.style.height=hpx+'px';
  const im=await Promise.all(p.it.filter(i=>i.k==='i').map(i=>img(pics.get(i.id)||'')));c.setTransform(k*d,0,0,k*d,0,0);c.fillStyle='#fffdf8';c.fillRect(0,0,L.W,L.H);c.fillStyle='#1b1917';c.fontKerning='none';let q=0,last='';
  for(const i of p.it){if(i.k==='t'){const f=face(i.f,i.s);if(f!==last)c.font=last=f;c.fillText(i.t,i.x,i.b)}
    else if(i.k==='p'){c.save();if(i.soft)c.fillStyle='#8d8780';c.translate(i.x,i.y);c.scale(i.s,i.s);c.fill(new Path2D(i.d));c.restore()}
    else{const m=im[q++];if(!m)continue;if(i.cover){const s=Math.max(L.W/m.width,L.H/m.height);c.drawImage(m,(L.W-m.width*s)/2,(L.H-m.height*s)/2,m.width*s,m.height*s)}else c.drawImage(m,i.x,i.y,i.w,i.h)}}}

const script=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(src))};document.head.append(s)});
async function pdf(B,D,pics,tick){
  await load(D);await script('vendor/pdf-lib.js');await script('vendor/fontkit.js');const P=PDFLib,L=layout(B,D),doc=await P.PDFDocument.create();doc.registerFontkit(fontkit);
  doc.setTitle(B.title,{showInWindowTitleBar:true});if(B.author)doc.setAuthor(B.author);doc.setLanguage(B.lang);doc.setCreator('Typewriter 2099');doc.setProducer('Typewriter 2099');
  const fonts={},ims={},ink=P.rgb(.09,.08,.075);const used=new Set(L.pages.flatMap(p=>p.it.filter(i=>i.k==='t').map(i=>i.f)));for(const f of used)fonts[f]=await doc.embedFont(await(await fetch(`fonts/print/${f}.ttf`)).arrayBuffer());
  for(const id of new Set(L.pages.flatMap(p=>p.it.filter(i=>i.k==='i').map(i=>i.id)))){const u=pics.get(id);if(u)ims[id]=await(u.startsWith('data:image/png')?doc.embedPng(u):doc.embedJpg(u))}
  const refs=[];let n=0;
  for(const p of L.pages){const g=doc.addPage([L.W,L.H]),key={},ops=[];refs.push(g.ref);
    for(const i of p.it){if(i.k==='p')g.drawSvgPath(i.d,{x:i.x,y:L.H-i.y,scale:i.s,color:i.soft?P.rgb(.555,.53,.5):ink});
      else if(i.k==='i'){const m=ims[i.id];if(!m)continue;if(i.cover){const s=Math.max(L.W/m.width,L.H/m.height);g.drawImage(m,{x:(L.W-m.width*s)/2,y:(L.H-m.height*s)/2,width:m.width*s,height:m.height*s})}else g.drawImage(m,{x:i.x,y:L.H-i.y-i.h,width:i.w,height:i.h})}}
    ops.push(P.pushGraphicsState(),P.setFillingColor(ink),P.beginText());let lf='';
    for(const i of p.it)if(i.k==='t'){const f=fonts[i.f];key[i.f]??=g.node.newFontDictionary(f.name,f.ref);const w=i.f+i.s;if(w!==lf){ops.push(P.setFontAndSize(key[i.f],i.s));lf=w}ops.push(P.setTextMatrix(1,0,0,1,i.x,L.H-i.b),P.showText(f.encodeText(i.sp?i.t+' ':i.t)))}
    ops.push(P.endText(),P.popGraphicsState());g.pushOperators(...ops);if(++n%40===0){tick?.(n/L.pages.length);await new Promise(r=>setTimeout(r))}}
  /* bookmarks */
  if(L.toc.length){const c=doc.context,root=c.nextRef(),R=L.toc.map(()=>c.nextRef());L.toc.forEach(([t,p],i)=>{const o={Title:P.PDFHexString.fromText(t||'Untitled'),Parent:root,Dest:[refs[p-1],'Fit']};if(i)o.Prev=R[i-1];if(i<R.length-1)o.Next=R[i+1];c.assign(R[i],c.obj(o))});c.assign(root,c.obj({Type:'Outlines',First:R[0],Last:R[R.length-1],Count:R.length}));doc.catalog.set(P.PDFName.of('Outlines'),root)}
  return new Blob([await doc.save()],{type:'application/pdf'})}
const odd=B=>/[^\s\u0020-\u007e\u00a0-\u017f\u0218-\u021b\u2010-\u2015\u2018-\u2022\u2026\u2030\u2039\u203a\u2042\u20ac\u2122\u2212]/.test(B.title+B.chapters.map(c=>c.title+c.text).join(''));
return{MM,SIZES,FONTS,TITLES,DEF,PRESETS,layout,load,draw,pdf,script,odd,tf,pct,print}})();
