import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "ugc-gallery",
  name: "UGC gallery",
  category: "social-proof",
  summary: "Customer photos and social posts, linked to the products in them.",
  guidance: [
    "Tag a post only with products that can be seen in the photograph. A photo with nothing recognisable in it is not tagged with something plausible.",
    "Credit every post: the author's handle and how long ago it was posted sit with the photo, and the section says that photos are shared with permission.",
    "Anything revealed on hover is also revealed by keyboard focus, and on touch it is shown from the start. Buying from a post never depends on a hover.",
    "Adding to the bag confirms in place (the button turns to a tick, the header count changes) and is announced politely; the shopper is never taken away from the gallery.",
    "Captions are the customer's words, kept short; the product name and price are the store's, set apart from them.",
  ],
  variants: [
    {
      id: "grid",
      name: "Grid with shop overlay",
      description:
        "A square grid of posts. Hovering or focusing a tile darkens it and shows the author, the caption and the tagged products with a quick add. Choose it for a dense, Instagram-like wall on the home page where the photographs do most of the work.",
      motion:
        "On hover or focus-within the overlay fades in (250ms, ease-out) and the photo eases up to 104% scale (700ms, ease-out), hover only on fine pointers. Adding swaps the plus for a tick with a quick scale-and-fade (150ms). Reduced motion: no scale; the overlay still fades.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "social_grid section: a grid of social posts linked to products",
        },
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "gs_social_media_grid, and UGC cards that credit the @handle",
        },
        {
          theme: "Vetro",
          by: "The4",
          url: "https://themes.shopify.com/themes/vetro",
          note: "Instagram grid on a beauty home page",
        },
      ],
      height: 720,
    },
    {
      id: "rail-with-products",
      name: "Rail with products",
      description:
        "A horizontal rail of posts, each with the product it shows set beneath it: thumbnail, name, price and an add button. Nothing is hidden behind a hover, so it suits mobile-heavy stores and catalogues where the product is not obvious from the photo alone (a coffee, a jar of honey).",
      motion:
        "The rail scrolls natively with snap points; the arrow buttons page by about a rail's width with smooth scrolling (instant under reduced motion). Adding swaps the plus for a tick (150ms scale-and-fade) and bumps the header count.",
      references: [
        {
          theme: "Hyper (Ceramide)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper/presets/ceramide",
          note: "shop_the_feed cards: avatar and @handle above, the photo, a product strip below",
        },
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "shoppable_videos: vertical cards, each with an attached product and quick add",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "video_shoppable: a product mini-card with title, price and quick add on each slide",
        },
      ],
      height: 720,
    },
    {
      id: "post-dialog",
      name: "Post dialog",
      description:
        "A compact row of posts, each opening a dialog with the photo large on one side and the tagged products beside it, with option selects and add to bag. Choose it when posts carry several products or the products need a size, so shopping deserves more room than a tile can give.",
      motion:
        "The dialog fades and scales in from 95% (150ms, ease-out). Moving between posts with the buttons or arrow keys cross-fades the photo (250ms, ease-in-out). Tiles ease the photo up to 104% on hover (700ms). Reduced motion: no scaling; fades only.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "social_grid section: the grid of social posts this opens from",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "gallery-lightbox: a grid that opens a lightbox with previous and next labels",
        },
      ],
      height: 720,
    },
  ],
}
