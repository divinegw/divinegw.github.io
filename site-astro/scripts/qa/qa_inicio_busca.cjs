const assert = require('node:assert/strict');
const abrirNavegador = require('../navegador.cjs');

const site = process.argv[2];
if (!site) throw new Error('Uso: node qa_inicio_busca.cjs <URL local do site>');

const guias = ['endgame', 'fractals', 'raids', 'dungeons', 'recursos-uteis', 'cursores'];
const telas = [
  { nome: 'desktop', width: 1280, height: 900, celular: false },
  { nome: 'celular 390', width: 390, height: 844, celular: true },
];

async function confereGuias(regiao) {
  for (const guia of guias) {
    await regiao.locator('a[href="/guias/' + guia + '.html"]:visible').first().waitFor({ state: 'visible' });
  }
}

async function confereMenu(page, celular) {
  if (!celular) {
    const guias = page.getByRole('navigation', { name: 'Navegação do site' }).getByRole('link', { name: 'Guias' });
    assert.equal(await guias.getAttribute('href'), '/guias.html');
    await guias.focus();
    await Promise.all([page.waitForURL(u => u.pathname === '/guias.html'), guias.press('Enter')]);
    await page.getByRole('heading', { name: 'Explorar guias', level: 1 }).waitFor({ state: 'visible' });
    return;
  }

  const abrir = page.getByRole('button', { name: 'Abrir menu' });
  const dialogo = page.getByRole('dialog', { name: 'Menu', exact: true });
  await abrir.tap();
  await dialogo.waitFor({ state: 'visible' });
  await confereGuias(dialogo);
  assert.equal(await dialogo.getByRole('link', { name: 'Sorteio', exact: true }).getAttribute('href'), '/sorteio.html');
  await page.keyboard.press('Escape');
  await dialogo.waitFor({ state: 'hidden' });
  assert(await abrir.evaluate(el => el === document.activeElement), 'Esc deve devolver o foco ao botão do menu');

  await abrir.press('Enter');
  await dialogo.waitFor({ state: 'visible' });
  const fractals = dialogo.getByRole('link', { name: 'Fractals' });
  await Promise.all([page.waitForURL(u => u.pathname === '/guias/fractals.html'), fractals.press('Enter')]);
}

async function confereBusca(page, celular) {
  const topo = page.getByRole('banner');
  const abrir = topo.getByRole('button', { name: 'Buscar nos guias' });
  const campo = topo.getByRole('searchbox', { name: 'Buscar nos guias' });
  const resultados = topo.getByRole('list', { name: 'Resultados da busca' });
  const origem = celular ? abrir : topo.getByRole('link', { name: /Manual da Guilda DIVINE/ });

  assert.equal(await campo.isVisible(), !celular, 'O campo deve aparecer de saída somente no desktop');
  await origem.focus();
  for (const atalho of ['/', 'Control+k', 'Meta+k']) {
    await page.keyboard.press(atalho);
    await campo.waitFor({ state: 'visible' });
    assert(await campo.evaluate(el => el === document.activeElement), atalho + ' deve focar a busca');
    await page.keyboard.press('Escape');
    if (celular) await campo.waitFor({ state: 'hidden' });
    assert(await origem.evaluate(el => el === document.activeElement), 'Fechar busca vazia deve restaurar o foco');
  }

  if (celular) await abrir.tap();
  else await campo.click();
  await campo.waitFor({ state: 'visible' });
  assert.equal(await campo.inputValue(), '');
  assert.equal(await resultados.getByRole('link').count(), 0);

  const nome = /Instalação manual/i;
  const href = '/guias/cursores.html#instalacao-manual-sem-script';
  await campo.fill('instalacao manual');
  const resultado = resultados.getByRole('link', { name: nome });
  await resultado.waitFor({ state: 'visible' });
  const bordas = await resultados.evaluate((lista) => {
    const painel = lista.parentElement.getBoundingClientRect();
    const campo = lista.closest('search').querySelector('input').getBoundingClientRect();
    return { esquerda: Math.abs(painel.left - campo.left), direita: Math.abs(painel.right - campo.right) };
  });
  assert(bordas.esquerda < 1 && bordas.direita < 1, 'O painel deve acompanhar a largura do campo de busca');
  assert.equal(await resultado.getAttribute('href'), href);
  await page.keyboard.press('ArrowDown');
  assert(await resultado.evaluate(el => el === document.activeElement), 'Seta para baixo deve focar o resultado');
  await page.keyboard.press('ArrowUp');
  assert(await campo.evaluate(el => el === document.activeElement), 'Seta para cima deve devolver o foco ao campo');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  assert.equal(await campo.inputValue(), '', 'Esc com consulta deve limpar a busca');
  assert(await campo.evaluate(el => el === document.activeElement), 'Ao limpar, Esc deve manter o foco no campo');

  await campo.fill('xyzzydivineinexistente');
  await topo.getByRole('status').filter({ hasText: 'Nada encontrado' }).waitFor({ state: 'visible' });
  assert.equal(await resultados.getByRole('link').count(), 0);

  await campo.fill('instalação manual');
  await resultado.waitFor({ state: 'visible' });
  await page.getByRole('contentinfo').locator('p').first().click();
  await resultado.waitFor({ state: 'hidden' });
  if (celular) await abrir.tap();
  else await campo.click();
  await resultado.waitFor({ state: 'visible' });
  await page.keyboard.press('ArrowDown');
  await Promise.all([
    page.waitForURL(u => u.pathname + u.hash === href),
    page.keyboard.press('Enter'),
  ]);
  await page.locator('#instalacao-manual-sem-script').waitFor({ state: 'visible' });
  await page.getByRole('heading', { name: 'Divine Prisma', level: 1 }).waitFor({ state: 'visible' });
}

(async () => {
  const browser = await abrirNavegador();
  try {
    for (const { nome, width, height, celular } of telas) {
      const ctx = await browser.newContext({ viewport: { width, height }, isMobile: celular, hasTouch: celular });
      ctx.setDefaultTimeout(10000);
      const page = await ctx.newPage();
      const erros = [];
      page.on('pageerror', erro => erros.push(erro.message));

      for (const rota of ['/', '/404.html']) {
        const url = site + rota;
        const main = page.getByRole('main');
        try {
          const resposta = await page.goto(url);
          assert(resposta?.ok());
          if (rota === '/') {
            await main.getByRole('heading', { name: /Guias de Guild Wars 2/i }).waitFor({ state: 'visible' });
            await confereGuias(main);
            await page.getByRole('contentinfo').locator('a[href="/sorteio.html"]').waitFor({ state: 'visible' });
            await main.locator('a[href^="/novidades.html#"]').waitFor({ state: 'visible' });
          } else {
            await main.getByRole('heading', { name: 'Página não encontrada' }).waitFor({ state: 'visible' });
            assert.equal(await page.locator('head meta[name="robots"][content*="noindex"]').count(), 1, '404 deve ter um noindex');
            assert.equal(await main.getByRole('link', { name: 'Ver todos os guias' }).getAttribute('href'), '/#comece');
          }

          await confereMenu(page, celular);
          if (rota === '/') {
            await page.goto(url);
          } else {
            const linkAntigo = await page.goto(site + '/caminho/antigo-inexistente.html');
            assert.equal(linkAntigo?.status(), 404);
            await main.getByRole('heading', { name: 'Página não encontrada' }).waitFor({ state: 'visible' });
          }
          await confereBusca(page, celular);
          assert.deepEqual(erros, []);
          console.log(rota + ' · ' + nome + ' · navegação, busca e âncora: ok');
        } catch (erro) {
          throw new Error(rota + ' · ' + nome + ' · ' + erro.message, { cause: erro });
        }
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
})().catch(erro => {
  console.error(erro);
  process.exitCode = 1;
});
