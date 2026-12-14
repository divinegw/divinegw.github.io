import { ArrowLeftIcon } from "lucide-react"

import { BarraTopo } from "@/components/divine/BarraTopo"
import { Rodape } from "@/components/divine/Rodape"
import { TopoArte } from "@/components/divine/TopoArte"
import { buttonVariants } from "@/components/ui/button-variants"
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados"

const titulo = "Página não encontrada"
// O Next já inclui robots=noindex na página gerada por not-found.
export const metadata = metadadosPortal("/404.html", titulo, "Esta página não existe. Volte para a lista de guias da guilda DIVINE.")
export const viewport = viewportDivine

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <BarraTopo />
      <main id="conteudo" tabIndex={-1} className="flex-1">
        <TopoArte arte="endgame" foco="52% 34%" />
        <div className="relative mx-auto -mt-18 max-w-page px-4 pb-16 min-[900px]:-mt-24 min-[900px]:px-8">
          <p className="dado mb-2 text-small text-primary-text">Erro 404</p>
          <h1 className="text-page font-bold tracking-titulo">{titulo}</h1>
          <p className="mt-4 max-w-[48ch] text-lead text-muted-foreground">Esse link se perdeu nas Mists. Use a busca para encontrar o assunto ou volte para a lista de guias.</p>
          <a href="/#comece" className={buttonVariants({ className: "mt-6" })}>
            <ArrowLeftIcon strokeWidth={1.75} aria-hidden="true" /> Ver todos os guias
          </a>
        </div>
      </main>
      <Rodape />
    </div>
  )
}
