import { access, mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { gerarCatalogo } from '../scripts/catalogo.mjs';

const slug = 'aaa-teste-catalogo';
const mdx = new URL(`../../site-astro/src/content/guias/${slug}.mdx`, import.meta.url);
const fixture = `---
title: Guia de teste
description: Item temporário para validar o catálogo.
arte: ../../assets/guias/endgame/arte.webp
taxonomia:
  jogo: gw2
  categoria: dungeons
  tipo: guia
  nivel: iniciante
  revisadoEm: '2026-12'
---

## Seção de teste
`;

it('descobre os MDX classificados, ordena o catálogo e remove o item quando o MDX sai', async () => {
  const pasta = await mkdtemp(join(tmpdir(), 'divine-catalogo-'));
  const saida = join(pasta, 'catalogo.json');
  const artes = join(pasta, 'artes');
  const opcoes = { saida, artes };
  const capaTeste = join(artes, `${slug}-640.webp`);
  const atuais = ['endgame', 'fractals', 'raids', 'dungeons', 'recursos-uteis', 'cursores'];

  try {
    const antes = await gerarCatalogo(opcoes);
    expect(antes.map((item) => item.slug).filter((id) => atuais.includes(id))).toEqual(atuais);
    for (const item of antes) {
      expect(item).toMatchObject({
        titulo: expect.any(String),
        descricao: expect.any(String),
        href: `/guias/${item.slug}.html`,
        taxonomia: {
          jogo: expect.toBeOneOf(['gw2', 'gw3', null]),
          categoria: expect.any(String),
          tipo: expect.toBeOneOf(['guia', 'ferramenta']),
          revisadoEm: expect.any(String),
        },
      });
      await access(join(artes, `${item.slug}-640.webp`));
    }
    const jsonAntes = await readFile(saida, 'utf8');

    await writeFile(mdx, fixture, { flag: 'wx' });
    try {
      const durante = await gerarCatalogo(opcoes);
      expect(durante).toHaveLength(antes.length + 1);
      expect(durante.find((item) => item.slug === slug)).toEqual({
        slug,
        titulo: 'Guia de teste',
        descricao: 'Item temporário para validar o catálogo.',
        href: `/guias/${slug}.html`,
        taxonomia: { jogo: 'gw2', categoria: 'dungeons', tipo: 'guia', nivel: 'iniciante', revisadoEm: '2026-12' },
        arte: { src: `/assets/catalogo/${slug}-640.webp`, largura: 640, altura: expect.any(Number), foco: '50% 40%' },
      });
      const slugs = durante.map((item) => item.slug);
      expect(slugs.indexOf(slug)).toBeLessThan(slugs.indexOf('dungeons'));
      await access(capaTeste);
    } finally {
      await unlink(mdx);
    }

    expect(await gerarCatalogo(opcoes)).toEqual(antes);
    expect(await readFile(saida, 'utf8')).toBe(jsonAntes);
    await expect(access(capaTeste)).rejects.toMatchObject({ code: 'ENOENT' });
  } finally {
    await rm(pasta, { recursive: true, force: true });
  }
}, 30_000);
