"use client"

import { ArrowUpRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { formatMoney } from "@/ecommerce/lib/format"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { beautyPosts, type Post } from "./posts"
import {
  AddButton,
  AuthorLine,
  DemoPage,
  stayOnPage,
  useGalleryCart,
} from "./shared"

const store = stores.beauty

function PostTile({
  post,
  onAdd,
}: {
  post: Post
  onAdd: (product: Product) => void
}) {
  return (
    <figure
      data-slot="ugc-post"
      className="group relative isolate aspect-square overflow-hidden rounded-md bg-muted"
    >
      <StoreImage
        image={post.image}
        ratio={1}
        sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 50vw"
        className="ease-out-quint transition-[scale] duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      {/*
       * With a fine pointer, the caption and products wait behind the
       * photograph until the tile is hovered or anything inside it takes
       * focus. On touch there is no hover to wait for, so the product strip
       * is always shown along the bottom edge and the caption stays hidden.
       */}
      <figcaption
        data-slot="ugc-post-overlay"
        className={cn(
          "ease-out-quint absolute inset-0 flex flex-col justify-end p-2 text-white transition-[opacity,background-color] duration-250 md:p-3",
          "[@media(hover:hover)_and_(pointer:fine)]:justify-between [@media(hover:hover)_and_(pointer:fine)]:bg-black/55 [@media(hover:hover)_and_(pointer:fine)]:opacity-0",
          "group-focus-within:opacity-100 group-hover:opacity-100"
        )}
      >
        <div
          className={cn(
            "hidden flex-col gap-2",
            "[@media(hover:hover)_and_(pointer:fine)]:flex"
          )}
        >
          <AuthorLine
            author={post.author}
            handle={post.handle}
            posted={post.posted}
            tone="on-image"
          />
          <p className="line-clamp-3 text-sm leading-snug text-white/90">
            {post.caption}
          </p>
        </div>
        <div
          className={cn(
            "flex flex-col gap-1.5 rounded-md bg-black/55 p-1.5",
            "[@media(hover:hover)_and_(pointer:fine)]:bg-transparent [@media(hover:hover)_and_(pointer:fine)]:p-0"
          )}
        >
          <p className="sr-only">In this photo:</p>
          {post.products.map((product) => (
            <div key={product.id} className="flex items-center gap-2">
              <a
                href="#"
                onClick={stayOnPage}
                className="min-w-0 flex-1 rounded-sm text-xs leading-tight outline-none hover:underline focus-visible:ring-2 focus-visible:ring-white md:text-sm"
              >
                <span className="block truncate font-medium">
                  {product.title}
                </span>
                <span className="block text-white/80 tabular-nums">
                  {formatMoney(product.price)}
                </span>
              </a>
              <AddButton
                product={product}
                onAdd={onAdd}
                variant="on-image"
                compact
              />
            </div>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}

function UgcGrid({ onAdd }: { onAdd: (product: Product) => void }) {
  return (
    <section
      data-slot="ugc-gallery"
      aria-labelledby="ugc-grid-title"
      className="mx-auto w-full max-w-7xl px-4 pt-10 pb-4 md:px-8 md:pt-14"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            #SlowHours
          </p>
          <h2
            id="ugc-grid-title"
            className="mt-2 font-serif text-3xl tracking-tight text-balance md:text-4xl"
          >
            Kept on the bathroom shelf
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Photos from people who use Solenne, shared with their permission.
            Tag @solenne.studio and we may ask to feature yours.
          </p>
        </div>
        <a
          href="#"
          onClick={stayOnPage}
          className="inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          Follow @solenne.studio
          <ArrowUpRightIcon aria-hidden className="size-4" />
        </a>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
        {beautyPosts.map((post) => (
          <li key={post.id}>
            <PostTile post={post} onAdd={onAdd} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  const cart = useGalleryCart()

  return (
    <DemoPage
      store={store}
      links={["Face", "Body", "Bath & hand", "Home", "Journal"]}
      cartCount={cart.count}
      status={cart.message}
      hint="Hover or tab into a photo to shop what is in it."
    >
      <UgcGrid onAdd={cart.addProduct} />
    </DemoPage>
  )
}
