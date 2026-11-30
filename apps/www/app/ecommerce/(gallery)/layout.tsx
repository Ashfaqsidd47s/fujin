import { HomeLayout } from "fumadocs-ui/layouts/home"

import { baseOptions } from "@/app/layout.config"
import { categories, getComponentsByCategory } from "@/ecommerce/catalog"
import { GallerySidebar } from "@/components/ecommerce/gallery-sidebar"

export default function EcommerceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const groups = categories
    .map((category) => ({
      name: category.name,
      items: getComponentsByCategory(category.id).map((component) => ({
        slug: component.slug,
        name: component.name,
        count: component.variants.length,
      })),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <HomeLayout {...baseOptions}>
      <div className="mx-auto flex w-full max-w-[1920px] flex-1 gap-8 px-4 md:px-6">
        <GallerySidebar groups={groups} />
        <main className="min-w-0 flex-1 py-8 md:py-10">{children}</main>
      </div>
    </HomeLayout>
  )
}
