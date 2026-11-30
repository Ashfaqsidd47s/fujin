import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "blog-cards",
  name: "Blog cards",
  category: "social-proof",
  summary: "Journal and editorial content surfaced on commerce pages.",
  guidance: [
    "Each card is one link named by its title; the link's hit area covers the whole card, so the image, excerpt and date are clickable without becoming extra tab stops.",
    "Every card says what it is and what it costs to read: a category, a reading time and a real date in a <time> element.",
    "Images are cropped to one ratio per layout and given the space they need before they load, so the grid never jumps.",
    "Hover zoom is an enhancement for fine pointers only (3%, 700ms); touch screens and reduced motion get a still photograph.",
    "Category labels on cards are plain text, never a second link inside the card's link; filtering by topic happens in controls above the cards.",
  ],
  variants: [
    {
      id: "featured-and-list",
      name: "Featured and list",
      description:
        "One lead story beside a list of three. On wide screens the lead's title and excerpt sit on its photograph over a scrim, and the photo stretches to the height of the list; on narrow screens the photo goes full-bleed with the words below. Choose it for a home-page journal block where one story should clearly lead.",
      motion:
        "On a fine pointer, hovering a card eases its photo to 103% (700ms, ease-out-quint) and underlines the title. 'All stories' nudges its arrow 2px (150ms). Nothing animates on load. Reduced motion and touch: no zoom.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "featured-blog section built from the article-card snippet",
        },
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk",
          note: "'Seasonal recipes' blog section with one featured article among the cards",
        },
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "blog-posts section on the home page",
        },
      ],
      height: 720,
    },
    {
      id: "grid",
      name: "Grid",
      description:
        "Three across (two on tablets, one on phones) with the category on the photo, a reading time, an excerpt, the date and the author. Topic chips above it filter in place, with counts, and the remaining cards move into their new cells. Choose it for a journal landing page or a long home-page section with several kinds of story.",
      motion:
        "Choosing a topic fades out the cards that leave (150ms, ease-in) while those that stay glide to their new cells on a soft spring and newcomers fade and grow from 97% (250ms, ease-out). The new count is announced politely. Hover zooms the photo to 103% on fine pointers (700ms). Reduced motion: cards swap with a fade only, no movement or zoom.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "blog posts section; cards rise 30px over 0.25s with a 0.1s stagger",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "featured-blog-posts section and editorial blog grid",
        },
        {
          theme: "Stiletto",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/stiletto",
          note: "blog posts section on the home page",
        },
      ],
      height: 720,
    },
    {
      id: "rail",
      name: "Rail",
      description:
        "A horizontal rail of journal stories for the bottom of a product page, titled after the product. Stories that mention the product come first and say which other products they cover; the rail lines up with the page edge, scrolls to the screen edge and shows part of the next card. Choose it for products that need explaining (skin care, coffee, technical gear), where a how-to sells better than another product row.",
      motion:
        "Swiping and trackpad scrolling are native scroll-snap. The arrows page by a screenful with a smooth scroll, and are marked unavailable at either end rather than disabled, so focus stays put. Tabbing to a card scrolls the whole card into view. Hover zooms the photo to 103% on fine pointers (700ms). Reduced motion: the rail jumps instead of scrolling smoothly, and there is no zoom.",
      references: [
        {
          theme: "Blaze",
          by: "Almost Perfect Studio",
          url: "https://themes.shopify.com/themes/blaze",
          note: "featured-blog section on a food and drink store",
        },
        {
          theme: "Eurus (Arise)",
          by: "BSS Commerce",
          url: "https://themes.shopify.com/themes/eurus",
          note: "product tabs that link each ingredient to a 'Read full ingredient journal' story",
        },
      ],
      height: 720,
    },
  ],
}
