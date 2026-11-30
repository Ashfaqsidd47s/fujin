"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import {
  ArrowLeftIcon,
  CheckIcon,
  RotateCcwIcon,
  ShoppingBagIcon,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { formatMoney } from "@/ecommerce/lib/format"
import { duration, ease, spring, stagger } from "@/ecommerce/lib/motion"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

const store = stores.beauty

/*
 * The demo catalogue has no complexion range, so this component defines
 * one: a sheer skin tint in twelve shades, four depths by three undertones.
 * Everything the finder says follows from this table.
 */
const tint = {
  title: "Sheer Skin Tint",
  price: 38,
  size: "30 ml",
}

type Depth = 1 | 2 | 3 | 4
type Undertone = "C" | "N" | "W"

type Shade = {
  code: string
  name: string
  depth: Depth
  tone: Undertone
  color: string
}

const undertoneNames: Record<Undertone, string> = {
  C: "cool",
  N: "neutral",
  W: "warm",
}
const depthNames: Record<Depth, string> = {
  1: "fair",
  2: "light",
  3: "medium",
  4: "deep",
}

const shades: Shade[] = [
  { code: "1C", name: "Linen", depth: 1, tone: "C", color: "#f2dcd3" },
  { code: "1N", name: "Shell", depth: 1, tone: "N", color: "#f0d7c3" },
  { code: "1W", name: "Ivory", depth: 1, tone: "W", color: "#efd4b2" },
  { code: "2C", name: "Rose Sand", depth: 2, tone: "C", color: "#dfb8a6" },
  { code: "2N", name: "Sand", depth: 2, tone: "N", color: "#ddb697" },
  { code: "2W", name: "Honey", depth: 2, tone: "W", color: "#daaf85" },
  { code: "3C", name: "Clay", depth: 3, tone: "C", color: "#b68169" },
  { code: "3N", name: "Amber", depth: 3, tone: "N", color: "#b98562" },
  { code: "3W", name: "Ochre", depth: 3, tone: "W", color: "#bb8553" },
  { code: "4C", name: "Umber", depth: 4, tone: "C", color: "#6f4436" },
  { code: "4N", name: "Walnut", depth: 4, tone: "N", color: "#754930" },
  { code: "4W", name: "Cacao", depth: 4, tone: "W", color: "#7b4b27" },
]

function shadeAt(depth: Depth, tone: Undertone) {
  return shades.find((shade) => shade.depth === depth && shade.tone === tone)
}

type Answers = {
  depth?: Depth
  veins?: Undertone
  metal?: Undertone
}

/*
 * Undertone from two signs. Two that agree decide it; one cool and one warm
 * cancel out to neutral; a "can't tell" defers to the other sign.
 */
function undertoneFrom(answers: Answers): Undertone | null {
  const { veins, metal } = answers
  if (!veins || !metal) return null
  if (veins === metal) return veins
  if (veins === "N") return metal
  if (metal === "N") return veins
  return "N"
}

const steps = [
  {
    id: "depth" as const,
    title: "Which is closest to your skin in daylight?",
    hint: "Look at your jaw by a window, not under a bulb.",
    answers: [
      { value: 1 as const, label: "Fair", detail: "Burns easily, rarely tans" },
      {
        value: 2 as const,
        label: "Light",
        detail: "Burns, then tans a little",
      },
      { value: 3 as const, label: "Medium", detail: "Tans easily" },
      { value: 4 as const, label: "Deep", detail: "Rarely burns" },
    ],
  },
  {
    id: "veins" as const,
    title: "The veins on the inside of your wrist look…",
    hint: "In daylight, without thinking about it too long.",
    answers: [
      { value: "C" as const, label: "Blue or purple" },
      { value: "W" as const, label: "Green or olive" },
      { value: "N" as const, label: "Hard to tell" },
    ],
  },
  {
    id: "metal" as const,
    title: "Which flatters you more?",
    hint: "The one people compliment, or the one you reach for.",
    answers: [
      { value: "C" as const, label: "Silver" },
      { value: "W" as const, label: "Gold" },
      { value: "N" as const, label: "Both, equally" },
    ],
  },
]

const letters = ["A", "B", "C", "D"]

/** Shades still in play after the answers so far. */
function remaining(answers: Answers) {
  const tone = undertoneFrom(answers)
  return shades.filter(
    (shade) =>
      (!answers.depth || shade.depth === answers.depth) &&
      (!tone || shade.tone === tone)
  )
}

/** The match first, then its neighbours: other undertones, then a step lighter and deeper. */
function fanFor(match: Shade) {
  const neighbours = [
    ...(["C", "N", "W"] as const)
      .filter((tone) => tone !== match.tone)
      .map((tone) => shadeAt(match.depth, tone)),
    match.depth > 1
      ? shadeAt((match.depth - 1) as Depth, match.tone)
      : undefined,
    match.depth < 4
      ? shadeAt((match.depth + 1) as Depth, match.tone)
      : undefined,
  ].filter((shade): shade is Shade => Boolean(shade))
  // Lay out lighter on the left, deeper on the right, the match in the middle.
  const ordered = [match, ...neighbours].sort(
    (a, b) => a.depth - b.depth || "CNW".indexOf(a.tone) - "CNW".indexOf(b.tone)
  )
  return ordered
}

function relation(shade: Shade, match: Shade) {
  if (shade.code === match.code) return "Your closest match"
  if (shade.depth === match.depth)
    return `Same depth, ${undertoneNames[shade.tone]} undertone`
  return shade.depth < match.depth ? "One step lighter" : "One step deeper"
}

/* The whole range as a 4 × 3 chart that dims as answers narrow it. */
function RangeChart({
  answers,
  compact = false,
}: {
  answers: Answers
  compact?: boolean
}) {
  const inPlay = remaining(answers)
  return (
    <figure
      data-slot="shade-chart"
      className={cn("flex flex-col gap-3", compact && "gap-2")}
    >
      <div
        className={cn(
          "grid",
          !compact && "grid-cols-3",
          compact ? "w-fit grid-cols-12 gap-1" : "gap-2"
        )}
        aria-hidden
      >
        {shades.map((shade) => {
          const live = inPlay.includes(shade)
          return (
            <motion.span
              key={shade.code}
              animate={{ opacity: live ? 1 : 0.18, scale: live ? 1 : 0.9 }}
              transition={{ duration: duration.base, ease: ease.out }}
              className={cn(
                "rounded-md ring-1 ring-foreground/10 ring-inset",
                compact ? "size-6" : "aspect-[4/3]"
              )}
              style={{ backgroundColor: shade.color }}
            />
          )
        })}
      </div>
      <figcaption
        aria-live="polite"
        className="text-xs text-muted-foreground tabular-nums"
      >
        {inPlay.length === shades.length
          ? "All 12 shades"
          : `${inPlay.length} of 12 shades left`}
      </figcaption>
    </figure>
  )
}

function ShadeFan({
  match,
  value,
  onValueChange,
}: {
  match: Shade
  value: string
  onValueChange: (code: string) => void
}) {
  const reducedMotion = useReducedMotion()
  const fan = fanFor(match)
  const middle = (fan.length - 1) / 2

  return (
    <fieldset data-slot="shade-fan" className="min-w-0">
      <legend className="sr-only">Choose a shade</legend>
      <div className="relative mx-auto h-52 w-full max-w-md sm:h-56">
        {fan.map((shade, index) => {
          const offset = index - middle
          const chosen = shade.code === value
          return (
            <motion.label
              key={shade.code}
              initial={reducedMotion ? false : { rotate: 0, x: 0, opacity: 0 }}
              animate={{
                rotate: offset * 7,
                x: `${offset * 50}%`,
                y: chosen ? -14 : 0,
                opacity: 1,
              }}
              transition={{
                ...spring.soft,
                delay: reducedMotion ? 0 : index * (stagger + 0.01),
              }}
              // Left under right, like a dealt hand, so every name stays
              // visible; the chosen card shows by its lift and outline.
              style={{ transformOrigin: "50% 120%", zIndex: index }}
              className="absolute bottom-0 left-1/2 -ml-12 block w-24 cursor-pointer sm:-ml-14 sm:w-28"
            >
              <input
                type="radio"
                name="shade"
                value={shade.code}
                checked={chosen}
                onChange={() => onValueChange(shade.code)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-40 flex-col overflow-hidden rounded-lg border bg-background shadow-md transition-shadow duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background sm:h-44",
                  chosen ? "border-foreground shadow-lg" : "border-border"
                )}
              >
                {/*
                 * The name sits at the top: the fan spreads cards apart at
                 * the top, so every card's label stays readable.
                 */}
                <span className="flex flex-col px-2.5 py-2 text-left">
                  <span className="text-xs font-semibold">{shade.code}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {shade.name}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="flex-1"
                  style={{ backgroundColor: shade.color }}
                />
              </span>
              <span className="sr-only">, {relation(shade, match)}</span>
            </motion.label>
          )
        })}
      </div>
    </fieldset>
  )
}

function ShadeFinder({ onAdd }: { onAdd: (shade: Shade) => void }) {
  const reducedMotion = useReducedMotion()
  const [step, setStep] = React.useState(0)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [answers, setAnswers] = React.useState<Answers>({})
  const [picked, setPicked] = React.useState<string | null>(null)
  const [added, setAdded] = React.useState<string | null>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)

  const tone = undertoneFrom(answers)
  const match = answers.depth && tone ? shadeAt(answers.depth, tone) : undefined
  const chosen = shades.find((shade) => shade.code === picked) ?? match

  const go = (next: number, dir: 1 | -1) => {
    flushSync(() => {
      setDirection(dir)
      setStep(next)
    })
    panelRef.current
      ?.querySelector<HTMLElement>(`[data-step-heading="${next}"]`)
      ?.focus({ preventScroll: true })
  }

  const current = steps[step]
  const offset = reducedMotion ? 0 : 24

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:gap-14">
      <aside className="flex flex-col gap-4 md:pt-2">
        <div className="hidden flex-col gap-1 md:flex">
          <p className="font-serif text-2xl">{tint.title}</p>
          <p className="text-sm text-muted-foreground">
            Twelve shades: four depths, three undertones.
          </p>
        </div>
        <div className="hidden md:block">
          <RangeChart answers={answers} />
        </div>
        <div className="md:hidden">
          <RangeChart answers={answers} compact />
        </div>
      </aside>

      <div data-slot="product-quiz" className="flex flex-col gap-6">
        <div className="flex min-h-8 items-center gap-4">
          {step > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 shrink-0"
              onClick={() => go(step - 1, -1)}
            >
              <ArrowLeftIcon aria-hidden />
              Back
            </Button>
          ) : null}
          <p aria-live="polite" className="text-xs text-muted-foreground">
            {current ? `Step ${step + 1} of ${steps.length}` : "Your shades"}
          </p>
        </div>

        <div ref={panelRef} className="relative">
          <AnimatePresence initial={false} mode="popLayout" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={{
                enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * offset }),
                center: { opacity: 1, x: 0 },
                exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -offset }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: duration.base, ease: ease.out }}
              className="flex w-full flex-col gap-5"
            >
              {current ? (
                <fieldset className="flex flex-col gap-4">
                  <legend className="contents">
                    <h2
                      data-step-heading={step}
                      tabIndex={-1}
                      className="font-serif text-3xl leading-tight outline-none md:text-4xl"
                    >
                      {current.title}
                    </h2>
                  </legend>
                  <p className="-mt-1 text-sm text-muted-foreground">
                    {current.hint}
                  </p>
                  <ul
                    className={cn(
                      "grid gap-2",
                      current.id === "depth" && "sm:grid-cols-2"
                    )}
                  >
                    {current.answers.map((item, index) => {
                      const selected = answers[current.id] === item.value
                      const swatch =
                        current.id === "depth"
                          ? shadeAt(item.value as Depth, "N")?.color
                          : null
                      return (
                        <li key={String(item.value)}>
                          <button
                            type="button"
                            data-slot="product-quiz-answer"
                            aria-pressed={selected}
                            onClick={() => {
                              setAnswers(
                                (previous) =>
                                  ({
                                    ...previous,
                                    [current.id]: item.value,
                                  }) as Answers
                              )
                              setPicked(null)
                              go(step + 1, 1)
                            }}
                            className={cn(
                              "group flex min-h-14 w-full cursor-pointer items-center gap-4 rounded-lg border px-4 py-3 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                              selected
                                ? "border-foreground bg-muted"
                                : "hover:border-muted-foreground"
                            )}
                          >
                            {swatch ? (
                              <span
                                aria-hidden
                                className={cn(
                                  "flex size-9 shrink-0 items-center justify-center rounded-full ring-1 ring-foreground/10 ring-inset",
                                  selected && "ring-2 ring-foreground"
                                )}
                                style={{ backgroundColor: swatch }}
                              >
                                {selected ? (
                                  <CheckIcon className="size-4 text-white mix-blend-difference" />
                                ) : null}
                              </span>
                            ) : (
                              <span
                                aria-hidden
                                className={cn(
                                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium transition-colors duration-150",
                                  selected
                                    ? "border-foreground bg-foreground text-background"
                                    : "group-hover:border-foreground"
                                )}
                              >
                                {selected ? (
                                  <CheckIcon className="size-4" />
                                ) : (
                                  letters[index]
                                )}
                              </span>
                            )}
                            <span className="flex flex-col">
                              <span className="font-medium">{item.label}</span>
                              {"detail" in item && item.detail ? (
                                <span className="text-sm text-muted-foreground">
                                  {item.detail}
                                </span>
                              ) : null}
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </fieldset>
              ) : match && chosen && tone && answers.depth ? (
                <div
                  data-slot="product-quiz-result"
                  className="flex flex-col gap-5"
                >
                  <div className="flex flex-col gap-2">
                    <h2
                      data-step-heading={step}
                      tabIndex={-1}
                      className="font-serif text-3xl leading-tight outline-none md:text-4xl"
                    >
                      {match.code} {match.name} is your match
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      You chose {depthNames[answers.depth]} skin, and your wrist
                      and jewellery point to a {undertoneNames[tone]} undertone
                      {answers.veins !== answers.metal
                        ? answers.veins === "N" || answers.metal === "N"
                          ? " (one sign was unclear, so the other decided)"
                          : " (one sign said cool and one warm, so neutral)"
                        : ""}
                      . Its neighbours are in the fan too, in case the light
                      fooled you.
                    </p>
                  </div>
                  <ShadeFan
                    match={match}
                    value={chosen.code}
                    onValueChange={(code) => {
                      setPicked(code)
                      setAdded(null)
                    }}
                  />
                  <div
                    data-slot="shade-choice"
                    className="flex flex-col gap-1 text-center"
                  >
                    <p className="font-medium">
                      {chosen.code} {chosen.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {relation(chosen, match)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button
                      className="h-12 px-5 text-[15px]"
                      aria-disabled={added === chosen.code || undefined}
                      onClick={() => {
                        if (added === chosen.code) return
                        onAdd(chosen)
                        setAdded(chosen.code)
                      }}
                    >
                      {added === chosen.code ? (
                        <>
                          <CheckIcon aria-hidden />
                          Added {chosen.code} to your bag
                        </>
                      ) : (
                        `Add ${chosen.code} ${chosen.name} · ${formatMoney(tint.price)}`
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      className="h-12"
                      onClick={() => {
                        setAnswers({})
                        setPicked(null)
                        setAdded(null)
                        go(0, -1)
                      }}
                    >
                      <RotateCcwIcon aria-hidden />
                      Start again
                    </Button>
                  </div>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export default function Preview() {
  const [bag, setBag] = React.useState(0)
  const [message, setMessage] = React.useState("")

  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between border-b px-4 md:h-16 md:px-8">
        <span className="font-serif text-2xl">{store.name}</span>
        <span className="relative inline-flex">
          <ShoppingBagIcon aria-hidden className="size-5" />
          <span className="sr-only">
            Bag, {bag} {bag === 1 ? "item" : "items"}
          </span>
          {bag > 0 ? (
            <motion.span
              key={bag}
              aria-hidden
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={spring.snappy}
              className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
            >
              {bag}
            </motion.span>
          ) : null}
        </span>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 md:py-12">
        <ShadeFinder
          onAdd={(shade) => {
            setBag((count) => count + 1)
            setMessage(
              `Added ${tint.title} in ${shade.code} ${shade.name}, ${tint.size}, to your bag.`
            )
          }}
        />
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  )
}
