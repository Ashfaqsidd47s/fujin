"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"
import { cn } from "@/lib/utils"

import {
  FooterDemoPage,
  footerLinkClassName,
  stay,
  type LinkColumn,
} from "./parts"

const store = stores.home

const columns: LinkColumn[] = [
  { title: "Shop", links: store.collections.map((item) => item.title) },
  {
    title: "Care",
    links: ["Delivery and assembly", "Returns", "Fabric care", "Contact"],
  },
  { title: "Studio", links: ["About", "Our makers", "Trade", "Journal"] },
]
const legal = ["Privacy", "Terms"]
const social = ["Instagram", "Pinterest"]

/* Leave this much of the page in view when the footer is fully revealed. */
const VIEWPORT_MARGIN_PX = 80
/* How far the footer's content travels while it is uncovered. */
const PARALLAX_PX = 64

/*
 * Whether the footer can sit beneath the page. Only when it fits in the
 * viewport with room to spare: a taller footer pinned to the bottom would
 * hide its own top half for good. Reduced motion always gets the plain
 * footer, because the effect is movement the shopper did not ask for.
 */
function useRevealFooter() {
  const pageRef = React.useRef<HTMLDivElement>(null)
  const footerRef = React.useRef<HTMLElement>(null)
  const innerRef = React.useRef<HTMLDivElement>(null)
  const [canReveal, setCanReveal] = React.useState(false)

  React.useEffect(() => {
    const element = footerRef.current
    if (!element) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const measure = () =>
      setCanReveal(
        !reduce.matches &&
          element.offsetHeight <= window.innerHeight - VIEWPORT_MARGIN_PX
      )

    // Fires once on observe, then whenever the footer's height changes.
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    window.addEventListener("resize", measure)
    reduce.addEventListener("change", measure)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", measure)
      reduce.removeEventListener("change", measure)
    }
  }, [])

  /*
   * As the page lifts, the footer's content drifts down into place and
   * comes up from 40% opacity, a little slower than the scroll, so it reads
   * as lying underneath rather than sliding in with the page. Written
   * straight to the style once per frame; nothing re-renders while
   * scrolling.
   */
  React.useEffect(() => {
    const pageElement = pageRef.current
    const footerElement = footerRef.current
    const innerElement = innerRef.current
    if (!canReveal || !pageElement || !footerElement || !innerElement) return

    let frame = 0
    const update = () => {
      const uncovered =
        window.innerHeight - pageElement.getBoundingClientRect().bottom
      const progress = Math.min(
        1,
        Math.max(0, uncovered / footerElement.offsetHeight)
      )
      innerElement.style.transform = `translate3d(0, ${(progress - 1) * PARALLAX_PX}px, 0)`
      innerElement.style.opacity = String(0.4 + progress * 0.6)
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      innerElement.style.transform = ""
      innerElement.style.opacity = ""
    }
  }, [canReveal])

  return { pageRef, footerRef, innerRef, canReveal }
}

function RevealFooter({
  footerRef,
  innerRef,
  reveal,
}: {
  footerRef: React.RefObject<HTMLElement | null>
  innerRef: React.RefObject<HTMLDivElement | null>
  reveal: boolean
}) {
  return (
    <footer
      ref={footerRef}
      data-slot="footer"
      data-reveal={reveal}
      // A pinned footer counts as on screen even while the page covers it,
      // so the browser would not scroll to a focused link and the focus
      // would be hidden (WCAG 2.4.11). Uncover the whole footer instead.
      onFocus={() => {
        if (!reveal) return
        window.scrollTo({ top: document.documentElement.scrollHeight })
      }}
      className={cn(
        "relative z-0 bg-muted",
        // Pinned to the bottom, under the page, which scrolls off it.
        "data-[reveal=true]:sticky data-[reveal=true]:bottom-0"
      )}
    >
      <div
        ref={innerRef}
        className="mx-auto max-w-7xl px-4 pt-14 pb-8 in-data-[reveal=true]:will-change-transform md:px-8 md:pt-20"
      >
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="flex flex-col items-start gap-4">
            <h2 className="font-serif text-4xl leading-none md:text-5xl">
              Visit the showroom
            </h2>
            <address className="text-sm leading-relaxed text-muted-foreground not-italic">
              4 Ropewalk Yard, Bristol
              <br />
              Tuesday to Saturday, 10 to 6. Sunday by appointment.
            </address>
            <a
              href="#"
              onClick={stay}
              className="mt-2 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted"
            >
              Book a visit
            </a>
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3"
          >
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <h3 className="text-sm font-medium">{column.title}</h3>
                <ul className="flex flex-col gap-0.5 text-sm text-muted-foreground">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        onClick={stay}
                        className={`${footerLinkClassName} hover:text-foreground`}
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <p>© 2026 {store.name}</p>
            <ul className="flex gap-5">
              {legal.map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    onClick={stay}
                    className={`${footerLinkClassName} min-h-6 hover:text-foreground`}
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ul aria-label={`${store.name} elsewhere`} className="flex gap-5">
            {social.map((network) => (
              <li key={network}>
                <a
                  href="#"
                  onClick={stay}
                  className={`${footerLinkClassName} min-h-6 hover:text-foreground`}
                >
                  {network}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}

export default function Preview() {
  const { pageRef, footerRef, innerRef, canReveal } = useRevealFooter()

  return (
    <>
      {/*
       * The page itself is the moving layer: opaque, above the footer, with
       * a rounded, shadowed lower edge so it reads as a sheet lifting away.
       */}
      <div
        ref={pageRef}
        data-slot="footer-reveal-page"
        data-reveal={canReveal}
        className="relative z-10 bg-background data-[reveal=true]:rounded-b-4xl data-[reveal=true]:shadow-[0_24px_48px_-12px_rgb(0_0_0/0.18)] data-[reveal=true]:dark:shadow-[0_24px_48px_-12px_rgb(0_0_0/0.7)]"
      >
        <FooterDemoPage
          store={store}
          hint="Scroll to the end: the page lifts away from the footer beneath it. On short screens and with reduced motion it is an ordinary footer."
          rows={3}
          className="pb-6"
        />
      </div>
      <RevealFooter
        footerRef={footerRef}
        innerRef={innerRef}
        reveal={canReveal}
      />
    </>
  )
}
