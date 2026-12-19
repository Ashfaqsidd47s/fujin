"use client"

import * as React from "react"

import { useLoop } from "@/registry/fujin/lib/motion-text/use-loop"
import { cn } from "@/registry/fujin/lib/utils"

type ShinyTextProps = React.ComponentProps<"span"> & {
  /** Seconds for one sweep (pause included). */
  speed?: number
  /** Off: plain text in the base colour. */
  animated?: boolean
}

/**
 * Text with a glint that sweeps across it now and then. Colours come from
 * `--shiny-base` (default muted foreground) and `--shiny-glint` (default
 * foreground); set them on the element to change them.
 */
function ShinyText({ speed = 3, animated = true, className, style, ...props }: ShinyTextProps) {
  const { ref } = useLoop<HTMLSpanElement>(
    [
      { backgroundPosition: "120% 0" },
      { backgroundPosition: "-20% 0", offset: 0.7 },
      { backgroundPosition: "-20% 0" },
    ],
    { duration: speed * 1000, easing: "ease-in-out", enabled: animated }
  )
  return (
    <span
      ref={ref}
      data-slot="shiny-text"
      style={
        {
          backgroundImage:
            "linear-gradient(110deg, var(--shiny-base) 40%, var(--shiny-glint) 50%, var(--shiny-base) 60%)",
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "[--shiny-base:var(--muted-foreground)] [--shiny-glint:var(--foreground)] bg-size-[250%_100%] bg-clip-text bg-position-[-20%_0] text-transparent",
        className
      )}
      {...props}
    />
  )
}

export { ShinyText }
export type { ShinyTextProps }
