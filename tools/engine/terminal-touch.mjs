// Exercise the packaged build with two touch contacts and the visible meter.
// Use a private context. Never read or write another browser's local saves.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
const dir=resolve(process.argv[2]??'test-results/terminal-touch');
await mkdir(dir,{recursive:true});
const wall=process.argv.includes('--walls');
const followup=wall||process.argv.includes('--followup');
const url='http://127.0.0.1:'+(wall?4805:followup?4803:4801)+'/skatercapys/';
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const {channel,commit}=await (await page.request.get(url+'version.json')).json();
  console.log(commit);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({settings:{
    version:1,quality:'low',muted:true,captions:true,reduce:true,
  }})),'skatercapys-'+channel);
  const cdp=await page.context().newCDPSession(page);
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  async function point(selector,id){
    const b=await page.locator(selector).boundingBox();
    return {x:b.x+b.width/2,y:b.y+b.height/2,id};
  }
  await page.clock.install();
  for(const [id,spot,ticks,lap] of [
    ['rio-airport','e1_up',419,0],['rio-airport','e1_down',342,0],
    ['rio-airport','e2_up',419,0],['rio-airport','e2_down',342,0],
    ['rio-airport','carousel',160,503],['rio-airport','carousel_2',160,503],
    ['neon-lounge','roda',193,followup?701:724],['neon-lounge','opposite',193,followup?701:724],
    ['neon-lounge','start',242,-1],['neon-lounge','patio',438,0],
  ]){
    await page.goto(url+'?assist=1&stage='+id+(spot==='start'?'':'&spawn='+spot));
    await page.waitForSelector('#view[data-motion=idle]');
    if(spot!=='start')assert.equal(await page.locator('#view').getAttribute('data-start'),spot);
    const stick=await point('#stick',1),w=await point('[data-touch=w]',2),s=await point('[data-touch=s]',3);
    const up={...stick,y:stick.y-34};
    const meter=page.locator('#session .balance');
    const shot=name=>page.screenshot({path:resolve(dir,spot+'-'+name+'.jpg'),quality:91});
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1000);
    // Assist advances the same fixed steps at 80 percent wall speed.
    const hz=60*.8;
    let t=0;
    async function until(end){
      while(t<end){
        const next=Math.min(t+6,end);
        await page.clock.fastForward(Math.round(next*1000/hz)-Math.round(t*1000/hz));
        t=next;
        const clip=await page.locator('#view').getAttribute('data-clip');
        assert(!/bail|fall|remount|shake/i.test(clip),spot+' '+t+' '+clip);
      }
    }
    await send('touchStart',stick);
    await send('touchMove',up);
    if(lap)await send('touchStart',up,w);
    await until(ticks);
    await shot('entry');
    await send('touchEnd');
    assert.equal(await meter.isVisible(),!!lap,spot+' grip');
    if(lap){
      let side=0;
      while(t<(lap>0?lap:490)&&await meter.isVisible()){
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
      if(lap>0){
        assert(t>=lap&&await meter.isVisible(),spot+' full lap');
        await send('touchStart',s);
        await until(t+3);
        await send('touchEnd');
      }
      await until(t+64);
      const score=Number(await page.locator('#session strong').textContent());
      assert(score>0,spot+' bank');
      console.log(spot,t,'banked',score);
      await shot('bank');
    }else{
      assert.equal(await page.locator('#view').getAttribute('data-motion'),'rolling');
      console.log(spot,t,'rolling');
    }
    await page.clock.resume();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
