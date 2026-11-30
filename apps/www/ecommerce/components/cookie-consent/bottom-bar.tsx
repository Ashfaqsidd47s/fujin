"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Button } from "@/registry/fujin/ui/button"
import { Checkbox } from "@/registry/fujin/ui/checkbox"

import { acceptAll, categories, necessaryOnly, type Consent } from "./consent"
import {
  linkClassName,
  PreviewControl,
  previewButtonClassName,
  SavedNote,
  StorePage,
  stayOnPage,
  useConsentDemo,
} from "./shared"

const store = stores.tech
const heroImage = store.heroes[0]!
const products = store.products.slice(4, 8)

// Stable, so React calls it once when the bar mounts and not on re-renders.
const focusOnMount = (node: HTMLElement | null) => {
  node?.focus()
}

function CookieBar({
  initial,
  startChoosing,
  onSave,
  onDismiss,
}: {
  initial: Consent
  startChoosing: boolean
  onSave: (consent: Consent) => void
  onDismiss: () => void
}) {
  const reducedMotion = useReducedMotion()
  const [choosing, setChoosing] = React.useState(startChoosing)
  const [consent, setConsent] = React.useState(initial)

  // Not modal, so Escape is heard from anywhere on the page. It closes the
  // bar without recording a choice; nothing optional runs either way.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onDismiss()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [onDismiss])

  return (
    <motion.section
      data-slot="cookie-consent-bar"
      // Opened from "Cookie settings" on purpose, the bar takes focus: it
      // would otherwise cover the footer button that still holds it.
      ref={startChoosing ? focusOnMount : undefined}
      tabIndex={-1}
      aria-labelledby="cookie-bar-title"
      aria-describedby="cookie-bar-text"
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
      className="fixed inset-x-0 bottom-0 z-40 max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain border-t bg-background shadow-[0_-12px_32px_-16px_rgb(0_0_0/0.25)] outline-none"
    >
      <div className="mx-auto max-w-7xl px-4 py-4 md:px-8 md:py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id="cookie-bar-title" className="text-base font-medium">
              Cookies at {store.name}
            </h2>
            <p
              id="cookie-bar-text"
              className="max-w-3xl text-sm leading-relaxed text-pretty text-muted-foreground"
            >
              Necessary cookies keep the store and your bag working. With your
              permission we would also remember your preferences, see how the
              site is used and measure our ads.{" "}
              <a href="#" onClick={stayOnPage} className={linkClassName}>
                Cookie policy
              </a>
            </p>
          </div>
          {/* Reject and accept are the same size, colour and weight. */}
          <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:items-center">
            <Button
              size="lg"
              className="h-11 sm:h-10"
              onClick={() => onSave(necessaryOnly)}
            >
              Reject all
            </Button>
            <Button
              size="lg"
              className="h-11 sm:h-10"
              onClick={() => onSave(acceptAll)}
            >
              Accept all
            </Button>
            <Button
              variant="ghost"
              size="lg"
              aria-expanded={choosing}
              aria-controls="cookie-bar-choices"
              className="col-span-2 h-11 sm:h-10"
              onClick={() => setChoosing((current) => !current)}
            >
              Choose cookies
              <ChevronDownIcon
                aria-hidden
                className="ease-out-quint transition-transform duration-200 in-aria-expanded:rotate-180 motion-reduce:transition-none"
              />
            </Button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {choosing ? (
            <motion.div
              key="choices"
              id="cookie-bar-choices"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : duration.base,
                ease: ease.inOut,
              }}
              className="overflow-hidden"
            >
              <fieldset className="mt-4 border-t pt-4">
                <legend className="sr-only">Cookie groups</legend>
                <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
                  {categories.map((category) => (
                    <li key={category.id}>
                      <label className="flex min-h-6 cursor-pointer items-start gap-3 rounded-md p-1 has-data-disabled:cursor-default">
                        <Checkbox
                          className="mt-0.5"
                          checked={consent[category.id]}
                          disabled={category.locked}
                          onCheckedChange={(checked) =>
                            setConsent((current) => ({
                              ...current,
                              [category.id]: checked,
                            }))
                          }
                        />
                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium">
                            {category.name}
                            {category.locked ? (
                              <span className="font-normal text-muted-foreground">
                                {" "}
                                · always on
                              </span>
                            ) : null}
                          </span>
                          <span className="text-xs leading-relaxed text-pretty text-muted-foreground">
                            {category.summary}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-end">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-11 w-full sm:h-10 sm:w-auto"
                    onClick={() => onSave(consent)}
                  >
                    Save choices
                  </Button>
                </div>
              </fieldset>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.section>
  )
}

export default function Preview() {
  const demo = useConsentDemo()
  const firstVisitRef = React.useRef<HTMLButtonElement>(null)

  return (
    <StorePage
      store={store}
      links={["Headphones", "Earbuds & speakers", "Desk", "Watches", "Support"]}
      hero={{
        image: heroImage,
        eyebrow: "The desk collection",
        title: "Gear that disappears into the work",
        text: "A felt mat, a balanced lamp and a keyboard that sounds like rain. Made to sit on the same desk for a decade.",
      }}
      products={products}
      reserveBottom={demo.open}
      onCookieSettings={(button) => demo.show(button, "manage")}
      control={
        <PreviewControl
          note={
            <>
              A store shows this bar on the first visit.{" "}
              <SavedNote saved={demo.saved} />
            </>
          }
        >
          <button
            ref={firstVisitRef}
            type="button"
            className={previewButtonClassName}
            onClick={() => demo.show(firstVisitRef.current, "first")}
          >
            Show as a first visit
          </button>
        </PreviewControl>
      }
    >
      <AnimatePresence>
        {demo.open ? (
          <CookieBar
            // A fresh bar for each opening, so it starts from the saved choice.
            key={`${demo.mode}-${JSON.stringify(demo.initial)}`}
            initial={demo.initial}
            startChoosing={demo.mode === "manage"}
            onSave={demo.save}
            onDismiss={demo.dismiss}
          />
        ) : null}
      </AnimatePresence>
      <p role="status" className="sr-only">
        {demo.announcement}
      </p>
    </StorePage>
  )
}
