"use client"

import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { useGlass } from "@/registry/fujin/lib/glass-button/use-glass"
import { useGlassLens } from "@/registry/fujin/lib/glass-controls/use-glass-lens"
import { useLensFilter } from "@/registry/fujin/lib/glass-controls/use-lens-filter"
import { cn } from "@/registry/fujin/lib/utils"

/* Keeps one colour channel, so each can bend by its own amount. */
const CHANNELS = [
  "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
  "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
]

/* The frosted bed a control sits on. */
const GLASS_BED =
  "pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-background/55 shadow-[inset_0_0_0_1px_color-mix(in_oklab,white_22%,transparent),0_8px_24px_-12px_color-mix(in_oklab,black_35%,transparent)] backdrop-blur-xl backdrop-saturate-150"

/**
 * What a lens is made of: the bent backdrop, a breath of light, and a rim
 * lit from the top left and, fainter, the bottom right.
 */
function LensLayers({
  filterRef,
  filterId,
  live,
}: Pick<ReturnType<typeof useLensFilter>, "filterRef" | "filterId" | "live">) {
  return (
    <>
      {live ? (
        <svg aria-hidden className="pointer-events-none absolute size-0">
          <filter
            ref={filterRef}
            id={filterId}
            x="0"
            y="0"
            width="100%"
            height="100%"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage x="0" y="0" preserveAspectRatio="none" result="map" />
            {CHANNELS.map((matrix, i) => (
              <React.Fragment key={matrix}>
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="map"
                  xChannelSelector="R"
                  yChannelSelector="G"
                />
                <feColorMatrix values={matrix} result={`channel${i}`} />
              </React.Fragment>
            ))}
            <feBlend mode="screen" in="channel0" in2="channel1" result="warm" />
            <feBlend mode="screen" in="warm" in2="channel2" />
          </filter>
        </svg>
      ) : null}
      <span
        aria-hidden
        data-slot="glass-lens-backdrop"
        style={{
          backdropFilter: `${live ? `url(#${filterId}) ` : ""}saturate(1.2) brightness(1.03)`,
        }}
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
      />
      <span
        aria-hidden
        data-slot="glass-lens-rim"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit]",
          "bg-[linear-gradient(135deg,color-mix(in_oklab,white_14%,transparent),transparent_45%,color-mix(in_oklab,white_6%,transparent))]",
          "shadow-[inset_1px_1px_1px_0_color-mix(in_oklab,white_85%,transparent),inset_-1px_-1px_1px_0_color-mix(in_oklab,white_55%,transparent),inset_0_0_10px_0_color-mix(in_oklab,black_9%,transparent),0_0_0_0.5px_color-mix(in_oklab,black_14%,transparent),0_5px_16px_-3px_color-mix(in_oklab,black_28%,transparent)]"
        )}
      />
    </>
  )
}

type GlassSegmentedOption<Value extends string = string> = {
  value: Value
  label: React.ReactNode
  disabled?: boolean
}

type GlassSegmentedProps<Value extends string = string> = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  options: GlassSegmentedOption<Value>[]
  value?: Value
  /** Defaults to the first option. */
  defaultValue?: Value
  onValueChange?: (value: Value) => void
  /** Form field name. */
  name?: string
  disabled?: boolean
  /** How hard the lens bends what is under it; 0 turns it off. */
  refraction?: number
}

/**
 * A segmented switch with a glass lens on the chosen option. Tap an option,
 * drag the lens to it, or use the arrow keys: it is a radio group.
 */
function GlassSegmented<Value extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  disabled,
  refraction = 1,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: GlassSegmentedProps<Value>) {
  const [inner, setInner] = React.useState(defaultValue ?? options[0]?.value)
  const chosen = value ?? inner
  const { ref: lensRef, ...lens } = useLensFilter<HTMLSpanElement>(refraction)

  const choose = (next: Value) => {
    if (next === chosen) return
    setInner(next)
    onValueChange?.(next)
  }
  const { trackRef, wake } = useGlassLens<HTMLDivElement, HTMLSpanElement>(lensRef, {
    fit: true,
    onDrop: (index) => {
      const option = options[index]
      if (option && !option.disabled) choose(option.value)
    },
  })
  React.useEffect(() => wake(), [chosen, wake])

  return (
    <div
      data-slot="glass-segmented"
      className={cn("relative isolate inline-flex rounded-full p-1 text-foreground", className)}
      {...props}
    >
      <span aria-hidden data-slot="glass-segmented-bed" className={GLASS_BED} />
      <RadioGroupPrimitive
        ref={trackRef}
        value={chosen}
        onValueChange={(next) => choose(next as Value)}
        name={name}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        data-slot="glass-segmented-track"
        className="group/lens relative grid w-full touch-pan-y auto-cols-fr grid-flow-col select-none data-disabled:opacity-50"
      >
        {options.map((option) => (
          <RadioPrimitive.Root
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            data-lens-stop=""
            data-slot="glass-segmented-option"
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold whitespace-nowrap outline-none data-disabled:cursor-not-allowed data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0"
          >
            {option.label}
          </RadioPrimitive.Root>
        ))}
        <span
          ref={lensRef}
          aria-hidden
          data-slot="glass-segmented-lens"
          className="pointer-events-none invisible absolute inset-y-0 left-0 rounded-full outline-offset-2 outline-ring group-has-focus-visible/lens:outline-2"
        >
          <LensLayers {...lens} />
        </span>
      </RadioGroupPrimitive>
    </div>
  )
}

type GlassSliderProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Form field name. */
  name?: string
  disabled?: boolean
  /** A dot under every step. Best with up to about ten steps. */
  ticks?: boolean
  /** Icons at the low and high ends. */
  startIcon?: React.ReactNode
  endIcon?: React.ReactNode
  /** The value as words, e.g. `(v) => sizes[v]`. */
  getValueText?: (value: number) => string
  /** How hard the lens bends what is under it; 0 turns it off. */
  refraction?: number
}

/**
 * A slider on a frosted bar whose thumb is a glass lens: the line, the dots
 * and the icons bend as it passes over them. A native range input inside.
 */
function GlassSlider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  name,
  disabled,
  ticks = (max - min) / step <= 10,
  startIcon,
  endIcon,
  getValueText,
  refraction = 1,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  ...props
}: GlassSliderProps) {
  const { ref: lensRef, ...lens } = useLensFilter<HTMLSpanElement>(refraction)
  const { trackRef, wake } = useGlassLens<HTMLDivElement, HTMLSpanElement>(lensRef, {
    follow: 0.35,
  })
  React.useEffect(() => wake(), [value, wake])
  const stops = ticks ? Math.floor((max - min) / step) + 1 : 0

  return (
    <div
      data-slot="glass-slider"
      className={cn(
        "relative isolate flex h-14 w-full items-center gap-5 rounded-full px-5 text-foreground [&_svg]:size-5 [&_svg]:shrink-0",
        className
      )}
      {...props}
    >
      <span aria-hidden data-slot="glass-slider-bed" className={GLASS_BED} />
      {startIcon ? (
        <span aria-hidden className="text-muted-foreground">
          {startIcon}
        </span>
      ) : null}
      <SliderPrimitive.Root
        value={value}
        defaultValue={defaultValue ?? min}
        onValueChange={(next) => {
          wake()
          onValueChange?.(next as number)
        }}
        min={min}
        max={max}
        step={step}
        name={name}
        disabled={disabled}
        className="min-w-0 grow data-disabled:opacity-50"
      >
        <SliderPrimitive.Control
          ref={trackRef}
          data-slot="glass-slider-track"
          className="group/lens relative flex h-11 w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed"
        >
          {/* The line runs on past the end stops, towards the icons. */}
          <span
            aria-hidden
            className="absolute -inset-x-3 h-[3px] rounded-full bg-foreground/18"
          />
          <SliderPrimitive.Track className="relative h-[3px] w-full">
            {Array.from({ length: stops }, (_, i) => (
              <span
                key={i}
                aria-hidden
                data-slot="glass-slider-tick"
                style={{ insetInlineStart: `${(i / Math.max(1, stops - 1)) * 100}%` }}
                className="absolute top-2 size-[3px] -translate-x-1/2 rounded-full bg-foreground/40 rtl:translate-x-1/2"
              />
            ))}
            <SliderPrimitive.Thumb
              data-lens-stop=""
              data-slot="glass-slider-thumb"
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledby}
              getAriaValueText={
                getValueText ? (_, current) => getValueText(current) : undefined
              }
              className="size-11 rounded-full outline-none"
            />
          </SliderPrimitive.Track>
          <span
            ref={lensRef}
            aria-hidden
            data-slot="glass-slider-lens"
            className="pointer-events-none invisible absolute inset-y-0 left-0 my-auto h-10 w-15 rounded-full outline-offset-2 outline-ring group-has-focus-visible/lens:outline-2"
          >
            <LensLayers {...lens} />
          </span>
        </SliderPrimitive.Control>
      </SliderPrimitive.Root>
      {endIcon ? (
        <span aria-hidden className="text-muted-foreground">
          {endIcon}
        </span>
      ) : null}
    </div>
  )
}

type GlassIconButtonProps = Omit<ButtonPrimitive.Props, "className"> & {
  /** Names the button: an icon alone says nothing to a screen reader. */
  "aria-label": string
  size?: "sm" | "md" | "lg"
  /** How hard it bends what is behind it; 0 turns it off. */
  refraction?: number
  className?: string
}

const ICON_SIZES = {
  sm: "size-10 [&_svg]:size-4",
  md: "size-13 [&_svg]:size-5",
  lg: "size-16 [&_svg]:size-6",
}

/**
 * A round, nearly clear lens to float over content: text and pictures bend
 * at its rim as they scroll by. It swells and leans after a held finger.
 */
function GlassIconButton({
  size = "md",
  refraction = 1,
  className,
  children,
  ...props
}: GlassIconButtonProps) {
  // Press physics only: the lens draws its own backdrop.
  const { ref: pressRef } = useGlass<HTMLButtonElement>({ variant: "liquid", refraction: 0 })
  const { ref: lensRef, ...lens } = useLensFilter<HTMLSpanElement>(refraction)

  return (
    <ButtonPrimitive
      ref={pressRef}
      data-slot="glass-icon-button"
      className={cn(
        "relative isolate inline-flex shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-foreground select-none",
        "transition-[translate] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
        ICON_SIZES[size],
        className
      )}
      {...props}
    >
      <span
        ref={lensRef}
        aria-hidden
        data-slot="glass-icon-button-lens"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
      >
        <LensLayers {...lens} />
        {/* Hushes what is right behind the icon, so it stays readable. */}
        <span className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle,color-mix(in_oklab,var(--background)_60%,transparent)_18%,transparent_62%)]" />
      </span>
      <span className="z-1 inline-flex">{children}</span>
    </ButtonPrimitive>
  )
}

export { GLASS_BED, GlassIconButton, GlassSegmented, GlassSlider, LensLayers }
export type {
  GlassIconButtonProps,
  GlassSegmentedOption,
  GlassSegmentedProps,
  GlassSliderProps,
}
