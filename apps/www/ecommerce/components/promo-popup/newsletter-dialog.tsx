"use client"

import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"
import { Input } from "@/registry/fujin/ui/input"

import {
  CopyCode,
  PreviewControl,
  previewButtonClassName,
  StorePage,
  stayOnPage,
} from "./shared"

const store = stores.fashion
const image =
  store.lifestyle.find((photo) => photo.alt.startsWith("Seamstress")) ??
  store.lifestyle[0]!
const heroImage = store.heroes[2] ?? store.heroes[0]!
const products = store.products.slice(0, 4)

const WELCOME_CODE = "LETTERS10"

// Deliberately loose: the server is the real judge. This only catches the
// obvious slips (no @, no domain) before the shopper presses Subscribe.
const looksLikeEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)

function emailError(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return "Enter your email address to subscribe."
  if (!looksLikeEmail(trimmed))
    return "Check the email address: it needs an @ and a full domain, like name@example.com."
  return null
}

// A stable function, so React calls it once on mount and not on re-renders.
const focusOnMount = (node: HTMLElement | null) => {
  node?.focus()
}

const panel = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
}

function SignupForm({
  email,
  onEmailChange,
  onSubscribed,
}: {
  email: string
  onEmailChange: (value: string) => void
  onSubscribed: (email: string) => void
}) {
  const [error, setError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  return (
    <form
      noValidate
      data-slot="newsletter-dialog-form"
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        const problem = emailError(email)
        setError(problem)
        if (problem) {
          inputRef.current?.focus()
          return
        }
        onSubscribed(email.trim())
      }}
    >
      <label htmlFor="newsletter-email" className="text-sm font-medium">
        Email address
      </label>
      <Input
        ref={inputRef}
        id="newsletter-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        spellCheck={false}
        value={email}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? "newsletter-email-error" : undefined}
        className="h-11"
        onChange={(event) => {
          onEmailChange(event.target.value)
          // Clear the message once the address is fixed, not on every key.
          if (error && !emailError(event.target.value)) setError(null)
        }}
      />
      {/* Space is reserved so the button does not jump when a message appears. */}
      <p
        id="newsletter-email-error"
        aria-live="polite"
        className="min-h-10 text-sm leading-snug text-destructive"
      >
        {error}
      </p>
      <Button type="submit" size="lg" className="h-11 w-full">
        Subscribe
      </Button>
      <p className="text-xs leading-relaxed text-pretty text-muted-foreground">
        One letter a month. Unsubscribe from any letter in one click; we never
        share your address.{" "}
        <a
          href="#"
          onClick={stayOnPage}
          className="rounded-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Privacy policy
        </a>
      </p>
    </form>
  )
}

function SubscribedPanel({ email }: { email: string }) {
  return (
    <div
      data-slot="newsletter-dialog-success"
      // Focus lands here when the form is replaced, so a screen reader reads
      // the confirmation instead of losing its place on a removed button.
      ref={focusOnMount}
      tabIndex={-1}
      aria-labelledby="newsletter-success-title"
      role="group"
      className="flex flex-col gap-4 rounded-md outline-none"
    >
      <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <CheckIcon aria-hidden className="size-5" />
      </span>
      <div className="flex flex-col gap-2">
        <h3
          id="newsletter-success-title"
          className="font-serif text-2xl leading-tight"
        >
          You are on the list
        </h3>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
          The first letter goes to{" "}
          <span className="font-medium break-all text-foreground">{email}</span>{" "}
          on the first Sunday of the month. Your 10% code is below and in your
          inbox now.
        </p>
      </div>
      <CopyCode code={WELCOME_CODE} />
      <DialogClose render={<Button size="lg" className="h-11 w-full" />}>
        Continue shopping
      </DialogClose>
    </div>
  )
}

function NewsletterDialog({
  open,
  onOpenChange,
  email,
  onEmailChange,
  subscribed,
  onSubscribed,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  email: string
  onEmailChange: (value: string) => void
  subscribed: string | null
  onSubscribed: (email: string) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        data-slot="newsletter-dialog"
        className={
          "gap-0 overflow-hidden p-0 sm:max-w-3xl md:grid-cols-[5fr_6fr] " +
          // Rulebook: popups fade and scale from 0.96, 250ms in, faster out.
          "ease-out-quint data-[ending-style]:ease-in-quart duration-250 data-[ending-style]:scale-[0.96] data-[ending-style]:duration-150 data-[starting-style]:scale-[0.96]"
        }
      >
        <div className="relative h-36 sm:h-44 md:h-auto md:min-h-[30rem]">
          <StoreImage
            image={image}
            alt=""
            sizes="(min-width: 768px) 340px, calc(100vw - 2rem)"
            // The short band on phones keeps the seamstress's hands and face.
            className="absolute inset-0 object-[50%_22%] md:object-center"
          />
        </div>

        <div className="flex flex-col gap-5 p-6 md:p-10">
          <div className="flex flex-col gap-2 pr-8">
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
              Letters from the studio
            </p>
            <DialogTitle className="font-serif text-3xl leading-tight font-normal tracking-tight">
              Hear about new pieces first
            </DialogTitle>
            <DialogDescription className="leading-relaxed text-pretty">
              What we are making, where the cloth comes from, and early access
              to the archive sale. Your first order is 10% off.
            </DialogDescription>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={subscribed ? "done" : "form"}
              variants={panel}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: duration.base, ease: ease.out }}
            >
              {subscribed ? (
                <SubscribedPanel email={subscribed} />
              ) : (
                <SignupForm
                  email={email}
                  onEmailChange={onEmailChange}
                  onSubscribed={onSubscribed}
                />
              )}
            </motion.div>
          </AnimatePresence>

          {subscribed ? null : (
            <DialogClose
              render={
                <Button
                  variant="ghost"
                  className="-mt-2 self-center text-muted-foreground"
                />
              }
            >
              Not now
            </DialogClose>
          )}
        </div>

        <DialogClose
          aria-label="Close"
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="absolute top-3 right-3 bg-background/80 text-muted-foreground md:bg-transparent"
            />
          }
        >
          <XIcon aria-hidden />
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

export default function Preview() {
  const [open, setOpen] = React.useState(false)
  // Lifted out of the dialog, so a half-typed address survives closing it.
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState<string | null>(null)

  return (
    <StorePage
      store={store}
      links={["New in", "Coats", "Knitwear", "Shirts", "Journal"]}
      hero={{
        image: heroImage,
        eyebrow: "Autumn, in wool and linen",
        title: "Clothes cut to be worn for years",
        text: "Undyed wool, washed linen and vegetable-tanned leather, made in small runs by the workshops we have known longest.",
      }}
      products={products}
      control={
        <PreviewControl note="In a store this opens once a shopper scrolls 40% of a page or moves to leave, at most once every 14 days.">
          <button
            type="button"
            className={previewButtonClassName}
            onClick={() => setOpen(true)}
          >
            Simulate the trigger
          </button>
          {subscribed ? (
            <button
              type="button"
              className={previewButtonClassName}
              onClick={() => {
                setSubscribed(null)
                setEmail("")
              }}
            >
              Reset the demo
            </button>
          ) : null}
        </PreviewControl>
      }
    >
      <NewsletterDialog
        open={open}
        onOpenChange={setOpen}
        email={email}
        onEmailChange={setEmail}
        subscribed={subscribed}
        onSubscribed={setSubscribed}
      />
    </StorePage>
  )
}
