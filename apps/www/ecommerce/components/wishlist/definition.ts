import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "wishlist",
  name: "Wishlist",
  category: "engagement",
  summary:
    "Saving products for later, from the heart on a card to the saved list.",
  guidance: [
    "The heart is always visible and at least 40 pixels across, on touch as well as with a mouse; it is a toggle button whose name stays 'Save <product>' while aria-pressed carries the state.",
    "Saving is confirmed three ways: the heart fills, the header count rolls up, and a polite live region names the product and the new total. Nothing opens or redirects.",
    "A saved item remembers the variant it was saved in (colour, size, scent), so moving it to the cart adds exactly that.",
    "Removing is undoable in place ('Removed … Undo') without a timer, and focus moves to the next item rather than falling to the page.",
    "Sold-out items stay on the list with their restock note instead of an add button; a wishlist is the shopper's record, not a shelf to tidy.",
    "A guest's list is kept on the device and says so, with a sign-in link to keep it everywhere; never ask for an account before the first save.",
  ],
  variants: [
    {
      id: "heart",
      name: "Heart on cards",
      description:
        "The smallest wishlist: a heart on every product photograph and a count beside the bag in the header, which links to the saved list. Choose it for browse-heavy catalogues such as fashion, where shoppers collect candidates across many pages before deciding. The research found a wishlist mark in Xtra's header and wishlist features listed by the big ThemeForest themes, but no native Theme Store implementation to copy, so the interaction is designed from first principles.",
      motion:
        "Saving pops the heart from 60% to full size on a snappy spring (stiffness 520, damping 38) as it fills; unsaving only changes the fill. The header heart bumps from 125% on the same spring when the count grows, and the badge number rolls up (or down on removal) over 250ms, ease-out. The badge itself scales in from 40% the first time. Reduced motion: no scaling or rolling; the fill and the number change in place.",
      references: [
        {
          theme: "Xtra",
          url: "https://themes.shopify.com/themes/xtra",
          note: "wishlist icon with its own place in the header",
        },
        {
          theme: "Ella",
          by: "halothemes",
          url: "https://themeforest.net/item/ella-multipurpose-shopify-theme-os-20/9691007",
          note: "lists a wishlist among its product-card features (ThemeForest)",
        },
        {
          theme: "Minimog",
          by: "FoxEcom",
          url: "https://themeforest.net/item/minimog-the-high-converting-shopify-theme/33380968",
          note: "lists a wishlist alongside quick view and compare (ThemeForest)",
        },
      ],
      height: 720,
    },
    {
      id: "drawer",
      name: "Saved list in a drawer",
      description:
        "The saved list opens from the header heart in a side drawer, over whatever page the shopper is on. Each line keeps its saved colour or size and stock note, with Move to cart and Remove; Move all adds every available item at once and sold-out items stay behind. Removal shows an Undo row until the drawer closes. Choose it when the wishlist is a working list people return to mid-browse, as with furniture and homeware bought room by room. Designed from first principles: the research found no theme with a native wishlist drawer.",
      motion:
        "The drawer slides in from the right (300ms, ease-out) and out faster (200ms, ease-in) over a fading backdrop; focus moves in and returns to the header heart on close. A moved item fades out (150ms, ease-in) and the rows below slide up on a soft spring (stiffness 260, damping 30). The Save button's heart pops on the snappy spring and the header badge rolls. Reduced motion: no slide and no row movement; rows and drawer appear and disappear in place.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "drawer pattern and focus handling, taken from its cart drawer",
        },
        {
          theme: "Kalles",
          by: "The4",
          url: "https://themeforest.net/item/kalles-clean-versatile-shopify-theme/26320622",
          note: "lists a built-in wishlist (ThemeForest); the drawer form is ours",
        },
      ],
      height: 720,
    },
    {
      id: "page",
      name: "Wishlist page",
      description:
        "A full page of saved products: saved size or scent, current price with a note when it has dropped since saving, add to bag on each card, Share list and Clear list. Removing or clearing shows Undo in a reserved line, and an empty list turns into a short explanation with a few products to start from, each one heart away from rebuilding the list. Choose it as the destination of the header heart for any store, and for considered purchases such as skin care where people compare before buying. Designed from first principles; the research found no Theme Store theme with a native wishlist page.",
      motion:
        "A removed card fades and shrinks to 96% (150ms, ease-in) while the rest of the grid closes the gap on a soft spring. Restored cards fade and grow back in (250ms, ease-out). 'Added' swaps in a tick with a scale-and-fade (150ms) for two seconds. Reduced motion: cards fade only and the grid reflows without movement.",
      references: [
        {
          theme: "Ella",
          by: "halothemes",
          url: "https://themeforest.net/item/ella-multipurpose-shopify-theme-os-20/9691007",
          note: "lists a wishlist page among its features (ThemeForest)",
        },
        {
          theme: "Porto",
          by: "obest",
          url: "https://themeforest.net/item/porto-ultimate-responsive-shopify-theme/19162959",
          note: "lists an AJAX wishlist (ThemeForest)",
        },
      ],
      height: 720,
    },
  ],
}
