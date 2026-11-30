"use client"

import { ArrowRightIcon } from "lucide-react"

import { stores } from "@/ecommerce/data"
import type { StoreImage as StoreImageData } from "@/ecommerce/data/types"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"

import { DemoPage, stayOnPage } from "./shared"

const store = stores.home

type Tile = {
  id: string
  eyebrow: string
  title: string
  body: string
  action: string
  image: StoreImageData
  /** object-position for this photograph's best crop. */
  focus: string
}

const tiles: Tile[] = [
  {
    id: "living",
    eyebrow: "The living room edit",
    title: "Oak, bouclé and room to sit",
    body: "Lounge chairs and low tables for long evenings in.",
    action: "Shop seating",
    image: store.lifestyle[0]!,
    focus: "object-[50%_60%]",
  },
  {
    id: "lighting",
    eyebrow: "Lighting",
    title: "For when the light goes at four",
    body: "Woven pendants and table lamps with a warm, low glow.",
    action: "Shop lighting",
    image: store.lifestyle[3]!,
    focus: "object-[50%_35%]",
  },
]

/*
 * Each tile is one link, so the whole picture is the target. The slow zoom
 * on hover (scale 1.05 over 1.5s) is the only motion: it says "this is a
 * way in" without moving anything a shopper is reading. Keyboard focus gets
 * the same zoom alongside the ring.
 */
function PromoTile({ tile }: { tile: Tile }) {
  return (
    <a
      href="#"
      data-slot="promo-tile"
      aria-label={`${tile.title}. ${tile.action}`}
      onClick={stayOnPage}
      className="group/tile relative isolate flex aspect-[4/5] overflow-hidden rounded-lg bg-neutral-900 text-white outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:aspect-[3/2] md:aspect-auto md:h-[34rem]"
    >
      <StoreImage
        image={tile.image}
        alt=""
        sizes="(min-width: 768px) 50vw, 100vw"
        className={`ease-out-quint absolute inset-0 -z-10 transition-transform duration-1500 motion-safe:group-focus-visible/tile:scale-105 motion-safe:pointer-fine:group-hover/tile:scale-105 ${tile.focus}`}
      />
      {/* A scrim only under the text, so the photograph keeps its light. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/35 via-50% to-transparent"
      />
      <div
        data-slot="promo-tile-content"
        className="mt-auto flex flex-col items-start p-6 md:p-8"
      >
        <p className="text-xs font-medium tracking-[0.18em] text-white/80 uppercase">
          {tile.eyebrow}
        </p>
        <h2 className="mt-3 max-w-sm font-serif text-3xl leading-[1.05] tracking-tight text-balance md:text-4xl">
          {tile.title}
        </h2>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-white/85">
          {tile.body}
        </p>
        {/* Looks like a button; the whole tile is the link. */}
        <span
          aria-hidden
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-white px-4 text-sm font-medium text-neutral-950 transition-colors duration-150 group-hover/tile:bg-white/90"
        >
          {tile.action}
          <ArrowRightIcon className="size-4" />
        </span>
      </div>
    </a>
  )
}

function TwoUpPromoTiles() {
  return (
    <section
      data-slot="promo-tiles"
      aria-label="Featured collections"
      className="mx-auto max-w-7xl px-4 py-8 md:px-8"
    >
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
        {tiles.map((tile) => (
          <li key={tile.id}>
            <PromoTile tile={tile} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Seating", "Lighting", "Ceramics", "Table", "Textiles"]}
      below={
        <PreviewHint>
          Rest the pointer on a tile, or tab to it: the photograph eases forward
          slowly.
        </PreviewHint>
      }
    >
      <TwoUpPromoTiles />
    </DemoPage>
  )
}
