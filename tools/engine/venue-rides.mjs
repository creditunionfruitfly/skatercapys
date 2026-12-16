// Capture key moments of full-speed controller replays on a packaged local build.
// Drive ordinary Free Skate via the restart button to reset the gondola phase.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const [port='4791',dest='test-results/local-venues']=process.argv.slice(2);
assert(['4791','4793','4811','4813'].includes(port));
const base='http://127.0.0.1:'+port+'/skatercapys/';
const dir=resolve(dest);
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
const turns = {U:'ArrowUp',D:'ArrowDown',R:'ArrowRight',L:'ArrowLeft',S:'s',W:'w'};
const laps = [
  ['sugarloaf','vista','coast',[[108,'U'],[78,'D'],[309,''],[170,'D']],[186,495,521,585,665]],
  ['sugarloaf','vista','sky',[[60,'U'],[4,'UR'],[275,'U'],[180,'D']],[60,200,324,519]],
  ['sugarloaf','start','roof',[[315,'U'],[22,'US'],[68,'U']],[270,315,337,367,405]],
  ['itaipu','gantry','turn',[[505,'U'],[45,'UL'],[395,'U']],[505,550,686,750,945]],
  ['itaipu','crossover','valve',[[138,'U'],[24,'US'],[70,'U'],[40,'UR'],[118,'U']],[162,232,272,390]],
  ['itaipu','gallery','salto',[[339,'U'],[24,'US'],[60,'U']],[339,363,390,423]],
];
if(port==='4811'||port==='4813') laps.splice(3,3,
  ['amazon','start','pit',[[403,'U']],[270,330,352,403]],
  ['amazon','start','flip',[[220,'U'],[40,'US'],[20,''],[4,'W'],[129,'']],[260,295,355,413]],
  ['amazon','grove','crossing',[[560,'U']],[160,257,308,369,560]],
  ['amazon','grove','lane',[[150,'U'],[22,'UR'],[72,'U'],[22,'UL'],[189,'U']],[160,211,304,455]],
  ['sugarloaf','loop','stone',[[430,'U']],[200,260,328,400,430]],
  ['sugarloaf','corkscrew','sky-turn',[[430,'U']],[200,260,330,400,430]],
  ['amazon','loop','pollinator',[[430,'U']],[200,260,328,400,430]],
  ['amazon','corkscrew','fern',[[430,'U']],[200,260,330,400,430]]);
if(port==='4793') laps.push(['capivarao','dip','rim',[[160,'U'],[7,'UR'],[33,'U'],[7,'UL'],[10,'US'],[10,'UW']],[160,207,227]]);
try{
  const page=await browser.newPage({viewport:{width:1024,height:576},reducedMotion:'reduce'});
  const {channel,commit}=await (await page.request.get(base+'version.json')).json();
  console.log('Capture',port,commit);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}})),'skatercapys-'+channel);
  await page.clock.install();
  for (const [stage,spot,name,segments,pics] of laps) {
    await page.goto(base+'?stage='+stage+(spot==='start'?'':'&spawn='+spot));
    await page.waitForSelector('#view[data-motion=idle]');
    await page.click('.break');
    const restart=page.getByRole('button',{name:'Restart Free Skate',exact:true});
    await restart.waitFor();
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1000);
    await restart.dispatchEvent('click');
    let t=0,keys='';
    const change=async held=>{
      for(const k of keys)if(!held.includes(k))await page.keyboard.up(turns[k]);
      for(const k of held)if(!keys.includes(k))await page.keyboard.down(turns[k]);
      keys=held;
    };
    for(const [duration,held] of segments){
      await change(held);
      const end=t+duration;
      while(t<end){
        const next=Math.min(t+6,end,pics.find(q=>q>t)??Infinity);
        await page.clock.fastForward(Math.round(next*1000/60)-Math.round(t*1000/60));
        t=next;
        const status=await page.locator('#view').evaluate(v=>[v.dataset.motion,v.dataset.clip]);
        assert(!/bail|fall|shake|remount/i.test(status.join(' ')),name+' '+t+' '+status);
        if(!pics.includes(t))continue;
        const loop=await page.locator('#view').getAttribute('data-loop');
        console.log(name,t,status.join(' '),loop||'');
        if(['stone','sky-turn','pollinator','fern'].includes(name)){
          assert.equal(loop,t>=260 && t<=400?(name==='sky-turn'?'sky':name):null);
        }
        await page.screenshot({path:resolve(dir,name+'-'+t+'.jpg'),quality:92});
        if(t===pics.at(-1)) {
          if(name==='rim') assert.match(status[1],/grind/);
          else assert.equal(status[0],['coast','sky'].includes(name)?'idle':'rolling');
        }
      }
    }
    await change('');
    if(['pit','flip','roof'].includes(name)){
      const score=Number(await page.locator('#session strong').textContent());
      console.log(name,score);
      assert.equal(score,name==='flip'?2200:1000,name+' bank');
    }
    if(name==='rim'){
      // Read the same balance diamond as the player. The continuous grind
      // must survive both seams and settle a banked combo on the apron.
      const meter=page.locator('#session .balance');
      let ticks=0;
      while(ticks<410 && await meter.isVisible()){
        const needle=Number(await meter.getAttribute('aria-valuenow'));
        await change(needle>14?'L':needle< -14?'R':'');
        await page.clock.fastForward(50);
        ticks+=3;
        if(ticks===150||ticks===255)await page.screenshot({path:resolve(dir,'rail-'+ticks+'.jpg')});
      }
      await change('');
      for(let i=0;i<8;i++)await page.clock.fastForward(100);
      const score=Number(await page.locator('#session strong').textContent());
      console.log('Mint rail',ticks,score);
      assert(ticks>260 && ticks<410);
      assert(score>0);
      await page.screenshot({path:resolve(dir,'landed.jpg')});
    }
    await page.clock.resume();
  }
  assert.deepEqual(errors,[]);
} finally {await browser.close();}
