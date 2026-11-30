"use client"

import * as React from "react"
import { ArrowRightIcon, PlayIcon, XIcon } from "lucide-react"

import { videos } from "@/ecommerce/data"
import { PreviewHint } from "@/ecommerce/ui/preview"
import { StoreImage } from "@/ecommerce/ui/store-image"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/registry/fujin/ui/dialog"

import { DemoPage, store } from "./shared"

const film = videos[1]!
/*
 * The clip pours whole beans into a grinder; the poster stored with it
 * shows a roaster drum, so the section uses the sack of roasted beans
 * instead, which matches what the film opens on.
 */
const poster = store.heroes[3]!

/*
 * The section shows only a poster; the film opens in a dialog on request.
 * The video element exists only while the dialog is open, so nothing is
 * downloaded before then, and it is paused the moment the dialog starts to
 * close, so sound never trails the exit. Focus goes to the player on open
 * (Space plays and pauses) and back to the poster on close.
 */
function VideoLightbox() {
  const [open, setOpen] = React.useState(false)
  const videoRef = React.useRef<HTMLVideoElement>(null)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) videoRef.current?.pause()
        setOpen(next)
      }}
    >
      <DialogTrigger
        data-slot="video-lightbox-trigger"
        aria-label="Watch the film: Grind fresh"
        className="group/poster relative block w-full cursor-pointer overflow-hidden rounded-lg bg-neutral-900 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {/* A slow zoom on hover says "this opens"; fine pointers only. */}
        <StoreImage
          image={poster}
          alt=""
          ratio={16 / 10}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="ease-out-quint transition-transform duration-700 motion-reduce:transition-none pointer-fine:group-hover/poster:scale-[1.03]"
        />
        <span aria-hidden className="absolute inset-0 bg-black/20" />
        <span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center"
        >
          <span className="ease-out-quint flex size-20 items-center justify-center rounded-full bg-white text-neutral-950 shadow-lg transition-transform duration-300 motion-reduce:transition-none md:size-24 pointer-fine:group-hover/poster:scale-110">
            <PlayIcon className="ml-1 size-7 fill-current md:size-8" />
          </span>
        </span>
        <span
          aria-hidden
          className="absolute bottom-4 left-4 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white md:bottom-5 md:left-5"
        >
          Watch · 0:16
        </span>
      </DialogTrigger>

      <DialogContent
        data-slot="video-lightbox"
        showCloseButton={false}
        initialFocus={videoRef}
        className="gap-0 overflow-hidden border-0 bg-neutral-950 p-0 text-white sm:max-w-5xl"
      >
        <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-4 md:pl-5">
          <div className="min-w-0">
            <DialogTitle className="truncate text-sm font-medium">
              Grind fresh
            </DialogTitle>
            <DialogDescription className="truncate text-xs text-white/65">
              Whole beans into the grinder, just before brewing · Film:{" "}
              {film.credit}
            </DialogDescription>
          </div>
          <DialogClose
            data-slot="video-lightbox-close"
            aria-label="Close film"
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/80 transition-colors duration-150 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white"
          >
            <XIcon aria-hidden className="size-5" />
          </DialogClose>
        </div>
        <video
          ref={videoRef}
          data-slot="video-lightbox-media"
          src={film.src}
          // Opening the dialog is the request to play, so it starts at once,
          // with sound, and the shopper has the browser's full controls.
          autoPlay
          controls
          playsInline
          preload="auto"
          width={film.width}
          height={film.height}
          aria-label="Grind fresh film"
          className="block aspect-video w-full bg-black outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-inset"
        />
      </DialogContent>
    </Dialog>
  )
}

function LightboxSection() {
  return (
    <section
      data-slot="video-section"
      aria-labelledby="video-lightbox-title"
      className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 md:px-8 md:py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14"
    >
      <div className="order-2 lg:order-1">
        <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Brew guide
        </p>
        <h2
          id="video-lightbox-title"
          className="mt-2 font-serif text-3xl leading-tight tracking-tight text-balance md:text-4xl"
        >
          Grind it the morning you brew it
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-pretty text-muted-foreground md:text-base">
          Whole beans keep their aromatics for weeks; ground coffee loses most
          of them within the hour. Sixteen seconds on why the grinder earns its
          place on the counter.
        </p>
        <a
          href="#"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-150 outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={(event) => event.preventDefault()}
        >
          Shop whole-bean coffee
          <ArrowRightIcon aria-hidden className="size-4" />
        </a>
      </div>
      <div className="order-1 lg:order-2">
        <VideoLightbox />
      </div>
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      below={
        <PreviewHint>
          Open the film, then close it with Escape: playback stops and focus
          returns to the poster.
        </PreviewHint>
      }
    >
      <LightboxSection />
    </DemoPage>
  )
}
