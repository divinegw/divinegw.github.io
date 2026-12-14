import { Children, cloneElement, isValidElement, useId, type ComponentProps, type ReactNode } from "react"

type PropsElemento = ComponentProps<"td"> & { "data-numerico"?: string }

const numero = "[+-]?\\d+(?:[.,]\\d+)*%?"
const valorNumerico = new RegExp(`^${numero}(?:\\s*(?:a|–|−|-)\\s*${numero})?$`)

function texto(no: ReactNode): string {
  if (typeof no === "string" || typeof no === "number") return String(no)
  if (isValidElement<PropsElemento>(no)) return texto(no.props.children)
  return Array.isArray(no) ? no.map(texto).join("") : ""
}

function colunasNumericas(conteudo: ReactNode) {
  const linhas = Children.toArray(conteudo).flatMap((secao) => {
    if (!isValidElement<PropsElemento>(secao) || (secao.type !== "thead" && secao.type !== "tbody")) return []
    return Children.toArray(secao.props.children)
  }).flatMap((linha) => {
    if (!isValidElement<PropsElemento>(linha) || linha.type !== "tr") return []
    return [Children.toArray(linha.props.children).filter(isValidElement<PropsElemento>)]
  })
  const [cabecalho, ...valores] = linhas
  return cabecalho?.map((celula, coluna) => {
    if (celula.props.style?.textAlign === "right" || celula.props.align === "right") return true
    const dados = valores.map((linha) => texto(linha[coluna]).trim()).filter(Boolean)
    return dados.length > 0 && dados.every((valor) => valorNumerico.test(valor))
  }) ?? []
}

function alinhaTabela(conteudo: ReactNode) {
  const colunas = colunasNumericas(conteudo)
  return Children.map(conteudo, (secao) => {
    if (!isValidElement<PropsElemento>(secao) || (secao.type !== "thead" && secao.type !== "tbody")) return secao
    return cloneElement(secao, {}, Children.map(secao.props.children, (linha) => {
      if (!isValidElement<PropsElemento>(linha) || linha.type !== "tr") return linha
      return cloneElement(linha, {}, Children.map(linha.props.children, (celula, coluna) => {
        if (!colunas[coluna] || !isValidElement<PropsElemento>(celula)) return celula
        return cloneElement(celula, {
          "data-numerico": "",
          style: { ...celula.props.style, textAlign: "end" },
        })
      }))
    }))
  })
}

export function Tabela({ children, legenda, legendaOculta, id }: {
  children?: ReactNode
  legenda: string
  legendaOculta?: boolean
  id?: string
}) {
  const idGerado = useId()
  const idLegenda = id ?? idGerado
  const tabela = Children.map(children, (child) => {
    if (!isValidElement<PropsElemento>(child) || child.type !== "table") return child
    return cloneElement(child, {}, <>
      <caption id={idLegenda} className={legendaOculta ? "sr-only" : undefined}>{legenda}</caption>
      {alinhaTabela(child.props.children)}
    </>)
  })
  return <div className="tabela" data-tabela role="region" aria-labelledby={idLegenda}>{tabela}</div>
}
