"use client"

import * as React from "react"
import { ChevronLeftIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Button } from "@/registry/fujin/ui/button"
import { Switch } from "@/registry/fujin/ui/switch"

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

const store = stores.home
const heroImage = store.heroes[0]!
const products = store.products.slice(4, 8)

type View = "summary" | "manage"

// Stable, so React calls it once on mount and not on every re-render.
const focusOnMount = (node: HTMLElement | null) => {
  node?.focus()
}

function SummaryView({
  focusManage,
  onSave,
  onManage,
}: {
  focusManage: boolean
  onSave: (consent: Consent) => void
  onManage: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5 pr-8">
        <h2 id="cookie-card-title" className="font-serif text-xl leading-snug">
          A few cookies, your choice
        </h2>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
          Necessary cookies run the store. The rest remember your preferences,
          show us how the site is used and measure our ads, and stay off until
          you say so.{" "}
          <a href="#" onClick={stayOnPage} className={linkClassName}>
            Cookie policy
          </a>
        </p>
      </div>
      {/* Reject and accept are the same size, colour and weight. */}
      <div className="grid grid-cols-2 gap-2">
        <Button className="h-11" onClick={() => onSave(necessaryOnly)}>
          Reject all
        </Button>
        <Button className="h-11" onClick={() => onSave(acceptAll)}>
          Accept all
        </Button>
      </div>
      <Button
        ref={focusManage ? focusOnMount : undefined}
        variant="outline"
        className="h-11"
        onClick={onManage}
      >
        Manage choices
      </Button>
    </div>
  )
}

function ManageView({
  consent,
  onChange,
  onBack,
  onSave,
}: {
  consent: Consent
  onChange: (consent: Consent) => void
  onBack: () => void
  onSave: () => void
}) {
  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 self-start text-muted-foreground"
        onClick={onBack}
      >
        <ChevronLeftIcon aria-hidden />
        Back
      </Button>
      <h2
        id="cookie-card-title"
        // Focus lands on the heading, so the new view is read from the top.
        ref={focusOnMount}
        tabIndex={-1}
        className="rounded-sm font-serif text-xl leading-snug outline-none"
      >
        Manage choices
      </h2>
      <ul className="flex flex-col divide-y">
        {categories.map((category) => {
          const labelId = `cookie-card-${category.id}`
          return (
            <li key={category.id} className="flex flex-col gap-1 py-3">
              <div className="flex items-center justify-between gap-4">
                <span id={labelId} className="text-sm font-medium">
                  {category.name}
                </span>
                <span className="flex items-center gap-2">
                  {category.locked ? (
                    <span className="text-xs text-muted-foreground">
                      Always on
                    </span>
                  ) : null}
                  <Switch
                    aria-labelledby={labelId}
                    checked={consent[category.id]}
                    disabled={category.locked}
                    onCheckedChange={(checked) =>
                      onChange({ ...consent, [category.id]: checked })
                    }
                  />
                </span>
              </div>
              <p className="pr-12 text-xs leading-relaxed text-pretty text-muted-foreground">
                {category.summary}
              </p>
            </li>
          )
        })}
      </ul>
      <Button className="h-11" onClick={onSave}>
        Save choices
      </Button>
    </div>
  )
}

function CookieCard({
  initial,
  startView,
  onSave,
  onDismiss,
}: {
  initial: Consent
  startView: View
  onSave: (consent: Consent) => void
  onDismiss: () => void
}) {
  const reducedMotion = useReducedMotion()
  const [view, setView] = React.useState<View>(startView)
  const [cameBack, setCameBack] = React.useState(false)
  const [consent, setConsent] = React.useState(initial)

  // Not modal, so Escape is heard from anywhere on the page. It closes the
  // card without recording a choice.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onDismiss()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [onDismiss])

  // Views slide sideways in the direction of travel: deeper goes left.
  const offset = reducedMotion ? 0 : view === "manage" ? 16 : -16

  return (
    <motion.section
      data-slot="cookie-consent-card"
      aria-labelledby="cookie-card-title"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: duration.slow, ease: ease.out },
      }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: duration.fast } }
          : {
              opacity: 0,
              y: 12,
              transition: { duration: duration.base, ease: ease.in },
            }
      }
      className="fixed inset-x-3 bottom-3 z-40 max-h-[calc(100dvh-1.5rem)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-xl border bg-background p-5 shadow-lg sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[23rem]"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          initial={{ opacity: 0, x: offset }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -offset }}
          transition={{ duration: duration.base, ease: ease.inOut }}
        >
          {view === "summary" ? (
            <SummaryView
              focusManage={cameBack}
              onSave={onSave}
              onManage={() => setView("manage")}
            />
          ) : (
            <ManageView
              consent={consent}
              onChange={setConsent}
              onBack={() => {
                setCameBack(true)
                setView("summary")
              }}
              onSave={() => onSave(consent)}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <button
        type="button"
        aria-label="Close without choosing"
        className="absolute top-3 right-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onDismiss}
      >
        <XIcon aria-hidden className="size-4" />
      </button>
    </motion.section>
  )
}

export default function Preview() {
  const demo = useConsentDemo()
  const firstVisitRef = React.useRef<HTMLButtonElement>(null)

  return (
    <StorePage
      store={store}
      links={["Living", "Dining", "Bedroom", "Lighting", "Ceramics"]}
      hero={{
        image: heroImage,
        eyebrow: "Oak, linen and clay",
        title: "Made slowly, for rooms you live in",
        text: "Every piece is made to order by the workshops we visit, and finished by hand before it leaves.",
      }}
      products={products}
      reserveBottom={demo.open}
      onCookieSettings={(button) => demo.show(button, "manage")}
      control={
        <PreviewControl
          note={
            <>
              A store shows this card on the first visit.{" "}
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
          <CookieCard
            key={`${demo.mode}-${JSON.stringify(demo.initial)}`}
            initial={demo.initial}
            startView={demo.mode === "manage" ? "manage" : "summary"}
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
