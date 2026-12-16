import {expect,test} from '@playwright/test';
import en from '../../data/strings/en.json' with {type:'json'};
import pt from '../../data/strings/pt-BR.json' with {type:'json'};
import golden from '../physics/fireflies-replay.json' with {type:'json'};

test('Firefly Jam alternates walls, retries and saves a separate time across reload',async({
  page,request,baseURL,isMobile,
},info)=>{
  test.setTimeout(120_000);
  const {channel}=await (await request.get(new URL('version.json',baseURL).href)).json();
  const key='skatercapys-'+channel;
  await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',muted:true}}));
    if(!localStorage.getItem(key+':profile')) localStorage.setItem(key+':profile',JSON.stringify({
      unlocked:1,stages:{pantanal:{goals:['signature'],single:300,career:500}},
    }));
  },key);
  const {game,menu,extras}=isMobile?pt:en;
  const panel=page.locator('#panel');
  const start=async()=>{
    await page.click('#extras');
    await page.click('[data-fireflies]');
  };
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.install();
  await page.goto(isMobile?'./?lang=pt-BR':'./');
  await start();
  await page.click('[data-jam-start]');
  const active=async()=>{
    await expect(page.locator('#view[data-start=halfpipe]')).toHaveAttribute('data-motion','idle',{timeout:30000});
    await expect(page.locator('.firefly-goal')).toContainText('0 / 3');
    await expect(page.locator('#session time')).toHaveText('0:45');
  };
  await active();
  await page.clock.pauseAt(await page.evaluate(()=>Date.now())+1500);
  await active();
  let elapsed=0;
  async function through(target:number) {
    while(elapsed<target) {
      const next=Math.min(target,elapsed+12);
      await page.clock.fastForward(Math.round(next*1000/60)-Math.round(elapsed*1000/60));
      elapsed=next;
    }
  }
  await page.keyboard.down('ArrowUp');
  for(const [i,tick] of golden.ollieTaps.entries()) {
    await through(tick-6);
    await expect(page.locator('.firefly-goal')).toContainText((i+1)+' / 3');
    await page.keyboard.down('s');
    await through(tick);
    await page.keyboard.up('s');
    if(!i) {
      await through(tick+60);
      await page.screenshot({path:info.outputPath('fireflies.png')});
    }
  }
  await through(830);
  await page.keyboard.up('ArrowUp');
  await page.clock.resume();
  await expect(page.locator('[data-jam-result=won]')).toHaveText(extras.won);
  const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key+':profile')!).profile,key);
  expect(saved.fireflyBest).toBeGreaterThan(770);
  expect(saved.fireflyBest).toBeLessThan(830);
  expect(saved.stages.pantanal).toMatchObject({goals:['signature'],single:300,career:500});
  await panel.getByRole('button',{name:menu.retry,exact:true}).click();
  await active();
  await page.reload();
  await active();
  await page.click('.break');
  await panel.getByRole('button',{name:menu.returnTitle,exact:true}).click();
  await start();
  await expect(panel).toContainText(game.record);
  await expect(panel).toContainText((saved.fireflyBest/60).toFixed(2).replace('.',isMobile?',':'.')+' s');
});
