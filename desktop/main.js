/* Typewriter 2099 for Windows: a window around the same files as the web version, with real files on disk.
   - the pages are served from inside the program (typewriter://app/), so nothing listens on the network
   - books are also written to Documents\Typewriter 2099 as you type
   - reading voices and piano sets are fetched once from the project page, then kept
   - a new version is offered, never forced, and falls back to the built-in one if it does not start */
const {app,BrowserWindow,protocol,ipcMain,dialog,shell,session,Menu,net}=require('electron'),fs=require('fs'),fsp=fs.promises,path=require('path'),crypto=require('crypto'),{Readable}=require('stream');
const HOME=process.env.TW_HOME||'https://achrxf.github.io/Typewriter-2099/',BUILT=path.join(__dirname,'site');
if(process.env.TW_DATA)app.setPath('userData',process.env.TW_DATA);
app.setName('Typewriter 2099');if(process.platform==='win32')app.setAppUserModelId('achrxf.typewriter2099');
if(!app.requestSingleInstanceLock()){app.quit();return}
const DATA=app.getPath('userData'),CONF=path.join(DATA,'window.json'),EXTRA=path.join(DATA,'Extras'),SITES=path.join(DATA,'Versions');
let conf={};try{conf=JSON.parse(fs.readFileSync(CONF,'utf8'))}catch{}const keep=()=>{try{fs.mkdirSync(DATA,{recursive:true});fs.writeFileSync(CONF,JSON.stringify(conf))}catch{}};
const readV=d=>{try{return JSON.parse(fs.readFileSync(path.join(d,'version.json'),'utf8')).v}catch{return 0}};
/* which copy of the pages to show: the newest that has proved it starts */
let site=BUILT;if(conf.site&&conf.site>readV(BUILT)&&!conf.bad?.includes(conf.site)&&readV(path.join(SITES,String(conf.site)))===conf.site){site=path.join(SITES,String(conf.site));if(conf.trying===conf.site){conf.bad=[...conf.bad||[],conf.site];delete conf.trying;site=BUILT;keep()}else if(conf.proved!==conf.site){conf.trying=conf.site;keep()}}

/* ---------- serving the pages ---------- */
protocol.registerSchemesAsPrivileged([{scheme:'typewriter',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true,codeCache:true}}]);
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',webmanifest:'application/manifest+json',wasm:'application/wasm',woff2:'font/woff2',ttf:'font/ttf',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',webm:'audio/webm',bin:'application/octet-stream'};
const HEAD={'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp','Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
const big=/^(voices\/[a-z]+\.bin|music\/[a-z]+\.webm)$/;
async function file(f,req){const st=await fsp.stat(f),h={...HEAD,'Content-Type':TYPE[path.extname(f).slice(1)]||'application/octet-stream','Accept-Ranges':'bytes'},r=/^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range')||'');
  if(r){const a=+r[1],b=Math.min(st.size-1,r[2]?+r[2]:st.size-1);if(a>b)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${st.size}`}});return new Response(Readable.toWeb(fs.createReadStream(f,{start:a,end:b})),{status:206,headers:{...h,'Content-Length':String(b-a+1),'Content-Range':`bytes ${a}-${b}/${st.size}`}})}
  return new Response(st.size?Readable.toWeb(fs.createReadStream(f)):null,{headers:{...h,'Content-Length':String(st.size)}})}
/* voices and music: from this computer if they are here, otherwise fetched once */
const coming=new Map();
async function extra(p,req){for(const d of [BUILT,EXTRA]){const f=path.join(d,p);if(fs.existsSync(f))return file(f,req)}
  if(coming.has(p)){await coming.get(p);const f=path.join(EXTRA,p);return fs.existsSync(f)?file(f,req):new Response('',{status:503,headers:HEAD})}
  const r=await net.fetch(HOME+p,{cache:'no-store',headers:{'Accept-Encoding':'identity'}});if(!r.ok||!r.body)return new Response('',{status:r.status,headers:HEAD});
  const f=path.join(EXTRA,p),part=f+'.part';await fsp.mkdir(path.dirname(f),{recursive:true});const out=fs.createWriteStream(part),want=r.headers.get('content-encoding')?0:+r.headers.get('content-length')||0;let got=0,fine;coming.set(p,new Promise(ok=>fine=ok));
  const done=async ok=>{await new Promise(r=>out.end(r));try{if(ok&&got>1e6&&(!want||want===got))await fsp.rename(part,f);else await fsp.rm(part,{force:true})}catch{}coming.delete(p);fine()};
  /* the file is finished even if the page stops listening */
  const rd=r.body.getReader();let ctl=null;const body=new ReadableStream({start(c){ctl=c},cancel(){ctl=null}});
  (async()=>{try{for(;;){const{done:end,value}=await rd.read();if(end)break;got+=value.length;if(!out.write(value))await new Promise(r=>out.once('drain',r));try{ctl?.enqueue(value)}catch{ctl=null}}await done(true);try{ctl?.close()}catch{}}catch(e){await done(false);try{ctl?.error(e)}catch{}}})();
  return new Response(body,{headers:{...HEAD,'Content-Type':TYPE[path.extname(p).slice(1)],...(want?{'Content-Length':String(want)}:{})}})}
async function serve(req){try{const u=new URL(req.url);if(u.host!=='app'||req.method!=='GET'&&req.method!=='HEAD')return new Response('',{status:404});const p=decodeURIComponent(u.pathname).replace(/^\/+/,'')||'index.html';if(p.includes('..')||p.includes('\\')||p.includes('\0'))return new Response('',{status:404});
    if(big.test(p))return await extra(p,req);
    const f=path.join(site,p);if(f!==site&&!f.startsWith(site+path.sep))return new Response('',{status:404});
    if(!fs.existsSync(f)&&fs.existsSync(path.join(BUILT,p)))return await file(path.join(BUILT,p),req);return await file(f,req)}catch{return new Response('',{status:404,headers:HEAD})}}

/* ---------- books on disk ---------- */
const books=()=>conf.folder||path.join(process.env.TW_DOCS||app.getPath('documents'),'Typewriter 2099');
const safe=n=>{n=String(n);if(!n||n.length>180||/[\\/:*?"<>|\0]/.test(n)||/^\.+$/.test(n))throw new Error('name');return path.join(books(),n)};
const own=(n,f)=>ipcMain.handle(n,(e,...a)=>{if(new URL(e.senderFrame.url).origin!=='typewriter://app'&&!e.senderFrame.url.startsWith('typewriter://app/'))throw new Error('no');return f(...a)});
let win=null;
own('info',()=>({folder:books(),v:readV(site),shell:app.getVersion()}));
own('read',async n=>{try{return await fsp.readFile(safe(n),'utf8')}catch{return null}});
own('list',async()=>{try{return(await fsp.readdir(books())).filter(n=>/\.json$/i.test(n))}catch{return[]}});
/* written beside, then swapped in, so a power cut never leaves half a book; a month of daily copies is kept */
own('write',async(n,d)=>{const f=safe(n);await fsp.mkdir(books(),{recursive:true});const t=f+'.tmp';const h=await fsp.open(t,'w');try{await h.writeFile(d);await h.sync()}finally{await h.close()}for(let i=0;;i++)try{await fsp.rename(t,f);break}catch(e){if(i>5)throw e;await new Promise(r=>setTimeout(r,120*(i+1)))}
  const m=/^(.*) \d{4}-\d\d-\d\d\.json$/.exec(n);if(m){const old=(await fsp.readdir(books())).filter(x=>x.startsWith(m[1]+' ')&&/^ \d{4}-\d\d-\d\d\.json$/.test(x.slice(m[1].length))).sort();for(const x of old.slice(0,-30))await fsp.rm(path.join(books(),x),{force:true})}return true});
own('pick',async()=>{const r=await dialog.showOpenDialog(win,{title:'Where should your books be kept?',defaultPath:books(),properties:['openDirectory','createDirectory']});if(r.canceled||!r.filePaths[0])return null;conf.folder=r.filePaths[0];keep();return books()});
own('show',()=>{fs.mkdirSync(books(),{recursive:true});return shell.openPath(books())});
own('save',async(n,d)=>{const name=String(n).replace(/[\\/:*?"<>|\0]/g,' ').slice(0,160),r=process.env.TW_SAVE?{filePath:path.join(process.env.TW_SAVE,name)}:await dialog.showSaveDialog(win,{defaultPath:path.join(conf.last||app.getPath('documents'),name),filters:[{name:path.extname(name).slice(1).toUpperCase()+' file',extensions:[path.extname(name).slice(1)]},{name:'All files',extensions:['*']}]});if(!r.filePath)return false;await fsp.writeFile(r.filePath,Buffer.from(d));conf.last=path.dirname(r.filePath);keep();return true});

/* ---------- new versions ---------- */
let next=null;const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
own('check',async()=>{try{const r=await net.fetch(HOME+'version.json',{cache:'no-store'});if(!r.ok)return null;const m=await r.json();if(!Number.isInteger(m.v)||m.v<=readV(site)||conf.bad?.includes(m.v)||(m.shell||1)>1)return null;next=m;return{v:m.v,what:String(m.what||'').slice(0,300)}}catch{return null}});
own('update',async()=>{const m=next;if(!m)return false;const d=path.join(SITES,String(m.v)),t=d+'.new';await fsp.rm(t,{recursive:true,force:true});
  try{for(const[p,h]of Object.entries(m.files)){if(!/^[\w][\w./-]*$/.test(p)||p.includes('..'))throw new Error('path');let b=null;for(const s of [site,BUILT])try{const q=await fsp.readFile(path.join(s,p));if(hash(q)===h){b=q;break}}catch{}
      if(!b){const r=await net.fetch(HOME+p+'?v='+m.v,{cache:'no-store'});if(!r.ok)throw new Error(p);b=Buffer.from(await r.arrayBuffer());if(hash(b)!==h)throw new Error('changed '+p)}const f=path.join(t,p);await fsp.mkdir(path.dirname(f),{recursive:true});await fsp.writeFile(f,b)}
    await fsp.writeFile(path.join(t,'version.json'),JSON.stringify(m));await fsp.rm(d,{recursive:true,force:true});await fsp.rename(t,d);conf.site=m.v;delete conf.trying;keep();return true}catch(e){console.error(e);await fsp.rm(t,{recursive:true,force:true});return false}});
own('have',p=>big.test(p)&&[BUILT,EXTRA].some(d=>fs.existsSync(path.join(d,p))));
own('restart',()=>{leaving=true;app.relaunch();app.quit()});
/* the page says it has started: this version is good */
own('alive',()=>{if(conf.trying){conf.proved=conf.trying;delete conf.trying;keep()}return true});

/* ---------- the window ---------- */
let leaving=false,asked=false;
function open(){const b=conf.at||{};win=new BrowserWindow({width:b.width||1440,height:b.height||900,x:b.x,y:b.y,minWidth:420,minHeight:480,show:false,title:'Typewriter 2099',backgroundColor:'#8d8e9c',autoHideMenuBar:true,icon:path.join(__dirname,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false,backgroundThrottling:false}});
  if(b.max!==false)win.maximize();win.once('ready-to-show',()=>win?.show());setTimeout(()=>{if(win&&!win.isVisible())win.show()},3000);win.loadURL('typewriter://app/index.html');
  const c=win.webContents;c.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return{action:'deny'}});c.on('will-navigate',(e,u)=>{if(!u.startsWith('typewriter://app/'))e.preventDefault()});
  c.on('before-input-event',(e,i)=>{if(i.type!=='keyDown')return;if(i.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}if(i.control&&!i.alt&&(i.key==='+'||i.key==='=')){c.setZoomLevel(Math.min(4,c.getZoomLevel()+.5));e.preventDefault()}if(i.control&&!i.alt&&i.key==='-'){c.setZoomLevel(Math.max(-3,c.getZoomLevel()-.5));e.preventDefault()}if(i.control&&!i.alt&&i.key==='0'){c.setZoomLevel(0);e.preventDefault()}});
  c.on('render-process-gone',()=>{if(!leaving)win.loadURL('typewriter://app/index.html')});
  /* closing waits until the last words are on disk */
  win.on('close',e=>{const n=win.isMaximized();conf.at={...(n||win.isFullScreen()?conf.at||win.getNormalBounds():win.getBounds()),max:n};keep();if(asked)return;e.preventDefault();asked=true;const go=()=>{if(win){win.destroy();win=null}};c.send('closing');ipcMain.once('closed',go);setTimeout(go,5000)});
  win.on('closed',()=>{win=null;app.quit()})}
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});app.on('window-all-closed',()=>app.quit());
if(process.env.TW_DATA)process.on('SIGUSR2',()=>win?.close()); // for the tests
app.whenReady().then(()=>{Menu.setApplicationMenu(null);protocol.handle('typewriter',serve);session.defaultSession.setPermissionRequestHandler((w,p,ok)=>ok(['fullscreen','clipboard-sanitized-write'].includes(p)));session.defaultSession.setPermissionCheckHandler((w,p)=>['fullscreen','clipboard-sanitized-write'].includes(p));open()});
