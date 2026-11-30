"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { BellIcon, CheckIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/registry/fujin/ui/radio-group"

import {
  EmailField,
  emailError,
  findProduct,
  firstImage,
  NewsOptIn,
  StoreHeader,
} from "./shared"

const store = stores.tech
const products = [
  findProduct(store, "k65-mechanical-keyboard"),
  findProduct(store, "m1-ergonomic-mouse"),
  findProduct(store, "merino-felt-desk-mat"),
  findProduct(store, "arm-desk-lamp"),
]
const mouse = findProduct(store, "m1-ergonomic-mouse")
const colours =
  mouse.options.find((option) => option.name === "Colour")?.values ?? []

/** The choice that means "whichever comes back first". */
const EITHER = "Either colour"

type Alert = { colour: string; email: string; news: boolean }

function describeChoice(colour: string) {
  return colour === EITHER
    ? `${mouse.title}, in whichever colour comes back first`
    : `${mouse.title} in ${colour}`
}

function NotifyDialog({
  open,
  onOpenChange,
  alert,
  onAlertChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  alert: Alert | null
  onAlertChange: (alert: Alert) => void
}) {
  // Reopening to edit an alert starts from what was saved; a first visit
  // starts from the colour the card shows.
  const [colour, setColour] = React.useState(alert?.colour ?? "Graphite")
  const [email, setEmail] = React.useState(alert?.email ?? "")
  const [news, setNews] = React.useState(alert?.news ?? false)
  const [error, setError] = React.useState<string | null>(null)
  const [done, setDone] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const doneHeadingRef = React.useRef<HTMLHeadingElement>(null)

  // Each opening starts at the form again, filled from the saved alert, so
  // "Alert set" on the card leads straight to editing it.
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDone(false)
      setError(null)
      setColour(alert?.colour ?? "Graphite")
      setEmail((current) => alert?.email ?? current)
      setNews(alert?.news ?? false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="back-in-stock-dialog"
        className="gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {done && alert ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.base, ease: ease.out }}
              data-slot="back-in-stock-success"
              className="flex flex-col items-center gap-3 px-6 pt-10 pb-6 text-center"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                <CheckIcon aria-hidden className="size-5" />
              </span>
              <DialogTitle
                ref={doneHeadingRef}
                tabIndex={-1}
                className="rounded-sm text-xl font-semibold outline-none"
              >
                You are on the list
              </DialogTitle>
              <DialogDescription className="max-w-xs text-pretty">
                We will email{" "}
                <span className="font-medium break-all text-foreground">
                  {alert.email}
                </span>{" "}
                once, when the {describeChoice(alert.colour)} is back.{" "}
                {alert.news
                  ? "Halvard news follows about once a month."
                  : "Nothing else."}
              </DialogDescription>
              <DialogClose render={<Button className="mt-4 h-11 w-full" />}>
                Done
              </DialogClose>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              exit={{ opacity: 0, transition: { duration: duration.fast } }}
              noValidate
              data-slot="back-in-stock-form"
              className="flex flex-col gap-5 p-6"
              onSubmit={(event) => {
                event.preventDefault()
                const problem = emailError(email)
                setError(problem)
                if (problem) {
                  inputRef.current?.focus()
                  return
                }
                flushSync(() => {
                  onAlertChange({ colour, email: email.trim(), news })
                  setDone(true)
                })
                doneHeadingRef.current?.focus()
              }}
            >
              <DialogHeader className="flex-row items-center gap-4">
                <div className="w-16 shrink-0 overflow-hidden rounded-md bg-muted">
                  <StoreImage
                    image={firstImage(mouse)}
                    ratio={1}
                    sizes="64px"
                    maxWidth={200}
                    alt=""
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <DialogTitle className="text-lg leading-snug">
                    Email me when it is back
                  </DialogTitle>
                  <DialogDescription>
                    {mouse.title}, <Price price={mouse.price} />. Both colours
                    are sold out; we will not guess at a date.
                  </DialogDescription>
                </div>
              </DialogHeader>

              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-medium">
                  Which colour?
                </legend>
                <RadioGroup
                  value={colour}
                  onValueChange={(value) => setColour(String(value))}
                  className="gap-2"
                >
                  {[...colours.map((value) => value.label), EITHER].map(
                    (label) => {
                      const swatch = colours.find(
                        (value) => value.label === label
                      )?.color
                      return (
                        <label
                          key={label}
                          className={cn(
                            "flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-3 text-sm transition-colors duration-150",
                            colour === label
                              ? "border-foreground"
                              : "border-input hover:border-muted-foreground"
                          )}
                        >
                          <RadioGroupItem value={label} />
                          {swatch ? (
                            <span
                              aria-hidden
                              className="size-5 rounded-full ring-1 ring-foreground/15 ring-inset"
                              style={{ backgroundColor: swatch }}
                            />
                          ) : (
                            <span
                              aria-hidden
                              className="flex size-5 overflow-hidden rounded-full ring-1 ring-foreground/15 ring-inset"
                            >
                              {colours.map((value) => (
                                <span
                                  key={value.label}
                                  className="h-full flex-1"
                                  style={{ backgroundColor: value.color }}
                                />
                              ))}
                            </span>
                          )}
                          <span className="flex-1">{label}</span>
                          <span className="text-xs text-muted-foreground">
                            {label === EITHER ? "First back" : "Sold out"}
                          </span>
                        </label>
                      )
                    }
                  )}
                </RadioGroup>
              </fieldset>

              <EmailField
                label="Email"
                value={email}
                onValueChange={(value) => {
                  setEmail(value)
                  if (error) setError(null)
                }}
                error={error}
                inputRef={inputRef}
              />
              <NewsOptIn
                storeName="Halvard"
                checked={news}
                onCheckedChange={setNews}
              />
              <DialogFooter>
                <Button type="submit" className="h-11 w-full sm:w-auto">
                  <BellIcon aria-hidden />
                  {alert ? "Update alert" : "Notify me"}
                </Button>
              </DialogFooter>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}

function ProductTile({
  product,
  alert,
  onAdd,
  onNotify,
}: {
  product: Product
  alert: Alert | null
  onAdd: () => void
  onNotify: () => void
}) {
  const soldOut = product.inventory <= 0
  return (
    <article
      data-slot="back-in-stock-tile"
      className="flex h-full flex-col gap-3"
    >
      <div className="relative overflow-hidden rounded-md bg-muted">
        <StoreImage
          image={firstImage(product)}
          ratio={1}
          sizes="(min-width: 1024px) 290px, (min-width: 768px) 30vw, 46vw"
          className={cn(soldOut && "opacity-70")}
        />
        {soldOut ? (
          <span className="absolute top-3 left-3 inline-flex h-6 items-center rounded-full bg-background px-2.5 text-[0.6875rem] font-medium tracking-wide">
            Sold out
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1 text-sm">
        <h2 className="font-medium">{product.title}</h2>
        <Rating
          value={product.rating.average}
          count={product.rating.count}
          className="text-xs"
        />
        <Price price={product.price} />
        <div className="mt-auto pt-3">
          {soldOut ? (
            <Button
              variant="outline"
              aria-haspopup="dialog"
              aria-label={
                alert
                  ? `Alert set, edit the alert for ${product.title}`
                  : `Notify me when ${product.title} is back`
              }
              className="h-10 w-full"
              onClick={onNotify}
            >
              {alert ? <CheckIcon aria-hidden /> : <BellIcon aria-hidden />}
              {alert ? "Alert set" : "Notify me"}
            </Button>
          ) : (
            <Button className="h-10 w-full" onClick={onAdd}>
              Add to bag
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

export default function Preview() {
  const [bag, setBag] = React.useState(0)
  const [open, setOpen] = React.useState(false)
  const [alert, setAlert] = React.useState<Alert | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader
        store={store}
        links={["Listen", "Work", "Wear", "Power", "Support"]}
        bagCount={bag}
        brandClassName="text-xl font-semibold tracking-[0.2em] uppercase"
      />
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Keyboards & input
          </h1>
          <PreviewHint className="mx-0">
            The mouse is sold out: press Notify me.
          </PreviewHint>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
          {products.map((product) => (
            <li key={product.id}>
              <ProductTile
                product={product}
                alert={product.id === mouse.id ? alert : null}
                onAdd={() => {
                  setBag((count) => count + 1)
                  setAnnouncement(`Added ${product.title} to your bag.`)
                }}
                onNotify={() => setOpen(true)}
              />
              {product.id === mouse.id && alert ? (
                <p className="mt-2 text-xs break-words text-muted-foreground">
                  Alert for{" "}
                  {alert.colour === EITHER ? "either colour" : alert.colour} to{" "}
                  {alert.email}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
      <NotifyDialog
        open={open}
        onOpenChange={setOpen}
        alert={alert}
        onAlertChange={setAlert}
      />
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
