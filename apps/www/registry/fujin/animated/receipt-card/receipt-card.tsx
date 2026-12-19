"use client"

import * as React from "react"
import { ArrowDownIcon } from "lucide-react"

import {
  CHAIN_REST_BEADS,
  CHAIN_REST_PULL,
  CHAIN_REST_STRING,
} from "@/registry/fujin/lib/receipt-card/bead-chain"
import {
  useReceiptCard,
  type UseReceiptCardOptions,
} from "@/registry/fujin/lib/receipt-card/use-receipt-card"
import { cn } from "@/registry/fujin/lib/utils"

export type ReceiptCardItem = {
  label: React.ReactNode
  amount: React.ReactNode
}

export type ReceiptCardLabels = {
  /** Text on the pull. */
  pull: string
  /** Text on the pull once dragged far enough. */
  release: string
  /** Accessible name of the pull. Keep the `pull` text in it (WCAG 2.5.3). */
  action: string
}

const defaultLabels: ReceiptCardLabels = {
  pull: "Pull",
  release: "Let go",
  action: "Pull the chain to see behind the receipt",
}

type ReceiptCardProps = Omit<React.ComponentProps<"div">, "title"> &
  UseReceiptCardOptions & {
    /** Shop name at the top. */
    title?: React.ReactNode
    /** Shown before the title, e.g. a logo. */
    icon?: React.ReactNode
    /** The small line under the title. */
    description?: React.ReactNode
    items: ReceiptCardItem[]
    totalLabel?: React.ReactNode
    total: React.ReactNode
    /** Small print under the total. */
    note?: React.ReactNode
    /** Stamped over the total once printed. `null` for none. */
    stamp?: React.ReactNode | null
    /** What the receipt covers, shown when it is rolled up. */
    behind?: React.ReactNode
    labels?: Partial<ReceiptCardLabels>
  }

/** The torn, zigzag bottom edge. */
const TORN_EDGE: React.CSSProperties = {
  mask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%",
}
/** Follows `--tx`/`--ty` from the tilt. */
const TILT: React.CSSProperties = {
  transform:
    "rotateX(calc(var(--ty, 0) * -6deg)) rotateY(calc(var(--tx, 0) * 8deg))",
}

export function ReceiptCard({
  title,
  icon,
  description,
  items,
  totalLabel = "Total",
  total,
  note,
  stamp = null,
  behind,
  labels: labelsProp,
  open: openProp,
  defaultOpen,
  onOpenChange,
  print,
  tilt,
  notice,
  className,
  ...props
}: ReceiptCardProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const behindId = React.useId()
  const { rootRef, beadsRef, wheelRef, pullRef, ...receipt } = useReceiptCard(
    { open: openProp, defaultOpen, onOpenChange, print, tilt, notice }
  )

  return (
    <div
      ref={rootRef}
      data-slot="receipt-card"
      data-seen={receipt.printed || undefined}
      data-up={receipt.open || undefined}
      className={cn(
        "group/receipt relative w-full max-w-[440px] pr-6 perspective-[1200px] data-[seen]:data-[up]:[--lift:1]",
        className
      )}
      {...props}
    >
      {/* The slot the receipt prints out of, and its roller. */}
      <div
        aria-hidden="true"
        data-slot="receipt-card-slot"
        className="relative z-[2] h-5 rounded-full bg-foreground shadow-[0_5px_0_color-mix(in_oklab,var(--foreground)_25%,transparent)]"
      />
      <div
        data-slot="receipt-card-clip"
        className="relative mx-[22px] -mt-[9px] overflow-hidden pr-2.5 pb-3.5 drop-shadow-[7px_7px_0_var(--foreground)]"
        style={TILT}
      >
        <div
          id={behindId}
          data-slot="receipt-card-behind"
          inert={!receipt.open}
          className="invisible absolute inset-[0_14px_28px_4px] flex flex-col items-center justify-center gap-1 border-[2.5px] border-t-0 border-foreground bg-primary px-[22px] pt-[52px] pb-[18px] text-center text-primary-foreground group-data-[seen]/receipt:visible group-data-[seen]/receipt:[transition:visibility_0s_1.6s] group-data-[live]/receipt:transition-none"
        >
          {behind}
        </div>
        <div
          data-slot="receipt-card-paper"
          className="relative -translate-y-[102%] border-[2.5px] border-t-0 border-foreground bg-card px-[26px] pt-[30px] pb-11 font-mono text-sm text-card-foreground transition-transform duration-[1.6s] ease-[cubic-bezier(0.3,0.7,0.2,1)] group-data-[seen]/receipt:translate-y-[calc(var(--lift,0)*(34px_-_100%))] group-data-[live]/receipt:transition-none motion-reduce:transition-none"
          style={TORN_EDGE}
        >
          {title != null && (
            <p
              data-slot="receipt-card-title"
              className="flex items-center justify-center gap-2 text-lg font-extrabold tracking-[0.2em]"
            >
              {icon}
              {title}
            </p>
          )}
          {description != null && (
            <p
              data-slot="receipt-card-description"
              className="mt-1 text-center text-xs text-muted-foreground"
            >
              {description}
            </p>
          )}
          <ul
            data-slot="receipt-card-items"
            className="mt-4 flex flex-col gap-2.5 border-t-2 border-dashed border-foreground pt-4"
          >
            {items.map((item, i) => (
              <li
                key={i}
                data-slot="receipt-card-item"
                className="flex translate-y-1.5 items-baseline gap-2 opacity-0 transition-[opacity,translate] duration-400 group-data-[seen]/receipt:translate-y-0 group-data-[seen]/receipt:opacity-100 motion-reduce:transition-none"
                style={{ transitionDelay: `${0.9 + i * 0.16}s` }}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="min-w-3 flex-1 -translate-y-1 border-b-2 border-dotted border-muted-foreground/60"
                />
                <b>{item.amount}</b>
              </li>
            ))}
          </ul>
          <p
            data-slot="receipt-card-total"
            className="mt-[18px] flex justify-between border-t-2 border-dashed border-foreground pt-3 text-[21px] font-extrabold"
          >
            <span>{totalLabel}</span>
            <b>{total}</b>
          </p>
          {note != null && (
            <p
              data-slot="receipt-card-note"
              className="mt-3.5 text-center text-xs text-muted-foreground"
            >
              {note}
            </p>
          )}
          {stamp != null && (
            <span
              data-slot="receipt-card-stamp"
              className="absolute bottom-[76px] left-1/2 -translate-x-1/2 -rotate-[9deg] scale-[2.4] rounded-[10px] border-[3.5px] border-success px-3 py-1.5 text-center font-sans text-[19px] leading-none font-extrabold text-success uppercase opacity-0 [transition:opacity_0.2s_2.3s,scale_0.4s_cubic-bezier(0.3,1.6,0.5,1)_2.3s] group-data-[seen]/receipt:scale-100 group-data-[seen]/receipt:opacity-90 motion-reduce:[transition:none]"
            >
              {stamp}
            </span>
          )}
        </div>
      </div>

      {/* The chain: everything hangs from the end of the roller. */}
      <div
        data-slot="receipt-card-chain"
        className="absolute top-2.5 right-6 z-[3] size-0"
      >
        <svg
          width="1"
          height="1"
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 block overflow-visible"
        >
          <g
            ref={beadsRef}
            className="fill-none stroke-foreground [stroke-linecap:round]"
          >
            <path className="stroke-2" d={CHAIN_REST_STRING} />
            <path className="stroke-[9]" d={CHAIN_REST_BEADS} />
            <path className="stroke-card stroke-[4.5]" d={CHAIN_REST_BEADS} />
          </g>
          <g ref={wheelRef}>
            <circle
              r="15"
              className="fill-warning stroke-foreground stroke-[2.5]"
            />
            <path
              d="M0 -8.5 V8.5 M-7.4 -4.2 L7.4 4.2 M-7.4 4.2 L7.4 -4.2"
              className="fill-none stroke-foreground stroke-[2.5] [stroke-linecap:round]"
            />
          </g>
        </svg>
        <button
          ref={pullRef}
          type="button"
          data-slot="receipt-card-pull"
          data-ready={receipt.ready || undefined}
          aria-label={labels.action}
          aria-expanded={receipt.open}
          aria-controls={behindId}
          style={{ transform: CHAIN_REST_PULL }}
          className="group/pull absolute top-0 -left-6 flex h-[58px] w-12 origin-top cursor-grab touch-none flex-col items-center justify-center gap-0.5 rounded-[16px_16px_24px_24px] border-[2.5px] border-foreground bg-warning pt-1 text-[13px] leading-none font-extrabold whitespace-nowrap text-warning-foreground shadow-[3px_3px_0_var(--foreground)] transition-colors select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] before:absolute before:-top-[9px] before:left-1/2 before:-ml-[7px] before:size-3.5 before:rounded-full before:border-[2.5px] before:border-foreground before:bg-destructive before:content-[''] hover:bg-warning/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing data-[ready]:bg-success data-[ready]:text-success-foreground"
          {...receipt.pullHandlers}
        >
          <span>{receipt.ready ? labels.release : labels.pull}</span>
          <ArrowDownIcon
            aria-hidden="true"
            strokeWidth={3.2}
            className="size-[15px] transition-[rotate] duration-200 group-data-[ready]/pull:rotate-180"
          />
        </button>
      </div>
    </div>
  )
}
