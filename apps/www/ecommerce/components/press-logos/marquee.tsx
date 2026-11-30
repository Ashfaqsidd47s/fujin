"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"

import { publications, Wordmark } from "./wordmarks"

const store = stores.tech

function LogoList({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className={cn(
        "flex shrink-0 items-center gap-16 pr-16 md:gap-20 md:pr-20",
        // With reduced motion the copy goes and the marks wrap in place.
        hidden
          ? "motion-reduce:hidden"
          : "motion-reduce:w-full motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-12 motion-reduce:gap-y-6 motion-reduce:pr-0"
      )}
    >
      {publications.map((item) => (
        <li key={item.id} className="flex h-10 items-center">
          <Wordmark publication={item} />
        </li>
      ))}
    </ul>
  )
}

function PressMarquee() {
  const [paused, setPaused] = React.useState(false)

  return (
    <section
      data-slot="press-logos"
      aria-labelledby="press-marquee-heading"
      className="border-y py-8 md:py-10"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <h2
          id="press-marquee-heading"
          className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase"
        >
          As seen in
        </h2>
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((current) => !current)}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:hidden"
        >
          {paused ? (
            <PlayIcon aria-hidden className="size-3.5" />
          ) : (
            <PauseIcon aria-hidden className="size-3.5" />
          )}
          {paused ? "Play" : "Pause"}
          <span className="sr-only"> scrolling logos</span>
        </button>
      </div>

      {/*
       * The track holds the list twice and slides left by one copy, so the
       * loop has no seam. Hovering holds it; the button stops it. Edges fade
       * through a mask, so it works on any background in either theme.
       */}
      <div className="mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:[mask-image:none] md:mt-8">
        <div
          data-slot="press-logos-track"
          data-paused={paused || undefined}
          className={cn(
            "animate-marquee flex w-max text-foreground/70 [--marquee-duration:45s]",
            "hover:[animation-play-state:paused] data-paused:[animation-play-state:paused]",
            "motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center motion-reduce:px-4"
          )}
        >
          <LogoList />
          <LogoList hidden />
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 md:px-8">
          <span className="text-lg font-semibold tracking-tight">
            {store.name}
          </span>
        </div>
      </header>
      <PreviewHint className="mx-4 my-6 md:mx-auto">
        Hover the row to hold it; the button stops it until pressed again.
      </PreviewHint>
      <PressMarquee />
      <PageFiller rows={1} />
    </div>
  )
}
