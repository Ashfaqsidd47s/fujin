"use client"

import * as React from "react"
import { MailIcon, PhoneIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { DemoHeader } from "./demo-header"
import { homeFaq, type FaqCategory } from "./faq-data"
import { useMediaQuery } from "./use-media-query"

const store = stores.home

const stayOnPage = (event: React.MouseEvent) => event.preventDefault()

/*
 * Talking to a person is part of the answer, not a footnote: the panel sits
 * beside the categories on desktop, where a shopper who cannot find their
 * topic is already looking.
 */
function SupportPanel({ className }: { className?: string }) {
  return (
    <aside
      data-slot="faq-support"
      aria-labelledby="faq-support-heading"
      className={className}
    >
      <div className="flex flex-col gap-4 rounded-xl border p-5">
        <div className="flex flex-col gap-1">
          <h3 id="faq-support-heading" className="font-medium">
            Talk to a person
          </h3>
          <p className="text-sm text-muted-foreground">
            Monday to Friday, 9 am to 5.30 pm. We reply to email within four
            working hours.
          </p>
        </div>
        <ul className="flex flex-col gap-1 text-sm">
          <li>
            <a
              href="#"
              onClick={stayOnPage}
              className="-mx-2 inline-flex min-h-10 items-center gap-2.5 rounded-md px-2 underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MailIcon aria-hidden className="size-4 text-muted-foreground" />
              Write to us
            </a>
          </li>
          <li>
            <a
              href="#"
              onClick={stayOnPage}
              className="-mx-2 inline-flex min-h-10 items-center gap-2.5 rounded-md px-2 tabular-nums underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              <PhoneIcon aria-hidden className="size-4 text-muted-foreground" />
              020 7946 0321
            </a>
          </li>
        </ul>
      </div>
    </aside>
  )
}

function CategoryQuestions({
  category,
  animate,
}: {
  category: FaqCategory
  animate: boolean
}) {
  return (
    // Only a change of topic fades in. The first topic is on screen before
    // JavaScript runs, so it never starts invisible.
    <motion.div
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.base, ease: ease.out }}
    >
      {/* On mobile the tab right above already names the topic. */}
      <h3 className="sr-only md:not-sr-only md:mb-6 md:font-serif md:text-3xl">
        {category.name}
      </h3>
      <Accordion multiple className="border-y">
        {category.items.map((item) => (
          <AccordionItem key={item.id} value={item.id} data-slot="faq-item">
            <AccordionTrigger className="py-4 text-base font-normal [&>svg]:mt-0.5">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="flex max-w-prose flex-col gap-3 pr-6 pb-5 text-[15px] leading-relaxed text-muted-foreground">
              {item.answer.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </motion.div>
  )
}

/*
 * A side list of topics on desktop, a scrolling row of tabs on mobile. Both
 * are the same tab list, so the keyboard model follows the layout: Up and
 * Down move through a vertical list, Left and Right through a row.
 */
function CategorisedFaq({ categories }: { categories: FaqCategory[] }) {
  const wide = useMediaQuery("(min-width: 768px)")
  const [active, setActive] = React.useState(categories[0]?.id ?? "")
  const [changed, setChanged] = React.useState(false)
  const orientation = wide ? "vertical" : "horizontal"
  const listRef = React.useRef<HTMLDivElement>(null)

  // In the scrolling row, keep the chosen topic fully in view (with a little
  // of the next one showing), however it was chosen. Only the row scrolls;
  // the page stays where it is.
  React.useEffect(() => {
    const list = listRef.current
    const tab = list?.querySelector<HTMLElement>("[data-active]")
    if (wide || !list || !tab) return
    const margin = 32
    const start = tab.offsetLeft - margin
    const end = tab.offsetLeft + tab.offsetWidth + margin - list.clientWidth
    const left =
      start < list.scrollLeft
        ? start
        : end > list.scrollLeft
          ? end
          : list.scrollLeft
    if (left === list.scrollLeft) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    list.scrollTo({ left, behavior: reduced.matches ? "auto" : "smooth" })
  }, [active, wide])

  return (
    <section
      data-slot="faq"
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-6xl px-4 py-10 md:px-8 md:py-14"
    >
      <div className="flex max-w-2xl flex-col gap-2">
        <h2
          id="faq-heading"
          className="font-serif text-3xl leading-tight md:text-4xl"
        >
          Help and questions
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
          Delivery, returns and looking after what you buy. Choose a topic.
        </p>
      </div>

      <Tabs
        value={active}
        onValueChange={(value) => {
          setActive(String(value))
          setChanged(true)
        }}
        orientation={orientation}
        className="mt-6 gap-6 md:mt-10 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16"
      >
        <div className="flex min-w-0 flex-col gap-8">
          {/*
           * `relative` keeps the scrolling row (and the indicator inside it)
           * from widening the page at 390px.
           */}
          <TabsList
            ref={listRef}
            variant="line"
            indicator
            aria-label="Help topics"
            className="relative -mx-4 w-[calc(100%+2rem)] [scrollbar-width:none] justify-start overflow-x-auto px-1 data-[orientation=horizontal]:gap-0 data-[orientation=vertical]:mx-0 data-[orientation=vertical]:w-full data-[orientation=vertical]:gap-1 data-[orientation=vertical]:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {categories.map((category) => (
              <TabsTrigger
                key={category.id}
                value={category.id}
                className="h-11 shrink-0 justify-between gap-3 px-3 text-[15px] font-normal data-[active]:font-medium data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-between data-[orientation=vertical]:rounded-r-none data-[orientation=vertical]:pl-0"
              >
                {category.name}
                <span
                  aria-hidden
                  className="text-xs text-muted-foreground tabular-nums"
                >
                  {category.items.length}
                </span>
                <span className="sr-only">
                  , {category.items.length} questions
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          <SupportPanel className="hidden md:block" />
        </div>

        {categories.map((category) => (
          <TabsContent
            key={category.id}
            value={category.id}
            className="min-w-0 rounded-sm text-base focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            <CategoryQuestions category={category} animate={changed} />
          </TabsContent>
        ))}
      </Tabs>

      <SupportPanel className="mt-10 md:hidden" />
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <DemoHeader
        storeName={store.name}
        links={["Living", "Dining", "Bedroom", "Lighting", "Journal"]}
      />
      <PreviewHint className="mx-4 mt-6 md:mx-auto">
        Pick a topic, with the mouse or with the arrow keys once the list has
        focus.
      </PreviewHint>
      <CategorisedFaq categories={homeFaq} />
    </>
  )
}
