import { copyFile, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { parse } from 'yaml';
import { GUIAS_NEXT } from '../../site-astro/src/site.ts';
import { EFEITOS } from '../../site-astro/src/lib/efeitos.ts';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const astro = join(raiz, '..', 'site-astro', 'src');
const assets = join(astro, 'assets');
const destino = join(raiz, 'public', 'assets', 'guias');
const semPrefixo = (arquivo) => arquivo.replace(/^\.\.\/\.\.\/assets\/guias\//, '');
const capas = new Map();
const referencias = new Set();
const usados = new Set(['challenge-mode', ...Object.keys(EFEITOS)]);
for (const guia of GUIAS_NEXT) {
  const conteudo = await readFile(join(astro, 'content', 'guias', `${guia}.mdx`), 'utf8');
  const { arte } = parse(conteudo.split(/^---\s*$/m)[1]);
  const capa = semPrefixo(arte);
  capas.set(capa, guia);
  referencias.add(capa);
  for (const [, arquivo] of conteudo.matchAll(/\b(?:arte|imagem)="([^"]+)"/g)) referencias.add(semPrefixo(arquivo));
  for (const [, arquivo] of conteudo.matchAll(/!\[[^\]]*\]\((\.\.\/\.\.\/assets\/guias\/[^\s)]+)/g)) referencias.add(semPrefixo(arquivo));
  for (const [, nome] of conteudo.matchAll(/\bicone="([^"]+)"/g)) usados.add(nome);
}
const modificado = (await stat(fileURLToPath(import.meta.url))).mtimeMs;

async function gera(origem, saida, gravar) {
  const atual = await stat(saida).catch(() => null);
  if (atual && atual.mtimeMs >= Math.max(modificado, (await stat(origem)).mtimeMs)) return;
  await mkdir(dirname(saida), { recursive: true });
  await gravar(origem, saida);
}

const imagens = {};
for (const referencia of referencias) {
  const origem = join(assets, 'guias', referencia);
  const { width, height } = await sharp(origem).metadata();
  // As prévias do Prisma demonstram tamanhos e contornos do cursor no PNG original.
  if (/^cursores\/previa-[a-z]+\.png$/.test(referencia)) {
    await gera(origem, join(destino, referencia), copyFile);
    imagens[referencia] = { src: `/assets/guias/${referencia}`, width, height };
    continue;
  }
  const capa = capas.has(referencia);
  const alvo = capa ? [400, 800, 1280, 1600] : [400, 800, 1280];
  const larguras = [...new Set(alvo.map((w) => Math.min(w, width)))];
  const nome = (w) => referencia.replace(/\.[^.]+$/, `-${w}.webp`);
  for (const w of larguras) {
    await gera(origem, join(destino, nome(w)), (de, para) =>
      sharp(de).resize({ width: w }).webp({ quality: capa ? 74 : 80 }).toFile(para));
  }
  const principal = larguras.at(-1);
  imagens[referencia] = {
    src: `/assets/guias/${nome(principal)}`,
    width: principal,
    height: Math.round(height * principal / width),
    srcSet: larguras.map((w) => `/assets/guias/${nome(w)} ${w}w`).join(', '),
  };
}

const icones = {};
const arquivos = await readdir(join(assets, 'icones'));
for (const nome of usados) {
  const arquivo = arquivos.find((candidato) => ['.png', '.webp', '.jpg'].some((ext) => candidato === nome + ext));
  if (!arquivo) continue; // Os outros nomes usam Lucide.
  await gera(join(assets, 'icones', arquivo), join(destino, 'icones', arquivo), copyFile);
  icones[nome] = `/assets/guias/icones/${arquivo}`;
}

for (const [capa, guia] of capas) {
  await gera(join(assets, 'guias', capa), join(raiz, 'public', 'assets', 'og', `${guia}.jpg`),
    (de, para) => sharp(de).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile(para));
}

const manifesto = JSON.stringify({ imagens, icones }, null, 2) + '\n';
const pastaDados = join(raiz, 'conteudo', 'gerado');
const arquivoDados = join(pastaDados, 'imagens-guias.json');
await mkdir(pastaDados, { recursive: true });
if (manifesto !== await readFile(arquivoDados, 'utf8').catch(() => null)) await writeFile(arquivoDados, manifesto);
console.log(`Imagens dos guias prontas (${referencias.size} imagens).`);

// O Astro mantém o ZIP original enquanto os dois sites compartilham o guia.
const zipArcDps = 'downloads/arcdps-zyanore.zip';
await gera(join(raiz, '..', 'site-astro', 'public', zipArcDps), join(raiz, 'public', zipArcDps), copyFile);
