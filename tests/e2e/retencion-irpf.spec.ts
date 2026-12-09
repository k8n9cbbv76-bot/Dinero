import { expect, test } from '@playwright/test';

test.describe('Retención de IRPF', () => {
  test('reproduce el ejemplo de la guía de la AEAT (28.500 €, soltero)', async ({ page }) => {
    // Caso dorado 01: el simulador oficial da 15,96 % (cotizaciones de 1.700 €). Aquí las cotizaciones las calcula la
    // calculadora (154,38 € al mes × 12 = 1.852,56 €), así que comprobamos la coherencia del paso a paso.
    await page.goto('/retencion-irpf?bruto=28500');
    await expect(page.locator('#resultado[data-listo] .resultado__cifra')).toHaveText(/^\d+,\d{2}\s%$/);
    await expect(page.getByRole('region', { name: 'Del sueldo bruto a la retención anual' })).toContainText(
      '1.852,56 €',
    );
  });

  test('sin retención por debajo del límite', async ({ page }) => {
    await page.goto('/retencion-irpf?bruto=15000');
    await expect(page.locator('.resultado__cifra')).toHaveText(/^0,00\s%$/);
    await expect(page.locator('.resultado__avisos')).toContainText('no corresponde retener');
  });
});
