import { SearchIcon, ShoppingBagIcon, UserIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * Preview scaffolding only: a quiet store header so the FAQ is seen on a
 * page, not floating. It is decorative, so it is hidden from assistive tech
 * and has nothing to click.
 */
export function DemoHeader({
  storeName,
  links,
  wordmarkClassName,
}: {
  storeName: string
  links: string[]
  wordmarkClassName?: string
}) {
  return (
    <div
      aria-hidden
      className="flex h-14 items-center justify-between border-b px-4 md:h-16 md:px-8"
    >
      <span className={cn("font-serif text-xl md:text-2xl", wordmarkClassName)}>
        {storeName}
      </span>
      <div className="hidden gap-7 text-sm md:flex">
        {links.map((link) => (
          <span key={link}>{link}</span>
        ))}
      </div>
      <div className="flex gap-4 text-muted-foreground">
        <SearchIcon className="size-5" />
        <UserIcon className="size-5" />
        <ShoppingBagIcon className="size-5" />
      </div>
    </div>
  )
}
