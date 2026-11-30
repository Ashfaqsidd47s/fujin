"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { motion } from "motion/react"

import { stores, videos } from "@/ecommerce/data"
import { duration, ease, stagger } from "@/ecommerce/lib/motion"
import { StoreImage } from "@/ecommerce/ui/store-image"
import { cn } from "@/lib/utils"

import { DemoPage, heroHeightClassName } from "./demo-page"
import { HeroLink } from "./hero-link"

const store = stores.food
const film = videos[0]!

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

const textItem = {
  hidden: { opacity: 0, y: 16 },
  visible: (order: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: duration.slower,
      ease: ease.out,
      delay: 0.15 + order * stagger * 2,
    },
  }),
}

function VideoHero() {
  const sectionRef = React.useRef<HTMLElement>(null)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  // Set by the shopper's own pause; scrolling back into view never
  // overrides it.
  const userPausedRef = React.useRef(false)
  const [playing, setPlaying] = React.useState(false)
  // The film fades in over its poster only once frames are really moving.
  const [started, setStarted] = React.useState(false)
  const [failed, setFailed] = React.useState(false)

  // Muted, inline autoplay, unless the shopper has asked for less motion:
  // then the poster stays and the button offers to play the film.
  React.useEffect(() => {
    const video = videoRef.current
    if (!video || prefersReducedMotion()) return
    video.muted = true
    // Autoplay can still be refused (data saver, battery saver). The poster
    // and a play button remain, which is a complete experience.
    video.play().catch(() => undefined)
  }, [])

  // Off screen, the film stops, to save battery and data. It resumes on
  // return only if it was playing on its own, not if the shopper paused it.
  React.useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!section || !video) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (!entry.isIntersecting) {
          if (!video.paused) video.pause()
        } else if (
          video.paused &&
          !userPausedRef.current &&
          !prefersReducedMotion()
        ) {
          video.play().catch(() => undefined)
        }
      },
      { threshold: 0.25 }
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      userPausedRef.current = false
      video.muted = true
      video.play().catch(() => undefined)
    } else {
      userPausedRef.current = true
      video.pause()
    }
  }

  return (
    <section
      ref={sectionRef}
      data-slot="hero"
      aria-labelledby="hero-video-title"
      className={cn(
        "relative isolate flex overflow-hidden bg-neutral-900",
        heroHeightClassName
      )}
    >
      <div data-slot="hero-media" className="absolute inset-0 -z-10">
        <StoreImage
          image={film.poster}
          alt=""
          priority
          sizes="100vw"
          className="object-center"
        />
        <video
          ref={videoRef}
          aria-hidden
          src={film.src}
          muted
          loop
          playsInline
          // Nothing is fetched until the film is played; a shopper who never
          // sees it move never pays for it.
          preload="none"
          width={film.width}
          height={film.height}
          className={cn(
            "ease-out-quint absolute inset-0 size-full object-cover transition-opacity duration-700",
            started ? "opacity-100" : "opacity-0"
          )}
          onPlaying={() => {
            setPlaying(true)
            setStarted(true)
          }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
        />
      </div>

      {/* An even wash plus a deeper floor: video brightness is unpredictable. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/30" />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-black/60 to-transparent"
      />

      <div
        data-slot="hero-content"
        className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-5 pb-16 text-center text-white md:pb-0"
      >
        <motion.p
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={0}
          className="text-xs font-medium tracking-[0.2em] text-white/80 uppercase"
        >
          Ochre & Oat Roastery
        </motion.p>
        <motion.h1
          id="hero-video-title"
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={1}
          className="mt-4 font-serif text-5xl leading-[1.02] tracking-tight text-balance md:text-7xl"
        >
          Roasted on Tuesday, in your cup by Friday
        </motion.h1>
        <motion.p
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={2}
          className="mt-5 max-w-lg text-base leading-relaxed text-pretty text-white/85 md:text-lg"
        >
          Single-origin coffee, roasted to order twice a week and posted the
          same afternoon.
        </motion.p>
        <motion.div
          initial="hidden"
          animate="visible"
          variants={textItem}
          custom={3}
          className="mt-8 grid w-full gap-3 sm:flex sm:w-auto sm:justify-center"
        >
          <HeroLink variant="solid-on-image">Shop coffee</HeroLink>
          <HeroLink variant="outline-on-image">Start a subscription</HeroLink>
        </motion.div>
      </div>

      {failed ? null : (
        <button
          type="button"
          data-slot="hero-video-toggle"
          aria-label={
            playing ? "Pause background film" : "Play background film"
          }
          className="absolute right-4 bottom-4 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-black/45 pr-4 pl-3 text-sm font-medium text-white transition-colors duration-150 outline-none hover:bg-black/65 focus-visible:ring-2 focus-visible:ring-white md:right-8 md:bottom-8"
          onClick={toggle}
        >
          {playing ? (
            <PauseIcon aria-hidden className="size-4 fill-current" />
          ) : (
            <PlayIcon aria-hidden className="size-4 fill-current" />
          )}
          <span aria-hidden>{playing ? "Pause" : "Play"}</span>
        </button>
      )}
    </section>
  )
}

export default function Preview() {
  return (
    <DemoPage
      store={store}
      links={["Coffee", "Tea & Matcha", "Brew Gear", "Pantry", "Chocolate"]}
      hint="The film plays muted and stops when scrolled away. Pause it with the button in the corner; with reduced motion it waits for you to press play."
    >
      <VideoHero />
    </DemoPage>
  )
}
