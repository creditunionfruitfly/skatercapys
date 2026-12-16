// Compare matching controlled rides on the original local S24 and the gate fix.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const dir=resolve(process.argv[2]??'test-results/gate-review');
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
try{
  for(const port of [4801,4803]){
    const url='http://127.0.0.1:'+port+'/skatercapys/';
    const page=await browser.newPage({viewport:{width:1440,height:810},reducedMotion:'reduce'});
    const {channel,commit}=await (await page.request.get(url+'version.json')).json();
    console.log(port,commit);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({settings:{
      version:1,quality:'high',muted:true,
    }})),'skatercapys-'+channel);
    await page.clock.install();
    for(const spot of ['e1_up','e2_up','e1_down','e2_down']){
      for(const side of ['Left','Right']){
        await page.goto(url+'?stage=rio-airport&spawn='+spot);
        await page.waitForSelector('#view[data-motion=idle][data-start="'+spot+'"]');
        await page.click('.break');
        const restart=page.getByRole('button',{name:'Restart Free Skate',exact:true});
        await restart.waitFor();
        await page.clock.pauseAt(await page.evaluate(()=>Date.now())+800);
        await restart.dispatchEvent('click');
        let t=0;
        const until=async end=>{
          while(t<end){
            const next=Math.min(t+6,end);
            await page.clock.fastForward(Math.round(next*1000/60)-Math.round(t*1000/60));
            t=next;
          }
        };
        await page.keyboard.down('ArrowUp');
        await page.keyboard.down('Arrow'+side);
        await until(5);
        await page.keyboard.up('Arrow'+side);
        await until(155);
        const back=side==='Left'?'ArrowRight':'ArrowLeft';
        await page.keyboard.down(back);
        await until(167);
        await page.keyboard.up(back);
        for(const tick of [174,188]){
          await until(tick);
          assert.equal(await page.locator('#view').getAttribute('data-motion'),'rolling');
          await page.screenshot({path:resolve(dir,[port,spot,side,tick].join('-')+'.png')});
        }
        await page.keyboard.up('ArrowUp');
        console.log(spot,side,await page.locator('#view').getAttribute('data-tier'));
        await page.clock.resume();
      }
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
