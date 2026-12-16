// Actual touch contacts in a fresh local Chromium context. No account or save fixture.
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

const url='http://127.0.0.1:'+(process.argv.includes('--followup')?4813:4811)+'/skatercapys/';
const dir=resolve(process.argv[2]??'test-results/peaks-touch');
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
try {
  for(const [language,width,height] of [['pt-BR',568,320],['en',844,390]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const {channel,commit}=await (await page.request.get(url+'version.json')).json();
    console.log(commit,language,width,height);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    await page.addInitScript(({key,language})=>localStorage.setItem(key,JSON.stringify({settings:{
      version:1,quality:'low',muted:true,captions:true,reduce:true,size:150,language,
    }})),{key:'skatercapys-'+channel,language});
    const cdp=await page.context().newCDPSession(page);
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    await page.clock.install();
    for(const [stage,spot,track] of [
      ['amazon','grove'],['amazon','grove_reverse'],['amazon','detour'],['amazon','detour_reverse'],
      ['sugarloaf','loop','stone'],['sugarloaf','corkscrew','sky'],
      ['amazon','loop','pollinator'],['amazon','corkscrew','fern'],
      ['amazon','start'],['sugarloaf','cable'],
    ]){
      await page.goto(url+'?assist=1&stage='+stage+'&lang='+language+(spot==='start'?'':'&spawn='+spot));
      const view=page.locator('#view[data-motion=idle]');
      await view.waitFor();
      if(spot!=='start')assert.equal(await view.getAttribute('data-start'),spot);
      const point=async(selector,id)=>{
        const box=await page.locator(selector).boundingBox();
        return {x:box.x+box.width/2,y:box.y+box.height/2,id};
      };
      const stick=await point('#stick',1),up={...stick,y:stick.y-35};
      const grip=await point('[data-touch=w]',2);
      const board=page.locator('#view'),sign=page.locator('#session .grove');
      const shot=t=>page.screenshot({path:resolve(dir,[language,stage,spot,t].join('-')+'.jpg'),quality:93});
      await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1200);
      let t=0;
      const until=async end=>{
        while(t<end){
          const next=Math.min(t+6,end);
          await page.clock.fastForward(Math.round(next*1000/48)-Math.round(t*1000/48));
          t=next;
          const clip=await board.getAttribute('data-clip');
          assert(!/bail|fall|remount|shake/i.test(clip),spot+' '+t+' '+clip);
        }
      };
      await send('touchStart',stick);
      await send('touchMove',up);
      if(track) {
        await until(330);
        assert.equal(await board.getAttribute('data-loop'),track);
        await shot(t);
        await until(445);
        assert.equal(await board.getAttribute('data-loop'),null);
        assert.equal(await board.getAttribute('data-motion'),'rolling');
      } else if(spot==='start') {
        await until(377);
        assert.equal(await page.locator('#session strong').textContent(),'1000');
      } else if(spot==='cable') {
        await send('touchStart',up,grip);
        await until(160);
        const meter=page.locator('#session .balance');
        assert(await meter.isVisible());
        await send('touchEnd');
        let side=0;
        while(t<570 && await meter.isVisible()){
          const n=Number(await meter.getAttribute('aria-valuenow'));
          const turn=n>12?-1:n< -12?1:0;
          if(turn!==side){
            if(side)await send('touchEnd');
            if(turn){
              await send('touchStart',stick);
              await send('touchMove',{...stick,x:stick.x+turn*34});
            }
            side=turn;
          }
          await until(t+3);
        }
        if(side)await send('touchEnd');
        await until(560);
        const bank=Number(await page.locator('#session strong').textContent());
        console.log('Cable bank',bank);
        assert(bank>=1000);
      } else {
        for(const [end,phase] of [[162,'warning'],[257,'yield'],[308,'yield'],[360,'clear']]){
          await until(end);
          if(spot.startsWith('detour'))assert(!(await sign.isVisible()));
          else {
            assert.equal(await sign.getAttribute('data-phase'),phase);
            const b=await sign.boundingBox();
            assert(b && b.x>0 && b.y>0 && b.x+b.width<=width && b.y+b.height<=height);
            assert(await sign.evaluate(e=>e.scrollWidth<=e.clientWidth));
            if(phase==='warning')assert.match(await sign.textContent(),language==='en'?/Monkeys/:/Macacos/);
            await shot(t);
          }
        }
        await until(440);
        assert(!(await sign.isVisible()));
      }
      if(spot!=='cable')await send('touchEnd');
      await page.clock.resume();
      console.log(stage,spot,t,'OK');
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
