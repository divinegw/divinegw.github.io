import type { ItemCatalogo } from './catalogo';
import { normaliza } from '../lib/busca';
import { rotulosTaxonomia, valoresTaxonomia, type CampoClassificado, type TaxonomiaConteudo } from './taxonomia';

const rotulosCampos = { jogo: 'Jogo', categoria: 'Categoria', tipo: 'Tipo', nivel: 'Nível' };
const rotulosFiltros: typeof rotulosTaxonomia = {
  ...rotulosTaxonomia,
  nivel: { ...rotulosTaxonomia.nivel, iniciante: 'Para iniciantes', todos: 'Para qualquer nível' },
};
const campos = Object.keys(rotulosCampos) as CampoClassificado[];
const valoresPorCampo: { [Campo in CampoClassificado]: readonly TaxonomiaConteudo[Campo][] } = valoresTaxonomia;

export type ValorFiltro = NonNullable<TaxonomiaConteudo[CampoClassificado]>;
export type FiltrosCatalogo = Partial<Record<CampoClassificado, readonly ValorFiltro[]>>;
type EstadoCatalogo = { texto: string; filtros: FiltrosCatalogo };

function opcoesDoCampo<Campo extends CampoClassificado>(itens: readonly ItemCatalogo[], campo: Campo) {
  const presentes = new Set<TaxonomiaConteudo[Campo]>(itens.map(({ taxonomia }) => taxonomia[campo]));
  const rotulos: Record<NonNullable<TaxonomiaConteudo[Campo]>, string> = rotulosFiltros[campo];
  return valoresPorCampo[campo].flatMap((valor) => valor !== null && presentes.has(valor)
    ? [{ valor, rotulo: rotulos[valor] }]
    : []);
}

export function gruposDeFiltros(itens: readonly ItemCatalogo[]) {
  return campos.map((campo) => ({ campo, rotulo: rotulosCampos[campo], opcoes: opcoesDoCampo(itens, campo) }))
    .filter(({ campo, opcoes }) => opcoes.length > (campo === 'jogo' ? 1 : 0));
}

export function leEstadoCatalogo(
  parametros: Pick<URLSearchParams, 'get' | 'getAll'>,
  grupos: ReturnType<typeof gruposDeFiltros>,
): EstadoCatalogo {
  const filtros: FiltrosCatalogo = {};
  for (const { campo, opcoes } of grupos) {
    const valores = new Set(parametros.getAll(campo));
    const ativos = opcoes.filter(({ valor }) => valores.has(valor)).map(({ valor }) => valor);
    if (ativos.length) filtros[campo] = ativos;
  }
  return { texto: parametros.get('q')?.trim() ?? '', filtros };
}

export function gravaEstadoCatalogo(
  parametros: URLSearchParams,
  { texto, filtros }: EstadoCatalogo,
  grupos: ReturnType<typeof gruposDeFiltros>,
) {
  const atualizados = new URLSearchParams(parametros);
  atualizados.delete('q');
  for (const campo of campos) atualizados.delete(campo);
  if (texto.trim()) atualizados.set('q', texto.trim());
  for (const { campo, opcoes } of grupos) {
    for (const { valor } of opcoes) {
      if (filtros[campo]?.includes(valor)) atualizados.append(campo, valor);
    }
  }
  return atualizados;
}

function corresponde(campo: CampoClassificado, taxonomia: TaxonomiaConteudo, filtros: FiltrosCatalogo) {
  const selecionados = filtros[campo];
  const valor = taxonomia[campo];
  return !selecionados?.length || (valor !== null && selecionados.includes(valor));
}

export function filtrarCatalogo(itens: readonly ItemCatalogo[], filtros: FiltrosCatalogo) {
  return itens.filter(({ taxonomia }) => campos.every((campo) => corresponde(campo, taxonomia, filtros)));
}

export function cruzarCatalogo(
  itens: readonly ItemCatalogo[],
  filtrados: readonly ItemCatalogo[],
  paginas?: ReadonlySet<string>,
  consulta = '',
) {
  const resultados = paginas ? filtrados.filter(({ href }) => paginas.has(href)) : filtrados;
  if (resultados.length) {
    const texto = normaliza(consulta.trim());
    if (!paginas || !texto) return { resultados, vazio: null };
    const termos = texto.split(/\s+/);
    const porTitulo: ItemCatalogo[] = [];
    const porConteudo: ItemCatalogo[] = [];
    for (const item of resultados) {
      const titulo = normaliza(item.titulo);
      const lista = termos.every((termo) => titulo.includes(termo)) ? porTitulo : porConteudo;
      lista.push(item);
    }
    return { resultados: [...porTitulo, ...porConteudo], vazio: null };
  }
  if (!paginas || itens.some(({ href }) => paginas.has(href))) return { resultados, vazio: 'filtros' as const };
  return { resultados, vazio: filtrados.length ? 'busca' as const : 'ambos' as const };
}
