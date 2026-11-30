"use client"

import * as React from "react"
import { SparklesIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { Input } from "@/registry/fujin/ui/input"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/fujin/ui/sheet"

import {
  findProduct,
  firstAvailable,
  guideTriggerClassName,
  SizeGuidePage,
  sizeOption,
} from "./buy-box"
import { UnitSwitch } from "./unit-switch"
import { useMediaQuery } from "./use-media-query"

const store = stores.fashion
const product = findProduct(store, "arlo-single-breasted-overcoat")
const sizes = sizeOption(product).values

type Units = "metric" | "imperial"
type Fit = "closer" | "regular" | "roomier"

const fits: { value: Fit; label: string; detail: string; ease: number }[] = [
  { value: "closer", label: "Closer", detail: "Over a shirt", ease: 2 },
  { value: "regular", label: "Regular", detail: "Over fine knitwear", ease: 5 },
  { value: "roomier", label: "Roomier", detail: "Over a chunky knit", ease: 9 },
]

/** Chest of the coat itself, in cm: an EU 50 measures 108 cm, and so on. */
const garmentChest = (size: string) => Number(size) * 2 + 8

type Answers = {
  units: Units
  cm: string
  feet: string
  inches: string
  weight: string
  fit: Fit
}

type Errors = Partial<Record<"height" | "weight", string>>

type Result = {
  size: string
  available: boolean
  /** Neighbouring sizes, offered when the recommended one is sold out. */
  closer?: string
  roomier?: string
  heightCm: number
  weightKg: number
  fit: Fit
  outOfRange?: "small" | "large"
}

function parse(value: string) {
  const number = Number(value.replace(",", ".").trim())
  return value.trim() === "" || Number.isNaN(number) ? null : number
}

/*
 * Switching units converts what was typed rather than reinterpreting it, so
 * 80 kg becomes 176 lb, never 80 lb. Blank answers stay blank.
 */
function convertAnswers(answers: Answers, units: Units): Partial<Answers> {
  if (units === answers.units) return {}
  const weight = parse(answers.weight)
  if (units === "imperial") {
    const cm = parse(answers.cm)
    const totalInches = cm === null ? null : Math.round(cm / 2.54)
    return {
      units,
      feet: totalInches === null ? "" : String(Math.floor(totalInches / 12)),
      inches: totalInches === null ? "" : String(totalInches % 12),
      weight: weight === null ? "" : String(Math.round(weight / 0.4536)),
    }
  }
  const feet = parse(answers.feet)
  const inches = parse(answers.inches) ?? 0
  return {
    units,
    cm: feet === null ? "" : String(Math.round((feet * 12 + inches) * 2.54)),
    weight: weight === null ? "" : String(Math.round(weight * 0.4536)),
  }
}

function validate(answers: Answers) {
  const errors: Errors = {}
  let heightCm: number | null = null
  if (answers.units === "metric") {
    heightCm = parse(answers.cm)
  } else {
    const feet = parse(answers.feet)
    const inches = parse(answers.inches) ?? 0
    heightCm = feet === null ? null : (feet * 12 + inches) * 2.54
  }
  if (heightCm === null) errors.height = "Enter your height."
  else if (heightCm < 140 || heightCm > 215)
    errors.height =
      answers.units === "metric"
        ? "Enter a height between 140 and 215 cm."
        : "Enter a height between 4 ft 7 in and 7 ft."

  const rawWeight = parse(answers.weight)
  const weightKg =
    rawWeight === null
      ? null
      : answers.units === "metric"
        ? rawWeight
        : rawWeight * 0.4536
  if (weightKg === null) errors.weight = "Enter your weight."
  else if (weightKg < 40 || weightKg > 160)
    errors.weight =
      answers.units === "metric"
        ? "Enter a weight between 40 and 160 kg."
        : "Enter a weight between 88 and 350 lb."

  return { errors, heightCm, weightKg }
}

/*
 * A demonstration model, not a fitting algorithm: chest is estimated from
 * height and weight, the chosen ease is added, and the smallest coat that
 * clears it wins. A real store would use its own fit data or a sizing
 * service; the interface around it stays the same.
 */
function recommend(heightCm: number, weightKg: number, fit: Fit): Result {
  const chest = 30 + 0.55 * weightKg + 0.15 * heightCm
  const wanted = chest + (fits.find((item) => item.value === fit)?.ease ?? 5)
  const labels = sizes.map((value) => value.label)
  let index = labels.findIndex((label) => garmentChest(label) >= wanted)
  let outOfRange: Result["outOfRange"]
  if (index === -1) {
    index = labels.length - 1
    outOfRange = "large"
  } else if (index === 0 && garmentChest(labels[0] ?? "") - wanted > 6) {
    outOfRange = "small"
  }
  const value = sizes[index]
  const available = value?.available !== false
  const nearest = (from: number, step: 1 | -1) => {
    for (let at = from + step; at >= 0 && at < sizes.length; at += step) {
      if (sizes[at]?.available !== false) return sizes[at]?.label
    }
    return undefined
  }
  return {
    size: value?.label ?? "",
    available,
    closer: available ? undefined : nearest(index, -1),
    roomier: available ? undefined : nearest(index, 1),
    heightCm,
    weightKg,
    fit,
    outOfRange,
  }
}

function describe(result: Result, units: Units) {
  const height =
    units === "metric"
      ? `${Math.round(result.heightCm)} cm`
      : `${Math.floor(result.heightCm / 2.54 / 12)} ft ${Math.round((result.heightCm / 2.54) % 12)} in`
  const weight =
    units === "metric"
      ? `${Math.round(result.weightKg)} kg`
      : `${Math.round(result.weightKg / 0.4536)} lb`
  return `${height}, ${weight}, ${result.fit} fit`
}

function NumberInput({
  id,
  label,
  suffix,
  value,
  onChange,
  invalid,
  describedBy,
  className,
}: {
  id: string
  label: string
  suffix: string
  value: string
  onChange: (value: string) => void
  invalid: boolean
  describedBy?: string
  className?: string
}) {
  return (
    <div className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        value={value}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 pr-12 text-base tabular-nums md:text-base"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
      >
        {suffix}
      </span>
    </div>
  )
}

function FitFinder({
  size,
  onChoose,
}: {
  size: string
  onChoose: (size: string) => void
}) {
  const desktop = useMediaQuery("(min-width: 768px)")
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  // Answers live outside the drawer, so closing it never loses them.
  const [answers, setAnswers] = React.useState<Answers>({
    units: "metric",
    cm: "",
    feet: "",
    inches: "",
    weight: "",
    fit: "regular",
  })
  const [errors, setErrors] = React.useState<Errors>({})
  const [result, setResult] = React.useState<Result | null>(null)
  const resultHeading = React.useRef<HTMLHeadingElement>(null)
  const resultCard = React.useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const form = React.useRef<HTMLFormElement>(null)

  const update = (patch: Partial<Answers>) => {
    setAnswers((current) => ({ ...current, ...patch }))
    // A changed answer makes the old recommendation stale.
    setResult(null)
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const checked = validate(answers)
    setErrors(checked.errors)
    if (
      checked.heightCm === null ||
      checked.weightKg === null ||
      checked.errors.height ||
      checked.errors.weight
    ) {
      setResult(null)
      // Take the shopper to the first answer that needs fixing.
      requestAnimationFrame(() =>
        form.current
          ?.querySelector<HTMLInputElement>("[aria-invalid=true]")
          ?.focus()
      )
      return
    }
    setResult(recommend(checked.heightCm, checked.weightKg, answers.fit))
    // Focus the answer without the browser's jump, then bring the whole card,
    // buttons included, into view inside the drawer.
    requestAnimationFrame(() => {
      resultHeading.current?.focus({ preventScroll: true })
      resultCard.current?.scrollIntoView({
        block: "nearest",
        behavior: reducedMotion ? "auto" : "smooth",
      })
    })
  }

  const choose = (chosen: string) => {
    onChoose(chosen)
    setOpen(false)
  }

  const fieldsetClassName = "flex flex-col gap-2.5"
  const legendClassName = "mb-2.5 text-sm font-medium"

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        data-slot="size-guide-trigger"
        className={guideTriggerClassName}
      >
        <SparklesIcon aria-hidden className="size-4" />
        Find your size
      </SheetTrigger>
      <SheetContent
        data-slot="size-guide"
        side={desktop ? "right" : "bottom"}
        className={
          desktop
            ? "w-full gap-0 sm:max-w-md"
            : "max-h-[88dvh] gap-0 rounded-t-2xl"
        }
      >
        <SheetHeader className="border-b px-6 pt-6 pb-4">
          <SheetTitle className="font-serif text-2xl font-normal">
            Find your size
          </SheetTitle>
          <SheetDescription>
            Three questions for the {product.title}. Your answers stay on this
            page.
          </SheetDescription>
        </SheetHeader>

        <form
          ref={form}
          noValidate
          onSubmit={submit}
          className="flex flex-col gap-6 px-6 py-5"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Measure in</p>
            <UnitSwitch
              label="Units"
              options={[
                { value: "metric", label: "cm, kg" },
                { value: "imperial", label: "ft, lb" },
              ]}
              value={answers.units}
              onValueChange={(units) => {
                setErrors({})
                update(convertAnswers(answers, units))
              }}
            />
          </div>

          <fieldset className={fieldsetClassName}>
            <legend className={legendClassName}>Height</legend>
            {answers.units === "metric" ? (
              <NumberInput
                id={`${id}-cm`}
                label="Height in centimetres"
                suffix="cm"
                value={answers.cm}
                onChange={(cm) => update({ cm })}
                invalid={Boolean(errors.height)}
                describedBy={errors.height ? `${id}-height-error` : undefined}
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <NumberInput
                  id={`${id}-feet`}
                  label="Height, feet"
                  suffix="ft"
                  value={answers.feet}
                  onChange={(feet) => update({ feet })}
                  invalid={Boolean(errors.height)}
                  describedBy={errors.height ? `${id}-height-error` : undefined}
                />
                <NumberInput
                  id={`${id}-inches`}
                  label="Height, inches"
                  suffix="in"
                  value={answers.inches}
                  onChange={(inches) => update({ inches })}
                  invalid={Boolean(errors.height)}
                  describedBy={errors.height ? `${id}-height-error` : undefined}
                />
              </div>
            )}
            {errors.height ? (
              <p id={`${id}-height-error`} className="text-sm text-destructive">
                {errors.height}
              </p>
            ) : null}
          </fieldset>

          <fieldset className={fieldsetClassName}>
            <legend className={legendClassName}>Weight</legend>
            <NumberInput
              id={`${id}-weight`}
              label={
                answers.units === "metric"
                  ? "Weight in kilograms"
                  : "Weight in pounds"
              }
              suffix={answers.units === "metric" ? "kg" : "lb"}
              value={answers.weight}
              onChange={(weight) => update({ weight })}
              invalid={Boolean(errors.weight)}
              describedBy={errors.weight ? `${id}-weight-error` : undefined}
            />
            {errors.weight ? (
              <p id={`${id}-weight-error`} className="text-sm text-destructive">
                {errors.weight}
              </p>
            ) : null}
          </fieldset>

          <fieldset className={fieldsetClassName}>
            <legend className={legendClassName}>
              How do you like it to fit?
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {fits.map((fit) => {
                const checked = answers.fit === fit.value
                return (
                  <label key={fit.value} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name={`${id}-fit`}
                      value={fit.value}
                      checked={checked}
                      onChange={() => update({ fit: fit.value })}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        "flex h-full flex-col gap-0.5 rounded-lg border p-3 text-sm transition-colors duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
                        checked
                          ? "border-foreground bg-foreground text-background"
                          : "border-input hover:border-foreground"
                      )}
                    >
                      <span className="font-medium">{fit.label}</span>
                      <span
                        className={cn(
                          "text-xs",
                          checked
                            ? "text-background/75"
                            : "text-muted-foreground"
                        )}
                      >
                        {fit.detail}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <Button type="submit" variant="outline" className="h-11 text-[15px]">
            {result ? "Update my size" : "Find my size"}
          </Button>

          {/*
           * No live region: focus moves to the result's heading instead, so
           * it is read once, and the shopper lands right on the answer.
           */}
          <div>
            <AnimatePresence initial={false}>
              {result ? (
                <motion.section
                  ref={resultCard}
                  key={`${result.size}-${result.fit}-${Math.round(result.heightCm)}-${Math.round(result.weightKg)}`}
                  data-slot="size-guide-result"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    transition: { duration: duration.fast, ease: ease.in },
                  }}
                  transition={{ duration: duration.base, ease: ease.out }}
                  aria-labelledby={`${id}-result`}
                  className="flex flex-col gap-3 rounded-xl bg-muted p-5"
                >
                  <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                    Our recommendation
                  </p>
                  <h3
                    id={`${id}-result`}
                    ref={resultHeading}
                    tabIndex={-1}
                    className="w-fit rounded-sm font-serif text-3xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Size {result.size}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    For {describe(result, answers.units)}.{" "}
                    {result.available
                      ? `The ${result.size} measures ${garmentChest(result.size)} cm around the chest.`
                      : `The ${result.size} is sold out at the moment.`}
                    {result.outOfRange === "large"
                      ? " This is our largest size and may feel close; our stylists can advise by email."
                      : null}
                    {result.outOfRange === "small"
                      ? " This is our smallest size and will be roomy on you."
                      : null}
                    {result.heightCm > 188
                      ? " At your height the sleeves will sit at the wrist bone."
                      : null}
                  </p>
                  {result.available ? (
                    <Button
                      className="h-11"
                      onClick={() => choose(result.size)}
                    >
                      {size === result.size
                        ? `Keep size ${result.size}`
                        : `Choose size ${result.size}`}
                    </Button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {result.closer ? (
                        <Button
                          variant="outline"
                          className="h-auto min-h-11 flex-col gap-0 py-2 whitespace-normal"
                          onClick={() => choose(result.closer ?? "")}
                        >
                          Size {result.closer}
                          <span className="text-xs font-normal text-muted-foreground">
                            A closer fit
                          </span>
                        </Button>
                      ) : null}
                      {result.roomier ? (
                        <Button
                          variant="outline"
                          className="h-auto min-h-11 flex-col gap-0 py-2 whitespace-normal"
                          onClick={() => choose(result.roomier ?? "")}
                        >
                          Size {result.roomier}
                          <span className="text-xs font-normal text-muted-foreground">
                            More room
                          </span>
                        </Button>
                      ) : null}
                    </div>
                  )}
                </motion.section>
              ) : null}
            </AnimatePresence>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}

export default function Preview() {
  const [size, setSize] = React.useState(() => firstAvailable(product))
  const [recommended, setRecommended] = React.useState<string | null>(null)

  return (
    <SizeGuidePage
      store={store}
      product={product}
      links={["New in", "Outerwear", "Knitwear", "Shirts", "Journal"]}
      size={size}
      onSizeChange={setSize}
      guide={
        <FitFinder
          size={size}
          onChoose={(chosen) => {
            setSize(chosen)
            setRecommended(chosen)
          }}
        />
      }
      note={
        // Reserved height, so the line appearing never moves the button.
        <p className="min-h-5 text-sm text-muted-foreground">
          {recommended
            ? recommended === size
              ? `Size ${size} chosen with the fit finder.`
              : null
            : "EU sizes. Not sure? Three questions find your size."}
        </p>
      }
    />
  )
}
