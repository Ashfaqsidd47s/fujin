"use client"

import type * as React from "react"

import { cn } from "@/lib/utils"
import { FieldDescription, FieldError } from "@/registry/fujin/ui/field"

/*
 * The one line under the email field. It always holds something (the
 * error, a typo hint, or the quiet promise), so the form never grows or
 * shrinks when an error appears. All three are wired to the input with
 * aria-describedby by the Field.
 */
export function FieldMessage({
  error,
  suggestion,
  onAcceptSuggestion,
  hint,
  className,
  errorClassName,
  errorIcon,
  linkClassName,
}: {
  error: string | null
  suggestion: string | null
  onAcceptSuggestion: () => void
  hint: React.ReactNode
  className?: string
  errorClassName?: string
  /** For surfaces where colour alone cannot mark an error. */
  errorIcon?: React.ReactNode
  linkClassName?: string
}) {
  return (
    <div data-slot="newsletter-message" className={cn("min-h-5", className)}>
      {error ? (
        <FieldError errors={[error]} className={errorClassName}>
          {errorIcon}
          {error}
        </FieldError>
      ) : suggestion ? (
        <FieldDescription className="text-inherit">
          Did you mean{" "}
          <button
            type="button"
            onClick={onAcceptSuggestion}
            className={cn(
              "cursor-pointer rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring",
              linkClassName
            )}
          >
            {suggestion}
          </button>
          ?
        </FieldDescription>
      ) : (
        <FieldDescription className="text-inherit">{hint}</FieldDescription>
      )}
    </div>
  )
}
