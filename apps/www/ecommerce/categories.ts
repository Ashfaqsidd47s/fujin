import type { Category } from "@/ecommerce/types"

export const categories: Category[] = [
  {
    id: "navigation",
    name: "Navigation",
    description:
      "How shoppers find their way: the bars, menus and search that frame every page.",
  },
  {
    id: "sections",
    name: "Home and landing sections",
    description:
      "The merchandising blocks a home page is assembled from, from the hero down.",
  },
  {
    id: "collection",
    name: "Collection and discovery",
    description:
      "Browsing a catalogue: product cards, filtering, sorting and paging.",
  },
  {
    id: "product",
    name: "Product page",
    description:
      "Everything between landing on a product and adding it to the cart.",
  },
  {
    id: "cart",
    name: "Cart",
    description:
      "Confirming what was added, reviewing the order and nudging it upward.",
  },
  {
    id: "social-proof",
    name: "Social proof and content",
    description:
      "Reviews, testimonials, press and editorial content that earn trust.",
  },
  {
    id: "engagement",
    name: "Conversion and engagement",
    description:
      "Capturing emails, announcing offers and the utilities that bring shoppers back.",
  },
]
