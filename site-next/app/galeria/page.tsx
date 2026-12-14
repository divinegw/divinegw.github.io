import { DownloadIcon } from "lucide-react"

import { PaginaInstitucional } from "@/components/divine/PaginaInstitucional"
import { hrefPagina } from "@/components/divine/navegacao"
import { Button } from "@/components/ui/button"
import { ARTES, GALERIA } from "@/conteudo/galeria"
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados"
import { GUIAS } from "@/conteudo/site"
import { VisorGaleria } from "./VisorGaleria"

const descricao = `As artes dos guias da guilda DIVINE como wallpapers de Guild Wars 2, para baixar em alta resolução (${GALERIA.largura} px).`
export const metadata = metadadosPortal("/galeria.html", "Galeria", descricao)
export const viewport = viewportDivine

const TAMANHO_GRADE = "(min-width: 1120px) 340px, (min-width: 900px) calc((100vw - 112px) / 3), (min-width: 640px) calc((100vw - 48px) / 2), calc(100vw - 32px)"
const imagem = (arquivo: string, largura: number) => `/assets/institucional/galeria/${arquivo}-${largura}.webp`
const srcSet = (arquivo: string, larguras: number[]) => larguras.map((w) => `${imagem(arquivo, w)} ${w}w`).join(", ")

const grupos = GUIAS.map(({ guia, nome }) => ({
  guia, nome, artes: ARTES.filter((arte) => arte.guia === guia),
})).filter((grupo) => grupo.artes.length > 0)

const quadros = grupos.flatMap(({ nome, artes }) => artes.map((arte) => ({
  titulo: arte.titulo,
  detalhe: arte.detalhe,
  guia: nome,
  guiaHref: hrefPagina(`/guias/${arte.guia}.html${arte.ancora ? `#${arte.ancora}` : ""}`),
  png: `${GALERIA.release}${arte.arquivo}.png`,
  grande: imagem(arte.arquivo, 2400),
  srcSet: srcSet(arte.arquivo, [1200, 2400]),
})))
const posicoes = new Map(grupos.flatMap(({ artes }) => artes).map((arte, i) => [arte.arquivo, i]))

export default function Galeria() {
  return (
    <PaginaInstitucional
      atual="galeria"
      titulo="Galeria"
      abertura={`Abra as artes dos guias em tela cheia e baixe seus wallpapers em PNG de ${GALERIA.largura} px.`}
      arte="galeria"
      foco="50% 30%"
    >
      <VisorGaleria quadros={quadros} larguraPng={GALERIA.largura}>
        <div className="space-y-12">
          {grupos.map(({ guia, nome, artes }) => (
            <section key={guia} aria-labelledby={`galeria-${guia}`}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-divider pb-3">
                <h2 id={`galeria-${guia}`} className="scroll-mt-24 text-heading font-semibold tracking-titulo">{nome}</h2>
                <span className="text-small text-muted-foreground">{artes.length} {artes.length === 1 ? "arte" : "artes"}</span>
              </div>
              <ul role="list" className="grid gap-4 min-[640px]:grid-cols-2 min-[900px]:grid-cols-3">
                {artes.map((arte) => {
                  const indice = posicoes.get(arte.arquivo)!
                  const quadro = quadros[indice]
                  return (
                    <li key={arte.arquivo}>
                      <figure className="h-full rounded-lg border border-border bg-surface">
                        <a
                          href={quadro.grande}
                          aria-label={`Ver ${arte.titulo} em tela cheia`}
                          data-galeria={indice}
                          className="block rounded-t-lg focus-visible:relative focus-visible:z-10"
                        >
                          {/* O HTML aponta para as versões WebP geradas no build estático. */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imagem(arte.arquivo, 760)}
                            srcSet={srcSet(arte.arquivo, [380, 760, 1200])}
                            sizes={TAMANHO_GRADE}
                            width={760}
                            height={380}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="aspect-[2/1] w-full rounded-t-lg object-cover"
                          />
                        </a>
                        <figcaption className="flex items-center justify-between gap-2 px-3 py-2">
                          <div className="min-w-0">
                            <p className="font-semibold">{arte.titulo}</p>
                            {arte.detalhe && <p className="text-small text-muted-foreground">{arte.detalhe}</p>}
                          </div>
                          <Button asChild variant="ghost" size="icon">
                            <a href={quadro.png} aria-label={`Baixar ${arte.titulo} em PNG de ${GALERIA.largura} px`}>
                              <DownloadIcon strokeWidth={1.75} aria-hidden="true" />
                            </a>
                          </Button>
                        </figcaption>
                      </figure>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </VisorGaleria>
    </PaginaInstitucional>
  )
}
