"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PreviewHint } from "@/ecommerce/ui/preview"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"

import { DemoHeader } from "./demo-header"
import { beautyFaq, type FaqItem } from "./faq-data"

const store = stores.beauty

const stayOnPage = (event: React.MouseEvent) => event.preventDefault()

/*
 * Several answers can be open at once. With one-at-a-time, opening a
 * question lower down collapses the one above it, and the answer the shopper
 * asked for jumps up the page away from their pointer.
 *
 * `hiddenUntilFound` keeps closed answers in the page as
 * `hidden="until-found"`, so the browser's find-in-page searches them and
 * opens the one it lands on.
 */
function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = React.useState<string[]>([])
  const allOpen = open.length === items.length

  return (
    <section
      data-slot="faq"
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-3xl px-4 py-10 md:px-8 md:py-16"
    >
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Before you buy
        </p>
        <h2
          id="faq-heading"
          className="font-serif text-3xl leading-tight md:text-4xl"
        >
          Questions we are asked most
        </h2>
        <div className="flex flex-col items-start gap-x-6 gap-y-2 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground md:text-base">
            On skin types, routines and what happens if something does not suit
            you.
          </p>
          <button
            type="button"
            data-slot="faq-toggle-all"
            className="-mx-2 inline-flex h-9 shrink-0 cursor-pointer items-center rounded-md px-2 text-sm text-muted-foreground underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => setOpen(allOpen ? [] : items.map((item) => item.id))}
          >
            {allOpen ? "Close all answers" : "Open all answers"}
          </button>
        </div>
      </div>

      <Accordion
        multiple
        hiddenUntilFound
        value={open}
        onValueChange={(value) => setOpen(value as string[])}
        className="mt-8 border-y md:mt-10"
      >
        {items.map((item, index) => (
          <AccordionItem key={item.id} value={item.id} data-slot="faq-item">
            <AccordionTrigger className="gap-4 py-5 text-base font-normal hover:no-underline md:py-6 md:text-lg [&:hover_[data-slot=faq-question]]:underline [&>svg]:mt-0.5 md:[&>svg]:mt-1">
              <span className="flex min-w-0 gap-4 md:gap-6">
                {/* Numbers help a shopper say "question four" to support. */}
                <span
                  aria-hidden
                  className="w-6 shrink-0 pt-0.5 font-mono text-xs text-muted-foreground tabular-nums md:pt-1"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span data-slot="faq-question" className="underline-offset-4">
                  {item.question}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="flex max-w-prose flex-col gap-3 pr-8 pb-6 pl-10 text-[15px] leading-relaxed text-muted-foreground md:pl-12">
              {item.answer.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <div
        data-slot="faq-contact"
        className="mt-10 flex flex-col gap-4 rounded-xl bg-muted/60 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6"
      >
        <div className="flex flex-col gap-1">
          <p className="font-medium">Still deciding?</p>
          <p className="text-sm text-muted-foreground">
            Our skin team answers every message themselves, usually within a
            working day.
          </p>
        </div>
        <a
          href="#"
          onClick={stayOnPage}
          className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:self-auto"
        >
          Ask the skin team
          <ArrowRightIcon
            aria-hidden
            className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </a>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <DemoHeader
        storeName={store.name}
        links={["Face", "Body", "Bath & hand", "Home", "Journal"]}
      />
      <PreviewHint className="mx-4 mt-6 md:mx-auto">
        Open a few answers, or press Ctrl+F and search for “beeswax”: the
        matching answer opens.
      </PreviewHint>
      <FaqAccordion items={beautyFaq} />
    </>
  )
}
