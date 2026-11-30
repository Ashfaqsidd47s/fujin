"use client"

import * as React from "react"
import { ArrowRightIcon, CheckIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"
import { Input } from "@/registry/fujin/ui/input"

import {
  cellar,
  PreviewControl,
  previewButtonClassName,
  stayOnPage,
  store,
  StoreHeader,
} from "./shared"

const liqueur = cellar[0]!
const MINIMUM_AGE = 18

type Part = "day" | "month" | "year"
type BirthDate = Record<Part, string>
type Status = "unchecked" | "adult" | "minor"

const parts: {
  id: Part
  label: string
  autoComplete: string
  width: string
}[] = [
  { id: "day", label: "Day", autoComplete: "bday-day", width: "w-16" },
  { id: "month", label: "Month", autoComplete: "bday-month", width: "w-16" },
  { id: "year", label: "Year", autoComplete: "bday-year", width: "w-24" },
]

const emptyDate: BirthDate = { day: "", month: "", year: "" }

type Problem = { message: string; fields: Part[] }

function listParts(fields: Part[]) {
  return fields.length > 1
    ? `${fields.slice(0, -1).join(", ")} and ${fields.at(-1)}`
    : (fields[0] ?? "")
}

/*
 * Checks in the order a person would fix them, and names the exact field.
 * The messages follow the GOV.UK date-input pattern: say what is wrong and
 * what to do, never just "invalid".
 */
function checkBirthDate(
  value: BirthDate,
  now: Date
): Problem | { age: number } {
  const trimmed = {
    day: value.day.trim(),
    month: value.month.trim(),
    year: value.year.trim(),
  }
  const all: Part[] = ["day", "month", "year"]
  const missing = all.filter((part) => !trimmed[part])
  if (missing.length === 3)
    return { message: "Enter your date of birth.", fields: all }
  if (missing.length)
    return {
      message: `Your date of birth must include a ${listParts(missing)}.`,
      fields: missing,
    }
  const notNumbers = all.filter((part) => !/^\d+$/.test(trimmed[part]))
  if (notNumbers.length)
    return {
      message: "Use numbers for your date of birth, for example 27 3 1994.",
      fields: notNumbers,
    }
  if (trimmed.year.length !== 4)
    return { message: "The year must have 4 numbers.", fields: ["year"] }

  const day = Number(trimmed.day)
  const month = Number(trimmed.month)
  const year = Number(trimmed.year)
  if (month < 1 || month > 12)
    return { message: "The month must be between 1 and 12.", fields: ["month"] }
  const date = new Date(year, month - 1, day)
  if (day < 1 || date.getMonth() !== month - 1)
    return {
      message: "Your date of birth must be a real date.",
      fields: ["day"],
    }
  if (year < 1900)
    return {
      message: "Check the year: it should be after 1900.",
      fields: ["year"],
    }
  if (date > now)
    return { message: "Your date of birth must be in the past.", fields: all }

  const hadBirthday =
    now.getMonth() > month - 1 ||
    (now.getMonth() === month - 1 && now.getDate() >= day)
  return { age: now.getFullYear() - year - (hadBirthday ? 0 : 1) }
}

function BirthDateForm({
  value,
  onChange,
  onResult,
}: {
  value: BirthDate
  onChange: (value: BirthDate) => void
  onResult: (status: Exclude<Status, "unchecked">) => void
}) {
  const [problem, setProblem] = React.useState<Problem | null>(null)
  const inputRefs = React.useRef<Partial<Record<Part, HTMLInputElement>>>({})

  return (
    <form
      noValidate
      data-slot="age-verifier-form"
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        const result = checkBirthDate(value, new Date())
        if ("message" in result) {
          setProblem(result)
          const first = result.fields[0]
          if (first) inputRefs.current[first]?.focus()
          return
        }
        setProblem(null)
        onResult(result.age >= MINIMUM_AGE ? "adult" : "minor")
      }}
    >
      <fieldset
        aria-describedby={
          problem ? "birthdate-hint birthdate-error" : "birthdate-hint"
        }
        className="flex flex-col gap-2"
      >
        <legend className="text-sm font-medium">Date of birth</legend>
        <p id="birthdate-hint" className="text-sm text-muted-foreground">
          For example, 27 3 1994
        </p>
        {/* Reserved, so the fields do not jump when a message appears. */}
        <p
          id="birthdate-error"
          aria-live="polite"
          className="min-h-5 text-sm font-medium text-destructive"
        >
          {problem?.message}
        </p>
        <div className="flex gap-3">
          {parts.map((part) => {
            const invalid = problem?.fields.includes(part.id) ?? false
            return (
              <div key={part.id} className="flex flex-col gap-1.5">
                <label
                  htmlFor={`birthdate-${part.id}`}
                  className="text-sm font-medium"
                >
                  {part.label}
                </label>
                <Input
                  ref={(node) => {
                    if (node) inputRefs.current[part.id] = node
                  }}
                  id={`birthdate-${part.id}`}
                  name={`birthdate-${part.id}`}
                  // Text with a numeric keyboard, not type="number": no
                  // spinners, no scroll-wheel changes, leading zeros kept.
                  type="text"
                  inputMode="numeric"
                  autoComplete={part.autoComplete}
                  spellCheck={false}
                  value={value[part.id]}
                  aria-invalid={invalid || undefined}
                  className={cn("h-11 text-base", part.width)}
                  onChange={(event) =>
                    onChange({ ...value, [part.id]: event.target.value })
                  }
                />
              </div>
            )
          })}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        <DialogClose
          render={<Button variant="outline" size="lg" className="h-11" />}
        >
          Cancel
        </DialogClose>
        <Button type="submit" size="lg" className="h-11">
          Continue
        </Button>
      </div>
    </form>
  )
}

// Stable, so React calls it once on mount and not on every re-render.
const focusOnMount = (node: HTMLElement | null) => {
  node?.focus()
}

function PoliteExit() {
  return (
    <div
      data-slot="age-verifier-exit"
      ref={focusOnMount}
      tabIndex={-1}
      role="group"
      aria-labelledby="birthdate-exit-title"
      className="flex flex-col gap-5 rounded-md outline-none"
    >
      <div className="flex flex-col gap-2 pr-8">
        <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
          {store.name} · Age check
        </p>
        <DialogTitle
          id="birthdate-exit-title"
          className="font-serif text-3xl leading-tight font-normal"
        >
          Thanks for checking
        </DialogTitle>
        <DialogDescription className="leading-relaxed text-pretty">
          We can only sell the {liqueur.title} to adults, so it has not gone in
          your bag. The Hearth Espresso Blend it is made from has no age limit.
        </DialogDescription>
      </div>
      <div className="flex flex-col gap-2">
        <DialogClose render={<Button size="lg" className="h-11 w-full" />}>
          Back to the shop
        </DialogClose>
        <a
          href="#"
          onClick={stayOnPage}
          className="inline-flex min-h-6 items-center justify-center gap-1.5 self-center rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          See the Hearth Espresso Blend
          <ArrowRightIcon aria-hidden className="size-4" />
        </a>
      </div>
    </div>
  )
}

const panel = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
}

export default function Preview() {
  const [open, setOpen] = React.useState(false)
  const [status, setStatus] = React.useState<Status>("unchecked")
  // Lifted out of the dialog, so a half-entered date survives closing it.
  const [birthDate, setBirthDate] = React.useState<BirthDate>(emptyDate)
  const [bagCount, setBagCount] = React.useState(0)
  const [message, setMessage] = React.useState("")
  const addRef = React.useRef<HTMLButtonElement>(null)

  const addToBag = () => {
    const next = bagCount + 1
    setBagCount(next)
    setMessage(
      `Added ${liqueur.title} to your bag. ${next} ${next === 1 ? "item" : "items"} in your bag.`
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader bagCount={bagCount} />
      <div className="px-4 pt-4">
        <PreviewControl note="Add to bag is the real trigger: the check runs once, the first time an 18+ product goes in the bag.">
          {status === "unchecked" && bagCount === 0 ? null : (
            <button
              type="button"
              className={previewButtonClassName}
              onClick={() => {
                setStatus("unchecked")
                setBirthDate(emptyDate)
                setBagCount(0)
                setMessage("")
              }}
            >
              Reset the demo
            </button>
          )}
        </PreviewControl>
      </div>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-2 md:gap-12 md:px-8 md:py-10">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg md:aspect-[4/5]">
          <StoreImage
            image={liqueur.image}
            sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
            className="absolute inset-0"
            priority
          />
        </div>

        <div className="flex flex-col gap-5 md:py-6">
          <div className="flex flex-col gap-2">
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
              {liqueur.maker}
            </p>
            <h1 className="font-serif text-4xl leading-tight tracking-tight md:text-5xl">
              {liqueur.title}
            </h1>
            <p className="flex items-baseline gap-3">
              <Price price={liqueur.price} className="text-xl" />
              <span className="text-sm text-muted-foreground">
                {liqueur.detail}
              </span>
            </p>
          </div>
          <p className="max-w-prose leading-relaxed text-pretty text-muted-foreground">
            {liqueur.blurb}
          </p>
          <ul className="flex flex-col gap-1.5 text-sm">
            <li>Made with our Hearth Espresso Blend</li>
            <li>Bottled by Pell &amp; Rook in runs of 600</li>
            <li className="font-medium">
              18+ · a courier checks ID on delivery
            </li>
          </ul>

          <div className="flex flex-col gap-2">
            <Button
              ref={addRef}
              size="lg"
              className="h-12 w-full md:max-w-sm"
              onClick={() => {
                // The check runs once; after a yes, adding is immediate.
                if (status === "adult") addToBag()
                else setOpen(true)
              }}
            >
              Add to bag · <Price price={liqueur.price} />
            </Button>
            <p
              role="status"
              className="flex min-h-5 items-center gap-1.5 text-sm"
            >
              {message ? (
                <>
                  <CheckIcon aria-hidden className="size-4 shrink-0" />
                  {message}
                </>
              ) : null}
            </p>
          </div>
        </div>
      </main>
      <PageFiller rows={1} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          data-slot="age-verifier"
          finalFocus={addRef}
          className="ease-out-quint data-[ending-style]:ease-in-quart duration-250 data-[ending-style]:scale-[0.96] data-[ending-style]:duration-150 data-[starting-style]:scale-[0.96] sm:max-w-md sm:p-8"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={status === "minor" ? "exit" : "form"}
              variants={panel}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: duration.base, ease: ease.out }}
            >
              {status === "minor" ? (
                <PoliteExit />
              ) : (
                <div className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2 pr-8">
                    <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
                      {store.name} · Age check
                    </p>
                    <DialogTitle className="font-serif text-3xl leading-tight font-normal">
                      Enter your date of birth
                    </DialogTitle>
                    <DialogDescription className="leading-relaxed text-pretty">
                      The {liqueur.title} is for adults {MINIMUM_AGE} and over.
                      We use your date of birth for this check only and do not
                      keep it.
                    </DialogDescription>
                  </div>
                  <BirthDateForm
                    value={birthDate}
                    onChange={setBirthDate}
                    onResult={(result) => {
                      setStatus(result)
                      if (result === "adult") {
                        setOpen(false)
                        addToBag()
                      }
                    }}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <DialogClose
            aria-label="Close without adding to the bag"
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute top-3 right-3 text-muted-foreground"
              />
            }
          >
            <XIcon aria-hidden />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  )
}
