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
import type { Product } from "@/ecommerce/data/types"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"

const store = stores.food

function product(handle: string): Product {
  const found = store.products.find((item) => item.handle === handle)
  if (!found) throw new Error(`No product "${handle}" in ${store.name}`)
  return found
}

const huila = product("huila-pink-bourbon")
const hearth = product("hearth-espresso-blend")
const matcha = product("uji-ceremonial-matcha")
const blackTea = product("smoked-juniper-black-tea")
const dripper = product("ceramic-cone-dripper")
const honey = product("raw-wildflower-honey")

type Answers = {
  brewer?: "espresso" | "moka" | "filter" | "press" | "teapot"
  milk?: "black" | "milk"
  taste?: "bright" | "sweet" | "smoky" | "green"
}
type QuestionId = keyof Answers

type Question = {
  id: QuestionId
  title: string
  answers: { value: string; label: string; detail?: string }[]
}

const questions: Question[] = [
  {
    id: "brewer",
    title: "What do you make it in?",
    answers: [
      { value: "espresso", label: "An espresso machine" },
      { value: "moka", label: "A moka pot on the hob" },
      { value: "filter", label: "A pour-over or filter machine" },
      { value: "press", label: "A cafetière" },
      { value: "teapot", label: "A teapot", detail: "I would rather have tea" },
    ],
  },
  {
    id: "milk",
    title: "How do you take it?",
    answers: [
      { value: "black", label: "Black", detail: "Nothing added" },
      { value: "milk", label: "With milk", detail: "A splash or a latte" },
    ],
  },
  {
    id: "taste",
    title: "Which of these sounds best?",
    answers: [
      {
        value: "bright",
        label: "Bright and fruity",
        detail: "Grapefruit, red berries",
      },
      {
        value: "sweet",
        label: "Round and sweet",
        detail: "Chocolate, nuts, caramel",
      },
      { value: "smoky", label: "Deep and smoky", detail: "Like a wood fire" },
      { value: "green", label: "Green and fresh", detail: "Savoury, grassy" },
    ],
  },
]

const letters = ["A", "B", "C", "D", "E"]

type Reason = { because: string; text: string }
type Pick = {
  product: Product
  options: Record<string, string>
  reasons: Reason[]
  also: { product: Product; text: string }
}

function answerLabel(id: QuestionId, answers: Answers) {
  const question = questions.find((item) => item.id === id)
  return (
    question?.answers.find((answer) => answer.value === answers[id])?.label ??
    ""
  )
}

/*
 * The whole recommendation, as plain rules a reader can follow. Every line
 * shown under "Why this" comes from exactly one branch here, and every claim
 * is taken from the product's own description.
 */
function recommend(answers: Answers): Pick {
  const brewer = answerLabel("brewer", answers)
  const milkLabel = answerLabel("milk", answers)
  const tasteLabel = answerLabel("taste", answers)
  const withMilk = answers.milk === "milk"

  if (answers.brewer === "teapot") {
    if (answers.taste === "green") {
      return {
        product: matcha,
        options: { Size: "30 g tin" },
        reasons: [
          {
            because: tasteLabel,
            text: "First-flush tencha from Uji that whisks to a sweet, brothy foam with almost no bitterness.",
          },
          {
            because: milkLabel,
            text: withMilk
              ? "It makes a lightly sweetened latte as well as plain usucha."
              : "Whisk it thin as usucha, with nothing else in the bowl.",
          },
          {
            because: "Size",
            text: "The 100 g pouch is sold out, so this is the 30 g tin.",
          },
        ],
        also: {
          product: blackTea,
          text: "For a darker afternoon pot.",
        },
      }
    }
    return {
      product: blackTea,
      options: { Size: "80 g tin" },
      reasons: [
        {
          because: tasteLabel,
          text:
            answers.taste === "smoky"
              ? "A small share of pine-smoked Lapsang gives it a breath of smoke, not a bonfire."
              : answers.taste === "sweet"
                ? "Whole-leaf Yunnan black tea that brews dark and sweet."
                : "Juniper and rose petals lift it: the brightest of our teas.",
        },
        {
          because: milkLabel,
          text: withMilk
            ? "It stands up to milk."
            : "Four grams at 95°C for three minutes, and it needs nothing else.",
        },
      ],
      also: {
        product: honey,
        text: "Its tasting notes pair it with black tea.",
      },
    }
  }

  // Bright coffees disappear in milk from an espresso machine or moka pot.
  const wantsBright = answers.taste === "bright" || answers.taste === "green"
  const strongWithMilk =
    withMilk && (answers.brewer === "espresso" || answers.brewer === "moka")
  const coffee = wantsBright && !strongWithMilk ? huila : hearth

  const tasteText =
    coffee === huila
      ? answers.taste === "bright"
        ? "Roasted light to keep its grapefruit acidity and a long, tea-like finish."
        : "Its tea-like finish is the closest a coffee comes to fresh and green."
      : answers.taste === "sweet"
        ? "Milk chocolate, toasted hazelnut and a little dried cherry."
        : answers.taste === "smoky"
          ? "We do not roast dark; Hearth is our deepest, roundest coffee."
          : "Fruit-led coffees get lost in milk, so this is Hearth, built for it."

  const milkText = withMilk
    ? coffee === hearth
      ? "Roasted medium so it holds up in milk without turning bitter."
      : "A splash of milk is fine, though it is at its best black."
    : coffee === hearth
      ? "Black, it pulls sweet and syrupy at 1:2 in 28 seconds."
      : "Black is how it shows its grapefruit and rosehip."

  // Grind follows the brewer, limited to the grinds each coffee is sold in.
  const grinds: Record<string, [string, string]> =
    coffee === huila
      ? {
          espresso: ["Espresso", "Ground for espresso."],
          filter: ["Filter", "Ground for filter and pour-over."],
          moka: [
            "Whole bean",
            "We do not grind it for a moka pot, so it comes whole: grind it a touch coarser than espresso.",
          ],
          press: [
            "Whole bean",
            "Our filter grind is too fine for a cafetière, so it comes whole: grind it coarse.",
          ],
        }
      : {
          espresso: ["Espresso", "Ground for espresso."],
          moka: ["Moka pot", "Ground for a moka pot."],
          filter: [
            "Whole bean",
            "Hearth is ground for espresso and moka only, so it comes whole for your filter.",
          ],
          press: [
            "Whole bean",
            "Hearth is ground for espresso and moka only, so it comes whole for your cafetière.",
          ],
        }
  const [grind, grindText] = grinds[answers.brewer ?? "espresso"] ?? [
    "Whole bean",
    "",
  ]

  return {
    product: coffee,
    options: { Size: "250 g", Grind: grind },
    reasons: [
      { because: tasteLabel, text: tasteText },
      { because: milkLabel, text: milkText },
      { because: brewer, text: grindText },
    ],
    also:
      answers.brewer === "filter"
        ? {
            product: dripper,
            text: "An Arita porcelain cone that holds heat and fits size 02 papers.",
          }
        : coffee === huila
          ? { product: hearth, text: "For the days you want milk in it." }
          : {
              product: huila,
              text: "If you ever drink it black, from a filter.",
            },
  }
}

function ProgressLine({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex flex-col gap-2">
      <div
        aria-hidden
        className="relative h-1 overflow-hidden rounded-full bg-muted"
      >
        <motion.div
          className="absolute inset-0 origin-left rounded-full bg-foreground"
          initial={false}
          animate={{ scaleX: step / total }}
          transition={{ duration: duration.slow, ease: ease.out }}
        />
      </div>
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {step <= total ? `Question ${step} of ${total}` : "Your result"}
      </p>
    </div>
  )
}

function CoffeeQuiz({
  onAdd,
}: {
  onAdd: (product: Product, options: Record<string, string>) => void
}) {
  const reducedMotion = useReducedMotion()
  /** -1 is the intro, 0..n-1 the questions, n the result. */
  const [step, setStep] = React.useState(-1)
  const [direction, setDirection] = React.useState<1 | -1>(1)
  const [answers, setAnswers] = React.useState<Answers>({})
  const [added, setAdded] = React.useState<string[]>([])
  const panelRef = React.useRef<HTMLDivElement>(null)

  /*
   * Move between steps and put focus on the new step's heading, so a
   * screen reader hears the question and a keyboard user starts from the top
   * of the new panel rather than from a button that no longer exists.
   */
  const go = (next: number, dir: 1 | -1) => {
    flushSync(() => {
      setDirection(dir)
      setStep(next)
    })
    panelRef.current
      ?.querySelector<HTMLElement>(`[data-step-heading="${next}"]`)
      ?.focus({ preventScroll: true })
  }

  const answer = (id: QuestionId, value: string) => {
    setAnswers((current) => ({ ...current, [id]: value }) as Answers)
    go(step + 1, 1)
  }

  const offset = reducedMotion ? 0 : 24
  const variants = {
    enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * offset }),
    center: { opacity: 1, x: 0 },
    exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -offset }),
  }

  const question = questions[step]
  const result = step >= questions.length ? recommend(answers) : null

  return (
    <div data-slot="product-quiz" className="flex flex-col gap-6">
      {step >= 0 ? (
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 shrink-0"
            onClick={() => go(step - 1, -1)}
          >
            <ArrowLeftIcon aria-hidden />
            Back
          </Button>
          <div className="flex-1">
            <ProgressLine
              step={Math.min(step + 1, questions.length + 1)}
              total={questions.length}
            />
          </div>
        </div>
      ) : null}

      <div ref={panelRef} className="relative">
        {/*
         * The old step slides out while the new one slides in, so the next
         * question is on screen straight away: no waiting between answers.
         */}
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: duration.base, ease: ease.out }}
            className="flex w-full flex-col gap-6"
          >
            {step === -1 ? (
              <div className="flex flex-col items-start gap-5">
                <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  Three questions · about a minute
                </p>
                <h2
                  data-step-heading={step}
                  tabIndex={-1}
                  className="font-serif text-4xl leading-tight outline-none md:text-5xl"
                >
                  Find your morning cup
                </h2>
                <p className="max-w-md text-muted-foreground">
                  Tell us how you brew and what you like, and we will pick one
                  coffee or tea from the range, with the grind to match and the
                  reasons for it.
                </p>
                <Button
                  className="h-12 px-6 text-[15px]"
                  onClick={() => go(0, 1)}
                >
                  Start
                </Button>
              </div>
            ) : question ? (
              <fieldset className="flex flex-col gap-5">
                <legend className="contents">
                  <h2
                    data-step-heading={step}
                    tabIndex={-1}
                    className="font-serif text-3xl leading-tight outline-none md:text-4xl"
                  >
                    {question.title}
                  </h2>
                </legend>
                <ul className="flex flex-col gap-2">
                  {question.answers.map((item, index) => {
                    const chosen = answers[question.id] === item.value
                    return (
                      <li key={item.value}>
                        <button
                          type="button"
                          data-slot="product-quiz-answer"
                          aria-pressed={chosen}
                          onClick={() => answer(question.id, item.value)}
                          className={cn(
                            "group flex min-h-14 w-full cursor-pointer items-center gap-4 rounded-lg border px-4 py-3 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            chosen
                              ? "border-foreground bg-muted"
                              : "hover:border-muted-foreground"
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium transition-colors duration-150",
                              chosen
                                ? "border-foreground bg-foreground text-background"
                                : "group-hover:border-foreground"
                            )}
                          >
                            {chosen ? (
                              <CheckIcon className="size-4" />
                            ) : (
                              letters[index]
                            )}
                          </span>
                          <span className="flex flex-col">
                            <span className="font-medium">{item.label}</span>
                            {item.detail ? (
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
            ) : result ? (
              <div
                data-slot="product-quiz-result"
                className="flex flex-col gap-6"
              >
                <div className="flex flex-col gap-1">
                  <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                    Your cup
                  </p>
                  <h2
                    data-step-heading={step}
                    tabIndex={-1}
                    className="font-serif text-3xl leading-tight outline-none md:text-4xl"
                  >
                    {result.product.title}
                  </h2>
                </div>
                <div className="flex gap-4">
                  <div className="w-24 shrink-0 overflow-hidden rounded-md bg-muted md:w-28">
                    {result.product.images[0] ? (
                      <StoreImage
                        image={result.product.images[0]}
                        ratio={4 / 5}
                        sizes="112px"
                        maxWidth={320}
                        alt=""
                      />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5 text-sm">
                    <p>{result.product.blurb}</p>
                    <p className="text-muted-foreground">
                      {Object.values(result.options).join(" · ")}
                    </p>
                    <Price
                      price={result.product.price}
                      className="font-medium"
                    />
                  </div>
                </div>
                <section
                  aria-labelledby="quiz-why"
                  className="flex flex-col gap-3"
                >
                  <h3 id="quiz-why" className="text-sm font-medium">
                    Why this
                  </h3>
                  <ul className="flex flex-col gap-3 text-sm">
                    {result.reasons.map((reason) => (
                      <li
                        key={reason.because}
                        className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:gap-4"
                      >
                        <span className="text-muted-foreground">
                          {reason.because}
                        </span>
                        <span>{reason.text}</span>
                      </li>
                    ))}
                  </ul>
                </section>
                <div className="flex flex-wrap items-center gap-3">
                  <AddButton
                    added={added.includes(result.product.id)}
                    onAdd={() => {
                      onAdd(result.product, result.options)
                      setAdded((current) => [...current, result.product.id])
                    }}
                    label={`Add to bag · ${Object.values(result.options).join(", ")}`}
                  />
                  <Button
                    variant="ghost"
                    className="h-12"
                    onClick={() => {
                      setAnswers({})
                      go(0, -1)
                    }}
                  >
                    <RotateCcwIcon aria-hidden />
                    Start again
                  </Button>
                </div>
                <div className="flex items-center gap-4 border-t pt-5">
                  <div className="w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                    {result.also.product.images[0] ? (
                      <StoreImage
                        image={result.also.product.images[0]}
                        ratio={1}
                        sizes="56px"
                        maxWidth={200}
                        alt=""
                      />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col text-sm">
                    <span className="text-xs text-muted-foreground">
                      Also worth a look
                    </span>
                    <span className="font-medium">
                      {result.also.product.title}
                    </span>
                    <span className="text-muted-foreground">
                      {result.also.text}
                    </span>
                  </div>
                  <Price
                    price={result.also.product.price}
                    className="shrink-0 text-sm"
                  />
                </div>
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function AddButton({
  added,
  onAdd,
  label,
}: {
  added: boolean
  onAdd: () => void
  label: string
}) {
  return (
    <Button
      className="h-12 px-5 text-[15px]"
      aria-disabled={added || undefined}
      onClick={() => {
        // Stays focusable once added (never disabled under the pointer);
        // a second press does nothing rather than adding twice.
        if (!added) onAdd()
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={added ? "added" : "add"}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: duration.fast, ease: ease.out }}
          className="inline-flex items-center gap-2"
        >
          {added ? (
            <>
              <CheckIcon aria-hidden className="size-4" />
              Added to your bag
            </>
          ) : (
            label
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  )
}

export default function Preview() {
  const [bag, setBag] = React.useState(0)
  const [message, setMessage] = React.useState("")
  const image = store.lifestyle[0]

  return (
    <div className="min-h-svh bg-background">
      <header className="flex h-14 items-center justify-between border-b px-4 md:h-16 md:px-8">
        <span className="font-serif text-2xl">{store.name}</span>
        <span className="relative inline-flex">
          <ShoppingBagIcon aria-hidden className="size-5" />
          <span className="sr-only">
            Bag, {bag} {bag === 1 ? "item" : "items"}
          </span>
          <AnimatePresence initial={false}>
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
          </AnimatePresence>
        </span>
      </header>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-14 md:px-8 md:py-12">
        {image ? (
          <div className="hidden overflow-hidden rounded-lg bg-muted md:block md:self-start">
            <StoreImage
              image={image}
              ratio={4 / 5}
              sizes="(min-width: 1152px) 480px, 42vw"
              priority
            />
          </div>
        ) : null}
        <CoffeeQuiz
          onAdd={(item, options) => {
            setBag((count) => count + 1)
            setMessage(
              `Added ${item.title}, ${Object.values(options).join(", ")}, to your bag.`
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
