import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "product-card",
  name: "Product card",
  category: "collection",
  summary:
    "The unit of every product grid: image, title, price and the fastest route to the cart.",
  guidance: [
    "Anything revealed on hover is also revealed by keyboard focus, and on touch it is either always visible or one tap away: add-to-cart never exists only on hover.",
    "Adding confirms in place: the control turns into a tick and 'Added' for two seconds, the bag count rolls up, and a polite live region says what went in and the new total.",
    "One badge per card, chosen by priority (sold out, then sale, then new or bestseller), so the photograph stays the loudest thing on the card.",
    "A sold-out card stays in the grid with its price and rating, but offers no add control; sold-out options stay visible and are struck through, never hidden.",
    "Prices always use the shared Price component, so a sale reads as 'Sale price, regular price' to a screen reader and the struck-through price is never the only cue.",
    "Every image reserves its box with a fixed ratio, and anything that appears on the card is overlaid or pre-reserved, so the grid never shifts.",
  ],
  variants: [
    {
      id: "hover-swap",
      name: "Hover swap with quick add",
      description:
        "The default storefront card. Hovering or focusing it fades in the product's second photograph and lifts a quick-add bar over the image, which adds the default variant and names it ('30 ml'). Choose it for catalogues where most products have a sensible default, such as skin care or pantry goods; for apparel, where a size must be chosen, use quick-size.",
      motion:
        "On hover or :focus-within (fine pointers only) the second image cross-fades in (400ms, ease-out) and the quick-add bar fades in while rising 8px (200ms, ease-out). Adding swaps the plus for a tick with a scale-and-fade (150ms) and the bag count rolls up (250ms, ease-out). On touch the button is a round icon at the image corner, always visible, and the second image is not loaded. Reduced motion: the image swaps without fading and the bar fades without rising.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "second image on hover cross-fades over the first; card quick add",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          note: "quick-add button fades and rises on hover and :focus-within, and stays visible on touch",
        },
        {
          theme: "Focal",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/focal",
          note: "quick form rises 16px into place on hover, only when motion is allowed",
        },
      ],
      height: 760,
    },
    {
      id: "swatches",
      name: "Colour swatches",
      description:
        "Colour swatches under the image change the photograph and name the colour, so shoppers compare a range without opening each product. Sold-out colours stay visible and are struck through; a long range shows three swatches and a '+3' link to the rest. Choose it when colour is the main reason people browse, as with headphones, watches or knitwear.",
      motion:
        "Choosing a swatch (click, tap or arrow keys) cross-fades the photograph (250ms, ease-out); with a mouse, hovering a swatch previews its colour and leaving the row returns to the choice. The selection ring appears in 150ms. The add button fills and shows a tick for two seconds after adding. Reduced motion: photographs swap without fading.",
      references: [
        {
          theme: "Vetro",
          url: "https://themes.shopify.com/themes/vetro",
          note: "named colour swatches on product cards for shade ranges",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "sibling-product swatches on the card",
        },
        {
          theme: "Zenith",
          url: "https://themes.shopify.com/themes/zenith",
          note: "quick colour options on the card that label unavailable colours",
        },
      ],
      height: 760,
    },
    {
      id: "quick-size",
      name: "Quick size bar",
      description:
        "A bar of sizes slides up over the photograph; picking a size adds that exact variant, with sold-out sizes struck through but still listed. It removes the product-page round trip for apparel and footwear, where a default variant would be wrong. On touch and for keyboard users a + button at the image corner opens the same bar.",
      motion:
        "On hover (fine pointers) or when the + button is pressed, the size bar fades in while rising 12px (250ms, ease-out); it leaves the same way. Choosing a size hides the bar and the corner button fills with a tick and the chosen size for two seconds. Escape or a click outside closes a bar opened with the button, and focus returns to the button. Reduced motion: the bar fades without rising.",
      references: [
        {
          theme: "Capital",
          url: "https://themes.shopify.com/themes/capital",
          note: "'Choose options' quick bar laid over the card's media",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          note: "quick-add control kept visible on touch devices",
        },
        {
          theme: "Bullet",
          url: "https://themes.shopify.com/themes/bullet",
          note: "variant choice and add inside the card, with a sold-out state",
        },
      ],
      height: 760,
    },
    {
      id: "gallery",
      name: "In-card gallery",
      description:
        "The card's photograph is a small swipeable carousel with dots and arrows, so shoppers see every angle of a piece from the grid. Best for objects where one shot cannot carry the decision, such as furniture, ceramics and textiles. It costs more images per card, so use it on collection pages rather than dense home-page shelves.",
      motion:
        "Swiping is native scroll-snap, so it follows the finger exactly. Arrows and dots scroll smoothly to the photograph; the arrows wrap from the last photograph to the first, so they never disable under a keyboard user. With a mouse the arrows fade in on hover (150ms); on touch they are always shown, and the dots are always shown everywhere. The active dot widens and brightens (250ms, ease-out). Reduced motion: arrows and dots jump without smooth scrolling and the dot changes without easing.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          note: "card-gallery: a media slideshow inside the product card",
        },
        {
          theme: "Stiletto",
          by: "Fluorescent",
          url: "https://themes.shopify.com/themes/stiletto",
          note: "swipeable in-card product gallery",
        },
        {
          theme: "Wokiee",
          by: "p-themes",
          note: "gallery browsing on the card (ThemeForest)",
        },
      ],
      height: 760,
    },
    {
      id: "horizontal",
      name: "List view with bulk add",
      description:
        "A wide list-view card: image, description, a stock line ('148 in stock', 'Low stock: 6 left') and a delivery promise, with a quantity stepper that adds several at once and shows the line total on the button. Choose it for restocking and repeat purchase, such as pantry goods, consumables or trade catalogues, and as the list half of a grid/list toggle.",
      motion:
        "Deliberately still: nothing animates on hover. Stepping the quantity updates the button's total immediately; adding swaps the label for a tick and 'Added 3' for two seconds while the bag count rolls up (250ms, ease-out). Reduced motion: the count changes without rolling.",
      references: [
        {
          theme: "Xtra",
          url: "https://themes.shopify.com/themes/xtra",
          note: "'X in stock' and a delivery promise printed on the card",
        },
        {
          theme: "Enterprise",
          url: "https://themes.shopify.com/themes/enterprise",
          note: "card stock badges with unit counts: Low stock, In stock",
        },
        {
          theme: "Cornerstone",
          by: "Fluorescent",
          url: "https://themes.shopify.com/themes/cornerstone",
          note: "large-catalogue card with stock status and a quantity selector",
        },
        {
          theme: "Poco",
          url: "https://themes.shopify.com/themes/poco",
          note: "quick-add-bulk: a − / + stepper on the card",
        },
      ],
      height: 760,
    },
    {
      id: "editorial",
      name: "Editorial",
      description:
        "A tall, quiet card: a 2:3 photograph, a serif title and the price, with a wishlist heart always in reach. The blurb, rating and add button rise over the photograph on hover or keyboard focus; on touch a round add button sits beside the title instead. Choose it for brands that sell on imagery and mood, such as beauty, fragrance or a lookbook-led fashion edit.",
      motion:
        "On hover or :focus-within (fine pointers) the details panel fades in while rising 12px (250ms, ease-out) and the photograph eases to 103% scale (700ms, ease-out). Saving pops the heart from 60% scale on a snappy spring as it fills. Adding swaps the plus for a tick (150ms) and the bag count rolls up. Reduced motion: no zoom, no rise and no pop; the panel and heart still change by fade and colour.",
      references: [
        {
          theme: "Exhibit",
          by: "Switch",
          url: "https://themes.shopify.com/themes/exhibit",
          note: "plain gallery-style tile that scales to 1.03 on hover",
        },
        {
          theme: "Focal",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/focal",
          note: "slow image zoom on hover inside a clipping box (scale 1.03)",
        },
        {
          theme: "Vetro",
          url: "https://themes.shopify.com/themes/vetro",
          note: "image-led beauty cards",
        },
      ],
      height: 760,
    },
  ],
}
