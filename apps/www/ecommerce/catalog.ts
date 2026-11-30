import { categories } from "@/ecommerce/categories"
import { definitions } from "@/ecommerce/definitions"
import type {
  CategoryId,
  ComponentDefinition,
  VariantDefinition,
} from "@/ecommerce/types"

/*
 * Read side of the gallery. `definitions.ts` lists every component;
 * this file only answers questions about that list.
 */

export { categories }

/** Components that have at least one variant, in catalogue order. */
export const components: ComponentDefinition[] = definitions.filter(
  (definition) => definition.variants.length > 0
)

export function getComponent(slug: string) {
  return components.find((component) => component.slug === slug)
}

export function getVariant(
  slug: string,
  id: string
): VariantDefinition | undefined {
  return getComponent(slug)?.variants.find((variant) => variant.id === id)
}

export function getComponentsByCategory(category: CategoryId) {
  return components.filter((component) => component.category === category)
}

export const variantCount = components.reduce(
  (total, component) => total + component.variants.length,
  0
)

/** Distinct themes cited across every variant. */
export const referenceCount = new Set(
  components.flatMap((component) =>
    component.variants.flatMap((variant) =>
      variant.references.map((reference) => reference.theme)
    )
  )
).size
