"use client"

import * as React from "react"

import { cn } from "@/registry/fujin/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  useMagnetic,
  type MagneticOptions,
} from "@/registry/fujin/lib/magnetic-button/use-magnetic"

type MagneticProps = React.ComponentProps<"span"> & MagneticOptions

/**
 * Makes anything inside it lean toward a nearby cursor. Mark inner content
 * with `data-magnetic-inner` to have it lean further.
 */
export function Magnetic({
  strength,
  radius,
  inner,
  enabled,
  className,
  children,
  ...props
}: MagneticProps) {
  const { measureRef, targetRef } = useMagnetic({ strength, radius, inner, enabled })
  return (
    <span
      ref={measureRef}
      data-slot="magnetic"
      className={cn("inline-block", className)}
      {...props}
    >
      <span
        ref={targetRef}
        data-slot="magnetic-target"
        className="inline-block will-change-transform"
      >
        {children}
      </span>
    </span>
  )
}

type MagneticButtonProps = React.ComponentProps<typeof Button> &
  MagneticOptions & {
    /** Classes for the magnetic wrapper (the button gets `className`). */
    wrapperClassName?: string
  }

/** A Fujin `Button` that leans toward the cursor; its label leans further. */
export function MagneticButton({
  strength,
  radius,
  inner,
  enabled,
  wrapperClassName,
  children,
  ...props
}: MagneticButtonProps) {
  return (
    <Magnetic
      strength={strength}
      radius={radius}
      inner={inner}
      enabled={enabled}
      className={wrapperClassName}
    >
      <Button data-slot="magnetic-button" {...props}>
        <span data-magnetic-inner="" className="inline-flex items-center gap-[inherit]">
          {children}
        </span>
      </Button>
    </Magnetic>
  )
}
