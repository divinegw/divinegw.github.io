import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { problemasTaxonomia, rotuloMesRevisao, rotuloRevisao } from '../conteudo/taxonomia';
import remarkGuia from '../scripts/remark-guia.mjs';

const guia = { jogo: 'gw2', categoria: 'fractals', tipo: 'guia', nivel: 'todos', revisadoEm: '2026-11' };
const geral = { jogo: null, categoria: 'site', tipo: 'novidade', nivel: null, revisadoEm: '2026-12-12' };

function lerGuia(nome: string) {
  const fonte = readFileSync(new URL(`../../site-astro/src/content/guias/${nome}.mdx`, import.meta.url), 'utf8');
  const yaml = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fonte)?.[1];
  if (!yaml) throw new Error(`Frontmatter ausente em ${nome}.mdx`);
  const file = { data: {}, fail: (mensagem: string): never => { throw new Error(mensagem); } };
  remarkGuia()({ children: [{ type: 'yaml', value: yaml }] }, file);
  return file.data;
}

describe('taxonomia do conteúdo', () => {
  it('exibe a revisão com a precisão da data cadastrada', () => {
    expect(rotuloRevisao('2026-11')).toBe('nov. 2026');
    expect(rotuloRevisao('2026-11-28')).toBe('28/11/2026');
    expect(rotuloMesRevisao('2026-11')).toBe('NOV 2026');
    expect(rotuloMesRevisao('2026-11-28')).toBe('NOV 2026');
  });

  it('aceita GW3, uma revisão mensal, um dia bissexto e conteúdo geral', () => {
    expect(problemasTaxonomia({ ...guia, jogo: 'gw3' })).toEqual([]);
    expect(problemasTaxonomia({ ...guia, revisadoEm: '2028-02-29' })).toEqual([]);
    expect(problemasTaxonomia(geral)).toEqual([]);
    expect(problemasTaxonomia({ ...geral, tipo: 'ferramenta' })).toEqual([]);
  });

  it.each([
    [{ jogo: 'gw1' }, 'jogo'],
    [{ categoria: 'aleatoria' }, 'categoria'],
    [{ tipo: 'artigo' }, 'tipo'],
    [{ nivel: '80' }, 'nivel'],
    [{ revisadoEm: undefined }, 'revisadoEm'],
    [{ revisadoEm: '2026-13' }, 'revisadoEm'],
    [{ revisadoEm: '2026-02-29' }, 'revisadoEm'],
    [{ jogo: null }, 'jogo'],
    [{ categoria: 'site' }, 'categoria'],
    [{ nivel: null }, 'nivel'],
    [{ tipo: 'ferramenta' }, 'nivel'],
  ])('identifica o campo inválido em %j', (alteracao, campo) => {
    expect(problemasTaxonomia({ ...guia, ...alteracao })).toContainEqual(expect.objectContaining({ campo }));
  });

  it('rejeita uma novidade na coleção de guias e ferramentas', () => {
    expect(problemasTaxonomia(geral, 'mdx')).toContainEqual(expect.objectContaining({ campo: 'tipo' }));
  });

  it('reserva o cadastro de Novidades ao tipo novidade', () => {
    expect(problemasTaxonomia(geral, 'novidade')).toEqual([]);
    expect(problemasTaxonomia(guia, 'novidade')).toContainEqual(expect.objectContaining({ campo: 'tipo' }));
  });

  it.each([
    ['endgame', 'endgame', 'guia', 'iniciante'],
    ['fractals', 'fractals', 'guia', 'todos'],
    ['raids', 'raids', 'guia', 'todos'],
    ['dungeons', 'dungeons', 'guia', 'iniciante'],
    ['recursos-uteis', 'recursos', 'guia', 'todos'],
    ['cursores', 'recursos', 'ferramenta', null],
  ])('lê a classificação de %s pelo compilador de MDX', (nome, categoria, tipo, nivel) => {
    expect(lerGuia(nome)).toMatchObject({
      astro: { frontmatter: { taxonomia: { jogo: 'gw2', categoria, tipo, nivel, revisadoEm: expect.any(String) } } },
    });
  });
});
