"use client"

import * as React from "react"
import { ArrowRightIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { PageFiller } from "@/ecommerce/ui/preview"
import { Button } from "@/registry/fujin/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/registry/fujin/ui/dialog"

import {
  cellar,
  PreviewControl,
  previewButtonClassName,
  stayOnPage,
  store,
  StoreHeader,
} from "./shared"

type Answer = "unknown" | "adult" | "minor"

const tileImage = store.heroes[3] ?? store.heroes[0]!
const coffee = store.products.slice(0, 4)

// Stable, so React calls it once on mount and not on every re-render.
const focusOnMount = (node: HTMLElement | null) => {
  node?.focus()
}

const panel = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
}

function AgeQuestion({ onAnswer }: { onAnswer: (answer: Answer) => void }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 pr-8">
        <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
          {store.name} · The Cellar
        </p>
        <DialogTitle className="font-serif text-3xl leading-tight font-normal">
          Are you 18 or older?
        </DialogTitle>
        <DialogDescription className="leading-relaxed text-pretty">
          The Cellar sells coffee liqueur and spirits, which we can only sell to
          adults. A courier checks ID when an order is delivered.
        </DialogDescription>
      </div>
      {/* Both answers look the same: neither is the "right" one. */}
      <div className="grid gap-2 sm:grid-cols-2">
        <Button size="lg" className="h-11" onClick={() => onAnswer("adult")}>
          Yes, I&rsquo;m 18 or older
        </Button>
        <Button size="lg" className="h-11" onClick={() => onAnswer("minor")}>
          No, I&rsquo;m under 18
        </Button>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        We remember your answer until you close your browser, and ask nothing
        else.
      </p>
    </div>
  )
}

function PoliteExit() {
  return (
    <div
      data-slot="age-verifier-exit"
      // The answer buttons are gone, so focus moves to the message itself.
      ref={focusOnMount}
      tabIndex={-1}
      role="group"
      aria-labelledby="age-exit-title"
      className="flex flex-col gap-6 rounded-md outline-none"
    >
      <div className="flex flex-col gap-2 pr-8">
        <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
          {store.name} · The Cellar
        </p>
        <DialogTitle
          id="age-exit-title"
          className="font-serif text-3xl leading-tight font-normal"
        >
          Thanks for telling us
        </DialogTitle>
        <DialogDescription className="leading-relaxed text-pretty">
          The Cellar is only for adults, so it stays closed. Everything else at{" "}
          {store.name} is yours to browse, including the Hearth Espresso Blend
          our liqueur is made from.
        </DialogDescription>
      </div>
      <DialogClose render={<Button size="lg" className="h-11 w-full" />}>
        Back to the coffee
      </DialogClose>
    </div>
  )
}

function CellarTile({
  answer,
  headingRef,
}: {
  answer: Answer
  headingRef: React.Ref<HTMLHeadingElement>
}) {
  return (
    <section
      data-slot="age-verifier-tile"
      aria-labelledby="cellar-tile-title"
      className="grid overflow-hidden rounded-lg bg-muted md:grid-cols-2"
    >
      <div className="relative h-40 md:h-auto md:min-h-72">
        <StoreImage
          image={tileImage}
          alt=""
          sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
          // The sack of beans sits at the right edge of the photograph.
          className="absolute inset-0 object-[85%_50%]"
        />
      </div>
      <div className="flex flex-col items-start gap-3 p-6 md:p-10">
        <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
          The Cellar · 18+
        </p>
        <h2
          id="cellar-tile-title"
          ref={headingRef}
          tabIndex={-1}
          className="rounded-sm font-serif text-3xl leading-tight tracking-tight outline-none md:text-4xl"
        >
          Coffee, after dark
        </h2>
        <p className="max-w-md leading-relaxed text-pretty text-muted-foreground">
          {answer === "minor"
            ? "The Cellar is for adults only, so it stays closed for this visit. The coffee it starts from is just below."
            : "A coffee liqueur made from our Hearth blend, and a quarterly club of small-batch spirits. For adults only."}
        </p>
        {answer === "minor" ? null : (
          <DialogTrigger
            render={<Button size="lg" className="mt-2 h-11 px-5" />}
          >
            Enter the Cellar
            <ArrowRightIcon aria-hidden />
          </DialogTrigger>
        )}
      </div>
    </section>
  )
}

function CellarShelf({
  headingRef,
}: {
  headingRef: React.Ref<HTMLHeadingElement>
}) {
  return (
    <section
      data-slot="age-verifier-cellar"
      aria-labelledby="cellar-title"
      className="flex flex-col gap-5"
    >
      <div className="flex flex-col gap-1">
        <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
          18+ · ID checked on delivery
        </p>
        <h2
          id="cellar-title"
          ref={headingRef}
          tabIndex={-1}
          className="rounded-sm font-serif text-3xl tracking-tight outline-none md:text-4xl"
        >
          The Cellar
        </h2>
      </div>
      <ul className="grid gap-6 md:grid-cols-2">
        {cellar.map((item, index) => (
          <motion.li
            key={item.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: duration.slow,
              ease: ease.out,
              delay: index * stagger * 2,
            }}
            className="flex flex-col gap-3"
          >
            <div className="overflow-hidden rounded-lg">
              <StoreImage
                image={item.image}
                ratio={3 / 2}
                sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
              />
            </div>
            <div className="flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">
                {item.maker} · {item.detail}
              </p>
              <h3 className="text-lg font-medium">{item.title}</h3>
              <p className="flex items-baseline gap-1 text-sm">
                <Price price={item.price} />
                {item.per ? (
                  <span className="text-muted-foreground">{item.per}</span>
                ) : null}
              </p>
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-pretty text-muted-foreground">
                {item.blurb}
              </p>
              <a
                href="#"
                onClick={stayOnPage}
                className="mt-2 inline-flex min-h-6 w-fit items-center gap-1.5 rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                View details
                <span className="sr-only">, {item.title}</span>
                <ArrowRightIcon aria-hidden className="size-4" />
              </a>
            </div>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  const [open, setOpen] = React.useState(false)
  const [answer, setAnswer] = React.useState<Answer>("unknown")
  const tileHeadingRef = React.useRef<HTMLHeadingElement>(null)
  const cellarHeadingRef = React.useRef<HTMLHeadingElement>(null)

  return (
    <div className="min-h-svh bg-background">
      <StoreHeader />
      <div className="px-4 pt-4">
        <PreviewControl note="Enter the Cellar is the real trigger: the question appears only when a shopper asks for the restricted shelf, never on arrival.">
          {answer === "unknown" ? null : (
            <button
              type="button"
              className={previewButtonClassName}
              onClick={() => setAnswer("unknown")}
            >
              Reset the demo
            </button>
          )}
        </PreviewControl>
      </div>

      <main className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-6 md:px-8 md:py-10">
        <Dialog open={open} onOpenChange={setOpen}>
          {/*
           * Swapped in the same render as the answer, with no exit to wait
           * for: the dialog hands focus to the new heading as it closes.
           */}
          {answer === "adult" ? (
            <CellarShelf headingRef={cellarHeadingRef} />
          ) : (
            <CellarTile answer={answer} headingRef={tileHeadingRef} />
          )}

          <DialogContent
            showCloseButton={false}
            data-slot="age-verifier"
            // With the trigger gone after an answer, focus goes to the heading
            // of whatever replaced it rather than falling to the page.
            finalFocus={
              answer === "adult"
                ? cellarHeadingRef
                : answer === "minor"
                  ? tileHeadingRef
                  : true
            }
            className="ease-out-quint data-[ending-style]:ease-in-quart duration-250 data-[ending-style]:scale-[0.96] data-[ending-style]:duration-150 data-[starting-style]:scale-[0.96] sm:max-w-md sm:p-8"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={answer === "minor" ? "exit" : "question"}
                variants={panel}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: duration.base, ease: ease.out }}
              >
                {answer === "minor" ? (
                  <PoliteExit />
                ) : (
                  <AgeQuestion
                    onAnswer={(next) => {
                      setAnswer(next)
                      if (next === "adult") setOpen(false)
                    }}
                  />
                )}
              </motion.div>
            </AnimatePresence>
            <DialogClose
              aria-label="Close and go back to the shop"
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

        <section
          aria-labelledby="roastery-title"
          className="flex flex-col gap-5"
        >
          <h2
            id="roastery-title"
            className="font-serif text-2xl tracking-tight md:text-3xl"
          >
            From the roastery
          </h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
            {coffee.map((product) => {
              const image = product.images[0]
              return (
                <li key={product.id} className="flex flex-col gap-2">
                  {image ? (
                    <div className="overflow-hidden rounded-md">
                      <StoreImage
                        image={image}
                        ratio={4 / 5}
                        sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
                      />
                    </div>
                  ) : null}
                  <p className="text-sm leading-snug">{product.title}</p>
                  <Price
                    price={product.price}
                    className="text-sm text-muted-foreground"
                  />
                </li>
              )
            })}
          </ul>
        </section>
      </main>
      <PageFiller rows={1} />
    </div>
  )
}
