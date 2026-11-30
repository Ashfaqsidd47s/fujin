"use client"

import * as React from "react"

import { stores } from "@/ecommerce/data"

import { FooterDemoPage, footerLinkClassName, stay } from "./parts"

const store = stores.tech

const links = ["Shop", "Support", "Warranty", "Repairs", "Journal", "Contact"]
const social = ["Instagram", "YouTube", "Vimeo"]
const legal = ["Privacy", "Terms", "Cookie settings"]

/*
 * Each letter rises over 700ms (`duration.slower`, ease-out-quint), 40ms
 * after the one before it: seven letters settle in under a second.
 */
const LETTER_STAGGER_MS = 40

/*
 * The store name set exactly as wide as the footer, like Horizon's
 * `jumbo-text`. The size is measured, not guessed from `vw`: render at
 * 100px, read the width, scale. A ResizeObserver refits it at every width
 * and once the web font has loaded, writing the style directly so a resize
 * never re-renders React.
 */
function FittedWordmark({ text }: { text: string }) {
  const boxRef = React.useRef<HTMLDivElement>(null)
  const textRef = React.useRef<HTMLSpanElement>(null)
  const [shown, setShown] = React.useState(false)

  React.useEffect(() => {
    const box = boxRef.current
    const line = textRef.current
    if (!box || !line) return

    const fit = () => {
      line.style.fontSize = "100px"
      const natural = line.getBoundingClientRect().width
      const available = box.clientWidth
      if (!natural || !available) return
      // Floor to a hundredth of a pixel, so rounding never overflows.
      line.style.fontSize = `${Math.floor((available / natural) * 10000) / 100}px`
    }

    fit()
    const resize = new ResizeObserver(fit)
    resize.observe(box)
    let cancelled = false
    void document.fonts?.ready.then(() => {
      if (!cancelled) fit()
    })

    // Rise once, when half the name is on screen.
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setShown(true)
        view.disconnect()
      },
      { threshold: 0.5 }
    )
    view.observe(box)

    return () => {
      cancelled = true
      resize.disconnect()
      view.disconnect()
    }
  }, [])

  return (
    <div
      data-slot="footer-wordmark"
      // The name is already in the legal line; this is its display setting.
      aria-hidden
      className="px-3 md:px-6"
    >
      <div ref={boxRef}>
        {/*
         * The hidden state lives in CSS behind `motion-safe`, so with reduced
         * motion the letters are in place from the very first paint, before
         * any script has run.
         */}
        <span
          ref={textRef}
          data-shown={shown}
          // Before the first measurement, a close estimate keeps the first
          // paint from flashing at the wrong size.
          className="inline-flex overflow-hidden font-serif text-[27vw] leading-[0.82] tracking-[-0.01em] whitespace-nowrap select-none"
        >
          {[...text].map((letter, index) => (
            <span
              key={index}
              style={{ transitionDelay: `${index * LETTER_STAGGER_MS}ms` }}
              className="ease-out-quint inline-block transition-transform duration-700 motion-safe:in-data-[shown=false]:translate-y-full motion-reduce:transition-none"
            >
              {letter}
            </span>
          ))}
        </span>
      </div>
    </div>
  )
}

function WordmarkFooter() {
  return (
    <footer
      data-slot="footer"
      className="overflow-hidden bg-primary text-primary-foreground"
    >
      <div className="mx-auto max-w-7xl px-4 pt-14 md:px-8 md:pt-20">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <p className="max-w-sm text-sm text-pretty text-primary-foreground/70">
            {store.tagline}. Two-year warranty on everything we make, and
            repairs for as long as we can find the parts.
          </p>
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-10 gap-y-1 text-base sm:flex sm:flex-wrap sm:gap-x-8">
              {links.map((link) => (
                <li key={link}>
                  <a href="#" onClick={stay} className={footerLinkClassName}>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-primary-foreground/15 py-5 text-xs text-primary-foreground/70 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <p>© 2026 {store.name}</p>
            <ul className="flex flex-wrap gap-x-5">
              {legal.map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    onClick={stay}
                    className={`${footerLinkClassName} min-h-6 hover:text-primary-foreground`}
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <ul
            aria-label={`${store.name} elsewhere`}
            className="flex flex-wrap gap-x-5"
          >
            {social.map((network) => (
              <li key={network}>
                <a
                  href="#"
                  onClick={stay}
                  className={`${footerLinkClassName} min-h-6 hover:text-primary-foreground`}
                >
                  {network}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <FittedWordmark text={store.name} />
    </footer>
  )
}

export default function Preview() {
  return (
    <>
      <FooterDemoPage
        store={store}
        hint="Scroll to the end: the name fills the width at every size, and rises letter by letter the first time it comes into view."
      />
      <WordmarkFooter />
    </>
  )
}
