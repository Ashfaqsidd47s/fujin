import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "featured-collection",
  name: "Featured collection",
  category: "sections",
  summary:
    "A shelf of products on the home page: a carousel, a tabbed set or a short grid.",
  guidance: [
    "Quick add is always visible and works by touch and keyboard, never only on hover; it confirms in place (a tick and Added) while the bag count updates and a polite status announces it.",
    "Each product has one link (its title, stretched over the tile) and one add button whose accessible name includes the product and the option it will add.",
    "Sold-out products say so and have no add button; unavailable sizes stay visible, struck through and disabled.",
    "A shelf is a real slice of the catalogue. When it is short it ends with an honest note and a way onward, never padding.",
    "Entrance motion is brief (tiles in 250 to 700ms, staggers under 0.4s) and only fades under reduced motion; rails jump instead of smooth-scrolling.",
  ],
  variants: [
    {
      id: "carousel",
      name: "Product rail",
      description:
        "A single row of product tiles that scrolls sideways, with arrows and a bar showing how much of the range is in view. The default for showing more products than fit across the page without making it taller; a quarter of the next tile always peeks in so the rail reads as scrollable.",
      motion:
        "The rail scrolls natively with snap points; the arrows page it by most of a screen with smooth scrolling (instant under reduced motion) and disable at either end. The progress bar's thumb is sized to the share in view and follows the scroll position directly, with no easing. Quick add swaps its plus for a tick and the word Added (150ms scale and fade) for two seconds, and the bag count rolls up (250ms). Reduced motion: scrolling jumps and the icon swap only fades.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "featured-collection section: a product grid or slider from one collection",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "horizontal-scroll-progress bar under a scrolling rail",
        },
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "product rail showing three and a half columns",
        },
      ],
      height: 760,
    },
    {
      id: "tabbed",
      name: "Tabbed shelves",
      description:
        "Three shelves in the space of one (New in, Bestsellers, Sale), switched by tabs with their counts. Choose it when the home page has room for one product section but the store has several stories to tell; a shelf with fewer products than a row ends with an honest note and a way onward rather than padding.",
      motion:
        "The underline slides to the chosen tab (200ms, ease-out). The new shelf's tiles rise 12px and fade in one after another (250ms each, ease-out, 50ms apart, so a row of four settles in under 0.4s); the old shelf leaves at once, so nothing waits on an exit. Reduced motion: the underline jumps and the tiles only fade.",
      references: [
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "featured_collection_tabs: tabbed product shelves on the home page",
        },
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "tabbed_products section",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "collection_tab section",
        },
        {
          theme: "Stretch",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/stretch",
          note: "featured-collections-tabs",
        },
      ],
      height: 760,
    },
    {
      id: "banner-and-grid",
      name: "Sticky banner beside a grid",
      description:
        "A campaign photograph with its headline holds still on one side while a short grid of the products it sells scrolls past on the other. For an edit or a ritual (a set of products that belong together), where the mood sells as much as any single item; on phones the photograph becomes a banner above the grid.",
      motion:
        "No motion is needed for the pinning: the banner is CSS sticky. Each row of tiles rises 16px and fades in once as it is reached (700ms, ease-out), the right-hand tile 100ms after the left. Quick add swaps its icon for a tick (150ms) and the bag count rolls up. Reduced motion: the banner still pins (it is not animation); the tiles only fade.",
      references: [
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "products_highlight: a sticky media block beside a scroll-snap product grid",
        },
        {
          theme: "Wonder",
          url: "https://themes.shopify.com/themes/wonder",
          note: "product_slider: a promo image beside a product slider",
        },
      ],
      height: 760,
    },
    {
      id: "menu-list",
      name: "CafÃ© menu list",
      description:
        "Products set like a printed menu: name, a dotted leader to the price, one line of description, size choices and a quick add, grouped under short headings in two columns. For food, drink and other consumables where the words (origin, tasting notes, weight) sell better than photographs; it fits many more products in a screen than tiles do.",
      motion:
        "Each line rises 8px and fades in once as its group enters view (700ms, ease-out, 50ms apart), like a menu being written up. Choosing a size fills its chip (150ms). Adding swaps the plus for a tick and the word Added (150ms) for two seconds, and the bag count in the header rolls up. Reduced motion: no rise; lines only fade, and the icon swap is a fade.",
      references: [
        {
          theme: "Foodie",
          by: "We are Underground",
          url: "https://themes.shopify.com/themes/foodie",
          note: "section-menu: name, short description, sizes and a right-aligned price, with a staggered text fade",
        },
      ],
      height: 760,
    },
  ],
}
