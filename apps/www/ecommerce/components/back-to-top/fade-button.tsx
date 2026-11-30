"use client"

import { ArrowUpIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { cn } from "@/lib/utils"

import { CollectionPage, scrollToTop, useScrolledPast } from "./demo-page"

const store = stores.fashion

function FadeBackToTop() {
  const visible = useScrolledPast()

  return (
    <button
      type="button"
      data-slot="back-to-top"
      data-visible={visible}
      // While hidden it is out of the tab order and cannot be clicked.
      inert={!visible}
      onClick={scrollToTop}
      className={cn(
        "fixed right-4 bottom-4 z-40 inline-flex size-12 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-md outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:right-8 md:bottom-8",
        // Arrives rising 12px (250ms, ease-out); leaves faster (150ms, ease-in).
        "ease-out-quint transition-[opacity,translate,background-color] duration-250",
        "data-[visible=false]:ease-in-quart data-[visible=false]:translate-y-3 data-[visible=false]:opacity-0 data-[visible=false]:duration-150",
        "motion-reduce:transition-opacity motion-reduce:data-[visible=false]:translate-y-0"
      )}
    >
      <ArrowUpIcon aria-hidden className="size-5" />
      <span className="sr-only">Back to top</span>
    </button>
  )
}

export default function Preview() {
  return (
    <CollectionPage
      store={store}
      hint="Scroll down past the first screen: the button rises in at the bottom right."
    >
      <FadeBackToTop />
    </CollectionPage>
  )
}
