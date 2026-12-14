import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { valoresTaxonomia } from '../conteudo/taxonomia.ts';
import { lerFrontmatterGuia } from './remark-guia.mjs';

const raiz = resolve(import.meta.dirname, '..');
const pastaGuias = resolve(raiz, '../site-astro/src/content/guias');
const pastaArtes = join(raiz, 'public/assets/catalogo');
const manifesto = join(raiz, 'conteudo/gerado/catalogo.json');
const { categoria, tipo } = valoresTaxonomia;

function comparar(a, b) {
  return categoria.indexOf(a.taxonomia.categoria) - categoria.indexOf(b.taxonomia.categoria)
    || tipo.indexOf(a.taxonomia.tipo) - tipo.indexOf(b.taxonomia.tipo)
    || (a.slug < b.slug ? -1 : Number(a.slug > b.slug));
}

export async function gerarCatalogo({ artes = pastaArtes, saida = manifesto } = {}) {
  const guias = [];
  for (const arquivo of await readdir(pastaGuias, { withFileTypes: true })) {
    if (!arquivo.isFile() || arquivo.name.startsWith('.') || !arquivo.name.endsWith('.mdx')) continue;
    const caminho = join(pastaGuias, arquivo.name);
    try {
      const fonte = await readFile(caminho, 'utf8');
      const yaml = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)^---[ \t]*\r?$/m.exec(fonte);
      const { title, description, arte, foco, taxonomia, slug = arquivo.name.slice(0, -4) } =
        lerFrontmatterGuia(yaml?.index === 0 ? yaml[1] : undefined);
      if (typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        throw new Error('Use um slug em minúsculas, com letras sem acento, números e hífens.');
      }
      if (guias.some((guia) => guia.slug === slug)) throw new Error(`Slug repetido: ${slug}.`);
      guias.push({ slug, title, description, foco, taxonomia, origem: resolve(dirname(caminho), arte), caminho });
    } catch (erro) {
      throw new Error(`${caminho}: ${erro.message}`, { cause: erro });
    }
  }

  await mkdir(artes, { recursive: true });
  const catalogo = [];
  for (const { slug, title, description, foco, taxonomia, origem, caminho } of guias.sort(comparar)) {
    const nome = `${slug}-640.webp`;
    try {
      const { data, info } = await sharp(origem).resize({ width: 640, withoutEnlargement: true })
        .webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
      await writeFile(join(artes, nome), data);
      catalogo.push({
        slug, titulo: title, descricao: description, href: `/guias/${slug}.html`, taxonomia,
        arte: { src: `/assets/catalogo/${nome}`, largura: info.width, altura: info.height, foco },
      });
    } catch (erro) {
      throw new Error(`${caminho}: falha ao gerar a arte ${origem}: ${erro.message}`, { cause: erro });
    }
  }

  const usadas = new Set(catalogo.map(({ slug }) => `${slug}-640.webp`));
  for (const arquivo of await readdir(artes, { withFileTypes: true })) {
    if (arquivo.isFile() && arquivo.name.endsWith('-640.webp') && !usadas.has(arquivo.name)) {
      await unlink(join(artes, arquivo.name));
    }
  }
  await mkdir(dirname(saida), { recursive: true });
  const json = JSON.stringify(catalogo, null, 2) + '\n';
  if (json !== await readFile(saida, 'utf8').catch(() => null)) await writeFile(saida, json);
  return catalogo;
}

if (import.meta.main) {
  const catalogo = await gerarCatalogo();
  console.log(`Catálogo pronto (${catalogo.length} itens).`);
}
