"use client"

import { useSyncExternalStore } from "react"

import { Badge } from "@/components/ui/badge"

const subscreve = () => () => {}
const visivelNaExportacao = () => true

export function SeloRecente({ expira }: { expira: number }) {
  const visivel = useSyncExternalStore(subscreve, () => Date.now() <= expira, visivelNaExportacao)
  return visivel ? <Badge variant="ouro">Novo</Badge> : null
}
