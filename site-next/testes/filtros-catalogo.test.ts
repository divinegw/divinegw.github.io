import { describe, expect, it } from 'vitest';
import type { ItemCatalogo } from '../conteudo/catalogo';
import { cruzarCatalogo, filtrarCatalogo, gravaEstadoCatalogo, gruposDeFiltros, leEstadoCatalogo } from '../conteudo/filtros-catalogo';
import { buscaNoIndice, LIMITE_BUSCA, normaliza, preparaIndice } from '../lib/busca';

function item(slug: string, classificacao: Omit<ItemCatalogo['taxonomia'], 'revisadoEm'>): ItemCatalogo {
  return {
    slug, titulo: slug, descricao: 'Descrição do guia.', href: `/guias/${slug}.html`,
    arte: { src: '/capa.webp', largura: 640, altura: 360, foco: '50% 50%' },
    taxonomia: { ...classificacao, revisadoEm: '2026-12' },
  };
}

const guias = [
  item('raids', { jogo: 'gw2', categoria: 'raids', tipo: 'guia', nivel: 'todos' }),
  item('cursores', { jogo: 'gw2', categoria: 'recursos', tipo: 'ferramenta', nivel: null }),
  item('dungeons', { jogo: 'gw2', categoria: 'dungeons', tipo: 'guia', nivel: 'iniciante' }),
];

describe('filtros do catálogo', () => {
  it('oferece somente valores presentes nos itens, na ordem da taxonomia', () => {
    expect(gruposDeFiltros(guias).map(({ campo, opcoes }) => [campo, opcoes.map(({ valor }) => valor)])).toEqual([
      ['categoria', ['raids', 'dungeons', 'recursos']],
      ['tipo', ['guia', 'ferramenta']],
      ['nivel', ['iniciante', 'todos']],
    ]);

    const guiaGw3 = item('guia-gw3', { jogo: 'gw3', categoria: 'endgame', tipo: 'guia', nivel: 'iniciante' });
    const grupos = gruposDeFiltros([...guias, guiaGw3]);
    expect(grupos.find(({ campo }) => campo === 'jogo')?.opcoes.map(({ valor }) => valor)).toEqual(['gw2', 'gw3']);
    expect(gruposDeFiltros([])).toEqual([]);
  });

  it('combina opções do mesmo grupo e cruza grupos sem reordenar os resultados', () => {
    const categoria = ['dungeons', 'raids'] as const;
    expect(filtrarCatalogo(guias, { jogo: ['gw2'], categoria, tipo: ['guia'] })).toEqual([guias[0], guias[2]]);
    expect(filtrarCatalogo(guias, { jogo: ['gw2'], categoria, tipo: ['guia'], nivel: ['iniciante'] })).toEqual([guias[2]]);
    expect(filtrarCatalogo(guias, { tipo: ['ferramenta'] })).toEqual([guias[1]]);
  });

  it('restaura a busca e os filtros válidos de um endereço compartilhado', () => {
    const grupos = gruposDeFiltros(guias);
    const params = new URLSearchParams('categoria=dungeons&categoria=raids&categoria=dungeons&categoria=site&tipo=guia&nivel=raids&jogo=gw2&q=+Instalação+manual+');
    const estado = leEstadoCatalogo(params, grupos);

    expect(estado).toEqual({
      texto: 'Instalação manual',
      filtros: { categoria: ['raids', 'dungeons'], tipo: ['guia'] },
    });
    expect(leEstadoCatalogo(gravaEstadoCatalogo(params, estado, grupos), grupos)).toEqual(estado);
  });

  it('limpa busca e seleção de forma independente e preserva parâmetros externos', () => {
    const grupos = gruposDeFiltros(guias);
    const params = new URLSearchParams('origem=discord&q=raids&categoria=raids&tipo=guia');
    const estado = leEstadoCatalogo(params, grupos);

    expect(gravaEstadoCatalogo(params, { ...estado, texto: '' }, grupos).toString())
      .toBe('origem=discord&categoria=raids&tipo=guia');
    expect(gravaEstadoCatalogo(params, { ...estado, filtros: {} }, grupos).toString())
      .toBe('origem=discord&q=raids');
    expect(params.toString()).toBe('origem=discord&q=raids&categoria=raids&tipo=guia');
  });

  it('exclui itens sem nível quando uma opção de nível está ativa', () => {
    expect(filtrarCatalogo(guias, { nivel: ['todos'] })).toEqual([guias[0]]);
    expect(filtrarCatalogo(guias, { nivel: ['iniciante', 'todos'] })).toEqual([guias[0], guias[2]]);
    expect(filtrarCatalogo(guias, { tipo: ['ferramenta'], nivel: ['todos'] })).toEqual([]);
    expect(filtrarCatalogo(guias, {})).toEqual(guias);
    expect(filtrarCatalogo(guias, { tipo: [] })).toEqual(guias);
  });

  it('prioriza o título correspondente sem mudar a ordem dos demais itens', () => {
    const filtraPorTexto = new Set(guias.map(({ href }) => href));
    expect(cruzarCatalogo(guias, guias, filtraPorTexto, 'DUNGEONS').resultados).toEqual([
      guias[2], guias[0], guias[1],
    ]);
    expect(cruzarCatalogo(guias, guias, filtraPorTexto, 'um termo do conteúdo').resultados).toEqual(guias);
  });

  it('cruza todas as correspondências de seção com a taxonomia, antes do limite do painel', () => {
    const secoesRaids = Array.from({ length: LIMITE_BUSCA }, (_, i) => ({
      t: 'Vídeo', g: 'Raids', c: '', h: `/guias/raids.html#secao-${i + 1}`,
    }));
    const secaoDungeons = { t: 'Vídeo do path', g: 'Dungeons', c: '', h: '/guias/dungeons.html#video-do-path' };
    const indice = preparaIndice([secaoDungeons, ...secoesRaids]);
    const consulta = normaliza('VÍDEO');
    const busca = buscaNoIndice(indice, consulta);

    expect(busca.total).toBe(LIMITE_BUSCA + 1);
    expect(busca.itens.map(({ h }) => h)).toEqual(secoesRaids.map(({ h }) => h));
    expect(cruzarCatalogo(guias, guias, busca.paginas).resultados).toEqual([guias[0], guias[2]]);

    const filtrados = filtrarCatalogo(guias, { jogo: ['gw2'], categoria: ['dungeons'], tipo: ['guia'], nivel: ['iniciante'] });
    const buscaFiltrada = buscaNoIndice(indice, consulta, new Set(filtrados.map(({ href }) => href)));
    expect(buscaFiltrada.total).toBe(1);
    expect(buscaFiltrada.itens[0].h).toBe(secaoDungeons.h);
    expect(buscaFiltrada.paginas).toEqual(busca.paginas);
    expect(cruzarCatalogo(guias, filtrados, buscaFiltrada.paginas).resultados).toEqual([guias[2]]);
  });

  it('determina a causa do vazio e restaura resultados ao limpar a causa', () => {
    const cursores = filtrarCatalogo(guias, { tipo: ['ferramenta'] });
    const impossivel = filtrarCatalogo(guias, { tipo: ['guia'], categoria: ['recursos'] });
    const busca = new Set([guias[0].href]);

    expect(cruzarCatalogo(guias, cursores, new Set()).vazio).toBe('busca');
    expect(cruzarCatalogo(guias, cursores, busca).vazio).toBe('filtros');
    expect(cruzarCatalogo(guias, impossivel).vazio).toBe('filtros');
    expect(cruzarCatalogo(guias, impossivel, new Set()).vazio).toBe('ambos');
    expect(cruzarCatalogo(guias, cursores).resultados).toEqual(cursores);
    expect(cruzarCatalogo(guias, guias, busca).resultados).toEqual([guias[0]]);
  });
});
