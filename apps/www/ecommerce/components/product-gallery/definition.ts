import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "product-gallery",
  name: "Product gallery",
  category: "product",
  summary:
    "The product's media: layouts, thumbnails, zoom and a full-screen view.",
  guidance: [
    "Every swipe, drag and pinch has a button or key that does the same thing, so no photo is out of reach without a gesture (WCAG 2.5.7).",
    "Nothing changes on its own: photos move only when the shopper asks, and swiping follows the finger with native scrolling.",
    "Every photo reserves its box before it loads, and one layout keeps one crop, so the page never jumps as images arrive.",
    "Zoom fetches a larger file than the slot needs, so magnified cloth and print stay sharp.",
    "On phones the price and Add to bag stay within about one screen of the top: long photo columns become a carousel.",
    "Full-screen viewers trap focus, close on Escape and hand focus back to the photo that opened them, showing the last photo viewed.",
  ],
  variants: [
    {
      id: "thumbnails-left",
      name: "Thumbnails left",
      description:
        "A vertical strip of thumbnails beside one large photo, with a magnifier under the cursor and a full-screen view on click. The safe default for products bought on detail, such as skincare, jewellery or tailoring, where shoppers want to inspect texture without leaving the page. On phones the strip moves under the photo as a scrolling row.",
      motion:
        "Choosing a thumbnail crossfades the main photo (250ms, ease-in-out). On a fine pointer the photo scales to 2.2× around the cursor (250ms, ease-out) and follows the pointer without easing. The full-screen viewer fades in (150ms) and its photos slide 6% and fade between each other (250ms, ease-in-out). Reduced motion: no magnifier, crossfades only, no sliding.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "product-media-gallery thumbnail layout, magnify.js hover zoom and a full-screen product-media-modal",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: "thumbnail_slider desktop layout whose thumbnails hide on small screens",
        },
        {
          theme: "Keystone",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/keystone",
          note: "cursor-zoom-in and cursor-zoom-out states on the product photo",
        },
      ],
      height: 800,
    },
    {
      id: "stacked-grid",
      name: "Stacked grid",
      description:
        "Every photo on the page at once in a two-column grid, with the buy box sticky beside it so the price and button never scroll away. For considered purchases with several angles worth seeing, such as furniture and textiles. On phones it becomes a swipeable carousel with dots, so the buy box is not pushed a screen down.",
      motion:
        "None on desktop: the shopper's own scroll is the motion, and the buy box simply stays put. On phones the carousel uses native scroll snapping; the dots buttons scroll smoothly to a photo and the active dot changes colour (150ms). Reduced motion: dot buttons jump instead of scrolling smoothly.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "the stacked product-media-gallery layout",
        },
        {
          theme: "Expanse",
          by: "Archetype Themes",
          url: "https://themes.shopify.com/themes/expanse",
          note: "data-media-gallery-layout=stacked",
        },
        {
          theme: "Outsiders",
          by: "Segment",
          url: "https://themes.shopify.com/themes/outsiders",
          note: "documents Stacked and Grid gallery layouts (from its documentation, not seen live)",
        },
      ],
      height: 800,
    },
    {
      id: "carousel",
      name: "Carousel with peek",
      description:
        "One swipeable row of photos where the next one peeks in at the edge, with a counter on the photo and a thumbnail strip and arrows beneath. The mobile-first choice for catalogues shot on plain backgrounds, such as electronics, where every angle matters about equally and a single column of photos would be long.",
      motion:
        "The browser's own scroll snapping moves the photos, so a swipe follows the finger exactly. Arrows and thumbnails scroll smoothly to a photo; the active thumbnail's border changes colour (150ms). The thumbnail strip follows along when photos are swiped. Reduced motion: arrows and thumbnails jump without smooth scrolling.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "the slider product-media-gallery layout",
        },
        {
          theme: "Be Yours",
          by: "RoarTheme",
          url: "https://themes.shopify.com/themes/be-yours",
          note: 'Harmony preset\'s counter-style gallery ("1 / of 25")',
        },
        {
          theme: "Avenue",
          url: "https://themes.shopify.com/themes/avenue",
          note: "main product gallery with numbered thumbnails",
        },
      ],
      height: 800,
    },
    {
      id: "lightbox",
      name: "Lightbox with deep zoom",
      description:
        "A compact mosaic on the page that opens a full-screen viewer with real zoom: pinch, drag, double-tap, scroll wheel, buttons and keys, plus thumbnails and arrow keys between photos. Choose it when the cloth, finish or stitching is the selling point and shoppers need to get closer than any page layout allows.",
      motion:
        "The viewer fades in (150ms). Photos slide 6% and crossfade between each other (250ms, ease-in-out). Double-tap, buttons and keys zoom with PhotoSwipe's curve (333ms, cubic-bezier(0.4, 0, 0.22, 1)); pinch, drag and wheel follow the input with no easing. A swipe that falls short springs back the same way. Page tiles scale to 1.03 on hover (500ms, ease-out). Reduced motion: zoom changes jump, photos crossfade without sliding, no hover scale.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "zoom-dialog and drag-zoom-wrapper: pinch, drag and double-tap zoom with thumbnails",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "PhotoSwipe viewer, the source of the 333ms zoom curve",
        },
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "gallery-viewer full-screen product media",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "gallery-lightbox on the product page",
        },
      ],
      height: 800,
    },
    {
      id: "full-bleed-scroll",
      name: "Full-bleed scroll",
      description:
        "An edge-to-edge row of photographs at one shared height, each keeping its own shape, with short captions and a progress line. For editorial product pages that tell a story, such as single-origin food, craft or a designer's collection, where the context photos matter as much as the packshot. The buy box follows below instead of beside it.",
      motion:
        "Native horizontal scrolling with snap points, so swipes and trackpads behave as everywhere else; the vertical wheel is never taken over. The arrow buttons scroll smoothly by most of a screen. The progress line follows the scroll position directly, with no easing. Reduced motion: the buttons jump instead of scrolling smoothly.",
      references: [
        {
          theme: "Outsiders",
          by: "Segment",
          url: "https://themes.shopify.com/themes/outsiders",
          note: "documents a Horizontal gallery layout (from its documentation, not seen live)",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "image-gallery-rail, a horizontal rail of photographs",
        },
        {
          theme: "Distinctive",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/distinctive",
          note: "a product page layout pitched on bringing the images forward",
        },
      ],
      height: 800,
    },
  ],
}
