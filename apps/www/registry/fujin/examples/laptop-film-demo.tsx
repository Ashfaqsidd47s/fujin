"use client"

import * as React from "react"
import { CheckIcon, FileCode2Icon, MousePointer2Icon } from "lucide-react"

import { CoffeeCup } from "@/registry/fujin/animated/coffee-cup/coffee-cup"
import {
  LaptopFilm,
  type LaptopFilmChapter,
} from "@/registry/fujin/animated/laptop-film/laptop-film"

/** Fades and rises in after [delay] seconds. Sized in em, like the screen. */
function Appear({
  delay = 0,
  className,
  children,
}: {
  delay?: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={`animate-in duration-500 fade-in slide-in-from-bottom-[0.6em] ${className ?? ""}`}
      style={{ animationDelay: `${delay}s`, animationFillMode: "backwards" }}
    >
      {children}
    </div>
  )
}

const CHAPTERS: LaptopFilmChapter[] = [
  {
    title: "Add a component",
    url: "~/my-app",
    caption: "Run one command to add a component.",
    content: (
      <div className="flex h-full flex-col gap-[0.6em] bg-foreground p-[1.2em] font-mono text-[1.55em] text-background">
        <Appear>
          <span className="text-success">$</span> npx shadcn add @fujin/button
        </Appear>
        <Appear delay={1.2} className="opacity-70">
          ✔ Checking registry.
        </Appear>
        <Appear delay={1.8} className="opacity-70">
          ✔ Installing dependencies.
        </Appear>
        <Appear delay={2.6}>
          <span className="text-success">✔</span> Created 1 file:
        </Appear>
        <Appear delay={3.1} className="pl-[1.2em] opacity-80">
          - components/ui/button.tsx
        </Appear>
      </div>
    ),
  },
  {
    title: "It is your code",
    url: "~/my-app/components",
    caption: "The file lands in your project, ready to edit.",
    content: (
      <div className="grid h-full grid-cols-[13em_1fr] text-[1.4em]">
        <div className="flex flex-col gap-[0.5em] border-r-2 border-foreground bg-muted p-[1.2em] text-[0.95em]">
          <span className="font-bold">components</span>
          <span className="pl-[1em]">ui</span>
          {["badge.tsx", "button.tsx", "card.tsx"].map((file, i) => (
            <Appear
              key={file}
              delay={0.4 + i * 0.3}
              className={`flex items-center gap-[0.4em] rounded-[0.3em] pl-[2em] ${file === "button.tsx" ? "bg-warning text-warning-foreground" : ""}`}
            >
              <FileCode2Icon className="size-[1em]" />
              {file}
            </Appear>
          ))}
        </div>
        <div className="flex flex-col gap-[0.45em] p-[1.4em] font-mono text-[0.95em]">
          {[
            "export function Button({",
            "  variant = \"default\",",
            "  loading,",
            "  ...props",
            "}) {",
            "  // yours to change",
          ].map((line, i) => (
            <Appear key={line} delay={1.4 + i * 0.25} className="whitespace-pre">
              {line}
            </Appear>
          ))}
        </div>
      </div>
    ),
  },
  {
    title: "Use it",
    url: "localhost:3000",
    caption: "Use it in your page and it just works.",
    content: (
      <div className="flex h-full items-center justify-center bg-muted text-[1.45em]">
        <Appear className="relative flex w-[22em] flex-col gap-[0.8em] rounded-[0.8em] border-2 border-foreground bg-card p-[1.6em] shadow-[0.3em_0.3em_0_var(--foreground)]">
          <b className="text-[1.4em]">Save your changes?</b>
          <span className="text-muted-foreground">They are kept until you leave.</span>
          <div className="flex gap-[0.6em]">
            <span className="rounded-[0.4em] bg-primary px-[1em] py-[0.5em] font-semibold text-primary-foreground animate-out fade-out [animation-delay:3.2s] [animation-duration:0.3s] [animation-fill-mode:forwards]">
              Save changes
            </span>
            <span className="rounded-[0.4em] border-2 border-foreground px-[1em] py-[0.4em] font-semibold">
              Cancel
            </span>
          </div>
          <Appear delay={3.4} className="absolute bottom-[1.6em] left-[1.6em] flex items-center gap-[0.4em] font-semibold text-success">
            <CheckIcon className="size-[1.2em]" /> Saved
          </Appear>
          <div className="absolute top-[11em] left-[19em] animate-in fade-in slide-in-from-bottom-[3em] slide-in-from-right-[6em] duration-1000 [animation-delay:1.2s] [animation-fill-mode:backwards]">
            <MousePointer2Icon className="size-[1.8em] fill-card" />
          </div>
        </Appear>
      </div>
    ),
  },
  {
    title: "Ship it",
    url: "my-app.com",
    caption: "Ship it: accessible, themed and yours.",
    content: (
      <div className="flex h-full flex-col items-center justify-center gap-[0.8em] bg-card text-[1.45em]">
        <div className="grid size-[5em] place-items-center rounded-full border-[0.2em] border-foreground bg-success text-success-foreground animate-in duration-500 zoom-in-0 [animation-fill-mode:backwards]">
          <CheckIcon className="size-[2.6em]" strokeWidth={3} />
        </div>
        <Appear delay={0.6} className="text-[2em] font-extrabold">
          Shipped
        </Appear>
        <Appear delay={1.1} className="flex gap-[0.6em]">
          {["WCAG 2.2 AA", "Themed", "Yours"].map((tag) => (
            <span key={tag} className="rounded-full border-2 border-foreground bg-warning px-[0.9em] py-[0.2em] font-semibold text-warning-foreground">
              {tag}
            </span>
          ))}
        </Appear>
      </div>
    ),
  },
]

export default function LaptopFilmDemo() {
  return (
    <div className="w-full max-w-3xl py-6">
      <LaptopFilm
        chapters={CHAPTERS}
        enter={{
          label: "Enter: start building",
          note: "Press Enter to start building",
          screen: <p className="text-3xl font-extrabold">Let&apos;s build something</p>,
        }}
        aside={<CoffeeCup name="" fallbackName="Fujin" className="w-full" />}
      />
    </div>
  )
}
