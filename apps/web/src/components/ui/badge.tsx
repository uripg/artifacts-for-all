import type * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-[4px] border border-transparent px-1.5 py-0 text-[11px] font-normal whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/85",
        secondary:
          "border-border/60 bg-foreground/[0.05] text-muted-foreground [a]:hover:bg-foreground/[0.08]",
        destructive:
          "border-destructive/25 bg-destructive/15 text-destructive [a]:hover:bg-destructive/20",
        outline:
          "border-border text-muted-foreground [a]:hover:bg-accent [a]:hover:text-foreground",
        ghost:
          "hover:bg-accent hover:text-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: React.ComponentProps<"span"> & { render?: RenderProp } & VariantProps<
    typeof badgeVariants
  >) {
  return renderElement(
    "span",
    mergeProps(
      { "data-slot": "badge", "data-variant": variant },
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render
  )
}

export { Badge, badgeVariants }
