import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "collection-header",
  name: "Collection header",
  category: "collection",
  summary:
    "The title, description and sub-collection navigation at the top of a collection.",
  guidance: [
    "The collection title is the page's only h1 and is readable before any script runs: no entrance animation on the heading, the breadcrumb or the count.",
    "The breadcrumb is a real list in a labelled nav, and its last item is the current page (aria-current), not a link.",
    "The product count sits beside the title, so shoppers know the size of the collection before they scroll.",
    "Text over a photograph gets a scrim strong enough for 4.5:1 contrast anywhere on the image; long descriptions live below the photograph, never on it.",
    "Anything hidden behind 'Read more' is a real disclosure (aria-expanded, aria-controls) that opens by height and pushes the grid down smoothly.",
    "Sub-collection links are links, with the current one marked aria-current; the row scrolls sideways on phones and has arrow buttons wherever it overflows.",
  ],
  variants: [
    {
      id: "banner",
      name: "Image banner",
      description:
        "A full-width photograph carries the breadcrumb and a large serif title; the description sits below it, two lines long, with 'Read more' for the rest. Choose it for collections with strong editorial photography and something worth saying, such as furniture or a seasonal edit, where the opening image sets the mood before the grid.",
      motion:
        "On load the banner photograph settles from 106% to 100% scale (700ms, ease-out); the title and breadcrumb do not move. 'Read more' opens the rest of the description by height with a fade (250ms, ease-out) and closes faster (150ms, ease-in); its chevron turns 180° (200ms). Reduced motion: the photograph does not scale and the description opens and closes instantly.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "main-collection-banner: a dedicated collection header section above the product grid",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "collection banner image that eases down from an enlarged scale as the page opens",
        },
      ],
      height: 560,
    },
    {
      id: "sub-collection-nav",
      name: "Sub-collection navigation",
      description:
        "A plain title and blurb with a row of round sub-collection thumbnails beneath them. Choosing one updates the breadcrumb, title, count and grid in place, and an underline glides to the current collection. Choose it for a parent collection with five to eight clear children, such as a tech or gear store, where shoppers think in categories first.",
      motion:
        "The current-collection underline glides to its new thumbnail on a soft spring (stiffness 260, damping 30). The grid cross-fades: the old set fades out (150ms, ease-in) as the new one fades in (250ms, ease-out). Thumbnails zoom to 106% under a fine pointer (500ms, ease-out-quint). The arrow buttons scroll the row smoothly. Reduced motion: the underline jumps, the row scrolls instantly, thumbnails do not zoom; the cross-fade stays (opacity only).",
      references: [
        {
          theme: "Toyo",
          by: "MUUP",
          url: "https://themes.shopify.com/themes/toyo",
          note: "grid-navigation: sub-collection navigation at the top of the collection grid",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "collection-links: a list of collections with an image beside each",
        },
      ],
      height: 560,
    },
    {
      id: "minimal",
      name: "Minimal",
      description:
        "Text only: breadcrumb, title, product count and one line of copy, closed by a hairline rule. It gives the first row of products the most room above the fold. Choose it for stores whose product photography does the work, for search-like collections, and for any collection without an image worth showing.",
      motion:
        "None. The header is static so nothing delays the grid beneath it; product photographs zoom gently under a fine pointer (500ms, ease-out-quint), which reduced motion turns off.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "main-collection-banner, the section that heads the collection page above the product grid",
        },
      ],
      height: 560,
    },
  ],
}
