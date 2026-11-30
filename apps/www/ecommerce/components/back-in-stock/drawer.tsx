"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { BellIcon, CheckIcon, PackageXIcon } from "lucide-react"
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
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/registry/fujin/ui/sheet"

import {
  EmailField,
  emailError,
  findProduct,
  NewsOptIn,
  StoreHeader,
  useMediaQuery,
} from "./shared"

const store = stores.food
const mug = findProduct(store, "speckled-stoneware-mug")
const colours =
  mug.options.find((option) => option.name === "Colour")?.values ?? []
/** From the product's own copy: "The next firing ships in January." */
const EXPECTED = "January"

function imageFor(colour: string) {
  const index = colours.find((value) => value.label === colour)?.imageIndex ?? 0
  return mug.images[index] ?? mug.images[0]
}

function ColourSwatches({
  name,
  value,
  onValueChange,
}: {
  name: string
  value: string
  onValueChange: (value: string) => void
}) {
  return (
    <fieldset data-slot="back-in-stock-colours" className="min-w-0">
      <legend className="mb-2 text-sm">
        <span className="font-medium">Colour:</span>{" "}
        <span className="text-muted-foreground">{value}, sold out</span>
      </legend>
      <div className="flex gap-2">
        {colours.map((colour) => (
          <label key={colour.label} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={colour.label}
              checked={colour.label === value}
              onChange={() => onValueChange(colour.label)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "relative flex size-10 items-center justify-center rounded-full border ring-offset-2 ring-offset-background transition-shadow duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                colour.label === value
                  ? "ring-2 ring-foreground"
                  : "hover:ring-1 hover:ring-muted-foreground"
              )}
            >
              <span
                className="size-8 rounded-full ring-1 ring-foreground/10 ring-inset"
                style={{ backgroundColor: colour.color }}
              />
            </span>
            <span className="sr-only">{colour.label}, sold out</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function NotifyDrawer({
  open,
  onOpenChange,
  colour,
  onColourChange,
  alerts,
  onSubscribe,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  colour: string
  onColourChange: (colour: string) => void
  alerts: Record<string, string>
  onSubscribe: (colour: string, email: string) => void
}) {
  const desktop = useMediaQuery("(min-width: 768px)")
  const [email, setEmail] = React.useState("")
  const [news, setNews] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  /** The colour just subscribed to, while its confirmation is showing. */
  const [confirmed, setConfirmed] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const confirmationRef = React.useRef<HTMLHeadingElement>(null)

  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      // "Manage alerts" opens on the confirmation of the alert already set.
      setConfirmed(alerts[colour] ? colour : null)
      setError(null)
    }
  }

  const other = colours.find(
    (value) => value.label !== confirmed && !alerts[value.label]
  )?.label
  const image = imageFor(colour)

  const subscribe = (target: string) => {
    flushSync(() => {
      onSubscribe(target, email.trim())
      onColourChange(target)
      setConfirmed(target)
    })
    confirmationRef.current?.focus()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        data-slot="back-in-stock-drawer"
        side={desktop ? "right" : "bottom"}
        className={
          desktop
            ? "w-full gap-0 sm:max-w-md"
            : "max-h-[90dvh] gap-0 rounded-t-2xl"
        }
      >
        <SheetHeader className="border-b px-6 pt-6 pr-14 pb-4">
          <SheetTitle className="font-serif text-2xl font-normal">
            Back-in-stock alert
          </SheetTitle>
          <SheetDescription>
            One email when the next firing lands, expected in {EXPECTED}.
          </SheetDescription>
        </SheetHeader>

        {/*
         * The product summary stays put through both steps, so the shopper
         * always sees exactly which mug the alert is for.
         */}
        <div
          data-slot="back-in-stock-summary"
          className="flex gap-4 border-b px-6 py-5"
        >
          <div className="w-20 shrink-0 overflow-hidden rounded-md bg-muted">
            {image ? (
              <StoreImage
                image={image}
                ratio={1}
                sizes="80px"
                maxWidth={240}
                alt=""
              />
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-1 text-sm">
            <p className="font-medium">{mug.title}</p>
            <p className="text-muted-foreground">{colour}</p>
            <Price price={mug.price} />
          </div>
        </div>

        <AnimatePresence initial={false} mode="popLayout">
          {confirmed ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: duration.base, ease: ease.out }}
              data-slot="back-in-stock-success"
              className="flex flex-1 flex-col gap-5 px-6 py-6"
            >
              <span className="flex size-11 items-center justify-center rounded-full bg-muted">
                <CheckIcon aria-hidden className="size-5" />
              </span>
              <div className="flex flex-col gap-2">
                <h3
                  ref={confirmationRef}
                  tabIndex={-1}
                  className="font-serif text-2xl outline-none"
                >
                  You are on the list
                </h3>
                <p className="text-sm text-muted-foreground">
                  We will email{" "}
                  <span className="font-medium break-all text-foreground">
                    {alerts[confirmed]}
                  </span>{" "}
                  when the {mug.title} in {confirmed} is back, expected in{" "}
                  {EXPECTED}.
                </p>
              </div>
              <ul className="flex flex-col gap-2 border-t pt-5 text-sm text-muted-foreground">
                <li>
                  {news
                    ? "Ochre & Oat news follows about once a month, as you asked."
                    : "The address is used for this alert and nothing else."}
                </li>
                <li>Every email has a one-tap unsubscribe link.</li>
              </ul>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              exit={{ opacity: 0, transition: { duration: duration.fast } }}
              id="back-in-stock-drawer-form"
              noValidate
              data-slot="back-in-stock-form"
              className="flex flex-1 flex-col gap-6 px-6 py-6"
              onSubmit={(event) => {
                event.preventDefault()
                const problem = emailError(email)
                setError(problem)
                if (problem) {
                  inputRef.current?.focus()
                  return
                }
                subscribe(colour)
              }}
            >
              <ColourSwatches
                name="drawer-colour"
                value={colour}
                onValueChange={onColourChange}
              />
              <EmailField
                label="Email"
                value={email}
                onValueChange={(value) => {
                  setEmail(value)
                  if (error) setError(null)
                }}
                error={error}
                inputRef={inputRef}
                description="We delete it once the alert has been sent."
              />
              <NewsOptIn
                storeName="Ochre & Oat"
                checked={news}
                onCheckedChange={setNews}
              />
            </motion.form>
          )}
        </AnimatePresence>

        <SheetFooter className="sticky bottom-0 border-t bg-background px-6 pt-4 pb-6">
          {confirmed ? (
            <>
              {other ? (
                <Button
                  variant="outline"
                  className="h-12 text-[15px]"
                  onClick={() => subscribe(other)}
                >
                  Also tell me about {other}
                </Button>
              ) : null}
              <SheetClose render={<Button className="h-12 text-[15px]" />}>
                Done
              </SheetClose>
            </>
          ) : (
            <Button
              type="submit"
              form="back-in-stock-drawer-form"
              className="h-12 text-[15px]"
            >
              <BellIcon aria-hidden />
              Notify me about {colour}
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  const [colour, setColour] = React.useState(colours[0]?.label ?? "")
  const [open, setOpen] = React.useState(false)
  const [alerts, setAlerts] = React.useState<Record<string, string>>({})
  const image = imageFor(colour)
  const alertEmail = alerts[colour]

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader
        store={store}
        links={["Coffee", "Tea & matcha", "Pantry", "Brew gear", "Journal"]}
        bagCount={0}
      />
      <div className="mx-auto grid w-full max-w-5xl gap-6 px-4 py-5 md:grid-cols-2 md:gap-12 md:px-8 md:py-8">
        <div className="hidden overflow-hidden rounded-sm bg-muted md:block">
          {image ? (
            <StoreImage
              image={image}
              ratio={1}
              sizes="(min-width: 1024px) 460px, 45vw"
              priority
            />
          ) : null}
        </div>
        <div className="flex flex-col gap-5">
          {/*
           * On a phone the photograph shrinks to a thumbnail beside the
           * title, so the alert button sits within thumb reach on load.
           */}
          <div className="flex items-center gap-4">
            {image ? (
              <div className="w-20 shrink-0 overflow-hidden rounded-sm bg-muted md:hidden">
                <StoreImage
                  image={image}
                  ratio={1}
                  sizes="80px"
                  maxWidth={240}
                  alt=""
                />
              </div>
            ) : null}
            <div className="flex min-w-0 flex-col gap-1.5">
              <p className="text-xs tracking-wide text-muted-foreground uppercase">
                {mug.vendor}
              </p>
              <h1 className="font-serif text-2xl leading-tight md:text-4xl">
                {mug.title}
              </h1>
              <Price price={mug.price} className="md:text-lg" />
              <Rating
                value={mug.rating.average}
                count={mug.rating.count}
                className="hidden md:inline-flex"
              />
            </div>
          </div>
          <ColourSwatches
            name="page-colour"
            value={colour}
            onValueChange={setColour}
          />
          <p className="flex gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
            <PackageXIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-muted-foreground"
            />
            <span>
              <span className="font-medium">Sold out in every colour.</span>{" "}
              <span className="text-muted-foreground">
                Each mug is thrown by hand; the next firing ships in {EXPECTED}.
              </span>
            </span>
          </p>
          {alertEmail ? (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md bg-muted px-4 py-3 text-sm">
              <span className="flex items-center gap-2">
                <CheckIcon aria-hidden className="size-4 shrink-0" />
                Alert set for {colour}
              </span>
              <Button
                variant="link"
                size="sm"
                className="h-8 px-0"
                onClick={() => setOpen(true)}
              >
                Manage alerts
              </Button>
            </div>
          ) : (
            <Button
              aria-haspopup="dialog"
              className="h-12 text-[15px]"
              onClick={() => setOpen(true)}
            >
              <BellIcon aria-hidden />
              Email me when it is back
            </Button>
          )}
          <PreviewHint className="mx-0 text-left">
            Open the alert, pick a colour and leave an email.
          </PreviewHint>
        </div>
      </div>
      <NotifyDrawer
        open={open}
        onOpenChange={setOpen}
        colour={colour}
        onColourChange={setColour}
        alerts={alerts}
        onSubscribe={(target, email) =>
          setAlerts((current) => ({ ...current, [target]: email }))
        }
      />
    </div>
  )
}
