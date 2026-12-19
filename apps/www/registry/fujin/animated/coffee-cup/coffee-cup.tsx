"use client"

import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import {
  useCoffeeCup,
  type CupDrink,
  type UseCoffeeCupOptions,
} from "@/registry/fujin/lib/coffee-cup/use-coffee-cup"
import { cn } from "@/registry/fujin/lib/utils"

export type CoffeeCupLabels = {
  tea: string
  coffee: string
  /** Said as it tips over, one per spill in turn. */
  oops: string[]
  /** Said as a fresh cup lands, before the name, one per spill in turn. */
  fresh: string[]
  /** Said once the drink is poured. */
  served: (drink: CupDrink, name: string | null) => string
  askName: string
  namePlaceholder: string
  writeName: string
  /** Accessible name of the cup. */
  tipOver: (drink: CupDrink, name: string) => string
  /** Announced as it spills. */
  spilled: (drink: CupDrink) => string
}

const defaultLabels: CoffeeCupLabels = {
  tea: "Tea, please",
  coffee: "Coffee",
  oops: ["Oops!", "Not again!", "Butterfingers!", "There goes another one!"],
  fresh: ["Fresh one for", "Careful this time,", "On the house,", "Last one,"],
  served: (drink, name) =>
    name ? `One ${drink} for ${name}. Enjoy!` : `One ${drink}, just for you!`,
  askName: "Name for this one?",
  namePlaceholder: "Your first name",
  writeName: "Write it on the cup",
  tipOver: (drink, name) =>
    `${drink === "tea" ? "Tea" : "Coffee"} for ${name}. Tip it over`,
  spilled: (drink) => `The ${drink} spilled.`,
}

type CoffeeCupProps = Omit<React.ComponentProps<"div">, "children"> &
  UseCoffeeCupOptions & {
    labels?: Partial<CoffeeCupLabels>
  }

/** The name as it fits in marker on the cup, and how big to write it. */
function onCup(name: string) {
  const letters = [...name]
  const text = letters.length > 11 ? `${letters.slice(0, 10).join("")}…` : name
  return { text, size: Math.min(13, 52 / ([...text].length * 0.6)) }
}

const pick = (list: string[], turn: number) => list[turn % list.length] ?? ""

const bubble =
  "absolute right-0 bottom-[calc(100%+12px)] z-[3] origin-[calc(100%-36px)_100%] rounded-[16px_14px_17px_13px/14px_17px_13px_16px] border-[2.5px] border-foreground px-[13px] py-[7px] text-sm leading-[1.3] font-extrabold whitespace-nowrap text-foreground shadow-[3px_3px_0_var(--foreground)] after:absolute after:right-8 after:-bottom-2 after:size-3 after:rotate-45 after:border-r-[2.5px] after:border-b-[2.5px] after:border-foreground after:bg-inherit after:content-['']"

const smallButton =
  "inline-flex h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-[9px] border-2 border-foreground px-[13px] text-[13.5px] font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

export function CoffeeCup({
  name,
  onNameChange,
  fallbackName,
  defaultDrink,
  onDrinkChange,
  greet,
  greeting,
  welcomeBack,
  labels: labelsProp,
  className,
  ...props
}: CoffeeCupProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const inputId = React.useId()
  const { rootRef, cupRef, ...cup } = useCoffeeCup({
    name,
    onNameChange,
    fallbackName,
    defaultDrink,
    onDrinkChange,
    greet,
    greeting,
    welcomeBack,
  })

  const marker = onCup(cup.name)
  const oops = pick(labels.oops, cup.turn)
  const enjoy = `${pick(labels.fresh, cup.turn)} ${cup.name}!`
  const served = labels.served(cup.drink, cup.known || null)
  const hi = `${cup.hello.hi}${cup.known ? `, ${cup.known}` : ""}${cup.hello.hi === "Up late" ? "?" : "!"}`
  const status =
    cup.phase === "spill"
      ? `${oops} ${labels.spilled(cup.drink)}`
      : cup.phase === "pour"
        ? served
        : cup.phase === "fresh"
          ? enjoy
          : cup.phase === "ask"
            ? labels.askName
            : ""

  return (
    <div
      ref={rootRef}
      data-slot="coffee-cup"
      data-phase={cup.phase === "idle" ? undefined : cup.phase}
      data-drink={cup.drink}
      className={cn(
        "group/cup relative w-24 [--cup-coffee:color-mix(in_oklab,var(--warning)_42%,black)] [--cup-drink:var(--cup-coffee)] [--cup-foam:color-mix(in_oklab,var(--warning)_22%,white)] [--cup-sleeve:var(--success)] [--cup-tea:color-mix(in_oklab,var(--warning)_72%,var(--destructive))] data-[drink=tea]:[--cup-drink:var(--cup-tea)] data-[drink=tea]:[--cup-sleeve:var(--cup-tea)]",
        className
      )}
      {...props}
    >
      <button
        ref={cupRef}
        type="button"
        data-slot="coffee-cup-button"
        aria-label={labels.tipOver(cup.drink, cup.name)}
        className="block w-full origin-bottom cursor-pointer rounded-xl [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring group-data-[phase=fresh]/cup:cursor-default group-data-[phase=pour]/cup:cursor-default group-data-[phase=spill]/cup:cursor-default"
        {...cup.cupHandlers}
      >
        <svg
          viewBox="0 0 96 150"
          fill="none"
          overflow="visible"
          aria-hidden="true"
          className="pointer-events-none block w-full overflow-visible"
        >
          {cup.phase === "spill" && !cup.reducedMotion && (
            <Puddle name={marker.text} />
          )}
          <CupDrawing
            key={cup.drawing}
            name={cup.phase === "ask" ? "" : marker.text}
            size={marker.size}
          />
          {cup.phase === "spill" && <Cloth />}
          {cup.phase === "pour" && <Kettle />}
        </svg>
      </button>

      {cup.phase === "hello" && (
        <div
          role="group"
          aria-label={`${hi} ${cup.hello.offer}`}
          data-slot="coffee-cup-bubble"
          className={cn(bubble, "bg-card px-3.5 pt-[11px] pb-[13px]")}
          {...cup.holdHandlers}
        >
          <b className="block text-base">{hi}</b>
          <p className="mt-px mb-[9px] text-[13.5px] font-semibold text-muted-foreground">
            {cup.hello.offer}
          </p>
          <span className="flex gap-1.5">
            <button
              type="button"
              className={cn(smallButton, "bg-warning text-warning-foreground hover:bg-warning/80")}
              onClick={() => cup.pour("tea")}
            >
              {labels.tea}
            </button>
            <button
              type="button"
              className={cn(smallButton, "bg-card text-card-foreground hover:bg-muted")}
              onClick={() => cup.pour("coffee")}
            >
              {labels.coffee}
            </button>
          </span>
        </div>
      )}
      {cup.phase === "pour" && (
        <span aria-hidden="true" data-slot="coffee-cup-bubble" className={cn(bubble, "bg-warning text-warning-foreground")}>
          {served}
        </span>
      )}
      {cup.phase === "spill" && (
        <span aria-hidden="true" data-slot="coffee-cup-bubble" className={cn(bubble, "bg-card")}>
          {oops}
        </span>
      )}
      {cup.phase === "fresh" && (
        <span aria-hidden="true" data-slot="coffee-cup-bubble" className={cn(bubble, "bg-warning text-warning-foreground")}>
          {enjoy}
        </span>
      )}
      {cup.phase === "ask" && (
        <form
          data-slot="coffee-cup-bubble"
          className={cn(bubble, "bg-warning text-warning-foreground")}
          onSubmit={(event) => {
            event.preventDefault()
            cup.answer()
          }}
          {...cup.holdHandlers}
        >
          <label htmlFor={inputId} className="mb-1.5 block">
            {labels.askName}
          </label>
          <span className="flex gap-1.5">
            <input
              id={inputId}
              value={cup.draft}
              maxLength={16}
              autoComplete="given-name"
              placeholder={labels.namePlaceholder}
              onChange={(event) => cup.setDraft(event.target.value)}
              className="h-[34px] w-[136px] rounded-[9px] border-2 border-foreground bg-card px-2.5 font-semibold text-card-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <button
              type="submit"
              aria-label={labels.writeName}
              className={cn(smallButton, "bg-foreground px-0 text-background hover:bg-foreground/85")}
            >
              <ArrowRightIcon aria-hidden="true" strokeWidth={3} className="size-[15px]" />
            </button>
          </span>
        </form>
      )}
      <span role="status" className="sr-only">
        {status}
      </span>
    </div>
  )
}

const ink = "stroke-foreground"

/**
 * The cup to go: lid, sleeve (green with a bean for coffee, orange with a
 * leaf for tea), the name in marker, and a face for when it has something to
 * say. Under the lid is the drink, seen once the lid is off.
 */
function CupDrawing({ name, size }: { name: string; size: number }) {
  const fillBox = { transformBox: "fill-box", transformOrigin: "50% 50%" } as const
  return (
    <>
      <path
        data-slot="coffee-cup-heart"
        d="M62 -2 C 54 -8 55 -17 62 -12 C 69 -17 70 -8 62 -2 Z"
        className={cn("fill-destructive opacity-0", ink)}
        strokeWidth="2"
        strokeLinejoin="round"
        style={fillBox}
      />
      <path
        data-slot="coffee-cup-heart"
        d="M30 4 C 24 -1 25 -8 30 -4 C 35 -8 36 -1 30 4 Z"
        className={cn("fill-warning opacity-0", ink)}
        strokeWidth="2"
        strokeLinejoin="round"
        style={fillBox}
      />
      <g data-slot="coffee-cup-steams" className="group-data-[phase=spill]/cup:opacity-0">
        <path data-slot="coffee-cup-steam" d="M38 18 C 31 12 44 9 37 3" className={ink} strokeWidth="3" strokeLinecap="round" />
        <path data-slot="coffee-cup-steam" d="M56 18 C 49 12 62 9 55 3" className={ink} strokeWidth="3" strokeLinecap="round" />
      </g>
      <g data-slot="coffee-cup-body" style={{ transformOrigin: "47px 143px" }}>
        <path
          d="M16 46 L 78 46 L 70 138 Q 69 143 63 143 L 31 143 Q 25 143 24 138 Z"
          className="fill-foreground group-data-[phase=spill]/cup:opacity-0"
          transform="translate(5 4)"
        />
        <ellipse cx="47" cy="46" rx="31" ry="5.5" className={cn("fill-(--cup-drink)", ink)} strokeWidth="3" />
        <path
          d="M16 46 L 78 46 L 70 138 Q 69 143 63 143 L 31 143 Q 25 143 24 138 Z"
          className={cn("fill-card", ink)}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M18.4 72 L 75.6 72 L 72.4 108 L 21.6 108 Z"
          className={cn("fill-(--cup-sleeve) transition-[fill] delay-1000 duration-400", ink)}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="47" cy="90" r="11" className={cn("fill-card", ink)} strokeWidth="2.5" />
        <g className="transition-opacity delay-1000 duration-400 group-data-[drink=tea]/cup:opacity-0">
          <ellipse cx="47" cy="90" rx="4.5" ry="6.5" className="fill-(--cup-coffee)" transform="rotate(25 47 90)" />
          <path d="M45 85 C 49 88 45 92 49 95" className="stroke-card" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g className="opacity-0 transition-opacity delay-1000 duration-400 group-data-[drink=tea]/cup:opacity-100">
          <path d="M41 96 C 39 87 45 82 54 83 C 55 92 50 98 41 96 Z" className={cn("fill-success", ink)} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M41 96 L 50 87" className={ink} strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <g className="opacity-0 transition-opacity duration-250 group-data-[phase=fresh]/cup:opacity-100 group-data-[phase=hello]/cup:opacity-100 group-data-[phase=pour]/cup:opacity-100">
          <g data-slot="coffee-cup-eyes" style={fillBox}>
            <circle cx="39" cy="118" r="2.6" className="fill-foreground" />
            <circle cx="55" cy="118" r="2.6" className="fill-foreground" />
          </g>
          <path d="M41 125 C 43 131 51 131 53 125" className={ink} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M31 124 L 34 124 M 60 124 L 63 124" className="stroke-destructive" strokeWidth="3.5" strokeLinecap="round" />
        </g>
        <path
          data-slot="coffee-cup-pour"
          d="M44 -14 L 50 -14 L 49 45 L 45 45 Z"
          className={cn("fill-(--cup-drink) opacity-0", ink)}
          strokeWidth="2"
          strokeLinejoin="round"
          style={{ transformBox: "fill-box", transformOrigin: "50% 0" }}
        />
        <g transform="rotate(-6 47 62)">
          <text
            data-slot="coffee-cup-name"
            x="47"
            y="64"
            textAnchor="middle"
            className="fill-foreground font-sans font-bold"
            style={{ fontSize: `${size.toFixed(1)}px` }}
          >
            {name}
          </text>
        </g>
        <path d="M24 120 L 28 126" className={ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
        <g data-slot="coffee-cup-lid" style={{ transformOrigin: "47px 35px" }}>
          <rect x="11" y="37" width="72" height="10" rx="4" className={cn("fill-card", ink)} strokeWidth="3.5" />
          <path
            d="M18 37 L 21 27 Q 22 23 27 23 L 67 23 Q 72 23 73 27 L 76 37 Z"
            className={cn("fill-card", ink)}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <ellipse cx="58" cy="28.5" rx="6" ry="2" className="fill-foreground" />
        </g>
      </g>
      {/* The marker, its tip at 0,0: it runs along the name as it is written. */}
      <g data-slot="coffee-cup-pen" className="opacity-0">
        <path d="M0 0 L 3 -8 L 9 -5 Z" className={cn("fill-foreground", ink)} strokeWidth="2" strokeLinejoin="round" />
        <path d="M2 -9 L 18 -41 L 27 -36.5 L 10 -5 Z" className={cn("fill-destructive", ink)} strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </>
  )
}

/** The kettle, drawn upright with the end of its spout at 0,0 and then tilted to pour. */
function Kettle() {
  return (
    <g data-slot="coffee-cup-kettle" className="opacity-0">
      <g transform="rotate(34)">
        <path d="M-60 2 C -63 -27 -25 -27 -28 2" className={ink} strokeWidth="5" strokeLinecap="round" />
        <path d="M-25 14 C -12 12 -10 0 -5 -4 L 3 1 C -2 8 -8 27 -23 27 Z" className={cn("fill-warning", ink)} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="-44" cy="-9" r="4" className={cn("fill-destructive", ink)} strokeWidth="2.5" />
        <path d="M-66 34 C -72 14 -62 -4 -44 -4 C -28 -4 -18 12 -22 34 Z" className={cn("fill-warning", ink)} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M-59 24 C -60 14 -56 7 -51 4" className="stroke-card" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** Where the drops of the splash fly: how far across, how high, and how big. */
const DROPS = [
  [-64, -46, 5],
  [-38, -70, 4],
  [-104, -34, 4],
  [-12, -52, 3.5],
  [-136, -58, 3],
  [-84, -84, 3],
] as const

/** The drink on the table, to the left of the cup, with the name in its foam. */
function Puddle({ name }: { name: string }) {
  const fillBox = { transformBox: "fill-box", transformOrigin: "50% 50%" } as const
  return (
    <>
      <g data-slot="coffee-cup-wet">
        <path
          data-slot="coffee-cup-stream"
          d="M-70 118 C -96 120 -108 150 -110 186 L -80 188 C -84 174 -78 166 -68 168 Z"
          className={cn("fill-(--cup-drink) opacity-0", ink)}
          strokeWidth="3"
          strokeLinejoin="round"
          style={{ transformBox: "fill-box", transformOrigin: "80% 0" }}
        />
        <g data-slot="coffee-cup-puddle" style={{ transformBox: "fill-box", transformOrigin: "68% 35%" }}>
          <path
            d="M-20 176 C 2 172 14 184 2 194 C -12 204 -40 200 -58 207 C -84 217 -120 208 -150 212 C -184 217 -214 206 -240 210 C -272 214 -314 208 -312 193 C -310 178 -272 182 -246 176 C -214 168 -186 176 -158 171 C -126 166 -96 174 -70 170 C -52 167 -36 178 -20 176 Z"
            className={cn("fill-(--cup-drink)", ink)}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            d="M-296 190 C -288 183 -268 186 -250 181 M -34 200 C -26 198 -14 197 -8 193"
            className="stroke-(--cup-foam) opacity-60"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
        <ellipse data-slot="coffee-cup-blot" cx="-334" cy="199" rx="9" ry="5" className={cn("fill-(--cup-drink)", ink)} strokeWidth="3" style={fillBox} />
        <ellipse data-slot="coffee-cup-blot" cx="-262" cy="223" rx="7" ry="4" className={cn("fill-(--cup-drink)", ink)} strokeWidth="3" style={fillBox} />
        <ellipse data-slot="coffee-cup-blot" cx="-40" cy="218" rx="8" ry="4.5" className={cn("fill-(--cup-drink)", ink)} strokeWidth="3" style={fillBox} />
        <text
          data-slot="coffee-cup-foam"
          x="-222"
          y="201"
          textAnchor="middle"
          className="fill-(--cup-foam) font-sans font-extrabold"
          style={{
            ...fillBox,
            transform: "skewX(-14deg) scaleY(0.86)",
            fontSize: `${Math.min(25, 135 / ([...name].length * 0.6)).toFixed(1)}px`,
          }}
        >
          {name}
        </text>
      </g>
      {DROPS.map(([x, y, r]) => (
        <circle
          key={x}
          data-slot="coffee-cup-drop"
          data-dx={x}
          data-dy={y}
          cx="-78"
          cy="160"
          r={r}
          className={cn("fill-(--cup-drink) opacity-0", ink)}
          strokeWidth="2"
          style={fillBox}
        />
      ))}
    </>
  )
}

/** A check cloth that goes over the table and takes the drink with it. */
function Cloth() {
  return (
    <g data-slot="coffee-cup-cloth" className="opacity-0">
      <g data-slot="coffee-cup-rub">
        <path
          d="M-36 -28 C -18 -34 14 -24 36 -30 C 42 -12 32 8 38 28 C 18 34 -14 24 -36 30 C -42 12 -30 -8 -36 -28 Z"
          className={cn("fill-warning", ink)}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M-14 -27 C -20 -8 -10 8 -15 26 M 13 -26 C 7 -8 18 8 12 27 M -34 -9 C -12 -15 12 -3 35 -10 M -35 11 C -12 5 12 16 35 9"
          className="stroke-card"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </g>
  )
}
