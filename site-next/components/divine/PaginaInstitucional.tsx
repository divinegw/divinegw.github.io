import type { ReactNode } from "react"

import { BarraTopo } from "./BarraTopo"
import { Rodape } from "./Rodape"
import { TopoArte } from "./TopoArte"

export function PaginaInstitucional({ atual, titulo, abertura, arte, foco, children }: {
  atual: "novidades" | "galeria" | "creditos"
  titulo: string
  abertura: string
  arte?: string
  foco?: string
  children: ReactNode
}) {
  return (
    <>
      <BarraTopo atual={atual} />
      <TopoArte arte={arte ?? "endgame"} foco={foco} pasta={arte ? "/assets/institucional" : undefined} />
      <main id="conteudo" tabIndex={-1} className="relative mx-auto -mt-28 max-w-page scroll-mt-20 px-4 pb-16 min-[900px]:-mt-32 min-[900px]:px-8">
        <header className="mb-10 max-w-prose min-[900px]:mb-12">
          <h1 className="text-page font-bold tracking-titulo">{titulo}</h1>
          <p className="mt-3 text-lead text-muted-foreground">{abertura}</p>
        </header>
        {children}
      </main>
      <Rodape atual={atual} />
    </>
  )
}
