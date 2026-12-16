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
