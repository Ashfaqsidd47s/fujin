"use client"

import * as React from "react"
import { ChevronDownIcon, MapPinIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/fujin/ui/dropdown-menu"

import { DemoPage } from "./demo-page"

const messages = [
  "Free shipping on orders over $150",
  "Order by 2pm for same-day dispatch",
  "Gift wrapping is complimentary this month",
]

const markets = [
  { id: "us", country: "United States", currency: "USD $" },
  { id: "gb", country: "United Kingdom", currency: "GBP £" },
  { id: "de", country: "Germany", currency: "EUR €" },
  { id: "jp", country: "Japan", currency: "JPY ¥" },
  { id: "au", country: "Australia", currency: "AUD $" },
]

const linkClassName =
  "rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"

/* The centre message crossfades; with one message it would simply sit still. */
function FadingMessage() {
  const reducedMotion = useReducedMotion()
  const [index, setIndex] = React.useState(0)
  const [held, setHeld] = React.useState(false)

  React.useEffect(() => {
    if (held || reducedMotion) return
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % messages.length),
      6000
    )
    return () => window.clearInterval(timer)
  }, [held, reducedMotion])

  return (
    <p
      className="relative h-9 min-w-0 flex-1 text-center"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.slow, ease: ease.inOut }}
          className="absolute inset-0 flex items-center justify-center truncate"
        >
          {messages[index]}
        </motion.span>
      </AnimatePresence>
    </p>
  )
}

function UtilityAnnouncementBar() {
  const [market, setMarket] = React.useState("us")
  const current = markets.find((item) => item.id === market) ?? markets[0]

  return (
    <section
      data-slot="announcement-bar"
      aria-label="Store information"
      className="border-b bg-muted text-xs text-muted-foreground"
    >
      <div className="mx-auto flex h-9 max-w-7xl items-center gap-4 px-4 md:px-8">
        {/* The side columns have equal flex, so the message is truly centred. */}
        <nav
          aria-label="Store"
          className="hidden flex-1 items-center gap-5 md:flex"
        >
          <a href="#" className={`${linkClassName} flex items-center gap-1.5`}>
            <MapPinIcon aria-hidden className="size-3.5" />
            Find a store
          </a>
          <a href="#" className={linkClassName}>
            Help
          </a>
        </nav>

        <FadingMessage />

        <div className="hidden flex-1 justify-end md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger
              className={`${linkClassName} flex h-7 cursor-pointer items-center gap-1 hover:text-foreground hover:no-underline data-[popup-open]:text-foreground`}
            >
              <span className="sr-only">Country and currency: </span>
              {current?.country} · {current?.currency}
              <ChevronDownIcon
                aria-hidden
                className="ease-out-quint size-3.5 transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-56">
              <DropdownMenuRadioGroup value={market} onValueChange={setMarket}>
                {markets.map((item) => (
                  <DropdownMenuRadioItem key={item.id} value={item.id}>
                    <span className="flex-1">{item.country}</span>
                    <span className="text-muted-foreground">
                      {item.currency}
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage hint="Open the country menu on the right. On mobile the bar keeps only the message.">
      <UtilityAnnouncementBar />
    </DemoPage>
  )
}
