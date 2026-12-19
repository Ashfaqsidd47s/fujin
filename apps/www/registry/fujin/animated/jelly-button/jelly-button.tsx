"use client"

import * as React from "react"

import { useJelly } from "@/registry/fujin/lib/jelly-button/use-jelly"
import { cn } from "@/registry/fujin/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

type JellyButtonProps = React.ComponentProps<typeof Button> & {
  /** Any CSS colour for the jelly. Keep it deep enough for white text. */
  jellyColor?: string
  /** 0-2: how far it squashes and wobbles. */
  intensity?: number
  /** Off: a still, glossy button. */
  enabled?: boolean
}

/* Grape: the info blue toward red, a little deeper for white text. */
const GRAPE =
  "color-mix(in oklch, color-mix(in oklch, var(--info) 45%, var(--destructive)) 78%, black)"

/**
 * A Fujin `Button` made of jelly: glossy and lit from inside, it squashes
 * when pressed (pointer, Space or Enter), springs back past its size and
 * wobbles to rest. A small wobble greets the mouse on hover.
 */
function JellyButton({
  jellyColor = GRAPE,
  intensity = 1,
  enabled = true,
  className,
  style,
  children,
  ref,
  ...props
}: JellyButtonProps) {
  const { ref: jellyRef } = useJelly<HTMLButtonElement>({ intensity, enabled })
  const setRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      jellyRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [jellyRef, ref]
  )

  return (
    <Button
      ref={setRef}
      data-slot="jelly-button"
      style={(state) =>
        ({
          "--jelly": jellyColor,
          ...(typeof style === "function" ? style(state) : style),
        }) as React.CSSProperties
      }
      className={cn(
        "relative isolate overflow-hidden rounded-full border-0 font-semibold text-white",
        "bg-(--jelly) bg-[radial-gradient(130%_100%_at_50%_0%,color-mix(in_oklab,var(--jelly)_55%,white),var(--jelly)_58%,color-mix(in_oklab,var(--jelly)_72%,black))] hover:bg-(--jelly)",
        "shadow-[inset_0_1px_1px_0_color-mix(in_oklab,white_75%,transparent),inset_0_-7px_12px_-4px_color-mix(in_oklab,var(--jelly)_45%,white),0_12px_24px_-10px_color-mix(in_oklab,var(--jelly)_85%,transparent),0_2px_3px_-1px_color-mix(in_oklab,var(--jelly)_55%,black)]",
        "[text-shadow:0_1px_1px_color-mix(in_oklab,var(--jelly)_55%,black)] transition-[filter] hover:brightness-[1.06] active:brightness-95",
        className
      )}
      {...props}
    >
      {/* The wet shine across the top. */}
      <span
        aria-hidden
        data-slot="jelly-button-shine"
        className="pointer-events-none absolute inset-x-[10%] top-px -z-10 h-1/2 rounded-[inherit] bg-linear-to-b from-white/30 via-white/8 to-white/0"
      />
      {children}
    </Button>
  )
}

export { JellyButton }
export type { JellyButtonProps }
