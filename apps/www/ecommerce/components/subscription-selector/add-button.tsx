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
 * Label, spinner, tick: three faces in one slot, so the button keeps its
 * width. Each face rises 4px as it fades in (150ms). The label carries the
 * total, so the shopper reads the price they are agreeing to on the button
 * they press.
 */
export function AddButton({
  status,
  label,
  addedLabel = "Added to bag",
  className,
  onClick,
  ...props
}: AddButtonProps) {
  return (
    <Button
      data-slot="add-button"
      data-status={status}
      aria-busy={status === "adding" || undefined}
      className={cn(
        // aria-disabled, not disabled: the button keeps focus and can
        // explain itself when pressed, but must still look unavailable.
        "h-12 overflow-hidden text-[15px] aria-disabled:cursor-not-allowed aria-disabled:opacity-55",
        className
      )}
      onClick={(event) => {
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
          className="inline-flex items-center gap-2 tabular-nums"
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
