import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "promo-tiles",
  name: "Promo tiles",
  category: "sections",
  summary: "Campaign banners arranged as tiles, from a two-up to a bento grid.",
  guidance: [
    "Each tile is one link with one destination, so the whole picture is the target; its accessible name starts with the headline and contains the visible call to action.",
    "Headlines are live text over a scrim placed only where the text sits, never lettering baked into the photograph.",
    "Hover zoom is slow, small and clipped inside the tile (1.03 to 1.05), for fine pointers only; keyboard focus gets the same zoom with a solid ring, and reduced motion gets neither.",
    "Every tile reserves its box with a fixed ratio or grid row, so nothing shifts as photographs load.",
    "Anything that moves on its own holds still under the pointer and keyboard focus, has a visible pause button, and stands still under reduced motion.",
    "Offer copy states the condition and the end date next to the code; a code is always printed and selectable, so a blocked clipboard costs nothing.",
  ],
  variants: [
    {
      id: "two-up",
      name: "Two-up",
      description:
        "Two equal campaign tiles side by side, each a tall photograph with an eyebrow, a serif headline, one line of copy and a button-styled call to action. The workhorse for pointing at two collections at once; on phones the tiles stack at a shorter crop so both headlines are within two screens.",
      motion:
        "On fine-pointer hover or keyboard focus the photograph eases to 105% over 1.5s (ease-out-quint) inside the tile and eases back the same way, slow enough to read as depth rather than movement. The button lightens in 150ms. Reduced motion: no zoom.",
      references: [
        {
          theme: "Impact",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/impact",
          note: "zoom-image: hover zoom over 1.5s with cubic-bezier(0.22,1,0.36,1), fine pointers only",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "link-over-image: a 2s hover zoom to 1.06 on campaign tiles",
        },
      ],
    },
    {
      id: "bento",
      name: "Bento grid",
      description:
        "An asymmetric grid that mixes a large campaign image, a priced product, a text tile for a service and a wide story image. It tells a fuller story than equal tiles without becoming a carousel. Choose it for a season launch with one hero piece and something to say beyond products; on phones it folds to two columns, with the product and service tiles side by side.",
      motion:
        "Image and product tiles ease their photograph to 103% over 700ms (ease-out) on fine-pointer hover or keyboard focus, and the arrow beside each call to action nudges 2px (250ms). The text tile stays still. Reduced motion: no zoom and no nudge.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          note: "bento-grid snippet: an asymmetric grid of mixed tiles",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "mosaic section: tiles mixing media and text",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "collage: a mixed-size grid of image, product, collection and video tiles",
        },
        {
          theme: "Focal",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/focal",
          note: "small hover zoom (scale 1.03) inside a clipping box",
        },
      ],
    },
    {
      id: "coupon-cards",
      name: "Coupon cards",
      description:
        "Offers as tickets: the amount on a coloured stub, the condition in one sentence, the code printed in a dashed box with a Copy button, and the end date. For stores that run several codes at once and want them found rather than hidden in a popup; every code names what it applies to and when it ends.",
      motion:
        "Copy swaps its icon for a tick with a scale-and-fade (150ms, ease-out) and its label for Copied, in a cell sized for the longer word so the button never changes width; it resets after two seconds. A polite status says which code was copied. Reduced motion: the icon swaps without scaling.",
      references: [
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "coupon_code: offer cards with a copy button, a copy confirmation and a date",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "copy-code control with separate copy and copied labels in its offers drawer",
        },
      ],
    },
    {
      id: "drifting-cards",
      name: "Drifting cards",
      description:
        "A row of collection cards that drifts slowly sideways in a seamless loop, so a long range reads as plentiful without a carousel's arrows. Pointer hover and keyboard focus hold it, and a labelled Pause button stops it. Use it for browsing entry points, never for anything a shopper must read in full; under reduced motion it becomes a still, scrollable row with arrows.",
      motion:
        "The track moves left at a constant, linear pace (one full pass of the five cards every 80s, about 20px a second) and holds still under hover, focus or the pause button. Card photographs ease to 103% on hover (700ms). Edges fade into the page. Reduced motion: no drift and no zoom; the row scrolls natively with previous and next buttons.",
      references: [
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "moving_image: banner cards drifting on a linear loop, paused on hover",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "marquee-band with an explicit play and pause toggle",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          note: "marquee that stands still under reduced motion",
        },
      ],
    },
  ],
}
