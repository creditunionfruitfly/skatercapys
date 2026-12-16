import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {mkdir} from 'node:fs/promises';

const out=resolve(process.argv[2]||'test-results/s21b');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({args:['--use-angle=metal']});
const base='http://127.0.0.1:4781/skatercapys/';
try {
  for(const phone of [false,true]){
    const page=await browser.newPage({viewport:phone?{width:844,height:390}:{width:1280,height:720},
      isMobile:phone,hasTouch:phone,deviceScaleFactor:1,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const {channel}=await (await page.request.get(base+'version.json')).json();
    await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}})),
      'skatercapys-'+channel);
    await page.clock.install();
    await page.goto(base+'?stage=morro');
    await page.waitForSelector('#view[data-motion=idle]');
    const pick=async selector=>phone?page.tap(selector):page.click(selector);
    await pick('.break');
    await pick('button:text-is("Try a line")');
    await pick('[data-spot=laundry]');
    const view=page.locator('#view');
    await page.waitForSelector('#view[data-start=laundry][data-motion=idle]');
    await page.waitForTimeout(200);
    for(const camera of ['default','medium','close-up','default']) {
      assert.equal(await view.getAttribute('data-camera'),camera);
      const prefix=phone?'phone-':'';
      await page.screenshot({path:resolve(out,prefix+camera+'.jpg'),quality:93});
      if(phone) {
        await page.touchscreen.tap(420,155);
        await page.touchscreen.tap(420,155);
      } else await page.keyboard.press('Tab');
      await page.waitForTimeout(200);
    }
    for(let n=0;n<2;n++) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(100);
    }
    assert.equal(await view.getAttribute('data-camera'),'default');
    await pick('.break');
    await pick('button:text-is("Restart Free Skate")');
    await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1250);
    assert.equal(await view.getAttribute('data-start'),'laundry');
    await page.keyboard.down('ArrowUp');
    for(let n=1;n<=24;n++){
      if(n===7) await page.keyboard.down('w');
      await page.clock.fastForward(100);
      if(n===10) await page.screenshot({path:resolve(out,(phone?'phone-':'')+'push.jpg'),quality:93});
    }
    assert(await page.isVisible('.balance'));
    await page.screenshot({path:resolve(out,(phone?'phone-':'')+'ride.jpg'),quality:93});
    assert.deepEqual(errors,[]);
    console.log(phone?'Landscape':'Desktop','all distances, restart, push and grind passed');
    await page.close();
  }
} finally {await browser.close();}
