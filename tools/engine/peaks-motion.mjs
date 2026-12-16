// Sample real Free Skate at every other 60 Hz tick. Only the canvas and HUD
// from a new private context are visible. No microphone, desktop or audio.
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4813/skatercapys/';
const dir=resolve(process.argv[2]??'test-results/peaks-motion');
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
let index=0;
try{
  const page=await browser.newPage({viewport:{width:1024,height:576},reducedMotion:'no-preference'});
  const {channel,commit}=await (await page.request.get(url+'version.json')).json();
  console.log(commit);
  const failures=[];
  page.on('pageerror',err=>failures.push(err.message));
  await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({settings:{
    version:1,quality:'high',muted:true,reduce:false,
  }})),'skatercapys-'+channel);
  await page.clock.install();
  for(const [stage,marker,from,count,track] of [
    ['sugarloaf','loop',196,120,'stone'],['amazon','corkscrew',196,120,'fern'],['amazon','grove',134,120,''],
  ]){
    await page.goto(url+'?stage='+stage+'&spawn='+marker);
    await page.waitForSelector('#view[data-motion=idle]');
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1400);
    await page.keyboard.down('ArrowUp');
    let t=0,entered=false;
    async function advance(target){
      while(t<target){
        const next=Math.min(t+6,target);
        await page.clock.fastForward(Math.round(next*1000/60)-Math.round(t*1000/60));
        t=next;
      }
    }
    await advance(from);
    for(let i=0;i<count;i++){
      await advance(t+2);
      const {loop,clip}=await page.locator('#view').evaluate(v=>({...v.dataset}));
      assert(!/fall|bail|remount|shake/i.test(clip),marker+' '+t);
      if(loop===track)entered=true;
      if(!track && i===80)assert.equal(await page.locator('.grove').getAttribute('data-phase'),'yield');
      await page.screenshot({path:resolve(dir,String(++index).padStart(3,'0')+'.png')});
    }
    if(track)assert(entered);
    await page.keyboard.up('ArrowUp');
    await page.clock.resume();
    console.log(marker,index);
  }
  assert.deepEqual(failures,[]);
}finally{await browser.close();}
const result=spawnSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','30',
  '-i',resolve(dir,'%03d.png'),'-frames:v','360','-an','-c:v','libx264','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',dir+'.mp4'],{stdio:'inherit'});
assert.equal(result.status,0);
