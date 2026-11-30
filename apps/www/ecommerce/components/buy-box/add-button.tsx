"use client"

import type * as React from "react"
import { CheckIcon, Loader2Icon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/registry/fujin/ui/button"

import type { AddStatus } from "./use-add-status"

type AddButtonProps = Omit<ButtonProps, "children" | "loading"> & {
  status: AddStatus
  label: React.ReactNode
  addedLabel?: React.ReactNode
}

/*
 * The primary action, with three faces: the label, a spinner while the
 * request is in flight, and a tick with "Added" once it lands. Each face
 * rises 4px as it fades in (150ms), so the change reads as a confirmation
 * rather than a flicker. The faces share one slot in the same tree, so the
 * button never changes width and nothing re-mounts mid-animation.
 */
export function AddButton({
  status,
  label,
  addedLabel = "Added",
  className,
  onClick,
  ...props
}: AddButtonProps) {
  return (
    <Button
      data-slot="add-button"
      data-status={status}
      aria-busy={status === "adding" || undefined}
      className={cn("h-12 overflow-hidden text-[15px]", className)}
      onClick={(event) => {
        // Stays focusable while busy, but a second press does nothing.
        if (status === "adding") return
        onClick?.(event)
      }}
      {...props}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={status}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="inline-flex items-center gap-2"
        >
          {status === "adding" ? (
            <>
              <Loader2Icon
                aria-hidden
                className="size-4 animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]"
              />
              <span className="sr-only">Adding</span>
            </>
          ) : status === "added" ? (
            <>
              <CheckIcon aria-hidden className="size-4" />
              {addedLabel}
            </>
          ) : (
            label
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}
