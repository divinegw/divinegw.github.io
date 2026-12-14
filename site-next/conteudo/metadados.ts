import type { Metadata, Viewport } from "next"

const nomeNaAba = "Guild DIVINE"
const comunidade = "Comunidade Brasileira de Guild Wars"
const imagem = { url: "/assets/og/endgame.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "Arte de Guild Wars 2" }

export const viewportDivine: Viewport = { themeColor: "#0b0b0c" }

export function metadadosPortal(caminho: string, titulo: string | undefined, descricao: string): Metadata {
  const tituloCompartilhamento = titulo ?? "Guilda DIVINE: guias de Guild Wars 2"

  return {
    title: { absolute: titulo ? `${titulo} - ${nomeNaAba}, ${comunidade}` : `${nomeNaAba} - ${comunidade}` },
    description: descricao,
    alternates: { canonical: caminho },
    openGraph: {
      type: "website", siteName: "Guilda DIVINE", locale: "pt_BR", url: caminho,
      title: tituloCompartilhamento, description: descricao, images: [imagem],
    },
    twitter: {
      card: "summary_large_image", title: tituloCompartilhamento, description: descricao,
      images: [{ url: imagem.url, alt: imagem.alt }],
    },
  }
}
