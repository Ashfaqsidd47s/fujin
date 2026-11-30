"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Button } from "@/registry/fujin/ui/button"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import { DemoHeader } from "./demo-header"
import { FieldMessage } from "./field-message"
import { FormSwap } from "./form-swap"
import { useNewsletterForm } from "./use-newsletter-form"

const store = stores.food

/*
 * The plainest form of the pattern: a centred promise, one field and one
 * button. The promise does the selling, so it says exactly what arrives
 * and how often.
 */
function InlineNewsletter() {
  const form = useNewsletterForm()
  const doneRef = React.useRef<HTMLHeadingElement>(null)

  return (
    <section
      data-slot="newsletter"
      aria-labelledby="newsletter-heading"
      className="bg-muted/50"
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 px-4 py-14 text-center md:py-20">
        <div className="flex flex-col items-center gap-3">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            The Roast Letter
          </p>
          <h2
            id="newsletter-heading"
            className="text-3xl font-semibold tracking-tight text-balance md:text-4xl"
          >
            Hear what comes off the roaster next
          </h2>
          <p className="max-w-lg leading-relaxed text-pretty text-muted-foreground">
            Every other Thursday: the coffees we are roasting, how we brew them
            at the bar, and first refusal on lots too small for the shop.
          </p>
        </div>

        <FormSwap
          success={form.status === "success"}
          focusRef={doneRef}
          className="w-full max-w-md"
          form={
            <form noValidate onSubmit={form.submit} aria-label="Sign up">
              <Field invalid={Boolean(form.error)} className="gap-2 text-left">
                <FieldLabel>Email address</FieldLabel>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    {...form.inputProps}
                    placeholder="you@example.com"
                    className="h-11 bg-background text-base md:text-base"
                  />
                  <Button
                    type="submit"
                    loading={form.status === "submitting"}
                    className="h-11 px-6"
                  >
                    Subscribe
                  </Button>
                </div>
                <FieldMessage
                  error={form.error}
                  suggestion={form.suggestion}
                  onAcceptSuggestion={form.acceptSuggestion}
                  hint="Twice a month at most. Unsubscribe in one click."
                  className="text-sm text-muted-foreground"
                />
              </Field>
            </form>
          }
          done={
            // Shorter than the form it replaces, and the address sits on one
            // truncated line, so the reserved space is the same whatever the
            // shopper typed.
            <div
              data-slot="newsletter-success"
              className="flex gap-4 text-left"
            >
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                <CheckIcon aria-hidden className="size-4" />
              </span>
              <div className="flex min-w-0 flex-col gap-1 text-sm">
                <h3
                  ref={doneRef}
                  tabIndex={-1}
                  className="text-base font-medium outline-none"
                >
                  Check your inbox to confirm
                </h3>
                <p className="min-h-5 truncate text-muted-foreground">
                  Sent to{" "}
                  <span className="font-medium text-foreground">
                    {form.email.trim()}
                  </span>
                </p>
                <p className="text-muted-foreground">
                  The next letter is yours on Thursday.{" "}
                  <button
                    type="button"
                    onClick={form.reset}
                    className="cursor-pointer rounded-sm text-foreground underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Use a different address
                  </button>
                </p>
              </div>
            </div>
          }
        />
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <DemoHeader
        storeName={store.name}
        links={["Coffee", "Tea & matcha", "Brew gear", "Pantry", "Journal"]}
      />
      <InlineNewsletter />
      <PreviewHint className="mx-4 mt-8 md:mx-auto">
        Subscribe with an empty field, then try “ana@gmial.com”.
      </PreviewHint>
      <PageFiller rows={1} />
    </>
  )
}
