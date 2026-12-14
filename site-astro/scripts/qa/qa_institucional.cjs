// Regressão das páginas institucionais e SEO no artefato híbrido combinado.
// Uso: node qa_institucional.cjs <URL local do site>
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const abrirNavegador = require('../navegador.cjs');
const { ultimaNovidade } = require('../../src/novidades.ts');

const site = process.argv[2];
if (!site) throw new Error('Uso: node qa_institucional.cjs <URL local do site>');
const telas = [
  { nome: 'desktop', width: 1280, height: 900, celular: false },
  { nome: 'celular 390', width: 390, height: 844, celular: true },
];
const { id: ID, titulo: TITULO, data } = ultimaNovidade;
const AGORA = Date.parse(`${data}T12:00:00Z`);
const GUIA = '/guias/cursores.html';
const RELEASE = 'https://github.com/divinegw/divinegw.github.io/releases/download/galeria-v1/';
const PRODUCAO = 'https://divinegw.github.io';
const PUBLICAS = ['/', '/creditos.html', '/galeria.html', '/guias/cursores.html', '/guias/dungeons.html',
  '/guias/endgame.html', '/guias/fractals.html', '/guias/raids.html', '/guias/recursos-uteis.html', '/guias.html',
  '/novidades.html', '/sorteio.html', '/sorteio/ganhadores.html'];
const VISTA = 'divine-novidade-vista';
const MOSTRADA = 'divine-novidade-mostrada';
const ler = (page, chave) => page.evaluate((k) => localStorage.getItem(k), chave);

async function confereAviso(page, celular) {
  const aviso = page.getByRole('region', { name: TITULO });
  await aviso.waitFor({ state: 'visible' });
  assert.equal(await aviso.getByRole('button', { name: 'Fechar aviso de novidade' }).count(), 1);
  assert.equal(await aviso.getByRole('button', { name: 'Depois' }).count(), 1);
  assert.equal(await aviso.getByRole('link', { name: 'Ver o que mudou' }).getAttribute('href'), `/novidades.html#${ID}`);

  const sino = celular
    ? page.getByRole('button', { name: 'Abrir menu (há uma novidade que você ainda não viu)' })
    : page.getByRole('link', { name: 'Novidades (há uma atualização que você ainda não viu)' });
  await sino.waitFor({ state: 'visible' });
  assert.equal(await ler(page, VISTA), null);
  assert.equal(await ler(page, MOSTRADA), `${ID}|${AGORA}`);
  return aviso;
}

async function confereAvisoPorTela(browser, { nome, width, height, celular }) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: celular, hasTouch: celular });
  ctx.setDefaultTimeout(10000);
  await ctx.addInitScript((agora) => { Date.now = () => agora; }, AGORA);
  const page = await ctx.newPage();
  try {
    await page.goto(site + '/galeria.html');
    let aviso = await confereAviso(page, celular);
    await page.keyboard.press('/');
    const campo = page.getByRole('searchbox', { name: 'Buscar nos guias' });
    await campo.fill('instalacao manual');
    await campo.press('Escape');
    assert.equal(await campo.inputValue(), '');
    assert(await aviso.isVisible(), 'Esc da busca deve preservar o aviso aberto');
    await campo.press('Escape');
    await page.getByRole('link', { name: 'Ver Endgame em tela cheia', exact: true }).press('Enter');
    const visor = page.getByRole('dialog');
    await visor.waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await visor.waitFor({ state: 'hidden' });
    assert(await aviso.isVisible(), 'Esc do visor deve preservar o aviso aberto');

    await aviso.getByRole('button', { name: 'Depois' }).click();
    await aviso.waitFor({ state: 'hidden' });
    assert.equal(await ler(page, VISTA), null, 'Depois deve adiar, sem marcar como vista');

    const pendente = page.locator('header[data-novidade-pendente]');
    await page.goto(site + GUIA);
    await pendente.waitFor({ state: 'attached' });
    assert.equal(await page.locator('#aviso-novidade').count(), 0, 'O guia deve mostrar só o indicador de novidade');
    await page.goto(site + '/creditos.html');
    await pendente.waitFor({ state: 'attached' });
    await page.waitForTimeout(1350); // o atraso do aviso é de 1,2 s
    assert.equal(await page.locator('#aviso-novidade').count(), 0, 'Outra página deve respeitar o adiamento feito na Galeria');
    await page.evaluate(([chave, historico]) => localStorage.setItem(chave, historico), [
      MOSTRADA, `${ID}|${AGORA - 12 * 60 * 60 * 1000 - 1}`,
    ]);
    await page.goto(site + '/creditos.html');
    aviso = await confereAviso(page, celular);
    await aviso.getByRole('button', { name: 'Fechar aviso de novidade' }).press('Escape');
    await aviso.waitFor({ state: 'hidden' });
    assert.equal(await ler(page, VISTA), ID, 'Esc com foco no balão deve marcar como vista');
    assert.equal(await page.evaluate(() => document.activeElement.matches('[data-sino], [data-sino-menu]')), true);

    await page.goto(site + GUIA);
    const rotuloLido = celular
      ? page.getByRole('button', { name: 'Abrir menu', exact: true })
      : page.getByRole('navigation', { name: 'Navegação do site' }).getByRole('link', { name: 'Novidades', exact: true });
    await rotuloLido.waitFor({ state: 'visible' });
    assert.equal(await ler(page, VISTA), ID, 'O guia deve reconhecer a leitura feita em Créditos');
    assert.equal(await pendente.count(), 0);

    await page.evaluate((chave) => localStorage.removeItem(chave), VISTA);
    await page.goto(site + `/novidades.html#${ID}`);
    await page.waitForFunction(([chave, id]) => localStorage.getItem(chave) === id, [VISTA, ID]);
    assert.equal(await page.locator('#aviso-novidade').count(), 0, 'Novidades não deve exibir o próprio aviso');
    console.log(`aviso · ${nome} · Esc na busca e no visor, adiamento de 12 h, foco e leitura entre páginas: ok`);
  } finally {
    await ctx.close();
  }
}

async function confereGaleria(page, tela) {
  await page.goto(site + '/galeria.html');
  await page.locator('header[data-novidade-pendente]').waitFor({ state: 'attached' });
  const quadros = page.locator('a[data-galeria]');
  const total = await quadros.count();
  assert.equal(total, 55, 'Galeria deve manter todas as artes');
  const primeiro = page.getByRole('link', { name: 'Ver Endgame em tela cheia', exact: true });
  const miniatura = primeiro.locator('img');
  assert.match(await miniatura.getAttribute('srcset'), /380w, .+ 760w, .+ 1200w$/);
  const grade = await miniatura.evaluate(async (img) => {
    await img.decode();
    const colunas = getComputedStyle(img.closest('ul')).gridTemplateColumns.split(' ').length;
    const arquivo = Number(new URL(img.currentSrc).pathname.match(/-(\d+)\.webp$/)?.[1]);
    return { colunas, arquivo, largura: img.getBoundingClientRect().width };
  });
  assert.equal(grade.colunas, tela === 'desktop' ? 3 : 1, 'A grade deve usar o número de colunas informado em sizes');
  assert(grade.arquivo >= grade.largura, 'A prévia deve ter resolução suficiente para a largura do quadro');
  assert.equal((await page.request.get(site + await primeiro.getAttribute('href'))).ok(), true, 'Fallback da imagem deve abrir sem script');
  await primeiro.press('Enter');
  const visor = page.getByRole('dialog');
  await visor.waitFor({ state: 'visible' });
  const posicao = visor.getByRole('status');
  assert.equal(await posicao.textContent(), `1 de ${total}: Endgame`);
  assert.equal(await visor.getByRole('button', { name: 'Fechar', exact: true }).evaluate(el => el === document.activeElement), true);

  await page.keyboard.press('ArrowLeft');
  assert.equal(await posicao.textContent(), `${total} de ${total}: Lost Precipice`, 'Seta esquerda deve ciclar para o último quadro');
  await page.keyboard.press('ArrowRight');
  assert.equal(await posicao.textContent(), `1 de ${total}: Endgame`, 'Seta direita deve ciclar do último ao primeiro quadro');
  await page.keyboard.press('ArrowRight');
  assert.equal(await posicao.textContent(), `2 de ${total}: Nexus of Eternity`);
  const imagem = visor.getByRole('img', { name: 'Arte de Nexus of Eternity' });
  assert.match(await imagem.getAttribute('srcset'), /1200w, .+ 2400w$/);
  await imagem.evaluate(img => img.decode());
  const png = visor.getByRole('link', { name: 'Baixar PNG: Nexus of Eternity, 3200 px', exact: true });
  assert.equal(await png.getAttribute('href'), RELEASE + 'endgame-introducao.png');
  const guia = visor.getByRole('link', { name: 'Ver no guia: Nexus of Eternity (Endgame)', exact: true });
  assert.equal(await guia.getAttribute('href'), '/guias/endgame.html#introducao');

  await page.keyboard.press('Escape');
  await visor.waitFor({ state: 'hidden' });
  // O navegador dispara o evento close depois de ocultar o diálogo.
  await page.locator('a[data-galeria="1"]:focus').waitFor({ state: 'attached' });
  const quadroAtual = page.getByRole('link', { name: 'Ver Nexus of Eternity em tela cheia' });
  assert(await quadroAtual.evaluate(el => el === document.activeElement), 'Esc deve devolver foco ao quadro atual');
  await quadroAtual.press('Enter');
  await visor.waitFor({ state: 'visible' });
  await Promise.all([page.waitForURL(u => u.pathname + u.hash === '/guias/endgame.html#introducao'), guia.press('Enter')]);
  assert.equal(await page.locator('#introducao').count(), 1);
  console.log(`Galeria · ${tela} · Enter, setas, ciclo, Esc, foco, PNG, srcset e âncora: ok`);
}

function entradasZip(buffer) {
  let fim = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { fim = i; break; }
  }
  assert(fim >= 0, 'Download deve ser um ZIP válido com diretório central');
  const quantidade = buffer.readUInt16LE(fim + 10);
  let pos = buffer.readUInt32LE(fim + 16);
  const arquivos = [];
  for (let i = 0; i < quantidade; i++) {
    assert.equal(buffer.readUInt32LE(pos), 0x02014b50, `Entrada ZIP ${i} deve ter cabeçalho válido`);
    const tamanhoNome = buffer.readUInt16LE(pos + 28);
    const extra = buffer.readUInt16LE(pos + 30);
    const comentario = buffer.readUInt16LE(pos + 32);
    arquivos.push(buffer.toString('utf8', pos + 46, pos + 46 + tamanhoNome));
    pos += 46 + tamanhoNome + extra + comentario;
  }
  return arquivos;
}

async function confereCreditos(page) {
  await page.goto(site + '/creditos.html');
  const indice = page.getByRole('navigation', { name: 'Nesta página' });
  await Promise.all([page.waitForURL(u => u.hash === '#fontes'), indice.getByRole('link', { name: 'Fontes' }).press('Enter')]);
  const fontes = page.locator('#fontes');
  for (const nome of ['Inter', 'JetBrains Mono', 'Mona Sans', 'Geist Mono']) {
    const licenca = fontes.getByRole('link', { name: new RegExp(nome) }).filter({ hasText: 'Licença' });
    const resposta = await page.request.get(site + await licenca.getAttribute('href'));
    assert(resposta.ok() && (await resposta.text()).includes('SIL OPEN FONT LICENSE'), `Licença da fonte ${nome} indisponível`);
  }
  assert.match(await page.locator('#jogo p[lang="en"]').textContent(), /ArenaNet LLC/);
  assert.match(await page.locator('#guilda').textContent(), /Zyanore/);
  console.log('Créditos · índice por teclado, autoria e arquivos de licença: ok');
}

async function confereSitemapRobots(page) {
  const sitemap = await page.request.get(site + '/sitemap.xml');
  assert.equal(sitemap.status(), 200, 'sitemap.xml deve existir no dist combinado');
  assert.match(sitemap.headers()['content-type'] || '', /xml/i, 'sitemap deve ser servido como XML');
  const xml = await sitemap.text();

  const robots = await page.request.get(site + '/robots.txt');
  assert.equal(robots.status(), 200, 'robots.txt deve existir no dist combinado');
  assert.match(robots.headers()['content-type'] || '', /text\/plain/i, 'robots deve ser servido como texto');
  const robotsTxt = await robots.text();
  assert.match(robotsTxt, /sitemap:\s*https:\/\/divinegw\.github\.io\/sitemap\.xml/i, 'robots.txt deve apontar ao sitemap publicado');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc).sort();
  assert.deepEqual(urls, PUBLICAS.map((rota) => PRODUCAO + rota).sort(), 'Sitemap deve conter todas as rotas públicas combinadas');
  const design = await page.request.get(site + '/design-system.html');
  assert.equal(design.status(), 404, 'Vitrine do design system deve estar ausente do artefato combinado');
  console.log('SEO técnico · sitemap, robots e vitrine privada: ok');
}

async function confereMetadados(page) {
  for (const rota of [...PUBLICAS, '/404.html']) {
    const resposta = await page.goto(site + rota);
    assert(resposta?.ok(), `${rota}: página pública deve responder com sucesso`);
    const meta = await page.evaluate(() => ({
      title: document.title.trim(),
      description: document.querySelector('meta[name="description"]')?.content.trim() || '',
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
      ogTitle: document.querySelector('meta[property="og:title"]')?.content.trim() || '',
      ogDescription: document.querySelector('meta[property="og:description"]')?.content.trim() || '',
      ogImage: document.querySelector('meta[property="og:image"]')?.content.trim() || '',
      ogUrl: document.querySelector('meta[property="og:url"]')?.content || '',
      twitter: document.querySelector('meta[name="twitter:card"]')?.content || '',
      robots: document.querySelector('meta[name="robots"]')?.content || '',
    }));
    assert(meta.title, `${rota}: title não pode estar vazio`);
    assert(meta.description.length >= 30, `${rota}: descrição deve ser específica e ter conteúdo`);
    assert(meta.canonical, `${rota}: canonical deve existir`);
    const canonical = new URL(meta.canonical, site);
    assert.equal(canonical.origin, PRODUCAO);
    assert.equal(canonical.pathname, rota, `${rota}: canonical deve apontar à mesma rota`);
    assert(meta.ogTitle, `${rota}: og:title deve existir`);
    assert.equal(meta.ogDescription, meta.description, `${rota}: o cartão deve usar a descrição da página`);
    assert(meta.ogImage, `${rota}: og:image deve existir`);
    assert.equal(new URL(meta.ogUrl).href, canonical.href);
    const imagem = await page.request.head(site + new URL(meta.ogImage).pathname);
    assert.equal(imagem.status(), 200, `${rota}: imagem do cartão indisponível`);
    assert.match(imagem.headers()['content-type'], /^image\/jpeg/);
    assert.equal(meta.twitter, 'summary_large_image');
    if (rota === '/404.html') assert.match(meta.robots, /noindex/i, '404 deve permanecer noindex');
    console.log(`metadados · ${rota} · title, descrição, canonical e cartão: ok`);
  }
}

(async () => {
  const browser = await abrirNavegador();
  try {
    for (const tela of telas) await confereAvisoPorTela(browser, tela);
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    ctx.setDefaultTimeout(10000);
    const page = await ctx.newPage();
    await confereGaleria(page, 'desktop');
    const celular = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await confereGaleria(await celular.newPage(), 'celular 390');
    await celular.close();
    await confereCreditos(page);

    await page.goto(site + '/guias/endgame.html#arcdps');
    const link = page.locator('a[download][href="/downloads/arcdps-zyanore.zip"]');
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    assert.equal(download.suggestedFilename(), 'arcdps-zyanore.zip');
    const bytes = await readFile(await download.path());
    assert(bytes.length > 1000 && bytes.readUInt32LE(0) === 0x04034b50, 'Download deve conter um ZIP não vazio');
    const nomes = entradasZip(bytes);
    for (const arquivo of ['arcdps.ini', 'arcdps_font.ttf', 'arcdps_imgui.ini', 'LEIA-ME.txt', 'OFL-Exo.txt']) {
      assert(nomes.includes(arquivo), `ZIP do ArcDPS deve conter ${arquivo}`);
    }
    console.log('download · ZIP local do ArcDPS e cinco arquivos esperados: ok');

    await confereMetadados(page);
    await confereSitemapRobots(page);
    await ctx.close();
  } finally {
    await browser.close();
  }
})().catch(erro => {
  console.error(erro);
  process.exitCode = 1;
});
