// freeze.mjs <mode> <slugs> [base] : how long the page is frozen while a scene is built
import {launch,graphics} from './browser.mjs';
const [mode,slugs,base='https://jayliang42.github.io/Project-Covenant/learn/scenes/']=process.argv.slice(2);
const args={gpu:graphics,soft:['--disable-gpu','--use-angle=swiftshader','--enable-unsafe-swiftshader']}[mode.replace(/\d+$/,'')];
const slow=Number(mode.match(/\d+$/)?.[0]||1);
const b=await launch(args);
for(const s of slugs.split(',')){
const c=await b.newContext({viewport:{width:1700,height:900},deviceScaleFactor:2,serviceWorkers:'block'});const p=await c.newPage();
p.on('pageerror',e=>console.log(s,'ERR',e.message.slice(0,200)));p.on('console',m=>m.type()==='warning'&&/scene/.test(m.text())&&console.log(s,'W',m.text().slice(0,160)));
await p.addInitScript(()=>{window.__l=[];let last=performance.now();setInterval(()=>{const n=performance.now();if(n-last>250)window.__l.push([Math.round(last),Math.round(n-last)]);last=n},50)});
if(slow>1){const d=await c.newCDPSession(p);await d.send('Emulation.setCPUThrottlingRate',{rate:slow})}
const t=Date.now();await p.goto(base+s+'/',{waitUntil:'commit'});
let ready=null;while(Date.now()-t<30000){const r=await Promise.race([p.evaluate(()=>({dis:document.querySelector('#start')?.disabled,mode:document.body.dataset.mode})),new Promise(r=>setTimeout(()=>r(null),2000))]);if(r&&(r.dis===false||(r.mode==='text'&&Date.now()-t>4000))){ready=[r.mode,Date.now()-t];break}await new Promise(r=>setTimeout(r,200))}
const l=ready?await p.evaluate(()=>window.__l):'still frozen after 30 s';
const g=ready?await p.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2');const e=g?.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'none'}):'';
console.log(mode,s,'ready',JSON.stringify(ready),'freezes [at,ms]',JSON.stringify(l),String(g).slice(0,70));await Promise.race([c.close(),new Promise(r=>setTimeout(r,3000))])}
await Promise.race([b.close(),new Promise(r=>setTimeout(r,3000))]);process.exit(0);
