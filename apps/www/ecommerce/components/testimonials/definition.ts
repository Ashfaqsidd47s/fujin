import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "testimonials",
  name: "Testimonials",
  category: "social-proof",
  summary: "Customer quotes presented as a brand-level section.",
  guidance: [
    "Quotes are the customer's own words. A long one may be cut, never reworded, and a name and city are shown instead of a 'Verified' badge the section cannot back up.",
    "The section never changes height when the quote changes: the longest quote reserves the space, so the controls stay under the shopper's finger.",
    "Nothing advances on its own except the wall, which has a visible pause button, holds while hovered and stands still under reduced motion.",
    "Every rail has previous and next buttons or dots as well as swipe, and its scroll area is reachable and scrollable by keyboard.",
    "Duplicated content in loops is hidden from assistive technology, so each quote is read once.",
  ],
  variants: [
    {
      id: "single-quote",
      name: "Single quote",
      description:
        "One large serif quote at a time, with a small portrait, name and city, stepped through with arrows and a 01 / 05 counter. Nothing auto-advances. Choose it when a few long, considered quotes carry the brand story, as for skin care or fragrance, and the section should read like a pull quote in a magazine.",
      motion:
        "Stepping slides the outgoing quote 32px away and fades it (150ms, ease-in), then the next slides in from the side of travel and fades up (400ms, ease-out, after a 150ms beat). The stage keeps the height of the longest quote. Reduced motion: no slide; quotes crossfade.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "testimonial-carousel section: one testimonial at a time",
        },
        {
          theme: "Pebble",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/pebble",
          note: "testimonials_split_slider (Wellina preset): a single quote with the customer's avatar",
        },
      ],
      height: 640,
    },
    {
      id: "card-rail",
      name: "Card rail",
      description:
        "Portrait-led cards in a horizontal rail: the customer's photograph, their quote in serif and their name and city, four to a screen on desktop. A hairline under the rail shows how much there is and where you are. Choose it when the faces are the point, as for apparel or a community-led brand, and you have six or more quotes.",
      motion:
        "Swipe and trackpad are native scroll-snap; the arrow buttons page by a screenful with smooth scrolling, stay accurate under fast clicks and disable at either end. The progress thumb follows the scroll position directly, with no easing of its own. Reduced motion: the buttons jump instead of scrolling smoothly.",
      references: [
        {
          theme: "Eurus",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "testimonial-with-card section",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "testimonial cards carrying the author's name and city",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "testimonials laid out as a swipeable row on mobile (Ceramide preset)",
        },
      ],
      height: 640,
    },
    {
      id: "wall",
      name: "Wall",
      description:
        "Two rows of short quote cards drifting in opposite directions, each with stars, a portrait and a name. It shows volume and warmth at a glance rather than asking to be read closely; keep every quote to a line or two. Choose it for subscription and consumable brands with many short, similar notes, never for anything a shopper must read in full.",
      motion:
        "Each row loops linearly and seamlessly (about 30px per second; the rows run at slightly different speeds so they never line up). Hovering anywhere on the wall holds both rows; the Pause button stops them until pressed again. Edges fade through a mask. Reduced motion: the rows stand still, the duplicate copy is removed and each row becomes a keyboard-scrollable list; no pause button is shown because nothing moves.",
      references: [
        {
          theme: "Wonder",
          by: "UX Experts",
          url: "https://themes.shopify.com/themes/wonder",
          note: "testimonial_marquee: short quotes with star ratings in a moving row",
        },
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "ticker keyframes with a reverse line: two rows running in opposite directions",
        },
      ],
      height: 640,
    },
    {
      id: "product-proof",
      name: "Product proof",
      description:
        "Pull quotes in a row of three, each with stars, the reviewer's name and the product it is about, and a product chip (thumbnail, name, price) linking straight to it. It turns praise into a path to the product; choose it for home pages of focused catalogues, such as tech or skin care, where each hero product has a quotable owner. On phones the quotes become a swipeable rail with dots.",
      motion:
        "Deliberately still on desktop. The chip's arrow nudges up and right on hover (250ms, ease-out). On phones the rail is native scroll-snap and the active dot widens (250ms, ease-out). Reduced motion: no nudge, dots change instantly and jumps do not scroll smoothly.",
      references: [
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "proof section: quote glyph, stars and 'Name · Product', each quote naming the product",
        },
        {
          theme: "Eurus",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "testimonials_with_card (Arise preset): headline quote, name, product and price",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "testimonials that name the reviewed product (Ceramide preset)",
        },
      ],
      height: 640,
    },
  ],
}
