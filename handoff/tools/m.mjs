// node m.mjs <shotsdir> <prefix> <cols> <width> <out.png> : contact sheet of the shots that start with prefix
import {launch} from './browser.mjs'; import fs from 'fs';
const [,,d,pre,cols,w,out]=process.argv; const f=fs.readdirSync(d).filter(x=>new RegExp(pre).test(x)).sort();
const b=await launch(); const p=await b.newPage({viewport:{width:cols*w,height:400}});
await p.setContent('<body style="margin:0;font-size:0">'+f.map(x=>`<img width=${w} src="data:image/png;base64,${fs.readFileSync(d+'/'+x).toString('base64')}">`).join('')); await p.waitForTimeout(400); await p.screenshot({path:out,fullPage:true}); await b.close(); console.log(f.length,'shots');
