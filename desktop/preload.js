const {contextBridge,ipcRenderer:i}=require('electron');
contextBridge.exposeInMainWorld('desk',{...Object.fromEntries(['info','read','list','write','pick','show','save','check','update','restart','alive','have'].map(k=>[k,(...a)=>i.invoke(k,...a)])),closing:f=>i.on('closing',async()=>{try{await f()}catch{}i.send('closed')})});
