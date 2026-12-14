"use client"

import { SlidersHorizontalIcon, XIcon } from "lucide-react"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { ItemCatalogo } from "@/conteudo/catalogo"
import {
  cruzarCatalogo, filtrarCatalogo, gravaEstadoCatalogo, gruposDeFiltros, leEstadoCatalogo, type FiltrosCatalogo, type ValorFiltro,
} from "@/conteudo/filtros-catalogo"
import type { CampoClassificado } from "@/conteudo/taxonomia"
import { buscaNoIndice, normaliza } from "@/lib/busca"
import { useIndiceBusca } from "./BuscaEstado"
import { CampoBuscaGuias } from "./CampoBuscaGuias"
import { CatalogoGuias } from "./CatalogoGuias"

const mensagensVazio = {
  busca: "Tente outro termo ou limpe a busca.",
  filtros: "Remova um filtro ou limpe os filtros.",
  ambos: "Limpe a busca e os filtros para voltar à lista completa.",
}

const eventoCatalogo = "divine:catalogo-url"

function observaEndereco(notifica: () => void) {
  window.addEventListener("popstate", notifica)
  window.addEventListener(eventoCatalogo, notifica)
  return () => {
    window.removeEventListener("popstate", notifica)
    window.removeEventListener(eventoCatalogo, notifica)
  }
}

const parametrosDoEndereco = () => window.location.search
const parametrosDaPaginaEstatica = () => ""

function OpcoesDeFiltro({ grupos, filtros, seleciona }: {
  grupos: ReturnType<typeof gruposDeFiltros>
  filtros: FiltrosCatalogo
  seleciona: (campo: CampoClassificado, valores: readonly ValorFiltro[]) => void
}) {
  return grupos.map(({ campo, rotulo, opcoes }) => (
    <div key={campo} className="flex min-w-0 flex-col gap-2">
      <p className="text-small font-medium text-muted-foreground">{rotulo}</p>
      <ToggleGroup
        type="multiple"
        aria-label={rotulo}
        value={[...(filtros[campo] ?? [])]}
        onValueChange={(valores) => seleciona(campo, opcoes.filter(({ valor }) => valores.includes(valor)).map(({ valor }) => valor))}
      >
        {opcoes.map(({ rotulo, valor }) => (
          <ToggleGroupItem key={valor} value={valor}>
            {rotulo}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  ))
}

export function CatalogoComFiltros({ itens }: { itens: readonly ItemCatalogo[] }) {
  // A exportação começa com o catálogo completo. O navegador restaura os filtros do endereço.
  const parametros = new URLSearchParams(useSyncExternalStore(observaEndereco, parametrosDoEndereco, parametrosDaPaginaEstatica))
  const grupos = gruposDeFiltros(itens)
  const { texto, filtros } = leEstadoCatalogo(parametros, grupos)
  const [busca, setBusca] = useState({ aplicada: texto, digitada: texto })
  const campoBusca = useRef<HTMLInputElement>(null)
  const tituloResultados = useRef<HTMLHeadingElement>(null)
  const focaResultadosAoFechar = useRef(false)
  const { indice, erro, carregaIndice } = useIndiceBusca()
  const consulta = normaliza(texto)

  if (busca.aplicada !== texto) setBusca({ aplicada: texto, digitada: texto })

  useEffect(() => {
    if (consulta) carregaIndice()
  }, [consulta, carregaIndice])

  const filtrados = filtrarCatalogo(itens, filtros)
  const paginas = indice && consulta ? buscaNoIndice(indice, consulta).paginas : undefined
  const { resultados, vazio } = cruzarCatalogo(itens, filtrados, paginas, consulta)
  const ativos = Object.values(filtros).reduce((total, valores) => total + valores.length, 0)
  const temBusca = Boolean(texto || busca.digitada)
  const esperandoIndice = Boolean(consulta && !indice)
  const falhaBusca = esperandoIndice && erro
  const contagem = resultados.length === 1 ? "1 resultado" : `${resultados.length} resultados`
  const status = esperandoIndice
    ? falhaBusca ? "A busca do catálogo não carregou." : "Carregando a busca do catálogo…"
    : texto ? `${contagem} para “${texto}”` : contagem

  function navega(atualiza: (estado: ReturnType<typeof leEstadoCatalogo>) => ReturnType<typeof leEstadoCatalogo>) {
    const url = new URL(window.location.href)
    const estado = leEstadoCatalogo(url.searchParams, grupos)
    const original = url.href
    url.search = gravaEstadoCatalogo(url.searchParams, atualiza(estado), grupos).toString()
    if (url.href === original) return
    window.history.pushState(null, "", url)
    window.dispatchEvent(new Event(eventoCatalogo))
  }

  function aplicaBusca(valor: string) {
    const digitada = valor.trim()
    setBusca({ aplicada: texto, digitada })
    navega((estado) => ({ ...estado, texto: digitada }))
  }

  function seleciona(campo: CampoClassificado, valores: readonly ValorFiltro[]) {
    navega((estado) => ({ ...estado, filtros: { ...estado.filtros, [campo]: valores } }))
  }

  function limpaBusca() {
    aplicaBusca("")
    campoBusca.current?.focus()
  }

  return (
    <>
      <div className="grid max-w-[46rem] items-end gap-2 min-[640px]:grid-cols-[minmax(0,1fr)_auto]">
        <form
          role="search"
          aria-label="Catálogo de guias"
          className="grid min-w-0 gap-2"
          onSubmit={(evento) => {
            evento.preventDefault()
            aplicaBusca(busca.digitada)
          }}
        >
          <Label htmlFor="busca-catalogo">Buscar no catálogo</Label>
          <div className="flex gap-2">
            <CampoBuscaGuias
              id="busca-catalogo"
              ref={campoBusca}
              className={temBusca ? "pr-11 [&::-webkit-search-cancel-button]:appearance-none" : undefined}
              placeholder="Ex.: Agony"
              value={busca.digitada}
              onChange={(evento) => {
                const digitada = evento.target.value
                if (!digitada && texto) aplicaBusca("")
                else setBusca({ aplicada: texto, digitada })
              }}
              complemento={temBusca && (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="absolute top-0 right-0"
                  aria-label="Limpar busca"
                  title="Limpar busca"
                  onClick={limpaBusca}
                ><XIcon strokeWidth={1.75} aria-hidden="true" /></Button>
              )}
            />
            <Button type="submit" variant="secondary">Buscar</Button>
          </div>
        </form>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary" className="w-fit">
              <SlidersHorizontalIcon strokeWidth={1.75} aria-hidden="true" />
              {ativos ? `Filtros (${ativos})` : "Filtros"}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="mx-auto max-w-form sm:max-w-xl" onCloseAutoFocus={(evento) => {
            if (!focaResultadosAoFechar.current) return
            focaResultadosAoFechar.current = false
            evento.preventDefault()
            tituloResultados.current?.focus({ preventScroll: true })
            tituloResultados.current?.scrollIntoView({ block: "start" })
          }}>
            <SheetHeader>
              <SheetTitle>Filtros</SheetTitle>
              <SheetDescription>Selecione uma ou mais opções por grupo.</SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-4">
              <OpcoesDeFiltro grupos={grupos} filtros={filtros} seleciona={seleciona} />
            </div>
            <SheetFooter className="pb-[max(1rem,env(safe-area-inset-bottom))]">
              <p role="status" className="text-small wrap-anywhere text-muted-foreground">{status}</p>
              <SheetClose asChild>
                <Button onClick={() => { focaResultadosAoFechar.current = true }}>Ver resultados</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <section id="resultados-catalogo" aria-labelledby="titulo-resultados" className="mt-6 min-w-0 scroll-mt-24 border-t border-divider pt-3">
        <div className="flex flex-wrap items-center gap-x-3">
          <h2 id="titulo-resultados" ref={tituloResultados} tabIndex={-1} className="my-2 w-fit scroll-mt-24 rounded-sm text-lead font-semibold tracking-titulo">Guias e ferramentas</h2>
          <p role="status" className="min-w-0 wrap-anywhere text-small text-muted-foreground">{status}</p>
          {ativos > 0 && (
            <Button type="button" variant="link" className="px-0 text-small" onClick={() => {
              tituloResultados.current?.focus()
              navega((estado) => ({ ...estado, filtros: {} }))
            }}>Limpar filtros</Button>
          )}
        </div>
        {!esperandoIndice && vazio && <p className="mt-1 text-small text-muted-foreground">{mensagensVazio[vazio]}</p>}
        {falhaBusca && (
          <Button type="button" variant="secondary" className="mt-4" onClick={() => {
            campoBusca.current?.focus()
            carregaIndice()
          }}>Tentar de novo</Button>
        )}
        {!esperandoIndice && resultados.length > 0 && (
          <div className="mt-4">
            <CatalogoGuias itens={resultados} capaCompactaNoCelular />
          </div>
        )}
      </section>
    </>
  )
}
