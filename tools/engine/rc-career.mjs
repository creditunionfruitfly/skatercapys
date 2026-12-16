/* global window, document, KeyboardEvent */
// Fresh browser profile. Advance only the display clock. Drive actual menu
// choices and keyboard edges from Main with no runtime or save overrides.
import {chromium} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import tour from '../../data/stages.json' with {type:'json'};
import {smartKeys} from '../../src/input/actions.ts';
import {venue} from '../../tests/physics/venue-replay.ts';
import {golden,skate,finaleWords} from '../../tests/physics/venue-pilot.ts';
import {goldLine} from '../../tests/physics/gold-input.ts';
import {civicLine,millionLine,steamLine,signatureLine} from './finale-career.ts';

const dir=resolve(process.argv[2]??'test-results/rc-career');
await mkdir(dir,{recursive:true});
const server=await preview({preview:{host:'127.0.0.1',port:4696,strictPort:true}});
const url='http://127.0.0.1:4696'+server.config.base;
const browser=await chromium.launch({args:['--use-angle=metal']});
const page=await browser.newPage({viewport:{width:1152,height:648},reducedMotion:'reduce'});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try {
  const info=await (await page.request.get(url+'version.json')).json();
  console.log(info.channel,info.commit);
  const key='skatercapys-'+info.channel;
  const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k+':profile')),key);
  const wait=s=>page.waitForFunction(q=>document.querySelector(q)!==null,s,{polling:25,timeout:14000});
  const pick=s=>page.locator(s).evaluate(e=>e.click());
  const choose=name=>page.getByRole('button',{name,exact:true}).evaluate(e=>e.click());
  const shot=name=>page.screenshot({path:resolve(dir,name+'.jpg'),quality:92});
  await page.addInitScript(k=>{
    localStorage.setItem(k,JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
    let next=0,now,held=0;
    const pending=new Map();
    window.requestAnimationFrame=fn=>{pending.set(++next,fn);return next;};
    window.cancelAnimationFrame=n=>pending.delete(n);
    window.advance=(ticks=0)=>{
      now??=performance.now();
      now+=ticks*1000/60;
      const queue=[...pending.values()];
      pending.clear();
      for(const fn of queue)fn(now);
    };
    window.playKeys=cues=>{
      for(const [ticks,mask] of cues){
        ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyS','KeyW','KeyA','KeyD'].forEach((code,i)=>{
          const bit=1<<i;
          if((held^mask)&bit)window.dispatchEvent(new KeyboardEvent(mask&bit?'keydown':'keyup',{code,cancelable:true,bubbles:true}));
        });
        held=mask;
        for(let t=0;t<ticks;t+=12)window.advance(Math.min(12,ticks-t));
      }
    };
  },key);
  const home=async()=>{await page.goto(url);await wait('#career');};
  const ready=async()=>{await wait('body[data-ready=true] #session');await page.evaluate(()=>window.advance());};
  await home();
  assert.equal(await save(),null);
  await page.goto(url+'?stage=onsen&spawn=crown');
  await wait('#career');
  assert.equal(await page.locator('#session').count(),0);

  for(const {id,number,competition} of tour.stages.slice(1)){
    const {world}=await venue(id,false);
    const profile=async()=>(await save()).profile;
    const record=async()=>(await profile()).stages[id];
    async function open(event=false){
      await home();
      await pick('#career');
      const unlocked=(await save())?.profile.unlocked??1;
      assert.equal(await page.locator('[data-stage=onsen]').count(),unlocked===12?1:0);
      await pick('[data-stage="'+id+'"]');
      if(event)await choose('Competition');
      else await pick('#panel article button:first-child');
      await ready();
    }
    let cues=[];
    function hold(ticks,mask=0){
      const last=cues.at(-1);
      if(last && last[1]===mask)last[0]+=ticks;
      else cues.push([ticks,mask]);
    }
    async function play(){
      await page.evaluate(list=>window.playKeys(list),[...cues,[0,0]]);
      cues=[];
    }
    async function bank(goal,ending=false){
      await open();
      await play();
      if(ending){
        await wait('.final-roll');
        await shot('peak-chill');
        await choose('Continue');
      }else{
        await pick('.break');
        await choose('End Run');
      }
      await wait('.result-actions');
      const row=await record();
      console.log(id,goal,row.goals.join(','),row.career,row.gag);
      if(goal==='clerk')assert(row.gag);
      else assert(row.goals.includes(goal),id+' '+goal);
    }
    async function pickup(targets,goal){
      const lap=skate(world,id,targets,{seed:id,play:{mode:'career',deck:'default',speed:false,heats:[]},maxTicks:7200,
        record:keys=>hold(1,keys.reduce((m,k)=>m|smartKeys[k],0))});
      assert.equal(lap.corner,targets.length);
      await bank(goal);
    }
    if(number<=10 && !competition){
      for(let n=0;n<23;n++){
        hold(24,16);hold(2,64);
        for(const m of [96,64,100,64,104,64,96,64,100,64,104])hold(4,m);
        hold(6);
      }
      hold(30);
      await bank('sick');
      await pickup(golden[id],'yuzu');
    }
    if(number>=11){
      millionLine(false,hold);
      if(number===12)hold(120);
      await bank('sick',number===12);
      if(number===11){
        civicLine(false,hold,true);
        await bank('clerk');
        assert.equal((await profile()).unlocked,11);
        await shot('clerk');
        await home();await pick('#extras');await choose('Decks');await pick('[data-deck=briefcase]');
        await home();await pick('#extras');await choose('Decks');
        assert.equal(await page.getAttribute('[data-deck=briefcase]','aria-pressed'),'true');
        await shot('briefcase');
      }
      signatureLine(id,false,hold);
      await bank('signature');
      assert.equal((await profile()).unlocked,12);
      if(number===11){
        await shot('unlock');
        await writeFile(resolve(dir,'practice.json'),JSON.stringify(await save()));
        civicLine(false,hold);
      }else steamLine(hold);
      await bank('task');
      await pickup(finaleWords[id],'letters');
      await pickup(golden[id],'yuzu');
      assert.equal((await record()).goals.length,7);
      assert((await record()).gag);
    }
    if(competition){
      await open(true);
      for(let i=1;i<=3;i++){
        goldLine(false,hold);hold(120,2);hold(2950);await play();
        if(i===3&&number===12){
          await wait('.final-roll');await shot('competition-credits');await choose('Continue');
        }
        await wait('.result-actions');
        assert.match(await page.locator('#panel').innerText(),new RegExp('Heat '+i+' · 92.00','i'));
        if(i<3){
          assert.equal((await record()).medal,undefined);
          await choose('Next heat');await ready();
        }else{
          assert.equal((await record()).medal,'gold');
          console.log(id,'three 92s and gold');
          await shot(id+'-medal');
        }
      }
    }
    assert.equal((await profile()).unlocked,Math.min(12,number+1));
    world.bvh.geometry.dispose();
  }
  await page.goto(url+'?stage=onsen&spawn=crown');
  await ready();
  assert.equal(await page.locator('#view').getAttribute('data-start'),'crown');
  await shot('saved-crown');
  assert.deepEqual(errors,[]);
  console.log('Reloaded at the crown after both endings.');
} catch(e){
  console.error(errors,(await page.locator('body').innerText()).slice(0,550));
  await page.screenshot({path:resolve(dir,'error.jpg')});
  throw e;
} finally {await browser.close();await server.close();}
