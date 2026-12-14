"use client"

import { BookOpenIcon, ChevronLeftIcon, ChevronRightIcon, DownloadIcon, XIcon } from "lucide-react"
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"

export interface Quadro {
  titulo: string
  detalhe?: string
  guia: string
  guiaHref: string
  png: string
  grande: string
  srcSet: string
}

const TAMANHO_VISOR = "(min-width: 1600px) 1536px, 100vw"

export function VisorGaleria({ quadros, larguraPng, children }: {
  quadros: Quadro[]
  larguraPng: number
  children: ReactNode
}) {
  const grade = useRef<HTMLDivElement>(null)
  const visor = useRef<HTMLDialogElement>(null)
  const toque = useRef<{ x: number; y: number } | null>(null)
  const [indice, setIndice] = useState<number | null>(null)
  const quadro = indice === null ? null : quadros[indice]

  useEffect(() => {
    if (indice === null) return
    const vizinha = new Image()
    vizinha.sizes = TAMANHO_VISOR
    vizinha.srcset = quadros[(indice + 1) % quadros.length].srcSet
  }, [indice, quadros])

  function abre(evento: MouseEvent<HTMLDivElement>) {
    if (evento.button !== 0 || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return
    const link = (evento.target as Element).closest<HTMLElement>("[data-galeria]")
    if (!link || !visor.current?.showModal) return
    evento.preventDefault()
    flushSync(() => setIndice(Number(link.dataset.galeria)))
    visor.current.showModal()
  }

  function muda(passo: -1 | 1) {
    setIndice((i) => i === null ? null : (i + passo + quadros.length) % quadros.length)
  }

  function fecha() {
    visor.current?.close()
  }

  return (
    <>
      <div ref={grade} onClick={abre}>{children}</div>
      <dialog
        ref={visor}
        data-visor=""
        aria-labelledby="visor-titulo"
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-background/96 p-0 text-foreground backdrop:bg-background open:flex open:flex-col"
        onClose={() => {
          grade.current?.querySelector<HTMLElement>(`[data-galeria="${indice}"]`)?.focus()
          toque.current = null
          setIndice(null)
        }}
        onKeyDown={(evento) => {
          if (evento.key === "ArrowLeft" || evento.key === "ArrowRight") {
            evento.preventDefault()
            muda(evento.key === "ArrowLeft" ? -1 : 1)
          }
        }}
        onClick={(evento) => { if (evento.target === evento.currentTarget) fecha() }}
      >
        {quadro && indice !== null && (
          <>
            <p role="status" className="sr-only">{indice + 1} de {quadros.length}: {quadro.titulo}</p>
            <div className="mx-auto flex w-full max-w-[96rem] shrink-0 items-center justify-between gap-4 px-4 py-2 min-[900px]:px-8">
              <p aria-hidden="true" className="dado text-small text-muted-foreground">{indice + 1} de {quadros.length}</p>
              <Button type="button" variant="ghost" size="icon" aria-label="Fechar" onClick={fecha}>
                <XIcon strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
            <div
              className="relative mx-auto flex min-h-0 w-full max-w-[96rem] flex-1 items-center justify-center"
              onClick={(evento) => { if (evento.target === evento.currentTarget) fecha() }}
            >
              {/* O HTML aponta para as versões WebP geradas no build estático. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={quadro.grande}
                srcSet={quadro.srcSet}
                sizes={TAMANHO_VISOR}
                alt={`Arte de ${quadro.titulo}`}
                decoding="async"
                className="max-h-full max-w-full object-contain"
                onTouchStart={(evento) => {
                  const primeiro = evento.touches[0]
                  toque.current = { x: primeiro.clientX, y: primeiro.clientY }
                }}
                onTouchEnd={(evento) => {
                  if (!toque.current) return
                  const ultimo = evento.changedTouches[0]
                  const dx = ultimo.clientX - toque.current.x
                  const dy = ultimo.clientY - toque.current.y
                  toque.current = null
                  if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) muda(dx < 0 ? 1 : -1)
                }}
                onTouchCancel={() => { toque.current = null }}
              />
              <Button type="button" variant="secondary" size="icon" className="absolute left-3" aria-label="Arte anterior" onClick={() => muda(-1)}>
                <ChevronLeftIcon strokeWidth={1.75} aria-hidden="true" />
              </Button>
              <Button type="button" variant="secondary" size="icon" className="absolute right-3" aria-label="Próxima arte" onClick={() => muda(1)}>
                <ChevronRightIcon strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
            <div className="mx-auto flex w-full max-w-[96rem] shrink-0 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between min-[900px]:px-8">
              <div>
                <h2 id="visor-titulo" className="text-title font-semibold">{quadro.titulo}</h2>
                <p className="text-small text-muted-foreground">{[quadro.detalhe, `Guia de ${quadro.guia}`].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild variant="secondary">
                  <a href={quadro.guiaHref} aria-label={`Ver no guia: ${quadro.titulo} (${quadro.guia})`}>
                    <BookOpenIcon strokeWidth={1.75} aria-hidden="true" /> Ver no guia
                  </a>
                </Button>
                <Button asChild>
                  <a href={quadro.png} aria-label={`Baixar PNG: ${quadro.titulo}, ${larguraPng} px`}>
                    <DownloadIcon strokeWidth={1.75} aria-hidden="true" /> Baixar PNG
                  </a>
                </Button>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
