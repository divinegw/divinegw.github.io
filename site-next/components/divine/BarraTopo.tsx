import { List } from "lucide-react"
import { DiscordIcon } from "@/components/divine/icones-marca"

import { Button } from "@/components/ui/button"
import { SITE } from "@/conteudo/site"
import { dataCurta, expiraNovo, ultimaNovidade } from "../../../site-astro/src/novidades"
import { AvisoNovidades, type ModoAviso } from "./AvisoNovidades"
import { BuscaGuias } from "./BuscaGuias"
import { Logo } from "./Logo"
import { MenuCelular } from "./MenuCelular"
import { LINKS_BARRA, ROTULO_DISCORD, type PaginaAtual } from "./navegacao"

// Barra presa no topo: 56 px no celular, 64 no computador (a partir de 900 px).
//   atual: página aberta (marca o item com aria-current="page")
//   guiaAtual: slug do guia aberto; destaca a seção "Guias" e identifica o guia no menu do celular
export function BarraTopo({ atual, guiaAtual, aviso = "balao", sumarioMovel }: {
  atual?: PaginaAtual
  guiaAtual?: string
  aviso?: ModoAviso
  sumarioMovel?: string
}) {
  const { id, data, titulo, icone, mudancas } = ultimaNovidade
  return (
    <header className="group/barra sticky top-0 z-40 border-b border-divider bg-background/88 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-page items-center gap-4 px-4 min-[900px]:h-16 min-[900px]:px-8">
        <a
          href="/"
          aria-label={`Manual da ${SITE.nome}: início`}
          className="inline-flex h-control items-center rounded-sm"
        >
          <Logo altura={24} />
        </a>

        <nav aria-label="Navegação do site" className="ml-4 hidden min-[900px]:block">
          <ul className="flex items-center gap-1">
            {LINKS_BARRA.map((l) => (
              <li key={l.id}>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="pointer-coarse:min-h-control data-[atual]:bg-tint-selected data-[atual]:text-primary-text hover:data-[atual]:bg-tint-selected!"
                >
                  <a
                    href={l.href}
                    data-sino={l.id === "novidades" ? "" : undefined}
                    aria-current={l.id === atual ? "page" : undefined}
                    data-atual={l.id === atual || (l.id === "catalogo" && guiaAtual) ? "" : undefined}
                  >
                    {l.rotulo}
                    {l.id === "novidades" && <span aria-hidden="true" className="absolute top-1 right-1 hidden size-1.5 rounded-full bg-primary group-data-[novidade-pendente]/barra:block" />}
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {sumarioMovel && (
            <Button variant="ghost" className="guia-atalho-sumario px-2 text-small" popoverTarget={sumarioMovel} aria-label="Neste guia">
              <List className="min-[350px]:hidden" strokeWidth={1.75} aria-hidden="true" />
              <span className="max-[349px]:sr-only">Neste guia</span>
            </Button>
          )}
          <BuscaGuias />
          <Button asChild variant="secondary" size="sm" className="hidden pointer-coarse:min-h-control min-[900px]:inline-flex">
            <a href={SITE.discord} target="_blank" rel="noopener" aria-label={ROTULO_DISCORD}>
              <DiscordIcon />
              Discord
            </a>
          </Button>
          <MenuCelular atual={atual} guiaAtual={guiaAtual} />
        </div>
      </div>
      <AvisoNovidades
        modo={atual === "novidades" ? "pagina" : aviso}
        novidade={{ id, data, titulo, icone, qtd: mudancas.length, dataCurta: dataCurta(data), expira: Date.parse(expiraNovo(ultimaNovidade)) }}
      />
    </header>
  )
}
