"use client"

import * as React from "react"

import { useLoop } from "@/registry/fujin/lib/motion-text/use-loop"
import {
  useTypewriter,
  type TypewriterOptions,
} from "@/registry/fujin/lib/motion-text/use-typewriter"
import { cn } from "@/registry/fujin/lib/utils"

type TypewriterTextProps = Omit<React.ComponentProps<"span">, "children"> &
  TypewriterOptions & {
    /** Typed one after another. */
    lines: string[]
    /** Show the blinking caret. */
    cursor?: boolean
    /** Classes for the caret (it takes the text colour by default). */
    cursorClassName?: string
  }

/* On half the time, off half the time, with no fade: a real caret. */
const BLINK: Keyframe[] = [
  { opacity: 1 },
  { opacity: 1, offset: 0.5 },
  { opacity: 0, offset: 0.5 },
  { opacity: 0 },
]

/**
 * Text that types itself, line after line: each line is typed, held,
 * deleted and followed by the next, with a blinking caret. The longest line
 * reserves the space, so nothing around it moves. Screen readers get the
 * first line.
 */
function TypewriterText({
  lines,
  cursor = true,
  cursorClassName,
  typeSpeed,
  deleteSpeed,
  pause,
  delay,
  loop,
  trigger,
  enabled = true,
  className,
  ...props
}: TypewriterTextProps) {
  const { ref, reducedMotion } = useTypewriter<HTMLSpanElement>(lines, {
    typeSpeed,
    deleteSpeed,
    pause,
    delay,
    loop,
    trigger,
    enabled,
  })
  const { ref: caretRef } = useLoop<HTMLSpanElement>(BLINK, { duration: 1000, enabled })
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), "")
  const first = lines[0] ?? ""

  return (
    <span
      data-slot="typewriter-text"
      className={cn("inline-grid text-left align-bottom", className)}
      {...props}
    >
      <span className="sr-only">{first}</span>
      {/* Holds the width of the longest line. */}
      <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre">
        {longest}
        {cursor ? "\u2009" : null}
      </span>
      <span aria-hidden className="col-start-1 row-start-1 whitespace-pre">
        <span ref={ref}>{first}</span>
        {cursor && enabled && !reducedMotion ? (
          <span
            ref={caretRef}
            data-slot="typewriter-text-caret"
            className={cn(
              "ml-px inline-block h-[1.05em] w-[0.08em] min-w-px translate-y-[0.14em] rounded-full bg-current",
              cursorClassName
            )}
          />
        ) : null}
      </span>
    </span>
  )
}

export { TypewriterText }
export type { TypewriterTextProps }
