export type EntradaBusca = {
  t: string; g: string; c: string; h: string; b?: string
  escalas?: number[]
  escalaCm?: number
}

export const LIMITE_BUSCA = 8
export const normaliza = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
const paginaDaBusca = (href: string) => href.split("#", 1)[0]

export function preparaIndice(entradas: EntradaBusca[]) {
  return entradas.map((entrada) => ({
    ...entrada,
    titulo: normaliza(entrada.t),
    capitulo: normaliza(entrada.c),
    guia: normaliza(entrada.g),
    corpo: normaliza(entrada.b ?? ""),
  }))
}

export type IndiceBusca = ReturnType<typeof preparaIndice>
export type ItemBusca = IndiceBusca[number] & {
  escalaConsultada?: { numero: number; modo: "normal" | "cm" | "sem-cm" }
}

function consultaDeEscala(consulta: string, indice: IndiceBusca) {
  const partes = /^(?:(escala|fractal|cm|challenge\s+mode)\s+)?([1-9]\d?|100)$/.exec(consulta)
  if (!partes) return

  const [, prefixo, escala] = partes
  const numero = Number(escala)
  const normal = indice.find((entrada) => entrada.escalas?.includes(numero))
  if (!normal) return

  const pediuCm = prefixo === "cm" || prefixo?.startsWith("challenge")
  const ficha = pediuCm ? indice.find((entrada) => entrada.escalaCm === numero) : undefined
  const entrada: ItemBusca = {
    ...(ficha ?? normal),
    escalaConsultada: { numero, modo: ficha ? "cm" : pediuCm ? "sem-cm" : "normal" },
  }
  return { entrada, normal, prefixo, numero }
}

// Mantém a ordem da busca do Astro: guias, nomes mais próximos e depois o contexto do item.
export function buscaNoIndice(indice: IndiceBusca, consulta: string, paginasPermitidas?: ReadonlySet<string>) {
  const termos = consulta.split(/\s+/)
  const inicioPalavra = new RegExp(`(^|[^a-z0-9])${consulta.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`)
  const escala = consultaDeEscala(consulta, indice)
  const numeroExato = escala && new RegExp(`\\b${escala.numero}\\b`)
  const achados = indice.flatMap<{ entrada: ItemBusca; ordem: number }>((entrada) => {
    if (escala) {
      if (entrada === escala.normal) return [{ entrada: escala.entrada, ordem: -Infinity }]
      if (escala.prefixo || paginaDaBusca(entrada.h) === paginaDaBusca(escala.normal.h)) return []
    }
    const { titulo, capitulo, guia, corpo } = entrada
    const noConteudo = (termo: string) => [titulo, capitulo, corpo].some((texto) =>
      numeroExato ? numeroExato.test(texto) : texto.includes(termo))
    if (!termos.every((termo) => noConteudo(termo) || guia.includes(termo))) return []
    if (!termos.some(noConteudo)) return []

    const tipo = !entrada.h.includes("#") ? 0 : entrada.c === "" ? 1 : 2
    let proximidade = 4
    if (titulo === consulta) proximidade = 0
    else if (titulo.startsWith(consulta)) proximidade = 1
    else if (inicioPalavra.test(titulo)) proximidade = 2
    else if (titulo.includes(consulta)) proximidade = 3
    if (tipo === 0 && proximidade <= 3) proximidade = -1

    return [{ entrada, ordem: proximidade * 10000 + tipo * 1000 + entrada.t.length }]
  }).sort((a, b) => a.ordem - b.ordem)

  // A listagem precisa de todos os guias encontrados, inclusive depois do limite do painel.
  const paginas = new Set(achados.map(({ entrada }) => paginaDaBusca(entrada.h)))
  const visiveis = paginasPermitidas
    ? achados.filter(({ entrada }) => paginasPermitidas.has(paginaDaBusca(entrada.h)))
    : achados

  return { paginas, total: visiveis.length, itens: visiveis.slice(0, LIMITE_BUSCA).map(({ entrada }) => entrada) }
}
