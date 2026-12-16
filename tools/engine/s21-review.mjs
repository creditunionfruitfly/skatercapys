// Capture a local package using only ordinary controls. Any practice progress
// belongs to this one ephemeral browser context on a separate origin.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';

const base='http://127.0.0.1:4771/skatercapys/';
const practice='http://127.0.0.1:4773/Review/quick.html';
const out=resolve(process.argv[2] || 'test-results/s21');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text());});
  await page.addInitScript(()=>{
    localStorage.setItem('skatercapys-rc-review',JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
  });
  await page.clock.install();
  const key=page.keyboard;
  let t=0;
  async function ready(){
    await page.waitForSelector('#view[data-motion=idle]');
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1200);
    t=0;
  }
  async function tick(to){
    while (t<to) {
      const end=Math.min(t+10,to);
      await page.clock.fastForward(Math.round(end*1000/60)-Math.round(t*1000/60));
      t=end;
    }
  }
  async function shot(name){
    console.log(name,t,await page.locator('#view').getAttribute('data-motion'));
    await page.screenshot({path:resolve(out,name+'.jpg'),quality:94});
  }
  for (const [id,crest] of [['start',180],['west-alley',156],['tank-climb',198],['clothesline',0],['laundry',0],['descent',0],['transfer',0]]) {
    await page.goto(base+'?stage=morro'+(id==='start'?'':'&spawn='+id));
    await ready();
    await shot(id);
    await key.down('ArrowUp');
    if(crest){
      await tick(crest-45);
      await shot(id+'-slope');
      await tick(crest+2);
      await shot(id+'-top');
    }else if(id==='transfer'){
      await tick(160);
      await key.down('s');
      await tick(161);
      await key.up('s');
      await tick(208);
      await shot('transfer-air');
    }else{
      await tick(60);
      await key.down('w');
      await tick(130);
      assert(await page.isVisible('.balance'),id);
      await key.up('w');
      await key.up('ArrowUp');
      await tick(182);
      await shot(id+'-grind');
    }
    await key.up('ArrowUp');
    await page.clock.resume();
  }
  await page.goto(practice);
  await page.click('[data-next*="mode=career"]');
  await ready();
  await key.down('ArrowUp');
  await tick(112);
  await key.down('s');
  await tick(135);
  await shot('dock');
  await tick(136);
  await key.up('s');
  await key.up('ArrowUp');
  await tick(205);
  await page.clock.resume();
  await page.click('.break');
  await page.getByRole('button',{name:'End Run',exact:true}).click();
  await page.waitForSelector('[data-reward=moonriver]');
  await shot('earned');
  await page.click('[data-reward=sunbird]');
  await page.click('[data-deck=moonriver]');
  await page.screenshot({path:resolve(out,'decks.jpg'),quality:94});
  await page.goto(practice);
  await page.click('[data-next*="extra=fireflies"]');
  await ready();
  await key.down('ArrowUp');
  await tick(184);
  await shot('night');
  await tick(403);
  await key.down('s');
  await tick(409);
  await key.up('s');
  await tick(466);
  await shot('fireflies');
  await tick(673);
  await key.down('s');
  await tick(679);
  await key.up('s');
  await tick(830);
  await key.up('ArrowUp');
  await page.clock.resume();
  await page.waitForSelector('[data-jam-result=won]');
  await shot('won');
  await page.goto(base+'?stage=morro');
  await page.waitForSelector('#view[data-motion=idle]');
  assert.equal(await page.evaluate(()=>localStorage.getItem('skatercapys-rc-review:profile')),null);
  await page.goto(practice);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('skatercapys-rc-review:profile')).profile);
  assert.equal(saved.equipped,'moonriver');
  assert(saved.fireflyBest>0);
  console.log('Isolated sample save:',saved.equipped,saved.fireflyBest,'ticks');
  assert.deepEqual(errors,[]);
}finally{
  await browser.close();
}
