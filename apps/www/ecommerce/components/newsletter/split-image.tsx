"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { Button } from "@/registry/fujin/ui/button"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import { DemoHeader } from "./demo-header"
import { FieldMessage } from "./field-message"
import { FormSwap } from "./form-swap"
import { useNewsletterForm } from "./use-newsletter-form"

const store = stores.beauty
const image = store.heroes[2]
const CODE = "WELCOME10"

function CopyCode() {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2400)
    return () => window.clearTimeout(timer)
  }, [copied])

  return (
    <div
      data-slot="newsletter-code"
      className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-foreground/40 bg-background py-2 pr-2 pl-4"
    >
      <span className="font-mono text-lg tracking-[0.2em]">{CODE}</span>
      <button
        type="button"
        onClick={() => {
          // The clipboard can be refused; the code is on screen either way.
          void navigator.clipboard?.writeText(CODE).catch(() => undefined)
          setCopied(true)
        }}
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        {copied ? (
          <CheckIcon aria-hidden className="size-4" />
        ) : (
          <CopyIcon aria-hidden className="size-4" />
        )}
        {/* The label keeps its width, so the code does not shift. */}
        <span className="grid">
          <span
            className={
              copied
                ? "invisible col-start-1 row-start-1"
                : "col-start-1 row-start-1"
            }
          >
            Copy code
          </span>
          <span
            aria-hidden={!copied}
            className={
              copied
                ? "col-start-1 row-start-1"
                : "invisible col-start-1 row-start-1"
            }
          >
            Copied
          </span>
        </span>
      </button>
      <span role="status" className="sr-only">
        {copied ? "Code copied" : ""}
      </span>
    </div>
  )
}

/*
 * Copy and form beside a photograph. The offer is stated up front, and the
 * success state is the offer itself: the code appears where the form was,
 * ready to copy, as well as arriving by email.
 */
function SplitImageNewsletter() {
  const form = useNewsletterForm()
  const doneRef = React.useRef<HTMLHeadingElement>(null)

  return (
    <section
      data-slot="newsletter"
      aria-labelledby="newsletter-heading"
      className="grid bg-muted/40 md:min-h-[27rem] md:grid-cols-2"
    >
      {image ? (
        <div className="relative aspect-[16/9] overflow-hidden md:aspect-auto">
          <StoreImage
            image={image}
            sizes="(min-width: 768px) 50vw, 100vw"
            alt=""
            className="absolute inset-0"
          />
        </div>
      ) : null}

      <div className="flex flex-col justify-center gap-6 px-4 py-10 md:px-12 lg:px-20">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Solenne letters
          </p>
          <h2
            id="newsletter-heading"
            className="font-serif text-3xl leading-tight text-balance lg:text-4xl"
          >
            Ten per cent off your first order
          </h2>
          <p className="max-w-md leading-relaxed text-pretty text-muted-foreground">
            One letter a month on ingredients and evening rituals, and new
            batches before they sell out. Your code comes straight away.
          </p>
        </div>

        <FormSwap
          success={form.status === "success"}
          focusRef={doneRef}
          className="max-w-md"
          form={
            <form
              noValidate
              onSubmit={form.submit}
              aria-label="Sign up for Solenne letters"
              className="flex flex-col gap-3"
            >
              <Field invalid={Boolean(form.error)} className="gap-2">
                <FieldLabel>Email address</FieldLabel>
                <Input
                  {...form.inputProps}
                  placeholder="you@example.com"
                  className="h-11 bg-background text-base md:text-base"
                />
                <FieldMessage
                  error={form.error}
                  suggestion={form.suggestion}
                  onAcceptSuggestion={form.acceptSuggestion}
                  hint="We never share your address."
                  className="text-sm text-muted-foreground"
                />
              </Field>
              <Button
                type="submit"
                loading={form.status === "submitting"}
                loadingText="Sending your code"
                className="h-11 w-full"
              >
                Send my code
              </Button>
            </form>
          }
          done={
            <div data-slot="newsletter-success" className="flex flex-col gap-3">
              <h3
                ref={doneRef}
                tabIndex={-1}
                className="font-medium outline-none"
              >
                Welcome to Solenne. Here is your code.
              </h3>
              <CopyCode />
              <p className="truncate text-sm text-muted-foreground">
                Also sent to{" "}
                <span className="text-foreground">{form.email.trim()}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                For your first order, until 31 January.
              </p>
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
        links={["Face", "Body", "Bath & hand", "Home", "Journal"]}
      />
      <SplitImageNewsletter />
      <PreviewHint className="mx-4 my-8 md:mx-auto">
        Sign up to see the code appear where the form was.
      </PreviewHint>
    </>
  )
}
