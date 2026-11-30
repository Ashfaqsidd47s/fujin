"use client"

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"

import { getProduct, stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { Price } from "@/ecommerce/ui/price"
import { Rating } from "@/ecommerce/ui/rating"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { beautyArticles, type Article } from "./articles"
import { ArticleImage, ArticleMeta, CardLink, stayOnPage } from "./card-parts"
import { DemoHeader } from "./demo-header"

const store = stores.beauty
const product = getProduct("golden-hour-face-oil")

const arrowClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-[color,background-color,opacity] duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-background"

/** Stories about this product first, then the rest, newest first in each. */
function relatedTo(articles: Article[], handle: string) {
  const about = (article: Article) =>
    article.mentions?.includes(handle) ? 0 : 1
  return [...articles].sort((a, b) => about(a) - about(b))
}

function RailCard({ article, current }: { article: Article; current: string }) {
  const others = (article.mentions ?? [])
    .filter((handle) => handle !== current)
    .map((handle) => getProduct(handle)?.title)
    .filter(Boolean)

  return (
    <article
      data-slot="article-card"
      className="group/card relative flex h-full flex-col"
    >
      <ArticleImage
        article={article}
        ratio={3 / 2}
        sizes="(min-width: 1024px) 340px, (min-width: 640px) 44vw, 78vw"
        className="rounded-md"
      />
      <div className="flex flex-1 flex-col gap-2 pt-4">
        <ArticleMeta article={article} />
        <h3 className="font-serif text-xl leading-snug text-balance">
          <CardLink>{article.title}</CardLink>
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>
        {/* Says why this story is here, under this product. */}
        {article.mentions?.includes(current) ? (
          <p className="mt-auto pt-2 text-xs text-muted-foreground">
            {others.length > 0
              ? `With ${others.join(" and ")}`
              : "All about this oil"}
          </p>
        ) : null}
      </div>
    </article>
  )
}

/*
 * A rail of journal stories under a product: how to use it, what is in it.
 * Stories that mention the product come first. Native scroll-snap does the
 * swiping; the arrows page by a screenful and are announced as unavailable
 * at either end instead of disappearing, so focus never falls to the page.
 */
function ArticleRail({
  articles,
  product,
}: {
  articles: Article[]
  product: Product
}) {
  const { ref, canPrev, canNext, prev, next } =
    useSnapCarousel<HTMLUListElement>()
  const stories = relatedTo(articles, product.handle)

  return (
    <section
      data-slot="blog-cards"
      aria-labelledby="rail-heading"
      className="border-t py-8 md:py-10"
    >
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-4 md:px-8">
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            From the journal
          </p>
          <h2
            id="rail-heading"
            className="font-serif text-2xl leading-tight md:text-3xl"
          >
            Getting the most from {product.title}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="#"
            onClick={stayOnPage}
            className="mr-2 hidden h-10 items-center rounded-md text-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
          >
            All stories
          </a>
          <button
            type="button"
            aria-label="Previous stories"
            aria-disabled={!canPrev}
            className={arrowClassName}
            onClick={() => canPrev && prev()}
          >
            <ArrowLeftIcon aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next stories"
            aria-disabled={!canNext}
            className={arrowClassName}
            onClick={() => canNext && next()}
          >
            <ArrowRightIcon aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      {/*
       * The rail lines up with the page's content edge but scrolls to the
       * screen edge. `relative` keeps the cards' stretched links (and any
       * sr-only text) from widening the page.
       */}
      <ul
        ref={ref}
        aria-label={`Stories about ${product.title}`}
        className="relative mt-6 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto px-4 pb-4 md:mt-8 md:scroll-px-8 md:gap-6 md:px-8 xl:scroll-px-[max(2rem,calc((100vw-80rem)/2+2rem))] xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {stories.map((article) => (
          <li
            key={article.id}
            className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[calc((100%-4.5rem)/3.4)]"
            // The browser only scrolls far enough to show the focused title;
            // bring the whole card in, so a keyboard user sees what it is.
            onFocus={(event) => {
              if (!event.target.matches(":focus-visible")) return
              const reduced = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
              ).matches
              event.currentTarget.scrollIntoView({
                block: "nearest",
                inline: "nearest",
                behavior: reduced ? "auto" : "smooth",
              })
            }}
          >
            <RailCard article={article} current={product.handle} />
          </li>
        ))}
      </ul>

      <a
        href="#"
        onClick={stayOnPage}
        className="mx-4 mt-2 inline-flex h-10 items-center text-sm font-medium underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
      >
        All stories
      </a>
    </section>
  )
}

/** Preview scaffolding: the end of the product page the rail sits under. */
function ProductSummary({ product }: { product: Product }) {
  const image = product.images[0]
  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-[6rem_minmax(0,1fr)] items-center gap-5 px-4 py-6 md:grid-cols-[7rem_minmax(0,1fr)] md:gap-6 md:px-8">
      {image ? (
        <div className="overflow-hidden rounded-md">
          <StoreImage
            image={image}
            ratio={4 / 5}
            sizes="(min-width: 768px) 112px, 96px"
            alt=""
          />
        </div>
      ) : null}
      <div className="flex flex-col gap-1.5">
        <p className="text-xs text-muted-foreground">{product.type}</p>
        <h1 className="font-serif text-2xl leading-tight md:text-3xl">
          {product.title}
        </h1>
        <Rating value={product.rating.average} count={product.rating.count} />
        <Price price={product.price} />
      </div>
    </div>
  )
}

export default function Preview() {
  if (!product) return null
  return (
    <>
      <DemoHeader
        storeName={store.name}
        links={["Face", "Body", "Bath & hand", "Home", "Journal"]}
      />
      <ProductSummary product={product} />
      <ArticleRail articles={beautyArticles} product={product} />
      <PreviewHint className="mx-4 mb-10 md:mx-auto">
        Swipe or scroll the rail sideways, or use the arrows on wider screens.
      </PreviewHint>
    </>
  )
}
