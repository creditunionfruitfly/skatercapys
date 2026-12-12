import { test, expect } from '@playwright/test';

test('banks a Smart kickflip, switches to Classic, remaps and banks a second kickflip', async ({page},info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('./?stage=testpark&flags=tricks');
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
