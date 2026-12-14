/* eslint-disable @next/next/no-img-element -- exportação estática com variantes locais otimizadas */
import type { MDXContent } from "mdx/types"
import type { ComponentProps, ReactNode } from "react"
import { Children, isValidElement } from "react"
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, ChartColumn, ChevronDown, ClipboardCheck, Code, Coins, Crosshair, Download, ExternalLink, FileCode, FileText,
  Fingerprint, Folder, FolderOpen, Hand, Image, Lightbulb, ListChecks, Lock, MessageCircle,
  MousePointer2, MousePointerClick, MoveDiagonal, OctagonAlert, Palette, Play, Puzzle, RefreshCw, Repeat,
  Ruler, Save, Scale, Search, Settings, Shapes, ShieldCheck, Swords, Target, Terminal, TriangleAlert, Trophy, WifiOff, Zap,
} from "lucide-react"

import { BarraTopo } from "@/components/divine/BarraTopo"
import { hrefPagina } from "@/components/divine/navegacao"
import { Rodape } from "@/components/divine/Rodape"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CATALOGO, proximoGuiaDoCatalogo } from "@/conteudo/catalogo"
import { iconeGuia, imagemGuia } from "@/conteudo/imagens-guia"
import { rotuloRevisao } from "@/conteudo/taxonomia"
import { slug } from "../../../site-astro/src/rehype-divine.mjs"
import { guiaInfo } from "../../../site-astro/src/site"
import { EFEITOS } from "../../../site-astro/src/lib/efeitos"
import { BossComFicha, BotaoFavorito, ContextoFavoritos, CopiarLinkGuia, FavoritosSalvos, InteracoesGuia, NavegacaoGuia, Sumario, Termo } from "./interacoes"
import { Tabela } from "./Tabela"
import "../../app/guias/guia.css"

export type ItemSumario = { id: string; text: string; subs: ItemSumario[] }
type Conteudo = { children?: ReactNode }
type Comum = Conteudo & { icone?: string }
const larguraMiolo = "(min-width: 900px) 68ch, calc(100vw - 32px)"

type DadosGuia = {
  title: string
  description: string
  arte: string
  foco: string
  autores: string[]
  toc: readonly ItemSumario[]
}

const nomesJogos = { gw2: "Guild Wars 2", gw3: "Guild Wars 3" }

export function GuiaLayout({ slug, guia, Mdx, creditosVideos = false, favoritos, leitura = false, seguinte, atalhoSumario = false }: {
  slug: string
  guia: DadosGuia
  Mdx: MDXContent
  leitura?: boolean
  seguinte?: { href: string; nome: string; texto: string }
  creditosVideos?: boolean
  favoritos?: { rotulo: string }
  atalhoSumario?: boolean
}) {
  const { title, description, arte, foco, autores, toc } = guia
  const fractals = slug === "fractals"
  const hrefCreditos = creditosVideos ? hrefPagina("/creditos.html#videos") : undefined
  const taxonomia = CATALOGO.find((item) => item.slug === slug)?.taxonomia
  const data = taxonomia?.revisadoEm
  const jogo = taxonomia?.jogo && nomesJogos[taxonomia.jogo]
  const subtitulo = <p className="guia-sub">DIVINE{jogo && ` · ${jogo}`}</p>
  const listaAutores = new Intl.ListFormat("pt-BR")
  const proximo = proximoGuiaDoCatalogo(slug)
  const editorial = proximo && guiaInfo(proximo.slug)

  const destino = seguinte ?? (proximo && { href: hrefPagina(proximo.href), nome: editorial?.nome ?? proximo.titulo, texto: editorial?.texto ?? proximo.descricao })
  const Capa = leitura ? "div" : "header"
  const sumarioMovel = leitura && atalhoSumario && toc.length > 0 ? "navegacao-guia" : undefined
  const sumario = toc.length > 0 && (
    <Sumario itens={toc} porCapitulos={leitura} rodape={leitura && hrefCreditos
      ? <a className="toc-creditos" href={hrefCreditos}>Créditos</a>
      : undefined}
    />
  )

  return (
    <>
      <BarraTopo guiaAtual={slug} aviso="ponto" sumarioMovel={sumarioMovel} />
      <div className={leitura ? "guia guia-leitura" : "guia"} data-guia={slug}>
        <Capa className="guia-hero">
          <img
            {...imagemGuia(arte)}
            sizes="100vw"
            alt=""
            className="guia-hero-img"
            style={{ objectPosition: foco }}
            fetchPriority="high"
          />
          <div className="guia-hero-inner">
            <h1>{title}</h1>
            {!leitura && subtitulo}
            <p className="guia-desc">{description}</p>
            <div className="guia-meta">
              {leitura && subtitulo}
              {autores.length > 0 && (
                <p>
                  <span>
                    {autores.length > 1 ? "Autores" : "Autor"}: {leitura
                      ? listaAutores.formatToParts(autores).map(({ type, value }, indice) =>
                        type === "element" ? <strong key={indice}>{value}</strong> : value)
                      : listaAutores.format(autores)}
                  </span>
                </p>
              )}
              {hrefCreditos && !leitura && <a href={hrefCreditos}>Créditos dos vídeos</a>}
              {data && <p>Atualizado em <a href={hrefPagina("/novidades.html")}><time dateTime={data}>{rotuloRevisao(data)}</time></a></p>}
            </div>
          </div>
        </Capa>
        <ContextoFavoritos chave={favoritos ? `divine-${slug}-favoritos` : null}>
          <div className="guia-layout" data-sidebar={toc.length > 0 || !!favoritos}>
            {(toc.length > 0 || favoritos) && (leitura ? (
              <NavegacaoGuia id={sumarioMovel}>
                <aside className="sidebar">{sumario}</aside>
                {favoritos && <FavoritosSalvos {...favoritos} />}
              </NavegacaoGuia>
            ) : (
              <aside className="sidebar">
                {sumario}
                {favoritos && <FavoritosSalvos {...favoritos} />}
              </aside>
            ))}
            <main id="conteudo" className="conteudo-guia" tabIndex={-1}>
              <Mdx components={fractals ? blocosMdxFractals : slug === "raids" ? blocosMdxRaids : blocosMdx} />
              {destino && (
                <nav className="proximo" aria-label="Próximo guia">
                  <span>Próximo guia</span>
                  <a href={destino.href}>{destino.nome} →</a>
                  <p>{destino.texto}</p>
                </nav>
              )}
            </main>
          </div>
        </ContextoFavoritos>
        <InteracoesGuia caminhoPublico={`/guias/${slug}.html`} />
      </div>
      <Rodape guiaAtual={slug} />
    </>
  )
}

const iconesLucide = {
  "chart-column": ChartColumn, coins: Coins, lock: Lock, puzzle: Puzzle,
  "refresh-cw": RefreshCw, repeat: Repeat, settings: Settings, swords: Swords, target: Target, trophy: Trophy, zap: Zap,
  code: Code, crosshair: Crosshair, download: Download, "file-code": FileCode, fingerprint: Fingerprint,
  folder: Folder, "folder-open": FolderOpen, hand: Hand, image: Image, "list-checks": ListChecks,
  "message-circle": MessageCircle, "mouse-pointer-2": MousePointer2, "mouse-pointer-click": MousePointerClick,
  "move-diagonal": MoveDiagonal, palette: Palette, ruler: Ruler, save: Save, scale: Scale, search: Search, shapes: Shapes,
  "shield-check": ShieldCheck, terminal: Terminal, "wifi-off": WifiOff,
}

function Icone({ nome }: { nome?: string }) {
  if (!nome) return null
  const arquivo = iconeGuia(nome)
  if (arquivo) return <img className="guia-icone" src={arquivo} alt="" width={32} height={32} loading="lazy" />
  const Icon = iconesLucide[nome as keyof typeof iconesLucide]
  return Icon ? <Icon className="guia-icone" size={20} aria-hidden="true" /> : null
}

export function Card({ children, icone }: Comum) {
  return <div className="card"><Icone nome={icone} />{children}</div>
}

export function CardImagem({ children, imagem, alt }: Conteudo & { imagem: string; alt: string }) {
  return (
    <div className="card card-imagem">
      <img {...imagemGuia(imagem)} sizes={larguraMiolo} alt={alt} className="card-media" loading="lazy" />
      <div className="card-corpo">{children}</div>
    </div>
  )
}

export function Banner({ imagem, alt, legenda, posicao }: {
  imagem: string
  alt: string
  legenda?: string
  posicao?: string
}) {
  return (
    <figure className="banner">
      <img className="banner-img" {...imagemGuia(imagem)} sizes={larguraMiolo} alt={alt} loading="lazy" style={{ objectPosition: posicao }} />
      {legenda && <figcaption>{legenda}</figcaption>}
    </figure>
  )
}

export function Item({ children, icone }: Comum) {
  return <div className="tier"><Icone nome={icone} /><p>{children}</p></div>
}

type DadosAba = Comum & { rotulo: string }

function Aba({ children }: DadosAba) {
  return children
}

function Abas({ children, rotulo, id, inicial = 0 }: Conteudo & { rotulo: string; id: string; inicial?: number }) {
  const abas = Children.toArray(children).flatMap((filho) =>
    isValidElement<DadosAba>(filho) && filho.type === Aba ? [filho.props] : []
  )
  return (
    <Tabs defaultValue={abas[inicial]?.rotulo ?? abas[0]?.rotulo} className="guia-abas">
      <TabsList aria-label={rotulo} className="w-full flex-wrap group-data-horizontal/tabs:h-auto">
        {abas.map(({ rotulo, icone }, i) => (
          <TabsTrigger key={rotulo} value={rotulo} id={`${id}-t${i}`} aria-controls={`${id}-p${i}`} className="min-h-11 basis-28 px-2 leading-tight whitespace-normal">
            <Icone nome={icone} />{rotulo}
          </TabsTrigger>
        ))}
      </TabsList>
      {abas.map(({ rotulo, children }, i) => (
        <TabsContent key={rotulo} value={rotulo} id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} forceMount className="rounded-md bg-fill-1 px-4 data-[state=inactive]:hidden">
          {children}
        </TabsContent>
      ))}
    </Tabs>
  )
}

function Chip({ children, icone, como: Tag = "span", nome }: Comum & { como?: "span" | "li"; nome?: boolean }) {
  return <Tag className={`guia-chip${nome ? " guia-chip-nome" : ""}`}><Icone nome={icone} />{children}</Tag>
}

function LinhaDoTempo({ children, rotulo }: Conteudo & { rotulo: string }) {
  return <ol className="guia-linha" aria-label={rotulo}>{children}</ol>
}

function Marco({ children, rotulo, nome, href, detalhes = [] }: Conteudo & {
  rotulo: string
  nome: string
  href?: string
  detalhes?: string[]
}) {
  return (
    <li className="guia-marco">
      <span className="guia-marco-rotulo">{rotulo}</span>
      <div>
        <strong>{href ? <a href={hrefPagina(href)}>{nome}</a> : nome}</strong>
        {children}
        {detalhes.length > 0 && (
          <ul className="guia-marco-detalhes">
            {detalhes.map((detalhe) => <Chip key={detalhe} como="li" nome>{detalhe}</Chip>)}
          </ul>
        )}
      </div>
    </li>
  )
}

const tiposAviso = {
  dica: { nome: "Dica", Icone: Lightbulb },
  atencao: { nome: "Atenção", Icone: TriangleAlert },
  importante: { nome: "Importante", Icone: OctagonAlert },
  requisito: { nome: "Requisito", Icone: ClipboardCheck },
}

export function Aviso({ children, tipo, titulo, id, class: extra }: Conteudo & {
  tipo: keyof typeof tiposAviso
  titulo?: string
  id?: string
  class?: string
}) {
  const { nome, Icone } = tiposAviso[tipo]
  return (
    <div className={`aviso aviso-${tipo}${extra ? ` ${extra}` : ""}`} role="note" id={id}>
      <p className="aviso-titulo">
        <Icone size={18} strokeWidth={1.75} aria-hidden="true" />
        <span>{titulo ? <><span className="sr-only">{nome}: </span>{titulo}</> : nome}</span>
      </p>
      <div>{children}</div>
    </div>
  )
}

export function Wing({ children, nome, num, escalas, arte, alt, id }: Conteudo & {
  nome: string
  num?: string
  escalas?: string
  arte: string
  alt: string
  id: string
}) {
  return (
    <section className="wing" id={id} aria-labelledby={`titulo-${id}`}>
      <img className="wing-img" {...imagemGuia(arte)} sizes={larguraMiolo} alt={alt} loading="lazy" />
      <CopiarLinkGuia ancora={id} rotulo={`Copiar link de ${nome}`} className="wing-copiar" />
      <BotaoFavorito id={id} nome={nome} soIcone />
      <div className="wing-head">
        <h3 id={`titulo-${id}`}>{nome}</h3>
        {num && !escalas && <span className="wing-num">{num}</span>}
        {escalas && (
          <span className="wing-escalas">
            Escalas {escalas.split(/,\s*/).map((escala, indice) => (
              <span key={escala}>
                {indice > 0 && ", "}
                {num === `CM ${escala}` ? <strong className="escala-cm">{num}</strong> : escala}
              </span>
            ))}
          </span>
        )}
      </div>
      <div className="bosses">{children}</div>
    </section>
  )
}

type DadosBoss = Conteudo & {
  nome: string
  texto?: string
  video?: string
  cm?: string
  guia?: string
  wiki?: string
  cmVida?: string
  cmLimite?: string
  cmEscala?: string
}

function DadosCm({ vida, limite, escala }: { vida?: string; limite?: string; escala?: string }) {
  const [normal, cm] = vida?.split(" → ") ?? []
  const unidade = cm?.replace(/^[~≈]?[\d.,]+\s*/, "")
  const vidaNormal = unidade && /^[~≈]?[\d.,]+$/.test(normal) ? `${normal} ${unidade}` : normal

  return (
    <div className="boss-cm-lado">
      <Icone nome="challenge-mode" />
      <strong>{escala ? <><span className="sr-only">Challenge Mode, </span>Escala {escala}</> : "Challenge Mode"}</strong>
      {(vida || limite) && (
        <dl className="boss-cm-dados">
          {vida && (
            <div>
              <dt>{cm ? "Vida" : "Vida no CM"}</dt>
              <dd className="boss-cm-vida">
                {cm && <>
                  <span className="boss-cm-normal"><span className="sr-only">Normal: </span>{vidaNormal}</span>
                  <ArrowDown size={16} aria-hidden="true" />
                </>}
                <span>{cm && <span className="sr-only">No Challenge Mode: </span>}{cm ?? vida}</span>
              </dd>
            </div>
          )}
          {limite && <div><dt>Tempo limite</dt><dd>{limite}</dd></div>}
        </dl>
      )}
    </div>
  )
}

export function Boss({ children, nome, texto, video, cm, guia, wiki, cmVida, cmLimite, cmEscala, agruparCm, fichaFractals }: DadosBoss & {
  agruparCm?: boolean
  fichaFractals?: boolean
}) {
  const [videoNormal, videoCm, ...referencias] = [
    { url: video, icone: Play, texto: "Vídeo", nome: `Vídeo de ${nome}` },
    { url: cm, icone: Play, texto: "CM", nome: `CM, vídeo do Challenge Mode de ${nome}` },
    { url: guia, icone: FileText, texto: "Guia", nome: `Guia em texto de ${nome}` },
    { url: wiki, icone: BookOpen, texto: "Wiki", nome: `${nome} na Wiki` },
  ].map(({ url, icone: IconeLink, texto, nome }) => url ? (
    <a key={texto} href={url} target="_blank" rel="noopener" aria-label={`${nome} (abre em nova aba)`}>
      <IconeLink size={16} aria-hidden="true" />{texto}
    </a>
  ) : null)

  const rotulo = fichaFractals ? undefined : texto ?? nome
  const ancora = children ? `cm-${slug(nome)}` : undefined
  const ficha = ancora && (
    <div className="boss-cm-corpo">
      <DadosCm vida={cmVida} limite={cmLimite} escala={cmEscala} />
      <div className="boss-cm-texto">
        <CopiarLinkGuia ancora={ancora} rotulo={`Copiar link do Challenge Mode de ${nome}`} className="boss-cm-copiar" />
        {children}
      </div>
    </div>
  )

  if (agruparCm && ancora) {
    return (
      <BossComFicha nome={nome} texto={rotulo} ancora={ancora}
        video={videoNormal} videoCm={videoCm} referencias={referencias} cmNoFim>
        {ficha}
      </BossComFicha>
    )
  }

  return (
    <div className="boss-conjunto">
      <div className="boss">
        {rotulo && <span>{rotulo}</span>}
        <div className="links">{videoNormal}{videoCm}{referencias}</div>
      </div>
      {ancora && (
        <details className="boss-cm" id={ancora}>
          <summary>
            O que muda no Challenge Mode<span className="sr-only"> de {nome}</span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          {ficha}
        </details>
      )}
    </div>
  )
}

function ImagemMarkdown({ src, width, sizes, ...props }: ComponentProps<"img">) {
  if (typeof src !== "string") throw new Error("Informe o arquivo da imagem no MDX.")
  const imagem = imagemGuia(src)
  const estilo = typeof width === "number" ? { maxWidth: width } : undefined
  return <img {...props} {...imagem} alt={props.alt ?? ""} loading="lazy" decoding="async" sizes={estilo ? sizes : "(min-width: 900px) 68ch, 100vw"} style={estilo} />
}

function Efeito({ nome, texto, soIcone, semBalao, id }: { nome: string; texto?: string; soIcone?: boolean; semBalao?: boolean; id?: string }) {
  const efeito = EFEITOS[nome]
  const src = iconeGuia(nome)
  if (!efeito || !src) throw new Error(`Efeito não encontrado: ${nome}`)
  const conteudo = <span className="efeito"><img src={src} className="emoji" alt={soIcone ? efeito.nome : ""} title={soIcone && semBalao ? efeito.nome : undefined} />{!soIcone && (texto ?? efeito.nome)}</span>
  return semBalao ? conteudo : <Termo id={id} def={efeito.def} nome={`${efeito.nome} · ${efeito.tipo}`}>{conteudo}</Termo>
}

function Mapa({ legenda, legendaOculta, de, para, pares, id }: { legenda: string; legendaOculta?: boolean; de: string; para: string; pares: [string, string][]; id?: string }) {
  return <Tabela id={id} legenda={legenda} legendaOculta={legendaOculta}><table><thead><tr><th scope="col">{de}</th><th scope="col"><span className="sr-only">Relação</span></th><th scope="col">{para}</th></tr></thead><tbody>{pares.map(([a, b]) => <tr key={`${a}-${b}`}><th scope="row">{EFEITOS[a] ? <Efeito nome={a} semBalao /> : a}</th><td aria-label="vira">→</td><td>{EFEITOS[b] ? <Efeito nome={b} semBalao /> : b}</td></tr>)}</tbody></table></Tabela>
}
function Obs({ children }: Conteudo) { return <p className="obs">{children}</p> }
const iconesBotao = { download: Download, github: ExternalLink }

function Botao({ children, href, download, externo, icone, tamanho, variante }: Conteudo & {
  href: string
  download?: boolean
  externo?: boolean
  icone?: keyof typeof iconesBotao
  tamanho?: string
  variante?: string
}) {
  const Icon = icone && iconesBotao[icone]
  return (
    <a className="guia-download" data-tamanho={tamanho} data-variante={variante} href={hrefPagina(href)}
      download={download} target={externo ? "_blank" : undefined} rel={externo ? "noopener" : undefined}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </a>
  )
}

function Dungeon({ children, nome, niveis, arte, alt, id }: Conteudo & { nome: string; niveis: string; arte: string; alt: string; id: string }) {
  const filhos = Children.toArray(children)
  const infos = filhos.filter((filho) => isValidElement(filho) && filho.type === Info)
  const paths = filhos.filter((filho) => isValidElement(filho) && filho.type === Path)
  return <section className="wing" id={id} aria-labelledby={`titulo-${id}`}>
    <img className="wing-img" {...imagemGuia(arte)} sizes={larguraMiolo} alt={alt} loading="lazy" />
    <CopiarLinkGuia ancora={id} rotulo={`Copiar link de ${nome}`} className="wing-copiar" />
    <BotaoFavorito id={id} nome={nome} soIcone />
    <div className="wing-head"><h3 id={`titulo-${id}`}>{nome}</h3>{niveis.split(',').map((nivel) => <span className="wing-num" key={nivel}>{nivel.trim()}</span>)}</div>
    <div className="bosses"><div>{infos}</div>{paths}</div>
  </section>
}
function Info({ children }: Conteudo) { return <p>{children}</p> }
function Path(props: { nome: string; video?: string; wiki?: string }) { return <Boss {...props} /> }

function Favoritos({ children, titulo, id }: Conteudo & { titulo: string; id: string }) {
  return <section className="favoritos" aria-labelledby={id}><h3 className="fav-titulo" id={id}>{titulo}</h3><ul className="featured-grid">{children}</ul></section>
}
function Favorito({ nome, url, para }: { nome: string; url: string; para?: string }) {
  const interno = url.startsWith("/")
  const IconeLink = interno ? ArrowRight : ArrowUpRight
  return <li className="featured"><a className="f-link" href={hrefPagina(url)} target={interno ? undefined : "_blank"} rel={interno ? undefined : "noopener"}>
    <span className="f-name">{nome}<IconeLink size={16} aria-hidden="true" /></span>
    {para && <span className="f-para">{para}</span>}<span className="f-url">{interno ? "Guia no site" : new URL(url).hostname.replace(/^www\./, "")}</span>
    {!interno && <span className="sr-only"> (abre em nova aba)</span>}
  </a></li>
}
function Recurso({ children, nome, url, novo, id }: Conteudo & { nome: string; url: string; novo?: boolean; id: string }) {
  return <div className="resource"><div className="res-head"><h3 className="res-name" id={id}>{nome}</h3>{novo && <span className="selo-novo">Novo</span>}</div>
    <div className="res-desc">{children}</div><a className="res-url" href={url} target="_blank" rel="noopener"><span className="sr-only">{nome}: </span>{url}<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> (abre em nova aba)</span></a>
  </div>
}

const blocosMdx = { Aba, Abas, Aviso, Banner, Boss, Botao, Card, CardImagem, Chip, Dungeon, Efeito, Favorito, Favoritos, Info, Item, LinhaDoTempo, Mapa, Marco, Obs, Path, Recurso, Tabela, Termo, Wing, img: ImagemMarkdown }
const blocosMdxRaids = { ...blocosMdx, Boss: (props: DadosBoss) => <Boss {...props} agruparCm /> }
const blocosMdxFractals = { ...blocosMdx, Boss: (props: DadosBoss) => <Boss {...props} agruparCm fichaFractals /> }

export { Tabela, Termo }
