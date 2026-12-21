import {
  ArchiveIcon,
  ArrowLeftIcon,
  BellOffIcon,
  ClockIcon,
  EllipsisIcon,
  FlagIcon,
  MailOpenIcon,
  TagIcon,
  Trash2Icon,
} from "lucide-react"

import {
  LiquidButtonGroup,
  LiquidButtonGroupItem,
  LiquidToolbar,
} from "@/registry/fujin/animated/liquid-button-group/liquid-button-group"
import {
  LiquidMenu,
  LiquidMenuContent,
  LiquidMenuItem,
  LiquidMenuSeparator,
  LiquidMenuTrigger,
} from "@/registry/fujin/animated/liquid-button-group/liquid-menu"

const COLS = 13
const ROWS = 7

/** 1 around the middle of the grid, falling to 0 at its edge. */
const fade = (col: number, row: number) => {
  const distance = Math.hypot(
    (col - (COLS - 1) / 2) / (COLS / 2),
    (row - (ROWS - 1) / 2) / (ROWS / 2)
  )
  return Math.min(1, Math.max(0, (1 - distance) / 0.45)).toFixed(3)
}

/** A message toolbar: icons show their word, and the dots become a menu. */
export default function LiquidButtonGroupDemo() {
  return (
    <div className="@container relative isolate flex h-72 w-full max-w-xl items-center justify-center overflow-hidden">
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 -z-10 grid -translate-1/2 grid-cols-[repeat(13,40px)]"
      >
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <span
            key={i}
            className="relative size-10"
            style={{ opacity: fade(i % COLS, Math.floor(i / COLS)) }}
          >
            <span className="absolute inset-x-0 top-0 h-px bg-foreground/10" />
            <span className="absolute inset-y-0 left-0 w-px bg-foreground/10" />
          </span>
        ))}
      </div>
      <LiquidToolbar aria-label="Message">
        <LiquidButtonGroup className="bg-neutral-900 text-white">
          <LiquidButtonGroupItem reveal="Back">
            <ArrowLeftIcon />
          </LiquidButtonGroupItem>
        </LiquidButtonGroup>
        <LiquidButtonGroup>
          <LiquidButtonGroupItem reveal="Archive" className="@min-[440px]:[--liquid-open:1]">
            <ArchiveIcon />
          </LiquidButtonGroupItem>
          <LiquidButtonGroupItem reveal="Report" className="@min-[440px]:[--liquid-open:1]">
            <FlagIcon />
          </LiquidButtonGroupItem>
        </LiquidButtonGroup>
        <LiquidButtonGroup material="clear">
          <LiquidButtonGroupItem reveal="Snooze">
            <ClockIcon />
          </LiquidButtonGroupItem>
        </LiquidButtonGroup>
        <LiquidMenu>
          <LiquidButtonGroup>
            <LiquidButtonGroupItem
              render={<LiquidMenuTrigger />}
              aria-label="More"
              className="px-0"
            >
              <EllipsisIcon />
            </LiquidButtonGroupItem>
          </LiquidButtonGroup>
          <LiquidMenuContent align="end">
            <LiquidMenuItem>
              <MailOpenIcon />
              Mark as read
            </LiquidMenuItem>
            <LiquidMenuItem>
              <TagIcon />
              Add label
            </LiquidMenuItem>
            <LiquidMenuItem>
              <BellOffIcon />
              Mute thread
            </LiquidMenuItem>
            <LiquidMenuSeparator />
            <LiquidMenuItem destructive>
              <Trash2Icon />
              Delete
            </LiquidMenuItem>
          </LiquidMenuContent>
        </LiquidMenu>
      </LiquidToolbar>
    </div>
  )
}
