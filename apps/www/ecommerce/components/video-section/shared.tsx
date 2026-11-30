"use client"

import type * as React from "react"
import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

/*
 * Shared by the video-section variants: time formatting and the store page
 * the section sits on. Every variant uses the food store, the one with film.
 */

export const store = stores.food

export const links = ["Coffee", "Tea & Matcha", "Brew Gear", "Pantry"]

/** 75 -> "1:15". */
export function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`
}

/* The bag in the header, with a count that bumps when something is added. */
function BagCount({ count }: { count: number }) {
  return (
    <span
      data-slot="demo-bag"
      role="img"
      aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`}
      className="relative"
    >
      <ShoppingBagIcon aria-hidden className="size-5" />
      <span
        key={count}
        aria-hidden
        className={cn(
          "absolute -top-1.5 -right-2 flex size-4 items-center justify-center rounded-full bg-primary text-[0.625rem] font-medium text-primary-foreground tabular-nums",
          count === 0 && "invisible",
          "motion-safe:animate-in motion-safe:duration-300 motion-safe:zoom-in-50"
        )}
      >
        {count}
      </span>
    </span>
  )
}

/*
 * Preview scaffolding only: a plain store header above the section and
 * placeholder content below it, so the film is seen inside a home page.
 */
export function DemoPage({
  bagCount,
  below,
  children,
}: {
  /** Pass a count when the section can add to the bag. */
  bagCount?: number
  /** Hints shown between the section and the rest of the page. */
  below?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between border-b px-4 md:px-8">
        <span aria-hidden className="font-serif text-xl tracking-tight">
          {store.name}
        </span>
        <span aria-hidden className="hidden gap-7 text-sm lg:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </span>
        <span className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon aria-hidden className="size-5" />
          <UserIcon aria-hidden className="hidden size-5 sm:block" />
          {bagCount === undefined ? (
            <ShoppingBagIcon aria-hidden className="size-5" />
          ) : (
            <BagCount count={bagCount} />
          )}
        </span>
      </header>
      <main>
        {children}
        {below}
        <PageFiller rows={2} />
      </main>
    </div>
  )
}
