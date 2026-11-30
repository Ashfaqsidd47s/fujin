"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"

import { PreviewControl, previewButtonClassName, StorePage } from "./shared"

const store = stores.tech
const heroImage = store.heroes[2] ?? store.heroes[0]!
const products = store.products.slice(0, 4)

const CODE = "HALVARD10"

function BottomBar({
  applied,
  onApply,
  onClose,
}: {
  applied: boolean
  onApply: () => void
  onClose: () => void
}) {
  const reducedMotion = useReducedMotion()

  // Not modal, so Escape works from anywhere on the page while it is up.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onClose()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  return (
    <motion.section
      data-slot="promo-bottom-bar"
      aria-label="First order offer"
      initial={reducedMotion ? { opacity: 0 } : { y: "100%" }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.3, ease: ease.out },
      }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: duration.fast } }
          : { y: "100%", transition: { duration: 0.2, ease: ease.in } }
      }
      className="fixed inset-x-0 bottom-0 z-40 bg-primary text-primary-foreground shadow-[0_-1px_0_0_var(--border)]"
    >
      <div className="mx-auto flex min-h-14 max-w-7xl items-center gap-3 py-2 pr-2 pl-4 md:gap-5 md:pl-8">
        <p className="min-w-0 flex-1 text-sm leading-snug text-pretty">
          {applied ? (
            <>
              <span className="font-medium">{CODE} is in your bag.</span> 10%
              comes off at checkout.
            </>
          ) : (
            <>
              <span className="font-medium">First order?</span> Take 10% off
              everything with{" "}
              <code className="font-mono tracking-wide">{CODE}</code>.
            </>
          )}
        </p>
        <button
          type="button"
          data-slot="promo-bottom-bar-action"
          // Stays focusable once applied, so focus is not dropped to the page.
          aria-disabled={applied || undefined}
          className={cn(
            "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary-foreground px-4 text-sm font-medium text-primary transition-colors outline-none hover:bg-primary-foreground/90 focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
            applied && "cursor-default hover:bg-primary-foreground"
          )}
          onClick={() => {
            if (!applied) onApply()
          }}
        >
          {/*
           * Both labels share one cell, so the button keeps its width; the
           * hidden one is `visibility: hidden`, so it is not read out either.
           */}
          <span className="grid">
            <span className={cn("[grid-area:1/1]", applied && "invisible")}>
              Apply code
            </span>
            <span
              className={cn(
                "inline-flex items-center justify-center gap-1.5 [grid-area:1/1]",
                !applied && "invisible"
              )}
            >
              <CheckIcon aria-hidden className="size-4" />
              Applied
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-label="Dismiss offer"
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-primary-foreground/75 transition-colors outline-none hover:bg-primary-foreground/10 hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground"
          onClick={onClose}
        >
          <XIcon aria-hidden className="size-4" />
        </button>
      </div>
    </motion.section>
  )
}

export default function Preview() {
  const [open, setOpen] = React.useState(false)
  const [applied, setApplied] = React.useState(false)
  const [announcement, setAnnouncement] = React.useState("")
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  const close = React.useCallback(() => {
    setOpen(false)
    setAnnouncement("")
    if (document.activeElement?.closest('[data-slot="promo-bottom-bar"]')) {
      triggerRef.current?.focus()
    }
  }, [])

  return (
    <StorePage
      store={store}
      links={["Headphones", "Earbuds & speakers", "Desk", "Watches", "Support"]}
      hero={{
        image: heroImage,
        eyebrow: "H1 Wireless Headphones",
        title: "Quiet, when the work needs it",
        text: "Forty hours of battery, adaptive noise cancelling and ear cushions in replaceable protein leather.",
      }}
      products={products}
      control={
        <PreviewControl note="In a store this bar rises once a first-time shopper opens a second product, once per visit. It never covers the buy button.">
          <button
            ref={triggerRef}
            type="button"
            className={previewButtonClassName}
            onClick={() => {
              setOpen(true)
              setAnnouncement(
                "A first-order offer has appeared at the bottom of the page."
              )
            }}
          >
            Simulate the trigger
          </button>
          {applied ? (
            <button
              type="button"
              className={previewButtonClassName}
              onClick={() => setApplied(false)}
            >
              Reset the demo
            </button>
          ) : null}
        </PreviewControl>
      }
    >
      <AnimatePresence>
        {open ? (
          <BottomBar
            key="bar"
            applied={applied}
            onApply={() => {
              setApplied(true)
              setAnnouncement(`${CODE} applied. 10% comes off at checkout.`)
            }}
            onClose={close}
          />
        ) : null}
      </AnimatePresence>
      {/* Room at the end of the page, so the bar never hides the last row. */}
      {open ? <div aria-hidden className="h-20" /> : null}
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </StorePage>
  )
}
