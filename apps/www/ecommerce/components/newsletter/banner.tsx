"use client"

import * as React from "react"
import { ArrowRightIcon, CircleAlertIcon } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/fujin/ui/button"
import { Field, FieldLabel } from "@/registry/fujin/ui/field"
import { Input } from "@/registry/fujin/ui/input"

import { DemoHeader } from "./demo-header"
import { FieldMessage } from "./field-message"
import { FormSwap } from "./form-swap"
import { useNewsletterForm } from "./use-newsletter-form"

const store = stores.fashion

/*
 * A pen stroke under one word, drawn once when the band scrolls into view.
 * It is decoration: hidden from assistive tech, and already complete under
 * reduced motion.
 */
function DrawnUnderline() {
  const reduced = useReducedMotion()
  return (
    <svg
      aria-hidden
      data-slot="newsletter-underline"
      viewBox="0 0 200 24"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-[0.16em] left-[-2%] h-[0.32em] w-[104%] overflow-visible"
    >
      <motion.path
        d="M3 15.5C42 8.5 96 5 197 10.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        initial={reduced ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{
          duration: duration.slower,
          ease: ease.out,
          delay: duration.base,
        }}
      />
    </svg>
  )
}

/*
 * A full-width band with type large enough to read as a statement, for the
 * bottom of a home page. Everything on the band uses the band's own
 * foreground colour, errors included: red on a dark band fails contrast,
 * so an error is marked by an icon and its words instead.
 */
function BannerNewsletter() {
  const form = useNewsletterForm()
  const doneRef = React.useRef<HTMLHeadingElement>(null)

  return (
    <section
      data-slot="newsletter"
      aria-labelledby="newsletter-heading"
      className="bg-primary text-primary-foreground"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
        <h2
          id="newsletter-heading"
          className="font-serif text-5xl leading-[0.95] tracking-tight text-balance md:text-7xl xl:text-[5.25rem]"
        >
          Be the{" "}
          <span className="relative inline-block whitespace-nowrap">
            first
            <DrawnUnderline />
          </span>{" "}
          to see each new season.
        </h2>

        <div className="flex flex-col gap-6">
          <p className="max-w-md leading-relaxed text-pretty text-primary-foreground/75">
            A short letter four times a year, two days before each collection
            goes on sale. Nothing in between.
          </p>

          <FormSwap
            success={form.status === "success"}
            focusRef={doneRef}
            form={
              <form
                noValidate
                onSubmit={form.submit}
                aria-label="Sign up for new season letters"
              >
                <Field invalid={Boolean(form.error)} className="gap-2">
                  <FieldLabel className="text-primary-foreground/75 data-[invalid]:text-primary-foreground">
                    Email address
                  </FieldLabel>
                  <div className="flex items-end gap-3">
                    <Input
                      {...form.inputProps}
                      placeholder="you@example.com"
                      className={cn(
                        "h-12 rounded-none border-0 border-b border-primary-foreground/40 bg-transparent px-0 text-lg text-primary-foreground shadow-none placeholder:text-primary-foreground/45 md:text-lg dark:bg-transparent",
                        "focus-visible:border-primary-foreground focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary",
                        "aria-invalid:border-b-2 aria-invalid:border-primary-foreground aria-invalid:focus-visible:ring-primary-foreground data-[invalid]:border-primary-foreground"
                      )}
                    />
                    <Button
                      type="submit"
                      loading={form.status === "submitting"}
                      className="h-12 shrink-0 rounded-full bg-primary-foreground px-5 text-primary hover:bg-primary-foreground/90 focus-visible:ring-primary-foreground focus-visible:ring-offset-primary"
                    >
                      Sign up
                      <ArrowRightIcon aria-hidden />
                    </Button>
                  </div>
                  <FieldMessage
                    error={form.error}
                    suggestion={form.suggestion}
                    onAcceptSuggestion={form.acceptSuggestion}
                    hint="Four letters a year. Leave whenever you like."
                    className="mt-2 text-sm text-primary-foreground/75"
                    errorClassName="flex items-center gap-1.5 text-primary-foreground"
                    errorIcon={
                      <CircleAlertIcon
                        aria-hidden
                        className="size-4 shrink-0"
                      />
                    }
                    linkClassName="text-primary-foreground focus-visible:ring-primary-foreground"
                  />
                </Field>
              </form>
            }
            done={
              <div
                data-slot="newsletter-success"
                className="flex flex-col gap-2"
              >
                <h3
                  ref={doneRef}
                  tabIndex={-1}
                  className="font-serif text-3xl leading-tight outline-none"
                >
                  You are on the list.
                </h3>
                <p className="text-sm text-primary-foreground/75">
                  Confirm from the email we have sent to
                </p>
                <p className="min-h-5 truncate text-sm text-primary-foreground">
                  {form.email.trim()}
                </p>
                <p className="text-sm text-primary-foreground/75">
                  The first letter arrives with the spring collection.
                </p>
              </div>
            }
          />
        </div>
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <>
      <DemoHeader
        storeName={store.name}
        links={["New in", "Clothing", "Shoes", "Accessories", "Journal"]}
      />
      <BannerNewsletter />
      <PreviewHint className="mx-4 mt-8 md:mx-auto">
        The underline draws once as the band comes into view. Try signing up
        with an empty field.
      </PreviewHint>
      <PageFiller rows={1} />
    </>
  )
}
