import { expect, test, type Locator } from '@playwright/test';

test('guards portrait, allows simultaneous joystick and trick presses, and releases input on rotation', async ({page,isMobile},info) => {
  test.skip(!isMobile, 'Uses touch digitizer emulation');
  const errors:string[] = [];
  const media:string[] = [];
  page.on('pageerror',e => errors.push(e.message));
  page.on('request',r=>{if (/\.(mp[34]|glb)$/.test(r.url())) media.push(r.url());});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('./?flags=debug-hud',{waitUntil:'commit'});
  const guard = page.locator('#rotate');
  await expect(guard).toBeVisible();
  await expect(guard).toContainText('Turn to landscape');
  expect(media).toHaveLength(0);
  await page.screenshot({path:info.outputPath('portrait.png')});
  await page.setViewportSize({width:844,height:390});
  await expect(guard).toBeHidden();
  await page.tap('#play');
  await page.tap('[data-stage=pantanal]');
  const stick = page.locator('#stick');
  const buttons = page.locator('#trick-pad button');
  const debug = page.locator('#debug');
  await expect(stick).toBeVisible({timeout:30000});
  await expect(buttons.locator('b')).toHaveText(['W','A','S','D']);
  await page.screenshot({path:info.outputPath('touch.png')});
  const center = async (l:Locator,id:number) => {
    const box = (await l.boundingBox())!;
    return {id, x:box.x+box.width/2, y:box.y+box.height/2};
  };
  const cdp = await page.context().newCDPSession(page);
  type Point = {id:number;x:number;y:number};
  const send = (type:'touchStart'|'touchMove'|'touchEnd'|'touchCancel',...touchPoints:Point[]) =>
    cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  const joystick = await center(stick,1);
  const push = {...joystick,y:joystick.y-34};
  const ollie = await center(buttons.nth(2),2);
  const trick = await center(buttons.first(),2);
  await send('touchStart',joystick);
  await send('touchMove',push);
  await expect(debug).toContainText('Held: push');
  await send('touchStart',push,ollie);
  await expect(debug).toContainText('Held: push ollie');
  await send('touchMove',push,trick);
  await expect(page.locator('#view')).toHaveAttribute('data-motion','air');
  await expect(debug).toContainText('Held: push trick');
  await send('touchCancel');
  await expect(debug).toContainText('Held: –');
  for (const [index,spin] of [[1,'spinLeft'],[3,'spinRight']] as const) {
    await send('touchStart',await center(buttons.nth(index),1));
    await expect(debug).toContainText('Held: '+spin);
    await send('touchEnd');
  }
  await send('touchStart',push);
  await expect(debug).toContainText('Held: push');
  await page.setViewportSize({width:390,height:844});
  await expect(guard).toBeVisible();
  await expect(stick).toBeHidden();
  await send('touchCancel');
  await page.setViewportSize({width:844,height:390});
  await expect(page.locator('#panel')).toBeVisible();
  await page.getByRole('button',{name:'Continue',exact:true}).tap();
  await expect(debug).toContainText('Held: –');
  await expect(stick).toBeVisible();
  await page.tap('.break');
  await page.getByText('Quit to main menu').tap();
  await expect(stick).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('leaves desktop play free of virtual keys',async ({page,isMobile}) => {
  test.skip(isMobile,'Physical keyboard and pad only');
  await page.goto('./?stage=testpark');
  await expect(page.locator('body')).toHaveAttribute('data-ready','true',{timeout:30000});
  await expect(page.locator('#rotate,#touch-controls')).toHaveCount(0);
});

test('rotation during a stage download holds the first simulation tick',async ({page,isMobile}) => {
  test.skip(!isMobile,'Landscape guard on touch devices');
  let release!:()=>void;
  const ready = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/*.glb', async route => { await ready; await route.continue(); });
  const loading = page.waitForRequest('**/*.glb');
  await page.goto('./?stage=pantanal&flags=debug-hud&lang=pt-BR',{waitUntil:'commit'});
  await loading;
  await page.setViewportSize({width:375,height:667});
  await expect(page.locator('#rotate')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang','pt-BR');
  release();
  await expect(page.locator('body')).toHaveAttribute('data-ready','true',{timeout:30_000});
  await page.keyboard.down('ArrowUp');
  const debug = page.locator('#debug');
  await expect(debug).toContainText('fps');
  await expect(debug).toContainText('tick 1.0\nHeld: –');
  await page.keyboard.up('ArrowUp');
  await page.setViewportSize({width:667,height:375});
  await expect(page.locator('#view')).toHaveAttribute('data-motion','idle');
  await expect(page.locator('#stick')).toBeVisible();
  await expect(debug).not.toContainText('tick 1.0\n');
});
