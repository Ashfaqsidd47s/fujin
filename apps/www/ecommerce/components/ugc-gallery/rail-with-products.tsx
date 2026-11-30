"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { useSnapCarousel } from "@/ecommerce/lib/use-snap-carousel"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { foodPosts, type Post } from "./posts"
import {
  AddButton,
  AuthorLine,
  DemoPage,
  stayOnPage,
  useGalleryCart,
} from "./shared"

const store = stores.food

const arrowClassName =
  "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border bg-background transition-[color,background-color,opacity] duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:hover:bg-background [&_svg]:size-4"

function PostCard({
  post,
  onAdd,
}: {
  post: Post
  onAdd: (product: Product) => void
}) {
  // One product sits under each post; it is the one the post is about.
  const product = post.products[0]!

  return (
    <article
      data-slot="ugc-post"
      aria-label={`Post by @${post.handle}`}
      className="flex h-full flex-col"
    >
      {/* Square on wide screens, so the product under each post stays in
          view; portrait on phones, where the rail is one card wide. */}
      <div className="aspect-[4/5] overflow-hidden rounded-md bg-muted lg:aspect-square">
        <StoreImage
          image={post.image}
          ratio={4 / 5}
          sizes="(min-width: 1024px) 290px, (min-width: 640px) 44vw, 76vw"
        />
      </div>
      <AuthorLine
        author={post.author}
        handle={post.handle}
        posted={post.posted}
        className="mt-3"
      />
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {post.caption}
      </p>
      <div
        data-slot="ugc-post-product"
        className="mt-auto flex items-center gap-3 border-t pt-3"
      >
        <span className="size-12 shrink-0 overflow-hidden rounded-sm bg-muted">
          <StoreImage
            image={product.images[0]!}
            ratio={1}
            sizes="48px"
            alt=""
          />
        </span>
        <div className="min-w-0 flex-1 text-sm leading-tight">
          <a
            href="#"
            onClick={stayOnPage}
            className="block truncate rounded-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.title}
          </a>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="mt-0.5 text-muted-foreground"
          />
        </div>
        <AddButton product={product} onAdd={onAdd} />
      </div>
    </article>
  )
}

function UgcRail({ onAdd }: { onAdd: (product: Product) => void }) {
  const { ref, canPrev, canNext, prev, next } =
    useSnapCarousel<HTMLUListElement>()

  return (
    <section
      data-slot="ugc-gallery"
      aria-labelledby="ugc-rail-title"
      className="mx-auto w-full max-w-7xl pt-10 pb-6 md:pt-14"
    >
      <div className="flex items-end justify-between gap-6 px-4 md:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            From your kitchens
          </p>
          <h2
            id="ugc-rail-title"
            className="mt-2 font-serif text-3xl tracking-tight text-balance md:text-4xl"
          >
            Brewed at home
          </h2>
          <p className="mt-3 hidden text-sm leading-relaxed text-muted-foreground sm:block">
            Photos from Ochre &amp; Oat customers, each with the coffee or kit
            in the shot. Tag @ochreandoat to share yours.
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            aria-label="Previous posts"
            aria-disabled={!canPrev}
            className={arrowClassName}
            onClick={() => {
              if (canPrev) prev()
            }}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next posts"
            aria-disabled={!canNext}
            className={arrowClassName}
            onClick={() => {
              if (canNext) next()
            }}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </div>
      </div>

      {/* `relative` keeps the visually hidden text inside the scroller from
          widening the page. */}
      <ul
        ref={ref}
        className={cn(
          "relative mt-6 flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain px-4 pb-2 md:gap-5 md:px-8",
          "scroll-px-4 md:scroll-px-8 [&::-webkit-scrollbar]:hidden"
        )}
      >
        {foodPosts.map((post) => (
          <li
            key={post.id}
            className="w-[76%] shrink-0 snap-start sm:w-[44%] md:w-[30%] lg:w-[calc((100%-3*1.25rem)/4)]"
          >
            <PostCard post={post} onAdd={onAdd} />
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
      links={["Coffee", "Tea", "Pantry", "Brewing", "Subscriptions"]}
      cartCount={cart.count}
      status={cart.message}
      hint="Add a product from under any post: the bag count changes and nothing leaves the page."
    >
      <UgcRail onAdd={cart.addProduct} />
    </DemoPage>
  )
}
