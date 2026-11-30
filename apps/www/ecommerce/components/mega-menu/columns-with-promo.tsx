"use client"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { stay, useHeaderCart } from "../header/parts"
import { MegaHeader, MegaMenuPage, type MegaDepartment } from "./mega-header"

const store = stores.fashion
const collection = (handle: string) =>
  store.collections.find((item) => item.handle === handle)

type Column = { heading: string; links: string[] }
type Promo = {
  image?: StoreImageData
  eyebrow: string
  title: string
  blurb: string
}

const linkClassName =
  "-mx-1 inline-flex min-h-8 items-center rounded-sm px-1 text-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"

function PromoTile({ promo }: { promo: Promo }) {
  return (
    <a
      href="#"
      onClick={stay}
      data-slot="mega-menu-promo"
      className="group/promo flex flex-col gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
    >
      <span className="block overflow-hidden rounded-md">
        {promo.image ? (
          <StoreImage
            image={promo.image}
            ratio={4 / 5}
            sizes="(min-width: 1024px) 240px, 45vw"
            maxWidth={828}
            alt=""
            // Slow zoom on hover only; it is an enhancement, not a signal.
            className="ease-out-quint transition-transform duration-[1500ms] group-hover/promo:scale-105 motion-reduce:transition-none"
          />
        ) : null}
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">{promo.eyebrow}</span>
        <span className="font-serif text-xl leading-tight">{promo.title}</span>
        <span className="text-sm text-muted-foreground max-sm:hidden">
          {promo.blurb}
        </span>
      </span>
    </a>
  )
}

function ColumnsPanel({
  columns,
  promos,
}: {
  columns: Column[]
  promos: Promo[]
}) {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-6 md:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2.2fr)] lg:gap-12 lg:py-10">
      <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
        {columns.map((column) => (
          <div key={column.heading} className="flex flex-col gap-2">
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">
              {column.heading}
            </p>
            <ul>
              {column.links.map((link) => (
                <li key={link}>
                  <a href="#" onClick={stay} className={linkClassName}>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="grid max-w-lg grid-cols-2 gap-4 lg:max-w-none lg:gap-6">
        {promos.map((promo) => (
          <PromoTile key={promo.title} promo={promo} />
        ))}
      </div>
    </div>
  )
}

function promoFrom(handle: string, title: string): Promo {
  const item = collection(handle)
  return {
    image: item?.image,
    eyebrow: item ? `${item.count} pieces` : "",
    title,
    blurb: item?.blurb ?? "",
  }
}

const departments: MegaDepartment[] = [
  {
    id: "women",
    label: "Women",
    panel: (
      <ColumnsPanel
        columns={[
          {
            heading: "Clothing",
            links: [
              "Coats and jackets",
              "Knitwear",
              "Shirts and tops",
              "Dresses",
              "Denim",
              "Trousers",
            ],
          },
          {
            heading: "Shoes and bags",
            links: ["Boots", "Sneakers", "Loafers", "Top-handle bags", "Totes"],
          },
          {
            heading: "Edits",
            links: [
              "New arrivals",
              "The wool edit",
              "Linen, for later",
              "Made in Portugal",
              "Gift guide",
            ],
          },
        ]}
        promos={[
          promoFrom("outerwear", "The outerwear edit"),
          promoFrom("knitwear", "Mohair and merino"),
        ]}
      />
    ),
  },
  {
    id: "men",
    label: "Men",
    panel: (
      <ColumnsPanel
        columns={[
          {
            heading: "Clothing",
            links: [
              "Overcoats",
              "Knitwear",
              "Shirts",
              "Knitted polos",
              "Denim",
              "Trousers",
            ],
          },
          {
            heading: "Shoes",
            links: ["Chelsea boots", "Court sneakers", "Loafers", "Care kits"],
          },
          {
            heading: "Edits",
            links: ["New arrivals", "Workwear", "Summer linen", "Gift guide"],
          },
        ]}
        promos={[
          {
            image: store.lifestyle[3],
            eyebrow: "Spring preview",
            title: "Camp collars and linen",
            blurb: "Loose, breathable and cut a little long.",
          },
          promoFrom("footwear", "Made to be resoled"),
        ]}
      />
    ),
  },
  {
    id: "accessories",
    label: "Accessories",
    panel: (
      <ColumnsPanel
        columns={[
          {
            heading: "Jewellery",
            links: ["Earrings", "Necklaces", "Rings", "Vermeil sets"],
          },
          {
            heading: "Bags",
            links: ["Top-handle", "Totes", "Small leather goods"],
          },
          {
            heading: "Finishing touches",
            links: ["Sunglasses", "Scarves", "Belts", "Gift cards"],
          },
        ]}
        promos={[
          promoFrom("accessories", "Gold, worn every day"),
          promoFrom("bags", "Stitched by hand"),
        ]}
      />
    ),
  },
]

export default function Preview() {
  const cart = useHeaderCart(store)

  return (
    <MegaMenuPage
      title="Wool, cut to outlast the season"
      hero={store.heroes[5]}
      hint="Rest the pointer on Women, then cut diagonally down across Men into the panel: it stays on Women. Tab, Enter or Arrow Down open it from the keyboard."
    >
      <MegaHeader
        store={store}
        departments={departments}
        links={["Journal", "Stores"]}
        cartCount={cart.count}
      />
    </MegaMenuPage>
  )
}
