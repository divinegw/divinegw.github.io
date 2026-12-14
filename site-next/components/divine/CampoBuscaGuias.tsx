import type { ComponentProps, ReactNode } from "react"
import { SearchIcon } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export function CampoBuscaGuias({ complemento, className, ...props }: ComponentProps<typeof Input> & {
  complemento?: ReactNode
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <SearchIcon strokeWidth={1.75} className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
      <Input type="search" autoComplete="off" spellCheck={false} enterKeyHint="search" {...props} className={cn("peer pl-9", className)} />
      {complemento}
    </div>
  )
}
