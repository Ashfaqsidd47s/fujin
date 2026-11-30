"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Button } from "@/registry/fujin/ui/button"
import { Checkbox } from "@/registry/fujin/ui/checkbox"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import { DemoHeader } from "./demo-header"
import { FieldMessage } from "./field-message"
import { FormSwap } from "./form-swap"
import { useNewsletterForm } from "./use-newsletter-form"

const store = stores.home

const interests = [
  {
    id: "new-pieces",
    label: "New pieces",
    detail: "Furniture as it leaves the workshop",
  },
  {
    id: "ceramics",
    label: "Ceramics & objects",
    detail: "Small batches of pots, vases and plates",
  },
  {
    id: "sale",
    label: "Sale previews",
    detail: "Two days' notice before each sale",
  },
  {
    id: "open-days",
    label: "Workshop open days",
    detail: "Twice a year, in Leicestershire",
  },
] as const

type InterestId = (typeof interests)[number]["id"]

/** "A", "A and B", "A, B and C". */
function listOf(words: string[]) {
  if (words.length <= 1) return words.join("")
  return `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`
}

/*
 * The form asks what the shopper wants to hear about, so the letters they
 * get are the ones they would open. Every interest is optional; ticking
 * none means everything, and the form says so rather than demanding a
 * choice.
 */
function PreferencesNewsletter() {
  const form = useNewsletterForm()
  const [chosen, setChosen] = React.useState<InterestId[]>([])
  const doneRef = React.useRef<HTMLHeadingElement>(null)

  const chosenLabels = interests
    .filter((interest) => chosen.includes(interest.id))
    .map((interest) => interest.label.toLowerCase())

  return (
    <section
      data-slot="newsletter"
      aria-labelledby="newsletter-heading"
      className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)] md:gap-12 md:px-8 md:py-12 lg:gap-20"
    >
      <div className="flex flex-col gap-3 md:pt-4">
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Letters from the workshop
        </p>
        <h2
          id="newsletter-heading"
          className="font-serif text-3xl leading-tight text-balance md:text-4xl"
        >
          Only the news you want from us
        </h2>
        <p className="max-w-sm leading-relaxed text-pretty text-muted-foreground">
          Choose what you would like to hear about. You can change it from any
          letter we send.
        </p>
        <dl className="mt-4 hidden max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t pt-4 text-sm md:grid">
          <dt className="text-muted-foreground">How often</dt>
          <dd>About once a month</dd>
          <dt className="text-muted-foreground">Written by</dt>
          <dd>The people who make the furniture</dd>
          <dt className="text-muted-foreground">Never</dt>
          <dd>Shared, sold or sent daily</dd>
        </dl>
      </div>

      <FormSwap
        success={form.status === "success"}
        focusRef={doneRef}
        className="rounded-xl border bg-card p-5 text-card-foreground md:p-6"
        form={
          <form
            noValidate
            onSubmit={form.submit}
            aria-label="Choose your letters"
            className="flex flex-col gap-5"
          >
            <Field invalid={Boolean(form.error)} className="gap-2">
              <FieldLabel>Email address</FieldLabel>
              <Input
                {...form.inputProps}
                placeholder="you@example.com"
                className="h-11 text-base md:text-base"
              />
              <FieldMessage
                error={form.error}
                suggestion={form.suggestion}
                onAcceptSuggestion={form.acceptSuggestion}
                hint="We never share your address."
                className="text-sm text-muted-foreground"
              />
            </Field>

            <fieldset
              data-slot="newsletter-interests"
              className="flex flex-col gap-3"
            >
              <legend className="mb-3 text-sm font-medium">
                What would you like to hear about?{" "}
                <span className="font-normal text-muted-foreground">
                  Leave all unticked for everything.
                </span>
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {interests.map((interest) => {
                  const checked = chosen.includes(interest.id)
                  return (
                    <label
                      key={interest.id}
                      className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors duration-150 hover:bg-accent/60 has-[[data-checked]]:border-foreground has-[[data-checked]]:bg-accent/40"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(next) =>
                          setChosen((current) =>
                            next
                              ? [...current, interest.id]
                              : current.filter((id) => id !== interest.id)
                          )
                        }
                        className="mt-0.5"
                      />
                      <span className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium">
                          {interest.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {interest.detail}
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <Button
              type="submit"
              loading={form.status === "submitting"}
              loadingText="Saving your choices"
              className="h-11 w-full"
            >
              Sign up
            </Button>
          </form>
        }
        done={
          <div
            data-slot="newsletter-success"
            className="flex h-full flex-col justify-center gap-4 py-4"
          >
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-foreground text-background">
              <CheckIcon aria-hidden className="size-5" />
            </span>
            <h3
              ref={doneRef}
              tabIndex={-1}
              className="font-serif text-2xl leading-tight outline-none"
            >
              Thank you. Please confirm your address.
            </h3>
            <p className="min-h-5 truncate text-sm text-muted-foreground">
              We have sent a link to{" "}
              <span className="text-foreground">{form.email.trim()}</span>
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {chosenLabels.length === 0 ||
              chosenLabels.length === interests.length
                ? "You will hear about everything: new pieces, ceramics, sales and open days."
                : `You will hear about ${listOf(chosenLabels)}, and nothing else.`}
            </p>
            <div>
              <button
                type="button"
                onClick={form.reset}
                className="-mx-2 inline-flex h-9 cursor-pointer items-center rounded-md px-2 text-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
              >
                Change my choices
              </button>
            </div>
          </div>
        }
      />
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <DemoHeader
        storeName={store.name}
        links={["Living", "Dining", "Bedroom", "Lighting", "Journal"]}
      />
      <PreferencesNewsletter />
      <PreviewHint className="mx-4 md:mx-auto">
        Tick a couple of interests and sign up: the confirmation repeats them.
      </PreviewHint>
      <PageFiller rows={1} />
    </>
  )
}
