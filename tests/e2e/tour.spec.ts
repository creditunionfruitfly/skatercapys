import { expect, test } from '@playwright/test';

test('arriving at Capivarão opens three heats even with zero local goals',async({page,request,baseURL},info)=>{
  const build = await request.get(new URL('version.json',baseURL).href);
  // Only this isolated context gets a partial legacy save. No runtime unlock switches.
  await page.addInitScript((channel:string)=>{
    localStorage.setItem('skatercapys-'+channel+':profile',JSON.stringify({
      unlocked:6, stages:{pantanal:{goals:['high','pro','sick','yuzu']}},
    }));
  },(await build.json()).channel);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./');
  await page.click('#career');
  const panel = page.locator('#panel');
  const choose = (name:string)=>panel.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('[data-stage=pantanal]')).toContainText('4/7');
  await expect(page.locator('[data-stage=rio-airport]')).toBeDisabled();
  await page.click('[data-stage=capivarao]');
  await choose('Competition');
  for(let i=1;i<=3;i++) {
    await expect(page.locator('#session time')).toHaveText(/^(1:00|0:5\d)$/,{timeout:30000});
    await expect(page.locator('.letters i')).toHaveCount(0);
    await page.click('.break');
    await choose('Finish heat');
    await expect(panel).toContainText('Heat '+i+' · 0.00');
    if(i<3) await choose('Next heat');
  }
  await expect(panel).toContainText('Best two average');
  await expect(panel).toContainText('No medal');
  await expect(panel.getByText('Next heat')).toHaveCount(0);
  await page.screenshot({path:info.outputPath('judges.png')});
  await choose('Quit');
  await page.click('#career');
  await expect(page.locator('[data-stage=rio-airport]')).toBeDisabled();
});

test('Portuguese Skate School keeps the current lesson across pause',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./?lang=pt-BR');
  await page.getByRole('button',{name:'Escola de skate'}).click();
  await expect(page.locator('#skate-coach')).toBeVisible({timeout:30000});
  const lesson = page.locator('.mission');
  await expect(lesson).toContainText('Aula 1 / 7');
  await page.keyboard.down('ArrowUp');
  await expect(lesson).toContainText('Aula 2 / 7',{timeout:10000});
  await page.keyboard.up('ArrowUp');
  await page.click('.break');
  await page.getByRole('button',{name:'Continuar',exact:true}).click();
  await expect(lesson).toContainText('Aula 2 / 7');
  await page.click('.break');
  await page.getByText('Voltar ao menu principal',{exact:true}).click();
  await expect(page.locator('#skate-coach, #session')).toHaveCount(0);
});

test('keeps discovered gaps in Career and labels the playtest report with this channel',async({page,request,baseURL})=>{
  const build = await (await request.get(new URL('version.json',baseURL).href)).json();
  await page.addInitScript((channel:string)=>{
    localStorage.setItem('skatercapys-'+channel+':profile',JSON.stringify({
      stages:{pantanal:{gaps:['warehouse-transfer','retired-gap']}},
    }));
  },build.channel);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./');
  await page.click('#options');
  const link = page.locator('#report');
  await expect(link).toHaveAttribute('target','_blank');
  const report = new URL((await link.getAttribute('href'))!);
  expect(report.origin+report.pathname).toBe('https://github.com/creditunionfruitfly/skatercapys/issues/new');
  expect(report.searchParams.get('template')).toBe('playtest.yml');
  expect(report.searchParams.get('channel')).toBe(build.channel);
  expect(report.searchParams.get('build')).toBe(build.version);
  expect(report.searchParams.get('commit')).toBe(build.commit);
  await page.click('#close');
  await page.click('#career');
  await page.click('[data-stage=pantanal]');
  await page.getByRole('button',{name:/Skate · Goals/}).click();
  await page.click('.break');
  await page.getByRole('button',{name:'Gap list 1/6'}).click();
  await expect(page.locator('#panel')).toContainText('✓ Warehouse Transfer');
  await page.goto('./?stage=pantanal&mode=single');
  await page.click('.break');
  await expect(page.getByRole('button',{name:'Gap list 0/6'})).toBeVisible();
});
