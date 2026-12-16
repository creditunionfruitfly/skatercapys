// Run against a loopback package in a new browser context. Clock control
// schedules the actual keys at 60 Hz. No game state is injected or teleported.
import { chromium } from 'playwright';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import route from '../../tests/physics/morro-return.json' with {type:'json'};

const [port='4781',dest='test-results/court',compare]=process.argv.slice(2);
assert(['4771','4781'].includes(port));
const base='http://127.0.0.1:'+port+'/skatercapys/';
await mkdir(dest,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
try {
  const page=await browser.newPage({viewport:{width:1024,height:576},reducedMotion:'reduce'});
  const {channel,commit}=await (await page.request.get(base+'version.json')).json();
  console.log('Local capture',port,commit);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
  },'skatercapys-'+channel);
  await page.clock.install();
  await page.goto(base+'?stage=morro&spawn='+route.start);
  await page.waitForSelector('#view[data-start="tank-climb"][data-motion=idle]');
  await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1200);
  const view=page.locator('#view');
  let tick=0;
  const log=[];
  for (const [index,[length,key]] of route.legs.entries()){
    assert.equal(length%3,0);
    await page.keyboard.down('Arrow'+key);
    for(let i=0;i<length;i+=3) {
      await page.clock.fastForward(50);
      tick+=3;
      const status=await view.evaluate(v=>[v.dataset.motion,v.dataset.clip]);
      assert(!/bail|fall|slide|shake|remount|air/i.test(status.join(' ')),String(tick)+' '+status);
      log.push([tick,...status]);
      if(!compare || i+3===length) {
        const frame=await page.screenshot({type:'jpeg',quality:94});
        if(!compare) await writeFile(resolve(dest,'frame-'+String(tick/3).padStart(4,'0')+'.jpg'),frame);
        if(i+3===length) await writeFile(resolve(dest,'leg-'+index+'.jpg'),frame);
      }
    }
    await page.keyboard.up('Arrow'+key);
    console.log(index,tick,log.at(-1).slice(1));
    assert.equal(log.at(-1)[1],key==='Up'?'rolling':'idle');
  }
  if(compare) assert.deepEqual(log,JSON.parse(await readFile(resolve(compare,'trace.json'),'utf8')));
  await writeFile(resolve(dest,'trace.json'),JSON.stringify(log));
  assert.equal(tick,1596);
  assert.deepEqual(errors,[]);
  console.log('Complete',tick,'ticks',log.length,'samples');
} finally {await browser.close();}
