// node sheet.mjs out.png track/id,track/id cols [large|small|big] [blind] : opening pictures wide and tall, light above, dark below.
// blind: numbers in place of the titles, for the agent that looks as a stranger. Needs COV_REPO.
import { readFileSync } from 'node:fs';
const A=(process.env.COV_REPO||process.cwd())+'/app/';
import {launch} from './browser.mjs';
const o = await import(A+'src/data/figures/openings.ts');
const css = readFileSync(A+'src/components/Opening.astro','utf8').match(/<style is:global>([\s\S]*)<\/style>/)[1];
const g = readFileSync(A+'src/styles/global.css','utf8').replace(/@import[^;]*;/g,'');
const [out,list,cols,size='large',blind]=process.argv.slice(2); const ids=list.trim().split(',');
const [w,h,w2,h2,step,font]={large:[390,300,193,300,613,15],small:[120,92,120,187,280,10],big:[780,600,386,600,1200,15]}[size];
const cell=(id,w,h)=>{const a=o.openingById(id);return `<div class=b style="width:${w}px;height:${h}px"><div class=opening-art style="min-height:0"><svg class=opening-wide viewBox="0 0 390 300">${a.wide}</svg><svg class=opening-tall viewBox="0 0 450 700">${a.tall}</svg></div></div>`};
const html=(t)=>`<html data-theme="${t}"><style>${g}\n${css} body{margin:0;padding:14px;max-width:none;background:color-mix(in oklab,var(--text) 26%,var(--bg))}.g{display:grid;grid-template-columns:repeat(${cols},auto);gap:20px 24px;justify-content:start}.c{display:flex;gap:6px;align-items:start}.b{background:var(--bg);overflow:hidden}p{margin:0 0 4px;font:600 ${font}px sans-serif;color:var(--text)}</style><div class=g>${ids.map(id=>`<div><p>${blind?ids.indexOf(id)+1:id}</p><div class=c>${cell(id,w,h)}${cell(id,w2,h2)}</div></div>`).join('')}</div></html>`;
const W=cols*step+4; const b=await launch(); const shots=[];
for (const t of ['light','dark']) { const p=await b.newPage({viewport:{width:W,height:600}}); await p.route('**/*',r=>r.abort()); await p.setContent(html(t)); shots.push(await p.screenshot({fullPage:true})); await p.close(); }
const p=await b.newPage({viewport:{width:W,height:600}}); await p.setContent(`<body style="margin:0">${shots.map(s=>`<img style="display:block" src="data:image/png;base64,${s.toString('base64')}">`).join('')}`); await p.screenshot({path:out,fullPage:true}); await b.close();
