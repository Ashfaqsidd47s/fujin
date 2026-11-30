"use client"

import * as React from "react"
import { RulerIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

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
  findProduct,
  firstAvailable,
  guideTriggerClassName,
  SizeGuidePage,
} from "./buy-box"
import { UnitSwitch } from "./unit-switch"

const store = stores.fashion
const product = findProduct(store, "lumen-mohair-crewneck")

type Unit = "cm" | "in"

const columns = [
  { key: "uk", label: "UK", measured: false },
  { key: "us", label: "US", measured: false },
  { key: "eu", label: "EU", measured: false },
  { key: "bust", label: "Bust", measured: true },
  { key: "waist", label: "Waist", measured: true },
  { key: "hip", label: "Hip", measured: true },
] as const

type ColumnKey = (typeof columns)[number]["key"]

/* Body measurements in centimetres; inches are derived. */
const chart: ({ size: string } & Record<ColumnKey, number>)[] = [
  { size: "XS", uk: 6, us: 2, eu: 34, bust: 80, waist: 62, hip: 88 },
  { size: "S", uk: 8, us: 4, eu: 36, bust: 84, waist: 66, hip: 92 },
  { size: "M", uk: 10, us: 6, eu: 38, bust: 88, waist: 70, hip: 96 },
  { size: "L", uk: 12, us: 8, eu: 40, bust: 93, waist: 75, hip: 101 },
  { size: "XL", uk: 14, us: 10, eu: 42, bust: 98, waist: 80, hip: 106 },
]

/** Centimetres to the nearest half inch, which is how a tape is read. */
function format(value: number, unit: Unit) {
  if (unit === "cm") return String(value)
  const inches = Math.round((value / 2.54) * 2) / 2
  return Number.isInteger(inches) ? String(inches) : inches.toFixed(1)
}

type Cell = { row: number; column: number } | null

/*
 * The row and column under the pointer are tinted, so a shopper can follow
 * "M" across to "Hip" without losing the line. A tap does the same on touch.
 * The tint is an aid, not information: the table reads the same without it.
 */
function SizeTable({ unit, selected }: { unit: Unit; selected: string }) {
  const [active, setActive] = React.useState<Cell>(null)

  const tint = (row: number, column: number) => {
    if (!active) return undefined
    if (active.row === row && active.column === column) return "cross"
    if (active.row === row || active.column === column) return "line"
    return undefined
  }

  return (
    <div
      role="region"
      aria-label="Size chart"
      // Focusable so the table can be scrolled sideways from the keyboard.
      tabIndex={0}
      className="-mx-4 overflow-x-auto rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mx-0"
    >
      <table
        data-slot="size-guide-table"
        className="w-full min-w-[30rem] border-separate border-spacing-0 text-center text-sm tabular-nums"
        onPointerLeave={() => setActive(null)}
      >
        <caption className="sr-only">
          Body measurements in {unit === "cm" ? "centimetres" : "inches"}, with
          UK, US and EU size equivalents
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="sticky left-0 z-10 border-b bg-background py-2.5 pr-3 pl-4 text-left font-medium sm:pl-3"
            >
              Size
            </th>
            {columns.map((column, index) => (
              <th
                key={column.key}
                scope="col"
                data-tint={active?.column === index ? "line" : undefined}
                className="border-b px-3 py-2.5 font-medium text-muted-foreground transition-colors duration-150 data-[tint]:bg-muted data-[tint]:text-foreground"
              >
                {column.label}
                {column.measured ? (
                  <span className="sr-only"> ({unit})</span>
                ) : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chart.map((row, rowIndex) => {
            const isSelected = row.size === selected
            return (
              <tr key={row.size}>
                <th
                  scope="row"
                  data-tint={active?.row === rowIndex ? "line" : undefined}
                  className="sticky left-0 z-10 border-b bg-background py-2.5 pr-3 pl-4 text-left font-medium transition-colors duration-150 data-[tint]:bg-muted sm:pl-3"
                  onPointerEnter={() =>
                    setActive({ row: rowIndex, column: -1 })
                  }
                >
                  <span className="inline-flex items-center gap-2">
                    {row.size}
                    {isSelected ? (
                      <span className="rounded-full bg-foreground px-1.5 py-px text-[10px] font-medium tracking-wide text-background uppercase">
                        Selected
                      </span>
                    ) : null}
                  </span>
                </th>
                {columns.map((column, columnIndex) => (
                  <td
                    key={column.key}
                    data-tint={tint(rowIndex, columnIndex)}
                    className={cn(
                      "border-b px-3 py-2.5 transition-colors duration-150",
                      "data-[tint=cross]:bg-foreground data-[tint=cross]:font-medium data-[tint=cross]:text-background data-[tint=line]:bg-muted",
                      !column.measured && "text-muted-foreground"
                    )}
                    onPointerEnter={() =>
                      setActive({ row: rowIndex, column: columnIndex })
                    }
                    onPointerDown={() =>
                      setActive({ row: rowIndex, column: columnIndex })
                    }
                  >
                    {column.measured ? (
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.span
                          key={unit}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: duration.fast,
                            ease: ease.out,
                          }}
                          className="inline-block"
                        >
                          {format(row[column.key], unit)}
                        </motion.span>
                      </AnimatePresence>
                    ) : (
                      row[column.key]
                    )}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function SizeGuideDialog({ selected }: { selected: string }) {
  // Kept outside the dialog, so the unit a shopper chose survives closing it.
  const [unit, setUnit] = React.useState<Unit>("cm")

  return (
    <Dialog>
      <DialogTrigger
        data-slot="size-guide-trigger"
        className={guideTriggerClassName}
      >
        <RulerIcon aria-hidden className="size-4" />
        Size guide
      </DialogTrigger>
      <DialogContent
        data-slot="size-guide"
        className="gap-5 p-4 sm:max-w-2xl sm:p-6"
      >
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl font-normal">
            Size guide
          </DialogTitle>
          <DialogDescription>
            {product.title}. Relaxed through the body; if you are between sizes,
            take the smaller one.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium">Body measurements</p>
          <UnitSwitch
            label="Units"
            options={[
              { value: "cm", label: "cm" },
              { value: "in", label: "in" },
            ]}
            value={unit}
            onValueChange={setUnit}
          />
        </div>
        <SizeTable unit={unit} selected={selected} />
        <dl className="grid gap-3 text-sm sm:grid-cols-3">
          {[
            ["Bust", "Around the fullest part, tape level under the arms."],
            ["Waist", "Around the narrowest part, above the belly button."],
            ["Hip", "Around the fullest part, feet together."],
          ].map(([term, detail]) => (
            <div key={term} className="flex flex-col gap-0.5">
              <dt className="font-medium">{term}</dt>
              <dd className="text-muted-foreground">{detail}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t pt-4 text-sm text-muted-foreground">
          Our model is 177 cm (5′10″) with an 84 cm (33″) bust and wears a size
          S.
        </p>
      </DialogContent>
    </Dialog>
  )
}

export default function Preview() {
  const [size, setSize] = React.useState(() => firstAvailable(product))

  return (
    <SizeGuidePage
      store={store}
      product={product}
      links={["New in", "Outerwear", "Knitwear", "Shirts", "Journal"]}
      size={size}
      onSizeChange={setSize}
      guide={<SizeGuideDialog selected={size} />}
    />
  )
}
