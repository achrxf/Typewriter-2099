"""python3 tools/stage.py <electron folder>: puts the program and the pages into an unpacked Electron"""
import json,os,shutil,sys
os.chdir(os.path.join(os.path.dirname(__file__),'..'));app=os.path.join(sys.argv[1],'resources','app')
shutil.rmtree(app,ignore_errors=True);os.makedirs(app+'/site')
for f in('main.js','preload.js','package.json'):shutil.copy('desktop/'+f,app)
shutil.copy('icon-512.png',app+'/icon.png')
for f in [*json.load(open('version.json'))['files'],'version.json']:
    d=os.path.join(app,'site',f);os.makedirs(os.path.dirname(d),exist_ok=True);shutil.copy(f,d)
try:os.remove(os.path.join(sys.argv[1],'resources','default_app.asar'))
except FileNotFoundError:pass
print('staged',app)
