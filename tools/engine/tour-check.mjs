// Inspect rendered builds on real hardware. Run after npm run build.
import { mkdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { preview } from 'vite';

const directory = process.argv[2] || 'test-results/tour';
const port = 4632;
const server = await preview({ preview:{ host:'127.0.0.1',port,strictPort:true } });
const browser = await chromium.launch({ args:['--use-angle=metal'] });
const origin = 'http://127.0.0.1:'+port+server.config.base;
const info = JSON.parse(await readFile('dist/version.json','utf8'));
const {stages} = JSON.parse(await readFile('data/stages.json','utf8'));
const {flags} = JSON.parse(await readFile('data/flags.json','utf8'));
const enabled = stages.filter(row=>flags.some(f=>f.id==='stage-'+row.id && f.enabled));
const errors = [];
await mkdir(directory,{recursive:true});
try {
  for (const mobile of [false,true]) {
    const page = await browser.newPage({
      viewport:mobile?{width:844,height:390}:{width:1366,height:768},
      hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1,reducedMotion:'reduce',
    });
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',msg=>{ if(msg.type()==='error') errors.push(msg.text()); });
    const device=mobile?'touch':'desktop';
    const gpu = await page.evaluate(()=>{
      const gl=globalThis.document.createElement('canvas').getContext('webgl2');
      const info=gl.getExtension('WEBGL_debug_renderer_info');
      return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    });
    console.log(device,gpu,info.commit);
    // Isolated browser profile. Fast-forward unlocks for visual checks only.
    await page.addInitScript(channel=>{
      let draws=0;
      const prototype=globalThis.WebGL2RenderingContext.prototype;
      for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
        const draw=prototype[name];
        prototype[name]=function(...args) { draws++;return draw.apply(this,args); };
      }
      globalThis.takeCalls=()=>{const n=draws;draws=0;return n;};
      const key='skatercapys-'+channel;
      localStorage.setItem(key, JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
      localStorage.setItem(key+':profile',JSON.stringify({version:1,revision:10,profile:{
        unlocked:12,stages:{pantanal:{goals:['high','pro','sick','letters']}},
      }}));
    },info.channel);
    const shot = name=>page.screenshot({path:directory+'/'+device+'-'+name+'.png'});
    await page.goto(origin);
    await page.waitForSelector('#career');
    await shot('title');
    for(const stage of enabled) {
      await page.click('#career');
      await page.click('[data-stage="'+stage.id+'"]');
      await page.locator('#panel article button').first().click();
      await page.waitForSelector('body[data-ready=true] #view[data-motion=idle]',{timeout:25000});
      const view=page.locator('#view');
      assert.equal(await page.locator('.letters i').count(),stage.letters.length);
      await page.waitForTimeout(400);
      await shot(stage.id);
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(600);
      const frames = await page.evaluate(count=>new Promise(resolve=>{
        const times=[], calls=[];
        function sample(t) {
          const n=globalThis.takeCalls();
          if(times.length) calls.push(n);
          times.push(t);
          if(times.length<count+1) return globalThis.requestAnimationFrame(sample);
          const sorted=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b);
          resolve({calls:Math.max(...calls),heapMB:Math.round((performance.memory?.usedJSHeapSize??0)/1e6),fps:Math.round(100000*count/(t-times[0]))/100,p95:sorted[Math.floor(.95*count)].toFixed(1)});
        }
        globalThis.requestAnimationFrame(sample);
      }),180);
      await page.keyboard.up('ArrowUp');
      assert.equal(await view.getAttribute('data-tier'),'low');
      console.log(device,stage.id,JSON.stringify(frames),await view.getAttribute('data-motion'));
      await page.click('.break');
      await page.getByRole('button',{name:'End Run',exact:true}).click();
      await shot(stage.id+'-results');
      await page.getByRole('button',{name:'Quit',exact:true}).click();
      assert.equal(await page.locator('#session,canvas#view').count(),0);
      assert.equal(await page.locator('audio').count(),1);
    }
    if(await page.locator('#school').count()) {
      await page.click('#school');
      await page.waitForSelector('#skate-coach');
      await shot('school');
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  await server.close();
}
