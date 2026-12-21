"use client"

import * as React from "react"
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"

import { LiquidGlass } from "@/registry/fujin/animated/liquid-button/liquid-button"
import { useReveal } from "@/registry/fujin/lib/liquid-button-group/use-reveal"
import { useGel } from "@/registry/fujin/lib/liquid-button/use-liquid"
import { cn } from "@/registry/fujin/lib/utils"

/* `--rest` and `--open`: the room beside an icon alone, and beside a word. */
const SIZES = {
  sm: "p-0.5 [--h:1.75rem] [--open:12px] [--gap:6px] [--rest:7px] text-[13px] [&_svg]:size-3.5",
  md: "p-1 [--h:2rem] [--open:14px] [--gap:8px] [--rest:8px] text-sm [&_svg]:size-4",
  lg: "p-1 [--h:2.5rem] [--open:18px] [--gap:8px] [--rest:11px] text-[15px] [&_svg]:size-4.5",
}

const LAYER = "pointer-events-none absolute inset-0 rounded-[inherit]"

/** Glass that carries the group's own `bg-*` colour, lit along its edge. */
function TintedGlass() {
  return (
    <span
      aria-hidden
      data-gel-skin=""
      data-slot="liquid-button-group-glass"
      className={cn(
        LAYER,
        "-z-10 bg-inherit shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_10px_24px_-10px_rgb(0_0_0/0.35),0_2px_6px_-2px_rgb(0_0_0/0.18)]"
      )}
    >
      <span
        style={{ opacity: "var(--gel-light, 0)" }}
        className={cn(
          LAYER,
          "bg-[radial-gradient(circle_at_var(--gel-x,50%)_var(--gel-y,50%),color-mix(in_oklab,currentcolor_20%,transparent),transparent_70%)]"
        )}
      />
      <span
        className={cn(
          LAYER,
          "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2),inset_0_0_7px_1px_rgb(255_255_255/0.32),inset_0_-3px_8px_-2px_rgb(255_255_255/0.28)]"
        )}
      />
    </span>
  )
}

/* Whether a toolbar is around: a group in one is a group of that toolbar. */
const InToolbar = React.createContext(false)

type WithClass<Props> = Omit<Props, "className"> & { className?: string }

type LiquidToolbarProps = WithClass<ToolbarPrimitive.Root.Props>

/** Lays several groups out as one toolbar. It draws no glass of its own. */
function LiquidToolbar({ className, ...props }: LiquidToolbarProps) {
  return (
    <InToolbar value>
      <ToolbarPrimitive.Root
        data-slot="liquid-toolbar"
        className={cn("flex w-fit items-center gap-2", className)}
        {...props}
      />
    </InToolbar>
  )
}

type LiquidButtonGroupProps = WithClass<ToolbarPrimitive.Root.Props> & {
  /** 32, 40 or 48px tall. */
  size?: keyof typeof SIZES
  /** `tinted` is white, or your own `bg-*`. `clear` bends the page behind it. */
  material?: "tinted" | "clear"
}

/** Related actions in one body of glass: point at one and all of it swells. */
function LiquidButtonGroup({
  size = "md",
  material = "tinted",
  className,
  children,
  ...props
}: LiquidButtonGroupProps) {
  const gelRef = useGel<HTMLDivElement>(true)
  const Part = React.useContext(InToolbar) ? ToolbarPrimitive.Group : ToolbarPrimitive.Root
  return (
    <Part
      ref={gelRef}
      data-slot="liquid-button-group"
      data-liquid-source=""
      className={cn(
        "relative isolate inline-flex w-fit shrink-0 rounded-full font-semibold select-none",
        // It turns into a menu opened from it, and is back once that has closed.
        "transition-opacity delay-220 duration-0 has-data-popup-open:opacity-0 has-data-popup-open:delay-0",
        SIZES[size],
        material === "clear" ? "text-foreground" : "bg-white text-neutral-950",
        className,
        // Its colour is painted by the glass, which swells, not by its own box.
        "bg-clip-text"
      )}
      {...props}
    >
      {material === "clear" ? <LiquidGlass /> : <TintedGlass />}
      {children}
    </Part>
  )
}

const REVEAL =
  "duration-320 ease-[cubic-bezier(0.45,0,0.25,1)] motion-reduce:transition-none"

type LiquidButtonGroupItemProps = WithClass<ToolbarPrimitive.Button.Props> & {
  /**
   * The word of an item that is an icon. It names the button and comes in
   * beside the icon under the pointer or the keyboard's focus.
   * `[--liquid-open:1]` on the item keeps it shown.
   */
  reveal?: string
}

/** A plain button: the glass answers for the whole group. */
function LiquidButtonGroupItem({
  reveal,
  className,
  children,
  ...props
}: LiquidButtonGroupItemProps) {
  const { word, touch } = useReveal()
  const base =
    "inline-flex h-(--h) min-w-(--h) cursor-pointer touch-manipulation items-center justify-center rounded-full whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-50 data-disabled:opacity-50 [&_svg]:shrink-0"

  if (!reveal) {
    return (
      <ToolbarPrimitive.Button
        data-slot="liquid-button-group-item"
        className={cn(base, "gap-(--gap) px-(--open)", className)}
        {...props}
      >
        {children}
      </ToolbarPrimitive.Button>
    )
  }
  return (
    <ToolbarPrimitive.Button
      data-slot="liquid-button-group-item"
      aria-label={reveal}
      className={cn(
        base,
        "px-[calc(var(--rest)+var(--liquid-open,0)*(var(--open)-var(--rest)))] transition-[padding]",
        "hover:[--liquid-open:1] focus-visible:[--liquid-open:1] data-touched:[--liquid-open:1]",
        REVEAL,
        className
      )}
      {...touch}
      {...props}
    >
      {children}
      <span
        aria-hidden
        // Until the word has been measured, its letters are counted.
        style={{ maxWidth: `calc(var(--liquid-open, 0) * var(--word, ${reveal.length + 1}ch))` }}
        className={cn(
          "ml-[calc(var(--liquid-open,0)*var(--gap))] overflow-hidden opacity-(--liquid-open,0) blur-[calc((1-var(--liquid-open,0))*4px)] transition-[max-width,margin,opacity,filter]",
          REVEAL
        )}
      >
        <span ref={word} className="inline-block align-top">
          {reveal}
        </span>
      </span>
    </ToolbarPrimitive.Button>
  )
}

export { LiquidButtonGroup, LiquidButtonGroupItem, LiquidToolbar }
export type { LiquidButtonGroupItemProps, LiquidButtonGroupProps, LiquidToolbarProps }
