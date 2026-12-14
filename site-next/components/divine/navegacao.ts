import { GUIAS_NEXT } from "../../../site-astro/src/site"

const paginasNoNext = new Set(["/novidades", "/galeria", "/creditos", "/sorteio", ...Array.from(GUIAS_NEXT, (id) => `/guias/${id}`)])

// O Next serve estas páginas sem .html no desenvolvimento. A exportação usa os endereços públicos.
export function hrefPagina(href: string) {
  return process.env.NODE_ENV === "development"
    ? href.replace(/^([^?#]+)\.html(?=$|[?#])/, (url, caminho) => paginasNoNext.has(caminho) ? caminho : url)
    : href
}

// Links da barra do topo e do menu do celular.
export type PaginaAtual = "galeria" | "sorteio" | "novidades" | "creditos" | "catalogo"
export const HREF_CATALOGO = "/guias.html"

export const LINKS_BARRA: { id: PaginaAtual; rotulo: string; href: string }[] = [
  { id: "catalogo", rotulo: "Guias", href: HREF_CATALOGO },
  { id: "galeria", rotulo: "Galeria", href: hrefPagina("/galeria.html") },
  { id: "sorteio", rotulo: "Sorteio", href: hrefPagina("/sorteio.html") },
  { id: "novidades", rotulo: "Novidades", href: hrefPagina("/novidades.html") },
]

export const LINKS_SITE_CELULAR: { id: PaginaAtual; rotulo: string; href: string }[] = [
  { id: "galeria", rotulo: "Galeria", href: hrefPagina("/galeria.html") },
  { id: "sorteio", rotulo: "Sorteio", href: hrefPagina("/sorteio.html") },
  { id: "novidades", rotulo: "Novidades", href: hrefPagina("/novidades.html") },
  { id: "creditos", rotulo: "Créditos e licenças", href: hrefPagina("/creditos.html") },
]

export const ROTULO_DISCORD = "Discord da guilda DIVINE (abre em nova aba)"
