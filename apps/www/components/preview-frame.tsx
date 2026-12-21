"use client"

import type * as React from "react"
import { Tabs } from "@base-ui/react/tabs"

const TAB =
  "h-7 cursor-pointer rounded-md px-2.5 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring data-active:bg-foreground/8 data-active:text-foreground"

/** One card: Preview and Code as pills, and the file's name. */
export function PreviewFrame({
  filename,
  code,
  children,
}: {
  filename?: string
  code: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Tabs.Root
      defaultValue="preview"
      className="not-prose my-6 overflow-hidden rounded-2xl border bg-background"
    >
      <div className="flex h-11 items-center justify-between gap-4 border-b pr-4 pl-2">
        <Tabs.List aria-label="Example" className="flex gap-0.5">
          <Tabs.Tab value="preview" className={TAB}>
            Preview
          </Tabs.Tab>
          <Tabs.Tab value="code" className={TAB}>
            Code
          </Tabs.Tab>
        </Tabs.List>
        {filename ? (
          <span className="truncate font-mono text-xs text-muted-foreground">{filename}</span>
        ) : null}
      </div>
      <Tabs.Panel
        value="preview"
        className="flex min-h-96 items-center justify-center bg-foreground/3 px-4 py-10 has-data-bleed:p-0 -outline-offset-2 outline-ring focus-visible:outline-2"
      >
        {children}
      </Tabs.Panel>
      <Tabs.Panel
        value="code"
        className="-outline-offset-2 outline-ring focus-visible:outline-2 [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0 [&_figure]:shadow-none"
      >
        {code}
      </Tabs.Panel>
    </Tabs.Root>
  )
}
