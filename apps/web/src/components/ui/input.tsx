import * as React from "react"
import { Input as InputPrimitive } from "@ui-sdk/react/input"
import { cn } from "cn"

function Input({
  className,
  type,
  ...props
}: React.ComponentProps<typeof InputPrimitive>) {
  return (
    <InputPrimitive
      type={type}
      className={cn(
        "h-10 w-full min-w-0 rounded-[12px] border-[1.5px] border-border bg-background px-3.5 py-1 text-base text-foreground transition-[color,border-color] duration-150 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-normal file:text-foreground placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-[14px]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
