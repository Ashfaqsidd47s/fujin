"use client"

import type { Route } from "next"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

type SidebarGroup = {
  name: string
  items: { slug: string; name: string; count: number }[]
}

const linkClassName =
  "flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground"

export function GallerySidebar({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="E-commerce components"
      className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 overflow-y-auto overscroll-contain py-8 pr-2 lg:block"
    >
      <Link
        href="/ecommerce"
        aria-current={pathname === "/ecommerce" ? "page" : undefined}
        className={linkClassName}
      >
        Overview
      </Link>
      {groups.map((group) => (
        <div key={group.name} className="mt-6">
          <p className="px-2 pb-1.5 text-xs font-medium tracking-wide text-foreground uppercase">
            {group.name}
          </p>
          <ul className="flex flex-col gap-px">
            {group.items.map((item) => {
              const href = `/ecommerce/${item.slug}`
              return (
                <li key={item.slug}>
                  <Link
                    href={href as Route}
                    aria-current={pathname === href ? "page" : undefined}
                    className={cn(linkClassName)}
                  >
                    {item.name}
                    <span className="text-xs tabular-nums opacity-60">
                      {item.count}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
