import {expect,test} from '@playwright/test';

test('renders the same frame that resizes the drawing buffer on a slow descent',async({page,request,baseURL})=>{
  const {channel}=await (await request.get(new URL('version.json',baseURL).href)).json();
  await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
    localStorage.setItem(key+':profile',JSON.stringify({unlocked:12,stages:{brasilia:{goals:['high','pro','sick','signature']}}}));
  },'skatercapys-'+channel);
  await page.setViewportSize({width:720,height:400});
  await page.clock.install();
  await page.clock.pauseAt(await page.evaluate(()=>Date.now())+250);
  await page.goto('./?stage=onsen&spawn=cascade');
  await page.waitForFunction(()=>document.querySelector('#view')?.getAttribute('data-tier')==='low',null,{polling:50});
  await page.clock.fastForward(16);
  await page.keyboard.down('ArrowUp');
  // Freeze the actual presentation at the first resolution change. A
  // post-composite WebGL readPixels can be empty even when the image is fine.
  const view=page.locator('#view');
  const width=await view.getAttribute('width');
  for(let i=0;i<16 && await view.getAttribute('width')===width;i++)await page.clock.fastForward(150);
  expect(await view.getAttribute('width')).not.toBe(width);
  await page.keyboard.up('ArrowUp');
  // Crop out the HUD and touch buttons. The empty CSS background has
  // constant colour, while the scene spans sky, timber and the teal landing.
  const image=await page.screenshot({clip:{x:240,y:90,width:240,height:210}});
  const range=await page.evaluate(async encoded=>{
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
    const ctx=document.createElement('canvas').getContext('2d')!;
    ctx.drawImage(bitmap,0,0,30,30);
    bitmap.close();
    const red=ctx.getImageData(0,0,30,30).data.filter((_,i)=>i%4===0);
    return Math.max(...red)-Math.min(...red);
  },image.toString('base64'));
  expect(range).toBeGreaterThan(40);
});
