import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "pagination",
  name: "Pagination",
  category: "collection",
  summary:
    "Moving through a long collection: numbered pages, load more and infinite scroll.",
  guidance: [
    "Shoppers always know where they are: a range or count ('Products 9–16 of 58', 'Showing 24 of 30') stays on screen beside the grid.",
    "After a shopper-initiated change, focus goes somewhere useful: the heading of the new page, or the first product that just arrived. Automatic loading never moves focus.",
    "Loading reserves space with skeletons the size of real tiles, marks the grid aria-busy and announces the result once in a polite live region.",
    "A busy button stays focusable and keeps its width while it loads, so focus is never dropped to the page.",
    "The footer is always reachable: infinite loading hands over to a button after a fixed number of automatic loads.",
    "Every control is a real button or link of at least 24 by 24 pixels; on phones, Previous and Next keep their names for screen readers when their text is hidden.",
  ],
  variants: [
    {
      id: "numbered",
      name: "Numbered pages",
      description:
        "Previous, a windowed run of page numbers with ellipses, and Next, under an eight-product page. Choosing a page cross-fades the grid, scrolls back to its top and moves focus to the heading that names the new range. Choose it when shoppers compare across a large catalogue and want to come back to 'page 3', or when the footer and SEO matter more than browsing momentum.",
      motion:
        "The current page fades out (150ms, ease-in) while the next fades in over it (250ms, ease-out). The page then scrolls smoothly to the top of the grid. Reduced motion: the cross-fade stays (opacity only) and the jump to the top is instant.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "pagination snippet under the collection grid",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "numbered collection pagination with a loader",
        },
        {
          theme: "Keystone",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/keystone",
          note: "numbered pagination on the collection grid",
        },
      ],
      height: 760,
    },
    {
      id: "load-more",
      name: "Load more",
      description:
        "Twelve products, then 'Showing 12 of 30 gifts' over a thin progress bar and a 'Load 12 more' button. While the next batch loads, skeletons hold its place; when it arrives, focus moves to its first product. Choose it for browsing-led collections such as gift guides and new arrivals: shoppers see how far they are, keep their place, and can still reach the footer.",
      motion:
        "Skeletons pulse while loading. New products rise 16px and fade in (400ms, ease-out), 50ms apart, capped at eight steps. The progress bar grows by scaleX (400ms, ease-out). Reduced motion: no rise and no pulse; new products fade in place and the bar changes without animating.",
      references: [
        {
          theme: "Purity",
          by: "Nextsky",
          url: "https://themes.shopify.com/themes/purity",
          note: "'You've viewed 11 of 143 results' above a Load more button",
        },
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "load-more-grid on the collection page",
        },
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "load-more pagination",
        },
      ],
      height: 760,
    },
    {
      id: "infinite",
      name: "Infinite scroll",
      description:
        "The next twelve products start loading shortly before the shopper reaches the end, with skeletons in their place. After two automatic loads it switches to a 'Load 12 more' button, so the footer can be reached. Choose it for image-led, exploratory catalogues browsed on phones, where momentum matters more than returning to an exact position.",
      motion:
        "Skeletons pulse while a batch loads. New products rise 16px and fade in (400ms, ease-out), 50ms apart, capped at eight steps. Reduced motion: no rise and no pulse; products fade in place. Automatic loading itself continues, since it moves nothing on screen.",
      references: [
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "infinite-paginate on the collection grid",
        },
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "infiniteobserver: loading the next page when the end of the grid is observed",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "paginated-list.js, an infinite product list",
        },
      ],
      height: 760,
    },
  ],
}
