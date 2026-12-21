"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"

import { BentGlass } from "@/registry/fujin/animated/liquid-button/bent-glass"
import {
  SourceContext,
  useMenuSource,
  useSource,
} from "@/registry/fujin/lib/liquid-button-group/use-source"
import { cn } from "@/registry/fujin/lib/utils"

type WithClass<Props> = Omit<Props, "className"> & { className?: string }

/* Px between the button and the menu its glass flows into. */
const GAP = 8

/* The edge that leads: thrown past the mark, then back. */
const REACH =
  "linear(0,0.044,0.154,0.3,0.46,0.615,0.755,0.872,0.964,1.03,1.074,1.098,1.107,1.104,1.093,1.078,1.061,1.044,1.029,1.016,1.006,0.998,0.993,0.99,0.989,0.989,0.99,0.991,0.993,0.995,1)"
/* Its size along the way: quick, no bounce. */
const SIZE =
  "linear(0,0.076,0.228,0.392,0.539,0.659,0.753,0.823,0.875,0.913,0.94,0.958,0.971,0.981,0.987,0.991,1)"
/* Its size across the way: slower, a little past. */
const ACROSS =
  "linear(0,0.034,0.121,0.239,0.37,0.504,0.629,0.741,0.836,0.913,0.973,1.016,1.046,1.063,1.072,1.073,1.069,1.062,1.053,1.043,1.033,1.024,1.017,1.01,1.005,1.001,0.998,0.996,1)"

const CURVES = {
  "--reach": REACH,
  "--size": SIZE,
  "--across": ACROSS,
} as React.CSSProperties

/* On the way back it all runs as one, without a bounce. */
const BACK =
  "motion-reduce:transition-none group-data-ending-style/menu:[transition-duration:260ms] group-data-ending-style/menu:[transition-timing-function:cubic-bezier(0.32,0.72,0,1)]"

const LAYER = "pointer-events-none absolute inset-0 rounded-[inherit]"

type LiquidMenuProps = MenuPrimitive.Root.Props

/** A menu that the glass of its button grows into. */
function LiquidMenu(props: LiquidMenuProps) {
  return (
    <SourceContext value={useSource()}>
      <MenuPrimitive.Root {...props} />
    </SourceContext>
  )
}

/** Give it to an item: `<LiquidButtonGroupItem render={<LiquidMenuTrigger />}>`. */
function LiquidMenuTrigger({ ref, ...props }: MenuPrimitive.Trigger.Props) {
  const { trigger } = useMenuSource()
  return (
    <MenuPrimitive.Trigger
      ref={React.useCallback(
        (node: HTMLButtonElement | null) => {
          trigger(node)
          if (typeof ref === "function") return ref(node)
          if (ref) ref.current = node
        },
        [trigger, ref]
      )}
      {...props}
    />
  )
}

/** The glass: it starts as the button and is thrown to where the menu lies. */
function MenuGlass() {
  return (
    <span
      aria-hidden
      data-slot="liquid-menu-glass"
      style={CURVES}
      className={cn(
        "pointer-events-none absolute -z-10 h-full w-full rounded-[inherit]",
        "[transition:width_650ms_var(--across),height_380ms_var(--size),top_650ms_var(--reach),bottom_650ms_var(--reach)]",
        "group-data-[side=bottom]/menu:bottom-0 group-data-[side=top]/menu:top-0",
        "group-data-[align=start]/menu:left-0 group-data-[align=end]/menu:right-0 group-data-[align=center]/menu:left-1/2 group-data-[align=center]/menu:-translate-x-1/2",
        "group-data-[side=bottom]/menu:group-data-starting-style/menu:bottom-[calc(100%+8px)] group-data-[side=bottom]/menu:group-data-ending-style/menu:bottom-[calc(100%+8px)]",
        "group-data-[side=top]/menu:group-data-starting-style/menu:top-[calc(100%+8px)] group-data-[side=top]/menu:group-data-ending-style/menu:top-[calc(100%+8px)]",
        "group-data-starting-style/menu:h-(--anchor-height) group-data-starting-style/menu:w-(--anchor-width)",
        "group-data-ending-style/menu:h-(--anchor-height) group-data-ending-style/menu:w-(--anchor-width)",
        "shadow-[0_0_0_0.5px_rgb(0_0_0/0.1),0_24px_48px_-16px_rgb(0_0_0/0.35),0_4px_12px_-4px_rgb(0_0_0/0.15)]",
        BACK
      )}
    >
      <BentGlass
        filter="blur(12px) saturate(1.6)"
        frost="blur(16px) saturate(1.6)"
      />
      {/* From the button's own colour to the menu's. */}
      <span
        className={cn(
          LAYER,
          "bg-popover/75 transition-[background-color] duration-400 group-data-ending-style/menu:bg-(--from) group-data-starting-style/menu:bg-(--from)",
          BACK
        )}
      />
      <span
        className={cn(
          LAYER,
          "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.3),inset_0_0_8px_1px_rgb(255_255_255/0.25)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14),inset_0_0_8px_1px_rgb(255_255_255/0.08)]"
        )}
      />
    </span>
  )
}

type LiquidMenuContentProps = WithClass<MenuPrimitive.Popup.Props> &
  Pick<MenuPrimitive.Positioner.Props, "align"> & {
    /** It flips to the other side when there is no room. */
    side?: "top" | "bottom"
  }

function LiquidMenuContent({
  side = "bottom",
  align = "start",
  className,
  children,
  ...props
}: LiquidMenuContentProps) {
  const { find } = useMenuSource()
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        anchor={find}
        side={side}
        align={align}
        sideOffset={GAP}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          ref={React.useCallback(
            (node: HTMLDivElement | null) => {
              const source = find()
              if (node && source) {
                node.style.setProperty("--from", getComputedStyle(source).backgroundColor)
              }
            },
            [find]
          )}
          data-slot="liquid-menu-content"
          // The small scale keeps it mounted while its glass flows back.
          className={cn(
            "group/menu relative isolate rounded-3xl text-popover-foreground outline-none transition-[scale] duration-260 data-ending-style:scale-[0.99] motion-reduce:transition-none",
            className
          )}
          {...props}
        >
          <MenuGlass />
          {/* The items hang on the edge that leads, so they swing with the glass,
              and come into focus a little larger than they are. */}
          <div
            style={CURVES}
            className={cn(
              "max-h-(--available-height) min-w-44 overflow-y-auto rounded-[inherit] p-1.5",
              "[transition:opacity_260ms_90ms,filter_260ms_90ms,scale_520ms_cubic-bezier(0.22,1,0.36,1),translate_650ms_var(--reach)] motion-reduce:transition-none",
              "group-data-starting-style/menu:scale-107 group-data-starting-style/menu:opacity-0 group-data-starting-style/menu:blur-[6px]",
              "group-data-[side=bottom]/menu:group-data-starting-style/menu:-translate-y-full group-data-[side=top]/menu:group-data-starting-style/menu:translate-y-full",
              "group-data-ending-style/menu:opacity-0 group-data-ending-style/menu:blur-[6px] group-data-ending-style/menu:[transition:opacity_100ms,filter_100ms]"
            )}
          >
            {children}
          </div>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

type LiquidMenuItemProps = WithClass<MenuPrimitive.Item.Props> & {
  /** Red, for actions that can't be undone. */
  destructive?: boolean
}

function LiquidMenuItem({ destructive, className, ...props }: LiquidMenuItemProps) {
  return (
    <MenuPrimitive.Item
      data-slot="liquid-menu-item"
      className={cn(
        "relative flex min-h-10 cursor-pointer items-center gap-3 rounded-[1.125rem] px-3.5 text-[15px] outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-foreground/8 [&_svg]:size-4.5 [&_svg]:shrink-0",
        destructive && "text-destructive data-highlighted:bg-destructive/12",
        className
      )}
      {...props}
    />
  )
}

function LiquidMenuSeparator({ className, ...props }: WithClass<MenuPrimitive.Separator.Props>) {
  return (
    <MenuPrimitive.Separator
      data-slot="liquid-menu-separator"
      className={cn("mx-3.5 my-1.5 h-px bg-foreground/12", className)}
      {...props}
    />
  )
}

export {
  LiquidMenu,
  LiquidMenuContent,
  LiquidMenuItem,
  LiquidMenuSeparator,
  LiquidMenuTrigger,
}
export type { LiquidMenuContentProps, LiquidMenuItemProps, LiquidMenuProps }
