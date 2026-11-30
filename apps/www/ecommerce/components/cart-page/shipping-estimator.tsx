"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

/*
 * The shipping estimator from the cart page: country, region and postcode
 * in, a short list of real rates out. Rates are worked out from the
 * subtotal, so they stay right when the cart changes after a quote.
 */

type Country = {
  code: string
  name: string
  regionLabel?: string
  regions?: string[]
  postcodeLabel: string
  pattern: RegExp
  example: string
}

const countries: Country[] = [
  {
    code: "US",
    name: "United States",
    regionLabel: "State",
    regions: ["California", "New York", "Oregon", "Texas", "Washington"],
    postcodeLabel: "ZIP code",
    pattern: /^\d{5}(-\d{4})?$/,
    example: "97214",
  },
  {
    code: "CA",
    name: "Canada",
    regionLabel: "Province",
    regions: ["British Columbia", "Ontario", "Quebec"],
    postcodeLabel: "Postal code",
    pattern: /^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/,
    example: "V6B 1A1",
  },
  {
    code: "GB",
    name: "United Kingdom",
    postcodeLabel: "Postcode",
    pattern: /^[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}$/,
    example: "SW1A 1AA",
  },
]

export type ShippingRate = {
  id: string
  name: string
  detail: string
  price: number
}

export const FREE_STANDARD_AT = 150

function ratesFor(country: string, region: string, subtotal: number) {
  const rates: ShippingRate[] = []
  if (country === "US") {
    rates.push(
      {
        id: "standard",
        name: "Standard",
        detail: `3–5 business days · free over ${formatMoney(FREE_STANDARD_AT)}`,
        price: subtotal >= FREE_STANDARD_AT ? 0 : 7.5,
      },
      {
        id: "express",
        name: "Express",
        detail: "1–2 business days, roasted to order",
        price: 16,
      }
    )
    if (region === "Oregon") {
      rates.push({
        id: "pickup",
        name: "Pick up at the Portland roastery",
        detail: "Ready tomorrow from 8am",
        price: 0,
      })
    }
  } else if (country === "CA") {
    rates.push(
      {
        id: "standard",
        name: "Tracked",
        detail: "5–8 business days",
        price: 14,
      },
      { id: "express", name: "Express", detail: "2–3 business days", price: 28 }
    )
  } else {
    rates.push({
      id: "international",
      name: "International tracked",
      detail: "6–10 business days, duties paid",
      price: 22,
    })
  }
  return rates
}

type Quote = { country: string; region: string; postcode: string }

export function useShippingEstimate(subtotal: number) {
  const [quote, setQuote] = React.useState<Quote | null>(null)
  const [rateId, setRateId] = React.useState<string | null>(null)
  const rates = quote ? ratesFor(quote.country, quote.region, subtotal) : []
  const rate = rates.find((item) => item.id === rateId) ?? null
  return { subtotal, quote, setQuote, rates, rate, rateId, setRateId }
}

export type ShippingEstimate = ReturnType<typeof useShippingEstimate>

export function ShippingEstimator({
  estimate,
  onAnnounce,
}: {
  estimate: ShippingEstimate
  /** Sends a sentence to the page's polite live region. */
  onAnnounce: (message: string) => void
}) {
  const reducedMotion = useReducedMotion()
  const [countryCode, setCountryCode] = React.useState("US")
  const [region, setRegion] = React.useState("Oregon")
  const [postcode, setPostcode] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const postcodeRef = React.useRef<HTMLInputElement>(null)
  const timer = React.useRef<{ id?: number }>({})
  const errorId = React.useId()
  const ratesId = React.useId()

  const country = countries.find((item) => item.code === countryCode)
  React.useEffect(() => {
    const pending = timer.current
    return () => window.clearTimeout(pending.id)
  }, [])

  // Any change to the address makes the old quote wrong; drop it.
  const resetQuote = () => {
    if (estimate.quote) {
      estimate.setQuote(null)
      estimate.setRateId(null)
    }
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!country) return
    const value = postcode.trim()
    if (!value) {
      setError(`Enter a ${country.postcodeLabel.toLowerCase()}.`)
      postcodeRef.current?.focus()
      return
    }
    if (!country.pattern.test(value)) {
      setError(
        `That doesn't look like a ${country.name} ${country.postcodeLabel.toLowerCase()}. Try one like ${country.example}.`
      )
      postcodeRef.current?.focus()
      return
    }
    setError(null)
    setLoading(true)
    // Stands in for the carrier-rates request a store would make here.
    timer.current.id = window.setTimeout(() => {
      const next = {
        country: country.code,
        region: country.regions ? region : "",
        postcode: value.toUpperCase(),
      }
      const rates = ratesFor(next.country, next.region, estimate.subtotal)
      setLoading(false)
      estimate.setQuote(next)
      estimate.setRateId(rates[0]?.id ?? null)
      onAnnounce(
        `${rates.length} shipping ${rates.length === 1 ? "option" : "options"} for ${next.postcode}. ${rates[0]?.name} selected, ${
          rates[0] && rates[0].price === 0
            ? "free"
            : formatMoney(rates[0]?.price ?? 0)
        }.`
      )
    }, 500)
  }

  return (
    <section
      data-slot="shipping-estimator"
      aria-labelledby="shipping-estimator-title"
      className="rounded-xl border p-5"
    >
      <h2 id="shipping-estimator-title" className="font-medium">
        Estimate shipping
      </h2>
      <form noValidate onSubmit={submit} className="mt-4 flex flex-col gap-3.5">
        <div className="grid grid-cols-2 gap-3">
          <Field className={cn("gap-1.5", !country?.regions && "col-span-2")}>
            <FieldLabel className="text-xs text-muted-foreground">
              Country
            </FieldLabel>
            <NativeSelect
              value={countryCode}
              autoComplete="country"
              onChange={(event) => {
                const next = countries.find(
                  (item) => item.code === event.currentTarget.value
                )
                setCountryCode(event.currentTarget.value)
                setRegion(next?.regions?.[0] ?? "")
                setError(null)
                resetQuote()
              }}
            >
              {countries.map((item) => (
                <NativeSelectOption key={item.code} value={item.code}>
                  {item.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
          {country?.regions ? (
            <Field className="gap-1.5">
              <FieldLabel className="text-xs text-muted-foreground">
                {country.regionLabel}
              </FieldLabel>
              <NativeSelect
                value={region}
                autoComplete="address-level1"
                onChange={(event) => {
                  setRegion(event.currentTarget.value)
                  resetQuote()
                }}
              >
                {country.regions.map((item) => (
                  <NativeSelectOption key={item} value={item}>
                    {item}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>
          ) : null}
        </div>
        <div className="flex items-end gap-2">
          <Field className="gap-1.5">
            <FieldLabel className="text-xs text-muted-foreground">
              {country?.postcodeLabel}
            </FieldLabel>
            <Input
              ref={postcodeRef}
              value={postcode}
              autoComplete="postal-code"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setPostcode(event.currentTarget.value)
                if (error) setError(null)
                resetQuote()
              }}
            />
          </Field>
          <Button
            type="submit"
            variant="outline"
            loading={loading}
            className="shrink-0"
          >
            Get rates
          </Button>
        </div>
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-sm font-medium text-destructive"
          >
            {error}
          </p>
        ) : null}
      </form>

      <AnimatePresence initial={false}>
        {estimate.quote && estimate.rates.length > 0 ? (
          <motion.fieldset
            key={`${estimate.quote.country}-${estimate.quote.postcode}`}
            id={ratesId}
            data-slot="shipping-rates"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: duration.fast } }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: duration.base, ease: ease.out }
            }
            className="mt-4 border-t pt-4"
          >
            <legend className="sr-only">Shipping option</legend>
            <p className="mb-2 text-xs text-muted-foreground">
              Rates for {estimate.quote.postcode}
              {estimate.quote.region ? `, ${estimate.quote.region}` : ""}
            </p>
            <div className="flex flex-col gap-2">
              {estimate.rates.map((rate) => (
                <label
                  key={rate.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors hover:bg-accent/50 has-checked:border-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
                >
                  <input
                    type="radio"
                    name="shipping-rate"
                    value={rate.id}
                    checked={estimate.rateId === rate.id}
                    onChange={() => {
                      estimate.setRateId(rate.id)
                      onAnnounce(
                        `${rate.name} selected, ${rate.price === 0 ? "free" : formatMoney(rate.price)}.`
                      )
                    }}
                    className="size-4 shrink-0 accent-primary outline-none"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{rate.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {rate.detail}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {rate.price === 0 ? "Free" : formatMoney(rate.price)}
                  </span>
                </label>
              ))}
            </div>
          </motion.fieldset>
        ) : null}
      </AnimatePresence>
    </section>
  )
}
