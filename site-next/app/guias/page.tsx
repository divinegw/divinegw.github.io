import { BarraTopo } from "@/components/divine/BarraTopo"
import { CatalogoComFiltros } from "@/components/divine/CatalogoComFiltros"
import { Rodape } from "@/components/divine/Rodape"
import { HREF_CATALOGO } from "@/components/divine/navegacao"
import { CATALOGO } from "@/conteudo/catalogo"
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados"

export const metadata = metadadosPortal(HREF_CATALOGO, "Explorar guias", "Busque nos guias de Guild Wars 2 e filtre por categoria, tipo ou nível.")
export const viewport = viewportDivine

export default function ExplorarGuias() {
  return (
    <>
      <span id="inicio" />
      <BarraTopo atual="catalogo" aviso="ponto" />
      <main id="conteudo" tabIndex={-1} className="mx-auto max-w-page scroll-mt-20 px-4 py-10 min-[900px]:px-8 min-[900px]:py-12">
        <header className="mb-6 max-w-prose">
          <h1 className="text-page font-bold tracking-titulo">Explorar guias</h1>
          <p className="mt-3 text-body text-pretty text-muted-foreground">Encontre guias e ferramentas pelo nome ou por um termo do jogo.</p>
        </header>
        <CatalogoComFiltros itens={CATALOGO} />
      </main>
      <Rodape />
    </>
  )
}
