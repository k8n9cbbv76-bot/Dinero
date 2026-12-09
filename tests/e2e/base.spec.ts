import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGINAS = [
  '/',
  '/aviso-legal',
  '/privacidad',
  '/cookies',
  '/descargo-de-responsabilidad',
  '/metodologia',
  '/fuentes',
  '/politica-de-correcciones',
  '/sobre-nosotros',
  '/sueldo-neto',
  '/sueldo-bruto',
  '/retencion-irpf',
  '/retencion-irpf?bruto=30000&vivienda=1&pension=3000&contrato=temporal-corto',
  '/sueldo-neto?bruto=90000&familia=1&hijos=2015,2024&mayores=1940&discapacidad=de33a65',
  '/muestras-diseno/a',
];

for (const ruta of PAGINAS) {
  test(`${ruta}: sin errores de consola ni problemas de accesibilidad (WCAG 2.2 AA)`, async ({ page }) => {
    const errores: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
    page.on('pageerror', (e) => errores.push(String(e)));
    await page.goto(ruta);
    await expect(page.locator('h1')).toHaveCount(1);
    const resultado = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(resultado.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual(
      [],
    );
    expect(errores).toEqual([]);
  });
}

test('modo oscuro: accesibilidad y persistencia', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /modo oscuro/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-modo', 'oscuro');
  const resultado = await new AxeBuilder({ page }).withTags(['wcag2aa']).analyze();
  expect(resultado.violations.map((v) => v.id)).toEqual([]);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-modo', 'oscuro');
  await page.getByRole('button', { name: /modo claro/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-modo', 'claro');
});

test('buscador: se abre con «/», filtra y muestra próximamente', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('/');
  const campo = page.getByRole('combobox', { name: 'Buscar calculadora' });
  await expect(campo).toBeFocused();
  await campo.fill('hipoteca');
  await expect(page.getByRole('option').first()).toContainText('hipoteca');
  await page.keyboard.press('Escape');
  await expect(campo).toBeHidden();
});

test('404 útil', async ({ page }) => {
  const r = await page.goto('/no-existe-esta-pagina');
  expect(r?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('No encontramos');
  await expect(page.getByRole('link', { name: 'Ver todas las calculadoras' })).toBeVisible();
});

test('campo numérico: acepta formato español y avisa de errores', async ({ page }) => {
  await page.goto('/muestras-diseno/a');
  const campo = page.getByLabel('Sueldo bruto anual');
  await campo.fill('25.000,50');
  await campo.blur();
  await expect(campo).toHaveValue('25.000,50');
  await campo.fill('abc');
  await expect(page.getByRole('alert')).toContainText('Escribe solo números');
  await campo.fill('-5');
  await expect(page.getByRole('alert')).toContainText('mínimo');
  await page.getByRole('button', { name: /Ayuda sobre/ }).click();
  await expect(page.getByText('Lo que figura en tu contrato')).toBeVisible();
});
