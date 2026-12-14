import { ArrowUpRightIcon } from "lucide-react"
import type { ReactNode } from "react"

import { PaginaInstitucional } from "@/components/divine/PaginaInstitucional"
import { arquivoWiki, CANAIS, CAPTURAS_WIKI, CONSULTA, ICONES_TERCEIROS, OUTRAS_WIKI } from "@/conteudo/creditos"
import { metadadosPortal, viewportDivine } from "@/conteudo/metadados"
import { AVISO } from "@/conteudo/site"

const descricao = "De onde vêm as artes, ícones, fontes e vídeos do site da guilda DIVINE, e sob qual licença cada um é usado."
export const metadata = metadadosPortal("/creditos.html", "Créditos", descricao)
export const viewport = viewportDivine

const secoes = [
  ["jogo", "Guild Wars 2"], ["imagens", "Imagens"], ["icones", "Ícones"], ["fontes", "Fontes"],
  ["videos", "Vídeos"], ["consulta", "Sites consultados"], ["guilda", "Feito pela guilda"],
] as const
const link = "rounded-sm text-primary-text underline decoration-primary-border underline-offset-4 hover:decoration-current"
const colunas = "grid gap-x-5 gap-y-2 sm:grid-cols-2"
const aviso = "rounded-md border border-border bg-surface px-4 py-3 text-small text-muted-foreground"

function Externo({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className={link} href={href} target="_blank" rel="noopener">
      {children}<ArrowUpRightIcon className="ml-0.5 inline size-3.5 align-text-top" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}

function Secao({ indice, children }: { indice: number; children: ReactNode }) {
  const [id, nome] = secoes[indice]
  return (
    <section id={id} aria-labelledby={`creditos-${id}`} className="scroll-mt-24 space-y-4 border-t border-divider pt-6">
      <h2 id={`creditos-${id}`} className="text-heading font-semibold tracking-titulo text-foreground">{nome}</h2>
      {children}
    </section>
  )
}

export default function Creditos() {
  return (
    <PaginaInstitucional
      atual="creditos"
      titulo="Créditos e licenças"
      abertura="De onde vem cada arte, ícone, fonte e vídeo deste site, e sob qual licença cada um é usado."
      arte="creditos"
      foco="50% 40%"
    >
      <div className="grid items-start gap-8 min-[900px]:grid-cols-[14rem_minmax(0,1fr)] min-[900px]:gap-10">
        <nav aria-label="Nesta página" className="rounded-lg border border-border bg-surface p-2 min-[900px]:sticky min-[900px]:top-24">
          <ul className="grid gap-1 min-[900px]:grid-cols-1 min-[440px]:grid-cols-2">
            {secoes.map(([id, nome]) => (
              <li key={id}>
                <a href={`#${id}`} className="flex min-h-control items-center rounded-md px-3 text-small font-medium hover:bg-tint-hover">{nome}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-prose space-y-9 text-prose text-muted-foreground">
          <Secao indice={0}>
            <p>Este é um site de fã, feito pela guilda DIVINE sem fins comerciais e sem vínculo com a ArenaNet nem com a NCSOFT.</p>
            <p>As artes, ícones, capturas de tela, nomes e textos do jogo pertencem à ArenaNet e são usados conforme a política de conteúdo para fãs dela, os <Externo href="https://www.arena.net/en/legal/content-terms-of-use">Content Terms of Use</Externo>.</p>
            <p className={aviso} lang="en">{AVISO.arenanet}</p>
          </Secao>
          <Secao indice={1}>
            <p>As ilustrações em estilo pôster (topo dos guias, cards e banners de Raids, Fractals e Dungeons, arte da Introdução do Endgame e o Challenge Mote) foram geradas pela guilda no Canva. Cada uma parte de uma arte, tela de carregamento ou captura da ArenaNet, ou de um print tirado no jogo pela guilda ou por outros jogadores da comunidade, e só muda o estilo, dentro dos Content Terms of Use. A base da arte de Sabetha the Saboteur (Wing 1) é uma cena do vídeo <Externo href="https://www.youtube.com/watch?v=UFghWFLj3IY">Sabetha the Saboteur, do canal itsBuildTV</Externo>. Algumas imagens foram ampliadas com o <Externo href="https://upscayl.org/">Upscayl</Externo> (modelo 4xNomos8kSC).</p>
            <p>As artes dos cards de Fractals partem das capturas que editores da <Externo href="https://wiki.guildwars2.com/">Guild Wars 2 Wiki</Externo> tiraram no jogo e publicaram lá como imagens da ArenaNet.</p>
            <ul className={colunas}>
              {CAPTURAS_WIKI.map((c) => <li key={c.arquivo}><Externo href={arquivoWiki(c.arquivo)}>{c.fractal}</Externo></li>)}
            </ul>
            <p>Outros arquivos da Wiki usados como base ou como captura.</p>
            <ul className="space-y-2">
              {OUTRAS_WIKI.map((c) => <li key={c.arquivo}><strong className="text-foreground">{c.uso}</strong> · <Externo href={arquivoWiki(c.arquivo)}>{c.nome}</Externo>.</li>)}
            </ul>
            <p>Os prints da interface do jogo e do ArcDPS no guia de Endgame (Golem, Defiance Bar, janelas do ArcDPS, LFG) e o de Achievements de Dungeons foram tirados pela guilda.</p>
          </Secao>
          <Secao indice={2}>
            <p>Os ícones de boons, conditions, atributos, Mastery, modos de dificuldade e itens são do jogo (ArenaNet), copiados da Guild Wars 2 Wiki.</p>
            <p>Três ícones usados pela guilda na página inicial vieram do <Externo href="https://www.flaticon.com/">Flaticon</Externo> e foram pintados de branco.</p>
            <ul className="space-y-2">
              {ICONES_TERCEIROS.map((i) => <li key={i.url}><strong className="text-foreground">{i.onde}</strong> · ícone <Externo href={i.url}>{i.nome}</Externo>, de <Externo href={i.autorUrl}>{i.autor}</Externo>, no Flaticon.</li>)}
            </ul>
            <p>Os demais ícones de linha são do <Externo href="https://lucide.dev/">Lucide</Externo>, sob a <Externo href="https://lucide.dev/license">licença ISC</Externo>.</p>
            <p className={aviso} lang="en">Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022. Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.</p>
            <p>O ícone do Discord vem do <Externo href="https://simpleicons.org/">Simple Icons</Externo> (CC0). Discord é marca da Discord Inc., e o ícone aparece só para levar ao servidor da guilda, como pedem as <Externo href="https://discord.com/branding">regras de marca do Discord</Externo>. GitHub é marca da GitHub, Inc.</p>
          </Secao>
          <Secao indice={3}>
            <p>As fontes do site usam a SIL Open Font License 1.1.</p>
            <ul className="space-y-2">
              <li><strong className="text-foreground">Inter</strong>, de The Inter Project Authors. <a className={link} href="/assets/fonts/LICENSE-inter.txt">Licença da Inter</a>.</li>
              <li><strong className="text-foreground">JetBrains Mono</strong>, de The JetBrains Mono Project Authors. <a className={link} href="/assets/fonts/LICENSE-jetbrains-mono.txt">Licença da JetBrains Mono</a>.</li>
              <li><strong className="text-foreground">Mona Sans</strong>, do GitHub (<Externo href="https://github.com/github/mona-sans">github/mona-sans</Externo>). <a className={link} href="/assets/fonts/LICENSE-mona-sans.txt">Licença da Mona Sans</a>.</li>
              <li><strong className="text-foreground">Geist Mono</strong>, da Vercel (<Externo href="https://github.com/vercel/geist-font">vercel/geist-font</Externo>). <a className={link} href="/assets/fonts/LICENSE-geist-mono.txt">Licença da Geist Mono</a>.</li>
            </ul>
          </Secao>
          <Secao indice={4}>
            <p>Os botões “Vídeo” dos guias abrem vídeos no YouTube. Obrigado aos canais que fizeram esses vídeos.</p>
            <ul className={colunas}>
              {CANAIS.map((c) => <li key={c.url}><Externo href={c.url}>{c.nome}</Externo></li>)}
            </ul>
          </Secao>
          <Secao indice={5}>
            <p>Os guias foram escritos pela guilda, em português, com base no jogo e nestes sites. Os botões “Guia” e “Wiki” levam até eles.</p>
            <ul className={colunas}>
              {CONSULTA.map((s) => <li key={s.url}><Externo href={s.url}>{s.nome}</Externo></li>)}
            </ul>
          </Secao>
          <Secao indice={6}>
            <ul className="space-y-2">
              <li><strong className="text-foreground">Logo e emblema DIVINE</strong> · Zyanore.</li>
              <li><strong className="text-foreground">Divine Prisma</strong> · Zyanore. Os desenhos estão sob a <Externo href="https://creativecommons.org/licenses/by-nc/4.0/deed.pt-br">CC BY-NC 4.0</Externo>, e os scripts sob a licença MIT (<Externo href="https://github.com/divinegw/divine-prisma">repositório</Externo>).</li>
              <li><strong className="text-foreground">Configuração do Zyanore para o ArcDPS</strong> (download no guia de Endgame) · mistura os perfis Areki e Delta do <Externo href="https://github.com/DeltaRaidcore/ArcDPS-Styles">ArcDPS-Styles</Externo>. O zip traz a fonte Exo, de The Exo Project Authors, sob a SIL Open Font License 1.1, com o texto da licença.</li>
              <li><strong className="text-foreground">Textos dos guias</strong> · membros da guilda DIVINE (o autor de cada guia aparece no topo dele).</li>
            </ul>
          </Secao>
        </div>
      </div>
    </PaginaInstitucional>
  )
}
