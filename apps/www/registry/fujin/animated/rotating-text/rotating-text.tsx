"use client"

import * as React from "react"

import {
  ROTATE_WIDTH_MS,
  useRotate,
} from "@/registry/fujin/lib/motion-text/use-rotate"
import { cn } from "@/registry/fujin/lib/utils"

type RotatingTextProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The words, in turn. Screen readers hear the first. */
  words: string[]
  /** Ms each word stays. */
  interval?: number
  /** Ms between letters. */
  stagger?: number
  /** Ms before the first word flows in, to join an entrance. Leave out to show it at once. */
  delay?: number
  /** Off: shows the first word. */
  animated?: boolean
}

/**
 * One word that changes in place: the old letters lift away and blur out,
 * the new ones rise in from a blur, and the box eases to the new width so the
 * line around it glides. With `delay`, the first word flows in too.
 */
function RotatingText({
  words,
  interval,
  stagger,
  delay,
  animated = true,
  className,
  ...props
}: RotatingTextProps) {
  const { index, previous, boxRef, inRef, outRef } = useRotate({
    count: words.length,
    interval,
    stagger,
    delay,
    enabled: animated,
  })

  const letters = (word: string) =>
    Array.from(word).map((letter, i) => (
      <span key={i} data-letter className="inline-block whitespace-pre">
        {letter}
      </span>
    ))

  return (
    <span data-slot="rotating-text" className={cn("inline-block", className)} {...props}>
      <span className="sr-only">{words[0]}</span>
      <span
        ref={boxRef}
        aria-hidden
        style={{ transitionDuration: `${ROTATE_WIDTH_MS}ms` }}
        className="inline-grid overflow-hidden pb-[0.12em] align-bottom transition-[width] ease-[cubic-bezier(0.16,1,0.3,1)] *:[grid-area:1/1]"
      >
        <span key={`in-${index}`} ref={inRef} className="w-max">
          {letters(words[index] ?? "")}
        </span>
        {previous >= 0 ? (
          <span key={`out-${previous}`} ref={outRef} className="w-max">
            {letters(words[previous] ?? "")}
          </span>
        ) : null}
      </span>
    </span>
  )
}

export { RotatingText }
export type { RotatingTextProps }
