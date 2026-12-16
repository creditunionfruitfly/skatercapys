import { expect, test } from '@playwright/test';

test('Free Skate repeats a chosen Morro line and clears it on leaving',async({page,isMobile})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./?stage=morro'+(isMobile?'&lang=pt-BR':''));
  const panel = page.locator('#panel');
  const view = page.locator('#view');
  const choose = (name:string)=>panel.getByRole('button',{name,exact:true}).click();
  const active = ()=>expect(view).toHaveAttribute('data-motion','idle',{timeout:30_000});
  await active();
  await page.click('.break');
  await choose(isMobile?'Escolher uma linha':'Try a line');
  await expect(panel).toContainText(isMobile?'poste pintado':'painted post');
  for(const marker of ['west-alley','tank-climb','descent','laundry']) {
    await page.click('[data-spot='+marker+']');
    await expect(view).toHaveAttribute('data-start',marker);
    await page.click('.break');
    await choose(isMobile?'Escolher uma linha':'Try a line');
  }
  await page.click('[data-spot=clothesline]');
  await expect(view).toHaveAttribute('data-start','clothesline');
  await expect(panel).not.toBeVisible();
  await expect(page).toHaveURL(/spawn=clothesline/);
  await page.keyboard.down('ArrowUp');
  await expect(view).toHaveAttribute('data-motion','rolling',{timeout:10000});
  await page.keyboard.up('ArrowUp');
  await page.click('.break');
  await choose(isMobile?'Reiniciar sessão livre':'Restart Free Skate');
  await active();
  await expect(view).toHaveAttribute('data-start','clothesline');
  await page.click('.break');
  await choose(isMobile?'Voltar ao menu principal':'Quit to main menu');
  await expect(page).not.toHaveURL(/spawn=|stage=/);
  await expect(page.locator('#career')).toBeVisible();
});

test('practice links cannot move a scored start or open the secret stage',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./?stage=onsen&spawn=sky');
  await expect(page.locator('#career')).toBeVisible();
  await expect(page.locator('#session')).toHaveCount(0);
  await page.goto('./?stage=morro&mode=single&spawn=clothesline');
  await expect(page.locator('#view')).toHaveAttribute('data-motion','idle',{timeout:30_000});
  await expect(page).not.toHaveURL(/spawn=/);
  await expect(page.locator('#view')).not.toHaveAttribute('data-start','clothesline');
  await page.click('.break');
  await page.getByRole('button',{name:'Route guide',exact:true}).click();
  await expect(page.locator('#panel')).toContainText('Brick Alley Transfer');
  await expect(page.locator('[data-spot]')).toHaveCount(0);
});

test('the two inclined Amazon practices stay put until input, including after restart',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  const view=page.locator('#view');
  for(const marker of ['crown','vine']){
    await page.goto('./?stage=amazon&spawn='+marker+'&lang=en');
    const still=async()=>{
      await expect(view).toHaveAttribute('data-start',marker);
      await expect(view).toHaveAttribute('data-motion','idle',{timeout:15000});
      await page.waitForTimeout(750);
      await expect(view).toHaveAttribute('data-motion','idle');
    };
    await still();
    await page.keyboard.down('ArrowUp');
    await expect(view).toHaveAttribute('data-motion','rolling');
    await page.keyboard.up('ArrowUp');
    await page.click('.break');
    await page.getByRole('button',{name:'Restart Free Skate',exact:true}).click();
    await still();
  }
});
