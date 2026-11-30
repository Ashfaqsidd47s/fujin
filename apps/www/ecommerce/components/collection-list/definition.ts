import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "collection-list",
  name: "Collection list",
  category: "sections",
  summary: "Entry points into the catalogue's departments.",
  guidance: [
    "Each collection is one link named by its title (and count, where shown); the photograph is decorative, so the name is never read twice.",
    "Text on photographs sits on a scrim or solid label card limited to the label's area, and is checked at 1280, 820 and 390 pixels because the crop changes.",
    "Hover effects (slow zoom, preview swap) are for fine pointers and also follow keyboard focus; on touch, whatever hover would reveal is shown inline instead.",
    "Rails and carousels scroll natively with snap points, never advance on their own, and always offer buttons or arrow keys as well as swiping.",
    "Reduced motion removes every zoom, scale and rise: reveals only fade, and buttons jump straight to their slide.",
  ],
  variants: [
    {
      id: "grid-tiles",
      name: "Grid of image tiles",
      description:
        "Portrait photographs, one per collection, with the name and count set on the image. The dependable default for five to nine departments with strong photography; three across on desktop and two on phones, so every department is visible without a carousel.",
      motion:
        "Tiles rise 16px and fade in once as the grid enters view (700ms, ease-out, 50ms apart). On hover with a fine pointer, or on keyboard focus, the photograph zooms slowly to scale 1.05 (1.5s, ease-out) and the arrow nudges up and right (200ms). Reduced motion: no zoom and no rise; tiles only fade in.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "collection-list section: a grid of collection cards",
        },
        {
          theme: "Impact",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/impact",
          note: "image zoom on hover over 1.5s with cubic-bezier(.22,1,.36,1), fine pointers only",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "link-over-image zoom: scale 1.06 over 2s",
        },
      ],
      height: 720,
    },
    {
      id: "round-chips",
      name: "Round chips rail",
      description:
        "A single row of circular thumbnails with short labels that scrolls sideways, mixing curated links (bestsellers, new) with collections. Compact enough to sit under the header or at the top of a collection page; choose it when there are more than six destinations and the products photograph well cropped to a circle.",
      motion:
        "The rail scrolls natively with snap points; the arrows page it by most of a screen with smooth scrolling (instant under reduced motion) and disable at either end. Hovering a chip zooms its photograph to 1.06 (500ms, ease-out) and darkens its ring (200ms). Choosing a chip moves the solid ring to it and the heading below cross-fades with a 6px rise (250ms in, 150ms out). Reduced motion: no zoom or rise; the heading only fades.",
      references: [
        {
          theme: "Keystone",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/keystone",
          note: "navigation_links: rounded-full image avatars with labels beneath",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "circular collection bubbles",
        },
        {
          theme: "Exhibit",
          by: "Switch",
          url: "https://themes.shopify.com/themes/exhibit",
          note: "shop-by-style tiles with a hover scale of 1.03 over 300ms",
        },
      ],
      height: 720,
    },
    {
      id: "hover-list",
      name: "Typographic hover list",
      description:
        "Collection names set very large, each with its product count, beside one sticky photograph that changes to whichever name is hovered or focused. For brands with a confident type voice and a short list of departments; it reads as an index rather than a gallery. On touch screens and below desktop width each row carries its own thumbnail and line of copy instead.",
      motion:
        "Hovering or focusing a name cross-fades the preview to its photograph while it settles from scale 1.04 to 1 (500ms, ease-out); the other names dim (200ms) and the arrow slides in beside the active one (300ms). Nothing moves until the shopper points at or tabs to a name. Reduced motion: the photograph only cross-fades and the arrow appears without sliding.",
      references: [
        {
          theme: "Borders",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/borders",
          note: "huge uppercase collection list with product counts and a sticky image block",
        },
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "links_list: big uppercase names that show a category image on hover",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "collection-links: a text list of collections with an image preview on hover",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "collections-hover: hover a collection name to swap the image",
        },
      ],
      height: 720,
    },
    {
      id: "focus-carousel",
      name: "Centre-focus carousel",
      description:
        "One collection at a time, large and centred, with its neighbours receding at either side. It gives each department a full campaign image and a sentence of copy, so it suits stores with few collections and a story for each; avoid it when shoppers need to compare departments at a glance, because only one is legible at once.",
      motion:
        "The row scrolls natively with centre snap points; arrows, dots, Left/Right keys and pressing a side slide all centre it with smooth scrolling. The slide nearest the centre grows to full size and opacity while the others shrink to 0.88 and fade to 60% (500ms, ease-out); its call to action fades in (300ms). Reduced motion: no scaling and instant scrolling; only the opacity changes.",
      references: [
        {
          theme: "Shapes",
          by: "Switch",
          url: "https://themes.shopify.com/themes/shapes",
          note: "collection_focus_carousel: slides at three-fifths width with the active slide emphasised",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "collection-list-slider: a slider of collection tiles",
        },
      ],
      height: 720,
    },
    {
      id: "bento",
      name: "Bento with a lead department",
      description:
        "One department takes half the grid at double height, with its own sub-links and copy, and the others sit around it as smaller tiles with solid label cards. Choose it when one department carries the business or the season (sofas in autumn, outerwear in winter) and the rest are supporting; with equal departments the grid of tiles is fairer.",
      motion:
        "The lead tile rises 16px and fades in as the grid enters view, and the small tiles follow 50ms apart (700ms each, ease-out). On hover with a fine pointer, or on keyboard focus for the small tiles, photographs zoom to 1.04 over 1s (ease-out) and the label arrow nudges right (200ms). Reduced motion: no zoom or rise; tiles only fade in.",
      references: [
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "bento-grid snippet: mixed-size tiles in one grid",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "collage section: a mixed-size grid of image and collection tiles",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "mosaic: tiles mixing media and text",
        },
      ],
      height: 720,
    },
  ],
}
