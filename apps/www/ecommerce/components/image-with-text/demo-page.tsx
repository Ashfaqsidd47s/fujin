import type * as React from "react"
import {
  ArrowRightIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
} from "lucide-react"

import type { Store } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

/*
 * Preview scaffolding only: a plain store header, the hint, then the section
 * with placeholder page below it, so the section is seen part-way down a
 * home page with room to scroll past it. The header is decorative.
 */
export function DemoPage({
  store,
  hint,
  fillerAbove = 0,
  children,
}: {
  store: Store
  hint?: string
  /** Placeholder rows above the section, so it scrolls into view. */
  fillerAbove?: number
  children: React.ReactNode
}) {
  return (
    <>
      <div
        aria-hidden
        className="flex h-14 shrink-0 items-center justify-between border-b bg-background px-4 md:px-8"
      >
        <span className="font-serif text-xl tracking-tight md:text-2xl">
          {store.name}
        </span>
        <div className="flex items-center gap-4 text-muted-foreground">
          <SearchIcon className="size-5" />
          <UserIcon className="hidden size-5 sm:block" />
          <ShoppingBagIcon className="size-5" />
        </div>
      </div>
      {hint ? <PreviewHint className="mt-6">{hint}</PreviewHint> : null}
      {fillerAbove > 0 ? <PageFiller rows={fillerAbove} /> : null}
      {children}
      <PageFiller rows={2} />
    </>
  )
}

const linkVariants = {
  plain:
    "text-foreground focus-visible:ring-ring focus-visible:ring-offset-background",
  "on-image":
    "text-white focus-visible:ring-white focus-visible:ring-offset-neutral-950",
} as const

/** Text link with an arrow. It would leave the preview, so it does not. */
export function SectionLink({
  variant = "plain",
  className,
  children,
  ...props
}: React.ComponentProps<"a"> & { variant?: keyof typeof linkVariants }) {
  return (
    <a
      data-slot="image-with-text-link"
      href="#"
      className={cn(
        "group/link inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium underline-offset-[6px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-offset-4",
        linkVariants[variant],
        className
      )}
      onClick={(event) => event.preventDefault()}
      {...props}
    >
      {children}
      <ArrowRightIcon
        aria-hidden
        className="ease-out-quint size-4 transition-transform duration-150 group-hover/link:translate-x-0.5 motion-reduce:transition-none"
      />
    </a>
  )
}
