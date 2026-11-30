"use client"

import * as React from "react"
import { CheckIcon, StarIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/fujin/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"
import { Textarea } from "@/registry/fujin/ui/textarea"

import { stayOnPage, VerifiedMark } from "./review-parts"

const store = stores.food
const product = store.products.find(
  (candidate) => candidate.id === "food-huila-pink-bourbon"
)

const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"]
const brewMethods = [
  "Pour-over",
  "AeroPress",
  "Cafetière",
  "Espresso",
  "Moka pot",
  "Cold brew",
]
const variants = [
  "250 g · Whole bean",
  "250 g · Filter",
  "250 g · Espresso",
  "1 kg · Whole bean",
  "1 kg · Filter",
  "1 kg · Espresso",
]

const TITLE_LIMIT = 80
const BODY_MIN = 30
const BODY_LIMIT = 1000

type Draft = {
  rating: number
  variant: string
  brews: string[]
  title: string
  body: string
  name: string
}

type Errors = Partial<Record<"rating" | "title" | "body" | "name", string>>

const fieldIds = {
  rating: "review-rating-1",
  title: "review-title",
  body: "review-body",
  name: "review-name",
} as const

function validate(draft: Draft): Errors {
  const errors: Errors = {}
  if (draft.rating === 0) errors.rating = "Choose a star rating."
  if (!draft.title.trim()) errors.title = "Give your review a title."
  const length = draft.body.trim().length
  if (length === 0) errors.body = "Tell other customers what you thought."
  else if (length < BODY_MIN)
    errors.body = `Write at least ${BODY_MIN} characters (${length} so far).`
  if (!draft.name.trim()) errors.name = "Add the name to show with your review."
  return errors
}

/*
 * Five real radio buttons, visually replaced by stars. The browser gives
 * the group its keyboard model for free: Tab lands on it once, the arrow
 * keys move and select. Hovering previews a rating without committing it.
 */
function StarInput({
  value,
  onChange,
  error,
}: {
  value: number
  onChange: (value: number) => void
  error?: string
}) {
  const [preview, setPreview] = React.useState(0)
  const shown = preview || value
  const errorId = "review-rating-error"

  return (
    <fieldset data-slot="review-star-input" className="flex flex-col gap-2">
      <legend
        className={cn("mb-2 text-sm font-medium", error && "text-destructive")}
      >
        Your rating{" "}
        <span aria-hidden className="text-destructive">
          *
        </span>
      </legend>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* Pulled left so the first star lines up with the legend. */}
        <div className="-ml-1.5 flex" onPointerLeave={() => setPreview(0)}>
          {[1, 2, 3, 4, 5].map((stars) => (
            <label
              key={stars}
              className="group relative flex size-11 cursor-pointer items-center justify-center rounded-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setPreview(stars)
              }}
            >
              <input
                type="radio"
                name="rating"
                id={`review-rating-${stars}`}
                value={stars}
                checked={value === stars}
                onChange={() => onChange(stars)}
                // The error is tied to each radio; aria-invalid is not
                // valid on the radio role, so the legend turns red instead.
                aria-describedby={error ? errorId : undefined}
                className="peer sr-only"
              />
              <span className="sr-only">
                {stars} {stars === 1 ? "star" : "stars"}, {ratingWords[stars]}
              </span>
              <StarIcon
                aria-hidden
                className={cn(
                  "size-8 transition-[color,scale] duration-150 ease-out motion-reduce:transition-none",
                  stars <= shown
                    ? "fill-foreground text-foreground"
                    : "fill-transparent text-muted-foreground/50",
                  // A small press on the chosen star confirms the choice.
                  "peer-checked:scale-110 motion-reduce:peer-checked:scale-100"
                )}
              />
            </label>
          ))}
        </div>
        <p
          aria-hidden
          className={cn(
            "min-w-20 text-sm",
            shown ? "text-foreground" : "text-muted-foreground"
          )}
        >
          {shown ? ratingWords[shown] : "Not rated yet"}
        </p>
      </div>
      {error ? (
        <p id={errorId} className="text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  )
}

function BrewChips({
  value,
  onChange,
}: {
  value: string[]
  onChange: (value: string[]) => void
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 flex items-center gap-1 text-sm font-medium">
        How did you brew it?
        <span className="font-normal text-muted-foreground">(optional)</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {brewMethods.map((method) => {
          const checked = value.includes(method)
          return (
            <label
              key={method}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors duration-150 select-none hover:bg-muted has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background"
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() =>
                  onChange(
                    checked
                      ? value.filter((item) => item !== method)
                      : [...value, method]
                  )
                }
                className="sr-only"
              />
              {checked ? <CheckIcon aria-hidden className="size-3.5" /> : null}
              {method}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function ErrorSummary({
  errors,
  summaryRef,
}: {
  errors: Errors
  summaryRef: React.RefObject<HTMLDivElement | null>
}) {
  const entries = Object.entries(errors) as [keyof Errors, string][]
  if (entries.length === 0) return null

  return (
    <div
      ref={summaryRef}
      tabIndex={-1}
      data-slot="review-error-summary"
      aria-labelledby="review-error-heading"
      className="rounded-lg border border-destructive/60 bg-destructive/5 p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <h3 id="review-error-heading" className="text-sm font-medium">
        {entries.length === 1
          ? "One thing needs fixing before we can post your review"
          : `${entries.length} things need fixing before we can post your review`}
      </h3>
      <ul className="mt-2 flex flex-col gap-1 text-sm">
        {entries.map(([field, message]) => (
          <li key={field}>
            <a
              href={`#${fieldIds[field]}`}
              onClick={(event) => {
                event.preventDefault()
                document.getElementById(fieldIds[field])?.focus()
              }}
              className="rounded-sm text-destructive underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function SubmittedReview({
  draft,
  onEdit,
}: {
  draft: Draft
  onEdit: () => void
}) {
  const headingRef = React.useRef<HTMLHeadingElement>(null)

  // Focus follows the content: the form the shopper was in has gone.
  React.useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div data-slot="review-submitted" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-foreground text-background">
          <CheckIcon aria-hidden className="size-5" />
        </span>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-2 font-serif text-3xl outline-none"
        >
          Thank you, {draft.name.trim().split(/\s+/)[0]}
        </h2>
        <p className="max-w-prose text-sm text-muted-foreground">
          We read every review before it goes live, usually within a day. This
          is how yours will appear.
        </p>
      </div>

      <article
        data-slot="review"
        aria-label="Your review"
        className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-card-foreground md:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <Rating value={draft.rating} />
          <span className="text-xs text-muted-foreground">Today</span>
        </div>
        <h3 className="font-medium">{draft.title.trim()}</h3>
        <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
          {draft.body.trim()}
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border px-2.5 py-1">
            <span className="text-muted-foreground">Bought: </span>
            {draft.variant}
          </span>
          {draft.brews.map((brew) => (
            <span key={brew} className="rounded-full border px-2.5 py-1">
              {brew}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 text-sm">
          <span className="font-medium">{draft.name.trim()}</span>
          <VerifiedMark />
        </div>
      </article>

      <div className="flex flex-wrap gap-3">
        <Button variant="outline" className="h-11 px-5" onClick={onEdit}>
          Edit my review
        </Button>
        <a
          href="#"
          onClick={stayOnPage}
          className={cn(buttonVariants(), "h-11 px-5")}
        >
          Back to the shop
        </a>
      </div>
    </div>
  )
}

function WriteReviewForm() {
  const [draft, setDraft] = React.useState<Draft>({
    rating: 0,
    variant: "250 g · Filter",
    brews: [],
    title: "",
    body: "",
    name: "Daniel A.",
  })
  const [attempted, setAttempted] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const summaryRef = React.useRef<HTMLDivElement>(null)

  // Errors appear after the first submit, then update as the shopper types,
  // so a fixed field clears straight away and nothing nags before then.
  const errors = attempted ? validate(draft) : {}
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAttempted(true)
    const found = validate(draft)
    if (Object.keys(found).length > 0) {
      // Wait a frame for the summary to render, then move focus to it so a
      // screen reader hears the list of problems.
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setSubmitted(true)
  }

  const bodyLength = draft.body.length

  return (
    <AnimatePresence mode="wait" initial={false}>
      {submitted ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: duration.base, ease: ease.out }}
        >
          <SubmittedReview
            draft={draft}
            onEdit={() => {
              setSubmitted(false)
              setAttempted(false)
            }}
          />
        </motion.div>
      ) : (
        <motion.form
          key="form"
          data-slot="review-form"
          noValidate
          onSubmit={onSubmit}
          aria-labelledby="write-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: duration.fast, ease: ease.in },
          }}
          transition={{ duration: duration.base, ease: ease.out }}
          className="flex flex-col gap-8"
        >
          <div className="flex flex-col gap-2">
            <h2 id="write-heading" className="font-serif text-3xl">
              Write a review
            </h2>
            <p className="text-sm text-muted-foreground">
              Fields marked <span className="text-destructive">*</span> are
              required.
            </p>
          </div>

          <ErrorSummary errors={errors} summaryRef={summaryRef} />

          <StarInput
            value={draft.rating}
            onChange={(value) => update("rating", value)}
            error={errors.rating}
          />

          <Field>
            <FieldLabel htmlFor="review-variant">Which did you buy?</FieldLabel>
            <NativeSelect
              id="review-variant"
              value={draft.variant}
              onChange={(event) => update("variant", event.currentTarget.value)}
              className="sm:max-w-xs"
            >
              {variants.map((variant) => (
                <NativeSelectOption key={variant} value={variant}>
                  {variant}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <FieldDescription>Filled in from your order.</FieldDescription>
          </Field>

          <BrewChips
            value={draft.brews}
            onChange={(value) => update("brews", value)}
          />

          <Field invalid={Boolean(errors.title)}>
            <FieldLabel required>Review title</FieldLabel>
            <Input
              id={fieldIds.title}
              value={draft.title}
              maxLength={TITLE_LIMIT}
              aria-required
              autoComplete="off"
              placeholder="Sum it up in a line"
              onChange={(event) => update("title", event.currentTarget.value)}
            />
            <FieldError errors={errors.title ? [errors.title] : []} />
          </Field>

          <Field invalid={Boolean(errors.body)}>
            <FieldLabel required>Your review</FieldLabel>
            <Textarea
              id={fieldIds.body}
              value={draft.body}
              maxLength={BODY_LIMIT}
              aria-required
              placeholder="How did it taste, and how did you brew it?"
              onChange={(event) => update("body", event.currentTarget.value)}
              className="min-h-32"
            />
            <div className="flex items-start justify-between gap-4">
              {errors.body ? (
                <FieldError errors={[errors.body]} />
              ) : (
                <FieldDescription>
                  At least {BODY_MIN} characters.
                </FieldDescription>
              )}
              <span
                aria-hidden
                className="shrink-0 text-xs text-muted-foreground tabular-nums"
              >
                {bodyLength} / {BODY_LIMIT}
              </span>
            </div>
          </Field>

          <Field invalid={Boolean(errors.name)}>
            <FieldLabel required>Name shown with your review</FieldLabel>
            <Input
              id={fieldIds.name}
              value={draft.name}
              aria-required
              autoComplete="name"
              onChange={(event) => update("name", event.currentTarget.value)}
              className="sm:max-w-xs"
            />
            {errors.name ? (
              <FieldError errors={[errors.name]} />
            ) : (
              <FieldDescription>
                A first name and initial is plenty.
              </FieldDescription>
            )}
          </Field>

          <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              We publish every review that follows our guidelines, good or bad.
            </p>
            <Button type="submit" className="h-11 px-6">
              Post review
            </Button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )
}

export default function Preview() {
  const image = product?.images[0]

  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-4 md:px-8">
          <span className="font-serif text-xl">{store.name}</span>
        </div>
      </header>
      <PreviewHint className="mx-4 mt-6 md:mx-auto">
        Post the empty form to see validation, then rate with the mouse or the
        arrow keys and post again.
      </PreviewHint>
      <main className="mx-auto grid max-w-5xl gap-10 px-4 py-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-12 md:px-8 md:py-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
        {product && image ? (
          <aside
            aria-label="Product you are reviewing"
            className="flex gap-4 md:sticky md:top-8 md:flex-col md:self-start"
          >
            <div className="w-24 shrink-0 overflow-hidden rounded-lg md:w-full">
              <StoreImage
                image={image}
                ratio={4 / 5}
                sizes="(min-width: 1024px) 272px, (min-width: 768px) 224px, 96px"
                alt=""
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-xs text-muted-foreground">{product.vendor}</p>
              <p className="font-medium">{product.title}</p>
              <p className="text-sm text-muted-foreground">{product.blurb}</p>
              <Rating
                value={product.rating.average}
                count={product.rating.count}
                className="mt-1"
              />
            </div>
          </aside>
        ) : null}
        <WriteReviewForm />
      </main>
    </div>
  )
}
