import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "related-products",
  name: "Related products",
  category: "product",
  summary: "Recommendations and recently viewed products below the fold.",
  guidance: [
    "Recommendations load as the section approaches the viewport, into skeletons the exact size of the cards, so nothing on the page moves when they land.",
    "Each card has one link (its title, stretched over the card) and an always-visible add button whose name includes the product; sold-out products say so and have no add button.",
    "A recommendation earns more trust when it says why it is there: name the product it was chosen for, or the reason it pairs.",
    "Empty lists say what would fill them and offer a way onward, never a blank space.",
    "Rails scroll natively with buttons as well as swipe; their arrows stay focusable at either end and jump instead of gliding under reduced motion.",
  ],
  variants: [
    {
      id: "rail",
      name: "You may also like",
      description:
        "One scrolling row of pieces chosen for the product on the page, each with a short reason it pairs, ending in a link to the wider range. The default below a product page: it shows eight products in the height of one, and the reasons make it feel curated rather than automatic.",
      motion:
        "The row scrolls natively with snap points; the arrows page it by most of a screen with smooth scrolling and go quiet at either end. Quick add swaps its plus for a tick and Added (150ms scale and fade) for two seconds and the bag count rolls up (250ms). The second photograph fades in under a fine pointer (400ms). Reduced motion: paging jumps and only the fades remain.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "related-products section: product recommendations under the product page",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "complementary-products on the product page",
        },
        {
          theme: "Foodie",
          by: "We are Underground",
          url: "https://themes.shopify.com/themes/foodie",
          note: "complementary-products on the product page",
        },
      ],
      height: 720,
    },
    {
      id: "tabs",
      name: "Recommended and recently viewed",
      description:
        "Two tabs over a four-up grid: products often bought with this one, and the products this visitor opened earlier. Each list loads when first needed, with skeleton cards, and Recently viewed has a clear button and an honest empty state. For catalogues large enough that shoppers lose track of what they looked at.",
      motion:
        "The tab underline slides to the chosen tab (200ms, ease-out). Loaded cards replace their skeletons, each rising 12px and fading in 50ms after the last (250ms, ease-out). Skeletons pulse while loading. Reduced motion: the underline jumps, skeletons hold still and cards only fade.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "recently_viewed section with its own loading and empty states",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "related products fetched from the recommendations endpoint as the section nears the viewport",
        },
        {
          theme: "Capital",
          url: "https://themes.shopify.com/themes/capital",
          note: "recently viewed products on the product page",
        },
      ],
      height: 720,
    },
    {
      id: "next-product",
      name: "Next in the collection",
      description:
        "One large card at the foot of the product page linking to the next product in the same collection, with its photograph, title, price and how far along the collection it is, plus a quieter link back to the previous one. For editorial stores whose shoppers browse a collection piece by piece rather than return to the grid.",
      motion:
        "Following the link scrolls to the top and brings the next product in, rising 12px as it fades in (400ms, ease-out), with no exit to wait on; focus moves to its title. On a fine pointer the card's photograph zooms to 103% (700ms, ease-out) and its arrow nudges right (250ms). Reduced motion: no zoom, no rise and an instant scroll; the new page only fades in.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "next_product section: the image and title of the next product in the collection",
        },
      ],
      height: 720,
    },
  ],
}
