// MANUAL probe (needs real network access to YouTube; not part of the automated suite). Usage: node e2e/youtube-playback-probe.mjs dist-web [screenshot-out]
// Plays the first development sample through the real embedded YouTube player and prints video currentTime over time. Web, headless Chromium only.
import path from "node:path";
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { serve } from '../scripts/serve-web.mjs';
const { server, url } = await serve(path.resolve(process.argv[2] ?? 'dist-web'));
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await b.newContext({ viewport:{width:390,height:844} });
const p = await ctx.newPage();
const reqs=[]; p.on('requestfailed',r=>reqs.push(r.url().slice(0,90)+' '+r.failure()?.errorText));
await p.goto(url); await p.waitForTimeout(2000);
await p.getByText('Skip for now').click({timeout:1500}).catch(()=>{});
await p.getByText('Play video').first().click(); 
for (let i=0;i<8;i++){ await p.waitForTimeout(2500);
  const fr=p.frames().find(f=>/youtube/.test(f.url()));
  let info='noframe'; if(fr){ try{ info=await fr.evaluate(()=>{const v=document.querySelector('video');return v?`t=${v.currentTime.toFixed(1)} paused=${v.paused} ready=${v.readyState} err=${v.error?.code}`:'novideo:'+document.body.innerText.slice(0,120)}) }catch(e){info='eval '+e.message.slice(0,60)} }
  console.log(i,info);
}
await p.screenshot({path:`${process.argv[3] ?? "youtube-probe"}.png`});
console.log('FAILED REQS',reqs.slice(0,8)); await b.close(); server.close();
