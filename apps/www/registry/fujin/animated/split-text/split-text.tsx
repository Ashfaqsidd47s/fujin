"use client"

import * as React from "react"

import {
  plainText,
  splitWords,
  type TextSegment,
} from "@/registry/fujin/lib/motion-text/split"
import {
  useReveal,
  type RevealOptions,
} from "@/registry/fujin/lib/motion-text/use-reveal"
import { cn } from "@/registry/fujin/lib/utils"

type SplitTextProps = Omit<React.HTMLAttributes<HTMLElement>, "children"> &
  RevealOptions & {
    /** The text: a string, or runs with their own classes for accent words. */
    text: TextSegment | TextSegment[]
    /** Animate each word, or each letter. */
    by?: "words" | "letters"
    /** The element to render, e.g. "h1". */
    as?: "span" | "p" | "h1" | "h2" | "h3" | "div"
  }

/**
 * Text that rises in piece by piece, each piece fading and sharpening from a
 * blur. Screen readers get the whole text once; the pieces are hidden from
 * them.
 */
function SplitText({
  text,
  by = "words",
  as: Tag = "span",
  trigger,
  delay,
  stagger,
  duration,
  blur,
  enabled,
  className,
  ...props
}: SplitTextProps) {
  const { ref } = useReveal<HTMLSpanElement>({
    trigger,
    delay,
    stagger: stagger ?? (by === "letters" ? 24 : 60),
    duration,
    blur,
    enabled,
  })
  const words = splitWords(text)

  return (
    <Tag data-slot="split-text" className={className} {...props}>
      <span className="sr-only">{plainText(text)}</span>
      <span ref={ref} aria-hidden>
        {words.map((word, i) => (
          <React.Fragment key={word.key}>
            {i > 0 ? " " : null}
            {by === "words" ? (
              <span data-piece className={cn("inline-block", word.className)}>
                {word.text}
              </span>
            ) : (
              <span className={cn("inline-block whitespace-nowrap", word.className)}>
                {word.letters.map((letter, j) => (
                  <span key={j} data-piece className="inline-block">
                    {letter}
                  </span>
                ))}
              </span>
            )}
          </React.Fragment>
        ))}
      </span>
    </Tag>
  )
}

export { SplitText }
export type { SplitTextProps }
