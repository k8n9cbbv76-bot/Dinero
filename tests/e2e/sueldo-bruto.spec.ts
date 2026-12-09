import { expect, test } from '@playwright/test';

test.describe('Sueldo neto a bruto', () => {
  test('calcula el bruto y enlaza a su desglose, que devuelve el neto pedido', async ({ page }) => {
    await page.goto('/sueldo-bruto?neto=1800');
    const bruto = page.locator('.resultado__cifra');
    await expect(bruto).toContainText('€');
    await page.getByRole('link', { name: /desglose completo/ }).click();
    await expect(page).toHaveURL(/\/sueldo-neto\?bruto=/);
    await expect(page.locator('#resultado[data-listo]')).toBeVisible();
    const neto = await page.locator('.resultado__cifra').innerText();
    // El neto obtenido alcanza el objetivo (puede superarlo en céntimos).
    const valor = Number(neto.replace(/[^\d,]/g, '').replace(',', '.'));
    expect(valor).toBeGreaterThanOrEqual(1800);
    expect(valor).toBeLessThan(1801);
  });

  test('cambiar a neto anual guarda el estado en la URL', async ({ page }) => {
    await page.goto('/sueldo-bruto');
    await page.getByRole('radio', { name: 'Al año' }).check();
    await page.getByLabel('Sueldo neto que quieres cobrar').fill('25.000');
    await expect(page).toHaveURL(/objetivo=anual/);
    await expect(page).toHaveURL(/neto=25000/);
  });
});
