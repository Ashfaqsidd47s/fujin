"use client"

import * as React from "react"

import {
  useDecrypt,
  type DecryptOptions,
} from "@/registry/fujin/lib/motion-text/use-decrypt"
import { cn } from "@/registry/fujin/lib/utils"

type DecryptedTextProps = Omit<React.ComponentProps<"span">, "children"> &
  DecryptOptions & {
    text: string
  }

/**
 * Text that arrives scrambled and resolves, left to right, into the real
 * characters. Best in a monospace face, so nothing shifts while it settles.
 * Screen readers get the real text only.
 */
function DecryptedText({
  text,
  trigger,
  speed,
  delay,
  glyphs,
  enabled,
  className,
  ...props
}: DecryptedTextProps) {
  const { ref } = useDecrypt<HTMLSpanElement>(text, { trigger, speed, delay, glyphs, enabled })
  return (
    <span data-slot="decrypted-text" className={cn("whitespace-pre", className)} {...props}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden>
        {text}
      </span>
    </span>
  )
}

export { DecryptedText }
export type { DecryptedTextProps }
