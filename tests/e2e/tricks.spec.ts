import { test, expect } from '@playwright/test';

test('banks a Smart kickflip, switches to Classic, remaps and banks a second kickflip', async ({page},info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./?stage=testpark');
  await expect(page.locator('body')).toHaveAttribute('data-ready','true',{ timeout: 30_000 });
  const total = page.locator('#session strong');
  await expect(total).toHaveText('0');
  await page.keyboard.press('s');
  await page.keyboard.press('w');
  await expect(total).toHaveText('100',{timeout:15_000});
  await page.screenshot({path:info.outputPath('bank.png')});
  await page.keyboard.press('Escape');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Best combo 100');
  await dialog.getByRole('combobox').selectOption({index:1});
  await dialog.getByText('Change controls').click();
  await dialog.getByRole('button',{name:'Flip Keyboard J'}).click();
  await page.keyboard.press('f');
  await expect(dialog.getByRole('button',{name:'Flip Keyboard F'})).toBeVisible();
  await page.screenshot({path:info.outputPath('bindings.png')});
  await dialog.getByRole('button',{name:'Continue'}).click();
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Space');
  await page.keyboard.press('f');
  await expect(total).toHaveText('200',{timeout:15_000});
  expect(errors).toEqual([]);
});

test('cycles and rebinds the gamepad chase button in a paused Classic session', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'getGamepads',{value: () => [{
      mapping:'standard',axes:[0,0],
      buttons:Array.from({length:16}, (_,i) => ({pressed:document.body?.dataset.key===String(i)})),
    }]});
  });
  await page.goto('./?stage=testpark&lang=pt-BR&layout=classic&assist=1&tap=12');
  await expect(page.locator('body')).toHaveAttribute('data-ready','true',{timeout:30_000});
  await expect(page.getByRole('progressbar',{name:'Especial'})).toBeVisible();
  const control = (i:number) => page.evaluate(key => {
    document.body.dataset.key = String(key);
    return new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  },i);
  const view = page.locator('#view');
  await control(11);
  await expect(view).toHaveAttribute('data-camera','medium');
  await control(9);
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible({timeout:15_000});
  await expect(dialog.getByRole('combobox')).toHaveValue('Clássico');
  await expect(dialog.getByRole('checkbox')).toBeChecked();
  await expect(dialog.getByRole('slider')).toHaveValue('12');
  await control(11);
  await expect(view).toHaveAttribute('data-camera','medium');
  await control(1);
  await expect(dialog).toBeHidden({timeout:15_000});
  await control(-1);
  await control(11);
  await expect(view).toHaveAttribute('data-camera','close-up');
  await control(9);
  await dialog.getByText('Alterar controles').click();
  await dialog.getByRole('button',{name:/Ollie .* Controle A/}).click();
  await control(11);
  await expect(dialog.getByRole('button',{name:/Ollie .* Controle R3/})).toBeVisible();
  await control(1);
  await expect(dialog).toBeHidden();
  await control(-1);
  await control(11);
  await control(-1);
  await expect(view).toHaveAttribute('data-motion','air');
  await expect(view).toHaveAttribute('data-camera','close-up');
  await expect(page.locator('#title')).toHaveCount(0);
});
