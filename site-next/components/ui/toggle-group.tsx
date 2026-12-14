"use client"

import type { ComponentProps } from "react"
import { CheckIcon } from "lucide-react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

export function ToggleGroup({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn("flex flex-wrap gap-1", className)} {...props} />
}

export function ToggleGroupItem({ className, children, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        "group/toggle inline-flex min-h-control min-w-control items-center gap-1.5 rounded-md border border-border bg-fill-1 px-2.5 text-small font-medium text-muted-foreground hover:border-border-hover active:bg-fill-2 data-[state=on]:border-primary-border data-[state=on]:bg-primary-bg data-[state=on]:text-primary-text",
        className,
      )}
      {...props}
    >
      <span className="grid size-3.5 shrink-0 place-items-center rounded-[3px] border border-border-field-hover group-data-[state=on]/toggle:border-primary group-data-[state=on]/toggle:bg-primary group-data-[state=on]/toggle:text-primary-foreground" aria-hidden="true">
        <CheckIcon className="size-3 opacity-0 group-data-[state=on]/toggle:opacity-100" strokeWidth={2} />
      </span>
      {children}
    </ToggleGroupPrimitive.Item>
  )
}
