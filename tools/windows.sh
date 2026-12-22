#!/bin/bash
# tools/windows.sh <folder with electron win32-x64 unpacked in w64/ and nsis/>  ->  Typewriter2099-Setup-x.y.z.exe
set -e; W=$(realpath $1); R=$(realpath $(dirname $0)/..); VER=$(node -p "require('$R/desktop/package.json').version")
rm -rf $W/pkg; cp -r $W/w64 $W/pkg; cd $W/pkg
rm -f dxcompiler.dll dxil.dll LICENSES.chromium.html.bak; find locales -type f ! -name 'en-US.pak' ! -name 'en-GB.pak' ! -name 'fr.pak' -delete; mv electron.exe "Typewriter 2099.exe"
python3 $R/tools/stage.py $W/pkg
python3 - "$R/icon-512.png" $W/app.ico <<'P'
import sys;from PIL import Image
Image.open(sys.argv[1]).convert('RGBA').save(sys.argv[2],sizes=[(s,s) for s in(16,24,32,48,64,128,256)])
P
NODE_PATH=${TOOLS:-/tmp/hy/node_modules} node --input-type=module - "$W/pkg/Typewriter 2099.exe" $W/app.ico $VER <<'J'
import {createRequire} from 'module';const r=createRequire(process.env.NODE_PATH+'/x.js');const {pathToFileURL}=await import('url');const E=await import(pathToFileURL(r.resolve('resedit')).href),fs=await import('fs');const {NtExecutable,NtExecutableResource,Data,Resource}=E.default?.NtExecutable?E.default:E;
const [,,exe,ico,ver]=process.argv,x=NtExecutable.from(fs.readFileSync(exe),{ignoreCert:true}),res=NtExecutableResource.from(x),g=Resource.IconGroupEntry.fromEntries(res.entries);
Resource.IconGroupEntry.replaceIconsForResource(res.entries,g[0].id,g[0].lang,Data.IconFile.from(fs.readFileSync(ico)).icons.map(i=>i.data));
const v=Resource.VersionInfo.fromEntries(res.entries)[0],[a,b,c]=ver.split('.').map(Number);v.setFileVersion(a,b,c,0);v.setProductVersion(a,b,c,0);v.setStringValues(v.getAllLanguagesForStringValues()[0],{ProductName:'Typewriter 2099',FileDescription:'Typewriter 2099',CompanyName:'Achraf El Ghaffouli',LegalCopyright:'Achraf El Ghaffouli',OriginalFilename:'Typewriter 2099.exe',InternalName:'Typewriter 2099'});v.outputToResourceEntries(res.entries);res.outputResource(x);fs.writeFileSync(exe,Buffer.from(x.generate()));console.log('icon and name set')
J
cd $W; ls -p pkg | grep -v / | while read f; do echo "Delete \"\$INSTDIR\\$f\""; done > gone.nsh
NSISDIR=$W/nsis $W/nsis/linux/makensis -V2 -DOUT=$W/Typewriter2099-Setup-$VER.exe -DVER=$VER -DICO=$W/app.ico -DSRC=$W/pkg -DGONE=$W/gone.nsh -DKB=$(du -sk pkg | cut -f1) $R/desktop/installer.nsi
ls -la $W/*.exe; sha256sum $W/*.exe
