"use client"

import { SearchIcon, XIcon } from "lucide-react"
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"
import { LIMITE_BUSCA, normaliza, type ItemBusca } from "@/lib/busca"
import { cn } from "@/lib/utils"
import { useEstadoBusca } from "./BuscaEstado"
import { CampoBuscaGuias } from "./CampoBuscaGuias"
import { hrefPagina } from "./navegacao"

function TituloResultado({ texto, consulta }: { texto: string; consulta: string }) {
  const inicio = normaliza(texto).indexOf(consulta)
  if (inicio < 0) return texto
  const fim = inicio + consulta.length

  return <>{texto.slice(0, inicio)}<mark className="bg-transparent text-primary-text">{texto.slice(inicio, fim)}</mark>{texto.slice(fim)}</>
}

function contextoResultado(item: ItemBusca) {
  const escala = item.escalaConsultada
  if (escala?.modo === "cm") return `Escala ${escala.numero} · Challenge Mode`
  if (escala?.modo === "sem-cm") return `Sem Challenge Mode na escala ${escala.numero}`
  if (escala) return `Escala ${escala.numero}`
  return item.h.includes("#") ? [item.g, item.c].filter(Boolean).join(" · ") : "Guia completo"
}

export function BuscaGuias() {
  const estado = useEstadoBusca()
  const [abertaNoCelular, setAbertaNoCelular] = useState(false)
  const [painelAberto, setPainelAberto] = useState(false)
  const { texto, setTexto, consulta, bruto, resultado, erro, carregaIndice } = estado
  const caixa = useRef<HTMLDivElement>(null)
  const botao = useRef<HTMLButtonElement>(null)
  const campo = useRef<HTMLInputElement>(null)
  const lista = useRef<HTMLOListElement>(null)
  const focoAnterior = useRef<HTMLElement | null>(null)
  const buscaId = useId()
  const campoId = useId()
  const listaId = useId()

  function mostraCampo(origem: HTMLElement | null) {
    focoAnterior.current = origem
    // No iOS, o campo precisa estar visível antes de focá-lo no mesmo toque.
    if (botao.current?.getClientRects().length) flushSync(() => setAbertaNoCelular(true))
    campo.current?.focus({ preventScroll: true })
  }

  function recolhe() {
    setPainelAberto(false)
    setAbertaNoCelular(false)
    focoAnterior.current = null
  }

  function fechaComFoco() {
    const origem = focoAnterior.current
    recolhe()
    const destino = origem?.getClientRects().length ? origem : botao.current
    if (destino?.getClientRects().length) destino.focus({ preventScroll: true })
  }

  useEffect(() => {
    function abrePeloAtalho(evento: globalThis.KeyboardEvent) {
      if (evento.defaultPrevented || evento.isComposing || evento.altKey || evento.repeat) return
      const alvo = evento.target
      if (alvo instanceof HTMLElement && (alvo.isContentEditable || alvo.closest("input, textarea, select"))) return
      if (document.querySelector('dialog[open], [role="dialog"][data-state="open"]')) return

      const barra = evento.key === "/" && !evento.ctrlKey && !evento.metaKey
      const atalhoBusca = (evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === "k"
      if (!barra && !atalhoBusca) return
      evento.preventDefault()
      mostraCampo(alvo instanceof HTMLElement && alvo !== document.body ? alvo : null)
    }

    function cliqueFora(evento: PointerEvent) {
      if (evento.target instanceof Node && !caixa.current?.contains(evento.target)) recolhe()
    }

    document.addEventListener("keydown", abrePeloAtalho)
    document.addEventListener("pointerdown", cliqueFora)
    return () => {
      document.removeEventListener("keydown", abrePeloAtalho)
      document.removeEventListener("pointerdown", cliqueFora)
    }
  }, [])

  let status = ""
  if (erro) status = "A busca não carregou."
  else if (consulta && !resultado) status = "Carregando a busca…"
  else if (resultado?.total === 0) status = `Nada encontrado para “${bruto}”. Tente outro nome.`
  else if (resultado?.total === 1) status = "1 resultado"
  else if (resultado) status = resultado.total > LIMITE_BUSCA
    ? `${resultado.total} resultados · os ${LIMITE_BUSCA} mais próximos`
    : `${resultado.total} resultados`

  const links = () => Array.from(lista.current?.querySelectorAll("a") ?? [])
  const painelVisivel = painelAberto && Boolean(status)

  function navegaPeloTeclado(evento: KeyboardEvent) {
    if (evento.key === "Escape" && (painelAberto || abertaNoCelular)) {
      evento.preventDefault()
      if (texto) {
        setTexto("")
        campo.current?.focus()
      } else {
        fechaComFoco()
      }
      return
    }
    if (evento.key !== "ArrowDown" && evento.key !== "ArrowUp") return
    const itens = links()
    const atual = itens.findIndex((item) => item === document.activeElement)
    if (evento.key === "ArrowDown" && itens.length && (atual >= 0 || evento.target === campo.current)) {
      evento.preventDefault()
      itens[Math.min(atual + 1, itens.length - 1)].focus()
    } else if (evento.key === "ArrowUp" && atual >= 0) {
      evento.preventDefault()
      const destino = itens[atual - 1] ?? campo.current
      destino?.focus()
    }
  }

  return (
    <div
      ref={caixa}
      onKeyDown={navegaPeloTeclado}
      onBlur={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) recolhe()
      }}
      className="min-[900px]:relative"
    >
      <Button
        ref={botao}
        variant="ghost"
        size="icon"
        className="min-[900px]:hidden"
        aria-label={abertaNoCelular ? "Fechar busca" : "Buscar nos guias"}
        aria-controls={buscaId}
        aria-expanded={abertaNoCelular}
        aria-keyshortcuts="/ Control+K Meta+K"
        onClick={() => {
          if (abertaNoCelular) fechaComFoco()
          else mostraCampo(botao.current)
        }}
      >
        {abertaNoCelular ? <XIcon strokeWidth={1.75} aria-hidden="true" /> : <SearchIcon strokeWidth={1.75} aria-hidden="true" />}
      </Button>
      <search
        id={buscaId}
        aria-label="Guias"
        className={cn(
          "absolute inset-x-0 top-full z-10 border-b border-divider bg-background px-4 py-2 min-[900px]:static min-[900px]:block min-[900px]:w-[clamp(11rem,24vw,18rem)] min-[900px]:border-0 min-[900px]:bg-transparent min-[900px]:p-0",
          abertaNoCelular ? "block" : "hidden",
        )}
      >
        <form
          className="group relative"
          onSubmit={(evento) => {
            evento.preventDefault()
            links()[0]?.click()
          }}
        >
          <label className="sr-only" htmlFor={campoId}>Buscar nos guias</label>
          <CampoBuscaGuias
            ref={campo}
            id={campoId}
            aria-controls={listaId}
            aria-keyshortcuts="/ Control+K Meta+K"
            className="min-[900px]:pointer-fine:h-control-sm min-[900px]:pointer-fine:text-small"
            placeholder="Buscar nos guias"
            complemento={<kbd className="dado pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded-sm border border-border px-1.5 text-caption text-muted-foreground min-[900px]:peer-placeholder-shown:block group-focus-within:hidden!" aria-hidden="true">/</kbd>}
            value={texto}
            onFocus={() => {
              setPainelAberto(true)
              carregaIndice()
            }}
            onChange={(evento) => {
              setPainelAberto(true)
              setTexto(evento.target.value)
            }}
          />
        </form>
        <p role="status" className="sr-only">{painelVisivel ? status : ""}</p>
        <div
          hidden={!painelVisivel}
          className="absolute inset-x-4 top-full z-10 mt-1 rounded-lg border border-border bg-surface p-1 shadow-float min-[900px]:inset-x-0"
        >
          <p aria-hidden="true" className="px-3 py-2 text-small text-muted-foreground wrap-anywhere">{status}</p>
          {erro && <Button variant="secondary" className="mx-3 mb-2" onClick={() => {
            campo.current?.focus()
            carregaIndice()
          }}>Tentar de novo</Button>}
          <ol
            ref={lista}
            id={listaId}
            aria-label="Resultados da busca"
            hidden={!resultado?.itens.length}
            className="max-h-[min(50dvh,23rem)] space-y-1 overflow-y-auto overscroll-contain p-1"
          >
            {resultado?.itens.map((item) => (
              <li key={item.t + item.h}>
                <a href={item.escalaConsultada ? item.h : hrefPagina(item.h)} className="flex min-h-control flex-col rounded-md px-3 py-2 hover:bg-tint-hover focus-visible:bg-tint-selected">
                  <span className="font-semibold wrap-anywhere"><TituloResultado texto={item.t} consulta={consulta} /></span>
                  <span className="text-small text-muted-foreground">{contextoResultado(item)}</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </search>
    </div>
  )
}
