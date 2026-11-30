"use client"

import * as React from "react"
import { ClockIcon } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { stores } from "@/ecommerce/data"
import { duration, ease, spring } from "@/ecommerce/lib/motion"
import { PageFiller, PreviewHint } from "@/ecommerce/ui/preview"

import { foodArticles, formatDate, type Article } from "./articles"
import { ArticleImage, CardLink } from "./card-parts"
import { DemoHeader } from "./demo-header"

const store = stores.food

function GridCard({ article }: { article: Article }) {
  return (
    <>
      <div className="relative">
        <ArticleImage
          article={article}
          ratio={4 / 3}
          sizes="(min-width: 1280px) 384px, (min-width: 768px) 46vw, 100vw"
          className="rounded-lg"
        />
        {/* On the photo, where the eye lands first; it is plain text. */}
        <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium text-foreground">
          {article.category}
        </span>
      </div>
      <div className="flex flex-col gap-2 pt-4">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ClockIcon aria-hidden className="size-3.5" />
          {article.minutes} min read
        </p>
        <h3 className="text-lg leading-snug font-medium text-balance">
          <CardLink>{article.title}</CardLink>
        </h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          <time dateTime={article.date}>{formatDate(article.date)}</time>
          <span aria-hidden> · </span>
          {article.author}
        </p>
      </div>
    </>
  )
}

/*
 * Three across, with topic chips above. A chip filters in place: cards that
 * stay glide to their new cells, so the shopper can see what remained
 * rather than re-reading a new grid.
 */
function JournalGrid({ articles }: { articles: Article[] }) {
  const reduced = useReducedMotion()
  const [topic, setTopic] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const topics = React.useMemo(
    () => [...new Set(articles.map((article) => article.category))],
    [articles]
  )
  const shown = topic
    ? articles.filter((article) => article.category === topic)
    : articles

  const choose = (next: string | null) => {
    setTopic(next)
    const count = next
      ? articles.filter((article) => article.category === next).length
      : articles.length
    setAnnouncement(
      `Showing ${count} ${next ? `${next} ` : ""}${count === 1 ? "story" : "stories"}`
    )
  }

  const chips = [
    { value: null, label: "All", count: articles.length },
    ...topics.map((name) => ({
      value: name,
      label: name,
      count: articles.filter((article) => article.category === name).length,
    })),
  ]

  return (
    <section
      data-slot="blog-cards"
      aria-labelledby="journal-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 md:px-8 md:py-12"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-2">
          <h2
            id="journal-heading"
            className="text-3xl font-semibold tracking-tight md:text-4xl"
          >
            From the roastery
          </h2>
          <p className="text-sm text-muted-foreground md:text-base">
            Brew guides, farm visits and the odd book recommendation.
          </p>
        </div>
        <div
          role="group"
          aria-label="Filter stories by topic"
          className="flex flex-wrap gap-2"
        >
          {chips.map((chip) => {
            const pressed = topic === chip.value
            return (
              <button
                key={chip.label}
                type="button"
                aria-pressed={pressed}
                onClick={() => choose(chip.value)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {chip.label}
                <span className="text-xs tabular-nums opacity-60">
                  {chip.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      {/* `relative` so cards leaving with popLayout are placed inside it. */}
      <ul className="relative mt-8 grid gap-x-6 gap-y-10 md:mt-10 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {shown.map((article) => (
            <motion.li
              key={article.id}
              layout={reduced ? false : "position"}
              initial={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                transition: { duration: duration.fast, ease: ease.in },
              }}
              transition={{
                layout: spring.soft,
                default: { duration: duration.base, ease: ease.out },
              }}
            >
              <article
                data-slot="article-card"
                className="group/card relative flex flex-col"
              >
                <GridCard article={article} />
              </article>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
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
      <JournalGrid articles={foodArticles} />
      <PreviewHint className="mx-4 md:mx-auto">
        Choose a topic above the grid: the remaining stories move into place.
      </PreviewHint>
      <PageFiller rows={1} />
    </>
  )
}
