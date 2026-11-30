"use client"

import * as React from "react"
import { RulerIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/fujin/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/fujin/ui/tabs"

import {
  findProduct,
  firstAvailable,
  guideTriggerClassName,
  SizeGuidePage,
} from "./buy-box"
import { UnitSwitch } from "./unit-switch"

const store = stores.fashion
const product = findProduct(store, "reed-straight-jean")

type Unit = "cm" | "in"
type Measure = "waist" | "hip" | "inseam"

/* Body measurements in centimetres for each waist size; inches derived. */
const chart = [
  { size: "26", waist: 66, hip: 90 },
  { size: "27", waist: 69, hip: 92.5 },
  { size: "28", waist: 71, hip: 95 },
  { size: "29", waist: 74, hip: 97.5 },
  { size: "30", waist: 76, hip: 100 },
  { size: "32", waist: 81, hip: 105 },
]

const INSEAM_CM = 81

function format(value: number, unit: Unit) {
  const converted = unit === "cm" ? value : Math.round((value / 2.54) * 2) / 2
  return Number.isInteger(converted) ? String(converted) : converted.toFixed(1)
}

const measures: { value: Measure; label: string; how: string }[] = [
  {
    value: "waist",
    label: "Waist",
    how: "Around your natural waist, just above the hip bones, where you would wear these jeans. Keep one finger under the tape.",
  },
  {
    value: "hip",
    label: "Hip",
    how: "Around the fullest part of your seat, with your feet together and the tape level all the way round.",
  },
  {
    value: "inseam",
    label: "Inseam",
    how: "From the crotch seam to the floor along the inside of your leg, in bare feet. Every Reed is 81 cm (32 in) and can be hemmed in store.",
  },
]

/*
 * The diagram: one pair of jeans, front view, with the three measurements
 * drawn on it. The chosen one is drawn in full, darker and numbered; the
 * others stay as faint dashes, so the shopper sees where each tape goes.
 */
function JeansDiagram({ active }: { active: Measure }) {
  const reduced = useReducedMotion()
  const lines: Record<Measure, { d: string; marker: [number, number] }> = {
    waist: { d: "M34 28 H166", marker: [24, 28] },
    hip: { d: "M28 92 H172", marker: [18, 92] },
    inseam: { d: "M97 126 L86 246", marker: [79, 190] },
  }

  return (
    <svg
      viewBox="0 0 200 262"
      role="img"
      aria-label={`Front view of the jeans with the ${active} measurement marked`}
      className="h-auto w-full max-w-56"
    >
      {/* Jeans outline: waistband, hips, two straight legs. */}
      <path
        d="M40 20 H160 L168 110 L156 252 H112 L101 122 H99 L88 252 H44 L32 110 Z"
        className="fill-muted stroke-muted-foreground/50"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M40.7 36 H159.3 M100 36 V96 Q100 108 92 112 M50 38 Q62 60 76 37 M150 38 Q138 60 124 37"
        className="fill-none stroke-muted-foreground/40"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {(Object.keys(lines) as Measure[]).map((key, index) => {
        const line = lines[key]
        const isActive = key === active
        return (
          <g key={key}>
            {isActive ? (
              <motion.path
                key={`${key}-active`}
                d={line.d}
                className="fill-none stroke-foreground"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: reduced ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: duration.slow, ease: ease.out }}
              />
            ) : (
              <path
                d={line.d}
                className="fill-none stroke-muted-foreground/45"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
            )}
            <circle
              cx={line.marker[0]}
              cy={line.marker[1]}
              r="8"
              className={cn(
                "transition-colors duration-150",
                isActive
                  ? "fill-foreground"
                  : "fill-background stroke-muted-foreground/50"
              )}
              strokeWidth="1"
            />
            <text
              x={line.marker[0]}
              y={line.marker[1]}
              textAnchor="middle"
              dominantBaseline="central"
              className={cn(
                "text-[9px] font-semibold",
                isActive ? "fill-background" : "fill-muted-foreground"
              )}
            >
              {index + 1}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function MeasureGuide() {
  const [active, setActive] = React.useState<Measure>("waist")
  const name = React.useId()

  return (
    <div className="grid items-start gap-6 sm:grid-cols-[13rem_minmax(0,1fr)]">
      <div className="mx-auto w-40 sm:w-full">
        <JeansDiagram active={active} />
      </div>
      <div
        role="radiogroup"
        aria-label="Show on the diagram"
        className="flex flex-col gap-2"
      >
        {measures.map((measure, index) => {
          const checked = measure.value === active
          return (
            <label key={measure.value} className="relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={measure.value}
                checked={checked}
                onChange={() => setActive(measure.value)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex gap-3 rounded-lg border p-3 text-sm transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                  checked
                    ? "border-foreground bg-muted/60"
                    : "border-transparent hover:bg-muted/40"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors duration-150",
                    checked && "border-foreground bg-foreground text-background"
                  )}
                >
                  {index + 1}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="font-medium">{measure.label}</span>
                  <span className="text-muted-foreground">{measure.how}</span>
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </div>
  )
}

function SizeChart({
  unit,
  selected,
  onShowHow,
}: {
  unit: Unit
  selected: string
  onShowHow: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      <table className="w-full text-left text-sm tabular-nums">
        <caption className="sr-only">
          Body measurements in {unit === "cm" ? "centimetres" : "inches"} for
          each waist size
        </caption>
        <thead>
          <tr className="border-b text-muted-foreground">
            <th scope="col" className="py-2.5 pl-2 font-medium">
              Waist size
            </th>
            <th scope="col" className="py-2.5 font-medium">
              Waist
            </th>
            <th scope="col" className="py-2.5 font-medium">
              Hip
            </th>
          </tr>
        </thead>
        <tbody>
          {chart.map((row) => (
            <tr
              key={row.size}
              data-selected={row.size === selected || undefined}
              className="border-b last:border-b-0 data-[selected]:bg-muted/60"
            >
              <th scope="row" className="py-2.5 pl-2 font-medium">
                {row.size}
                {row.size === selected ? (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    Selected
                  </span>
                ) : null}
              </th>
              <td className="py-2.5">
                {format(row.waist, unit)} {unit}
              </td>
              <td className="py-2.5">
                {format(row.hip, unit)} {unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground">
        Every waist size has a {format(INSEAM_CM, unit)} {unit} inseam. The
        selvedge is unsanforised: allow for 1 to 2 cm of shrinkage in length
        after the first hot wash.{" "}
        <button
          type="button"
          className="inline-flex min-h-6 cursor-pointer items-center rounded-sm text-foreground underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
          onClick={onShowHow}
        >
          How to measure
        </button>
      </p>
    </div>
  )
}

function HowToMeasureDialog({ selected }: { selected: string }) {
  const [unit, setUnit] = React.useState<Unit>("cm")
  const [tab, setTab] = React.useState("chart")

  return (
    <Dialog
      onOpenChange={(open) => {
        // Each visit starts on the chart, the thing most shoppers came for.
        if (open) setTab("chart")
      }}
    >
      <DialogTrigger
        data-slot="size-guide-trigger"
        className={guideTriggerClassName}
      >
        <RulerIcon aria-hidden className="size-4" />
        Size guide
      </DialogTrigger>
      <DialogContent
        data-slot="size-guide"
        className="gap-5 p-4 sm:max-w-xl sm:p-6"
      >
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl font-normal">
            Size guide
          </DialogTitle>
          <DialogDescription>
            {product.title}. A straight, mid-rise cut: take your usual waist
            size.
          </DialogDescription>
        </DialogHeader>
        <Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <TabsList
              variant="line"
              indicator
              activateOnFocus
              className="gap-5"
            >
              <TabsTrigger value="chart" className="h-10 px-0 text-[15px]">
                Size chart
              </TabsTrigger>
              <TabsTrigger value="measure" className="h-10 px-0 text-[15px]">
                How to measure
              </TabsTrigger>
            </TabsList>
            {/* Only the chart has figures to convert. */}
            {tab === "chart" ? (
              <UnitSwitch
                label="Units"
                options={[
                  { value: "cm", label: "cm" },
                  { value: "in", label: "in" },
                ]}
                value={unit}
                onValueChange={setUnit}
                className="mb-1"
              />
            ) : null}
          </div>
          <TabsContent value="chart" className="pt-3">
            <SizeChart
              unit={unit}
              selected={selected}
              onShowHow={() => setTab("measure")}
            />
          </TabsContent>
          <TabsContent value="measure" className="pt-3">
            <MeasureGuide />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

export default function Preview() {
  const [size, setSize] = React.useState(() => firstAvailable(product, "Waist"))

  return (
    <SizeGuidePage
      store={store}
      product={product}
      links={["New in", "Denim", "Knitwear", "Shirts", "Journal"]}
      optionName="Waist"
      size={size}
      onSizeChange={setSize}
      guide={<HowToMeasureDialog selected={size} />}
    />
  )
}
