"use client"

import * as React from "react"
import {
  CalendarIcon,
  ChevronDownIcon,
  GlobeIcon,
  UserIcon,
  XIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Collection } from "@/ecommerce/data/types"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/fujin/ui/accordion"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/registry/fujin/ui/dropdown-menu"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  MenuButton,
  preventNavigation,
  StoreHeader,
  StorePage,
} from "./storefront"

const store = stores.home

function collection(handle: string): Collection {
  const found = store.collections.find((item) => item.handle === handle)
  if (!found) throw new Error(`No collection "${handle}" in ${store.name}`)
  return found
}

type Link = { label: string }
type Group = { label: string; links: Link[] }
type Department = {
  label: string
  /** Plain links, or groups that open one more level inside the panel. */
  items: (Link | Group)[]
}

const links = (...labels: string[]): Link[] =>
  labels.map((label) => ({ label }))

const departments: Department[] = [
  {
    label: "Furniture",
    items: [
      {
        label: "Seating",
        links: links("Lounge chairs", "Sofas", "Dining chairs", "Stools"),
      },
      {
        label: "Tables",
        links: links("Coffee tables", "Side tables", "Dining tables"),
      },
      { label: "Storage" },
      { label: "Mirrors" },
    ],
  },
  {
    label: "Lighting",
    items: links("Table lamps", "Floor lamps", "Pendants", "Wall lights"),
  },
  {
    label: "Tableware & ceramics",
    items: [
      {
        label: "Tableware",
        links: links("Plates", "Bowls", "Mugs & cups", "Serveware"),
      },
      { label: "Vases & vessels" },
      { label: "Planters" },
    ],
  },
  {
    label: "Textiles",
    items: links("Throws", "Cushions", "Rugs", "Bed linen"),
  },
]

const plainLinks = ["New in", "The autumn room", "Journal"]

const markets = [
  { id: "us", label: "United States · USD $" },
  { id: "gb", label: "United Kingdom · GBP £" },
  { id: "de", label: "Germany · EUR €" },
  { id: "dk", label: "Denmark · DKK kr" },
]

const promos = [collection("seating"), collection("lighting")]

const drawerMotion =
  "duration-400 ease-out-quint data-[ending-style]:duration-250 data-[ending-style]:ease-in-quart"

const linkClassName =
  "flex min-h-11 w-full items-center rounded-md px-3 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"

function isGroup(item: Link | Group): item is Group {
  return "links" in item
}

function NestedLinks({ items }: { items: (Link | Group)[] }) {
  const groups = items.filter(isGroup)
  return (
    // The second level sits on a hairline rule, so the nesting reads at a
    // glance without deep indents eating the width of a phone.
    <div className="ml-4 border-l pl-2">
      {groups.length > 0 ? (
        <Accordion>
          {items.map((item) =>
            isGroup(item) ? (
              <AccordionItem
                key={item.label}
                value={item.label}
                className="border-b-0"
              >
                <AccordionTrigger className="min-h-11 items-center rounded-md px-3 py-0 text-base font-normal hover:bg-accent hover:no-underline focus-visible:ring-inset [&>svg]:translate-y-0">
                  {item.label}
                </AccordionTrigger>
                <AccordionContent className="pb-1">
                  <ul className="ml-4 border-l pl-2">
                    {item.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href="#"
                          onClick={preventNavigation}
                          className={cn(
                            linkClassName,
                            "text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ) : (
              <a
                key={item.label}
                href="#"
                onClick={preventNavigation}
                className={cn(linkClassName, "text-base")}
              >
                {item.label}
              </a>
            )
          )}
        </Accordion>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.label}>
              <a
                href="#"
                onClick={preventNavigation}
                className={cn(linkClassName, "text-base")}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function MarketMenu() {
  const [market, setMarket] = React.useState("us")
  const current = markets.find((item) => item.id === market) ?? markets[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          linkClassName,
          "cursor-pointer gap-2.5 text-sm hover:text-foreground data-[popup-open]:text-foreground"
        )}
      >
        <GlobeIcon aria-hidden className="size-4" />
        <span className="sr-only">Country and currency: </span>
        <span className="flex-1">{current?.label}</span>
        <ChevronDownIcon
          aria-hidden
          className="ease-out-quint size-4 transition-transform duration-200 in-data-[popup-open]:rotate-180 motion-reduce:transition-none"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="min-w-64">
        <DropdownMenuRadioGroup value={market} onValueChange={setMarket}>
          {markets.map((item) => (
            <DropdownMenuRadioItem
              key={item.id}
              value={item.id}
              // Choosing a market is a one-off decision, so the menu closes on it.
              closeOnClick
            >
              {item.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AccordionMenu() {
  return (
    <Sheet>
      <StorePage
        store={store}
        header={
          <StoreHeader
            store={store}
            menu={<SheetTrigger render={<MenuButton />} />}
          />
        }
        hint="Open the menu and expand Furniture, then Seating. Everything stays on one scrolling panel; account and country sit at the foot."
      />

      <SheetContent
        data-slot="mobile-menu"
        side="left"
        showCloseButton={false}
        className={cn(
          drawerMotion,
          "w-[calc(100%-3rem)] max-w-sm gap-0 overflow-hidden"
        )}
      >
        <div
          data-slot="mobile-menu-header"
          className="flex h-16 shrink-0 items-center justify-between border-b pr-2 pl-5"
        >
          <span aria-hidden className="font-serif text-xl">
            {store.name}
          </span>
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetClose
            aria-label="Close menu"
            className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <XIcon aria-hidden className="size-5" />
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">
          Browse {store.name} by department.
        </SheetDescription>

        {/* Links and promos scroll; the footer below stays put. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <nav aria-label="Main" className="px-2 pt-2">
            <Accordion>
              {departments.map((department) => (
                <AccordionItem
                  key={department.label}
                  value={department.label}
                  className="border-b-0"
                >
                  <AccordionTrigger className="min-h-14 items-center rounded-md px-3 py-0 text-lg font-medium hover:bg-accent hover:no-underline focus-visible:ring-inset [&>svg]:size-5 [&>svg]:translate-y-0">
                    {department.label}
                  </AccordionTrigger>
                  <AccordionContent className="pb-2">
                    <NestedLinks items={department.items} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <ul>
              {plainLinks.map((label) => (
                <li key={label}>
                  <a
                    href="#"
                    onClick={preventNavigation}
                    className={cn(
                      linkClassName,
                      "min-h-14 text-lg font-medium"
                    )}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <ul
            aria-label="Featured"
            className="grid grid-cols-2 gap-3 px-5 pt-5 pb-6"
          >
            {promos.map((promo) => (
              <li key={promo.handle}>
                <a
                  href="#"
                  onClick={preventNavigation}
                  className="group flex flex-col gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span className="block aspect-4/5 overflow-hidden rounded-md bg-muted">
                    <StoreImage
                      image={promo.image}
                      ratio={4 / 5}
                      sizes="160px"
                      maxWidth={640}
                      alt=""
                    />
                  </span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium underline-offset-4 group-hover:underline">
                      {promo.title}
                    </span>
                    <span className="text-xs leading-snug text-muted-foreground">
                      {promo.blurb}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-slot="mobile-menu-footer"
          className="shrink-0 border-t bg-muted/40 px-2 py-2"
        >
          <a
            href="#"
            onClick={preventNavigation}
            className={cn(linkClassName, "gap-2.5 text-sm")}
          >
            <UserIcon aria-hidden className="size-4" />
            Account
          </a>
          <a
            href="#"
            onClick={preventNavigation}
            className={cn(linkClassName, "gap-2.5 text-sm")}
          >
            <CalendarIcon aria-hidden className="size-4" />
            Book a showroom visit
          </a>
          <MarketMenu />
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  return <AccordionMenu />
}
