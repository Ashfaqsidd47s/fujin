"use client"

import * as React from "react"
import Link from "next/link"
import { CheckIcon, CopyIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Constellation } from "@/registry/fujin/animated/constellation/constellation"
import { CursorSpotlight } from "@/registry/fujin/animated/cursor-spotlight/cursor-spotlight"
import { CursorTrail } from "@/registry/fujin/animated/cursor-trail/cursor-trail"
import { FluidCursor } from "@/registry/fujin/animated/fluid-cursor/fluid-cursor"
import { MagneticButton } from "@/registry/fujin/animated/magnetic-button/magnetic-button"
import { MagneticDotGrid } from "@/registry/fujin/animated/magnetic-dot-grid/magnetic-dot-grid"
import { ParticleRepulsion } from "@/registry/fujin/animated/particle-repulsion/particle-repulsion"
import { RippleCursor } from "@/registry/fujin/animated/ripple-cursor/ripple-cursor"
import { TiltCard } from "@/registry/fujin/animated/tilt-card/tilt-card"
import { Button } from "@/registry/fujin/ui/button"
import { Label } from "@/registry/fujin/ui/label"
import { NativeSelect, NativeSelectOption } from "@/registry/fujin/ui/native-select"
import { Slider } from "@/registry/fujin/ui/slider"
import { Switch } from "@/registry/fujin/ui/switch"

/*
 * The docs showcase for the nine cursor effects: each one live, with its
 * own enable switch, intensity, speed, colour and background, and an
 * install command and usage snippet that follow the settings.
 */

type Settings = {
  enabled: boolean
  intensity: number
  speed: number
  color: string
  surface: Surface
}

type Surface = "background" | "card" | "muted" | "dark"

const COLORS = [
  { label: "Foreground", value: "var(--foreground)" },
  { label: "Primary", value: "var(--primary)" },
  { label: "Muted", value: "var(--muted-foreground)" },
  { label: "Success", value: "var(--success)" },
  { label: "Warning", value: "var(--warning)" },
]

const SURFACES: { label: string; value: Surface; className: string }[] = [
  { label: "Background", value: "background", className: "bg-background" },
  { label: "Card", value: "card", className: "bg-card" },
  { label: "Muted", value: "muted", className: "bg-muted" },
  { label: "Dark", value: "dark", className: "dark bg-background text-foreground" },
]

type Effect = {
  name: string
  title: string
  description: string
  /** Which settings it takes. */
  uses: { speed: boolean; color: boolean }
  render: (s: Settings) => React.ReactNode
  usage: (s: Settings) => string
}

const round = (n: number) => Math.round(n * 100) / 100

/** The props a layer effect takes from the settings. */
const fx = ({ enabled, intensity, speed, color }: Settings) => ({ enabled, intensity, speed, color })

/** Only the props that differ from the defaults. */
function attrs(s: Settings, uses: Effect["uses"], extra: Record<string, string | number> = {}) {
  const out: string[] = []
  if (uses.color && s.color !== "var(--foreground)") out.push(`color="${s.color}"`)
  if (round(s.intensity) !== 1) out.push(`intensity={${round(s.intensity)}}`)
  if (uses.speed && round(s.speed) !== 1) out.push(`speed={${round(s.speed)}}`)
  for (const [key, value] of Object.entries(extra)) {
    out.push(typeof value === "number" ? `${key}={${value}}` : `${key}="${value}"`)
  }
  return out.length ? " " + out.join(" ") : ""
}

const layer = (tag: string) => (s: Settings, uses: Effect["uses"]) =>
  `<section className="relative isolate">\n  <${tag}${attrs(s, uses)} />\n  {/* your content */}\n</section>`

const LAYER = { speed: true, color: true }

const EFFECTS: Effect[] = [
  {
    name: "particle-repulsion",
    title: "Particle Repulsion",
    description: "Dots part around the cursor and spring home with a soft wake.",
    uses: LAYER,
    render: (s) => <ParticleRepulsion {...fx(s)} />,
    usage: (s) => layer("ParticleRepulsion")(s, LAYER),
  },
  {
    name: "constellation",
    title: "Constellation",
    description: "Points link with hairlines; links reach further near the cursor.",
    uses: LAYER,
    render: (s) => <Constellation {...fx(s)} />,
    usage: (s) => layer("Constellation")(s, LAYER),
  },
  {
    name: "cursor-trail",
    title: "Cursor Trail",
    description: "A tapered ribbon with a soft glow, shedding sparks when fast.",
    uses: LAYER,
    render: (s) => <CursorTrail {...fx(s)} />,
    usage: (s) => layer("CursorTrail")(s, LAYER),
  },
  {
    name: "cursor-spotlight",
    title: "Cursor Spotlight",
    description: "A soft, trailing light that reveals the detail beneath it.",
    uses: { speed: true, color: true },
    render: (s) => (
      <CursorSpotlight
        enabled={s.enabled}
        intensity={s.intensity}
        color={s.color}
        stiffness={160 * s.speed}
      />
    ),
    usage: (s) => layer("CursorSpotlight")(s, { speed: false, color: true }),
  },
  {
    name: "magnetic-dot-grid",
    title: "Magnetic Dot Grid",
    description: "An even grid that leans toward the cursor and swells around it.",
    uses: LAYER,
    render: (s) => <MagneticDotGrid {...fx(s)} />,
    usage: (s) => layer("MagneticDotGrid")(s, LAYER),
  },
  {
    name: "fluid-cursor",
    title: "Fluid Cursor",
    description: "A GPU fluid simulation: stir the ink with your cursor.",
    uses: LAYER,
    render: (s) => <FluidCursor {...fx(s)} />,
    usage: (s) => layer("FluidCursor")(s, LAYER),
  },
  {
    name: "ripple-cursor",
    title: "Ripple Cursor",
    description: "Water over a fine grid: skim it, or click to drop a stone.",
    uses: LAYER,
    render: (s) => <RippleCursor {...fx(s)} />,
    usage: (s) => layer("RippleCursor")(s, LAYER),
  },
  {
    name: "magnetic-button",
    title: "Magnetic Button",
    description: "Buttons lean toward the cursor and bounce back; labels lean further.",
    uses: { speed: false, color: false },
    render: (s) => (
      <div className="flex items-center gap-4">
        <MagneticButton enabled={s.enabled} strength={0.35 * s.intensity} size="lg">
          Get started
        </MagneticButton>
        <MagneticButton enabled={s.enabled} strength={0.25 * s.intensity} size="lg" variant="outline">
          Learn more
        </MagneticButton>
      </div>
    ),
    usage: (s) =>
      `<MagneticButton${round(s.intensity) !== 1 ? ` strength={${round(0.35 * s.intensity)}}` : ""} size="lg">\n  Get started\n</MagneticButton>`,
  },
  {
    name: "tilt-card",
    title: "Tilt Card",
    description: "A card turns toward the cursor in 3D, with glare and floating content.",
    uses: { speed: false, color: false },
    render: (s) => (
      <TiltCard enabled={s.enabled} maxTilt={8 * s.intensity} wrapperClassName="w-64" className="p-5">
        <p data-depth="30" className="text-sm font-medium">Fujin</p>
        <p data-depth="50" className="mt-6 font-serif text-4xl tracking-tight">$0</p>
        <p data-depth="15" className="mt-1 text-xs text-muted-foreground">Every component, forever.</p>
      </TiltCard>
    ),
    usage: (s) =>
      `<TiltCard${round(s.intensity) !== 1 ? ` maxTilt={${round(8 * s.intensity)}}` : ""} className="p-6">\n  <h3 data-depth="40">Floats above the card</h3>\n</TiltCard>`,
  },
]

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? "Copied" : label}
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => setCopied(true))
      }}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}

function Snippet({ code, label }: { code: string; label: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3">
      <pre className="min-w-0 flex-1 overflow-x-auto text-xs leading-relaxed">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} label={label} />
    </div>
  )
}

function EffectCard({ effect }: { effect: Effect }) {
  const id = React.useId()
  const [settings, setSettings] = React.useState<Settings>({
    enabled: true,
    intensity: 1,
    speed: 1,
    color: "var(--foreground)",
    surface: "background",
  })
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }))
  const surface = SURFACES.find((s) => s.value === settings.surface)!
  const install = `npx shadcn@latest add @fujin/${effect.name}`

  return (
    <article id={effect.name} className="not-prose scroll-mt-24 overflow-hidden rounded-xl border bg-card">
      <header className="flex items-start justify-between gap-4 p-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight">
            <Link href={`/docs/animated/cursor/${effect.name}`} className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
              {effect.title}
            </Link>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{effect.description}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Label htmlFor={`${id}-on`} className="text-xs text-muted-foreground">
            Enabled
          </Label>
          <Switch
            id={`${id}-on`}
            checked={settings.enabled}
            onCheckedChange={(checked) => set("enabled", checked)}
          />
        </div>
      </header>

      <div
        className={cn(
          "relative isolate flex h-72 items-center justify-center overflow-hidden border-y",
          surface.className
        )}
      >
        {effect.render(settings)}
        {!settings.enabled && (
          <p className="text-sm text-muted-foreground">Turned off</p>
        )}
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label className="text-xs text-muted-foreground">Intensity · {round(settings.intensity)}</Label>
          <Slider
            aria-label="Intensity"
            min={0}
            max={2}
            step={0.05}
            value={settings.intensity}
            onValueChange={(value) => set("intensity", value as number)}
          />
        </div>
        <div className="grid gap-2">
          <Label className={cn("text-xs text-muted-foreground", !effect.uses.speed && "opacity-50")}>
            Speed · {effect.uses.speed ? round(settings.speed) : "n/a"}
          </Label>
          <Slider
            aria-label="Speed"
            min={0}
            max={3}
            step={0.05}
            disabled={!effect.uses.speed}
            value={settings.speed}
            onValueChange={(value) => set("speed", value as number)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-color`} className={cn("text-xs text-muted-foreground", !effect.uses.color && "opacity-50")}>
            Colour
          </Label>
          <NativeSelect
            id={`${id}-color`}
            disabled={!effect.uses.color}
            value={settings.color}
            onChange={(event) => set("color", event.target.value)}
          >
            {COLORS.map((c) => (
              <NativeSelectOption key={c.value} value={c.value}>
                {c.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-surface`} className="text-xs text-muted-foreground">
            Background
          </Label>
          <NativeSelect
            id={`${id}-surface`}
            value={settings.surface}
            onChange={(event) => set("surface", event.target.value as Surface)}
          >
            {SURFACES.map((s) => (
              <NativeSelectOption key={s.value} value={s.value}>
                {s.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className="grid gap-2 px-5 pb-5">
        <Snippet code={install} label="Copy install command" />
        <Snippet code={effect.usage(settings)} label="Copy usage" />
      </div>
    </article>
  )
}

export function CursorShowcase() {
  return (
    <div className="grid gap-8">
      {EFFECTS.map((effect) => (
        <EffectCard key={effect.name} effect={effect} />
      ))}
    </div>
  )
}
