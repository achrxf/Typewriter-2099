"""python3 tools/release.py "What is new, in a sentence"
Raises the version: rewrites the ?v= numbers, the offline cache name and version.json, which the installed app reads to offer the update."""
import json,hashlib,re,os,sys,subprocess
os.chdir(os.path.join(os.path.dirname(__file__),'..'))
old=json.load(open('version.json')) if os.path.exists('version.json') else {'v':int(re.search(r'\?v=(\d+)',open('index.html').read())[1])}
v=old['v']+1
def sub(f,a,b):
    t=open(f,encoding='utf-8').read();t=re.sub(a,b,t);open(f,'w',encoding='utf-8').write(t)
sub('index.html',r'\?v=\d+',f'?v={v}');sub('sw.js',r"typewriter-2099-v\d+",f'typewriter-2099-v{v}')
skip=re.compile(r'^(voices/.*\.bin|music/.*\.webm|classics/.*\.book|desktop/|tools/|download/|version\.json|README\.md|CLAUDE\.md|\.)')
files=[f for f in subprocess.run(['git','ls-files','-co','--exclude-standard'],capture_output=True,text=True).stdout.split('\n') if f and not skip.match(f) and os.path.exists(f)]
json.dump({'v':v,'shell':1,'what':sys.argv[1] if len(sys.argv)>1 else '','files':{f:hashlib.sha256(open(f,'rb').read()).hexdigest() for f in sorted(files)}},open('version.json','w'),ensure_ascii=False,indent=0)
print('version',v,len(files),'files',round(sum(os.path.getsize(f) for f in files)/1e6,1),'MB')
