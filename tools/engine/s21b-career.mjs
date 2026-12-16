// Empty Chromium profile. Use keyboard input, normal spawns and End Run.
// Schedule display frames only, never amend any game or save data.
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const dest=resolve(process.argv[2]||'test-results/s21b');
await mkdir(dest,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const base=process.argv.includes('--venues')?'http://127.0.0.1:4791/skatercapys/':'http://127.0.0.1:4781/skatercapys/';
try {
  const page=await browser.newPage({viewport:{width:1100,height:650},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const info=await (await page.request.get(base+'version.json')).json();
  console.log(info.commit);
  const key='skatercapys-'+info.channel;
  await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
  },key);
  await page.clock.install();
  await page.goto(base);
  const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k+':profile')||'null')?.profile,key);
  const panel=page.locator('#panel');
  const pick=name=>panel.getByRole('button',{name,exact:true}).click();
  const shot=name=>page.screenshot({path:resolve(dest,name+'.jpg'),quality:92});
  assert.equal(await saved(),undefined);
  const routes=[['pantanal',5,'sunbird'],['sao-paulo',6,null],['copacabana',8,'moonriver']];
  for(const [idx,[id,jumps,reward]] of routes.entries()){
    await page.click('#career');
    await page.click('[data-stage="'+id+'"]');
    await pick('Skate · Goals');
    await page.waitForSelector('#view[data-motion=idle]');
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1200);
    let down=[],tick=0;
    async function hold(ticks,...keys) {
      for(const code of down) if(!keys.includes(code)) await page.keyboard.up(code);
      for(const code of keys) if(!down.includes(code)) await page.keyboard.down(code);
      down=keys;
      while(ticks>0){
        const n=Math.min(12,ticks);
        await page.clock.fastForward(Math.round((tick+n)*1000/60)-Math.round(tick*1000/60));
        tick+=n;
        ticks-=n;
      }
    }
    for(let i=0;i<jumps;i++){
      await hold(24,'s');await hold(2);
      for(let n=0;n<6;n++){
        await hold(4,n%2?'ArrowRight':'ArrowLeft','w');await hold(4);
      }
      await hold(6);
    }
    console.log(id,await page.locator('.tally').textContent());
    if(idx===0){await hold(136,'ArrowUp','s');await hold(70);}
    if(idx===1) await hold(440,'ArrowUp');
    if(idx===2){await hold(33,'ArrowRight');await hold(270,'ArrowUp');}
    await hold(0);
    await page.clock.resume();
    await page.click('.break');
    await pick('End Run');
    await panel.locator('.result-actions').waitFor();
    const p=await saved();
    await shot('career-'+id);
    console.log(id,p.stages[id],p.unlocked);
    assert.equal(p.stages[id].goals.length,4);
    assert.equal(p.unlocked,idx+2);
    if(reward){
      await page.click('[data-reward='+reward+']');
      await page.click('[data-deck='+reward+']');
    }else await pick('Quit');
    const deck=idx===2?'moonriver':'sunbird';
    const row=await saved();
    assert.equal(row.equipped,deck);
    await page.reload();
    await page.click('#extras');
    await page.click('[data-decks]');
    assert.deepEqual(await saved(),row);
    assert.equal(await page.locator('[data-deck='+deck+']').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-deck=moonriver]').isDisabled(),idx<2);
    await shot('rack-'+id);
    await page.click('#close');await page.click('#close');
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
