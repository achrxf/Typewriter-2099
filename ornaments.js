/* Ornaments drawn from curves, not pictures: one filled path each, so the page, PDF, Word and EPUB all share them. */
const Orn=(()=>{
const {sin,cos,PI,atan2,hypot,exp,max,round}=Math;
let out;const area=p=>p.reduce((a,[x,y],i)=>{const[u,v]=p[(i+1)%p.length];return a+x*v-u*y},0);
let map=p=>p;const poly=p=>{p=p.map(map);if(area(p)<0)p.reverse();out.push('M'+p.map(([x,y])=>x.toFixed(1)+' '+y.toFixed(1)).join('L')+'Z')};
const ribbon=(p,w)=>{const L=[],R=[],n=p.length;p.forEach(([x,y],i)=>{const a=p[max(0,i-1)],b=p[Math.min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,h=typeof w==='number'?w:w(i/(n-1)),nx=-(b[1]-a[1])/l*h,ny=(b[0]-a[0])/l*h;L.push([x+nx,y+ny]);R.push([x-nx,y-ny])});poly([...L,...R.reverse()])};
/* a line whose bend keeps tightening: a natural tendril */
const path=(x,y,a,len,k,g,n=64)=>{const p=[[x,y]],d=len/n;for(let i=0;i<n;i++){a+=k*exp(g*i*d)*d;x+=cos(a)*d;y+=sin(a)*d;p.push([x,y])}p.a=a;return p};
const dot=(x,y,r,s=1)=>poly(Array.from({length:20},(_,i)=>[x+r*cos(i*PI/10),y+r*s*sin(i*PI/10)]));
const ring=(x,y,r,w)=>{for(let q=0;q<2;q++)ribbon(Array.from({length:21},(_,i)=>[x+r*cos(q*PI+i*PI/20),y+r*sin(q*PI+i*PI/20)]),w)};
const gem=(x,y,w,h)=>poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]]);
const leaf=(x,y,a,l,w)=>{const c=cos(a),s=sin(a),L=[],R=[];for(let i=0;i<=12;i++){const t=i/12,h=w*sin(PI*t**.75),b=l*.16*sin(PI*t);L.push([x+c*l*t-s*(h+b),y+s*l*t+c*(h+b)]);R.push([x+c*l*t+s*(h-b),y+s*l*t-c*(h-b)])}poly([...L,...R.reverse()])};
const swell=(a,b)=>t=>a*(1-t)+b*sin(PI*Math.min(1,t*1.15))*.6+.22;
const curl=(x,y,a,len,k,g,w=1.5,ball=1.7)=>{const p=path(x,y,a,len,k,g);ribbon(p,swell(w*.6,w));const e=p[p.length-1];dot(e[0],e[1],ball);return p};
const on=(p,t,da,l,w)=>{const i=round(t*(p.length-2)),a=atan2(p[i+1][1]-p[i][1],p[i+1][0]-p[i][0]);leaf(p[i][0],p[i][1],a+da,l,w)};
const flip=c=>p=>[2*c-p[0],p[1]];
const side={
vine(H){const n=max(1,round(H/132)),p=H/n,st=y=>[30+8*sin(2*PI*y/p),y];ribbon(Array.from({length:n*40+1},(_,i)=>st(i*H/(n*40))),t=>.5+.75*sin(PI*Math.min(1,Math.max(0,Math.min(t,1-t)*8+.02))/2));
  for(let j=0;j<n;j++)for(const h of [0,1]){map=h?flip(30):q=>q;const y=(j+h/2)*p+p*.03,x=31;const c=curl(x,y,1.35,104,.0085,.0375,1.5);on(c,.14,-.9,13,2.6);on(c,.3,-.8,11,2.3);on(c,.24,1.1,9,1.9);on(c,.46,-.8,8,1.7);const d=curl(x+3,y+p*.13,1.0,34,-.03,.06,1.1,1.2);on(d,.3,.9,8,1.7)}map=q=>q},
filigree(H){const n=max(1,round(H/112)),p=H/n;for(let j=0;j<n;j++){const y=j*p;for(const v of [0,1])for(const h of [0,1]){map=([a,b])=>[h?60-a:a,v?2*y+p-b:b];const c=curl(30,y+3,.55,78,.022,.03,1.7,1.9);on(c,.2,-.7,9,1.8);on(c,.36,-.7,7,1.5);const d=curl(31,y+p*.3,1.2,36,-.035,.055,1.1,1.3);on(d,.35,.8,6,1.3)}map=q=>q;gem(30,y+p/2,3,7.5);dot(30,y+p/2-13,1.4);dot(30,y+p/2+13,1.4);gem(30,y+2,2.4,5)}gem(30,H-2,2.4,5)},
gothic(H){const n=max(1,round(H/128)),p=H/n,arc=(x0,y0,x1,y1,b)=>Array.from({length:25},(_,i)=>{const t=i/24;return[(1-t)**2*x0+2*t*(1-t)*x0+t*t*x1,(1-t)**2*y0+2*t*(1-t)*(y1+b)+t*t*y1]});
  for(const x of [9,51])ribbon([[x,0],[x,H/2],[x,H]],.75);for(let j=0;j<n;j++){const y=j*p;for(const h of [0,1]){map=h?flip(30):q=>q;ribbon([...arc(14,y+42,30,y+8,9),],1.25);ribbon([[14,y+p-8],[14,y+70],[14,y+42]],1.25);ribbon(arc(19,y+62,30,y+42,6),.8);ribbon([[19,y+p-13],[19,y+80],[19,y+62]],.8);leaf(14,y+30,-2.4,6,1.6)}map=q=>q;
    for(let i=0;i<3;i++){const a=-PI/2+i*2*PI/3;ring(30+4*cos(a),y+31+4*sin(a),3.5,.7)}gem(30,y+p*.62,3.4,9);ribbon([[30,y+54],[30,y+p*.52]],.6);ribbon([[30,y+p*.72],[30,y+p-14]],.6);dot(30,y+p-11,1.7);ribbon([[9,y+p-7],[30,y+p-7],[51,y+p-7]],.9);ribbon([[9,y+p-3],[30,y+p-3],[51,y+p-3]],.6)}},
deco(H){const n=max(1,round(H/150)),p=H/n;for(const [x,w] of [[12,1.1],[17,.5],[43,.5],[48,1.1]])ribbon([[x,0],[x,H/2],[x,H]],w);for(let j=0;j<n;j++){const y=(j+.5)*p;for(const s of [1,-1])for(let i=-4;i<=4;i++){const a=s*PI/2+i*.25,l=34-Math.abs(i)*3.4;ribbon([[30+cos(a)*7,y+sin(a)*7],[30+cos(a)*l*.6,y+sin(a)*l*.6],[30+cos(a)*l,y+sin(a)*l]],t=>.35+t*.95)}dot(30,y,4);ring(30,y,6.3,.45);gem(30,y+p/2-1,4,10);gem(30,y+p/2-1,1.5,17)}},
thorn(H){const n=max(1,round(H/150)),p=H/n,st=y=>[30+9*sin(2*PI*y/p)+2*sin(6*PI*y/p),y],N=n*48,s=Array.from({length:N+1},(_,i)=>st(i*H/N));ribbon(s,t=>.6+1.1*sin(PI*Math.min(1,Math.max(0,Math.min(t,1-t)*8+.02))/2));
  for(let i=3;i<N-2;i+=5){const a=atan2(s[i+1][1]-s[i][1],s[i+1][0]-s[i][0]),d=(i/5|0)%2?1:-1,[x,y]=s[i],b=a+d*1.15;poly([[x-cos(a)*2.6,y-sin(a)*2.6],[x+cos(b)*8,y+sin(b)*8],[x+cos(a)*2.2,y+sin(a)*2.2]])}
  for(let j=0;j<n;j++)for(const h of [0,1]){map=h?flip(30):q=>q;const y=(j+h/2)*p+4,c=curl(31,y,1.45,76,.012,.045,1.4,.9);on(c,.22,-.9,12,3);on(c,.3,1,10,2.5);on(c,.44,-.9,9,2.3);}map=q=>q}};
const rule={
vine(){const c=curl(127,20,-.62,92,.0125,.034,1.5,1.7);on(c,.16,-.7,13,2.5);on(c,.3,.8,11,2.2);on(c,.42,-.7,9,1.9);const d=curl(131,21,.5,44,-.022,.055,1.2,1.3);on(d,.3,.8,8,1.6)},
filigree(){const c=curl(126,20,-.6,70,.03,.026,1.6,1.8);on(c,.25,-.7,8,1.6);curl(126,20,.6,70,-.03,.026,1.6,1.8);ribbon([[166,20],[196,20],[226,20]],t=>1.1*(1-t)+.1);dot(170,20,1.8)},
gothic(){ribbon([[138,20],[180,20],[224,20]],.8);ribbon([[142,24],[180,24],[212,24]],.45);gem(230,20,4,4);for(let i=0;i<4;i++)ring(120+5*cos(i*PI/2),20+5*sin(i*PI/2),4.4,.9);leaf(134,20,0,10,2.4)},
deco(){for(let i=0;i<4;i++)ribbon([[140+i*4,15+i*3.4],[180,15+i*3.4],[226-i*14,15+i*3.4]],i?.5:1);for(let i=0;i<=4;i++){const a=-PI/2+i*.32;ribbon([[120+cos(a)*5,25+sin(a)*5],[120+cos(a)*12,25+sin(a)*12],[120+cos(a)*20,25+sin(a)*20]],t=>.3+t*.9)}},
thorn(){const s=path(124,20,-.2,104,.0026,.012);ribbon(s,t=>1.6*(1-t)+.25);for(let i=5;i<58;i+=6){const a=atan2(s[i+1][1]-s[i][1],s[i+1][0]-s[i][0]),b=a+((i-5)/6%2?1.1:-1.1);poly([[s[i][0]-2.2,s[i][1]],[s[i][0]+cos(b)*7,s[i][1]+sin(b)*7],[s[i][0]+2,s[i][1]]])}on(s,.2,.9,11,2.6);on(s,.42,-.9,10,2.3)}};
const memo={};const make=(k,f)=>memo[k]??=(out=[],map=q=>q,f(),map=q=>q,out.join(''));
return{names:{vine:'Vine',filigree:'Filigree',thorn:'Thorn',gothic:'Gothic',deco:'Deco'},
/* a tall strip, 60 wide and h high */
side:(s,h)=>side[s]?make('s'+s+round(h),()=>side[s](round(h))):'',
/* a flourish, 240 by 40 */
rule:s=>rule[s]?make('r'+s,()=>{rule[s]();map=flip(120);rule[s]();map=q=>q;if(s==='vine'||s==='filigree'||s==='thorn'){gem(120,20,3.4,7);dot(120,8.5,1.5);dot(120,31.5,1.5)}else if(s==='gothic')dot(120,20,1.6);else dot(120,25,3)}):''}})();
