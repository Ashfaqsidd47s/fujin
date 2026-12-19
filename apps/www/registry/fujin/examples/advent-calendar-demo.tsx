"use client"

import {
  AdventCalendar,
  AdventCalendarTrigger,
  type AdventEvent,
} from "@/registry/fujin/animated/advent-calendar/advent-calendar"

const release = (day: number, title: string, description: string) =>
  ({
    day,
    title,
    description,
    time: "10:00 CET",
    tag: "Release",
    tone: "success",
    href: "/docs/changelog",
  }) satisfies AdventEvent

const events: AdventEvent[] = [
  release(1, "Advent kickoff", "The plan for 24 days, and what ships first."),
  release(2, "Data Table filters", "Faceted filters, saved views and bulk actions."),
  { day: 3, title: "Office hours", time: "17:00 CET", tag: "Q&A", tone: "warning", description: "Bring your forms; we bring the fixes." },
  release(4, "Combobox, creatable", "Type a value that isn't in the list and keep it."),
  { day: 5, title: "Building receipts", time: "18:00 CET", tag: "Live", tone: "destructive", description: "Live build of the receipt card, start to stamp." },
  release(6, "OTP field loaders", "Five ways to wait for a code."),
  { day: 7, title: "Accessible dialogs", time: "16:00 CET", tag: "Workshop", tone: "info", description: "Focus, inert pages and labels that make sense." },
  release(8, "Toast stacking", "Swipe away, pause on hover, never lose one."),
  release(9, "Number field", "Steppers, scrubbing and locale-aware input."),
  { day: 10, title: "Motion that helps", time: "18:00 CET", tag: "Live", tone: "destructive", description: "When animation explains, and when it just gets in the way." },
  release(11, "Coffee cup", "A mascot that knows your name."),
  release(12, "Laptop film", "Your product video, on a laptop that opens."),
  { day: 13, title: "Office hours", time: "17:00 CET", tag: "Q&A", tone: "warning" },
  release(14, "Cursor effects", "Nine effects that answer the cursor, one engine."),
  { day: 15, title: "Theming deep dive", time: "16:00 CET", tag: "Workshop", tone: "info", description: "Tokens, dark scopes and brand colours." },
  release(16, "Video background", "A loop behind your hero that follows the cursor."),
  { day: 17, title: "Year in components", time: "18:00 CET", tag: "Live", tone: "destructive", description: "Everything that shipped in 2026, in one hour." },
  release(18, "Tilt card", "Glare, depth and a shadow that follows."),
  { day: 19, title: "Advent calendar", time: "18:00 CET", tag: "Live", tone: "destructive", description: "This calendar, taken apart door by door.", href: "/docs/animated/advent-calendar" },
  release(20, "Templates refresh", "Both starters, synced with the registry."),
  { day: 21, title: "Community demos", time: "17:00 CET", tag: "Live", tone: "destructive" },
  release(22, "Registry MCP", "Ask your editor for components by name."),
  { day: 23, title: "Office hours", time: "17:00 CET", tag: "Q&A", tone: "warning" },
  { day: 24, title: "Holiday stream & 2027 roadmap", time: "16:00 CET", tag: "Live", tone: "destructive", description: "What comes next, and a few surprises." },
]

export default function AdventCalendarDemo() {
  return (
    <div className="relative isolate flex h-[26rem] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border bg-background p-6">
      <AdventCalendar
        title="Fujin Advent Calendar"
        description="A new component or event every day until Christmas Eve."
        events={events}
      >
        <AdventCalendarTrigger />
      </AdventCalendar>
      <p className="text-xs text-muted-foreground">
        Open it, then open a door
      </p>
    </div>
  )
}
