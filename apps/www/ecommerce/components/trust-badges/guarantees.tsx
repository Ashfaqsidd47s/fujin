"use client"

import {
  ChevronDownIcon,
  MoonIcon,
  ShieldCheckIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react"

import { stores } from "@/ecommerce/data"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/fujin/ui/popover"

import { findProduct, MiniBuyBox, stayOnPage } from "./shared"

const store = stores.home
const product = findProduct(store, "home-arlo-boucle-lounge-chair")

type Guarantee = {
  icon: LucideIcon
  title: string
  /** One line under the title, always visible. */
  summary: string
  detail: string
  points: string[]
  policy: string
}

/*
 * One source for each promise: the summary, the popover and the policy link
 * all say the same thing, so the badge never overstates the small print.
 */
const guarantees: Guarantee[] = [
  {
    icon: TruckIcon,
    title: "Delivered to your room",
    summary: "Free, by two people",
    detail:
      "Two of our team carry it to the room you choose, unwrap it and take every piece of packaging away.",
    points: [
      "You pick a two-hour slot when it is ready",
      "Usually two to three weeks from order",
      "Free on furniture across the mainland",
    ],
    policy: "Delivery details",
  },
  {
    icon: MoonIcon,
    title: "60 nights to decide",
    summary: "Collected free if it is not right",
    detail:
      "Live with it for 60 nights. If it does not suit the room, we collect it at no cost and refund you in full.",
    points: [
      "Start a return from your account",
      "Collection booked like delivery",
      "Refund within five days of collection",
    ],
    policy: "Returns policy",
  },
  {
    icon: ShieldCheckIcon,
    title: "Ten-year frame guarantee",
    summary: "Oak frame and legs",
    detail:
      "The solid oak frame and legs are guaranteed for ten years against faults in materials or making. Fabric and foam are covered for two.",
    points: [
      "Repaired or replaced, our choice",
      "Covers normal home use",
      "No registration needed",
    ],
    policy: "Guarantee terms",
  },
]

function GuaranteeBadge({ guarantee }: { guarantee: Guarantee }) {
  const Icon = guarantee.icon
  return (
    <li className="min-w-0">
      <Popover>
        {/*
         * The whole badge is the trigger: a large target that says what it
         * opens. The popover is click or tap and keyboard, never hover only.
         */}
        <PopoverTrigger
          data-slot="trust-badges-trigger"
          className="group/badge flex w-full cursor-pointer items-start gap-3 rounded-lg p-3 text-left transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-accent sm:flex-col sm:items-center sm:gap-2 sm:text-center"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full border bg-background">
            <Icon aria-hidden className="size-[1.125rem]" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm font-medium">{guarantee.title}</span>
            <span className="text-xs text-muted-foreground">
              {guarantee.summary}
            </span>
          </span>
          <ChevronDownIcon
            aria-hidden
            className="ease-out-quint mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-250 group-data-[popup-open]/badge:rotate-180 motion-reduce:transition-none sm:mt-0"
          />
        </PopoverTrigger>
        <PopoverContent
          side="top"
          sideOffset={10}
          showClose
          data-slot="trust-badges-popover"
          className="ease-out-quint data-[ending-style]:ease-in-quart w-80 max-w-[calc(100vw-2rem)] duration-250 data-[ending-style]:duration-150 motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100"
        >
          <PopoverTitle className="pr-6 text-sm font-medium">
            {guarantee.title}
          </PopoverTitle>
          <PopoverDescription className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            {guarantee.detail}
          </PopoverDescription>
          <ul className="mt-3 flex flex-col gap-1.5 text-sm">
            {guarantee.points.map((point) => (
              <li key={point} className="flex gap-2">
                <span
                  aria-hidden
                  className="mt-2 size-1 shrink-0 rounded-full bg-foreground"
                />
                {point}
              </li>
            ))}
          </ul>
          <a
            href="#"
            onClick={stayOnPage}
            className="mt-3 inline-flex min-h-6 items-center rounded-sm text-sm font-medium underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {guarantee.policy}
          </a>
        </PopoverContent>
      </Popover>
    </li>
  )
}

function GuaranteesTrustBadges() {
  return (
    <ul
      data-slot="trust-badges"
      aria-label="Our promises"
      className="grid gap-1 border-t pt-3 sm:grid-cols-3 sm:gap-2"
    >
      {guarantees.map((guarantee) => (
        <GuaranteeBadge key={guarantee.title} guarantee={guarantee} />
      ))}
    </ul>
  )
}

export default function Preview() {
  const image = product.images[0]
  return (
    <div className="flex min-h-svh items-end justify-center bg-background px-4 py-8 md:items-center md:px-8">
      <div className="grid w-full max-w-3xl items-center gap-8 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10">
        {image ? (
          <div className="hidden overflow-hidden rounded-xl bg-muted md:block">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="240px"
              maxWidth={640}
            />
          </div>
        ) : null}
        <MiniBuyBox store={store} product={product}>
          <GuaranteesTrustBadges />
        </MiniBuyBox>
      </div>
    </div>
  )
}
