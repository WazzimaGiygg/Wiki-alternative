/**
 * Configuração oficial do Lighthouse CI (@lhci/cli) para o WikiWorldWeb.
 * Referência: https://github.com/GoogleChrome/lighthouse-ci
 */
module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm start',
      startServerReadyPattern: 'Servidor rodando',
      startServerReadyTimeout: 30000,
      url: ['http://127.0.0.1:3000/'],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
        chromeFlags: [
          '--no-sandbox',
          '--headless=new',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
        budgetsPath: './lighthouserc.budgets.json',
        skipAudits: ['uses-http2', 'redirects-http'],
      },
    },
    assert: {
      assertions: {
        // Categorias principais
        'categories:performance': ['warn', { minScore: 0.7 }],
        'categories:accessibility': ['warn', { minScore: 0.85 }],
        'categories:best-practices': ['error', { minScore: 0.85 }],
        'categories:seo': ['error', { minScore: 0.85 }],

        // Core Web Vitals
        'largest-contentful-paint': ['warn', { maxNumericValue: 4000 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.15 }],
        'total-blocking-time': ['warn', { maxNumericValue: 500 }],

        // Segurança, compressão e fundamentos SEO / PWA
        'uses-text-compression': 'error',
        'document-title': 'error',
        'html-has-lang': 'error',
        'meta-description': 'error',
        'viewport': 'error',
        'is-crawlable': 'error',
        'errors-in-console': 'warn',
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './.lighthouseci/reports',
      reportFilenamePattern: '%%PATHNAME%%-%%DATETIME%%-report.%%EXTENSION%%',
    },
  },
};
