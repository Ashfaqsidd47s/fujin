"use client"

import { ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"

import { fashionArticles, type Article } from "./articles"
import { ArticleImage, ArticleMeta, CardLink, stayOnPage } from "./card-parts"
import { DemoHeader } from "./demo-header"

const store = stores.fashion

/*
 * On wide screens the lead story's words sit on its photograph, over a
 * scrim, so the whole story fits beside the list in one view. On narrow
 * screens they move below the photo, where small type stays legible.
 */
function FeaturedStory({ article }: { article: Article }) {
  return (
    <article
      data-slot="article-card"
      data-featured=""
      className="group/card relative flex flex-col gap-5 lg:block lg:h-full lg:min-h-[28rem]"
    >
      <ArticleImage
        article={article}
        ratio={3 / 2}
        sizes="(min-width: 1280px) 680px, (min-width: 1024px) 56vw, 100vw"
        priority
        className="-mx-4 sm:mx-0 lg:absolute lg:inset-0 lg:mx-0"
      />
      <div className="flex flex-col gap-3 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-linear-to-t lg:from-black/75 lg:via-black/45 lg:to-transparent lg:p-8 lg:pt-28 lg:text-white">
        <ArticleMeta
          article={article}
          className="lg:text-white/80"
          categoryClassName="lg:text-white"
        />
        <h3 className="font-serif text-3xl leading-tight text-balance md:text-4xl">
          <CardLink>{article.title}</CardLink>
        </h3>
        <p className="max-w-prose leading-relaxed text-muted-foreground lg:text-white/85">
          {article.excerpt}
        </p>
        <p className="text-sm">By {article.author}</p>
      </div>
    </article>
  )
}

function ListedStory({ article }: { article: Article }) {
  return (
    <article
      data-slot="article-card"
      className="group/card relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-4 py-4 first:pt-0 last:pb-0 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-5"
    >
      <ArticleImage article={article} ratio={4 / 5} sizes="96px" />
      <div className="flex flex-col gap-2">
        <ArticleMeta article={article} />
        <h3 className="font-serif text-xl leading-snug text-balance">
          <CardLink>{article.title}</CardLink>
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>
      </div>
    </article>
  )
}

/*
 * One lead story and three more. The lead is the newest piece the editor
 * wants read; the list keeps the others a glance away without turning the
 * section into a wall of equal cards.
 */
function FeaturedAndList({ articles }: { articles: Article[] }) {
  const [lead, ...rest] = articles
  if (!lead) return null

  return (
    <section
      data-slot="blog-cards"
      aria-labelledby="journal-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 md:px-8 md:py-12"
    >
      <div className="mb-8 flex items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h2
            id="journal-heading"
            className="font-serif text-3xl leading-tight md:text-4xl"
          >
            The Journal
          </h2>
          <p className="text-sm text-muted-foreground md:text-base">
            How our clothes are made, and how to keep them.
          </p>
        </div>
        <a
          href="#"
          onClick={stayOnPage}
          className="group inline-flex h-10 shrink-0 items-center gap-2 rounded-md text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          All stories
          <ArrowRightIcon
            aria-hidden
            className="size-4 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </a>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
        <FeaturedStory article={lead} />
        <div className="flex flex-col gap-5 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-14">
          <h3 className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            Also in the journal
          </h3>
          <div className="flex flex-col divide-y">
            {rest.slice(0, 3).map((article) => (
              <ListedStory key={article.id} article={article} />
            ))}
          </div>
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
      <FeaturedAndList articles={fashionArticles} />
      <PreviewHint className="mx-4 md:mx-auto">
        Each card is one link: hover a story, or Tab through them.
      </PreviewHint>
      <PageFiller rows={1} />
    </>
  )
}
