"use client"

import * as React from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ShoppingBagIcon,
  XIcon,
} from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"
import { duration, ease } from "@/ecommerce/lib/motion"
import { defaultOptions } from "@/ecommerce/lib/use-demo-cart"
import { Price } from "@/ecommerce/ui/price"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/registry/fujin/ui/dialog"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/fujin/ui/native-select"

import { fashionPosts, type Post } from "./posts"
import {
  AddButton,
  AuthorLine,
  DemoPage,
  stayOnPage,
  useGalleryCart,
} from "./shared"

const store = stores.fashion
const posts = fashionPosts

type AddWithOptions = (
  product: Product,
  options: Record<string, string>
) => void

const navButtonClassName =
  "inline-flex size-9 cursor-pointer items-center justify-center rounded-full border bg-background transition-colors duration-150 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"

/*
 * One tagged product inside the open post. Options with a single value are
 * stated, options with several get a select, so a coat is added in a size
 * rather than in whatever happened to be first.
 */
function TaggedProduct({
  product,
  onAdd,
}: {
  product: Product
  onAdd: AddWithOptions
}) {
  const [options, setOptions] = React.useState(() => defaultOptions(product))
  const choosable = product.options.filter((option) => option.values.length > 1)
  const fixed = product.options.filter((option) => option.values.length === 1)

  return (
    <li data-slot="ugc-tagged-product" className="flex gap-3 py-4">
      <span className="w-16 shrink-0 overflow-hidden rounded-sm bg-muted">
        <StoreImage
          image={product.images[0]!}
          ratio={4 / 5}
          sizes="64px"
          alt=""
        />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3 text-sm">
          <div className="min-w-0">
            <a
              href="#"
              onClick={stayOnPage}
              className="rounded-sm font-medium outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {product.title}
            </a>
            {fixed.length > 0 ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {fixed
                  .map((option) => `${option.name}: ${option.values[0]?.label}`)
                  .join(" · ")}
              </p>
            ) : null}
          </div>
          <Price
            price={product.price}
            compareAtPrice={product.compareAtPrice}
            className="shrink-0"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {choosable.map((option) => (
            <NativeSelect
              key={option.name}
              size="sm"
              className="w-auto min-w-28 flex-1"
              aria-label={`${option.name} for ${product.title}`}
              value={options[option.name]}
              onChange={(event: React.ChangeEvent<HTMLSelectElement>) => {
                const value = event.target.value
                setOptions((current) => ({ ...current, [option.name]: value }))
              }}
            >
              {option.values.map((value) => (
                <NativeSelectOption
                  key={value.label}
                  value={value.label}
                  disabled={value.available === false}
                >
                  {value.label}
                  {value.available === false ? " (sold out)" : ""}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          ))}
          <AddButton
            product={product}
            onAdd={(item) => onAdd(item, options)}
            label="Add to bag"
            variant="solid"
            className="ml-auto"
          />
        </div>
      </div>
    </li>
  )
}

function PostViewer({
  open,
  onOpenChange,
  index,
  onIndexChange,
  onAdd,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  index: number
  onIndexChange: (index: number) => void
  onAdd: AddWithOptions
}) {
  const post = posts[index]
  const count = posts.length
  const step = (delta: 1 | -1) => onIndexChange((index + delta + count) % count)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-slot="ugc-post-dialog"
        showCloseButton={false}
        className="max-h-[calc(100dvh-1.5rem)] gap-0 overflow-y-auto p-0 sm:max-w-[calc(100%-2rem)] md:max-w-4xl md:overflow-hidden lg:max-w-5xl"
        onKeyDown={(event) => {
          const target = event.target as HTMLElement
          if (target.closest("select")) return
          if (event.key === "ArrowRight") {
            event.preventDefault()
            step(1)
          } else if (event.key === "ArrowLeft") {
            event.preventDefault()
            step(-1)
          }
        }}
      >
        {post ? (
          <div className="grid md:h-[min(40rem,calc(100dvh-4rem))] md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            <div className="relative aspect-[4/5] overflow-hidden bg-muted md:aspect-auto md:h-full">
              <AnimatePresence initial={false}>
                <motion.div
                  key={post.id}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: duration.base, ease: ease.inOut }}
                >
                  <StoreImage
                    image={post.image}
                    ratio={4 / 5}
                    sizes="(min-width: 1024px) 520px, (min-width: 768px) 50vw, 100vw"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex min-h-0 flex-col">
              <div className="flex items-center justify-between gap-3 border-b px-5 py-3 pr-14">
                <AuthorLine
                  author={post.author}
                  handle={post.handle}
                  posted={post.posted}
                />
              </div>

              <div className="min-h-0 flex-1 px-5 md:overflow-y-auto">
                <DialogTitle className="sr-only">
                  Post by @{post.handle}
                </DialogTitle>
                <DialogDescription className="pt-4 text-base leading-relaxed text-foreground">
                  {post.caption}
                </DialogDescription>
                <p className="mt-1 text-xs text-muted-foreground">
                  {post.author.name} · {post.author.detail}
                </p>

                <h3 className="mt-6 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  In this photo
                </h3>
                {/* Keyed by post, so each post starts with its own
                    default options. */}
                <ul key={post.id} className="divide-y">
                  {post.products.map((product) => (
                    <TaggedProduct
                      key={product.id}
                      product={product}
                      onAdd={onAdd}
                    />
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between gap-3 border-t px-5 py-3">
                <button
                  type="button"
                  aria-label="Previous post"
                  className={navButtonClassName}
                  onClick={() => step(-1)}
                >
                  <ChevronLeftIcon aria-hidden />
                </button>
                <p
                  aria-live="polite"
                  aria-atomic
                  className="text-xs text-muted-foreground tabular-nums"
                >
                  <span className="sr-only">Post </span>
                  {index + 1}
                  <span aria-hidden> / </span>
                  <span className="sr-only"> of </span>
                  {count}
                </p>
                <button
                  type="button"
                  aria-label="Next post"
                  className={navButtonClassName}
                  onClick={() => step(1)}
                >
                  <ChevronRightIcon aria-hidden />
                </button>
              </div>
            </div>
          </div>
        ) : null}
        <DialogClose
          aria-label="Close"
          className="absolute top-3 right-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm ring-1 ring-border transition-colors outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
        >
          <XIcon aria-hidden />
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

function PostTile({ post, onOpen }: { post: Post; onOpen: () => void }) {
  const tagged = post.products.length

  return (
    <button
      type="button"
      data-slot="ugc-post"
      aria-haspopup="dialog"
      aria-label={`Post by @${post.handle}: ${post.caption} ${tagged} ${tagged === 1 ? "product" : "products"} tagged.`}
      className="group relative block w-full cursor-pointer overflow-hidden rounded-md bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      onClick={onOpen}
    >
      <StoreImage
        image={post.image}
        ratio={4 / 5}
        sizes="(min-width: 1024px) 200px, (min-width: 768px) 33vw, 50vw"
        className="ease-out-quint transition-[scale] duration-700 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-black/0 transition-colors duration-250 group-hover:bg-black/15"
      />
      <span
        aria-hidden
        className="absolute bottom-2 left-2 inline-flex h-6 items-center gap-1 rounded-full bg-black/60 px-2 text-xs font-medium text-white tabular-nums"
      >
        <ShoppingBagIcon className="size-3" />
        {tagged}
      </span>
    </button>
  )
}

function UgcPostGallery({ onAdd }: { onAdd: AddWithOptions }) {
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)

  return (
    <section
      data-slot="ugc-gallery"
      aria-labelledby="ugc-dialog-title"
      className="mx-auto w-full max-w-7xl px-4 pt-10 pb-4 md:px-8 md:pt-14"
    >
      <div className="max-w-xl">
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Worn by you
        </p>
        <h2
          id="ugc-dialog-title"
          className="mt-2 font-serif text-3xl tracking-tight text-balance md:text-4xl"
        >
          Out in the world
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Linnet &amp; Oake, photographed by the people who wear it. Open a post
          to shop the pieces in it.
        </p>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-6">
        {posts.map((post, position) => (
          <li key={post.id}>
            <PostTile
              post={post}
              onOpen={() => {
                setIndex(position)
                setOpen(true)
              }}
            />
          </li>
        ))}
      </ul>

      <PostViewer
        open={open}
        onOpenChange={setOpen}
        index={index}
        onIndexChange={setIndex}
        onAdd={onAdd}
      />
    </section>
  )
}

export default function Preview() {
  const cart = useGalleryCart()

  return (
    <DemoPage
      store={store}
      links={["New in", "Outerwear", "Knitwear", "Footwear", "Journal"]}
      cartCount={cart.count}
      status={cart.message}
      hint="Open a post to see it large with the pieces in it. The arrow keys move between posts."
    >
      <UgcPostGallery onAdd={cart.addProduct} />
    </DemoPage>
  )
}
