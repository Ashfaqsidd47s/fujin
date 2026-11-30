import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "frequently-bought-together",
  name: "Frequently bought together",
  category: "product",
  summary:
    "Pairing the product with its companions and adding the set in one action.",
  guidance: [
    "Companions are never pre-ticked or pre-added. The product on the page may start selected; anything else is the shopper's deliberate choice.",
    "The total is the plain sum of the prices shown on each item and changes the moment a selection does. No 'bundle' discount is implied unless one really applies.",
    "Each item's own variant is chosen or shown before it goes in the bag; a size is never guessed for the shopper.",
    "One action adds the whole selection, and the confirmation says what was added and what it cost, in place and to screen readers.",
    "Each item stays reachable on its own: removing one companion never empties the set or hides the others.",
  ],
  variants: [
    {
      id: "checkbox-row",
      name: "Checkbox row",
      description:
        "The product and two companions side by side, joined by plus signs, each with a checkbox on its photo. Unticked items dim, and a summary beside them shows the total for what is ticked, any markdown already included, and one button to add the selection. For accessories that complete a hardware or kit purchase.",
      motion:
        "Ticking an item brings its photo back to full opacity (150ms); the total crossfades with a 4px rise (150ms, ease-out) and is read out politely. The add button swaps label, spinner and tick (150ms) and the bag badge pops. Reduced motion: the total swaps with a fade only.",
      references: [
        {
          theme: "Ella",
          by: "halothemes",
          url: "https://themeforest.net/item/ella-multipurpose-shopify-theme-os-20/9691007",
          note: "'Frequently Bought Together' product-page feature",
        },
        {
          theme: "Kalles",
          by: "The4",
          url: "https://themeforest.net/item/kalles-clean-versatile-shopify-theme/26320622",
          note: "built-in frequently-bought-together block",
        },
        {
          theme: "Ecomus",
          by: "The4",
          url: "https://themeforest.net/item/ecomus-ultimate-shopify-os-20-theme/50243724",
          note: "frequently-bought-together with grouped products",
        },
      ],
      height: 640,
    },
    {
      id: "stacked-list",
      name: "Stacked list with sizes",
      description:
        "An outfit as a list: the shirt and the pieces worn with it, each row with a thumbnail, price, its own size menu and its own Add button, then the total for the set and 'Add all'. Sizes start empty; adding without one marks the row, says what is missing and moves focus to that menu. For apparel and anything where every companion has its own variant.",
      motion:
        "Quiet by design, since this is form-filling: a missing size shows its message in place and focus moves to the menu, with no shake. 'Add all' swaps label, spinner and tick (150ms, ease-out); a row's Add changes to 'Added'. The bag badge pops on a snappy spring. Reduced motion: the button fades instead of rising.",
      references: [
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "Ceramide preset's products bundle: a size select on every product card and one 'Add all to cart' button",
        },
        {
          theme: "Sleek",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/sleek",
          note: "products-bundle section with a variant selector per item",
        },
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "'Complete the set' with a size and metal choice per piece and a running total",
        },
      ],
      height: 640,
    },
    {
      id: "complete-the-look",
      name: "Complete the look",
      description:
        "Small cards in a column beside the buy box (a swipeable row under it on phones), each with a photo, price and a round + that adds the piece in one tap. The same button shows a tick while the piece is in the bag and takes it out again, and a line underneath keeps the running total of what came from the look. For furniture and decor, where the hero product is chosen first and the smaller pieces follow.",
      motion:
        "Tapping + fills the button and swaps the plus for a tick on a snappy spring (scale 0.5 to 1); tapping again reverses it. The running total crossfades with a 4px rise (150ms, ease-out) and the bag badge pops. Reduced motion: the icons swap with a fade and nothing scales.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "complementary products block inside the main product section",
        },
        {
          theme: "Wokiee",
          by: "p-themes",
          url: "https://themeforest.net/item/wokiee-multipurpose-shopify-theme/22559417",
          note: "a buy button on complementary products",
        },
        {
          theme: "Whisk",
          by: "Coquelicot",
          url: "https://themes.shopify.com/themes/whisk",
          note: "complementary-products section on the product page",
        },
      ],
      height: 640,
    },
  ],
}
