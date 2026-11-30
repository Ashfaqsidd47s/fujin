"use client"

import * as React from "react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

const curve = (points: readonly number[]) => `cubic-bezier(${points.join(",")})`

/*
 * The form and its success message share one grid cell, so the block is
 * always as tall as the taller of the two and nothing around it moves when
 * one replaces the other.
 *
 * Plain CSS transitions do the swap: the form fades out, then the message
 * fades in and rises 8px. `visibility` switches instantly on the way in and
 * only after the fade on the way out, so the hidden half can never be
 * focused or read out, and the message can take focus the moment it shows.
 */
export function FormSwap({
  success,
  form,
  done,
  focusRef,
  className,
}: {
  success: boolean
  form: React.ReactNode
  done: React.ReactNode
  /** Receives focus when the message appears: the form it replaces had it. */
  focusRef: React.RefObject<HTMLElement | null>
  className?: string
}) {
  React.useEffect(() => {
    if (success) focusRef.current?.focus()
  }, [success, focusRef])

  const fast = `${duration.fast}s`
  const base = `${duration.base}s`

  return (
    <div data-slot="newsletter-swap" className={cn("grid", className)}>
      <div
        data-slot="newsletter-form-slot"
        inert={success}
        className={cn(
          "col-start-1 row-start-1 min-w-0",
          success && "invisible opacity-0"
        )}
        style={{
          transition: `opacity ${fast} ${curve(ease.in)}, visibility 0s linear ${success ? fast : "0s"}`,
        }}
      >
        {form}
      </div>
      <div
        data-slot="newsletter-success-slot"
        inert={!success}
        className={cn(
          "col-start-1 row-start-1 min-w-0",
          success
            ? "visible translate-y-0 opacity-100"
            : "invisible translate-y-2 opacity-0 motion-reduce:translate-y-0"
        )}
        style={{
          transition: success
            ? `opacity ${base} ${curve(ease.out)} ${fast}, translate ${base} ${curve(ease.out)} ${fast}, visibility 0s`
            : `opacity ${fast} ${curve(ease.in)}, translate 0s linear ${fast}, visibility 0s linear ${fast}`,
        }}
      >
        {done}
      </div>
    </div>
  )
}
