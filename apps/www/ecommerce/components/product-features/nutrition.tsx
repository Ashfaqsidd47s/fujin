"use client"

import * as React from "react"
import {
  CircleSlash2Icon,
  LeafIcon,
  SproutIcon,
  WheatIcon,
  type LucideIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { FeaturePage, stayOnPage } from "./shared"

const store = stores.food
const product = store.products.find(
  (candidate) => candidate.id === "food-buckwheat-granola"
)

const SERVING_GRAMS = 50

type Nutrient = {
  name: string
  /** Per 100 g. */
  per100: number
  unit: "g" | "kcal"
  /** Adult reference intake in the same unit; omitted where there is none. */
  reference?: number
  /** An "of which" row, indented under the one above. */
  sub?: boolean
  /** Decimal places shown. */
  decimals?: number
}

/*
 * UK-style back-of-pack figures for the granola, written to agree with its
 * product copy ("6 g sugar per 50 g serving") and with each other: fat,
 * carbohydrate, protein and fibre add up to the stated energy.
 */
const nutrients: Nutrient[] = [
  { name: "Energy", per100: 467, unit: "kcal", reference: 2000 },
  { name: "Fat", per100: 22, unit: "g", reference: 70 },
  {
    name: "of which saturates",
    per100: 3,
    unit: "g",
    reference: 20,
    sub: true,
    decimals: 1,
  },
  { name: "Carbohydrate", per100: 52, unit: "g", reference: 260 },
  { name: "of which sugars", per100: 12, unit: "g", reference: 90, sub: true },
  { name: "Fibre", per100: 8.4, unit: "g", decimals: 1 },
  { name: "Protein", per100: 11, unit: "g", reference: 50, decimals: 1 },
  { name: "Salt", per100: 0.3, unit: "g", reference: 6, decimals: 2 },
]

/* The three figures people look for first, set large above the table. */
const callouts = ["Protein", "Fibre", "of which sugars"] as const
const calloutLabels: Record<(typeof callouts)[number], string> = {
  Protein: "protein",
  Fibre: "fibre",
  "of which sugars": "sugars",
}

const KJ_PER_KCAL = 4.184

type Basis = "serving" | "100g"

const bases: { value: Basis; label: string; short: string }[] = [
  {
    value: "serving",
    label: `Per ${SERVING_GRAMS} g serving`,
    short: "Per serving",
  },
  { value: "100g", label: "Per 100 g", short: "Per 100 g" },
]

function amount(nutrient: Nutrient, basis: Basis) {
  const factor = basis === "serving" ? SERVING_GRAMS / 100 : 1
  return nutrient.per100 * factor
}

function formatAmount(nutrient: Nutrient, basis: Basis) {
  const value = amount(nutrient, basis)
  if (nutrient.unit === "kcal") return `${Math.round(value)} kcal`
  // Halving can add a decimal (5.5 g protein); keep one where it says something.
  const decimals = Number.isInteger(value) ? 0 : (nutrient.decimals ?? 1)
  return `${value.toFixed(decimals)} g`
}

function formatKilojoules(nutrient: Nutrient, basis: Basis) {
  return `${Math.round(Math.round(amount(nutrient, basis)) * KJ_PER_KCAL)} kJ`
}

function formatReference(nutrient: Nutrient, basis: Basis) {
  if (!nutrient.reference) return null
  return `${Math.round((amount(nutrient, basis) / nutrient.reference) * 100)}%`
}

const diets: { icon: LucideIcon; label: string; detail: string }[] = [
  { icon: LeafIcon, label: "Vegan", detail: "Maple, not honey" },
  { icon: WheatIcon, label: "Wholegrain", detail: "Jumbo oats and buckwheat" },
  { icon: SproutIcon, label: "High in fibre", detail: "8.4 g per 100 g" },
  {
    icon: CircleSlash2Icon,
    label: "No palm oil",
    detail: "Baked with olive oil",
  },
]

/*
 * A figure that changes with the basis: the old value lifts out as the new
 * one rises in, so the eye catches which numbers moved. Under reduced motion
 * `MotionConfig` drops the lift and the numbers simply cross-fade.
 */
function Figure({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: "60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-60%", opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="tabular-nums"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/*
 * Two native radios styled as a segmented switch: arrow keys move between
 * them and the group has a name, with no script needed for either.
 */
function BasisSwitch({
  value,
  onChange,
}: {
  value: Basis
  onChange: (value: Basis) => void
}) {
  return (
    <fieldset data-slot="nutrition-basis" className="min-w-0">
      <legend className="sr-only">Show nutrition</legend>
      <div className="inline-flex rounded-full bg-muted p-1">
        {bases.map((basis) => {
          const checked = basis.value === value
          return (
            <label
              key={basis.value}
              className={cn(
                "relative inline-flex min-h-8 cursor-pointer items-center rounded-full px-3.5 text-xs font-medium transition-colors duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                checked
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <input
                type="radio"
                name="nutrition-basis"
                value={basis.value}
                checked={checked}
                onChange={() => onChange(basis.value)}
                className="sr-only"
              />
              {checked ? (
                <motion.span
                  layoutId="nutrition-basis-thumb"
                  aria-hidden
                  transition={spring.snappy}
                  className="absolute inset-0 rounded-full bg-background shadow-sm"
                />
              ) : null}
              {basis.short === basis.label ? (
                <span className="relative">{basis.label}</span>
              ) : (
                <span className="relative">
                  <span className="sm:hidden">{basis.short}</span>
                  <span className="hidden sm:inline">{basis.label}</span>
                </span>
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function NutritionFeatures() {
  const [basis, setBasis] = React.useState<Basis>("serving")
  const basisLabel =
    basis === "serving" ? `per ${SERVING_GRAMS} g serving` : "per 100 g"
  const image = product?.images[0]

  return (
    <section
      data-slot="product-features"
      aria-labelledby="nutrition-title"
      className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2 md:gap-10 md:px-8 md:py-12 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12"
    >
      {image ? (
        <div
          data-slot="product-features-media"
          className="hidden overflow-hidden rounded-xl bg-muted lg:block lg:self-start"
        >
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 1024px) 300px, 0px"
            maxWidth={828}
          />
        </div>
      ) : null}

      <div className="flex min-w-0 flex-col gap-7">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Nutrition
          </p>
          <h2
            id="nutrition-title"
            className="mt-2 font-serif text-3xl leading-tight md:text-4xl"
          >
            What is in a bowl
          </h2>
          <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground">
            A serving is {SERVING_GRAMS} g, about two-thirds of a cup. The{" "}
            {product?.options[0]?.values[0]?.label ?? "350 g"} pouch holds
            seven.
          </p>
        </div>

        {/* The callouts follow the switch, so they never contradict the table. */}
        <dl
          data-slot="nutrition-callouts"
          aria-label={`Key figures, ${basisLabel}`}
          className="grid grid-cols-3 gap-3 border-y py-5"
        >
          {callouts.map((name) => {
            const nutrient = nutrients.find((item) => item.name === name)
            if (!nutrient) return null
            return (
              <div key={name} className="flex flex-col gap-1">
                <dt className="order-last text-xs text-muted-foreground">
                  {calloutLabels[name]}
                </dt>
                <dd className="font-serif text-4xl leading-none md:text-5xl">
                  <Figure
                    value={formatAmount(nutrient, basis).replace(" g", "")}
                  />
                  <span className="ml-0.5 text-xl text-muted-foreground md:text-2xl">
                    g
                  </span>
                </dd>
              </div>
            )
          })}
        </dl>

        <ul
          data-slot="nutrition-diets"
          aria-label="Dietary information"
          className="grid grid-cols-2 gap-x-4 gap-y-3"
        >
          {diets.map(({ icon: Icon, label, detail }) => (
            <li key={label} className="flex items-start gap-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full border">
                <Icon aria-hidden className="size-4" />
              </span>
              <span className="flex flex-col text-sm leading-tight">
                <span className="font-medium">{label}</span>
                <span className="text-xs text-muted-foreground">{detail}</span>
              </span>
            </li>
          ))}
        </ul>

        <div
          data-slot="nutrition-ingredients"
          className="text-sm leading-relaxed"
        >
          <h3 className="font-medium">Ingredients</h3>
          <p className="mt-1 text-muted-foreground">
            Jumbo{" "}
            <strong className="font-semibold text-foreground">oats</strong>{" "}
            (41%), toasted buckwheat (18%),{" "}
            <strong className="font-semibold text-foreground">hazelnuts</strong>{" "}
            (12%), pumpkin seeds (9%), extra virgin olive oil (8%), maple syrup
            (7%), <strong className="font-semibold text-foreground">oat</strong>{" "}
            flour, flaky sea salt.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Allergens in bold. Baked in a kitchen that also handles other tree
            nuts and sesame.
          </p>
        </div>
      </div>

      <div
        data-slot="nutrition-table"
        className="flex min-w-0 flex-col rounded-xl border md:self-start"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 md:px-5">
          <h3 className="text-sm font-medium">Nutrition information</h3>
          <BasisSwitch value={basis} onChange={setBasis} />
        </div>
        <table className="w-full text-sm">
          <caption className="sr-only">
            Nutrition information {basisLabel}, with percentage of an adult
            reference intake
          </caption>
          <thead>
            <tr className="text-left text-xs text-muted-foreground">
              <th scope="col" className="px-4 pt-3 pb-2 font-normal md:px-5">
                Typical values
              </th>
              <th scope="col" className="px-2 pt-3 pb-2 text-right font-normal">
                {basis === "serving" ? `${SERVING_GRAMS} g` : "100 g"}
              </th>
              <th
                scope="col"
                className="px-4 pt-3 pb-2 text-right font-normal md:px-5"
              >
                <abbr title="Reference intake" className="no-underline">
                  RI
                </abbr>
                *
              </th>
            </tr>
          </thead>
          <tbody>
            {nutrients.map((nutrient) => {
              const reference = formatReference(nutrient, basis)
              return (
                <tr
                  key={nutrient.name}
                  className={cn("border-t", nutrient.sub && "border-dashed")}
                >
                  <th
                    scope="row"
                    className={cn(
                      "px-4 py-2 text-left md:px-5",
                      nutrient.sub
                        ? "pl-8 font-normal text-muted-foreground md:pl-9"
                        : "font-medium"
                    )}
                  >
                    {nutrient.name}
                  </th>
                  <td className="px-2 py-2 text-right whitespace-nowrap">
                    <Figure value={formatAmount(nutrient, basis)} />
                    {nutrient.unit === "kcal" ? (
                      <Figure
                        value={formatKilojoules(nutrient, basis)}
                        className="flex justify-end text-xs text-muted-foreground"
                      />
                    ) : null}
                  </td>
                  <td className="px-4 py-2 text-right text-muted-foreground md:px-5">
                    {reference ? (
                      <Figure value={reference} />
                    ) : (
                      <>
                        <span aria-hidden>–</span>
                        <span className="sr-only">no reference intake</span>
                      </>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="mt-auto border-t px-4 py-3 text-xs leading-relaxed text-muted-foreground md:px-5">
          *Reference intake of an average adult (8400 kJ / 2000 kcal).{" "}
          <a
            href="#"
            onClick={stayOnPage}
            className="rounded-sm underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            How we test
          </a>
        </p>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <FeaturePage
      store={store}
      product={product?.title ?? "Granola"}
      hint="Switch between per serving and per 100 g; the large figures follow the table."
    >
      <NutritionFeatures />
    </FeaturePage>
  )
}
