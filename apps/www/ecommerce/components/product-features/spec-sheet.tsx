"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  DownloadIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  type LucideIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { FeaturePage } from "./shared"

const store = stores.tech
const product = store.products.find(
  (candidate) => candidate.id === "tech-h1-headphones"
)
const title = product?.title ?? "H1 Wireless Headphones"

/* Set large: the four numbers people compare headphones on. */
const headlines = [
  { value: "30", unit: "h", label: "Battery with noise cancelling on" },
  { value: "8", unit: "", label: "Microphones tuning the cancelling" },
  { value: "268", unit: "g", label: "Weight, cushions included" },
  { value: "2", unit: "", label: "Devices connected at once" },
]

type SpecGroup = { title: string; rows: [label: string, value: string][] }

/*
 * Written to agree with the product's own copy: 40 mm drivers, aptX
 * Adaptive and AAC, eight microphones, 30 hours with cancelling on, five
 * minutes for two hours, multipoint, magnetic cushions.
 */
const groups: SpecGroup[] = [
  {
    title: "Sound",
    rows: [
      ["Drivers", "40 mm dynamic"],
      ["Frequency response", "10 Hz – 40 kHz"],
      ["Codecs", "aptX Adaptive, AAC, SBC"],
      ["Equaliser", "Five bands, in the Halvard Audio app"],
    ],
  },
  {
    title: "Noise cancelling",
    rows: [
      ["Type", "Adaptive hybrid, retuned every few seconds"],
      ["Microphones", "8: six for cancelling, two for calls"],
      ["Modes", "Noise cancelling, transparency, off"],
    ],
  },
  {
    title: "Battery and charging",
    rows: [
      ["Battery life", "30 h with cancelling on, 40 h with it off"],
      ["Quick charge", "5 min for 2 h of playback"],
      ["Full charge", "2 h 30 min over USB-C"],
      ["Wired listening", "3.5 mm, works with the battery flat"],
    ],
  },
  {
    title: "Connectivity",
    rows: [
      ["Bluetooth", "5.3"],
      ["Multipoint", "Two devices at once"],
      ["Range", "Up to 10 m in open space"],
      ["App", "Halvard Audio for iOS and Android"],
    ],
  },
  {
    title: "Design",
    rows: [
      ["Weight", "268 g"],
      ["Materials", "Machined aluminium cups, stainless steel arms"],
      ["Cushions", "Knit-covered memory foam, magnetic and replaceable"],
      ["Folding", "Cups turn flat to fit the case"],
    ],
  },
  {
    title: "In the box",
    rows: [
      ["Headphones", "H1, in your chosen colour"],
      ["Case", "Hard-shell, with a cable pocket"],
      ["Cables", "USB-C to USB-C (1.2 m), 3.5 mm audio (1.2 m)"],
      ["Paper", "Quick start guide"],
    ],
  },
]

/* Groups shown before "Show all": enough to answer the common questions. */
const VISIBLE_GROUPS = 3

/*
 * The downloads are generated from the same data as the table, so the
 * files always match the page. A live store would link its PDFs here; the
 * preview builds plain-text files instead, and labels them honestly.
 */
const specCsv = [
  "Group,Specification,Value",
  ...groups.flatMap((group) =>
    group.rows.map((row) =>
      [group.title, ...row]
        .map((cell) => `"${cell.replace(/"/g, '""')}"`)
        .join(",")
    )
  ),
].join("\n")

const quickStart = [
  `Halvard ${title}: quick start`,
  "",
  "1. Charge. Plug the USB-C cable into the right cup until the light turns white (about 2 h 30 min from empty).",
  "2. Switch on. Hold the power button for two seconds. The light pulses blue when ready to pair.",
  "3. Pair. Choose H1 in your device's Bluetooth settings. To add a second device, hold the power button for five seconds and pair again.",
  "4. Choose a mode. Press the ANC button to move between noise cancelling, transparency and off.",
  "5. Fit. Slide the arms until the cushions sit around, not on, your ears.",
].join("\n")

const manual = [
  `Halvard ${title}: user manual`,
  "",
  quickStart.split("\n").slice(2).join("\n"),
  "",
  "Controls",
  "Tap the right cup once to play or pause, twice to skip, three times to go back. Swipe up or down on the right cup to change the volume.",
  "",
  "Care",
  "Wipe the cups with a soft, dry cloth. The cushions pull away from their magnets for cleaning or replacement; do not wash them. Store the headphones folded in their case.",
  "",
  "Specifications",
  ...groups.flatMap((group) => [
    group.title,
    ...group.rows.map(([label, value]) => `  ${label}: ${value}`),
  ]),
  "",
  "Warranty",
  "Two years from the date of purchase, covering faults in materials and workmanship.",
].join("\n")

function byteLabel(text: string) {
  const bytes = new TextEncoder().encode(text).length
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

const downloads: {
  icon: LucideIcon
  name: string
  detail: string
  file: string
  type: string
  content: string
}[] = [
  {
    icon: FileTextIcon,
    name: "User manual",
    detail: "Controls, care and warranty",
    file: "halvard-h1-user-manual.txt",
    type: "text/plain",
    content: manual,
  },
  {
    icon: FileTextIcon,
    name: "Quick start guide",
    detail: "Charge, pair and fit",
    file: "halvard-h1-quick-start.txt",
    type: "text/plain",
    content: quickStart,
  },
  {
    icon: FileSpreadsheetIcon,
    name: "Specification sheet",
    detail: "This table, for comparing",
    file: "halvard-h1-specifications.csv",
    type: "text/csv",
    content: specCsv,
  },
]

function SpecGroupRows({ group }: { group: SpecGroup }) {
  return (
    <div
      data-slot="spec-group"
      className="grid gap-x-8 gap-y-3 border-t py-5 md:grid-cols-[10rem_minmax(0,1fr)]"
    >
      <h3 className="text-sm font-semibold">{group.title}</h3>
      <dl className="grid gap-y-2.5 text-sm">
        {group.rows.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function SpecSheetFeatures() {
  const [expanded, setExpanded] = React.useState(false)
  // Height is not a transform, so MotionConfig would still animate it.
  const reducedMotion = useReducedMotion()
  const hidden = groups.slice(VISIBLE_GROUPS)
  const image = product?.images[1] ?? product?.images[0]

  return (
    <section
      data-slot="product-features"
      aria-labelledby="spec-sheet-title"
      className="mx-auto max-w-6xl px-4 py-10 md:px-8 md:py-12"
    >
      <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
        Specifications
      </p>
      <h2
        id="spec-sheet-title"
        className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl"
      >
        {title}
      </h2>

      <dl
        data-slot="spec-headlines"
        className="mt-6 grid grid-cols-2 border-y md:mt-8 md:grid-cols-4"
      >
        {headlines.map((item, position) => (
          <div
            key={item.label}
            className={cn(
              "flex flex-col py-5",
              // Hairlines between figures: two rows of two on a phone, one
              // row of four from tablet up.
              position === 0 ? "pr-4 md:pr-6" : "px-4 md:px-6",
              position % 2 === 1 && "border-l",
              position === 2 && "pl-0 md:border-l md:pl-6",
              position >= 2 && "border-t md:border-t-0"
            )}
          >
            <dt className="order-last mt-1 text-xs leading-snug text-muted-foreground">
              {item.label}
            </dt>
            <dd className="text-5xl font-semibold tracking-tighter tabular-nums md:text-6xl">
              {item.value}
              {item.unit ? (
                <span className="ml-1 text-2xl font-medium tracking-normal text-muted-foreground md:text-3xl">
                  {item.unit}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-10 md:mt-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div className="flex min-w-0 flex-col">
          {groups.slice(0, VISIBLE_GROUPS).map((group) => (
            <SpecGroupRows key={group.title} group={group} />
          ))}
          {/*
           * The rest of the sheet is a disclosure, so it may grow in height.
           * The wrapper is always there for `aria-controls` to point at.
           */}
          <div id="spec-sheet-more">
            <AnimatePresence initial={false}>
              {expanded ? (
                <motion.div
                  key="more"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : duration.slow,
                    ease: ease.inOut,
                  }}
                  className="overflow-hidden"
                >
                  {hidden.map((group) => (
                    <SpecGroupRows key={group.title} group={group} />
                  ))}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
          <div className="border-t pt-4">
            <button
              type="button"
              data-slot="spec-sheet-toggle"
              aria-expanded={expanded}
              aria-controls="spec-sheet-more"
              onClick={() => setExpanded((current) => !current)}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {expanded
                ? "Show fewer specifications"
                : `Show all specifications (${groups.length} groups)`}
              <ChevronDownIcon
                aria-hidden
                className="ease-out-quint size-4 transition-transform duration-250 data-[open=true]:rotate-180 motion-reduce:transition-none"
                data-open={expanded}
              />
            </button>
          </div>
        </div>

        <aside
          data-slot="spec-downloads"
          aria-labelledby="spec-downloads-title"
          className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start"
        >
          {image ? (
            <div className="hidden overflow-hidden rounded-xl bg-muted lg:block">
              <StoreImage
                image={image}
                ratio={3 / 2}
                sizes="320px"
                maxWidth={828}
              />
            </div>
          ) : null}
          <div className="rounded-xl border">
            <h3
              id="spec-downloads-title"
              className="border-b px-4 py-3 text-sm font-medium"
            >
              Downloads
            </h3>
            <ul className="divide-y">
              {downloads.map((item) => {
                const Icon = item.icon
                const extension = item.file.split(".").pop()?.toUpperCase()
                return (
                  <li key={item.file}>
                    <a
                      href={`data:${item.type};charset=utf-8,${encodeURIComponent(item.content)}`}
                      download={item.file}
                      className="group/download flex items-center gap-3 px-4 py-3 transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                    >
                      <Icon
                        aria-hidden
                        className="size-5 shrink-0 text-muted-foreground"
                      />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium">{item.name}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {item.detail}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {extension} · {byteLabel(item.content)}
                      </span>
                      <DownloadIcon
                        aria-hidden
                        className="ease-out-quint size-4 shrink-0 transition-transform duration-150 group-hover/download:translate-y-0.5 motion-reduce:transition-none"
                      />
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <FeaturePage
      store={store}
      product={title}
      hint="Show all specifications opens the rest of the sheet; the downloads are real files built from it."
    >
      <SpecSheetFeatures />
    </FeaturePage>
  )
}
