import { ArrowRightIcon } from "lucide-react"

import { BarraTopo } from "@/components/divine/BarraTopo"
import { CardCatalogo } from "@/components/divine/CardCatalogo"
import { CatalogoGuias } from "@/components/divine/CatalogoGuias"
import { Rodape } from "@/components/divine/Rodape"
import { HREF_CATALOGO, hrefPagina } from "@/components/divine/navegacao"
import { CardTitle } from "@/components/ui/card"
import { CATALOGO, type ItemCatalogo } from "@/conteudo/catalogo"
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados"
import { dataCurta, ultimaNovidade } from "../../site-astro/src/novidades"
import { guiaInfo, INICIO, TRILHA } from "../../site-astro/src/site"
import "./home.css"

export const metadata = metadadosPortal("/", undefined, INICIO.descricao)
export const viewport = viewportDivine

const porSlug = new Map(CATALOGO.map((item) => [item.slug, item]))
const trilha = TRILHA.flatMap((slug) => porSlug.get(slug) ?? [])
const arteNovidade = ultimaNovidade.mudancas.map(({ area }) => porSlug.get(area)).find(Boolean)?.arte ?? porSlug.get("endgame")!.arte

function ListaGuias({ guias }: { guias: readonly ItemCatalogo[] }) {
  return (
    <ul className="grid gap-3 min-[720px]:grid-cols-2 min-[900px]:grid-cols-3 min-[900px]:gap-4">
      {guias.map((item) => (
        <CardCatalogo
          key={item.slug}
          item={item}
          id={`slide-${item.slug}`}
          idTitulo={`card-${item.slug}`}
          editorial={guiaInfo(item.slug)}
        />
      ))}
    </ul>
  )
}

export default function Home() {
  return (
    <>
      <span id="inicio" />
      <BarraTopo aviso="ponto" />
      <main id="conteudo" tabIndex={-1}>
        <header id="carrossel-trilho" className="home-capa scroll-mt-24">
          <div className="home-capa-texto mx-auto max-w-page px-4 min-[900px]:px-8">
            <h1 className="home-capa-titulo font-bold tracking-titulo">
              Guias de <span className="whitespace-nowrap">Guild Wars 2</span>
            </h1>
            <p className="mt-3 max-w-[37ch] text-lead text-foreground">
              Do primeiro squad ao <span className="whitespace-nowrap">Challenge Mode,</span> com os guias da <span className="whitespace-nowrap">guilda DIVINE.</span>
            </p>
          </div>
        </header>
        <div className="mx-auto max-w-page px-4 pb-16 min-[900px]:px-8">
          <section aria-labelledby="novidade-destaque" className="mb-10 min-[900px]:mb-12">
            <a
              href={hrefPagina(`/novidades.html#${ultimaNovidade.id}`)}
              aria-labelledby="novidade-destaque novidade-acao"
              className="group grid overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:border-border-hover active:bg-fill-2 min-[720px]:grid-cols-[minmax(160px,23%)_minmax(0,1fr)]"
            >
              <div className="relative h-28 min-[720px]:h-full min-[720px]:min-h-40">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={arteNovidade.src} alt="" width={arteNovidade.largura} height={arteNovidade.altura} className="absolute inset-0 size-full object-cover" style={{ objectPosition: arteNovidade.foco }} />
              </div>
              <div className="grid gap-3 p-4 min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:items-center min-[900px]:gap-6 min-[900px]:p-5">
                <div className="min-w-0 max-w-prose">
                  <p className="text-caption font-medium text-primary-text">Novidades · <time dateTime={ultimaNovidade.data}>{dataCurta(ultimaNovidade.data)}</time></p>
                  <CardTitle id="novidade-destaque" as="h2" className="mt-2">{ultimaNovidade.titulo}</CardTitle>
                  <p className="mt-1 text-small text-muted-foreground">{ultimaNovidade.resumo}</p>
                </div>
                <span id="novidade-acao" className="inline-flex items-center gap-2 text-small font-medium text-primary-text group-hover:underline">
                  Ver o que mudou <ArrowRightIcon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                </span>
              </div>
            </a>
          </section>

          <section aria-labelledby="comece">
            <h2 id="comece" className="scroll-mt-20 text-heading font-semibold tracking-titulo min-[900px]:scroll-mt-24">Comece por aqui</h2>
            <p className="mt-2 mb-4 text-body text-pretty text-muted-foreground">Vai entrar no primeiro squad? Comece por Endgame, depois avance para Fractals e Raids.</p>
            <ListaGuias guias={trilha} />
          </section>

          <section aria-labelledby="mais-guias" className="mt-10 min-[900px]:mt-12">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="mais-guias" className="scroll-mt-24 text-heading font-semibold tracking-titulo">Todos os guias</h2>
              <a href={HREF_CATALOGO} className="inline-flex min-h-control items-center gap-2 text-small text-primary-text hover:underline">Ir para a lista <ArrowRightIcon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" /></a>
            </div>
            <CatalogoGuias itens={CATALOGO} slugsTrilha={TRILHA} />
          </section>
        </div>
      </main>
      <Rodape />
    </>
  )
}
