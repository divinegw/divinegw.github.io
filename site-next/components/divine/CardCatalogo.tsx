import { ArrowRightIcon } from "lucide-react"

import { hrefPagina } from "@/components/divine/navegacao"
import { CardTitle } from "@/components/ui/card"
import type { ItemCatalogo } from "@/conteudo/catalogo"
import { rotuloRevisao, rotulosTaxonomia } from "@/conteudo/taxonomia"
import { cn } from "@/lib/utils"

export function CardCatalogo({ item, idTitulo, id, editorial, capaCompactaNoCelular }: {
  item: ItemCatalogo
  idTitulo: string
  id?: string
  editorial?: { nome: string; curto: string }
  capaCompactaNoCelular?: boolean
}) {
  const { slug, titulo, descricao, href, arte, taxonomia } = item
  const capaHorizontal = slug === "cursores"
  const capaHorizontalNoTablet = taxonomia.categoria === "recursos"
  const tipo = rotulosTaxonomia.tipo[taxonomia.tipo]
  const nivel = taxonomia.nivel && rotulosTaxonomia.nivel[taxonomia.nivel]
  const tituloVisivel = editorial?.nome ?? titulo

  return (
    <li id={id} className="min-w-0 scroll-mt-24">
      <div
        className={cn(
          "relative h-full overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-border-hover active:bg-fill-2",
          capaHorizontal
            ? "flex flex-col"
            : "grid grid-cols-[clamp(4.5rem,25vw,7.25rem)_minmax(0,1fr)] min-[900px]:flex min-[900px]:flex-col",
          capaHorizontalNoTablet && "min-[720px]:flex min-[720px]:flex-col",
        )}
      >
        <div className={cn(
          "relative min-h-24 min-[900px]:aspect-[2.3] min-[900px]:min-h-0",
          capaHorizontal && "aspect-[2.3]",
          capaHorizontal && capaCompactaNoCelular && "max-[719px]:aspect-[3.4]",
          capaHorizontalNoTablet && "min-[720px]:aspect-[2.3] min-[720px]:min-h-0",
        )}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={arte.src}
            alt=""
            width={arte.largura}
            height={arte.altura}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover"
            style={{ objectPosition: arte.foco }}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1 p-3 min-[900px]:p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <CardTitle id={idTitulo} className="scroll-mt-24 text-lead min-[900px]:text-title">
              <a
                href={hrefPagina(href)}
                aria-describedby={`${idTitulo}-classificacao`}
                className="scroll-mt-24 rounded-sm after:absolute after:inset-0 after:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {tituloVisivel}
              </a>
            </CardTitle>
            <ArrowRightIcon className="size-4 text-primary-text" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <p className="text-small text-muted-foreground">{editorial?.curto ?? descricao}</p>
          <div id={`${idTitulo}-classificacao`} className="mt-auto pt-2 text-caption">
            <p className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-muted-foreground">{nivel ?? tipo}</span>
              <span className="ml-auto text-primary-text">
                <span className="sr-only">Revisado em </span>
                <time dateTime={taxonomia.revisadoEm}>{rotuloRevisao(taxonomia.revisadoEm.slice(0, 7))}</time>
              </span>
            </p>
          </div>
        </div>
      </div>
    </li>
  )
}
