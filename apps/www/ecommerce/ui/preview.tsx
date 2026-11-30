import type * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Scaffolding for previews. None of this is part of a component: it is the
 * neutral stage around it, so a bar has a page to sit on and a button has
 * somewhere to live.
 */

/** Centres a small component on a quiet backdrop. */
function PreviewCanvas({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="preview-canvas"
      className={cn(
        "flex min-h-svh w-full flex-col items-center justify-center bg-muted/40 p-6 md:p-10",
        className
      )}
      {...props}
    />
  )
}

/**
 * A caption for the person looking at the preview: what to do to see the
 * behaviour ("Scroll down, then back up"). Not part of the component.
 */
function PreviewHint({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="preview-hint"
      className={cn(
        "mx-auto w-fit rounded-full border border-dashed bg-background px-3 py-1 text-center text-xs text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

type PageFillerProps = React.ComponentProps<"div"> & {
  /** Number of placeholder rows. Enough rows make the page scroll. */
  rows?: number
}

/**
 * Grey blocks standing in for the rest of a page, so headers, sticky bars
 * and scroll effects have real content to scroll over.
 */
function PageFiller({ rows = 3, className, ...props }: PageFillerProps) {
  return (
    <div
      data-slot="page-filler"
      aria-hidden
      className={cn(
        "mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-10 md:px-8",
        className
      )}
      {...props}
    >
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex flex-col gap-4">
          <div className="h-5 w-40 rounded bg-muted" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, cell) => (
              <div key={cell} className="flex flex-col gap-2">
                <div className="aspect-[4/5] rounded-lg bg-muted" />
                <div className="h-3 w-3/4 rounded bg-muted" />
                <div className="h-3 w-1/3 rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export { PreviewCanvas, PreviewHint, PageFiller, type PageFillerProps }
