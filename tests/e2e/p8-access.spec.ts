import { expect, test, type Page } from '@playwright/test';
import en from '../../data/strings/en.json' with {type:'json'};
import pt from '../../data/strings/pt-BR.json' with {type:'json'};

async function checkTargets(page:Page, selector:string) {
  const missed = await page.locator(selector).evaluateAll(nodes => nodes.filter(node=>{
    const box = node.getBoundingClientRect();
    const target = document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
    return box.width < 43.9 || box.height < 43.9 || box.top < 0 || box.bottom > innerHeight ||
      box.left < 0 || box.right > innerWidth || !node.contains(target);
  }).map(node=>node.id || node.textContent));
  expect(missed).toEqual([]);
}

// Keep the original CSS pixels for hit testing and inspect the actual boxes,
// including transformed corners. Captions and song announcements are transient.
async function checkHud(page:Page) {
  const obstacles = await page.locator([
    '#session .tally', '#session time', '.letters', '.break', '.balance:not([hidden])',
    '#captions:not(:empty)', '#now-playing:not(:empty)', '#stick', '#trick-pad button',
  ].join(',')).evaluateAll(nodes=>{
    const boxes = nodes.map(node=>({name:node.id || node.className || node.textContent,
      box:node.getBoundingClientRect()}));
    const collisions:string[] = [];
    for (const [i,{name,box:a}] of boxes.entries()) {
      for (const {name:other,box:b} of boxes.slice(i+1)) {
        if (Math.min(a.right,b.right)>Math.max(a.left,b.left) &&
            Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)) collisions.push(name+' / '+other);
      }
    }
    return collisions;
  });
  expect(obstacles).toEqual([]);
}

for (const [language,labels,width,height] of [['en',en,844,390],['pt-BR',pt,568,320]] as const) {
  test('150% '+language+' phone keeps the timed HUD legible through rotation and pause',async ({
    page,request,baseURL,isMobile,
  },info)=>{
    test.skip(!isMobile,'Landscape touch UI');
    const {channel} = await (await request.get(new URL('version.json',baseURL).href)).json();
    await page.addInitScript(({channel,language})=>{
      const key='skatercapys-'+channel;
      localStorage.setItem(key,JSON.stringify({settings:{version:1,quality:'low',
        captions:true,reduce:true,size:150,muted:true,language}}));
      // Isolated player save for the full eight-letter HUD.
      localStorage.setItem(key+':profile',JSON.stringify({unlocked:8,
        stages:{pantanal:{goals:['high','pro','sick','letters']}}}));
    },{channel,language});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width:height,height:width});
    await page.goto('./?lang='+language,{waitUntil:'commit'});
    await expect(page.locator('#rotate')).toContainText(labels.touch.rotate);
    await page.setViewportSize({width,height});
    await expect(page.locator('#career')).toBeVisible();
    await checkTargets(page,'#title nav button, #title #player button');
    await page.tap('#career');
    await page.tap('[data-stage=rio-airport]');
    const panel = page.locator('#panel');
    const choose = (name:string)=>panel.getByRole('button',{name,exact:true}).tap();
    await choose(labels.game.start+' · '+labels.menu.goals);
    await expect(page.locator('#stick')).toBeVisible({timeout:30_000});
    await expect(page.locator('.letters i')).toHaveText([...'CAPYBARA']);
    await expect(page.locator('#session time')).toHaveCSS('font-size','21px');
    await checkTargets(page,'.break, #stick, #trick-pad button');
    await page.keyboard.down('ArrowUp');
    const captions = page.locator('#captions');
    await expect(captions).not.toBeEmpty();
    await expect(captions).toHaveCSS('font-size','18px');
    await checkHud(page);
    await page.screenshot({path:info.outputPath('captions.png')});
    await expect(page.locator('.letters .picked').first()).toHaveText('C',{timeout:20_000});
    await page.keyboard.up('ArrowUp');
    // Separate the two taps by one displayed frame so neither edge is
    // merged into the other on the software-rendered phone.
    await page.keyboard.press('ArrowUp');
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve())));
    await page.keyboard.press('ArrowDown');
    const meter = page.getByRole('meter');
    await expect(meter).toHaveAttribute('aria-valuenow',/^-?\d+$/);
    expect(await meter.evaluate(node=>['::before','::after'].every(part=>
      getComputedStyle(node,part).clipPath.startsWith('polygon(')))).toBe(true);
    await checkHud(page);
    await page.screenshot({path:info.outputPath('balance.png')});
    await page.setViewportSize({width:height,height:width});
    await expect(page.locator('#rotate')).toBeVisible();
    await expect(page.locator('#stick')).toBeHidden();
    await page.setViewportSize({width,height});
    await expect(panel).toBeVisible();
    expect(await panel.evaluate(p=>p.scrollWidth-p.clientWidth)).toBe(0);
    expect(await panel.locator('button').evaluateAll(nodes=>nodes.every(button=>{
      const {width,height} = button.getBoundingClientRect();
      return height >= 44 && width >= 44;
    }))).toBe(true);
    await page.screenshot({path:info.outputPath('paused.png')});
    await choose(labels.game.lineGuide);
    await expect(panel.locator('[data-spot]')).toHaveCount(0);
    await page.tap('#close');
    await choose(labels.menu.accessibility);
    await expect(panel.locator('select')).toHaveValue('150%');
    await expect(panel.getByRole('checkbox',{name:labels.menu.captions})).toBeChecked();
    await page.tap('#close');
    await choose(labels.menu.continue);
    await expect(page.locator('#stick')).toBeVisible();
  });
}
