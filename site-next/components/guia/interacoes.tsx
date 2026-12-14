"use client"

import { createContext, useContext, useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { ChevronDown, Link2, Star, X } from "lucide-react"

import type { ItemSumario } from "./index"

const larguraSumarioDesktop = "(min-width: 900px)"

function assinarLarguraSumario(atualiza: () => void) {
  const consulta = window.matchMedia(larguraSumarioDesktop)
  consulta.addEventListener("change", atualiza)
  return () => consulta.removeEventListener("change", atualiza)
}

export function NavegacaoGuia({ id, children }: { id?: string; children: ReactNode }) {
  const painel = useRef<HTMLDivElement>(null)
  const fechar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!id || !painel.current?.hidePopover) return
    return assinarLarguraSumario(() => {
      if (matchMedia(larguraSumarioDesktop).matches && painel.current?.matches(":popover-open")) {
        painel.current.hidePopover()
      }
    })
  }, [id])

  const navegacao = (
    <div ref={painel} className="guia-navegacao" id={id} popover={id ? "auto" : undefined}
      onBeforeToggle={id ? (evento) => {
        if (evento.newState === "open") {
          const painel = evento.currentTarget
          painel.parentElement?.style.setProperty("--altura-nav-inline", `${painel.getBoundingClientRect().height}px`)
        }
      } : undefined}
      onToggle={id ? (evento) => {
        if (evento.newState === "open") fechar.current?.focus({ preventScroll: true })
      } : undefined}
      onBlur={id ? ({ currentTarget, relatedTarget }) => {
        if (!currentTarget.hidePopover || currentTarget.contains(relatedTarget) || !currentTarget.matches(":popover-open")) return
        queueMicrotask(() => {
          if (!currentTarget.contains(document.activeElement) && currentTarget.matches(":popover-open")) {
            currentTarget.hidePopover()
          }
        })
      } : undefined}
      onClick={id ? (evento) => {
        if (evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return
        const link = evento.target instanceof Element ? evento.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
        const destino = link && document.getElementById(link.hash.slice(1))
        if (!destino || !evento.currentTarget.hidePopover || !evento.currentTarget.matches(":popover-open")) return

        evento.currentTarget.hidePopover()
        if (!destino.hasAttribute("tabindex")) destino.tabIndex = -1
        requestAnimationFrame(() => destino.focus({ preventScroll: true }))
      } : undefined}>
      {id && <button ref={fechar} className="guia-fechar-sumario" type="button" popoverTarget={id} popoverTargetAction="hide" aria-label="Fechar sumário">
        <X size={18} strokeWidth={1.75} aria-hidden="true" />
      </button>}
      {children}
    </div>
  )

  return id ? <div className="guia-navegacao-espaco">{navegacao}</div> : navegacao
}

export function Sumario({ itens, rodape, porCapitulos = false }: {
  itens: readonly ItemSumario[]
  rodape?: ReactNode
  porCapitulos?: boolean
}) {
  const [ativo, setAtivo] = useState(itens[0]?.id)
  const [aberto, setAberto] = useState(false)
  const [capitulosAbertos, setCapitulosAbertos] = useState<string[]>([])
  const nav = useRef<HTMLElement>(null)
  const desktop = useSyncExternalStore(assinarLarguraSumario, () => matchMedia(larguraSumarioDesktop).matches, () => true)
  const recolherCapitulos = porCapitulos && !desktop

  useEffect(() => {
    function abreSumario() {
      if (location.hash === "#sumario-guia") setAberto(true)
    }
    const quadro = requestAnimationFrame(abreSumario)
    window.addEventListener("hashchange", abreSumario)
    return () => {
      cancelAnimationFrame(quadro)
      window.removeEventListener("hashchange", abreSumario)
    }
  }, [])

  useEffect(() => {
    const alvos = itens
      .flatMap((item) => [item, ...item.subs])
      .map(({ id }) => document.getElementById(id))
      .filter((elemento): elemento is HTMLElement => elemento !== null)

    function atualiza() {
      let atual = alvos[0]?.id
      let topoAtual = Number.NaN
      let topoDaAncora = Number.NaN
      const ancora = location.hash.slice(1)
      const noFim = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      for (const alvo of alvos) {
        const top = alvo.getBoundingClientRect().top
        const margem = Number.parseFloat(getComputedStyle(alvo).scrollMarginTop)
        if (top <= margem + 2 || (noFim && top < innerHeight)) {
          atual = alvo.id
          topoAtual = top
          if (alvo.id === ancora) topoDaAncora = top
        }
      }
      // Vários cards da mesma linha entram juntos no sumário. Nesse empate, use o destino da URL.
      setAtivo(Math.abs(topoDaAncora - topoAtual) < 1 ? ancora : atual)
    }
    atualiza()
    window.addEventListener("scroll", atualiza, { passive: true })
    window.addEventListener("resize", atualiza)
    window.addEventListener("hashchange", atualiza)
    const leitura = document.getElementById("conteudo")
    const tamanho = new ResizeObserver(atualiza)
    if (leitura) tamanho.observe(leitura)
    return () => {
      tamanho.disconnect()
      window.removeEventListener("scroll", atualiza)
      window.removeEventListener("resize", atualiza)
      window.removeEventListener("hashchange", atualiza)
    }
  }, [itens])

  useEffect(() => {
    const painel = nav.current?.closest<HTMLElement>(".sidebar")
    const linkAtivo = nav.current?.querySelector('[aria-current="location"]')
    if (!painel || !linkAtivo || !desktop) return
    if (painel.contains(document.activeElement)) return

    const { top, bottom } = linkAtivo.getBoundingClientRect()
    const limites = painel.getBoundingClientRect()
    if (top < limites.top) painel.scrollTop += top - limites.top - 8
    else if (bottom > limites.bottom) painel.scrollTop += bottom - limites.bottom + 8
  }, [ativo, desktop])

  function alternaCapitulo(id: string) {
    setCapitulosAbertos((abertos) => abertos.includes(id)
      ? abertos.filter((aberto) => aberto !== id)
      : [...abertos, id])
  }

  function link(item: ItemSumario, atual = ativo === item.id) {
    return (
      <a
        href={`#${item.id}`}
        className={atual ? "is-active" : undefined}
        aria-current={atual ? "location" : undefined}
      >
        {item.text}
      </a>
    )
  }

  return (
    <nav ref={nav} className="toc" id="sumario-guia" aria-label="Neste guia">
      <h2 className="toc-titulo">Neste guia</h2>
      <button type="button" className="toc-alterna" aria-expanded={aberto} aria-controls="toc-guia" onClick={() => setAberto(!aberto)}>
        Neste guia <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div id="toc-guia" data-aberto={aberto}>
        <ol>
          {itens.map((item) => {
            const recolhivel = recolherCapitulos && item.subs.length > 0
            const expandido = !recolhivel || capitulosAbertos.includes(item.id)
            const atual = ativo === item.id || (!expandido && item.subs.some((sub) => sub.id === ativo))
            const lista = porCapitulos && item.subs.length > 0 ? `sumario-${item.id}` : undefined
            return (
              <li key={item.id}>
                {link(item, atual)}
                {recolhivel && (
                  <button type="button" className="toc-capitulo-alterna" aria-expanded={expandido} aria-controls={lista}
                    aria-label={`Subseções de ${item.text}`} onClick={() => alternaCapitulo(item.id)}>
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                )}
                {item.subs.length > 0 && <ul id={lista} hidden={!expandido}>{item.subs.map((sub) => <li key={sub.id}>{link(sub, expandido && ativo === sub.id)}</li>)}</ul>}
              </li>
            )
          })}
        </ol>
        {rodape}
      </div>
    </nav>
  )
}

export function Termo({ children, def, nome, id }: { children?: ReactNode; def: string; nome?: string; id?: string }) {
  const idGerado = useId()
  const idBalao = id ?? idGerado
  const termo = useRef<HTMLSpanElement>(null)
  const balao = useRef<HTMLSpanElement>(null)
  const [aberto, setAberto] = useState(false)
  const [fechado, setFechado] = useState(false)

  function posiciona() {
    const el = balao.current
    if (!el) return
    el.style.removeProperty("--tip-desloca")
    el.classList.remove("abaixo")
    const { left, right, top } = el.getBoundingClientRect()
    if (top < (document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 64) + 12) {
      el.classList.add("abaixo")
    }
    const desloca = Math.max(12 - left, 0) - Math.max(right - innerWidth + 12, 0)
    el.style.setProperty("--tip-desloca", `${desloca}px`)
  }

  useEffect(() => {
    if (!aberto) return
    function fechaFora(evento: PointerEvent) {
      if (evento.target instanceof Node && !termo.current?.contains(evento.target)) setAberto(false)
    }
    document.addEventListener("pointerdown", fechaFora)
    return () => document.removeEventListener("pointerdown", fechaFora)
  }, [aberto])

  return (
    <span
      ref={termo}
      className="termo"
      data-aberto={aberto}
      data-fechado={fechado}
      onFocus={() => { setFechado(false); requestAnimationFrame(posiciona) }}
      onBlur={() => setAberto(false)}
      onMouseEnter={() => { setFechado(false); requestAnimationFrame(posiciona) }}
      onMouseLeave={() => setFechado(false)}
      onKeyDown={(evento) => {
        if (evento.key === "Escape") {
          setAberto(false)
          setFechado(true)
        }
      }}
    >
      <button
        type="button"
        className="termo-gatilho"
        aria-describedby={idBalao}
        onClick={() => {
          setAberto(!aberto)
          setFechado(aberto)
          requestAnimationFrame(posiciona)
        }}
      >
        {children}
      </button>
      <span ref={balao} className="termo-balao" role="tooltip" id={idBalao}><b>{nome ?? children}</b> {def}</span>
    </span>
  )
}

export function BossComFicha({ nome, texto, ancora, video, videoCm, referencias, cmNoFim, children }: {
  nome: string
  texto?: string
  ancora: string
  video: ReactNode
  videoCm: ReactNode
  referencias: ReactNode
  cmNoFim?: boolean
  children: ReactNode
}) {
  const [aberta, setAberta] = useState(false)
  const botao = useRef<HTMLButtonElement>(null)
  const painel = useId()

  useEffect(() => {
    function abrePeloLink() {
      const alvo = alvoDaAncora()
      if (alvo && document.getElementById(ancora)?.contains(alvo)) setAberta(true)
    }
    const quadro = requestAnimationFrame(abrePeloLink)
    window.addEventListener("hashchange", abrePeloLink)
    return () => {
      cancelAnimationFrame(quadro)
      window.removeEventListener("hashchange", abrePeloLink)
    }
  }, [ancora])

  return (
    <div className="boss-conjunto" id={ancora} onKeyDown={(evento) => {
      if (evento.key === "Escape" && aberta && !evento.defaultPrevented) {
        setAberta(false)
        botao.current?.focus()
      }
    }}>
      <div className="boss">
        {texto && <span>{texto}</span>}
        <div className="links">
          {video}
          {cmNoFim && referencias}
          <span className="cm-par">
            {videoCm}
            <button ref={botao} type="button" className="boss-cm-botao" aria-expanded={aberta} aria-controls={painel}
              aria-label={`O que muda no Challenge Mode de ${nome}`} onClick={() => setAberta(!aberta)}>
              O que muda <ChevronDown size={18} aria-hidden="true" />
            </button>
          </span>
          {!cmNoFim && referencias}
        </div>
      </div>
      <div id={painel} className="boss-cm" hidden={!aberta}>{children}</div>
    </div>
  )
}

export function CopiarLinkGuia({ ancora, rotulo, className }: { ancora: string; rotulo: string; className: string }) {
  return (
    <button type="button" className={`copiar-link ${className}`} data-copiar-ancora={ancora} aria-label={rotulo} title={rotulo}>
      <Link2 size={18} strokeWidth={1.75} aria-hidden="true" />
    </button>
  )
}

function alvoDaAncora() {
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)))
  } catch {
    return null
  }
}

export function InteracoesGuia({ caminhoPublico }: { caminhoPublico?: string }) {
  const anuncio = useRef<HTMLSpanElement>(null)
  const modelo = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const guia = modelo.current?.closest<HTMLElement>(".guia")
    const feedback = new Map<HTMLButtonElement, number>()
    let quadro = 0

    async function copiaAncora(evento: MouseEvent) {
      const botao = evento.target instanceof Element
        ? evento.target.closest<HTMLButtonElement>("button[data-copiar-ancora]")
        : null
      const ancora = botao?.dataset.copiarAncora
      if (!botao || !ancora) return

      const endereco = new URL(caminhoPublico ?? location.pathname, location.origin)
      endereco.hash = ancora
      let mensagem = "Link copiado"
      try {
        await navigator.clipboard.writeText(endereco.href)
      } catch {
        if (!botao.isConnected) return
        history.replaceState(history.state, "", endereco)
        mensagem = "Link na barra de endereço"
      }
      if (!botao.isConnected) return
      cancelAnimationFrame(quadro)
      if (anuncio.current) anuncio.current.textContent = ""
      quadro = requestAnimationFrame(() => { if (anuncio.current) anuncio.current.textContent = mensagem })
      clearTimeout(feedback.get(botao))
      botao.dataset.feedback = mensagem
      feedback.set(botao, window.setTimeout(() => {
        delete botao.dataset.feedback
        feedback.delete(botao)
      }, 1800))
    }

    function abreAncora() {
      const alvo = alvoDaAncora()
      const ficha = alvo?.closest<HTMLDetailsElement>("details.boss-cm")
      if (ficha) ficha.open = true
      const aba = alvo?.closest<HTMLElement>('[role="tab"]')
        ?? document.getElementById(alvo?.closest('[role="tabpanel"]')?.getAttribute("aria-labelledby") ?? "")
      if (aba?.matches('[role="tab"][aria-selected="false"]')) aba.focus({ preventScroll: true })
    }

    function fechaCm(evento: KeyboardEvent) {
      if (evento.key !== "Escape" || !(evento.target instanceof Element)) return
      const ficha = evento.target.closest<HTMLDetailsElement>("details.boss-cm[open]")
      if (ficha) {
        ficha.open = false
        ficha.querySelector("summary")?.focus()
      }
    }

    function marcaTabelas() {
      for (const tabela of document.querySelectorAll<HTMLElement>("[data-tabela]")) {
        if (tabela.scrollWidth > tabela.clientWidth + 1) tabela.tabIndex = 0
        else tabela.removeAttribute("tabindex")
      }
    }

    const botoes: HTMLButtonElement[] = []
    for (const caixa of guia?.querySelectorAll(".conteudo-guia .titulo-secao, .conteudo-guia .titulo-card") ?? []) {
      const titulo = caixa.querySelector<HTMLElement>("h2[id], h3[id]")
      if (!titulo) continue
      const botao = document.createElement("button")
      botao.type = "button"
      botao.className = "copiar-link"
      botao.dataset.copiarAncora = titulo.id
      botao.setAttribute("aria-label", `Copiar link da seção ${titulo.textContent?.trim()}`)
      botao.title = "Copiar link da seção"
      const icone = modelo.current?.firstElementChild
      if (icone) botao.append(icone.cloneNode(true))
      caixa.append(botao)
      botoes.push(botao)
    }

    abreAncora()
    marcaTabelas()
    // A fonte e os controles hidratados podem mudar a posição do primeiro salto do navegador.
    const entrada = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined
    const ancoraInicial = location.hash
    const chegada = new AbortController()
    if (ancoraInicial && entrada?.type !== "back_forward") {
      const cancela = () => chegada.abort()
      for (const evento of ["wheel", "pointerdown", "keydown", "hashchange"]) {
        window.addEventListener(evento, cancela, { once: true, passive: true, signal: chegada.signal })
      }
      void document.fonts.ready.then(() => {
        requestAnimationFrame(() => {
          if (!chegada.signal.aborted && location.hash === ancoraInicial) {
            alvoDaAncora()?.scrollIntoView({ block: "start", behavior: "instant" })
          }
          chegada.abort()
        })
      })
    }
    window.addEventListener("hashchange", abreAncora)
    window.addEventListener("resize", marcaTabelas)
    document.addEventListener("keydown", fechaCm)
    guia?.addEventListener("click", copiaAncora)
    return () => {
      chegada.abort()
      cancelAnimationFrame(quadro)
      for (const tempo of feedback.values()) clearTimeout(tempo)
      botoes.forEach((botao) => botao.remove())
      window.removeEventListener("resize", marcaTabelas)
      document.removeEventListener("keydown", fechaCm)
      window.removeEventListener("hashchange", abreAncora)
      guia?.removeEventListener("click", copiaAncora)
    }
  }, [caminhoPublico])

  return (
    <>
      <span hidden ref={modelo}><Link2 size={18} strokeWidth={1.75} aria-hidden="true" /></span>
      <span ref={anuncio} id="anuncio-copia" className="sr-only" aria-live="polite" />
    </>
  )
}

type Favorito = { id: string; nome: string }
const ChaveFavoritos = createContext<string | null>(null)
const mudouFavoritos = "favoritos-divine"

export function ContextoFavoritos({ chave, children }: { chave: string | null; children: ReactNode }) {
  return <ChaveFavoritos.Provider value={chave}>{children}</ChaveFavoritos.Provider>
}

function lerFavoritos(chave: string | null) {
  try { return chave ? localStorage.getItem(chave) ?? "[]" : "[]" } catch { return "[]" }
}

function assinarFavoritos(atualiza: () => void) {
  window.addEventListener("storage", atualiza)
  window.addEventListener(mudouFavoritos, atualiza)
  return () => {
    window.removeEventListener("storage", atualiza)
    window.removeEventListener(mudouFavoritos, atualiza)
  }
}

function decodificaFavoritos(json: string): Favorito[] {
  try {
    const itens: unknown = JSON.parse(json)
    return Array.isArray(itens) ? itens.filter((item): item is Favorito =>
      typeof item?.id === "string" && typeof item?.nome === "string") : []
  } catch {
    return []
  }
}

function useFavoritos(chave: string | null) {
  return decodificaFavoritos(useSyncExternalStore(assinarFavoritos, () => lerFavoritos(chave), () => "[]"))
}

export function BotaoFavorito({ id, nome, soIcone = false }: Favorito & { soIcone?: boolean }) {
  const chave = useContext(ChaveFavoritos)
  const salvo = useFavoritos(chave).some((item) => item.id === id)
  const [erro, setErro] = useState("")
  if (!chave) return null
  const chaveFavoritos = chave

  function alterna() {
    try {
      const favoritos = decodificaFavoritos(lerFavoritos(chaveFavoritos))
      const novos = favoritos.some((item) => item.id === id)
        ? favoritos.filter((item) => item.id !== id)
        : [...favoritos, { id, nome }]
      localStorage.setItem(chaveFavoritos, JSON.stringify(novos))
      window.dispatchEvent(new Event(mudouFavoritos))
      setErro("")
    } catch {
      setErro(soIcone ? "Não foi possível salvar. Permita que o site armazene dados e tente de novo." : "Não foi possível salvar neste navegador.")
    }
  }

  return (
    <span className="favorito-controle">
      <button type="button" className="favorito-botao" aria-pressed={salvo} aria-label={`Favoritar ${nome}`} onClick={alterna}>
        <Star size={18} fill={salvo ? "currentColor" : "none"} aria-hidden="true" />
        {!soIcone && (salvo ? "Salvo" : "Salvar")}
      </button>
      <span role="status" className={erro && soIcone ? "favorito-erro" : "sr-only"}>{erro}</span>
    </span>
  )
}

export function FavoritosSalvos({ rotulo }: { rotulo: string }) {
  const favoritos = useFavoritos(useContext(ChaveFavoritos))
  if (favoritos.length === 0) return null

  return (
    <nav className="favoritos-salvos toc" aria-label={rotulo}>
      <h2 className="toc-titulo" aria-live="polite">Favoritos ({favoritos.length})</h2>
      <ul>{favoritos.map(({ id, nome }) => <li key={id}><a href={`#${id}`}>{nome}</a></li>)}</ul>
    </nav>
  )
}
