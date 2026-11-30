import type * as React from "react"

import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { formatDate, type Article } from "./articles"

/*
 * Pieces shared by the blog-card variants. Each card is one link: the title
 * is the anchor and its ::after covers the card, so the whole card is
 * clickable while a screen reader hears one link named by the title, not
 * the image, the excerpt and the date as well.
 */

/** Preview only: article links would leave the gallery. */
export function stayOnPage(event: React.MouseEvent) {
  event.preventDefault()
}

/** The title link. Its pseudo-element stretches over the nearest `relative`. */
export function CardLink({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <a
      href="#"
      onClick={stayOnPage}
      data-slot="article-card-link"
      className={cn(
        "outline-none after:absolute after:inset-0 after:z-10 after:content-['']",
        // The ring goes round the whole card, which is what the link covers.
        "after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-background",
        "decoration-1 underline-offset-4 group-hover/card:underline",
        className
      )}
    >
      {children}
    </a>
  )
}

/**
 * Category, date and reading time. The category is plain text: making it a
 * second link inside a card-sized link would put two targets on top of each
 * other.
 */
export function ArticleMeta({
  article,
  showCategory = true,
  className,
  categoryClassName,
}: {
  article: Article
  showCategory?: boolean
  className?: string
  categoryClassName?: string
}) {
  return (
    <p
      data-slot="article-meta"
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground",
        className
      )}
    >
      {showCategory ? (
        <>
          <span
            className={cn(
              "font-medium tracking-[0.12em] text-foreground uppercase",
              categoryClassName
            )}
          >
            {article.category}
          </span>
          <span aria-hidden>·</span>
        </>
      ) : null}
      <time dateTime={article.date}>{formatDate(article.date)}</time>
      <span aria-hidden>·</span>
      <span>{article.minutes} min read</span>
    </p>
  )
}

/**
 * The card photograph. On a fine pointer it eases in by 3% while the card
 * is hovered; touch and reduced motion get a still image.
 */
export function ArticleImage({
  article,
  ratio,
  sizes,
  className,
  priority,
}: {
  article: Article
  ratio: number
  sizes: string
  className?: string
  priority?: boolean
}) {
  return (
    <div
      data-slot="article-image"
      className={cn("overflow-hidden bg-muted", className)}
    >
      <StoreImage
        image={article.image}
        ratio={ratio}
        sizes={sizes}
        alt=""
        priority={priority}
        className="ease-out-quint transition-[scale] duration-700 motion-reduce:transition-none pointer-fine:group-hover/card:scale-[1.03] motion-reduce:pointer-fine:group-hover/card:scale-100"
      />
    </div>
  )
}
