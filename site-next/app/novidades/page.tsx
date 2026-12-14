import { ArrowRightIcon } from "lucide-react"

import { PaginaInstitucional } from "@/components/divine/PaginaInstitucional"
import { hrefPagina } from "@/components/divine/navegacao"
import { Badge } from "@/components/ui/badge"
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados"
import { GUIAS } from "@/conteudo/site"
import { dataCurta, expiraNovo, NOVIDADES, recente, ultimaNovidade, type TipoMudanca } from "../../../site-astro/src/novidades"
import { SeloRecente } from "./SeloRecente"

const descricao = "O que mudou nos guias da guilda DIVINE: conteúdo novo, atualizações e correções, da mais nova para a mais antiga."
export const metadata = metadadosPortal("/novidades.html", "Novidades", descricao)
export const viewport = viewportDivine

const areas = [...GUIAS, { guia: "site", nome: "Site" }]
const rotulos = {
  novo: ["Novo", "novos"],
  atualizado: ["Atualizado", "atualizados"],
  corrigido: ["Corrigido", "corrigidos"],
}
const tipos: TipoMudanca[] = ["novo", "atualizado", "corrigido"]

export default function Novidades() {
  return (
    <PaginaInstitucional
      atual="novidades"
      titulo="Novidades"
      abertura="Veja o que mudou nos guias e no site. Abra uma mudança para ir direto ao trecho."
      arte={ultimaNovidade.arte ? "novidades" : undefined}
      foco={ultimaNovidade.foco ?? "50% 40%"}
    >
      <ol role="list" className="relative max-w-[56rem] divide-y divide-border border-t border-border">
        {NOVIDADES.map((novidade) => (
          <li id={novidade.id} key={novidade.id} className="scroll-mt-24 py-8 min-[900px]:py-10">
            <article aria-labelledby={`titulo-${novidade.id}`} className="grid items-start gap-4 min-[900px]:grid-cols-[9rem_minmax(0,1fr)] min-[900px]:gap-8">
              <div className="flex flex-wrap items-center gap-2 min-[900px]:sticky min-[900px]:top-24 min-[900px]:flex-col min-[900px]:items-start">
                <time dateTime={novidade.data} className="dado text-small text-primary-text">{dataCurta(novidade.data)}</time>
                {recente(novidade) && <SeloRecente expira={Date.parse(expiraNovo(novidade))} />}
              </div>
              <div className="min-w-0">
                <h2 id={`titulo-${novidade.id}`} className="scroll-mt-24 text-heading font-semibold tracking-titulo">{novidade.titulo}</h2>
                <p className="mt-3 max-w-prose text-body text-muted-foreground">{novidade.resumo}</p>
                <ul aria-label="Mudanças por tipo" className="mt-4 flex flex-wrap gap-2">
                  {tipos.map((tipo) => {
                    const quantidade = novidade.mudancas.filter((m) => m.tipo === tipo).length
                    const [singular, plural] = rotulos[tipo]
                    return quantidade > 0 && (
                      <li key={tipo}><Badge variant={tipo === "novo" ? "ouro" : "default"}>{quantidade} {quantidade === 1 ? singular.toLowerCase() : plural}</Badge></li>
                    )
                  })}
                </ul>
                {areas.map(({ guia, nome }) => {
                  const mudancas = novidade.mudancas.filter((m) => m.area === guia)
                  if (!mudancas.length) return null
                  return (
                    <section key={guia} aria-labelledby={`${novidade.id}-${guia}`} className="mt-6">
                      <h3 id={`${novidade.id}-${guia}`} className="scroll-mt-24 pb-2 text-body font-semibold">{nome}</h3>
                      <ul className="divide-y divide-divider rounded-lg border border-border bg-surface">
                        {mudancas.map(({ tipo, texto, href }) => {
                          const linha = "grid min-h-control grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-3 min-[900px]:grid-cols-[6rem_minmax(0,1fr)_auto]"
                          const rotulo = <span className="col-span-2 text-caption text-muted-foreground min-[900px]:col-span-1">{rotulos[tipo][0]}</span>
                          return (
                            <li key={texto}>
                              {href ? (
                                <a href={hrefPagina(href)} className={`${linha} group/mudanca relative rounded-sm hover:bg-tint-hover focus-visible:z-10`}>
                                  {rotulo}
                                  <span className="group-hover/mudanca:underline">{texto}</span>
                                  <ArrowRightIcon aria-hidden="true" strokeWidth={1.75} className="size-4 text-primary-text" />
                                </a>
                              ) : (
                                <span className={linha}>{rotulo}<span className="col-span-2">{texto}</span></span>
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    </section>
                  )
                })}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </PaginaInstitucional>
  )
}
