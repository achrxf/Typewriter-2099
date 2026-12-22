/* Reading and writing book files: Word, EPUB, Markdown, plain text. No libraries. */
const Files=(()=>{
const enc=new TextEncoder(),dec=new TextDecoder();
const X=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
const BRK=/^\s*(#|\*\s*\*\s*\*|⁂)\s*$/;
/* chapter text -> [{brk:true} | {runs:[{t,i}]}] */
function runs(t){const out=[];let k=0;for(const m of t.matchAll(/\*(?!\s)([^*\n]*[^*\s])\*/g)){if(m.index>k)out.push({t:t.slice(k,m.index)});out.push({t:m[1],i:true});k=m.index+m[0].length}if(k<t.length)out.push({t:t.slice(k)});return out}
const paras=text=>text.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>BRK.test(l)?{brk:true}:{runs:runs(l),raw:l});

/* zip, stored without compression */
const T=new Uint32Array(256).map((_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n});
const crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return ~c>>>0};
function zip(files){
  const parts=[],cen=[];let off=0;const d=new Date(),time=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1,date=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate();
  for(const [name,data] of files){const n=enc.encode(name),b=typeof data==='string'?enc.encode(data):data,c=crc(b);
    const h=(sig,extra)=>{const v=new DataView(new ArrayBuffer(extra?46:30));let p=0;const w2=x=>{v.setUint16(p,x,true);p+=2},w4=x=>{v.setUint32(p,x,true);p+=4};w4(sig);if(extra)w2(20);w2(20);w2(0x800);w2(0);w2(time);w2(date);w4(c);w4(b.length);w4(b.length);w2(n.length);w2(0);if(extra){w2(0);w2(0);w2(0);w4(0);w4(off)}return new Uint8Array(v.buffer)};
    cen.push(h(0x02014b50,true),n);const l=h(0x04034b50);parts.push(l,n,b);off+=l.length+n.length+b.length}
  const size=cen.reduce((a,x)=>a+x.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,size,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,new Uint8Array(e.buffer)])}
async function unzip(buf,want){
  const v=new DataView(buf),u=new Uint8Array(buf);let e=buf.byteLength-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw 0;
  let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i--;){const m=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),name=dec.decode(u.subarray(p+46,p+46+nl)),o=v.getUint32(p+42,true);
    if(name===want){const s=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),d=u.subarray(s,s+cs);return dec.decode(m?await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer():d)}
    p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true)}
  throw 0}

/* Word, in standard manuscript format */
function docx(b,count){
  const r=(t,pr='')=>`<w:r>${pr?`<w:rPr>${pr}</w:rPr>`:''}<w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const p=(inner,pr='')=>`<w:p><w:pPr>${pr}</w:pPr>${inner}</w:p>`,mid='<w:ind w:firstLine="0"/><w:jc w:val="center"/>';
  const near=count<1000?count:Math.round(count/1000)*1000;let body='';
  body+=p(r(b.author||'')+'<w:r><w:tab/></w:r>'+r(`about ${near.toLocaleString('en-US')} words`),'<w:tabs><w:tab w:val="right" w:pos="9026"/></w:tabs><w:ind w:firstLine="0"/>');
  body+=p(r(b.title),'<w:spacing w:before="4400"/>'+mid)+(b.author?p(r('by '+b.author),mid):'');
  for(const c of b.chapters){
    if(c.part)body+=p(r(c.part),'<w:pStyle w:val="Heading1"/><w:pageBreakBefore/><w:spacing w:before="4400"/>');
    body+=p(r(c.title),'<w:pStyle w:val="Heading2"/><w:pageBreakBefore/><w:spacing w:before="2400" w:after="480"/>');
    for(const q of paras(c.text))body+=q.brk?p(r('#'),mid):p(q.runs.map(x=>r(x.t,x.i?'<w:i/>':'')).join(''))}
  const W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const last=(b.author||'').trim().split(/\s+/).pop(),head=[last,b.title].filter(Boolean).join(' / ')+' / ';
  const hd=(id,n,sz)=>`<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:ind w:firstLine="0"/><w:jc w:val="center"/><w:outlineLvl w:val="${sz}"/></w:pPr></w:style>`;
  return zip([
  ['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>'],
  ['_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/_rels/document.xml.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="r2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>'],
  ['word/styles.xml',H+`<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:widowControl w:val="0"/><w:spacing w:before="0" w:after="0" w:line="480" w:lineRule="auto"/><w:ind w:firstLine="720"/></w:pPr></w:style>${hd('Heading1','heading 1',0)}${hd('Heading2','heading 2',1)}</w:styles>`],
  ['word/header1.xml',H+`<w:hdr ${W}>${p(r(head)+'<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>2</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>','<w:spacing w:line="240" w:lineRule="auto"/><w:ind w:firstLine="0"/><w:jc w:val="right"/>')}</w:hdr>`],
  ['word/document.xml',H+`<w:document ${W}><w:body>${body}<w:sectPr><w:headerReference w:type="default" r:id="r2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/><w:titlePg/></w:sectPr></w:body></w:document>`]])}

function epub(b){
  const id='urn:uuid:'+(crypto.randomUUID?.()||'10000000-1000-4000-8000-'+Date.now().toString(16).padStart(12,'0')),L=b.lang||'en';
  const page=(t,inner)=>`<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${L}" xml:lang="${L}"><head><title>${X(t)}</title><link rel="stylesheet" href="s.css"/></head><body>${inner}</body></html>`;
  const docs=[['title.xhtml',b.title,`<h1>${X(b.title)}</h1><p class="c">${X(b.author||'')}</p>`,false]];
  b.chapters.forEach((c,i)=>{if(c.part)docs.push([`p${i}.xhtml`,c.part,`<h1>${X(c.part)}</h1>`,true]);
    docs.push([`c${i}.xhtml`,c.title,`<h2>${X(c.title)}</h2>`+paras(c.text).map((q,j,a)=>q.brk?'<p class="c b">* * *</p>':`<p${!j||a[j-1].brk?' class="n"':''}>${q.runs.map(x=>x.i?`<em>${X(x.t)}</em>`:X(x.t)).join('')}</p>`).join('\n'),true])});
  return zip([['mimetype','application/epub+zip'],
  ['META-INF/container.xml','<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="o/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],
  ['o/book.opf',`<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id" xml:lang="${L}"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">${id}</dc:identifier><dc:title>${X(b.title)}</dc:title><dc:language>${L}</dc:language>${b.author?`<dc:creator>${X(b.author)}</dc:creator>`:''}<meta property="dcterms:modified">${new Date().toISOString().slice(0,19)}Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="css" href="s.css" media-type="text/css"/>${docs.map((d,i)=>`<item id="d${i}" href="${d[0]}" media-type="application/xhtml+xml"/>`).join('')}</manifest><spine>${docs.map((d,i)=>`<itemref idref="d${i}"/>`).join('')}</spine></package>`],
  ['o/s.css','body{margin:5%;line-height:1.5}h1,h2{text-align:center;font-weight:normal;margin:25% 0 2em}h2{margin-top:15%}p{margin:0;text-indent:1.4em;text-align:justify}.n{text-indent:0}.c{text-align:center;text-indent:0}.b{margin:1em 0}'],
  ['o/nav.xhtml',page('Contents',`<nav epub:type="toc"><h2>Contents</h2><ol>${docs.filter(d=>d[3]).map(d=>`<li><a href="${d[0]}">${X(d[1]||'Untitled')}</a></li>`).join('')}</ol></nav>`)],
  ...docs.map(d=>['o/'+d[0],page(d[1],d[2])])])}

const md=b=>`# ${b.title}\n\n${b.author?b.author+'\n\n':''}`+b.chapters.map(c=>(c.part?`# ${c.part}\n\n`:'')+`## ${c.title}\n\n`+paras(c.text).map(q=>q.brk?'* * *':q.raw).join('\n\n')).join('\n\n')+'\n';
const txt=b=>`${b.title}\n${b.author||''}\n\n\n`+b.chapters.map(c=>(c.part?c.part+'\n\n\n':'')+c.title+'\n\n'+paras(c.text).map(q=>q.brk?'\n#\n':'    '+q.runs.map(x=>x.t).join('')).join('\n')).join('\n\n\n')+'\n';

/* bring a manuscript in: headings, or lines such as "Chapter Three", start chapters */
async function read(file,join){
  const L=[];const ext=file.name.split('.').pop().toLowerCase();
  if(ext==='docx'){
    const d=new DOMParser().parseFromString(await unzip(await file.arrayBuffer(),'word/document.xml'),'application/xml');
    for(const p of d.getElementsByTagName('w:p')){
      const st=p.getElementsByTagName('w:pStyle')[0]?.getAttribute('w:val')||'';let s='';
      for(const r of p.getElementsByTagName('w:r')){let t='';for(const n of r.childNodes){if(n.nodeName==='w:t')t+=n.textContent;else if(n.nodeName==='w:tab')t+=' ';else if(n.nodeName==='w:br'&&n.getAttribute('w:type')!=='page')t+='\n'}
        const i=r.getElementsByTagName('w:i')[0],on=i&&!/^(0|false)$/.test(i.getAttribute('w:val')||'');const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(t);s+=on&&m[2]?`${m[1]}*${m[2]}*${m[3]}`:t}
      s=s.replace(/\*\*/g,'');const h=/^(heading|titre|title)\s*(\d?)/i.exec(st);for(const l of s.split('\n'))L.push({t:l.trim(),h:h?+h[2]||1:0})}
  }else for(const l of (await file.text()).replace(/^\ufeff/,'').replace(/\r\n?/g,'\n').split('\n')){const m=/^(#{1,4})\s+(\S.*)$/.exec(l);const t=(m?m[2]:l).trim();
    L.push({t:ext==='md'?t.replace(/\*\*(.+?)\*\*/g,'$1').replace(/(^|[^\p{L}\p{N}_])_(?!\s)([^_]+)_(?![\p{L}\p{N}_])/gu,'$1*$2*'):t,h:m?m[1].length:0})}
  const lines=L.filter(x=>x.t),chapters=[];let part='',cur=null;
  const isPart=t=>/^(part|partie|book|livre)\s+(\d+|[ivxlc]+|[\p{L}]+)\b.{0,50}$/iu.test(t)&&!/[.,;]$/.test(t),isCh=t=>/^(chapter|chapitre|prologue|epilogue|épilogue)\b.{0,70}$/iu.test(t)&&!/[.,;]$/.test(t);
  const deep=Math.max(0,...lines.map(x=>x.h));
  for(const x of lines){const t=x.t.replace(/^\*+|\*+$/g,'');
    if(isPart(t)&&(x.h||t.length<30)){part=t;cur=null}
    else if(!BRK.test(x.t)&&(isCh(t)||x.h&&(x.h===deep||x.h>1))){cur={title:t,part,ps:[]};part='';chapters.push(cur)}
    else if(x.h)continue;
    else{if(!cur){cur={title:chapters.length||part?part||'Untitled':file.name.replace(/\.[^.]+$/,''),part:'',ps:[]};part='';chapters.push(cur)}cur.ps.push(BRK.test(x.t)?'#':x.t)}}
  if(!chapters.length&&L.some(x=>x.t))chapters.push({title:file.name.replace(/\.[^.]+$/,''),part:'',ps:lines.map(x=>x.t)});
  /* a title page before the first heading is not a chapter */
  if(chapters.length>1&&!lines[0].h&&!isCh(lines[0].t)||chapters.length>1&&lines[0].h&&lines[0].h<deep)if(chapters[0].ps.join(' ').split(/\s+/).length<=14&&chapters[0].title===file.name.replace(/\.[^.]+$/,''))chapters.shift();
  return chapters.map(c=>({title:c.title,part:c.part,text:join(c.ps)}))}
return{docx,epub,md,txt,read,paras,BRK}})();
