/* global window, document, KeyboardEvent */
// Local only. Run after npm run build. No network requests to a live game.
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright';
import { goldLine } from '../../tests/physics/gold-input.ts';
import { action } from '../../src/input/actions.ts';

const directory = process.argv[2] || 'test-results/p8';
await mkdir(directory,{recursive:true});
const port = 4684;
const server = await preview({preview:{host:'127.0.0.1',port,strictPort:true}});
const origin='http://127.0.0.1:'+port+server.config.base;
const {channel,commit} = JSON.parse(await readFile('dist/version.json','utf8'));
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
const cues=[];
goldLine(false,(ticks,mask=0)=>{
  const prev=cues.at(-1);
  if (prev && prev[1]===mask) prev[0]+=ticks;
  else cues.push([ticks,mask]);
});
cues.push([120,action.brake],[2950,0]);
console.log('Local competition replay',commit);
try {
  for (const touch of [false,true]) {
    const device=touch?'touch':'desktop';
    const page=await browser.newPage({
      viewport:touch?{width:844,height:390}:{width:1366,height:768},
      hasTouch:touch,isMobile:touch,reducedMotion:'reduce',
    });
    page.on('pageerror',e=>errors.push(e.message));
    // A returning skater with three goals. Never seed the secret venue or a medal.
    await page.addInitScript(channel=>{
      const key='skatercapys-'+channel;
      if (!localStorage.getItem(key+':profile')) localStorage.setItem(key+':profile',JSON.stringify({
        unlocked:11,stages:{brasilia:{goals:['high','pro','sick']}},
      }));
      localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
      // Control the display clock only. Use actual key edges, no session hooks.
      let id=0, clock, held=0;
      const batch = new Map();
      window.requestAnimationFrame=fn=>{batch.set(++id,fn);return id;};
      window.cancelAnimationFrame=n=>batch.delete(n);
      window.advance=(ticks=0)=>{
        clock??=performance.now();
        clock+=ticks*1000/60;
        const queue=[...batch.values()];
        batch.clear();
        for(const fn of queue) fn(clock);
      };
      window.playKeys=list=>{
        for (const [ticks,mask] of list) {
          ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyS','KeyW','KeyA','KeyD'].forEach((code,i)=>{
            const bit=1<<i;
            if((held^mask)&bit) window.dispatchEvent(new KeyboardEvent(mask&bit?'keydown':'keyup',{code,cancelable:true,bubbles:true}));
          });
          held=mask;
          for(let t=0;t<ticks;t+=12) window.advance(Math.min(12,ticks-t));
        }
      };
    },channel);
    const wait=selector=>page.waitForFunction(s=>!!document.querySelector(s),selector,{polling:50,timeout:22000});
    const pick=selector=>page.locator(selector).evaluate(el=>el.click());
    const choose=name=>page.getByRole('button',{name,exact:true}).evaluate(el=>el.click());
    const ready=async()=>{
      await wait('body[data-ready=true] #session');
      await page.evaluate(()=>window.advance());
    };
    const play=steps=>page.evaluate(keys=>window.playKeys(keys),steps);
    const shot=name=>page.screenshot({path:directory+'/'+device+'-'+name+'.png'});
    const panel=page.locator('#panel');
    const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem('skatercapys-'+k+':profile')).profile,channel);
    await page.goto(origin);
    await wait('#career');
    await pick('#career');
    assert.equal(await page.locator('[data-stage=onsen]').count(),0);
    await pick('[data-stage=brasilia]');
    await pick('#panel article button:first-child');
    await ready();
    await play([[371,action.push],[1,action.push|action.ollie],[18,action.push],[1,0]]);
    await pick('.break');
    await choose('End Run');
    await shot('drop-in');
    const unlocked=await save();
    assert.equal(unlocked.unlocked,12);
    assert.ok(unlocked.stages.brasilia.goals.includes('signature'));
    await page.goto(origin);
    await wait('#career');
    await pick('#career');
    await pick('[data-stage=onsen]');
    await choose('Competition');
    for (let i=1;i<=3;i++) {
      await ready();
      if(i===1) await shot('competition');
      await play(cues);
      if (i===3) {
        await wait('.final-roll');
        await shot('credits');
        await choose('Continue');
      }
      const text=await panel.innerText();
      assert.match(text,new RegExp('Heat '+i+' · 92.00','i'));
      if (i<3) {
        assert.equal((await save()).stages.onsen.medal,undefined);
        await choose('Next heat');
      } else {
        assert.match(text,/Gold/i);
        await shot('medal');
      }
    }
    assert.equal((await save()).stages.onsen.medal,'gold');
    await page.goto(origin+'?stage=onsen&spawn=sky');
    await ready();
    assert.equal(await page.locator('#view').getAttribute('data-start'),'sky');
    await shot('sky');
    console.log(device,'Brasília 3 → 4, reload → Onsen, 92/92/92, credits, Gold, reload → sky');
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  await server.close();
}
