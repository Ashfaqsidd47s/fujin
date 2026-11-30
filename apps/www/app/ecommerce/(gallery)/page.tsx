import type { Metadata, Route } from "next"
import Link from "next/link"

import {
  categories,
  components,
  getComponentsByCategory,
  referenceCount,
  variantCount,
} from "@/ecommerce/catalog"
import { VariantThumbnail } from "@/components/ecommerce/variant-frame"

export const metadata: Metadata = {
  title: "E-commerce",
  description:
    "Storefront components and their variants, modelled on the best Shopify themes and animated with restraint.",
}

export default function EcommerceIndexPage() {
  const stats = [
    { label: "Components", value: components.length },
    { label: "Variants", value: variantCount },
    { label: "Themes referenced", value: referenceCount },
  ]

  return (
    <div className="flex flex-col gap-14">
      <header className="flex flex-col gap-5">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          E-commerce
        </h1>
        <p className="max-w-2xl text-lg text-balance text-muted-foreground">
          The components storefronts are built from, distilled from a survey of
          the top Shopify themes. Each one comes in the variants worth having,
          with motion that helps people shop instead of getting in their way.
        </p>
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-sm text-muted-foreground">{stat.label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      {categories.map((category) => {
        const items = getComponentsByCategory(category.id)
        if (items.length === 0) return null

        return (
          <section
            key={category.id}
            aria-labelledby={`category-${category.id}`}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1">
              <h2
                id={`category-${category.id}`}
                className="text-xl font-semibold tracking-tight"
              >
                {category.name}
              </h2>
              <p className="text-sm text-muted-foreground">
                {category.description}
              </p>
            </div>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {items.map((component) => {
                const first = component.variants[0]
                return (
                  <li key={component.slug}>
                    <Link
                      href={`/ecommerce/${component.slug}` as Route}
                      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-[border-color,box-shadow] duration-200 outline-none hover:border-foreground/25 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      {first ? (
                        <VariantThumbnail
                          slug={component.slug}
                          variant={first.id}
                        />
                      ) : null}
                      <div className="flex flex-1 flex-col gap-1.5 border-t p-4">
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="font-medium">{component.name}</h3>
                          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                            {component.variants.length}{" "}
                            {component.variants.length === 1
                              ? "variant"
                              : "variants"}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {component.summary}
                        </p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
