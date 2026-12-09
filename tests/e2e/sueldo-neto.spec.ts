import { expect, test } from '@playwright/test';

const cifra = (page: import('@playwright/test').Page) => page.locator('.resultado__cifra');

test.describe('Sueldo bruto a neto', () => {
  test('muestra un resultado con los valores de ejemplo', async ({ page }) => {
    await page.goto('/sueldo-neto');
    await expect(cifra(page)).toHaveText('1.628,49 €');
  });

  test('recalcula al escribir y guarda el cálculo en la URL', async ({ page }) => {
    await page.goto('/sueldo-neto');
    const bruto = page.getByLabel('Sueldo bruto anual');
    await bruto.fill('40.000');
    await expect(cifra(page)).not.toHaveText('1.628,49 €');
    await expect(page).toHaveURL(/bruto=40000/);
    await page.getByLabel('12 pagas').check();
    await expect(page).toHaveURL(/pagas=12/);
  });

  test('un enlace compartido reproduce el mismo cálculo', async ({ page }) => {
    await page.goto('/sueldo-neto?bruto=26000&familia=1&hijos=2018,2023');
    await expect(cifra(page)).toHaveText('1.513,88 €');
    await expect(page.getByLabel('Hijo 2: año de nacimiento')).toHaveValue('2023');
  });

  test('añadir un hijo baja la retención', async ({ page }) => {
    await page.goto('/sueldo-neto?bruto=35000');
    const antes = await cifra(page).innerText();
    await page.getByRole('button', { name: 'Añadir hijo' }).click();
    await expect(page.getByLabel('Hijo 1: año de nacimiento')).toBeVisible();
    await expect(cifra(page)).not.toHaveText(antes);
  });

  test('avisa en lugar de calcular en régimen foral', async ({ page }) => {
    await page.goto('/sueldo-neto');
    await page.getByLabel('Dónde vives').selectOption('pais-vasco');
    await expect(page.locator('p[role=status]')).toContainText('régimen foral');
    await expect(cifra(page)).toHaveCount(0);
  });

  test('valida con mensajes amables', async ({ page }) => {
    await page.goto('/sueldo-neto');
    await page.getByLabel('Sueldo bruto anual').fill('treinta mil');
    await expect(page.getByRole('alert')).toContainText('Escribe solo números');
  });

  test('en móvil, la barra inferior enseña el neto mientras se rellena el formulario', async ({
    page,
  }, info) => {
    test.skip(info.project.name !== 'movil', 'Solo en móvil');
    await page.goto('/sueldo-neto');
    const barra = page.locator('.barra-resultado');
    await expect(barra).toHaveClass(/es-visible/);
    await expect(barra).toContainText('1.628,49 €');
    await page.locator('#resultado').scrollIntoViewIfNeeded();
    await expect(barra).not.toHaveClass(/es-visible/);
  });
});

test.describe('Sueldo neto · estimación de la renta', () => {
  test('estima la declaración y compara comunidades', async ({ page }) => {
    await page.goto('/sueldo-neto?bruto=30000&ccaa=madrid&familia=2');
    const renta = page.locator('.renta');
    await expect(renta.locator('.renta__cifra')).toHaveText('1.273,22 €');
    await expect(renta).toContainText('Te saldría a devolver');
    await expect(renta).toContainText('tributación conjunta');
    await renta.getByText('¿Y en otras comunidades?').click();
    await expect(renta.locator('.renta__comparativa tbody tr')).toHaveCount(17);
    await expect(renta.locator('.tabla__fila--destacada')).toContainText('Comunidad de Madrid');
  });

  test('cambiar de comunidad cambia la estimación pero no la nómina', async ({ page }) => {
    await page.goto('/sueldo-neto?bruto=40000&ccaa=madrid');
    await expect(page.locator('.renta__cifra')).toBeVisible();
    const neto = await cifra(page).innerText();
    const antes = await page.locator('.renta__cifra').innerText();
    await page.getByLabel('Dónde vives').selectOption('cataluna');
    await expect(page.locator('.renta__cifra')).not.toHaveText(antes);
    await expect(cifra(page)).toHaveText(neto);
  });
});
