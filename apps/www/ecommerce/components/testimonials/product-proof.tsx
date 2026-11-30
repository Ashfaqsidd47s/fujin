"use client"

import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { cityOf, techQuotes, type Testimonial } from "./testimonial-data"

const store = stores.tech

/* Links that would open the product page; the preview stays put. */
function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

function ProofQuote({ testimonial }: { testimonial: Testimonial }) {
  const { product } = testimonial
  const image = product?.images[0]

  return (
    <figure
      data-slot="testimonial"
      className="flex h-full flex-col gap-5 rounded-2xl border p-6 md:rounded-none md:border-0 md:p-0"
    >
      <span
        aria-hidden
        className="block h-7 font-serif text-7xl leading-[0.85] text-muted-foreground/40"
      >
        “
      </span>
      <Rating value={testimonial.rating} className="text-sm" />
      <blockquote className="text-lg leading-snug font-medium tracking-tight text-pretty md:text-[1.375rem]">
        <p>{testimonial.quote}</p>
      </blockquote>
      <figcaption className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">
          {testimonial.person.name}
        </span>{" "}
        · {cityOf(testimonial.person)}
        {product ? (
          <>
            {" "}
            · <cite className="not-italic">{product.title}</cite>
          </>
        ) : null}
      </figcaption>
      {product ? (
        <a
          href="#"
          onClick={stayOnPage}
          data-slot="testimonial-product"
          className="group mt-auto flex items-center gap-3 self-start rounded-full border bg-background py-1.5 pr-4 pl-1.5 transition-colors duration-150 outline-none hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {image ? (
            <span className="size-10 shrink-0 overflow-hidden rounded-full bg-muted">
              <StoreImage image={image} ratio={1} sizes="40px" alt="" />
            </span>
          ) : null}
          <span className="flex flex-col text-sm leading-tight">
            <span className="font-medium">
              <span className="sr-only">Shop </span>
              {product.title}
            </span>
            <Price
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              className="text-xs text-muted-foreground"
            />
          </span>
          <ArrowUpRightIcon
            aria-hidden
            className="ease-out-quint size-4 text-muted-foreground transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-0"
          />
        </a>
      ) : null}
    </figure>
  )
}

function ProductProofTestimonials({ quotes }: { quotes: Testimonial[] }) {
  // On phones the quotes form a swipeable rail; from tablet up they sit in
  // a row of columns and the dots are not rendered.
  const { ref: railRef, index, goTo } = useSnapCarousel<HTMLUListElement>()

  return (
    <section
      data-slot="testimonials"
      aria-labelledby="proof-heading"
      className="mx-auto max-w-7xl py-12 md:px-8 md:py-16"
    >
      <div className="flex flex-col gap-2 px-4 md:px-0">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
          Owners, on the record
        </p>
        <h2
          id="proof-heading"
          className="text-3xl font-semibold tracking-tight text-balance md:text-4xl"
        >
          Built to disappear into the work
        </h2>
      </div>

      <ul
        ref={railRef}
        aria-label="Quotes about our products"
        className={cn(
          "mt-10 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain px-4 [&::-webkit-scrollbar]:hidden",
          "md:grid md:snap-none md:grid-cols-3 md:gap-0 md:divide-x md:overflow-visible md:px-0"
        )}
      >
        {/*
         * Each item is positioned so its visually hidden text stays inside
         * the scroller; otherwise it would widen the page on phones.
         */}
        {quotes.map((testimonial, position) => (
          <li
            key={testimonial.id}
            aria-label={`${position + 1} of ${quotes.length}`}
            className="relative w-[86%] shrink-0 snap-start md:w-auto md:px-8 md:py-2 md:first:pl-0 md:last:pr-0"
          >
            <ProofQuote testimonial={testimonial} />
          </li>
        ))}
      </ul>

      <div
        data-slot="testimonial-dots"
        className="mt-5 flex justify-center gap-1 md:hidden"
      >
        {quotes.map((testimonial, position) => (
          <button
            key={testimonial.id}
            type="button"
            aria-label={`Show quote ${position + 1} of ${quotes.length}`}
            aria-current={position === index ? "true" : undefined}
            onClick={() => goTo(position)}
            className="group inline-flex size-6 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span
              aria-hidden
              className={cn(
                "ease-out-quint block h-1.5 rounded-full transition-[width,background-color] duration-250 motion-reduce:transition-none",
                position === index
                  ? "w-4 bg-foreground"
                  : "w-1.5 bg-muted-foreground/40 group-hover:bg-muted-foreground"
              )}
            />
          </button>
        ))}
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-7xl items-center px-4 md:px-8">
          <span className="text-lg font-semibold tracking-tight">
            {store.name}
          </span>
        </div>
      </header>
      <PreviewHint className="mx-4 mt-6 md:mx-auto">
        Each quote names the product it is about and links to it. On a phone,
        swipe or use the dots.
      </PreviewHint>
      <ProductProofTestimonials quotes={techQuotes} />
      <PageFiller rows={1} />
    </div>
  )
}
