"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { BellIcon, CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

import {
  EmailField,
  emailError,
  findProduct,
  firstImage,
  StoreHeader,
} from "./shared"

const store = stores.fashion
const coat = findProduct(store, "hale-belted-wrap-coat")
const colour = coat.options.find((option) => option.name === "Colour")
  ?.values[0]?.label
const sizes =
  coat.options.find((option) => option.name === "Size")?.values ?? []

/** Swapping what the action slot holds: a short fade with a 4px drift. */
const swap = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: duration.fast, ease: ease.out },
}

function SizePicker({
  value,
  onValueChange,
}: {
  value: string
  onValueChange: (size: string) => void
}) {
  const selected = sizes.find((size) => size.label === value)
  return (
    <fieldset data-slot="back-in-stock-sizes" className="min-w-0">
      <legend className="mb-2 text-sm">
        <span className="font-medium">Size:</span>{" "}
        <span className="text-muted-foreground">
          {value}
          {selected?.available === false ? ", sold out" : null}
        </span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => {
          const soldOut = size.available === false
          const checked = size.label === value
          return (
            <label key={size.label} className="relative cursor-pointer">
              <input
                type="radio"
                name="inline-size"
                value={size.label}
                checked={checked}
                onChange={() => onValueChange(size.label)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "relative flex h-11 min-w-14 items-center justify-center overflow-hidden rounded-md border px-3 text-sm transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                  checked
                    ? "border-foreground bg-foreground text-background"
                    : "border-input hover:border-foreground",
                  soldOut && !checked && "text-muted-foreground"
                )}
              >
                {size.label}
                {soldOut ? (
                  <span
                    className={cn(
                      "pointer-events-none absolute inset-0 m-auto h-px w-[140%] rotate-[-25deg]",
                      checked ? "bg-background/60" : "bg-muted-foreground/60"
                    )}
                  />
                ) : null}
              </span>
              <span className="sr-only">
                {size.label}
                {soldOut ? ", sold out, alert available" : null}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function InlineBuyBox({ onAdd }: { onAdd: (size: string) => void }) {
  const [size, setSize] = React.useState("M")
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  /** Size -> the address that asked to hear about it. */
  const [alerts, setAlerts] = React.useState<Record<string, string>>({})
  const inputRef = React.useRef<HTMLInputElement>(null)
  const confirmationRef = React.useRef<HTMLParagraphElement>(null)

  const soldOut = sizes.find((item) => item.label === size)?.available === false
  const alertEmail = alerts[size]
  const variant = `${colour}, size ${size}`
  const state = !soldOut ? "add" : alertEmail ? "subscribed" : "form"

  return (
    <div data-slot="back-in-stock" className="flex flex-col gap-6">
      <SizePicker
        value={size}
        onValueChange={(next) => {
          // The email stays in state, so switching sizes never loses it;
          // focus stays on the size, because arrowing through sizes must
          // not be hijacked by a form that appears.
          setSize(next)
          setError(null)
        }}
      />

      {/*
       * The one slot under the sizes: Add to bag, the alert form, or the
       * confirmation. Its height is reserved for the tallest of the three, so
       * picking a sold-out size never moves anything below it.
       */}
      <div data-slot="back-in-stock-slot" className="relative min-h-[8.75rem]">
        <AnimatePresence initial={false} mode="popLayout">
          {state === "add" ? (
            <motion.div key="add" {...swap} className="flex flex-col gap-3">
              <Button className="h-12 text-[15px]" onClick={() => onAdd(size)}>
                Add to bag · {size}
              </Button>
              <p className="text-xs text-muted-foreground">
                Free delivery and returns. Ships within two working days.
              </p>
            </motion.div>
          ) : state === "form" ? (
            <motion.form
              key="form"
              {...swap}
              noValidate
              data-slot="back-in-stock-form"
              onSubmit={(event) => {
                event.preventDefault()
                const problem = emailError(email)
                setError(problem)
                if (problem) {
                  inputRef.current?.focus()
                  return
                }
                flushSync(() =>
                  setAlerts((current) => ({ ...current, [size]: email.trim() }))
                )
                // The submit button has gone; the confirmation takes focus.
                confirmationRef.current?.focus()
              }}
            >
              <EmailField
                label={`Size ${size} is sold out. Email me when it is back.`}
                value={email}
                onValueChange={(value) => {
                  setEmail(value)
                  if (error) setError(null)
                }}
                error={error}
                inputRef={inputRef}
                description="One email when it returns, then we delete the address."
              >
                <Button type="submit" className="h-11 px-4">
                  <BellIcon aria-hidden />
                  Notify me
                </Button>
              </EmailField>
            </motion.form>
          ) : (
            <motion.div
              key="subscribed"
              {...swap}
              className="flex flex-col items-start gap-2"
            >
              <p
                ref={confirmationRef}
                role="status"
                tabIndex={-1}
                data-slot="back-in-stock-confirmation"
                className="flex w-full gap-3 rounded-md bg-muted px-4 py-3 text-sm outline-none"
              >
                <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  We will email{" "}
                  <span className="font-medium break-all">{alertEmail}</span>{" "}
                  when the {coat.title} in {variant} is back.
                </span>
              </p>
              <Button
                variant="link"
                size="sm"
                className="h-8 px-0 text-muted-foreground"
                onClick={() => {
                  flushSync(() =>
                    setAlerts((current) => {
                      const next = { ...current }
                      delete next[size]
                      return next
                    })
                  )
                  inputRef.current?.focus()
                }}
              >
                Use a different email
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default function Preview() {
  const [bag, setBag] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")
  const image = firstImage(coat)

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader
        store={store}
        links={["New in", "Outerwear", "Knitwear", "Footwear", "Bags"]}
        bagCount={bag}
      />
      <div className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-12 md:px-8 md:py-8">
        <div className="hidden overflow-hidden rounded-sm bg-muted md:block">
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 1024px) 440px, 45vw"
            priority
          />
        </div>
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 shrink-0 overflow-hidden rounded-sm bg-muted md:hidden">
              <StoreImage
                image={image}
                ratio={4 / 5}
                sizes="64px"
                maxWidth={200}
                alt=""
              />
            </div>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="font-serif text-2xl leading-tight md:text-4xl">
                {coat.title}
              </h1>
              <Price price={coat.price} className="md:text-lg" />
              <Rating
                value={coat.rating.average}
                count={coat.rating.count}
                className="hidden md:inline-flex"
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Colour: <span className="text-foreground">{colour}</span>
          </p>
          <InlineBuyBox
            onAdd={(size) => {
              setBag((count) => count + 1)
              setAnnouncement(
                `Added ${coat.title}, ${colour}, size ${size}, to your bag.`
              )
            }}
          />
          <PreviewHint className="mx-0 text-left">
            Choose size L, which is sold out, to see the alert form.
          </PreviewHint>
        </div>
      </div>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
