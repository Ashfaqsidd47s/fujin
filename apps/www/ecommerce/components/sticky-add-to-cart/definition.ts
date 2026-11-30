import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "sticky-add-to-cart",
  name: "Sticky add to cart",
  category: "product",
  summary:
    "Keeps the purchase action in reach once the buy box has scrolled away.",
  guidance: [
    "Show the bar only once the main button has left the viewport through the top, never while it is still below the fold, and step aside before the footer.",
    "Decide visibility with IntersectionObservers on the button and the footer, not a scroll listener, and move the bar with transform only.",
    "The bar shares state with the buy box: the option chosen in one is the option the other adds, and both show the same progress.",
    "Keep it to what buying needs (what, which, how much, the button); a bar that repeats the whole buy box becomes a second page.",
    "It never covers the thing it duplicates: hidden bars are unmounted, so they cannot be tabbed into or read out.",
  ],
  variants: [
    {
      id: "bottom-bar",
      name: "Bottom bar",
      description:
        "A slim bar on the bottom edge with thumbnail, title, price, the chosen option and the button, in thumb reach on phones. The safe default for most product pages; on desktop the buy box column is itself sticky, so the bar only arrives once the whole product section has gone by.",
      motion:
        "Enters by sliding up from below the edge (250ms, ease-out) and leaves downward (200ms, ease-in), transform only. The button inside swaps label, spinner and tick (150ms). Reduced motion: the bar appears and disappears with no slide.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "sticky-add-to-cart: shown only after the buy buttons scroll above the viewport, hidden near the footer by a second observer",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "a bar that follows once the real buy buttons scroll out of view",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "minimalist sticky add-to-cart bar",
        },
      ],
      height: 780,
    },
    {
      id: "top-bar",
      name: "Top bar",
      description:
        "An extended bar that slides out from under a sticky header: thumbnail, title, price, one select listing every variant (sold-out ones disabled) and the button. For catalogues where shoppers change size or colour after reading the details, and for desktop-heavy audiences where the bottom edge is far from the eye.",
      motion:
        "Slides down from behind the header (250ms, ease-out) and back up on exit (200ms, ease-in); the header stays above it, so it reads as unfolding from the header. The select popup scales and fades from its trigger. Reduced motion: no slide, the bar simply appears.",
      references: [
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "extended sticky add-to-cart with thumbnail and variant selection",
        },
        {
          theme: "Stockmart",
          url: "https://themes.shopify.com/themes/stockmart",
          note: "sticky product data alongside the purchase action",
        },
      ],
      height: 780,
    },
    {
      id: "mobile-sheet",
      name: "Mobile sheet",
      description:
        'A slim bar whose only button is "Choose options". It opens a bottom sheet with the full option pickers and Add to cart, closes itself once the item is in, and the bar confirms. Built for phones and for products with several options, where squeezing pickers into a bar would make every target too small.',
      motion:
        'The bar slides up from the bottom edge (250ms, ease-out). The sheet rises over a fading backdrop (300ms, ease-out) and drops away faster (200ms, ease-in). The bar button\'s label crossfades to a tick and "Added" (150ms). Reduced motion: bar and sheet appear without sliding.',
      references: [
        {
          theme: "Futurer",
          by: "Xotiny",
          url: "https://themes.shopify.com/themes/futurer",
          note: "sticky cart bar with a variant modal: options are chosen in a modal opened from the bar",
        },
      ],
      height: 780,
      viewport: "mobile",
    },
  ],
}
