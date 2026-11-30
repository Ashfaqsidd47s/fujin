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
 * Preview scaffolding only: a plain (non-sticky) store header, the hint, the
 * section, then placeholder page below it so the section can be scrolled
 * all the way through and out. The header is decorative.
 */
export function DemoPage({
  store,
  hint,
  children,
}: {
  store: Store
  hint?: string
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
      {children}
      <PageFiller rows={2} />
    </>
  )
}

/** Text link with an arrow. It would leave the preview, so it does not. */
export function StoryLink({
  className,
  children,
  ...props
}: React.ComponentProps<"a">) {
  return (
    <a
      data-slot="sticky-scroll-link"
      href="#"
      className={cn(
        "group/link inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium underline-offset-[6px] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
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
