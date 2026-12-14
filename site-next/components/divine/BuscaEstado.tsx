"use client"

import { useCallback, useRef, useState } from "react"

import { buscaNoIndice, normaliza, preparaIndice, type IndiceBusca } from "@/lib/busca"

export function useIndiceBusca() {
  const [indice, setIndice] = useState<IndiceBusca | null>(null)
  const [erro, setErro] = useState(false)
  const requisicao = useRef<Promise<void> | null>(null)

  const carregaIndice = useCallback(() => {
    if (requisicao.current) return
    setErro(false)
    requisicao.current = fetch(process.env.NODE_ENV === "development" ? "/dados/busca-local.json" : "/busca.json")
      .then((resposta) => {
        if (!resposta.ok) throw new Error("Índice indisponível")
        return resposta.json()
      })
      .then((entradas) => setIndice(preparaIndice(entradas)))
      .catch(() => {
        requisicao.current = null
        setErro(true)
      })
  }, [])

  return { indice, erro, carregaIndice }
}

export function useEstadoBusca() {
  const [texto, setTexto] = useState("")
  const { indice, erro, carregaIndice } = useIndiceBusca()
  const bruto = texto.trim()
  const consulta = normaliza(bruto)
  const resultado = indice && consulta ? buscaNoIndice(indice, consulta) : null
  return { texto, setTexto, carregaIndice, erro, bruto, consulta, resultado }
}
