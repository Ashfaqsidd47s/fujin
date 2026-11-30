"use client"

import * as React from "react"
import { ArrowRightIcon, CalendarIcon, GiftIcon, TruckIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { useNowInSeconds } from "@/ecommerce/lib/use-countdown"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import { CopyCode, PreviewControl, StorePage, stayOnPage } from "./shared"

const store = stores.home
const heroImage = store.heroes[1] ?? store.heroes[0]!
const pageProducts = store.products.slice(0, 4)

// The drawer's "New" list: what is new, then what is on pre-order.
const newProducts: Product[] = [
  ...store.products.filter((product) => product.badges.includes("new")),
  ...store.products.filter((product) => product.badges.includes("preorder")),
].slice(0, 4)

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
})

/*
 * Demo deadlines: the coming Sunday night, and the last day of next month,
 * so the dates always read as current. A store prints each offer's real end.
 */
function comingSundayNight(nowInSeconds: number) {
  const now = new Date(nowInSeconds * 1000)
  const sunday = new Date(now)
  sunday.setDate(now.getDate() + ((7 - now.getDay()) % 7))
  sunday.setHours(23, 59, 0, 0)
  return sunday
}

function lastDayOfNextMonth(nowInSeconds: number) {
  const now = new Date(nowInSeconds * 1000)
  return new Date(now.getFullYear(), now.getMonth() + 2, 0)
}

/*
 * The drawer's "timer" is a stated end date plus whole days left. It changes
 * once a day, not every second: a ticking clock adds pressure, not facts.
 */
function WeekendDeadline({ now }: { now: number | null }) {
  if (now === null) {
    return <span>Ends Sunday at 23:59</span>
  }
  const end = comingSundayNight(now)
  const today = new Date(now * 1000)
  const daysLeft = Math.round(
    (new Date(end).setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0)) /
      86_400_000
  )
  return (
    <time dateTime={end.toISOString()}>
      {daysLeft === 0
        ? "Ends tonight at 23:59"
        : `Ends ${dateFormat.format(end)} at 23:59 · ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`}
    </time>
  )
}

function NewList() {
  return (
    <ul data-slot="offers-drawer-new" className="flex flex-col divide-y">
      {newProducts.map((product) => {
        const image = product.images[0]
        const preorder = product.badges.includes("preorder")
        return (
          <li key={product.id} className="flex items-center gap-4 py-4">
            {image ? (
              <div className="w-20 shrink-0 overflow-hidden rounded-md">
                <StoreImage image={image} ratio={1} sizes="80px" alt="" />
              </div>
            ) : null}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <p className="text-xs text-muted-foreground">
                {preorder
                  ? "Pre-order · ships in January"
                  : "Arrived this month"}
              </p>
              <a
                href="#"
                onClick={stayOnPage}
                className="rounded-sm text-sm leading-snug font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                {product.title}
              </a>
              <Price
                price={product.price}
                compareAtPrice={product.compareAtPrice}
                className="text-sm text-muted-foreground"
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function OfferCard({
  title,
  terms,
  meta,
  children,
}: {
  title: string
  terms: string
  meta: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <li
      data-slot="offers-drawer-offer"
      className="flex flex-col gap-3 rounded-lg border p-4"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-base leading-snug font-medium">{title}</h3>
        <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
          {terms}
        </p>
      </div>
      {children}
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {meta}
      </p>
    </li>
  )
}

function OfferList() {
  const now = useNowInSeconds()
  const later = now === null ? null : lastDayOfNextMonth(now)

  return (
    <ul className="flex flex-col gap-3 pt-4">
      <OfferCard
        title="15% off lighting, this weekend"
        terms="Every lamp and pendant, including the Column Table Lamp in both shades."
        meta={
          <>
            <CalendarIcon aria-hidden className="size-3.5 shrink-0" />
            <WeekendDeadline now={now} />
          </>
        }
      >
        <CopyCode code="LAMPLIGHT" />
      </OfferCard>
      <OfferCard
        title="$20 off your first order over $150"
        terms="For new customers. Excludes furniture already on sale."
        meta={
          <>
            <CalendarIcon aria-hidden className="size-3.5 shrink-0" />
            {later ? (
              <time dateTime={later.toISOString().slice(0, 10)}>
                Valid until {dateFormat.format(later)}
              </time>
            ) : (
              <span>Valid until the end of next month</span>
            )}
          </>
        }
      >
        <CopyCode code="FIRSTROOM" />
      </OfferCard>
      <OfferCard
        title="White-glove delivery on sofas and tables"
        terms="Two people carry it in, unwrap it and take the packaging away."
        meta={
          <>
            <TruckIcon aria-hidden className="size-3.5 shrink-0" />
            <span>No code needed: added at checkout automatically</span>
          </>
        }
      />
    </ul>
  )
}

function OffersDrawer() {
  return (
    <Sheet>
      <SheetTrigger
        data-slot="offers-drawer-trigger"
        className="fixed right-4 bottom-4 z-30 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-lg transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:right-6 sm:bottom-6"
      >
        <GiftIcon aria-hidden className="size-4" />
        New &amp; offers
      </SheetTrigger>
      <SheetContent
        side="right"
        data-slot="offers-drawer"
        // On a phone a strip of page stays visible, so a tap there closes it.
        className="w-[88%] gap-0 sm:w-full sm:max-w-md"
      >
        <SheetHeader className="border-b px-5 pt-5 pb-4">
          <SheetTitle className="font-serif text-2xl font-normal">
            New &amp; offers
          </SheetTitle>
          <SheetDescription>
            What has just arrived at {store.name}, and the codes running this
            month.
          </SheetDescription>
        </SheetHeader>
        <Tabs defaultValue="new" className="gap-0 px-5 pt-3 pb-6">
          <TabsList variant="line" indicator className="w-full">
            <TabsTrigger value="new" className="min-h-10 flex-1">
              New
              <span className="text-xs text-muted-foreground tabular-nums">
                {newProducts.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="offers" className="min-h-10 flex-1">
              Offers
              <span className="text-xs text-muted-foreground tabular-nums">
                3
              </span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="new">
            <NewList />
            <a
              href="#"
              onClick={stayOnPage}
              className="mt-2 inline-flex min-h-6 items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              See everything new
              <ArrowRightIcon aria-hidden className="size-4" />
            </a>
          </TabsContent>
          <TabsContent value="offers">
            <OfferList />
            <p className="mt-4 text-xs text-muted-foreground">
              Enter a code at checkout. One code per order.
            </p>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return (
    <StorePage
      store={store}
      links={["Living", "Dining", "Bedroom", "Lighting", "Ceramics"]}
      hero={{
        image: heroImage,
        eyebrow: "The winter rooms",
        title: "Furniture for quiet, lived-in rooms",
        text: "Oak, bouclé and stoneware made to be used every day, and delivered by people who carry it in for you.",
      }}
      products={pageProducts}
      control={
        <PreviewControl note="The New & offers tab in the bottom corner is the real trigger. This drawer never opens by itself; it gives offers a home so they need no popup." />
      }
    >
      <OffersDrawer />
    </StorePage>
  )
}
