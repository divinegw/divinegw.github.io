// Junta o site novo (Next, out/) ao site atual (Astro, ../site-astro/dist/) enquanto os dois convivem.
// Só as rotas da lista ROTAS passam para o Next; o resto continua vindo do Astro.
// Cada etapa que leva uma página nova ao ar acrescenta a rota aqui.
//   node scripts/juntar.mjs                                  usa ROTAS e grava em ../site-astro/dist
//   node scripts/juntar.mjs --rotas design-system --destino <pasta>
//       testa a junção numa cópia do dist/, sem tocar no site de verdade
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIAS, GUIAS_NEXT } from '../../site-astro/src/site.ts';

// Rotas já migradas, sem extensão: 'sorteio' vira sorteio.html; 'sorteio/ganhadores' vira sorteio/ganhadores.html.
const ROTAS = ['index', '404', 'novidades', 'galeria', 'creditos', 'sorteio', 'sorteio/ganhadores', 'guias',
  ...Array.from(GUIAS_NEXT, (id) => `guias/${id}`)];
const ORIGEM = 'https://divinegw.github.io';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(RAIZ, 'out');
const arg = (nome) => { const i = process.argv.indexOf(nome); return i > 0 ? process.argv[i + 1] : null; };
const rotasDeTeste = arg('--rotas');
const rotas = rotasDeTeste ? rotasDeTeste.split(',') : ROTAS;
const DESTINO = path.resolve(arg('--destino') || path.join(RAIZ, '..', 'site-astro', 'dist'));

if (!rotas.length) { console.log('juntar: nenhuma rota do Next migrada ainda; o site publicado é só o Astro.'); process.exit(0); }
for (const p of [OUT, DESTINO]) if (!fs.existsSync(p)) { console.error(`juntar: falta ${p} (rode as duas builds antes).`); process.exit(1); }

const copia = (rel) => {
  const de = path.join(OUT, rel);
  if (!fs.existsSync(de)) return false;
  fs.cpSync(de, path.join(DESTINO, rel), { recursive: true, force: true });
  return true;
};

const faltando = [];
for (const r of rotas) {
  if (!copia(`${r}.html`)) { faltando.push(r); continue; }
  copia(`${r}.txt`);
  // dados da navegação do Next (__next.*) da própria rota, sem levar as sub-rotas junto
  const pasta = r === 'index' ? '' : r;
  const origem = path.join(OUT, pasta);
  if (fs.existsSync(origem)) {
    for (const f of fs.readdirSync(origem)) if (f.startsWith('__next')) copia(path.join(pasta, f));
  }
}
if (faltando.length) { console.error(`juntar: rota(s) sem página no out/: ${faltando.join(', ')}`); process.exit(1); }

const guiasMigrados = [...GUIAS_NEXT].filter((id) => rotas.includes(`guias/${id}`));
if (guiasMigrados.length) {
  const arquivo = path.join(DESTINO, 'busca.json');
  const base = (id) => `/guias/${id}.html`;
  const pagina = (resultado) => resultado.h.split('#', 1)[0];
  const indices = new Map();
  for (const resultado of JSON.parse(fs.readFileSync(arquivo, 'utf8'))) {
    const url = pagina(resultado);
    if (!indices.has(url)) indices.set(url, []);
    indices.get(url).push(resultado);
  }
  for (const id of guiasMigrados) {
    const resultados = JSON.parse(fs.readFileSync(path.join(OUT, 'dados', `${id}.json`), 'utf8'));
    if (!resultados.length || resultados.some((resultado) => pagina(resultado) !== base(id))) {
      throw new Error(`juntar: índice de busca inválido para ${id}`);
    }
    indices.set(base(id), resultados);
  }
  fs.writeFileSync(arquivo, JSON.stringify(GUIAS.flatMap(({ guia }) => indices.get(base(guia)) ?? [])));
}

copia('_next');                 // JS, CSS e fontes do Next
copia('assets');                // tudo de public/assets: imagens da marca e licenças das fontes (OFL)
// arquivos soltos na raiz do out/ (icon.png e afins), menos páginas e dados de navegação, que só entram pela lista ROTAS
for (const f of fs.readdirSync(OUT, { withFileTypes: true })) {
  if (f.isFile() && !f.name.startsWith('__next') && !/\.(html|txt)$/.test(f.name)) copia(f.name);
}
fs.writeFileSync(path.join(DESTINO, '.nojekyll'), '');

if (!rotasDeTeste) {
  fs.rmSync(path.join(DESTINO, 'design-system.html'), { force: true });
  const guias = fs.readdirSync(path.join(DESTINO, 'guias'), { withFileTypes: true })
    .filter((f) => f.isFile() && f.name.endsWith('.html'))
    .map((f) => `/guias/${f.name}`);
  const paginas = ROTAS.filter((r) => r !== '404').map((r) => r === 'index' ? '/' : `/${r}.html`);
  const urls = [...new Set([...paginas, ...guias])].sort().map((r) => `  <url><loc>${new URL(r, ORIGEM).href}</loc></url>`);
  fs.writeFileSync(path.join(DESTINO, 'sitemap.xml'), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n'));
  fs.writeFileSync(path.join(DESTINO, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${ORIGEM}/sitemap.xml\n`);
}
console.log(`juntar: ${rotas.length} rota(s) do Next no site publicado: ${rotas.join(', ')}.`);
