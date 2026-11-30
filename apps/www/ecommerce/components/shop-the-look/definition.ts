import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "shop-the-look",
  name: "Shop the look",
  category: "sections",
  summary: "Lifestyle imagery made shoppable with hotspots and lookbooks.",
  guidance: [
    'A pin is a real button with a name ("2. Merino Throw, $185"), and every pinned piece is also listed in text beside or below the photograph, so nobody has to find a 32px dot to shop.',
    "Pins sit on the item itself and are placed as fractions of the uncropped photograph; the image is cropped around a focal point, so a pin stays on its piece at every breakpoint.",
    "Only pieces the store actually sells get a pin. An item with no match in the catalogue (a scarf, a cap) is left unpinned rather than pointed at something else.",
    "Anything that opens on hover also opens on tap, click and Enter, and hover waits 120ms so a pointer crossing the photograph does not flash cards open.",
    "Adding confirms where the shopper is looking: the button turns into a tick, the bag count rolls up and a polite status line names the piece and size. Sold-out pieces stay listed and say so.",
    "Pins pulse at most three times when the photograph comes into view and then hold still; under reduced motion they never pulse.",
  ],
  variants: [
    {
      id: "hotspots",
      name: "Hotspots with popovers",
      description:
        "Numbered pins on a room or outfit photograph; each opens a small product card with options and an add button, and the same pieces are listed beside the photograph on desktop and under it on a phone. The default way to make one strong photograph shoppable without leaving it. Choose it when the photograph is the point and each piece is a considered, one-at-a-time purchase.",
      motion:
        "On fine pointers a pin opens its card after resting on it for 120ms, so a pointer crossing the photograph does not flash cards open; tap, click, Enter or Space open it at once. The card scales from 95% and fades in from the pin (200ms, ease-out) and leaves faster (150ms, ease-in). Pins pulse outward three times when the photograph first comes into view, then stay still. Reduced motion: no pulse, and the card appears and disappears at once.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          note: "product-hotspot opens its popover after a 120ms hover on desktop and on tap on touch",
        },
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "hotspot layer carries the image ratio and focal point, so pins stay on their product when the crop changes",
        },
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "hotspot popover cards and a pulse on the pins",
        },
      ],
      height: 780,
    },
    {
      id: "hotspots-with-rail",
      name: "Hotspots linked to a product rail",
      description:
        "Pins on the photograph and a rail of product cards beside it work as one: hovering or focusing a pin lights up its card, and hovering a card lights up its pin, while the other pins step back. Each card adds to the bag on its own, with a size picker where one is needed. Choose it over popovers when shoppers are likely to want several pieces, since every price and add button is visible at once; on a phone the rail sits under the photograph and a tapped pin scrolls its card into view.",
      motion:
        "Highlights are colour and opacity changes of 150ms (ease-out); the active pin grows to 110%. Pressing a pin scrolls the rail to its card smoothly on a phone. Pins pulse three times when the photograph first comes into view. Reduced motion: no pulse, and the rail jumps to the card instead of scrolling.",
      references: [
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "shop_the_look_alternate pairs hotspots with a product slider, with a pulse on the pins",
        },
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "crop-safe hotspot layer driven by the image ratio and focal point",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "hotspot buttons carry aria-current and drive a carousel of full product cards instead of tiny tooltips",
        },
        {
          theme: "Stiletto",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/stiletto",
          note: "shoppable feature can show product cards alongside its hotspots",
        },
      ],
      height: 780,
    },
    {
      id: "outfit-builder",
      name: "Outfit builder",
      description:
        'Several looks behind thumbnail tabs; each lists its pieces with a checkbox and size chips, keeps a running look total and adds everything chosen with one "Add the look to bag" button. Every look remembers its choices when the shopper switches away. Choose it for fashion where the outfit is the sell and most shoppers want two or three pieces of it; it asks for a size per piece and names any that are missing instead of guessing.',
      motion:
        "Switching looks swaps the panel instantly; the tab underline marks the active look. The total rolls to its new value (250ms, ease-out) whenever a piece is ticked or unticked, and the add button's bag icon turns into a tick (150ms). Reduced motion: the total changes without rolling.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: 'c-try-the-look: several looks with pins, size chips per piece, a running look total and "Add full look to cart"',
        },
        {
          theme: "Blum",
          by: "eComX",
          url: "https://themes.shopify.com/themes/blum",
          note: '"Add the outfit - [price]" with a size per piece, and the messages "Choose options for each piece" and "Select at least one piece"',
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "build-your-set: hotspots on a lookbook image paired with a step for each piece",
        },
      ],
      height: 780,
    },
    {
      id: "lookbook",
      name: "Lookbook with a drawer",
      description:
        "Portrait look cards, with the look number and piece count above and the room's name below; opening one slides in a drawer with the whole uncropped photograph and every piece in it, each with its options and its own add button. Arrows at the foot of the drawer move to the next look without closing it. Choose it for editorial seasons and room sets where several looks should be browsed side by side before any one is shopped.",
      motion:
        "On fine pointers a card's photograph scales to 103% (700ms, ease-out) and its arrow nudges right. The drawer slides in from the right (400ms, ease-out) and out faster (250ms, ease-in). Moving to another look inside the drawer slides the content 24px in the direction of travel while it crossfades (250ms, ease-in-out). On a phone and tablet the cards are a snap rail with arrow buttons. Reduced motion: no zoom, no slide; the drawer and its looks change with opacity only.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "lookbook section of portrait story cards with text above and below",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "lookbook slider of look cards that scroll as a rail",
        },
      ],
      height: 780,
    },
  ],
}
