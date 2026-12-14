"use client"

import { BellIcon, XIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { hrefPagina } from "./navegacao"

const VISTA = "divine-novidade-vista"
const MOSTRADA = "divine-novidade-mostrada"
const VISITA_MS = 12 * 60 * 60 * 1000

export type ModoAviso = "balao" | "ponto" | "pagina"

interface Destaque {
  id: string
  titulo: string
  data: string
  dataCurta: string
  expira: number
  qtd: number
  icone?: string
}

function ler(chave: string) {
  try { return window.localStorage.getItem(chave) } catch { return null }
}

function gravar(chave: string, valor: string) {
  try { window.localStorage.setItem(chave, valor) } catch { /* armazenamento indisponível */ }
}

export function AvisoNovidades({ novidade, modo }: { novidade: Destaque; modo: ModoAviso }) {
  const marcador = useRef<HTMLSpanElement>(null)
  const balao = useRef<HTMLElement>(null)
  const acoes = useRef<(vista: boolean) => void>(() => {})
  const [posicao, setPosicao] = useState<{ esquerda: number; ponta: number } | null>(null)
  const { id, expira } = novidade

  useEffect(() => {
    const barra = marcador.current?.closest("header")
    if (!barra) return

    function sinal(pendente: boolean) {
      barra?.toggleAttribute("data-novidade-pendente", pendente)
      barra?.querySelectorAll("[data-sino]").forEach((link) => {
        link.setAttribute("aria-label", pendente ? "Novidades (há uma atualização que você ainda não viu)" : "Novidades")
      })
      barra?.querySelector("[data-sino-menu]")?.setAttribute("aria-label", pendente ? "Abrir menu (há uma novidade que você ainda não viu)" : "Abrir menu")
    }

    function alvo() {
      const seletores = matchMedia("(min-width: 900px)").matches ? "[data-sino]" : "[data-sino-menu]"
      return barra?.querySelector<HTMLElement>(seletores)
    }

    let aberto = false
    let vistoNestaPagina = false
    let timer: number | undefined

    function reposiciona() {
      const retangulo = alvo()?.getBoundingClientRect()
      if (!retangulo) return
      const centro = retangulo.left + retangulo.width / 2
      const margem = 16
      const largura = Math.min(352, document.documentElement.clientWidth - 2 * margem)
      const esquerda = Math.max(margem, Math.min(centro - largura / 2, document.documentElement.clientWidth - largura - margem))
      setPosicao({ esquerda, ponta: centro - esquerda })
    }

    function fecha(vista: boolean, restaura = true) {
      if (vista) {
        vistoNestaPagina = true
        gravar(VISTA, id)
        sinal(false)
      }
      if (!aberto) return
      aberto = false
      if (restaura && balao.current?.contains(document.activeElement)) alvo()?.focus()
      setPosicao(null)
      window.removeEventListener("resize", reposiciona)
      document.removeEventListener("keydown", aoPressionar)
    }

    function aoPressionar(evento: KeyboardEvent) {
      if (evento.key !== "Escape" || evento.defaultPrevented) return
      if (evento.target instanceof Element && evento.target.closest('dialog, [role="dialog"]')) return
      const foco = document.activeElement
      fecha(foco === alvo() || !!balao.current?.contains(foco))
    }

    function mostradaNestaVisita() {
      const [mostrada, quando] = (ler(MOSTRADA) ?? "").split("|")
      return mostrada === id && Date.now() - Number(quando) < VISITA_MS
    }

    function focoNoConteudo() {
      return document.activeElement?.matches(":focus-visible") && document.activeElement.closest("[data-foco-sem-aviso]")
    }

    function aoMudarFoco() {
      if (focoNoConteudo()) fecha(false)
    }

    function atualiza() {
      const pendente = !vistoNestaPagina && ler(VISTA) !== id
      sinal(pendente)
      window.clearTimeout(timer)
      if (!pendente) fecha(false)
      if (modo !== "balao" || !pendente || aberto || Date.now() > expira || mostradaNestaVisita()) return
      timer = window.setTimeout(() => {
        if (ler(VISTA) === id || mostradaNestaVisita() || Date.now() > expira || focoNoConteudo()) return
        gravar(MOSTRADA, `${id}|${Date.now()}`)
        aberto = true
        reposiciona()
        window.addEventListener("resize", reposiciona)
        document.addEventListener("keydown", aoPressionar)
      }, 1200)
    }

    function aoMudarStorage(evento: StorageEvent) {
      if (evento.key === VISTA || evento.key === MOSTRADA || evento.key === null) atualiza()
    }

    acoes.current = fecha
    if (modo === "pagina") {
      fecha(true)
    } else {
      atualiza()
      window.addEventListener("storage", aoMudarStorage)
      window.addEventListener("pageshow", atualiza)
      if (modo === "balao") document.addEventListener("focusin", aoMudarFoco)
    }
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("storage", aoMudarStorage)
      window.removeEventListener("pageshow", atualiza)
      window.removeEventListener("resize", reposiciona)
      document.removeEventListener("keydown", aoPressionar)
      document.removeEventListener("focusin", aoMudarFoco)
    }
  }, [id, expira, modo])

  return (
    <>
      <span ref={marcador} hidden />
      {modo === "balao" && (
        <>
          <p className="sr-only" aria-live="polite">{posicao && `Novidade: ${novidade.titulo}`}</p>
          {posicao && (
            <section
              ref={balao}
              id="aviso-novidade"
              aria-labelledby="aviso-novidade-titulo"
              className="absolute top-full mt-2 w-[calc(100%-2rem)] max-w-[22rem] rounded-lg border border-border bg-surface p-4 shadow-float"
              style={{ left: posicao.esquerda }}
            >
              <span
                aria-hidden="true"
                className="absolute -top-1.5 size-3 -translate-x-1/2 rotate-45 border-t border-l border-border bg-surface"
                style={{ left: posicao.ponta }}
              />
              <div className="mb-3 flex items-start gap-3">
                <span aria-hidden="true" className="mt-1 text-primary-text">
                  {novidade.icone ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={`/assets/institucional/icones/${novidade.icone}-44.webp`} alt="" width={22} height={22} />
                  ) : <BellIcon className="size-5" strokeWidth={1.75} />}
                </span>
                <div className="min-w-0 grow">
                  <p id="aviso-novidade-titulo" className="font-semibold">{novidade.titulo}</p>
                  <p className="mt-1 text-small text-muted-foreground">
                    <time dateTime={novidade.data}>{novidade.dataCurta}</time> · {novidade.qtd} {novidade.qtd === 1 ? "mudança" : "mudanças"}
                  </p>
                </div>
                <Button type="button" variant="ghost" size="icon" className="-mt-2 -mr-2" aria-label="Fechar aviso de novidade" onClick={() => acoes.current(true)}>
                  <XIcon strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild>
                  <a href={hrefPagina(`/novidades.html#${id}`)} onClick={() => acoes.current(true)}>Ver o que mudou</a>
                </Button>
                <Button type="button" variant="ghost" onClick={() => acoes.current(false)}>Depois</Button>
              </div>
            </section>
          )}
        </>
      )}
    </>
  )
}
