"use client"

import * as React from "react"
import { ArrowUpIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { cn } from "@/lib/utils"

import { CollectionPage, scrollToTop } from "./demo-page"

const store = stores.food

/* Ignore trackpad jitter and the bounce at the end of inertial scrolling. */
const MIN_DELTA_PX = 4
/* After this long without scrolling up, the pill tucks itself away. */
const IDLE_MS = 3000

/*
 * True while the shopper is scrolling back up, past the first screen. That
 * is the moment they are looking for the top; the rest of the time the page
 * stays clear. Scroll position is read once per frame.
 */
function useScrollingUp() {
  const [up, setUp] = React.useState(false)

  React.useEffect(() => {
    let last = window.scrollY
    let frame = 0
    let idle = 0

    const update = () => {
      const y = window.scrollY
      const delta = y - last
      if (y <= window.innerHeight) {
        last = y
        setUp(false)
        return
      }
      if (Math.abs(delta) < MIN_DELTA_PX) return
      last = y
      window.clearTimeout(idle)
      if (delta < 0) {
        setUp(true)
        idle = window.setTimeout(() => setUp(false), IDLE_MS)
      } else {
        setUp(false)
      }
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(idle)
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  return up
}

function ScrollUpPill() {
  const scrollingUp = useScrollingUp()
  // Hover and focus hold it in place, so it never slips away under the
  // pointer, and keyboard users can reach it whenever they like: tabbing
  // to it brings it into view, like a skip link.
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const visible = scrollingUp || hovered || focused

  return (
    <button
      type="button"
      data-slot="back-to-top"
      data-visible={visible}
      onClick={scrollToTop}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={cn(
        "fixed bottom-5 left-1/2 z-40 inline-flex h-11 -translate-x-1/2 cursor-pointer items-center gap-2 rounded-full bg-primary pr-5 pl-4 text-sm font-medium text-primary-foreground shadow-lg outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        // Rises in (250ms, ease-out); drops away faster (150ms, ease-in).
        "ease-out-quint transition-[opacity,translate,background-color] duration-250",
        "data-[visible=false]:ease-in-quart data-[visible=false]:pointer-events-none data-[visible=false]:translate-y-4 data-[visible=false]:opacity-0 data-[visible=false]:duration-150",
        "motion-reduce:transition-opacity motion-reduce:data-[visible=false]:translate-y-0"
      )}
    >
      <ArrowUpIcon aria-hidden className="size-4" />
      Back to top
    </button>
  )
}

export default function Preview() {
  return (
    <CollectionPage
      store={store}
      hint="Scroll well down, then nudge back up: the pill appears only while you are heading up, and tucks away after a few seconds."
    >
      <ScrollUpPill />
    </CollectionPage>
  )
}
