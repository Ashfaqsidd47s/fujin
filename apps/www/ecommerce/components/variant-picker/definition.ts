import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "variant-picker",
  name: "Variant picker",
  category: "product",
  summary:
    "Choosing colour, size and other options, with availability made obvious.",
  guidance: [
    'The chosen value is written beside the option name ("Band: Orange"), so no choice depends on reading a swatch colour.',
    "Availability is judged per combination: a value sold out with the current choices stays visible, struck through, and the button says Sold out before it is pressed.",
    "Choosing never moves the page: photos crossfade in place and text that changes keeps its space.",
    "Options are real controls: radio groups move with the arrow keys, sibling colours are links, menus are listboxes, and every target is at least 24 pixels (swatches 44).",
    "Where a wrong default would mean a return, such as shoe size, nothing is preselected; Add to bag asks beside the field and moves focus there.",
    "What a shopper enters survives folding away and coming back; paste is never blocked, and over-long text is kept and flagged rather than cut.",
  ],
  variants: [
    {
      id: "swatches-and-pills",
      name: "Swatches and pills",
      description:
        'Round colour swatches above size pills, with the chosen value spelled out beside each option name. Choosing a colour changes the photo, and a colour with no photo of its own keeps the last one with a "Shown in" note rather than pass off another colour; sizes that are sold out in that colour are struck through but still selectable, so the shopper can see why. The default for apparel and accessories with a handful of colours and sizes.',
      motion:
        "The selected ring and the filled pill slide to the new choice on a snappy spring (stiffness 520, damping 38). The photo crossfades (250ms, ease-in-out) and the value after the option name fades over (100ms). Reduced motion: the marker jumps to its new place, fades remain.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "product-variant-picker with swatch and button styles",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "variant-swatches plus a strikethrough-variant snippet for unavailable values, with a reduced-motion block in variant-picker",
        },
      ],
      height: 640,
    },
    {
      id: "image-cards",
      name: "Image cards",
      description:
        "Each option is a small card with a photograph, its name and a line of description, laid out two to a row. Use it when values are hard to tell apart from a colour dot, such as glazes, finishes, prints or wood species, or when an option such as a set size needs a word of explanation. Choosing a size here updates the price for the whole set.",
      motion:
        "The chosen card's border darkens (150ms) and a tick pops in at its corner (scale 0.5 to 1 with a fade, 250ms, ease-out). The product photo crossfades (250ms, ease-in-out) and the option value fades over (100ms). Reduced motion: the tick fades without scaling.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "image swatches on the product page (single-option-selector__option--image)",
        },
        {
          theme: "Purity",
          by: "Nextsky",
          url: "https://themes.shopify.com/themes/purity",
          note: "Velyn preset's colour swatches drawn as image thumbnails",
        },
      ],
      height: 640,
    },
    {
      id: "dropdowns",
      name: "Dropdowns",
      description:
        "Options as select menus built on the Fujin select, with sold-out values listed, struck through and disabled. For long value lists such as shoe, waist or ring sizes, where pills would wrap into several rows, and for buy boxes that must stay compact. Size starts empty, and Add to bag asks for one beside the field instead of guessing.",
      motion:
        "The menu grows from its trigger with a fade and a slight scale (Fujin select defaults). The stock line fades over when the size changes (100ms). The missing-size message appears without movement. Reduced motion: fades only.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "the dropdown style of product-variant-options",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "variant-selects on the product page",
        },
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "variant-selects alongside variant-radios",
        },
        {
          theme: "Poco",
          url: "https://themes.shopify.com/themes/poco",
          note: "variant-selects on the product page",
        },
      ],
      height: 640,
    },
    {
      id: "combined-listing",
      name: "Combined listing",
      description:
        "Sibling products shown as one product's colours. Each swatch is a link to a separate product, so choosing one changes the title, price, rating, copy and photographs together, and a sold-out sibling stays visible with its own message. Use it when colours are stocked, priced or reviewed separately, which is how Shopify's combined listings work.",
      motion:
        "The selected ring slides to the new swatch on a snappy spring. The photo crossfades (250ms, ease-in-out); title, price, rating and copy fade over in place (100ms) with their space reserved, so nothing below jumps. Swatches shrink slightly under the pointer (150ms). Reduced motion: the ring jumps, fades remain.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "sibling products shown as options (product__siblings__option)",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "product-item-siblings: sibling-product swatches on product cards",
        },
      ],
      height: 640,
    },
    {
      id: "personalisation",
      name: "Personalisation",
      description:
        "Made-to-order options beside the usual ones: a printed message with a live preview and a character count, a label colour, and an optional photo upload checked for type and size before anything is sent. For gifting and made-to-order goods such as candles, stationery and engraved pieces. The whole block folds away with one checkbox and keeps what was typed.",
      motion:
        "The label preview rises 12px and fades in when personalisation is on (250ms, ease-out) and its paper changes colour (250ms). Ticking the box opens and closes the fields by height (400ms, ease-in-out), the one place height animates, because it is a disclosure. The colour ring slides on a snappy spring. Reduced motion: no rise or slide; the fields still open with a fade.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "product-custom-option: required engraving text with an error, an engraving colour picker and a drag-and-drop upload capped at 5 MB (Noteable preset)",
        },
      ],
      height: 640,
    },
  ],
}
