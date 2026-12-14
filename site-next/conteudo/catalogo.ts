import manifesto from './gerado/catalogo.json';
import type { TaxonomiaMdx } from './taxonomia';

export interface ItemCatalogo {
  slug: string;
  titulo: string;
  descricao: string;
  href: string;
  taxonomia: TaxonomiaMdx;
  arte: { src: string; largura: number; altura: number; foco: string };
}

export const CATALOGO: readonly ItemCatalogo[] = manifesto as ItemCatalogo[];

// O manifesto já está na ordem das categorias da taxonomia.
export function proximoGuiaDoCatalogo(slug: string) {
  const indice = CATALOGO.findIndex((item) => item.slug === slug);
  const atual = CATALOGO[indice];
  if (!atual || atual.taxonomia.tipo !== 'guia') return undefined;

  return CATALOGO.slice(indice + 1).find(({ taxonomia }) =>
    taxonomia.tipo === 'guia' && taxonomia.jogo === atual.taxonomia.jogo);
}
