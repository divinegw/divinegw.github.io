import { describe, expect, it } from "vitest"
import { buscaNoIndice, normaliza, preparaIndice } from "@/lib/busca"

const fractals = "/guias/fractals.html"
const raids = "/guias/raids.html"
const indice = preparaIndice([
  { t: "Volcanic", g: "Fractals", c: "Todas as Fractals", h: `${fractals}#volcanic`, escalas: [1, 28, 52, 91] },
  { t: "Molten Boss", g: "Fractals", c: "Todas as Fractals", h: `${fractals}#molten-boss`, escalas: [10, 40, 69, 89] },
  { t: "Sunqua Peak", g: "Fractals", c: "Todas as Fractals", h: `${fractals}#sunqua-peak`, escalas: [24, 49, 74, 98] },
  { t: "O que muda no CM de Sunqua Peak", g: "Fractals", c: "Sunqua Peak", h: `${fractals}#cm-sunqua-peak`, escalaCm: 98, b: "Harbinger of Woe" },
  { t: "Wing 1", g: "Raids", c: "", h: `${raids}#secao-1`, b: "Veja como lidar com as Seekers." },
  { t: "Wing 10", g: "Raids", c: "", h: `${raids}#exemplo-numerico` },
])

describe("busca por escala de Fractals", () => {
  it.each(["98", "Escala 98", "Fractal 98"])("prioriza o encontro normal em %s", (consulta) => {
    expect(buscaNoIndice(indice, normaliza(consulta)).itens[0]).toMatchObject({
      h: `${fractals}#sunqua-peak`, escalaConsultada: { numero: 98, modo: "normal" },
    })
  })

  it("separa números inteiros sem perder resultados exatos de outros guias", () => {
    expect(buscaNoIndice(indice, "1").itens.map(({ h }) => h)).toEqual([`${fractals}#volcanic`, `${raids}#secao-1`])
    const filtrado = buscaNoIndice(indice, "1", new Set([raids]))
    expect(filtrado.itens.map(({ h }) => h)).toEqual([`${raids}#secao-1`])
    expect(filtrado.paginas).toEqual(new Set([fractals, raids]))
  })

  it("abre só a ficha da escala pedida e indica quando a escala tem apenas modo normal", () => {
    expect(buscaNoIndice(indice, "cm 98").itens[0]).toMatchObject({
      h: `${fractals}#cm-sunqua-peak`, escalaConsultada: { numero: 98, modo: "cm" },
    })
    expect(buscaNoIndice(indice, "cm 24").itens).toMatchObject([{
      h: `${fractals}#sunqua-peak`, escalaConsultada: { numero: 24, modo: "sem-cm" },
    }])
  })

  it.each([
    ["sunqua peak", `${fractals}#sunqua-peak`],
    ["harbinger of woe", `${fractals}#cm-sunqua-peak`],
    ["seekers", `${raids}#secao-1`],
  ])("preserva a consulta textual %s", (consulta, href) => {
    expect(buscaNoIndice(indice, consulta).itens[0]?.h).toBe(href)
  })
})
