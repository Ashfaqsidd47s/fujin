"use client"

import * as React from "react"
import { ShoppingBagIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import type { Product, Store } from "@/ecommerce/data/types"
import { spring } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/registry/fujin/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

/*
 * Shared by the back-in-stock variants: the email field and its rule, the
 * marketing opt-in kept separate from the alert, and the preview header.
 */

export function findProduct(store: Store, handle: string): Product {
  const product = store.products.find((item) => item.handle === handle)
  if (!product) throw new Error(`No product "${handle}" in ${store.name}`)
  return product
}

export function firstImage(product: Product) {
  const image = product.images[0]
  if (!image) throw new Error(`${product.title} has no photograph`)
  return image
}

/**
 * Whether a media query matches. `false` on the server and during hydration,
 * so only use it for things not painted on load, such as which edge a closed
 * drawer will open from.
 */
export function useMediaQuery(query: string) {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query]
  )
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Checked on submit, not while typing: an address is "wrong" for most of the
 * time it is being typed, and shouting about it then helps nobody.
 */
export function emailError(value: string) {
  if (value.trim() === "") return "Enter your email address."
  if (!EMAIL.test(value.trim()))
    return "Enter an email address like name@example.com."
  return null
}

/**
 * The email field every variant uses: labelled, autofill-friendly, never
 * blocks paste, and keeps whatever was typed when the form is hidden and
 * shown again (the value lives in the parent).
 */
export function EmailField({
  label,
  value,
  onValueChange,
  error,
  description,
  inputRef,
  children,
  className,
}: {
  label: string
  value: string
  onValueChange: (value: string) => void
  error: string | null
  description?: React.ReactNode
  inputRef?: React.Ref<HTMLInputElement>
  /** Rendered beside the input, e.g. a submit button on one row. */
  children?: React.ReactNode
  className?: string
}) {
  return (
    <Field
      data-slot="back-in-stock-email"
      invalid={error !== null}
      className={className}
    >
      <FieldLabel>{label}</FieldLabel>
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          placeholder="name@example.com"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          className="h-11 min-w-0 flex-1"
        />
        {children}
      </div>
      <FieldError errors={error ? [error] : []} />
      {description ? (
        <FieldDescription className="text-xs">{description}</FieldDescription>
      ) : null}
    </Field>
  )
}

/*
 * Marketing consent is a separate, unticked box. The alert itself never
 * signs anyone up for anything else.
 */
export function NewsOptIn({
  storeName,
  checked,
  onCheckedChange,
}: {
  storeName: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <label
      data-slot="back-in-stock-opt-in"
      className="flex min-h-6 cursor-pointer items-start gap-3 text-sm"
    >
      <Checkbox
        checked={checked}
        onCheckedChange={(next) => onCheckedChange(next === true)}
        className="mt-0.5"
      />
      <span className="text-muted-foreground">
        Also send me {storeName} news, about once a month. Optional.
      </span>
    </label>
  )
}

/*
 * Preview scaffolding: a plain store header with a bag count that bumps,
 * so the page around the component reads as a real shop.
 */
export function StoreHeader({
  store,
  links,
  bagCount,
  brandClassName = "font-serif text-2xl",
}: {
  store: Store
  links: string[]
  bagCount: number
  brandClassName?: string
}) {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-4 md:h-16 md:px-8">
      <span className={cn("shrink-0", brandClassName)}>{store.name}</span>
      <span aria-hidden className="hidden gap-7 text-sm lg:flex">
        {links.map((link) => (
          <span key={link}>{link}</span>
        ))}
      </span>
      <span className="relative inline-flex">
        <ShoppingBagIcon aria-hidden className="size-5" />
        <span className="sr-only">
          Bag, {bagCount} {bagCount === 1 ? "item" : "items"}
        </span>
        <AnimatePresence initial={false}>
          {bagCount > 0 ? (
            <motion.span
              key={bagCount}
              aria-hidden
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={spring.snappy}
              className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground tabular-nums"
            >
              {bagCount}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </span>
    </header>
  )
}
