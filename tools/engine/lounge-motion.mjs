// Fixed-step local gameplay capture. Capture two wall passes at 30 fps and
// encode only the game viewport. No microphone or desktop capture.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

const [port,dest,quality='high']=process.argv.slice(2);
assert(['4803','4805'].includes(port));
const url='http://127.0.0.1:'+port+'/skatercapys/';
const dir=resolve(dest,port+'-'+quality);
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const errors=[];
let index=0;
try{
  const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'});
  const {channel,commit}=await (await page.request.get(url+'version.json')).json();
  console.log(port,commit,quality);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(({key,quality})=>localStorage.setItem(key,JSON.stringify({settings:{
    version:1,quality,muted:true,
  }})),{key:'skatercapys-'+channel,quality});
  await page.clock.install();
  for(const [spot,turn,steer] of [['mirante',23,'Right'],['spring',16,'Left']]){
    await page.goto(url+'?stage=neon-lounge&spawn='+spot);
    await page.waitForSelector('#view[data-motion=idle][data-start="'+spot+'"]');
    await page.click('.break');
    const restart=page.getByRole('button',{name:'Restart Free Skate',exact:true});
    await restart.waitFor();
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1000);
    await restart.dispatchEvent('click');
    let t=0;
    const until=async end=>{
      while(t<end){
        const next=Math.min(t+4,end);
        await page.clock.fastForward(Math.round(next*1000/60)-Math.round(t*1000/60));
        t=next;
      }
    };
    await page.keyboard.down('Arrow'+steer);
    await until(turn);
    await page.keyboard.up('Arrow'+steer);
    await until(60);
    await page.keyboard.down('ArrowUp');
    const reverse=steer==='Right'?'ArrowLeft':'ArrowRight';
    for(let i=0;i<72;i++){
      if(i===28)await page.keyboard.down(reverse);
      if(i===44)await page.keyboard.up(reverse);
      await until(t+2);
      const clip=await page.locator('#view').getAttribute('data-clip');
      assert(!/bail|fall|shake|remount/.test(clip),spot+' '+t+' '+clip);
      await page.screenshot({path:resolve(dir,String(++index).padStart(3,'0')+'.png')});
    }
    await page.keyboard.up('ArrowUp');
    console.log(spot,index,await page.locator('#view').getAttribute('data-tier'));
    await page.clock.resume();
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
const encoded=spawnSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-framerate','30',
  '-i',resolve(dir,'%03d.png'),'-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p','-movflags','+faststart',dir+'.mp4'],{stdio:'inherit'});
assert.equal(encoded.status,0);
