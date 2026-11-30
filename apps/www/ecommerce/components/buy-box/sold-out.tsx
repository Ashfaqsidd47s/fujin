"use client"

import * as React from "react"
import {
  BellIcon,
  CalendarClockIcon,
  CheckIcon,
  PackageXIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions, useDemoCart } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { Button } from "@/registry/fujin/ui/button"
import { Field, FieldError, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import { AddButton } from "./add-button"
import { findProduct, itemCount } from "./find-product"
import { Gallery } from "./gallery"
import { OptionGroup } from "./option-group"
import { StoreHeader } from "./store-header"
import { useAddStatus } from "./use-add-status"

const store = stores.tech
const product = findProduct(store, "w1-field-watch")
const DISPATCH = "15 January"
const RESTOCK = "early March"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type NotifyFormProps = {
  variantLabel: string
  email: string
  onEmailChange: (email: string) => void
  onSubscribed: () => void
}

/*
 * The restock form. It is a real form (Enter submits, the browser can
 * autofill), it validates on submit rather than while typing, and the email
 * survives switching options, so nothing typed is ever thrown away.
 */
function NotifyForm({
  variantLabel,
  email,
  onEmailChange,
  onSubscribed,
}: NotifyFormProps) {
  const [error, setError] = React.useState<string | null>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return (
    <form
      data-slot="buy-box-notify-form"
      noValidate
      className="flex flex-col gap-3 pt-1"
      onSubmit={(event) => {
        event.preventDefault()
        if (!EMAIL.test(email.trim())) {
          setError("Enter an email address, like name@example.com.")
          inputRef.current?.focus()
          return
        }
        setError(null)
        onSubscribed()
      }}
    >
      <Field invalid={error !== null}>
        <FieldLabel>Email for the restock alert</FieldLabel>
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => {
              onEmailChange(event.target.value)
              if (error) setError(null)
            }}
            placeholder="name@example.com"
            className="h-11 flex-1"
          />
          <Button type="submit" className="h-11 px-5">
            Notify me
          </Button>
        </div>
        <FieldError errors={error ? [error] : []} />
      </Field>
      <p className="text-xs text-muted-foreground">
        One email when {variantLabel} is back, then we forget the address.
      </p>
    </form>
  )
}

function SoldOutBuyBox({
  product,
  onAdd,
  onImageChange,
}: {
  product: Product
  onAdd: (options: Record<string, string>) => void
  onImageChange: (index: number) => void
}) {
  const reducedMotion = useReducedMotion()
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const { status, run } = useAddStatus()
  const [formOpen, setFormOpen] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [subscribed, setSubscribed] = React.useState<Record<string, string>>({})
  // Set when the form is submitted, so the confirmation takes focus from
  // the submit button that just disappeared (and only then).
  const focusConfirmation = React.useRef(false)

  const band = options.Band ?? ""
  const soldOut = product.options.some((option) =>
    option.values.some(
      (value) =>
        value.label === options[option.name] && value.available === false
    )
  )
  const subscribedEmail = subscribed[band]

  const choose = (name: string, label: string) => {
    setOptions((current) => ({ ...current, [name]: label }))
    setFormOpen(false)
    const value = product.options
      .find((option) => option.name === name)
      ?.values.find((candidate) => candidate.label === label)
    if (value?.imageIndex !== undefined) onImageChange(value.imageIndex)
  }

  const swap = {
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
    transition: { duration: duration.fast, ease: ease.out },
  }

  return (
    <div data-slot="buy-box" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border px-2 py-0.5 font-medium text-foreground">
            Pre-order
          </span>
          {product.type}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {product.title}
        </h1>
        <Rating value={product.rating.average} count={product.rating.count} />
      </div>

      <Price price={product.price} className="text-xl" />

      <div className="flex flex-col gap-5">
        {product.options.map((option) => (
          <OptionGroup
            key={option.name}
            name={`sold-out-${option.name}`}
            option={option}
            value={options[option.name] ?? ""}
            onValueChange={(label) => choose(option.name, label)}
          />
        ))}
      </div>

      {/*
       * One slot for the availability message, so swapping between the
       * pre-order date and the sold-out note never moves the button below.
       */}
      <div
        data-slot="buy-box-availability"
        aria-live="polite"
        className="relative min-h-[4.5rem] rounded-lg border bg-muted/40 p-4 text-sm"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {soldOut ? (
            <motion.div key="sold-out" {...swap} className="flex gap-3">
              <PackageXIcon
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <p>
                <span className="font-medium">{band} is sold out.</span>{" "}
                <span className="text-muted-foreground">
                  The next batch is due in {RESTOCK}. Pale yellow and Orange can
                  be pre-ordered now.
                </span>
              </p>
            </motion.div>
          ) : (
            <motion.div key="preorder" {...swap} className="flex gap-3">
              <CalendarClockIcon
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <p>
                <span className="font-medium">
                  Pre-order: dispatches from {DISPATCH}.
                </span>{" "}
                <span className="text-muted-foreground">
                  Your card is charged when it ships, and you can cancel any
                  time before then.
                </span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col gap-3">
        {soldOut ? (
          subscribedEmail ? (
            <p
              role="status"
              tabIndex={-1}
              ref={(node) => {
                if (node && focusConfirmation.current) {
                  focusConfirmation.current = false
                  node.focus()
                }
              }}
              className="flex min-h-12 items-center gap-2 rounded-md bg-muted px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <CheckIcon aria-hidden className="size-4 shrink-0" />
              <span>
                We will email{" "}
                <span className="font-medium">{subscribedEmail}</span> when{" "}
                {band} is back.
              </span>
            </p>
          ) : (
            <>
              <Button
                variant={formOpen ? "outline" : "default"}
                aria-expanded={formOpen}
                className="h-12 text-[15px]"
                onClick={() => setFormOpen((open) => !open)}
              >
                <BellIcon aria-hidden />
                Notify me when it is back
              </Button>
              <AnimatePresence initial={false}>
                {formOpen ? (
                  <motion.div
                    key="form"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : duration.base,
                      ease: ease.out,
                    }}
                    className="-mx-1 overflow-hidden px-1"
                  >
                    <NotifyForm
                      variantLabel={`the ${band} band`}
                      email={email}
                      onEmailChange={setEmail}
                      onSubscribed={() => {
                        setSubscribed((current) => ({
                          ...current,
                          [band]: email.trim(),
                        }))
                        setFormOpen(false)
                        focusConfirmation.current = true
                      }}
                    />
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </>
          )
        ) : (
          <AddButton
            status={status}
            label={`Pre-order · ${options.Case ?? ""}`}
            addedLabel="Pre-order added"
            onClick={() => {
              const chosen = { ...options }
              run(() => onAdd(chosen))
            }}
          />
        )}
      </div>

      <ul className="flex flex-col gap-2 border-t pt-5 text-sm text-muted-foreground">
        {product.features.map((feature) => (
          <li key={feature} className="flex gap-2">
            <span
              aria-hidden
              className="mt-2 size-1 shrink-0 rounded-full bg-current"
            />
            {feature}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Preview() {
  const cart = useDemoCart()
  const [image, setImage] = React.useState(0)
  const [announcement, setAnnouncement] = React.useState("")

  return (
    <>
      <StoreHeader
        storeName={store.name}
        links={["Listen", "Work", "Wear", "Power", "Support"]}
        brandClassName="text-xl font-semibold tracking-[0.2em] uppercase"
        cart={cart}
        announcement={announcement}
      />
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-6 md:grid-cols-[1.1fr_1fr] md:gap-10 md:px-8 md:py-10 lg:gap-16">
        <Gallery
          images={product.images}
          index={image}
          onIndexChange={setImage}
          frameClassName="aspect-square md:aspect-[4/5]"
          sizes="(min-width: 1152px) 560px, (min-width: 768px) 50vw, 100vw"
          rail
          className="md:sticky md:top-6 md:self-start"
        />
        <SoldOutBuyBox
          product={product}
          onImageChange={setImage}
          onAdd={(options) => {
            cart.add(product, 1, options)
            setAnnouncement(
              `Pre-order added: ${product.title}, ${options.Band} band, ${options.Case}. Your cart has ${itemCount(cart.count + 1)}.`
            )
          }}
        />
      </div>
    </>
  )
}
