import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full resize-none rounded-[14px] border-[1.5px] border border-border bg-foreground/[0.02] px-2.5 py-2 text-base text-card-foreground transition-[color,border-color] duration-150 outline-none placeholder:text-muted-foreground focus-visible:border-foreground/50 focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-[13px]",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
