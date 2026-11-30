"use client"

import * as React from "react"
import { CheckIcon, SearchIcon, ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

/*
 * Shared by the quick-order-list variants: a store bar with a live bag
 * count, the rolling number used in the totals, and the add-all button.
 */

export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`
}

/** A number that rolls up or down when it changes. */
export function RollingNumber({
  value,
  className,
}: {
  value: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "relative inline-flex overflow-hidden tabular-nums",
        className
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: "60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-60%", opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export function StoreBar({
  name,
  nav,
  bagCount,
  label = "Cart",
}: {
  name: string
  nav: string[]
  bagCount: number
  label?: string
}) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 md:px-8">
        <span className="font-serif text-xl whitespace-nowrap">{name}</span>
        <div
          aria-hidden
          className="hidden flex-1 justify-center gap-7 text-sm text-muted-foreground lg:flex"
        >
          {nav.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon aria-hidden className="size-5" />
          <span
            role="img"
            aria-label={`${label}, ${plural(bagCount, "item")}`}
            className="flex items-center gap-1.5 text-foreground"
          >
            <ShoppingBagIcon aria-hidden className="size-5" />
            <span
              aria-hidden
              className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground"
            >
              <RollingNumber value={String(bagCount)} />
            </span>
          </span>
        </div>
      </div>
    </header>
  )
}

/*
 * True for two seconds after `trigger()`, restarting on every trigger, so a
 * quick second add keeps the confirmation up.
 */
export function useConfirmation(ms = 2000) {
  const [active, setActive] = React.useState(false)
  const [token, setToken] = React.useState(0)
  React.useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setActive(false), ms)
    return () => window.clearTimeout(timer)
  }, [active, token, ms])
  const trigger = React.useCallback(() => {
    setActive(true)
    setToken((current) => current + 1)
  }, [])
  return [active, trigger] as const
}

/*
 * The one button that commits the whole order. It never becomes `disabled`
 * (that would drop focus after a successful add); with nothing to add it is
 * aria-disabled and explains why.
 */
export function AddAllButton({
  ready,
  added,
  idleLabel,
  addedLabel,
  onAdd,
  describedBy,
  className,
}: {
  /** Id of the text that explains why nothing can be added yet. */
  describedBy?: string
  ready: boolean
  added: boolean
  idleLabel: string
  addedLabel: string
  onAdd: () => void
  className?: string
}) {
  return (
    <Button
      aria-disabled={!ready && !added ? true : undefined}
      aria-describedby={describedBy}
      onClick={() => {
        if (ready) onAdd()
      }}
      className={cn(
        "h-11 px-6",
        !ready && !added && "cursor-not-allowed opacity-50 hover:bg-primary",
        className
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={added ? "added" : "idle"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="inline-flex items-center gap-1.5"
        >
          {added ? (
            <>
              <CheckIcon aria-hidden className="size-4" />
              {addedLabel}
            </>
          ) : (
            idleLabel
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}
