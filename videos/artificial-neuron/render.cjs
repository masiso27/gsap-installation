// node render.cjs stills <outdir> t1 t2 ...   |   node render.cjs video <out.mp4>
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),{spawn,execFileSync}=require('child_process');
const FPS=30,N=4,types={'.html':'text/html','.js':'text/javascript','.json':'application/json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(__dirname,path.basename(path.dirname(q.url))==='fonts'?'fonts':'',path.basename(q.url));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':types[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/stage.html`;const [,,mode,dst,...ts]=process.argv;
 const open=async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto(url);const dur=await p.evaluate(()=>window.ready);return{b,p,dur}};
 const shot=async(p,t)=>Buffer.from((await p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},t)).split(',')[1],'base64');
 if(mode==='stills'){fs.mkdirSync(dst,{recursive:true});const{b,p}=await open();console.log(JSON.stringify(await p.evaluate(()=>CAP.map(c=>[c.t,+(c.e-c.s).toFixed(2)]))));for(const t of ts)fs.writeFileSync(`${dst}/${(+t).toFixed(2).padStart(6,'0')}.jpg`,await shot(p,+t));await b.close()}
 else{const segs=[];await Promise.all([...Array(N)].map(async(_,k)=>{const{b,p,dur}=await open(),F=Math.round(dur*FPS),a=Math.floor(F*k/N),z=Math.floor(F*(k+1)/N),f=`${dst}.${k}.mp4`;segs[k]=f;
   const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-threads','1','-preset','veryfast','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f],{stdio:['pipe','inherit','inherit']});
   for(let i=a;i<z;i++)if(!ff.stdin.write(await shot(p,i/FPS)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(c):r()));await b.close()}));
  fs.writeFileSync(dst+'.txt',segs.map(s=>`file '${path.resolve(s)}'`).join('\n'));execFileSync('ffmpeg',['-nostdin','-y','-v','error','-f','concat','-safe','0','-i',dst+'.txt','-c','copy',dst]);[...segs,dst+'.txt'].forEach(f=>fs.unlinkSync(f))}
 srv.close()})();
