"use client"

import { CameraIcon, PinIcon, PlayIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"

import { FooterDemoPage, footerLinkClassName, stay } from "./parts"

const store = stores.beauty

const links = [
  "Shop",
  "Rituals",
  "Ingredients",
  "Stockists",
  "Journal",
  "Contact",
]
const legal = ["Privacy", "Terms", "Accessibility"]

/*
 * Generic glyphs with the network written beside them. Brand marks are not
 * ours to draw, and a camera alone does not tell anyone which app it means.
 */
const social = [
  { network: "Instagram", icon: CameraIcon },
  { network: "Pinterest", icon: PinIcon },
  { network: "YouTube", icon: PlayIcon },
]

function MinimalCenteredFooter() {
  return (
    <footer data-slot="footer" className="border-t">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 px-4 py-14 text-center md:py-20">
        <a
          href="#"
          onClick={stay}
          data-slot="footer-logo"
          className="rounded-sm font-serif text-5xl leading-none outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          {store.name}
          <span className="sr-only">, home</span>
        </a>
        <p className="-mt-4 max-w-xs text-sm text-muted-foreground">
          {store.tagline}
        </p>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-1 text-sm">
            {links.map((link) => (
              <li key={link}>
                <a href="#" onClick={stay} className={footerLinkClassName}>
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <ul
          data-slot="footer-social"
          aria-label={`${store.name} elsewhere`}
          className="flex flex-wrap justify-center gap-2"
        >
          {social.map(({ network, icon: Icon }) => (
            <li key={network}>
              <a
                href="#"
                onClick={stay}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm text-muted-foreground transition-colors duration-150 outline-none hover:border-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none sm:gap-2 sm:px-4"
              >
                <Icon aria-hidden className="size-4" />
                {network}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground sm:flex-row sm:gap-5">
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
      </div>
    </footer>
  )
}

export default function Preview() {
  return (
    <>
      <FooterDemoPage store={store} hint="Scroll to the end of the page." />
      <MinimalCenteredFooter />
    </>
  )
}
