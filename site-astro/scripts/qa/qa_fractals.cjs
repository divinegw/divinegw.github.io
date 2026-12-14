const assert = require('node:assert/strict');
const { gzipSync } = require('node:zlib');
const abrirNavegador = require('../navegador.cjs');
const contrato = require('./contrato.json');

const site = process.argv[2];
const dev = process.argv.includes('--dev');
const guiaPublico = '/guias/fractals.html';
const guia = dev ? '/guias/fractals' : guiaPublico;
const discord = 'https://discord.com/channels/';
const limiteJs = 150_000;
const frasePasskey = 'Quem tem o Mistlock Sanctuary Passkey, vendido na Gem Store, também entra pelo portal do Mistlock Sanctuary.';
const fraseFollowsAdvice = 'A primeira, Follows Advice, libera achievements diários extras e as Recommended dos tiers Adept e Expert.';
const fraseRecommended = 'Recommended: todo dia tem uma em cada um dos três primeiros tiers, Initiate, Adept e Expert, sempre numa escala fixa. As três dão Fractal Research Pages, usadas nos Fractal Journals. As de Adept e Expert pedem a mastery Follows Advice. A de Initiate não pede mastery nenhuma.';
const aberturasRemovidas = [
  'Chegue nas Fractals sabendo o que esperar e como sobreviver à Agony.',
  'Aqui você escolhe o próximo objetivo de longo prazo: a backpack lendária, os títulos ou o Challenge Mode.',
  'Escolha entre as 25 Fractals, em ordem alfabética, e abra o vídeo, o guia ou a página da Wiki de cada uma.',
];

async function confereChegada(page, hash, caminho = guia) {
  await page.goto('about:blank');
  const resposta = await page.goto(site + caminho + hash, { referer: discord });
  assert.equal(resposta.status(), 200);
  assert.equal(new URL(await page.evaluate(() => document.referrer)).hostname, 'discord.com');
  await page.locator('.titulo-secao .copiar-link').first().waitFor({ state: 'attached' });
  await page.waitForFunction((id) => {
    const alvo = document.querySelector(id);
    const topo = alvo.getBoundingClientRect().top;
    const cabecalho = document.querySelector('body > header').getBoundingClientRect().bottom;
    return topo >= cabecalho && topo <= cabecalho + 60;
  }, hash);
}

async function medeJavaScript(page) {
  const { arquivos, inline } = await page.evaluate(() => ({
    arquivos: [...new Set([
      ...[...document.scripts].filter((script) => !script.noModule).map((script) => script.src).filter(Boolean),
      ...performance.getEntriesByType('resource')
        .filter((recurso) => recurso.initiatorType === 'script')
        .map((recurso) => recurso.name),
    ])].filter((url) => new URL(url).origin === location.origin),
    inline: [...document.scripts].filter((script) => !script.src).map((script) => script.text).join('\n'),
  }));
  let bytes = inline ? gzipSync(inline).length : 0;
  for (const arquivo of arquivos) {
    const resposta = await page.request.get(arquivo);
    assert(resposta.ok(), `Script indisponível: ${arquivo}`);
    bytes += gzipSync(await resposta.body()).length;
  }
  const valor = `${(bytes / 1000).toFixed(1)} KB gzip`;
  if (bytes > limiteJs) console.warn(`Alerta Fractals: ${valor} (referência de 150 KB).`);
  else console.log(`Fractals: ${valor} de JavaScript.`);
}

async function confereLayout(page, mobile) {
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('.guia-desc').innerText(),
    'Entenda tiers, Agony, recompensas e Challenge Modes sem se perder, da primeira Fractal até as mais difíceis.');
  assert.match(await page.locator('.guia-hero').innerText(), /Guia de Fractals\s+Entenda tiers/);
  assert.match(await page.locator('#introducao-as-fractals').locator('xpath=../following-sibling::p[1]').innerText(),
    /^Se você está chegando agora nas Fractals/);
  const introducao = await page.locator('#introducao-as-fractals').locator('xpath=../..').textContent();
  assert(introducao.includes(frasePasskey));
  assert(introducao.includes(fraseFollowsAdvice));
  const recompensas = page.locator('#recompensas').locator('xpath=../..');
  assert.equal(await recompensas.locator('.tier p').filter({ hasText: /^Recommended:/ }).textContent(), fraseRecommended);
  const leitura = await page.locator('main').innerText();
  for (const abertura of aberturasRemovidas) assert(!leitura.includes(abertura));
  assert.equal(await page.locator('.guia-desc + .guia-meta > .guia-sub:first-child').count(), 1);
  if (!mobile) {
    const centros = await page.locator('.guia-meta > p').evaluateAll(itens => itens.map(item => {
      const { top, height } = item.getBoundingClientRect();
      return top + height / 2;
    }));
    assert(Math.max(...centros) - Math.min(...centros) < 1, 'Metadados alinhados na mesma linha');
  }
  const vaos = await page.locator('.page > .titulo-secao + .card').evaluateAll((cards) => cards.map((card) => {
    const fimDoTitulo = card.previousElementSibling.getBoundingClientRect().bottom;
    const inicio = card.querySelector('h3').getBoundingClientRect().top;
    return { bloco: card.getBoundingClientRect().top - fimDoTitulo, titulo: inicio - fimDoTitulo };
  }));
  assert.equal(vaos.length, 3);
  assert(vaos.every(({ bloco, titulo }) => bloco === 16 && titulo >= 16 && titulo <= 28),
    `Espaçamento entre capítulos e primeira subseção: ${JSON.stringify(vaos)}`);
  assert.doesNotMatch(await page.locator('.conteudo-guia').textContent(), /[—–]|Conferência ponto a ponto/);
  assert.deepEqual(await page.locator('.guia-meta strong').allTextContents(), ['Raishin', 'Zyanore']);
  const favoritos = page.getByRole('navigation', { name: 'Fractals favoritas' });
  assert.equal(await favoritos.count(), 0, 'A lista de Favoritos fica oculta quando vazia.');

  for (const [id, alt, ordem] of [
    ['introducao-as-fractals', 'Mistlock Observatory, o hub das Fractals', ['P', 'P', 'FOTO', 'P', 'P', 'P', 'QUICKPLAY']],
    ['agony', 'Agony Resistance', ['P', 'P', 'FOTO', 'P', 'P']],
    ['instabilidades', 'Instabilidades', ['P', 'FOTO', 'P']],
    ['ad-infinitum-backpack-lendaria', 'Ad Infinitum', ['P', 'FOTO', 'P']],
  ]) {
    const blocos = await page.locator(`#${id}`).evaluate((titulo, alt) => {
      const filhos = [...titulo.closest('.card').children];
      return filhos.slice(filhos.indexOf(titulo.parentElement) + 1).flatMap((el) => {
        const imagem = el.matches('img') ? el : el.querySelector('img');
        if (imagem?.alt === alt) return ['FOTO'];
        if (el.tagName === 'P') return ['P'];
        if (el.matches('h4#fractal-quickplay-beta') || el.querySelector('h4#fractal-quickplay-beta')) return ['QUICKPLAY', 'FIM'];
        if (el.tagName === 'H4') return ['FIM'];
        return [];
      });
    }, alt);
    assert.deepEqual(blocos.slice(0, blocos.includes('FIM') ? blocos.indexOf('FIM') : blocos.length), ordem, id);
  }

  const legenda = page.locator('#guias-de-cada-fractal').locator('xpath=../following-sibling::p');
  assert.equal(await legenda.count(), 1);
  assert.match(await legenda.innerText(), /CM \| O que muda/);
  assert.doesNotMatch(await legenda.innerText(), /Vídeo CM/);
  const nota = page.locator('#volcanic + .obs');
  assert.match(await nota.textContent(), /GuildJen.*Hardstuck.*Wiki oficial/);
  assert.equal(await nota.getByRole('link', { name: 'As imagens' }).getAttribute('href'), dev ? '/creditos#imagens' : '/creditos.html#imagens');

  const layout = await page.locator('.guia').evaluate((guia) => {
    const centro = ({ top, height }) => top + height / 2;
    const semCard = (bloco) => {
      const css = getComputedStyle(bloco);
      return css.borderTopWidth === '0px' && css.backgroundColor === 'rgba(0, 0, 0, 0)';
    };
    const data = guia.querySelector('time');
    return {
      data: getComputedStyle(data).color,
      dataSublinhado: getComputedStyle(data.parentElement).textDecorationLine,
      titulos: [...guia.querySelectorAll('main h2[data-num]')].map((h2) => {
        const numero = getComputedStyle(h2, '::before');
        return numero.display === 'inline' && numero.fontSize === getComputedStyle(h2).fontSize;
      }),
      icones: [...guia.querySelectorAll('.card > .guia-icone + .titulo-card')].every((titulo) =>
        Math.abs(centro(titulo.querySelector('h3').getBoundingClientRect())
          - centro(titulo.previousElementSibling.getBoundingClientRect())) < 1),
      semCards: [...guia.querySelectorAll('.page > .card, .aviso')].every(semCard),
      escalasCm: [...guia.querySelectorAll('.wing-escalas .escala-cm')].map((cm) => {
        const css = getComputedStyle(cm);
        return [css.backgroundColor, css.borderWidth, css.color, css.fontWeight];
      }),
      controles: [...guia.querySelectorAll('.links:has(.cm-par)')].map((linha) => {
        const botoes = [...linha.querySelectorAll('a, button')].map((el) => el.getBoundingClientRect());
        const centros = botoes.map(centro);
        const card = linha.closest('.wing');
        const borda = card.getBoundingClientRect();
        const titulo = card.querySelector('h3').getBoundingClientRect();
        const escalas = card.querySelector('.wing-escalas').getBoundingClientRect();
        return (linha.lastElementChild.matches('.cm-par')
          && (innerWidth < 900 || Math.abs(linha.getBoundingClientRect().right - linha.lastElementChild.getBoundingClientRect().right) < 1)
          && Math.max(...centros) - Math.min(...centros) < 2
          && botoes.every(({ width, height, left, right }) =>
            width >= 44 && height >= 44 && left >= borda.left + 16 && right <= borda.right - 16)
          && (innerWidth > 430 || escalas.top >= titulo.bottom)) || {
          espaco: linha.getBoundingClientRect().width,
          botoes: [...linha.querySelectorAll('a, button')].map((el) => [el.textContent.trim(), el.getBoundingClientRect().width]),
        };
      }),
    };
  });
  assert.equal(layout.data, 'rgb(238, 192, 102)');
  assert.equal(layout.dataSublinhado, 'none');
  assert.deepEqual(layout.titulos, [true, true, true]);
  assert.equal(layout.icones, true);
  assert.equal(layout.semCards, true);
  assert.equal(await page.locator('.wing-head .wing-num').count(), 0);
  assert.deepEqual(layout.escalasCm, Array.from({ length: 7 }, () => ['rgba(0, 0, 0, 0)', '0px', 'rgb(238, 192, 102)', '700']));
  assert.deepEqual(layout.controles, Array(7).fill(true));
  const escalas = await page.locator('.wing-escalas').allTextContents();
  assert.equal(escalas.length, 25);
  assert(escalas.every((linha) => /^Escalas \d+(, \d+){2}, (CM )?\d+$/.test(linha)));
  assert.deepEqual(escalas.flatMap((selo) => selo.match(/\d+/g).map(Number)).sort((a, b) => a - b),
    Array.from({ length: 100 }, (_, i) => i + 1));
  assert.equal(await page.locator('#kinfall .wing-escalas').textContent(), 'Escalas 17, 38, 70, CM 95');
  assert.equal(await page.locator('#volcanic .wing-escalas').textContent(), 'Escalas 1, 28, 52, 91');
  const acoes = await page.locator('.wing .boss').evaluateAll((linhas) => linhas.map((linha) => {
    const faixa = linha.getBoundingClientRect();
    const botoes = [...linha.querySelector('.links').children].map((botao) => botao.getBoundingClientRect());
    const esquerda = Math.min(...botoes.map(({ left }) => left)) - faixa.left;
    const direita = faixa.right - Math.max(...botoes.map(({ right }) => right));
    const deslize = innerWidth >= 900 ? esquerda : esquerda - direita;
    return linha.children.length === 1 && Math.abs(deslize) < 1;
  }));
  assert.equal(acoes.length, 25);
  assert(acoes.every(Boolean));
  for (const card of await page.locator('.wing:has(.wing-escalas)').all()) {
    const id = await card.getAttribute('id');
    assert(await card.evaluate((el) => {
      const botao = el.querySelector('.favorito-botao');
      const imagem = el.querySelector('.wing-img').getBoundingClientRect();
      const estrela = botao.getBoundingClientRect();
      const cabecalho = el.querySelector('.wing-head');
      const titulo = cabecalho.querySelector('h3').getBoundingClientRect();
      const escalas = cabecalho.querySelector('.wing-escalas').getBoundingClientRect();
      const recuo = Number.parseFloat(getComputedStyle(cabecalho).paddingInlineEnd);
      const escalaAlinhada = cabecalho.clientWidth < 520
        ? Math.abs(escalas.left - titulo.left) < 1 && escalas.top >= titulo.bottom
        : Math.abs(cabecalho.getBoundingClientRect().right - escalas.right - recuo) < 1;
      return botao.textContent.trim() === '' && !!botao.querySelector('svg')
        && estrela.width === 44 && estrela.height >= 44
        && imagem.height <= (innerWidth <= 640 ? 136 : 192)
        && Math.abs(estrela.top - imagem.top - 12) < 1
        && Math.abs(imagem.right - estrela.right - 12) < 1
        && escalaAlinhada;
    }), id);
  }

  assert.equal(await page.locator('.guia-meta .toc-creditos, .guia-meta a[href="#videos"], .guia-meta a[href*="/creditos"]').count(), 0);

  for (const card of await page.locator('.wing:has(.cm-par)').all()) {
    const ficha = card.locator('.boss-conjunto');
    const acionador = ficha.getByRole('button', { name: /O que muda/ });
    await acionador.press('Enter');
    const painel = ficha.locator('.boss-cm-corpo');
    await painel.waitFor({ state: 'visible' });
    const escala = (await card.locator('.wing-escalas .escala-cm').textContent()).replace('CM ', '');
    assert.match(await painel.locator('.boss-cm-lado').innerText(), new RegExp(`Escala ${escala}\\b`));
    assert(await painel.locator('.boss-cm-lado img').isVisible());
    const mecanicas = (await painel.locator('.boss-cm-texto > p').allTextContents())
      .map(texto => texto.trim())
      .filter(texto => !texto.startsWith('CM · '));
    assert(mecanicas.length > 0 && mecanicas.every(texto => /^\p{Lu}/u.test(texto)), escala);
    if (escala === '100') {
      assert.match(await painel.locator('.boss-cm-vida').innerText(), /10 milhões[\s\S]*17 milhões/);
      assert.equal(mecanicas.length, 3);
      for (const [i, inicio] of [/^Defiance bar\./, /^Debuff\./, /^Kryptis Rifts\./].entries()) {
        assert.match(mecanicas[i], inicio);
        assert(!mecanicas[i].includes('17 milhões'));
      }
    } else {
      assert.equal(await painel.locator('.boss-cm-vida').count(), 0);
    }
    assert(await painel.evaluate((el, mobile) => {
      const [lado, texto] = [...el.children].map((filho) => filho.getBoundingClientRect());
      const resumo = el.querySelector('.boss-cm-lado');
      const icone = resumo.querySelector('img').getBoundingClientRect();
      const fim = resumo.lastElementChild.getBoundingClientRect().bottom;
      if (!mobile && Math.abs((icone.top - lado.top) - (lado.bottom - fim)) > 1) return false;
      const escala = resumo.querySelector('strong').getBoundingClientRect();
      const centro = lado.left + lado.width / 2;
      const inicio = mobile ? icone.left : escala.left;
      if (Math.abs((inicio + escala.right) / 2 - centro) > 1) return false;
      const vida = resumo.querySelector('.boss-cm-vida');
      if (vida) {
        const primeiro = vida.firstElementChild.getBoundingClientRect();
        const ultimo = vida.lastElementChild.getBoundingClientRect();
        if (mobile) {
          if (Math.abs((primeiro.left + ultimo.right) / 2 - centro) > 1) return false;
        } else if ([primeiro, ultimo, icone].some(r => Math.abs((r.left + r.right) / 2 - centro) > 1)) return false;
      }
      return mobile ? lado.bottom <= texto.top : lado.right <= texto.left && lado.top === texto.top;
    }, mobile), escala);
    await acionador.press('Escape');
  }
}

async function confereLarguras(page) {
  for (const width of [360, 390, 768, 899, 900, 1024, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.waitForFunction((compacto) =>
      document.querySelectorAll('.toc-capitulo-alterna').length === (compacto ? 3 : 0), width < 900);
    const problemas = await page.evaluate(() => {
      const falhas = [];
      const tabela = document.querySelector('#tabela-15').closest('.tabela');
      for (const bloco of [document.documentElement, tabela, ...document.querySelectorAll('main .wing')]) {
        if (bloco.scrollWidth > bloco.clientWidth + 1) falhas.push(bloco.id || bloco.className || 'página');
      }
      for (const tier of tabela.querySelectorAll('tbody td:first-child')) {
        const texto = document.createRange();
        texto.selectNodeContents(tier);
        if (texto.getClientRects().length !== 1) falhas.push(tier.textContent);
      }
      for (const card of document.querySelectorAll('main .wing')) {
        const acoes = [...card.querySelectorAll('.links a, .links button')].map(el => el.getBoundingClientRect());
        if (acoes.some(r => r.width < 44 || r.height < 44 || Math.abs(r.top - acoes[0].top) > 1)) {
          falhas.push([card.id, acoes.map(r => [r.width, r.height, r.top - acoes[0].top])]);
        }
        const estrela = card.querySelector('.favorito-botao').getBoundingClientRect();
        const copia = card.querySelector('.wing-copiar').getBoundingClientRect();
        const nome = card.querySelector('h3').getBoundingClientRect();
        if (estrela.bottom > nome.top && estrela.left < nome.right) falhas.push(card.id + ' estrela');
        if (copia.width < 44 || copia.height < 44 || copia.right > estrela.left || copia.bottom > nome.top) falhas.push(card.id + ' cópia');
      }
      return falhas;
    });
    assert.deepEqual(problemas, [], width + ' px');
    const atalho = page.locator('header button[popovertarget="navegacao-guia"]');
    assert.equal(await atalho.isVisible(), width < 900, `${width} px · atalho`);
    if (width < 900) {
      const caixa = await atalho.boundingBox();
      assert(caixa.width >= 44 && caixa.height >= 44 && caixa.x + caixa.width <= width);
      await atalho.click();
      const painel = page.locator('#navegacao-guia:popover-open');
      const limites = await painel.boundingBox();
      assert(limites.x >= 0 && limites.y >= 56 && limites.x + limites.width <= width && limites.y + limites.height <= 844);
      await page.keyboard.press('Escape');
      await painel.waitFor({ state: 'detached' });
    }
    console.log(`Fractals · ${width} px · tabela, cards, toque e navegação: ok`);
  }
}

async function confereAtalhoSumario(page) {
  const atalho = page.locator('header button[popovertarget="navegacao-guia"]');
  const painel = page.locator('#navegacao-guia:popover-open');
  const fechar = painel.getByRole('button', { name: 'Fechar sumário' });
  const favoritos = painel.getByRole('navigation', { name: 'Fractals favoritas' });
  await confereChegada(page, '#kinfall', guiaPublico);
  await atalho.press('Enter');
  await fechar.waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Fechar sumário');
  assert.equal(await favoritos.count(), 0);
  assert.equal(await page.locator('#sumario-guia').count(), 1);
  assert.equal(await painel.locator('[aria-current="location"]:visible').getAttribute('href'), '#secao-3');
  await fechar.press('Escape');
  await painel.waitFor({ state: 'detached' });
  assert(await atalho.evaluate((el) => el === document.activeElement));
  await atalho.press('Enter');
  await painel.getByRole('link', { name: 'Créditos' }).press('Tab');
  await painel.waitFor({ state: 'detached' });
  assert(await page.getByRole('button', { name: 'Buscar nos guias' }).evaluate((el) => el === document.activeElement));

  const estrela = page.getByRole('button', { name: 'Favoritar Kinfall' });
  await estrela.tap();
  await atalho.tap();
  assert.equal(await favoritos.getByRole('heading').textContent(), 'Favoritos (1)');
  await favoritos.getByRole('link', { name: 'Kinfall' }).tap();
  await painel.waitFor({ state: 'detached' });
  await page.waitForFunction(() => document.activeElement?.id === 'kinfall');
  await page.reload();
  await atalho.tap();
  assert.equal(await favoritos.getByRole('heading').textContent(), 'Favoritos (1)');
  const todas = painel.getByRole('button', { name: 'Subseções de Todas as Fractals' });
  await todas.tap();
  assert.equal(await todas.getAttribute('aria-expanded'), 'true');
  await painel.getByRole('link', { name: 'Lonely Tower', exact: true }).tap();
  await page.waitForURL((url) => url.hash === '#lonely-tower');
  await painel.waitFor({ state: 'detached' });
  await atalho.tap();
  assert.equal(await painel.locator('[aria-current="location"]').getAttribute('href'), '#lonely-tower');
  await fechar.tap();
  await estrela.tap();
  await atalho.tap();
  assert.equal(await favoritos.count(), 0);
  await fechar.tap();
}

async function confereLinksIndividuais(page) {
  const itens = await page.locator('main .wing').evaluateAll((cards) => cards.map((card) => ({
    id: card.id,
    nome: card.querySelector('h3').textContent,
    cm: card.querySelector('.boss-conjunto[id]')?.id,
  })));
  assert.equal(itens.length, 25);
  assert.equal(itens.filter(({ cm }) => cm).length, 7);
  for (const { id, nome, cm } of itens) {
    const copia = page.getByRole('button', { name: `Copiar link de ${nome}`, exact: true });
    await copia.tap();
    let link = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(link, `${site}${guiaPublico}#${id}`);
    await confereChegada(page, new URL(link).hash, guiaPublico);
    if (!cm) continue;
    const expandir = page.locator(`#${cm} .boss-cm-botao`);
    await expandir.tap();
    const copiarCm = page.getByRole('button', { name: `Copiar link do Challenge Mode de ${nome}`, exact: true });
    await copiarCm.tap();
    link = await page.evaluate(() => navigator.clipboard.readText());
    assert.equal(link, `${site}${guiaPublico}#${cm}`);
    await confereChegada(page, new URL(link).hash, guiaPublico);
    await copiarCm.waitFor();
    const caixa = await copiarCm.boundingBox();
    assert(caixa.width >= 44 && caixa.height >= 44);
    await copiarCm.press('Escape');
    assert.equal(await expandir.getAttribute('aria-expanded'), 'false');
    assert(await expandir.evaluate((el) => el === document.activeElement));
  }

  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));
  await page.getByRole('button', { name: 'Copiar link de Kinfall', exact: true }).press('Enter');
  await page.waitForFunction(() => document.querySelector('#anuncio-copia').textContent === 'Link na barra de endereço');
  assert.equal(page.url(), site + guiaPublico + '#kinfall');

  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: () => Promise.reject(new DOMException('', 'NotAllowedError')) },
  }));
  await page.locator('#cm-kinfall .boss-cm-botao').press('Enter');
  const copiaCm = page.getByRole('button', { name: 'Copiar link do Challenge Mode de Kinfall', exact: true });
  await copiaCm.press('Enter');
  await copiaCm.waitFor({ state: 'visible' });
  await page.waitForURL(site + guiaPublico + '#cm-kinfall');
  await page.reload();
  await copiaCm.waitFor();
}

async function confereBuscaEscalas(page) {
  const { normais, cms } = await page.locator('main').evaluate((main) => {
    const normais = [];
    const cms = [];
    for (const card of main.querySelectorAll('.wing')) {
      for (const escala of card.querySelector('.wing-escalas').textContent.match(/\d+/g)) {
        normais.push([escala, card.id]);
      }
      const cm = card.querySelector('.wing-escalas .escala-cm');
      if (cm) cms.push([cm.textContent.match(/\d+/)[0], card.querySelector('.boss-conjunto[id]').id]);
    }
    return { normais, cms };
  });
  assert.equal(normais.length, 100);
  assert.equal(cms.length, 7);
  const busca = page.getByRole('searchbox', { name: 'Buscar nos guias' });
  const resultados = page.getByRole('list', { name: 'Resultados da busca' });
  async function primeiro(consulta, id, contexto) {
    await busca.fill(consulta);
    const link = resultados.getByRole('link').first();
    await page.waitForFunction(({ href, contexto }) => {
      const primeiro = document.querySelector('[aria-label="Resultados da busca"] li a');
      return primeiro?.getAttribute('href') === href && primeiro.textContent.includes(contexto);
    }, { href: guiaPublico + '#' + id, contexto });
    return link;
  }

  for (const [escala, id] of normais) await primeiro(escala, id, `Escala ${escala}`);
  for (const [escala, id] of cms) await primeiro(`CM ${escala}`, id, `Escala ${escala} · Challenge Mode`);
  await primeiro('1', 'volcanic', 'Escala 1');
  const fractal = resultados.locator(`a[href^="${guiaPublico}"]`);
  assert.deepEqual(await fractal.evaluateAll((links) => links.map((link) => link.hash)), ['#volcanic']);
  await primeiro('escala 98', 'sunqua-peak', 'Escala 98');
  await primeiro('fractal 98', 'sunqua-peak', 'Escala 98');
  await primeiro('CM 17', 'kinfall', 'Sem Challenge Mode na escala 17');
  assert.equal(await resultados.getByRole('link').count(), 1);
  for (const [consulta, href] of [
    ['Vale Guardian', '/guias/raids'], ['ArcDPS', '/guias/endgame'], ['Nexus', '/guias/cursores'],
  ]) {
    await busca.fill(consulta);
    await resultados.locator(`a[href^="${href}"]`).first().waitFor();
  }
  const sunqua = await primeiro('CM 98', 'cm-sunqua-peak', 'Escala 98 · Challenge Mode');
  await Promise.all([page.waitForURL(site + guiaPublico + '#cm-sunqua-peak'), sunqua.press('Enter')]);
  await page.locator('#cm-sunqua-peak .boss-cm-botao[aria-expanded="true"]').waitFor();
  console.log('Fractals · 100 escalas, sete CMs, consultas exatas, nomes e outros guias: ok');
}

async function confereGuia(browser, mobile) {
  const contexto = await browser.newContext({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  try {
    const page = await contexto.newPage();
    assert.equal((await page.goto(site + guiaPublico, { waitUntil: 'load' })).status(), 200);
    await page.locator('.guia .copiar-link').first().waitFor({ state: 'attached' });
    await confereLayout(page, mobile);
    // O índice completo de busca é montado na junção dos sites.
    if (!dev) {
      await page.goto(site);
      if (mobile) await page.getByRole('button', { name: 'Buscar nos guias' }).tap();
      await page.getByRole('searchbox', { name: 'Buscar nos guias' }).fill('Kinfall');
      const resultado = page.getByRole('list', { name: 'Resultados da busca' }).locator(`a[href="${guia}#kinfall"]`);
      await Promise.all([page.waitForURL(site + guia + '#kinfall'), resultado.press('Enter')]);
      await page.locator('#kinfall').waitFor({ state: 'visible' });
    }
    await confereChegada(page, '#kinfall');
    const ancoras = contrato.ancoras[guiaPublico.slice(1)];
    assert.deepEqual(await page.evaluate((ids) => ids.filter((id) => !document.getElementById(id)), ancoras), []);

    const sumario = page.getByRole('navigation', { name: 'Neste guia' });
    const creditos = sumario.locator('#toc-guia > a:last-child');
    if (mobile) {
      const botao = sumario.getByRole('button', { name: 'Neste guia' });
      assert.equal(await botao.getAttribute('aria-expanded'), 'false');
      assert.equal(await creditos.isVisible(), false);
      await botao.tap();
      assert.equal(await botao.getAttribute('aria-expanded'), 'true');
    }
    assert.equal(await creditos.innerText(), 'Créditos');
    assert.equal(await creditos.isVisible(), true);
    assert.equal(await creditos.getAttribute('href'), dev ? '/creditos#videos' : '/creditos.html#videos');
    const capitulos = [
      ['Fundamentos', '#secao-1', 'Tiers e escalas'],
      ['Progressão e recompensas', '#secao-2', 'Conquistas e títulos'],
      ['Todas as Fractals', '#secao-3', 'Kinfall'],
    ];
    assert.equal(await sumario.getByRole('button', { name: /^Subseções de / }).count(), mobile ? capitulos.length : 0);
    for (const [nome, ancora, subsecao] of capitulos) {
      const capitulo = sumario.getByRole('link', { name: nome, exact: true });
      const botao = sumario.getByRole('button', { name: `Subseções de ${nome}` });
      const link = sumario.getByRole('link', { name: subsecao, exact: true });
      assert.equal(await capitulo.getAttribute('href'), ancora);
      if (!mobile) {
        assert.equal(await link.isVisible(), true);
        continue;
      }
      assert.equal(await botao.getAttribute('aria-expanded'), 'false');
      assert.equal(await link.count(), 0);
      await botao.click();
      assert.equal(await botao.getAttribute('aria-expanded'), 'true');
      assert.equal(await link.isVisible(), true);
      if (nome !== 'Todas as Fractals') {
        await botao.press('Space');
        assert.equal(await botao.getAttribute('aria-expanded'), 'false');
        assert.equal(await link.count(), 0);
      }
    }
    const irParaKinfall = sumario.getByRole('link', { name: 'Kinfall', exact: true });
    assert.equal(await irParaKinfall.getAttribute('href'), '#kinfall');
    await irParaKinfall.press('Enter');
    await page.waitForFunction(() => document.querySelector('.toc a[aria-current="location"]')?.hash === '#kinfall');

    if (mobile) {
      const menu = page.getByRole('button', { name: 'Abrir menu' });
      await menu.tap();
      const dialogo = page.getByRole('dialog', { name: 'Menu' });
      const fractals = dialogo.getByRole('link', { name: 'Fractals', exact: true });
      assert.equal(await fractals.getAttribute('aria-current'), 'page');
      await fractals.press('Escape');
      await dialogo.waitFor({ state: 'hidden' });
      assert(await menu.evaluate((el) => el === document.activeElement));
    } else {
      await page.locator('main').focus();
      // No fim da leitura, as colunas sticky saem junto com a última linha do guia.
      await page.locator('#snowblind').evaluate((alvo) => alvo.scrollIntoView());
      await page.waitForFunction(() => {
        const painel = document.querySelector('.guia .sidebar');
        const link = painel.querySelector('[aria-current="location"]');
        if (link?.hash !== '#snowblind') return false;
        const limites = painel.getBoundingClientRect();
        const barra = document.querySelector('body > header').getBoundingClientRect();
        const ativo = link.getBoundingClientRect();
        return limites.top >= barra.bottom && limites.bottom <= innerHeight
          && ativo.top >= limites.top && ativo.bottom <= limites.bottom;
      });
      await page.locator('#volcanic').evaluate((alvo) => alvo.scrollIntoView());
      await page.waitForFunction(() => document.querySelector('.toc a[aria-current="location"]')?.hash === '#volcanic');
    }

    const data = page.locator('.guia-hero time');
    assert.equal(await data.getAttribute('datetime'), '2026-12-14');
    assert.equal(await data.textContent(), '14/12/2026');
    const proximo = page.getByRole('navigation', { name: 'Próximo guia' });
    assert.equal(await proximo.getByRole('link', { name: 'Raids →' }).getAttribute('href'), dev ? '/guias/raids' : '/guias/raids.html');
    assert.match(await proximo.locator('p').textContent(), /^O passo seguinte/);
    const tabela = page.getByRole('table', { name: 'Tiers das Fractals' });
    assert.equal(await tabela.locator('caption').getAttribute('id'), 'tabela-15');
    assert.equal(await tabela.locator('thead th[data-numerico]').count(), 3);
    assert(await tabela.evaluate((el) => {
      const caixa = el.closest('.tabela');
      const limite = caixa.getBoundingClientRect();
      const ultimaColuna = el.querySelectorAll('tr > :last-child');
      return caixa.scrollWidth <= caixa.clientWidth && [...ultimaColuna].every((celula) =>
        celula.getBoundingClientRect().right <= limite.right + 1);
    }), 'A tabela inteira cabe na coluna de leitura.');
    const formatacao = await tabela.locator('tbody tr').first().locator('td').evaluateAll((celulas) => celulas.map((celula) => {
      const { fontFamily, textAlign } = getComputedStyle(celula);
      return { mono: /jetbrains/i.test(fontFamily), alinhamento: textAlign };
    }));
    assert.deepEqual(formatacao, [
      { mono: false, alinhamento: 'start' },
      ...Array.from({ length: 3 }, () => ({ mono: true, alinhamento: 'end' })),
    ]);

    const rotulo = 'Favoritar Kinfall';
    const favorito = page.getByRole('button', { name: rotulo });
    const favoritos = page.getByRole('navigation', { name: 'Fractals favoritas' });
    assert.equal(await favorito.getAttribute('aria-pressed'), 'false');
    if (mobile) await favorito.tap();
    else await favorito.click();
    assert.equal(await favorito.getAttribute('aria-pressed'), 'true');
    assert.equal(await favoritos.getByRole('heading').textContent(), 'Favoritos (1)');
    const outroFavorito = page.getByRole('button', { name: 'Favoritar Aetherblade' });
    await outroFavorito.press('Space');
    assert.equal(await favoritos.getByRole('heading').textContent(), 'Favoritos (2)');
    assert(await favoritos.evaluate((nav, mobile) => {
      const caixa = nav.getBoundingClientRect();
      const leitura = document.querySelector('main').getBoundingClientRect();
      const titulo = nav.querySelector('h2');
      const tituloSumario = document.querySelector('#sumario-guia h2');
      return getComputedStyle(titulo).font === getComputedStyle(tituloSumario).font
        && getComputedStyle(nav).borderTopWidth === '0px'
        && (mobile ? caixa.bottom <= leitura.top
          : caixa.left >= leitura.right && getComputedStyle(nav).position === 'sticky');
    }, mobile));
    assert.match(await page.evaluate(() => localStorage.getItem('divine-fractals-favoritos')), /"kinfall"/);
    await page.reload({ waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#kinfall [aria-pressed="true"]'));
    assert.equal(await favoritos.getByRole('link', { name: 'Kinfall' }).getAttribute('href'), '#kinfall');
    assert.equal(await favoritos.getByRole('heading').textContent(), 'Favoritos (2)');
    await favorito.press('Space');
    assert.equal(await favorito.getAttribute('aria-pressed'), 'false');
    assert.equal(await favoritos.getByRole('heading').textContent(), 'Favoritos (1)');
    await outroFavorito.press('Space');
    await favoritos.waitFor({ state: 'detached' });
    await page.reload({ waitUntil: 'load' });
    await page.locator('.guia .copiar-link').first().waitFor({ state: 'attached' });
    assert.equal(await favoritos.count(), 0);
    if (!mobile) {
      await page.evaluate(() => {
        const itens = [...document.querySelectorAll('main .wing')].map((card) => ({
          id: card.id, nome: card.querySelector('h3').textContent,
        }));
        localStorage.setItem('divine-fractals-favoritos', JSON.stringify(itens));
        window.dispatchEvent(new Event('favoritos-divine'));
      });
      const titulo = favoritos.getByRole('heading', { name: 'Favoritos (25)' });
      await titulo.waitFor({ state: 'visible' });
      await titulo.scrollIntoViewIfNeeded();
      assert(await favoritos.evaluate((nav) => {
        const titulo = nav.querySelector('h2');
        const lista = nav.querySelector('ul');
        const topo = titulo.getBoundingClientRect().top;
        lista.scrollTop = 6;
        return lista.scrollTop > 0 && titulo.getBoundingClientRect().top === topo;
      }), 'A lista rola sem cortar o título de Favoritos.');
      await page.evaluate(() => {
        localStorage.removeItem('divine-fractals-favoritos');
        window.dispatchEvent(new Event('favoritos-divine'));
      });
      await favoritos.waitFor({ state: 'detached' });
    }

    const ficha = page.locator('#cm-kinfall');
    const acionador = ficha.getByRole('button', { name: 'O que muda no Challenge Mode de Kinfall' });
    assert.equal(await acionador.getAttribute('aria-expanded'), 'false');
    await acionador.press('Enter');
    assert.equal(await acionador.getAttribute('aria-expanded'), 'true');
    assert.match(await ficha.innerText(), /Life-Fire/);
    await acionador.press('Escape');
    assert.equal(await acionador.getAttribute('aria-expanded'), 'false');
    assert.equal(await acionador.evaluate((el) => el === document.activeElement), true);
    await confereChegada(page, '#cm-kinfall');
    await page.waitForFunction(() => document.querySelector('#cm-kinfall [aria-expanded="true"]'));

    const video = page.getByRole('link', { name: 'CM, vídeo do Challenge Mode de Kinfall (abre em nova aba)', exact: true });
    assert.equal(await video.getAttribute('href'), 'https://www.youtube.com/watch?v=mOoNh8fD3s8&t=506s');
    assert.equal(await video.getAttribute('target'), '_blank');

    const copia = page.getByRole('button', { name: 'Copiar link da seção Fundamentos' });
    await copia.press('Enter');
    await page.waitForFunction(() => document.getElementById('anuncio-copia')?.textContent === 'Link copiado');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), site + guiaPublico + '#secao-1');

    if (mobile) {
      await confereAtalhoSumario(page);
      await confereLinksIndividuais(page);
    }
    if (!mobile) {
      await confereLarguras(page);
      await confereBuscaEscalas(page);
    }
    if (!mobile && !dev) await medeJavaScript(page);
    const imagensQuebradas = await page.locator('.guia img').evaluateAll((imagens) =>
      Promise.all(imagens.map(async (img) => {
        img.loading = 'eager';
        try { await img.decode(); return ''; } catch { return img.src; }
      })));
    assert.deepEqual(imagensQuebradas.filter(Boolean), []);
    assert.equal(await page.locator('.guia-hero img').count(), 1);
    assert.equal(await page.locator('.guia-hero a[aria-label*="DIVINE"]').count(), 0);
    console.log(`Fractals · ${mobile ? '390 px' : 'desktop'} · âncoras, sumário, tabela, favoritos, CM, cópia, vídeos e imagens: ok`);
  } finally {
    await contexto.close();
  }
}

(async () => {
  const browser = await abrirNavegador();
  try {
    await confereGuia(browser, true);
    await confereGuia(browser, false);
    if (dev) {
      const resposta = await fetch(site + '/dados/fractals.json');
      assert(resposta.ok);
      const indice = await resposta.json();
      const fichas = indice.filter(({ h }) => h.startsWith(guiaPublico + '#cm-'));
      assert.equal(fichas.length, 7);
      assert.match(fichas.find(({ h }) => h.endsWith('#cm-kinfall')).b, /deles\. Leve skills de CC/);
      assert.match(indice.find(({ h }) => h.endsWith('#guias-de-cada-fractal')).b, /CM \| O que muda/);
      assert.doesNotMatch(fichas.find(({ h }) => h.endsWith('#cm-lonely-tower')).b, /17 milhões/);
      const introducao = indice.find(({ h }) => h.endsWith('#introducao-as-fractals')).b;
      assert(introducao.includes(frasePasskey));
      assert(introducao.includes(fraseFollowsAdvice));
      assert(indice.find(({ h }) => h.endsWith('#recompensas')).b.includes(fraseRecommended));
      for (const abertura of aberturasRemovidas) assert(!indice.some(({ b }) => b?.includes(abertura)));
      assert.doesNotMatch(indice.map(({ b }) => b).join(' '), /[—–]/);
      console.log('Fractals · índice de busca atualizado: ok');
    }
  } finally {
    await browser.close();
  }
})().catch((erro) => {
  console.error(erro);
  process.exitCode = 1;
});
