/** Lighthouse CI: puntuación mínima 95 en las cuatro categorías, con emulación de móvil (por defecto). */
module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url: [
        'http://localhost/index.html',
        'http://localhost/aviso-legal.html',
        'http://localhost/metodologia.html',
        'http://localhost/sueldo-neto.html',
        'http://localhost/retencion-irpf.html',
        'http://localhost/muestras-diseno/a.html',
      ],
      numberOfRuns: 3,
      settings: { chromeFlags: '--no-sandbox --headless=new' },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: '^(?!.*muestras-diseno).*$',
          assertions: {
            'categories:performance': ['error', { minScore: 0.95 }],
            'categories:accessibility': ['error', { minScore: 0.95 }],
            'categories:best-practices': ['error', { minScore: 0.95 }],
            'categories:seo': ['error', { minScore: 0.95 }],
          },
        },
        {
          // Las muestras de diseño no se indexan (noindex), así que no se evalúa su SEO.
          matchingUrlPattern: 'muestras-diseno',
          assertions: {
            'categories:performance': ['error', { minScore: 0.95 }],
            'categories:accessibility': ['error', { minScore: 0.95 }],
            'categories:best-practices': ['error', { minScore: 0.95 }],
          },
        },
      ],
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' },
  },
};
