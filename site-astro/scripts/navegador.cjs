const { chromium } = require('playwright-core');

async function abrirNavegador() {
  // O Playwright 1.48 usa o headless antigo por padrão nos canais Chrome e Edge.
  process.env.PLAYWRIGHT_CHROMIUM_USE_HEADLESS_NEW ??= '1';
  const channel = process.env.BROWSER_CHANNEL || 'chrome';
  const headless = process.env.PLAYWRIGHT_HEADED !== '1';
  try {
    return await chromium.launch({ channel, headless });
  } catch (chromeError) {
    if (process.env.BROWSER_CHANNEL || process.platform !== 'win32') throw chromeError;
    try {
      const browser = await chromium.launch({ channel: 'msedge', headless });
      console.warn('Chrome indisponível. Usando Microsoft Edge para esta verificação.');
      return browser;
    } catch (edgeError) {
      throw new AggregateError([chromeError, edgeError], 'Não foi possível abrir o Chrome nem o Edge.');
    }
  }
}

module.exports = abrirNavegador;
