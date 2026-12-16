import { expect, test, type Locator, type Page } from '@playwright/test';
import en from '../../data/strings/en.json' with { type:'json' };
import pt from '../../data/strings/pt-BR.json' with { type:'json' };

// Reproduce the Marshmallow Hop from the dock using the input timing in
// pantanal-replay.json. Only the display clock is controlled by the test.
async function hop(page:Page, touch:boolean) {
  const view = page.locator('#view');
  await expect(view).toHaveAttribute('data-tier','low',{timeout:30_000});
  // The first frame establishes the time origin. The next runs three idle
  // ticks so the same control sequence starts from rest on both renderers.
  await page.clock.fastForward(16);
  await page.clock.fastForward(50);
  await expect(view).toHaveAttribute('data-motion','idle');
  async function ride(ticks:number) {
    // Keep every frame below the game's 250 ms catch-up limit.
    for (let left=ticks;left>0;left-=12)
      await page.clock.fastForward(Math.round(Math.min(left,12)*1000/60));
  }
  if (touch) {
    const point = async (selector:string,id:number,height:number)=>{
      const b = (await page.locator(selector).boundingBox())!;
      return {id,x:b.x+b.width/2,y:b.y+b.height*height};
    };
    const push = await point('#stick',1,.23);
    const ollie = await point('[data-touch=s]',2,.5);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[push]});
    await ride(112);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[push,ollie]});
    await ride(24);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await cdp.detach();
  } else {
    await page.keyboard.down('ArrowUp');
    await ride(112);
    await page.keyboard.down('s');
    await ride(24);
    await page.keyboard.up('s');
    await page.keyboard.up('ArrowUp');
  }
  await ride(60);
  await expect(page.locator('#session strong')).toHaveText('500');
}

function menu(page:Page, touch:boolean) {
  const {menu:m,game:g,run:labels} = touch ? pt : en;
  const pick = (el:Locator)=>touch ? el.tap() : el.click();
  const tap = (selector:string)=>pick(page.locator(selector));
  const panel = page.locator('#panel');
  const choose = (name:string)=>pick(panel.getByRole('button',{name,exact:true}));
  async function run(career:boolean) {
    await tap(career ? '#career' : '#single');
    await tap('[data-stage=pantanal]');
    if (career) await choose(g.start+' · '+m.goals);
    await hop(page,touch);
    await tap('.break');
    await choose(m.endRun);
    await expect(panel).toContainText(labels.score+' 500');
  }
  const deck = (id:string)=>page.locator('[data-deck='+id+']');
  const rack = async ()=>{ await tap('#extras'); await tap('[data-decks]'); };
  return {run,deck,rack,tap,pick,panel,jam:page.locator('[data-fireflies]'),quit:()=>choose(m.quit)};
}

test.beforeEach(async({page,request,baseURL,isMobile})=>{
  const {channel} = await (await request.get(new URL('version.json',baseURL).href)).json();
  // Bound software rasterization for the input replay. Keep the 150% touch
  // layout and all the menu, storage and screenshot checks on the smaller screen.
  await page.setViewportSize(isMobile ? {width:740,height:360} : {width:960,height:540});
  // Avoid a concurrent graphics benchmark on the software WebGL runner.
  await page.addInitScript(({channel,phone})=>{
    localStorage.setItem('skatercapys-'+channel,JSON.stringify({
      settings:{version:1,quality:'low',muted:true,size:phone?150:100},
    }));
  },{channel,phone:isMobile});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.install();
  // Pause before navigation. Leaving the park rendering while Playwright
  // interacts with the menus can swamp the hosted software WebGL worker.
  await page.clock.pauseAt(await page.evaluate(()=>Date.now())+500);
});

test('only a saved Career goal opens the halfpipe surprise',async({page,isMobile})=>{
  const {run,deck,tap,jam,quit,panel} = menu(page,isMobile);
  await page.goto('./?stage=pantanal&extra=fireflies'+(isMobile?'&lang=pt-BR':''));
  await expect(page.locator('#career')).toBeVisible();
  await expect(page.locator('#session')).toHaveCount(0);
  await tap('#extras');
  await expect(jam).toBeDisabled();
  await expect(panel).toContainText((isMobile ? pt : en).extras.hints.fireflies);
  await tap('[data-decks]');
  for (const id of ['tray','briefcase','sunbird','moonriver']) await expect(deck(id)).toBeDisabled();
  await tap('#close');
  await tap('#close');
  await run(false);
  await expect(panel.locator('[data-reward]')).toHaveCount(0);
  await quit();
  await tap('#extras');
  await expect(jam).toBeDisabled();
  await tap('#close');
  await run(true);
  await expect(panel).toContainText('1/7');
  await tap('[data-reward=fireflies]');
  await expect(panel.locator('[data-jam-start]')).toBeVisible();
  await page.reload();
  await tap('#extras');
  await expect(jam).toBeEnabled();
  await tap('[data-decks]');
  for (const id of ['sunbird','moonriver']) await expect(deck(id)).toBeDisabled();
});

test('a fourth Pantanal goal and twelfth total unlock both new decks across reloads',async({
  page,request,baseURL,isMobile,
},info)=>{
  const {channel} = await (await request.get(new URL('version.json',baseURL).href)).json();
  const database = 'skatercapys-'+channel;
  const key = database+':profile';
  // Partial legacy save, seeded once. The phone also tests the localStorage fallback.
  await page.addInitScript(({key,phone})=>{
    if (phone) Object.defineProperty(window,'indexedDB',{value:undefined});
    if (localStorage.getItem(key)) return;
    const goals = ['high','pro','sick','yuzu'];
    localStorage.setItem(key,JSON.stringify({unlocked:11,equipped:'tray',stages:{
      pantanal:{goals:goals.slice(0,3),single:9200,career:88000,gaps:['warehouse-transfer']},
      'sao-paulo':{goals,gag:true},copacabana:{goals},brasilia:{gag:true},
    }}));
  },{key,phone:isMobile});
  const {run,rack,deck,tap,pick,panel} = menu(page,isMobile);
  await page.goto(isMobile ? './?lang=pt-BR' : './');
  await rack();
  await expect(deck('tray')).toHaveAttribute('aria-pressed','true');
  for (const id of ['sunbird','moonriver']) await expect(deck(id)).toBeDisabled();
  await expect(deck('sunbird')).toContainText('3 / 4');
  await expect(deck('moonriver')).toContainText('11 / 12');
  await tap('#close');
  await tap('#close');
  await run(true);
  await expect(panel).toContainText('4/7');
  await expect(panel.locator('[data-reward]')).toHaveCount(2);
  for (const id of ['sunbird','moonriver'] as const) {
    await expect(panel.locator('[data-reward='+id+']')).toContainText((isMobile ? pt : en).extras[id]);
  }
  await page.screenshot({path:info.outputPath('earned.png')});
  await tap('[data-reward=sunbird]');
  for (const id of ['sunbird','moonriver']) {
    await pick(deck(id));
    await expect(deck(id)).toHaveAttribute('aria-pressed','true');
    await expect.poll(()=>page.evaluate(({database,key,phone})=>{
      if (phone) return JSON.parse(localStorage.getItem(key)!).profile?.equipped;
      return new Promise<string>((resolve,reject)=>{
        const open = indexedDB.open(database);
        open.onerror = ()=>reject(open.error);
        open.onsuccess = ()=>{
          const db = open.result;
          const read = db.transaction('profiles').objectStore('profiles').get('player');
          read.onsuccess = ()=>resolve(read.result?.profile.equipped);
          read.onerror = ()=>reject(read.error);
          db.close();
        };
      });
    },{database,key,phone:isMobile})).toBe(id);
    await page.reload();
    await rack();
    await expect(deck(id)).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('[data-deck][aria-pressed=true]')).toHaveCount(1);
    await expect(deck('tray')).toBeEnabled();
    await expect(deck('briefcase')).toBeEnabled();
    await page.screenshot({path:info.outputPath(id+'.png')});
  }
  const saved = await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!).profile,key);
  expect(saved.stages.pantanal).toMatchObject({
    single:9200,career:88000,goals:['high','pro','sick','signature'],
    gaps:['warehouse-transfer','the-marshmallow-hop'],
  });
});
