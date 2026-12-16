import {expect,test} from '@playwright/test';

test('interruptions pause a run once and never resume it automatically',async({page})=>{
  await page.goto('./?stage=pantanal');
  await expect(page.locator('#session .break')).toBeVisible({timeout:30000});
  await page.keyboard.down('ArrowUp');
  await page.evaluate(()=>{
    window.dispatchEvent(new Event('gamepaddisconnected'));
    window.dispatchEvent(new Event('blur'));
    window.dispatchEvent(new Event('pagehide'));
    window.dispatchEvent(new Event('pageshow'));
    window.dispatchEvent(new Event('focus'));
  });
  await page.keyboard.up('ArrowUp');
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await expect(page.locator('dialog[open]')).toHaveCount(1);
});

test('focus loss during a stage download holds the run at the pause menu',async({page,request,baseURL})=>{
  const manifest=await (await request.get(new URL('manifest.json',baseURL).href)).json();
  await page.route('**/'+manifest['art/stages/pantanal/park.glb'],async route=>{
    await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await route.continue();
  },{times:1});
  await page.goto('./?stage=pantanal&mode=single',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#panel[open]')).toBeVisible({timeout:30000});
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel')).not.toBeVisible();
  await expect(page.locator('#session time')).toHaveText(/^(2:00|1:5\d)$/,{timeout:10000});
});

test('backgrounding a pending video play preserves the intro and Skip',async({page})=>{
  await page.addInitScript(()=>{
    const play=HTMLVideoElement.prototype.play;
    HTMLVideoElement.prototype.play=function(){
      HTMLVideoElement.prototype.play=play;
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      Reflect.deleteProperty(document,'hidden');
      return Promise.reject(new DOMException('Paused','AbortError'));
    };
  });
  await page.goto('./',{waitUntil:'domcontentloaded'});
  await expect(page.locator('#intro button')).toBeVisible();
  await page.locator('#intro button').click();
  await expect(page.locator('#career')).toBeVisible();
});
