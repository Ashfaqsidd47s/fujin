import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "buy-box",
  name: "Buy box",
  category: "product",
  summary:
    "Title, price, options, quantity and the add-to-cart action, assembled.",
  guidance: [
    "Options are native radio groups: one tab stop each, arrow keys to move, and the chosen value printed in the legend so nobody has to decode a swatch.",
    "Unavailable values stay selectable and are struck through, not hidden. Choosing one changes the action (sold out, notify me) instead of leaving a dead button.",
    "The add button keeps its width through every state: label, spinner while the request is in flight, then a tick for a moment. A second press while busy does nothing.",
    "Every add updates the header count and is announced politely with what was added and the new total.",
    "Messages that change with the selection (pre-order date, stock, delivery) live in a slot with reserved height, so the button never jumps under the thumb.",
    "Nothing time-based is invented: dates come from the product or the shopper's clock, and a cut-off is a real daily one.",
  ],
  variants: [
    {
      id: "classic",
      name: "Classic",
      description:
        "The full product-page column: type, title, rating, price, swatch and size pickers, a quantity stepper beside Add to bag, an express Buy it now and a short accordion for details, delivery and care. The default for any catalogue where shoppers compare sizes and want the facts on the same screen.",
      motion:
        'Choosing a swatch crossfades the gallery image (250ms, ease-in-out). The button\'s label rises out as a spinner rises in, then a tick and "Added to bag" (150ms, ease-out) for 1.8s. The bag count pops from 1.5× to 1× on a snappy spring. Accordion panels open by height (200ms, ease-out), the chevron turns 180°. Reduced motion: the image and labels swap with a fade only, the count does not scale, panels open instantly.',
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "buy-buttons, quantity-input and button-style variant options",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "buy box composed of price, variant-picker, quantity, add-to-cart, accelerated-checkout and accordion blocks",
        },
        {
          theme: "Avenue",
          by: "Red Plug Design Co.",
          url: "https://themes.shopify.com/themes/avenue",
          note: "accelerated checkout under the add button, with description sections beneath",
        },
      ],
      height: 800,
    },
    {
      id: "sold-out",
      name: "Sold out and pre-order",
      description:
        'One product in both awkward states. Available bands are pre-orders: the button says so, and the dispatch date and charging terms sit right above it. The sold-out band swaps the button for "Notify me when it is back", which opens an inline email form that keeps what was typed and confirms in place. Use it for launches, drops and anything made in batches.',
      motion:
        "The availability note crossfades with a 4px rise when the selection crosses between pre-order and sold out (150ms, ease-out). The notify form opens by height and fades (250ms, ease-out) and takes focus; the confirmation replaces it and takes focus too. Reduced motion: the form appears at once and the note swaps with a fade.",
      references: [
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "a preorder-info block inside the buy box",
        },
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "an availability-notification form for sold-out products (a drawer there; inline here)",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "pre-order product spotlight with a reserve-now call to action",
        },
      ],
      height: 800,
    },
    {
      id: "floating-card",
      name: "Floating card",
      description:
        "A compact card that sits on a full-bleed photograph in a journal or lookbook: thumbnail, title, price, one option and the button. It rides the bottom of the screen while the picture scrolls underneath, then leaves with the section. Choose it when the story leads and the product follows; it does not replace a product page.",
      motion:
        "No scroll listeners: the card is sticky at the end of a section taller than the screen, so it moves with native scrolling and nothing animates on load. The button's label, spinner and tick swap with a 4px rise and fade (150ms, ease-out). Reduced motion: unchanged, since nothing moves on its own.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "full-screen media product section: sticky content with the product card sitting on the media",
        },
        {
          theme: "Enterprise",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/enterprise",
          note: "product callouts placed on an editorial image (Homestead preset)",
        },
      ],
      height: 800,
    },
    {
      id: "reassured",
      name: "Reassured",
      description:
        'For considered, expensive purchases. An instalment line sits under the price with a "How it works" schedule, a delivery estimate gives real dates from the shopper\'s clock and a genuine daily cut-off, and three promises sit directly under the button, where the hesitation happens. Best for furniture, electronics and anything over a few hundred dollars.',
      motion:
        "Deliberately still: reassurance should read as settled fact. The instalment popover scales and fades from its trigger. The delivery line appears once the clock is known, in space reserved for it, so nothing shifts. The button swaps label, spinner and tick (150ms, ease-out). Reduced motion: the popover fades only.",
      references: [
        {
          theme: "Avenue",
          by: "Red Plug Design Co.",
          url: "https://themes.shopify.com/themes/avenue",
          note: "instalment terms (shopify-payment-terms) and a shipping message in the buy box",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "payment-terms block",
        },
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "delivery-estimator in the buy box",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "trust points (trial, gift wrapping, warranty) under the add-to-cart button",
        },
      ],
      height: 800,
    },
  ],
}
