// Deterministic scene: draw(t) paints the frame at t seconds. Cues come from timeline.json (real word times).
const cv=document.getElementById('c'),g=cv.getContext('2d'),TAU=Math.PI*2;
const BLUE='#6cc4f5',GOLD='#eeb866',WHITE='#f3f6fb',MUTE='#a3b1c6',CREAM='#ffe9b8';
let T,L={};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,p)=>a+(b-a)*p;
const io=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,out=p=>1-Math.pow(1-p,3);
const P=(t,a,d=.6,e=io)=>e(cl((t-a)/d));
const vis=(t,a,b,d=.5)=>P(t,a,d)*(1-P(t,b,d));
const norm=s=>s.toLowerCase().replace(/[^a-z']/g,'');
function W(id,word,n=1){for(const w of L[id].words)if(norm(w.w)===word&&--n===0)return w.s;throw Error(`cue ${id}/${word}`)}
const sig=z=>1/(1+Math.exp(-z)),fmt=(v,d=2,plus)=>{const s=Math.abs(v).toFixed(d);return (+s===0?'':v<0?'−':plus?'+':'')+s};
const X=[.66,.33,1.40,-.99],W0=[1.2,-.8,.9,-.6],B0=.15,PR=X.map((x,i)=>x*W0[i]),TARGET=.6;
// real gradient descent (cross-entropy loss), one state per training step
const GD=[{w:[...W0],b:B0}];for(let k=0;k<9;k++){const s=GD[k],z=X.reduce((a,x,i)=>a+x*s.w[i],s.b),d=.42*(sig(z)-TARGET);GD.push({w:s.w.map((w,i)=>w-d*X[i]),b:s.b-d})}
function rnd(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const sprite={};function glow(x,y,r,c,a=1){if(a<=0||r<=0)return;if(!sprite[c]){const s=document.createElement('canvas');s.width=s.height=128;const q=s.getContext('2d'),G=q.createRadialGradient(64,64,0,64,64,64);G.addColorStop(0,c);G.addColorStop(.25,c+'88');G.addColorStop(.6,c+'22');G.addColorStop(1,c+'00');q.fillStyle=G;q.fillRect(0,0,128,128);sprite[c]=s}
 g.save();g.globalAlpha*=cl(a);g.globalCompositeOperation='lighter';g.drawImage(sprite[c],x-r,y-r,2*r,2*r);g.restore()}
function A(a,f){if(a<=.002)return;g.save();g.globalAlpha*=cl(a);f();g.restore()}
function txt(s,x,y,size,c=WHITE,al='center',f='500 # Inter',ls=0){g.font=f.replace('#',size+'px');g.fillStyle=c;g.textAlign=al;g.textBaseline='alphabetic';g.letterSpacing=ls+'px';g.fillText(s,x,y);const w=g.measureText(s).width;g.letterSpacing='0px';return w}
const FM={m:'# KM',i:'italic # KI',b:'# K2'};
function math(runs,x,y,size,c=WHITE,al='left'){let w=0;const M=runs.map(r=>{const z=size*(r.k||1);g.font=FM[r.f||'m'].replace('#',z+'px');const m=g.measureText(r.t).width+(r.sp||0)*size;w+=m;return m});let q=al==='center'?x-w/2:x;runs.forEach((r,i)=>{txt(r.t,q,y+(r.dy||0)*size,size*(r.k||1),r.c||c,'left',FM[r.f||'m']);q+=M[i]});return w}
function line(x1,y1,x2,y2,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}

// ---------- background
const bg=document.createElement('canvas');bg.width=1080;bg.height=1920;{const q=bg.getContext('2d');q.fillStyle='#040914';q.fillRect(0,0,1080,1920);const G=q.createRadialGradient(540,740,0,540,740,1050);G.addColorStop(0,'#0d2140');G.addColorStop(.5,'#08142a');G.addColorStop(1,'#040914');q.fillStyle=G;q.fillRect(0,0,1080,1920);
 const r=rnd(4),I=q.getImageData(0,0,1080,1920);for(let i=0;i<I.data.length;i+=4){const n=(r()-.5)*4;I.data[i]+=n;I.data[i+1]+=n;I.data[i+2]+=n}q.putImageData(I,0,0);
 for(let i=0;i<90;i++){q.fillStyle=`rgba(150,190,240,${.05+r()*.2})`;q.beginPath();q.arc(r()*1080,r()*1920,.6+r()*1.3,0,TAU);q.fill()}}

// ---------- biological neuron
const BS={x:350,y:740},paths=[],bio=document.createElement('canvas');bio.width=1080;bio.height=1300;
{const r=rnd(21),q=bio.getContext('2d');q.lineCap='round';q.globalCompositeOperation='lighter';
 const seg=(x,y,a,len,w,d,trail,col)=>{let pts=[...trail],n=7;q.strokeStyle=col(d,w);q.lineWidth=w*.8;q.lineJoin='round';q.beginPath();q.moveTo(x,y);for(let i=0;i<n;i++){a+=(r()-.5)*.42;const nx=x+Math.cos(a)*len/n,ny=y+Math.sin(a)*len/n;q.lineTo(nx,ny);x=nx;y=ny;pts.push([x,y])}q.stroke();
  if(d===0){q.fillStyle=col(9,1);q.beginPath();q.arc(x,y,2.6,0,TAU);q.fill();paths.push(pts);return}
  const k=r()<.35?3:2;for(let j=0;j<k;j++)seg(x,y,a+(j-(k-1)/2)*.62+(r()-.5)*.3,len*(.62+r()*.24),w*.62,d-1,pts,col)};
 const blue=(d)=>d===9?'rgba(190,235,255,.95)':`rgba(${70+d*10},${160+d*8},235,${.55+d*.06})`;
 for(let i=0;i<13;i++){const a=.62+(i/12)*(TAU-1.24);seg(BS.x+Math.cos(a)*40,BS.y+Math.sin(a)*40,a,86,10,4,[[BS.x,BS.y]],blue)}
 const nD=paths.length,gold=d=>d===9?'rgba(255,225,150,1)':`rgba(150,190,230,${.4+d*.12})`;
 for(let i=0;i<5;i++)seg(880,740,-1.05+i*.52,62,4,2,[[880,740]],gold);
 bio.dend=paths.slice(0,nD);bio.term=paths.slice(nD)}
const axon=p=>[lerp(BS.x+50,880,p),740+Math.sin(p*TAU)*46*Math.sin(p*Math.PI)];
function along(pts,p){const f=cl(p)*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f)),k=f-i;return[lerp(pts[i][0],pts[i+1][0],k),lerp(pts[i][1],pts[i+1][1],k)]}
function drawBio(t){const gone=P(t,L.borrow.s+1.5,1.6),a=1-gone;if(a<=0)return;const fire=W('bio','fires');
 const charge=cl((t-.6)/(fire-.6)),spike=(t-fire)/.75;
 A(a,()=>{g.save();g.translate(BS.x,BS.y);g.scale(1+gone*.12,1+gone*.12);g.translate(-BS.x,-BS.y);
  g.globalCompositeOperation='lighter';g.drawImage(bio,0,0);
  // axon with myelin sleeves
  g.strokeStyle='rgba(95,170,235,.8)';g.lineWidth=7;g.beginPath();for(let i=0;i<=60;i++){const q=axon(i/60);g[i?'lineTo':'moveTo'](...q)}g.stroke();
  for(let k=0;k<6;k++){g.strokeStyle='rgba(120,195,250,.42)';g.lineWidth=26;g.lineCap='round';g.beginPath();for(let i=0;i<=10;i++){const q=axon(.1+k*.14+i*.0105);g[i?'lineTo':'moveTo'](...q)}g.stroke()}
  for(let i=0;i<70;i++){const D=bio.dend[(i*37)%bio.dend.length],st=.2+i*.052;const p=(t-st)/1.15;if(p>0&&p<1&&st<fire-.7){const q=along(D,1-p);glow(...q,17,'#d8f3ff',Math.sin(p*Math.PI))}}
  if(spike>0&&spike<1.05){const q=axon(cl(spike));glow(...q,75,CREAM);glow(...q,28,'#ffffff')}
  const tp=(t-fire-.75)/.6;if(tp>0){bio.term.forEach((D,i)=>{const p=cl(tp-(i%5)*.06);if(p<1&&p>0)glow(...along(D,p),20,CREAM);const e=D[D.length-1];glow(...e,18,CREAM,P(t,fire+1.3,.3))});}
  g.restore()});
 const fl=Math.max(0,1-Math.abs(t-fire)/.35),sx=lerp(BS.x,GX,gone),sy=lerp(BS.y,GY,gone);
 A(1-P(t,L.borrow.s+2.7,.5),()=>{glow(sx,sy,150+90*charge+200*fl,GOLD,.25+.35*charge+.4*fl);orb(sx,sy,lerp(46,GR0,gone),lerp(charge,0,gone)>.0?'gold':'blue')});
 A(vis(t,.7,L.borrow.s+1.3),()=>txt('Signals in',350,1110,34,MUTE));
 A(vis(t,fire+.1,L.borrow.s+1.3),()=>txt('Signal out',860,1000,34,CREAM));
}
function orb(x,y,r,k,a=1){const c=k==='gold'?['#ffd793','#a86f22','#3a2409']:k==='brown'?['#8c6a44','#4c3520','#1d130b']:['#5aa4e0','#1f5c99','#0a2547'];const G=g.createRadialGradient(x-r*.32,y-r*.4,r*.05,x,y,r);G.addColorStop(0,c[0]);G.addColorStop(.55,c[1]);G.addColorStop(1,c[2]);g.save();g.globalAlpha*=a;g.fillStyle=G;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()}

// ---------- artificial neuron
const GX=560,GY=720,GR=168,GR0=108,IX=165,IY=[470,637,803,970],IR=62,OX=915,OR=84;
function ribbon(x1,y1,x2,y2,col,amt,t,grow,seed){const n=9,N=44;g.save();g.globalCompositeOperation='lighter';g.strokeStyle=col;const amp=8+20*amt;
 for(let k=0;k<n;k++){g.globalAlpha*=1;g.lineWidth=k%4===0?2.1:1.1;g.beginPath();for(let i=0;i<=N*grow;i++){const p=i/N,e=io(p),x=lerp(x1,x2,p),y=lerp(y1,y2,e)+Math.sin(p*Math.PI)*amp*Math.sin(p*5.2+k*TAU/n+t*.7+seed);g[i?'lineTo':'moveTo'](x,y)}const ga=g.globalAlpha;g.globalAlpha=ga*(.28+.42*amt);g.stroke();g.globalAlpha=ga}g.restore()}
const ribPt=(x1,y1,x2,y2,p)=>[lerp(x1,x2,p),lerp(y1,y2,io(p))+Math.sin(p*Math.PI)*5*Math.sin(p*9)];
function globe(x,y,R,t,a){A(a,()=>{glow(x,y,R*1.75,'#2f86d6',.42);g.strokeStyle=BLUE;g.lineWidth=1.3;
  g.globalAlpha*=.5;g.beginPath();g.arc(x,y,R,0,TAU);g.stroke();
  for(let i=0;i<9;i++){const f=Math.cos(t*.16+i*Math.PI/9);g.beginPath();g.ellipse(x,y,Math.abs(f)*R,R,0,0,TAU);g.stroke()}
  for(let i=1;i<8;i++){const f=Math.cos(i*Math.PI/8),r=Math.sqrt(1-f*f)*R;g.beginPath();g.ellipse(x,y+f*R*.98,r,r*.13,0,0,TAU);g.stroke()}})}
const IE=i=>[GX-Math.cos((i-1.5)*.36)*GR*.98,GY+Math.sin((i-1.5)*.36)*GR*.98];
let C;function cues(){const s=L.borrow.s+1.9;C={in:s,meet:L.meet.s,inWord:W('meet','numbers'),outWord:W('meet','one'),weights:W('weights','weight'),neg:W('signs','gold'),blue:W('signs','blue'),
 row:X.map((_,i)=>lerp(W('mult','each')-.1,L.mult.e-.35,i/3)),last:W('last','last'),lastPos:W('last','positive'),up:W('last','pushes'),
 fly:X.map((_,i)=>W('add','together')+i*.38),sum:W('add','two',2),bias:W('bias','bias'),addb:W('bias','add'),tot:W('bias','two'),
 sq:W('squash','goes'),neg0:W('curve','negative'),pos1:W('curve','positive'),land:W('land','lands'),val:W('land','zero'),outp:W('land','output'),
 train:L.train.s,learn:W('train','learns'),guess:W('nudge','guess'),err:W('nudge','error'),nud:W('nudge','nudges'),rep:W('nudge','repeats'),net:L.net.s,conn:W('net','connect'),
 rec:L.recipe.s,m:W('recipe','multiply'),a:W('recipe','add'),s:W('recipe','squash')}}
function state(t){let k=0;if(t>C.nud){k=t<C.rep?cl((t-C.nud)/1.0)*1+P(t,C.nud+1.4,.8):2+cl((t-C.rep)/2.1)*7}k=Math.min(9,k);const i=Math.min(8,Math.floor(k)),f=io(k-i);const w=GD[i].w.map((v,j)=>lerp(v,GD[i+1].w[j],f)),b=lerp(GD[i].b,GD[i+1].b,f),z=X.reduce((a,x,j)=>a+x*w[j],b);return{w,b,z,y:sig(z),k}}

function neuron(t,s){const appear=i=>P(t,C.in+i*.12,.8,out),end=1-P(t,C.net+.9,1.1);if(end<=0)return;
 const q=1-end;g.save();g.globalAlpha*=1-P(t,C.net+1.4,.55);const T2=NODE,sc=lerp(1,.09,q);g.translate(lerp(GX,T2.x,q),lerp(GY,T2.y,q));g.scale(sc,sc);g.translate(-GX,-GY);
 const flowing=t>C.meet;
 X.forEach((x,i)=>{const a=appear(i);if(a<=0)return;const w=s.w[i],col=w>0?BLUE:GOLD,wOn=P(t,C.weights-.1+i*.12,.5),c0=wOn>0?col:'#8fb4da';
  const foc=t>C.last-.2&&t<L.last.e+.2?(i===3?1:.4):1,[ex,ey]=IE(i);
  A(a*foc,()=>{ribbon(IX+IR,IY[i],ex,ey,c0,lerp(.45,cl(Math.abs(w)/1.2),wOn),t,a,i*1.7);
   if(flowing)for(let k=0;k<3;k++){const p=((t*.42+k/3+i*.21)%1);glow(...ribPt(IX+IR,IY[i],ex,ey,p),13,c0,Math.sin(p*Math.PI))}});
  // travelling multiply pulse
  const mp=(t-C.row[i])/.7;if(mp>0&&mp<1)glow(...ribPt(IX+IR,IY[i],ex,ey,mp),52,'#ffffff',Math.sin(mp*Math.PI));
  const hi=vis(t,W('inputs','inputs')-.1+i*.15,L.inputs.e-.3,.35);
  A(a*foc,()=>{const r=IR*(.6+.4*a);glow(IX,IY[i],r*1.7,x>0?BLUE:GOLD,.22+.4*hi);orb(IX,IY[i],r,x>0?'blue':'brown');g.strokeStyle=x>0?'#a9dcff':CREAM;g.lineWidth=2.5;g.beginPath();g.arc(IX,IY[i],r,0,TAU);g.stroke();
   txt(fmt(x),IX,IY[i]+12,34,WHITE,'center','600 # Inter');math([{t:'x',f:'i'},{t:String(i+1),k:.68,dy:.18}],50,IY[i]+10,36,MUTE)});
  const pulse=i<0?0:(w>0?vis(t,C.blue,C.neg,.3):vis(t,C.neg,L.signs.e,.3));
  A(wOn*foc*a,()=>{const lx=280,ly=IY[i]+(i<2?-34:58);if(pulse)glow(lx,ly-12,80,col,.5*pulse);txt(fmt(w,t>C.nud?2:1,true),lx,ly,38,w>0?'#9bdcff':'#ffcf87','center','600 # Inter')})});
 // output side
 const oa=P(t,C.in+.5,.8,out),yOn=P(t,C.val-.1,.5);
 A(oa,()=>{ribbon(GX+GR*.98,GY,OX-OR,GY,yOn>0?CREAM:'#8fb4da',.45+.35*yOn,t,oa,9);
  const op=(t-C.land)/(C.val-C.land+.2);if(op>0&&op<1)glow(lerp(GX+GR,OX-OR,op),GY,60,CREAM,Math.sin(op*Math.PI));
  if(t>C.val)for(let k=0;k<3;k++){const p=(t*.5+k/3)%1;glow(lerp(GX+GR,OX-OR,p),GY,14,CREAM,Math.sin(p*Math.PI))}
  const hot=vis(t,C.outWord-.1,L.meet.e,.35);glow(OX,GY,OR*1.8,yOn?CREAM:BLUE,.2+.35*hot+.3*yOn);orb(OX,GY,OR,'blue');
  g.strokeStyle='rgba(180,215,250,.35)';g.lineWidth=5;g.beginPath();g.arc(OX,GY,OR+9,0,TAU);g.stroke();
  if(yOn>0){g.strokeStyle=CREAM;g.beginPath();g.arc(OX,GY,OR+9,-Math.PI/2,-Math.PI/2+TAU*s.y*yOn);g.stroke();A(yOn,()=>txt(s.y.toFixed(3),OX,GY+15,43,WHITE,'center','600 # Inter'))}
  A(P(t,C.outWord-.1,.4)*(1-yOn),()=>math([{t:'y',f:'i'}],OX,GY+16,60,WHITE,'center'));
  A(P(t,C.outWord-.1,.4),()=>txt('Output',OX,GY-OR-36,34,MUTE))});
 A(P(t,C.inWord-.1,.4),()=>txt('Inputs',IX,IY[0]-IR-34,34,MUTE));
 // body
 const ga=P(t,C.in-.1,1);globe(GX,GY,GR,t,ga);A(ga,()=>{orb(GX,GY,GR0,'blue')});
 const so=P(t,C.fly[0]-.5,.4);let run=0;X.forEach((_,i)=>run+=PR[i]*P(t,C.fly[i]+.55,.3));
 if(t>C.addb)run+=B0*P(t,C.tot,.4);if(t>C.train)run=s.z;
 A(so,()=>{txt('Σ',GX,GY+4,92,WHITE,'center','# KM');txt(fmt(run),GX,GY+62,42,CREAM,'center','600 # Inter')});
 const ba=P(t,C.bias-.1,.5);A(ba,()=>{const ho=vis(t,C.bias,L.bias.e,.4);glow(GX,GY-GR-60,130,GOLD,.35*ho);txt('Bias '+fmt(s.b,2,true),GX,GY-GR-48,36,CREAM,'center','500 # Inter')});
 const bp=(t-C.addb)/(C.tot-C.addb);if(bp>0&&bp<1)glow(GX,lerp(GY-GR-40,GY,io(bp)),50,CREAM,Math.sin(bp*Math.PI));
 const lab=vis(t,C.sum,C.sq,.4);A(lab,()=>txt('Weighted sum',GX,GY+GR+58,34,MUTE));
 const l2=vis(t,C.sq,C.net+.8,.4);A(l2,()=>txt('Sum, then sigmoid',GX,GY+GR+58,34,MUTE));
 g.restore()}

// ---------- steps rail
function rail(t){const a=vis(t,L.mult.s-.2,C.train-.3,.5);A(a,()=>{const S=[['1','Multiply',L.mult.s,L.add.s],['2','Add',L.add.s,L.squash.s],['3','Squash',L.squash.s,1e9]],xs=[230,540,850];
 S.forEach(([n,l,s,e],i)=>{const on=vis(t,s-.15,e-.15,.35),done=P(t,e-.15,.35);g.globalAlpha=a*(.45+.55*Math.max(on,done*.45));g.font='600 34px Inter';const w=g.measureText(l).width+58,x=xs[i]-w/2;
  g.beginPath();g.arc(x+20,283,21,0,TAU);g.fillStyle=on>.5?CREAM:'#29476b';g.fill();txt(n,x+20,294,28,on>.5?'#0a1426':WHITE,'center','600 # Inter');txt(l,x+54,295,34,WHITE,'left','600 # Inter');
  A(on,()=>{g.fillStyle=CREAM;g.fillRect(x,319,w*on,3)})})})}

// ---------- panel 1: the arithmetic
const RY=i=>1200+i*58;
function table(t){const off=L.squash.s-.1,a=vis(t,L.mult.s,off,.45);if(a<=0)return;A(a,()=>{
 X.forEach((x,i)=>{const r=P(t,C.row[i],.35),res=P(t,C.row[i]+.45,.3);const foc=t>C.last-.2&&t<L.last.e+.2?(i===3?1:.38):1;A(r*foc,()=>{
  if(i===3){const h=vis(t,C.last,L.last.e,.35);A(h,()=>{g.fillStyle='rgba(238,184,102,.13)';g.beginPath();g.roundRect(215,RY(3)-42,650,56,12);g.fill()})}
  const c=W0[i]>0?'#9bdcff':'#ffcf87';txt(fmt(x),400,RY(i),40,WHITE,'right');txt('×',450,RY(i),36,MUTE);txt(fmt(W0[i],1),580,RY(i),40,c,'right','600 # Inter');txt('=',650,RY(i),36,MUTE);
  A(res,()=>txt(fmt(PR[i],2,true),825,RY(i),42,CREAM,'right','600 # Inter'))});
  const f=(t-C.fly[i])/.6;if(f>0&&f<1){const e=io(f),x0=780,y0=RY(i)-14;const px=lerp(x0,GX,e)+Math.sin(Math.pow(e,.6)*Math.PI)*190,py=lerp(y0,GY+GR-10,e);glow(px,py,60,CREAM,.8*Math.sin(f*Math.PI));A(P(f,.12,.2)*(1-P(f,.68,.2)),()=>txt(fmt(PR[i],2,true),px,py+12,38,WHITE,'center','600 # Inter'))}});
 A(P(t,C.sum-.35,.3),()=>line(610,RY(3)+22,835,RY(3)+22,'rgba(200,220,245,.55)',2));
 A(P(t,C.sum-.1,.35),()=>{txt('Sum',400,RY(4)+8,36,MUTE,'right');txt('2.38',825,RY(4)+8,42,WHITE,'right','600 # Inter')});
 A(P(t,C.addb,.35),()=>{txt('Bias',400,RY(5)+8,36,MUTE,'right');txt('+0.15',825,RY(5)+8,42,CREAM,'right','600 # Inter')});
 A(P(t,C.tot-.1,.35),()=>{line(610,RY(5)+28,835,RY(5)+28,'rgba(200,220,245,.55)',2);txt('Total z',400,RY(6)+16,36,WHITE,'right','600 # Inter');txt('2.53',825,RY(6)+16,48,WHITE,'right','600 # Inter')})})}

// ---------- panel 2: sigmoid
const gx=z=>lerp(215,915,(z+5)/10),gy=y=>lerp(1525,1305,y);
function sigmoid(t){const a=vis(t,C.sq-.5,C.train-.1,.5);A(a,()=>{
 const x0=330,y0=1200;math([{t:'y',f:'i',sp:.25},{t:'=',sp:.25},{t:'σ',f:'i'},{t:'('},{t:'z',f:'i',sp:.04},{t:')',sp:.25},{t:'='}],x0,y0,54);const fx=x0+285;
 math([{t:'1'}],fx+62,y0-26,46,WHITE,'center');line(fx,y0-14,fx+128,y0-14,WHITE,2.5);math([{t:'1 + '},{t:'e',f:'i'},{t:'−',k:.66,dy:-.36},{t:'z',f:'i',k:.66,dy:-.36}],fx+64,y0+32,42,WHITE,'center');
 for(const[v,l]of[[0,'0'],[.5,'½'],[1,'1']]){line(gx(-5),gy(v),gx(5),gy(v),'rgba(160,190,225,.28)',1.5);txt(l,gx(-5)-24,gy(v)+10,30,MUTE,'right')}
 line(gx(0),gy(0),gx(0),gy(1),'rgba(160,190,225,.28)',1.5);
 const dr=P(t,C.sq,1.7);g.save();g.lineWidth=5;g.lineCap='round';g.strokeStyle=BLUE;g.beginPath();for(let i=0;i<=120*dr;i++){const z=-5+i/12;g[i?'lineTo':'moveTo'](gx(z),gy(sig(z)))}g.stroke();g.restore();
 for(const z of[-5,0,5])txt(fmt(z,0)||'0',gx(z),1568,28,MUTE);
 const lo=vis(t,C.neg0-.2,C.pos1-.4,.35),hi=vis(t,C.pos1-.2,L.curve.e+.1,.35);
 for(const[al,z,l,dy]of[[lo,-4,'near 0',-34],[hi,4,'near 1',56]])A(al,()=>{glow(gx(z),gy(sig(z)),60,CREAM,.8);g.fillStyle=CREAM;g.beginPath();g.arc(gx(z),gy(sig(z)),11,0,TAU);g.fill();txt(l,gx(z),gy(sig(z))+dy,34,CREAM,'center','600 # Inter')});
 const d=P(t,C.land-.7,.4),up=P(t,C.land-.2,.7),lf=P(t,C.land+.5,.7),zz=2.532,Y=sig(zz);
 A(d,()=>{const cy=lerp(gy(0),gy(Y),up);line(gx(zz),gy(0),gx(zz),cy,CREAM,3);A(lf,()=>line(gx(zz),gy(Y),lerp(gx(zz),gx(-5),lf),gy(Y),CREAM,3));glow(gx(zz),cy,55,CREAM,.8);g.fillStyle=CREAM;g.beginPath();g.arc(gx(zz),cy,12,0,TAU);g.fill();
  txt('z = 2.53',gx(zz)+16,gy(0)-22,32,CREAM,'left','600 # Inter');A(P(t,C.val-.1,.35),()=>txt('0.926',gx(-5)+62,gy(Y)+44,34,CREAM,'center','600 # Inter'))})})}

// ---------- panel 3: training
function train(t,s){const a=vis(t,C.train+.35,C.net+.8,.5);A(a,()=>{const x0=190,x1=890,y=1300,m=v=>lerp(x0,x1,v);
 const go=P(t,C.guess-.3,.5);
 A(1-P(t,C.guess-.5,.3),()=>{txt('Weights and bias',540,1290,40,MUTE);txt('are learned, not chosen',540,1348,46,WHITE,'center','600 # Inter')});
 A(go,()=>{g.fillStyle='rgba(120,165,215,.2)';g.beginPath();g.roundRect(x0,y,x1-x0,26,13);g.fill();
 g.fillStyle='#4b9edb';g.beginPath();g.roundRect(x0,y,(m(s.y)-x0)*go,26,13);g.fill();
 const e=P(t,C.err-.5,.4);A(e,()=>{g.fillStyle=GOLD;g.fillRect(m(TARGET),y,Math.max(0,m(s.y)-m(TARGET)),26);line(m(TARGET),y-14,m(TARGET),y+40,WHITE,4);txt('Target 0.60',m(TARGET),y+84,34,WHITE);});
 txt('Output '+s.y.toFixed(2),x0,y-36,36,'#9bdcff','left','600 # Inter');A(e,()=>txt('Error '+Math.abs(s.y-TARGET).toFixed(2),x1,y-36,36,'#ffcf87','right','600 # Inter'));
 A(P(t,C.nud-.1,.4),()=>txt('Step '+Math.min(9,Math.floor(s.k+.02)),540,y+168,36,MUTE))})})}

// ---------- network
const LAY=[4,6,6,6,3],NN=LAY.flatMap((n,l)=>Array.from({length:n},(_,i)=>({l,i,x:150+l*195,y:760+(i-(n-1)/2)*128}))),NODE=NN.find(n=>n.l===2&&n.i===2);
const ED=[];{const r=rnd(8);for(const a of NN)for(const b of NN)if(b.l===a.l+1)ED.push({a,b,w:r()*2-1,ph:r()})}
function network(t){const s=C.net+1.4;if(t<s)return;const dim=1-.6*P(t,C.m-.5,.6);A(dim,()=>{g.save();g.globalCompositeOperation='lighter';
 ED.forEach(e=>{const d=Math.abs(e.a.l+.5-2)*.35,p=P(t,C.conn-.2+d,.6);A(p,()=>{const c=e.w>0?BLUE:GOLD;g.globalAlpha*=.1+.35*Math.abs(e.w);line(e.a.x,e.a.y,lerp(e.a.x,e.b.x,p),lerp(e.a.y,e.b.y,p),c,1.6)});
  if(t>C.conn+1.2&&Math.abs(e.w)>.45){const q=(t*.55+e.ph*.35-e.a.l*.24+10)%1.25;if(q<1)glow(lerp(e.a.x,e.b.x,q),lerp(e.a.y,e.b.y,q),10,e.w>0?BLUE:GOLD,Math.sin(q*Math.PI)*.9)}});g.restore();
 NN.forEach(n=>{const me=n===NODE,p=me?P(t,s,.4):P(t,C.conn-.3+Math.abs(n.l-2)*.3+n.i*.03,.5,out);A(p,()=>{const f=.5+.5*Math.sin(t*2.2-n.l*1.3+n.i*.4);glow(n.x,n.y,me?62:46,me?CREAM:BLUE,.25+.3*f);orb(n.x,n.y,(me?23:20)*p,me?'gold':'blue')})})})
 const f=(id,x,w)=>A(P(t,C[id]-.08,.35),()=>{const y=1300;txt(w,x,y+lerp(14,0,P(t,C[id]-.08,.35,out)),66,CREAM,'center','# News')});
 f('m',250,'Multiply');f('a',560,'Add');f('s',845,'Squash');
 A(P(t,C.s+.5,.6),()=>{math([{t:'y',f:'i',sp:.22},{t:'=',sp:.22},{t:'σ',f:'i',sp:.05},{t:'(',sp:.05},{t:'Σ',sp:.12},{t:'w',f:'i'},{t:'i',f:'i',k:.66,dy:.2,sp:.05},{t:'x',f:'i'},{t:'i',f:'i',k:.66,dy:.2,sp:.2},{t:'+',sp:.2},{t:'b',f:'i',sp:.05},{t:')'}],540,1430,66,WHITE,'center')})}

// ---------- titles + captions
function title(s,a,y=185){A(a,()=>txt(s,540,y,78,WHITE,'center','# News'))}
let CAP=[];const NUM=[['zero point nine two six','0.926'],['two point three eight','2.38'],['two point five three','2.53'],['zero point one five','0.15'],['a.i.','AI']];
function buildCaps(){for(const l of T.lines){let ws=l.words.map(w=>({...w}));for(const[a,b]of NUM){const n=a.split(' ').length;for(let i=0;i+n<=ws.length;i++){const j=ws.slice(i,i+n).map(w=>w.w).join(' ').toLowerCase();if(j.replace(/[.,]$/,'')===a.replace(/\.$/,'')||j===a){const tail=a==='a.i.'?(i===ws.length-1?'.':''):/[.,]$/.test(j)?j.slice(-1):'';ws.splice(i,n,{w:b+tail,s:ws[i].s,e:ws[i+n-1].e})}}}
  const n=ws.length,len=(i,j)=>ws.slice(i,j).map(w=>w.w).join(' ').length,best=Array(n+1).fill(1e9),fr=[];best[0]=0;
  for(let j=1;j<=n;j++)for(let i=0;i<j;i++){const c=len(i,j);if(c>40)continue;const p=ws[j-1].w,brk=/[.:]$/.test(p)?0:/,$/.test(p)?60:260;const inner=ws.slice(i,j-1).filter(w=>/[.:]$/.test(w.w)).length*70;const k=best[i]+Math.pow(Math.max(0,30-c),2)*.8+brk+inner+60;if(k<best[j]){best[j]=k;fr[j]=i}}
  const o=[];for(let j=n;j>0;j=fr[j])o.unshift([fr[j],j]);o.forEach(([i,j],k)=>CAP.push({t:ws.slice(i,j).map(w=>w.w).join(' '),s:ws[i].s-.06,e:k<o.length-1?ws[j].s-.06:l.e+.25}))}}
function caption(t){const c=CAP.find(c=>t>=c.s&&t<c.e);if(c)txt(c.t,540,1668,43,WHITE,'center','500 # Inter')}

function draw(t){g.globalAlpha=1;g.drawImage(bg,0,0);const s=state(t);
 title('Biological neuron',1-P(t,L.borrow.s+1.4,.4));title('Artificial neuron',vis(t,C.in,C.train-.4,.5));title('How it learns',vis(t,C.train,C.net+.9,.5));title('A neural network',P(t,C.conn-.1,.5));
 network(t);g.save();g.translate(0,130*(1-P(t,L.mult.s-1.1,1.1)));if(t>C.in-.2)neuron(t,s);drawBio(t);g.restore();rail(t);table(t);sigmoid(t);train(t,s);caption(t);
 const f=P(t,T.dur-.6,.55);if(f>0){g.fillStyle=`rgba(4,9,20,${f})`;g.fillRect(0,0,1080,1920)}}
window.ready=(async()=>{T=window.TL||await(await fetch('timeline.json')).json();T.lines.forEach(l=>L[l.id]=l);
 await Promise.all(['400 20px Inter','500 20px Inter','600 20px Inter','20px News','20px KM','italic 20px KI','20px K2'].map(f=>document.fonts.load(f)));cues();buildCaps();window.draw=draw;window.CAP=CAP;window.C=C;draw(0);return T.dur})();
