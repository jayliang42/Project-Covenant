// node w.mjs <port> <path e.g. learn/seeking> <outdir> id id ... : walks step lessons at three sizes, side by side
import {launch} from './browser.mjs'; import fs from 'fs';
const [,,port,path,out,...ids]=process.argv; fs.mkdirSync(out,{recursive:true});
const b=await launch(); let bad=0, total=0;
const say=(...a)=>{bad++;console.log('BAD',...a)};
await Promise.all([['m',390,844,'light'],['s',320,640,'dark'],['w',1280,800,'light']].map(async([z,w,h,scheme])=>{
 const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<700,colorScheme:scheme,reducedMotion:'reduce',serviceWorkers:'block'}); const p=await c.newPage(); let at='';
 p.on('console',m=>{if(m.type()==='error')say(z,at,m.text().slice(0,200))}); p.on('pageerror',e=>say(z,at,e.message)); p.on('response',r=>{if(r.status()>=400)say(z,at,r.status(),r.url())});
 for(const id of ids){ at=id; await p.goto(`http://127.0.0.1:${port}/Project-Covenant/${path}/${id}/`);
  const n=await p.evaluate(()=>document.querySelectorAll('.step').length); if(n<4){say(z,id,'steps',n);continue}
  if(!await p.evaluate(()=>!!document.querySelector('.step.is-now svg'))) say(z,id,'no opening picture');
  for(let i=0;i<n;i++){ total++;
   const r=await p.evaluate(()=>{const s=document.querySelector('.step.is-now');const wide=[...s.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!e.closest('svg')&&!e.closest('.visually-hidden')});return {k:s.dataset.step,i:[...document.querySelectorAll('.step')].indexOf(s),o:document.documentElement.scrollWidth-innerWidth,wide:wide.length&&wide[0].className}});
   if(r.i!==i) say(z,id,'expected step',i,'got',r.i); if(r.o>0) say(z,id,i,'page wider by',r.o);
   if(i===0||z==='m') await p.screenshot({path:`${out}/${z}-${id.slice(0,3)}-${i}.png`});
   if(z==='w') {const q=p.locator('.step.is-now [data-quiz] button:visible').first(); if(await q.count()) await q.click({timeout:3000}).catch(e=>say(z,id,i,'quiz button',e.message.slice(0,80)));}
   if(i<n-1){ await p.evaluate(()=>document.activeElement?.blur()); const ok=await p.locator('[data-step-next]:visible').first().click({timeout:4000}).then(()=>1,()=>0); if(!ok){say(z,id,i,'no next button, lesson left');break} await p.waitForFunction(k=>[...document.querySelectorAll('.step')].findIndex(s=>s.classList.contains('is-now'))===k,i+1,{timeout:4000}).catch(()=>{}); }
  } }
 await c.close(); }));
console.log('screens walked',total,'problems',bad); await b.close();
