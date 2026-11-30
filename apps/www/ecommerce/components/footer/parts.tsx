"use client"

import * as React from "react"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Store } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/fujin/ui/dropdown-menu"
import { Field, FieldError, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

/** Every link in a preview stays on the page. */
export function stay(event: React.MouseEvent) {
  event.preventDefault()
}

/*
 * `currentColor`-based, so the same link works on a light footer and an
 * inverted one. The underline grows from the left on hover.
 */
export const footerLinkClassName =
  "relative inline-flex min-h-7 items-center rounded-sm outline-none after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-250 after:ease-out-quint hover:after:scale-x-100 focus-visible:ring-2 focus-visible:ring-current motion-reduce:after:transition-none"

export type LinkColumn = { title: string; links: string[] }

/*
 * Preview scaffolding: a decorative header and grey placeholder page, so the
 * footer is reached the way it is on a storefront, by scrolling to the end.
 */
export function FooterDemoPage({
  store,
  hint,
  rows = 2,
  className,
}: {
  store: Store
  hint: string
  rows?: number
  className?: string
}) {
  return (
    <div className={className}>
      <div
        aria-hidden
        className="flex h-16 items-center justify-between border-b px-4 md:px-8"
      >
        <span className="font-serif text-2xl">{store.name}</span>
        <div className="hidden gap-7 text-sm md:flex">
          {store.collections.slice(0, 5).map((collection) => (
            <span key={collection.handle}>{collection.title}</span>
          ))}
        </div>
        <span className="size-5 rounded-full bg-muted" />
      </div>
      <PreviewHint className="mt-8">{hint}</PreviewHint>
      <PageFiller rows={rows} />
    </div>
  )
}

/*
 * Payment methods as neutral text chips. Brand marks are licensed artwork
 * with their own usage rules; names in the theme's type read just as well.
 */
export const paymentMethods = [
  "Visa",
  "Mastercard",
  "American Express",
  "PayPal",
  "Apple Pay",
  "Google Pay",
]

export function PaymentChips({ className }: { className?: string }) {
  return (
    <ul
      data-slot="footer-payments"
      aria-label="Payment methods we accept"
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {paymentMethods.map((method) => (
        <li
          key={method}
          className="inline-flex h-6 items-center rounded-sm border px-2 text-[0.6875rem] font-medium whitespace-nowrap text-muted-foreground"
        >
          {method}
        </li>
      ))}
    </ul>
  )
}

const markets = [
  { id: "us", country: "United States", currency: "USD $" },
  { id: "ca", country: "Canada", currency: "CAD $" },
  { id: "gb", country: "United Kingdom", currency: "GBP £" },
  { id: "de", country: "Germany", currency: "EUR €" },
  { id: "jp", country: "Japan", currency: "JPY ¥" },
  { id: "au", country: "Australia", currency: "AUD $" },
]

const languageOptions = [
  { id: "en", label: "English" },
  { id: "fr", label: "Français" },
  { id: "de", label: "Deutsch" },
]

const menuTriggerClassName =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-accent"

/*
 * The footer's market selector: two compact menus. The full treatment lives
 * in the market-selector component; this is the footer-sized version.
 */
export function FooterMarketMenus({ className }: { className?: string }) {
  const [market, setMarket] = React.useState("us")
  const [language, setLanguage] = React.useState("en")
  const current = markets.find((item) => item.id === market) ?? markets[0]
  const currentLanguage =
    languageOptions.find((item) => item.id === language) ?? languageOptions[0]

  return (
    <div
      data-slot="footer-market"
      role="group"
      aria-label="Country and language"
      className={cn("flex flex-wrap gap-2", className)}
    >
      <DropdownMenu>
        <DropdownMenuTrigger className={menuTriggerClassName}>
          <span className="sr-only">Country and currency: </span>
          {current?.country} · {current?.currency}
          <ChevronDownIcon
            aria-hidden
            className="ease-out-quint size-3.5 text-muted-foreground transition-transform duration-200 in-data-popup-open:rotate-180 motion-reduce:transition-none"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" className="min-w-60">
          <DropdownMenuRadioGroup value={market} onValueChange={setMarket}>
            {markets.map((item) => (
              <DropdownMenuRadioItem
                key={item.id}
                value={item.id}
                className="min-h-9"
              >
                <span className="flex-1">{item.country}</span>
                <span className="text-muted-foreground">{item.currency}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger className={menuTriggerClassName}>
          <span className="sr-only">Language: </span>
          <span lang={currentLanguage?.id}>{currentLanguage?.label}</span>
          <ChevronDownIcon
            aria-hidden
            className="ease-out-quint size-3.5 text-muted-foreground transition-transform duration-200 in-data-popup-open:rotate-180 motion-reduce:transition-none"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" className="min-w-40">
          <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
            {languageOptions.map((item) => (
              <DropdownMenuRadioItem
                key={item.id}
                value={item.id}
                className="min-h-9"
              >
                <span lang={item.id}>{item.label}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type SignupState = "idle" | "sending" | "done"

/*
 * A newsletter field with a real round trip: validation that keeps what was
 * typed, a sending state, and a success message that takes the form's place
 * in the same grid cell, so the footer does not change height.
 */
export function NewsletterSignup({
  label,
  successTitle,
  successBody,
  fine,
  className,
}: {
  label: string
  successTitle: string
  successBody: string
  /** Small print under the field: frequency, how to leave. */
  fine: string
  className?: string
}) {
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [state, setState] = React.useState<SignupState>("idle")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const successRef = React.useRef<HTMLDivElement>(null)

  // Demo stand-in for the request to the email provider.
  React.useEffect(() => {
    if (state !== "sending") return
    const timer = window.setTimeout(() => setState("done"), 900)
    return () => window.clearTimeout(timer)
  }, [state])

  // The form's controls are gone, so focus follows to the message.
  React.useEffect(() => {
    if (state === "done") successRef.current?.focus({ preventScroll: true })
  }, [state])

  return (
    // The minimum height is the form's own, so the shorter success message
    // never pulls the footer up when it takes the form's place.
    <div
      data-slot="footer-newsletter"
      className={cn("grid min-h-24", className)}
    >
      <AnimatePresence initial={false}>
        {state === "done" ? (
          <motion.div
            key="done"
            ref={successRef}
            tabIndex={-1}
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: duration.base, ease: ease.out }}
            className="col-start-1 row-start-1 flex items-start gap-3 rounded-sm outline-none"
          >
            <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
              <CheckIcon aria-hidden className="size-3.5" />
            </span>
            <span className="flex flex-col gap-1 text-sm">
              <span className="font-medium">{successTitle}</span>
              <span className="text-muted-foreground">{successBody}</span>
            </span>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            exit={{ opacity: 0, transition: { duration: duration.fast } }}
            className="col-start-1 row-start-1"
            onSubmit={(event) => {
              event.preventDefault()
              const value = email.trim()
              if (!value) {
                setError("Enter your email address.")
              } else if (!EMAIL.test(value)) {
                setError("Enter an email address like name@example.com.")
              } else {
                setError(null)
                setState("sending")
                return
              }
              inputRef.current?.focus()
            }}
          >
            <Field invalid={error !== null}>
              <FieldLabel className="text-sm">{label}</FieldLabel>
              <div className="flex gap-2">
                <Input
                  ref={inputRef}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  value={email}
                  readOnly={state === "sending"}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    if (error) setError(null)
                  }}
                  className="h-11 bg-background"
                />
                <Button
                  type="submit"
                  size="lg"
                  className="h-11"
                  loading={state === "sending"}
                >
                  Subscribe
                </Button>
              </div>
              <FieldError errors={error ? [error] : []} />
              {error ? null : (
                <p className="text-xs text-muted-foreground">{fine}</p>
              )}
            </Field>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}
