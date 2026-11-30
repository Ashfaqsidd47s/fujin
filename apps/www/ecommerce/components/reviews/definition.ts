import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "reviews",
  name: "Reviews",
  category: "social-proof",
  summary:
    "Product ratings: the summary, the distribution and the reviews themselves.",
  guidance: [
    "Every number is computed from the reviews shown: the average, the bar lengths and the count a filter promises always match what the list then contains.",
    "Each review carries its date, what was bought and, only when it is tied to an order, a 'Verified buyer' label in words; the tick is never the only cue.",
    "Low ratings are shown and sortable like any other. A star filter with no reviews stays in the list, disabled and labelled 'No one-star reviews', rather than disappearing.",
    "Shopper-initiated changes (a filter, a sort, a new page, the next photo) are announced in a polite live region; nothing is read out on load.",
    "Stars are drawn by the shared Rating component, so a screen reader hears 'Rated 4.3 out of 5' instead of five images; star inputs are real radio buttons.",
    "Every control is at least 24 by 24 pixels and keyboard-operable; rails and lightboxes have buttons and arrow keys as well as swipe.",
  ],
  variants: [
    {
      id: "summary-and-list",
      name: "Summary and list",
      description:
        "The full product-page block: a large average, a distribution whose rows filter the list, a fit scale from reviewers' own tags, sorting, helpful votes and numbered pages. Choose it for the main reviews section of a product page, especially in apparel, where fit and the critical reviews decide the purchase.",
      motion:
        "The distribution bars fill from the left once when they scroll into view (scaleX, 700ms, ease-out, 50ms stagger). Filtering dims the other rows (150ms) and the list fades in when its content changes (250ms, ease-out). Changing page moves focus to the list heading and scrolls it into view only if it is above the screen. Reduced motion: the bars appear at their final length, pages jump instead of scrolling smoothly; the fades remain.",
      references: [
        {
          theme: "Avenue",
          by: "Red Plug Design Co.",
          url: "https://themes.shopify.com/themes/avenue",
          note: "product page reviews block: 'Based on N reviews', write a review, the reviews listed below",
        },
        {
          theme: "Flux",
          by: "Mana Themes",
          url: "https://themes.shopify.com/themes/flux",
          note: "rating summary row ('out of 5 · based on 6 reviews') with Verified buyer and the product on each review",
        },
      ],
      height: 800,
    },
    {
      id: "rail",
      name: "Rail",
      description:
        "A horizontal rail of review cards, most helpful first, under the product's overall rating and a link to every review. It keeps the product page short while still showing real voices; choose it for products with many reviews, where a highlight reel serves better than a full list, and link it to the full list rather than replacing it.",
      motion:
        "Swiping and trackpad scrolling are native scroll-snap. The arrow buttons page by a screenful with smooth scrolling and stay accurate under fast repeated clicks; they disable at either end. Read more expands a clamped card in place with no animation. Reduced motion: the buttons jump instead of scrolling smoothly.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "review_slider_pdp: a review slider on the product page (and review_slider_home on the home page)",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "customer-reviews slider section",
        },
        {
          theme: "Startup",
          by: "Pixel Union",
          url: "https://themes.shopify.com/themes/startup",
          note: "product-reviews slider for single-product stores",
        },
      ],
      height: 800,
    },
    {
      id: "photo-gallery",
      name: "Photo gallery",
      description:
        "A mosaic of customer photos; opening one shows the photo beside the full review, the product it shows (linked, with price) and any other photos from the same review. Shoppers step through every photo without closing. Choose it for categories where seeing the thing in a real home or on a real person settles the decision: furniture, homeware, apparel.",
      motion:
        "Tiles ease to 103% scale on hover with a fine pointer (700ms, ease-out). The lightbox fades and scales in from 95% (150ms). Stepping slides the new photo 24px in the direction of travel while it fades (250ms, ease-out). Escape returns focus to the tile of the photo now on screen. Reduced motion: no zoom and no slide; photos crossfade.",
      references: [
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "reviews app prompts shoppers to add a photo to their review; the gallery is where those photos pay off",
        },
        {
          theme: "Wonder",
          by: "UX Experts",
          url: "https://themes.shopify.com/themes/wonder",
          note: "video_reels: customer media where each item carries a card for the product it shows",
        },
      ],
      height: 800,
    },
    {
      id: "write-review",
      name: "Write a review",
      description:
        "The review form a post-purchase email links to: a star rating built from real radio buttons, the variant prefilled from the order, optional brew-method chips, a title and a body with a live character count. Errors appear only after the first submit, are listed in a summary that links to each field, and clear as they are fixed; success shows the review exactly as it will be published, with the option to edit it.",
      motion:
        "Hovering a star with a mouse previews the rating; the chosen star grows to 110% (150ms). After a valid submit the form fades out (150ms, ease-in) and the confirmation rises 12px while fading in (250ms, ease-out), with focus moved to its heading. Reduced motion: no growth and no rise; the confirmation simply fades in.",
      references: [
        {
          theme: "Avenue",
          by: "Red Plug Design Co.",
          url: "https://themes.shopify.com/themes/avenue",
          note: "'Write a review' entry point in the product page reviews widget",
        },
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "review submission handled by a reviews app, with copy inviting shoppers to add a photo",
        },
      ],
      height: 800,
    },
  ],
}
