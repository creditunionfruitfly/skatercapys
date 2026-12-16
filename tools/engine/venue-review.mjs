import { chromium } from 'playwright';
import { preview } from 'vite';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const [source,dest,...routes]=process.argv.slice(2);
const server=await preview({build:{outDir:resolve(source)},preview:{host:'127.0.0.1',port:4795,strictPort:true}});
const base='http://127.0.0.1:4795'+server.config.base;
const dir=resolve(dest);
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
try{
  const phone=!!process.env.PHONE;
  const page=await browser.newPage({viewport:phone?{width:844,height:390}:{width:1152,height:648},hasTouch:phone,isMobile:phone,reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const {channel,commit}=await (await page.request.get(base+'version.json')).json();
  console.log(commit);
  await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}})),'skatercapys-'+channel);
  // Isolated screenshot context only. The Career replay earns this gate.
  if(routes.some(route=>route.startsWith('onsen:')))await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({unlocked:12,stages:{brasilia:{goals:['high','pro','sick','signature']}}}));
  },'skatercapys-'+channel+':profile');
  await page.clock.install();
  for(const route of routes){
    const [stage,spot,time='0',grind='0',camera='0',left='0']=route.split(':');
    await page.goto(base+'?stage='+stage+(spot==='start'?'':'&spawn='+spot));
    await page.waitForSelector('#view[data-motion=idle]',{timeout:12000});
    if(spot!=='start')assert.equal(await page.locator('#view').getAttribute('data-start'),spot);
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1500);
    for(let j=0;j<Number(camera);j++) await page.keyboard.press('Tab');
    const shot=async t=>page.screenshot({path:resolve(dir,stage+'-'+spot+'-'+t+(+camera?'-cam'+camera:'')+'.jpg'),quality:93});
    await shot(0);
    if(+left){
      await page.keyboard.down('ArrowLeft');
      for(let j=0;j<+left;j+=5){
        await page.clock.fastForward(Math.round(Math.min(j+5,+left)*1000/60)-Math.round(j*1000/60));
      }
      await page.keyboard.up('ArrowLeft');
    }
    await page.keyboard.down('ArrowUp');
    let t=0;
    for(const end of time.split(',').map(Number)){
      while(t<end){
        if(+grind&&t===+grind)await page.keyboard.down('w');
        const next=Math.min(t+9,end,+grind>t?+grind:Infinity);
        await page.clock.fastForward(Math.round(next*1000/60)-Math.round(t*1000/60));
        t=next;
      }
      if(t)await shot(t);
    }
    await page.keyboard.up('w');
    await page.keyboard.up('ArrowUp');
    await page.clock.resume();
    console.log(route,await page.locator('#view').getAttribute('data-clip'));
  }
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
  await server.close();
}
