import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "mobile-menu",
  name: "Mobile menu",
  category: "navigation",
  summary:
    "Primary navigation on small screens, where a deep category tree has to fit in a drawer.",
  guidance: [
    "Open from a real 44px button in the header or dock, never on load. Focus moves into the menu, is trapped there, and returns to the button that opened it; Escape and a tap outside both close it.",
    'Say where the shopper is: the panel title names the current level, and Back is labelled with where it goes ("Back to Women"), not just an arrow.',
    "Moving between levels moves focus with it: into the first link of a new level, and back to the item that opened it on the way out.",
    "Every row is at least 44px tall and the full width of the panel, so a thumb never has to aim for a word.",
    "Account, store finder and country sit at the foot of the menu, away from the product links, so they are found without competing with them.",
    "Reduced motion keeps every state change but drops the travel: panels appear in place and levels cross-fade.",
  ],
  variants: [
    {
      id: "drill-down",
      name: "Drill-down drawer",
      description:
        "A left drawer whose levels slide sideways like pages: Menu, then Women, then Clothing. The header always says where you are and offers a labelled Back. Each department ends on a campaign tile. Choose it for catalogues three levels deep, where nested accordions would push the links off screen.",
      motion:
        "The hamburger opens the drawer from the left (400ms, ease-out-quint) and it leaves in 250ms (ease-in-quart). Choosing a department slides the child level in from the right while the parent drifts 25% left and fades (400ms, ease-out-quint); Back reverses both. The header title cross-fades (250ms). Reduced motion: the drawer appears in place and levels cross-fade in 150ms with no travel.",
      references: [
        {
          theme: "Startup",
          by: "Pixel Union",
          url: "https://themes.shopify.com/themes/startup",
          note: "drawer with tiered fly-outs and a back button (drawer-submenu-flyout, drawer-back-button, drawer-link-tier-N)",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "drill-down panels in the mobile drawer (mobile-sliderule)",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "menu drawer that moves focus into each submenu and back, and traps it while open",
        },
      ],
      height: 780,
      viewport: "mobile",
    },
    {
      id: "accordion",
      name: "Accordion panel",
      description:
        "One scrolling panel where departments open in place, and a second level can open inside them, so shoppers can compare Seating and Tables without leaving the list. Two collection tiles follow the links, and account, showroom booking and the country menu are pinned in a footer. Choose it for mid-sized catalogues where seeing the whole tree at once matters more than depth.",
      motion:
        "The drawer slides in from the left (400ms, ease-out-quint) and out in 250ms (ease-in-quart). Sections open by animating their height (200ms, ease-out) while the chevron turns 180°; nested sections do the same. The country menu scales and fades from its trigger. Reduced motion: the drawer appears in place and sections open instantly.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "left drawer built from collapsible panels (header-sidebar-collapsible-panel)",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "disclosure caret that turns 180° as a section opens (icon-caret)",
        },
      ],
      height: 780,
      viewport: "mobile",
    },
    {
      id: "fullscreen",
      name: "Full-screen overlay",
      description:
        "The whole screen becomes the menu: a handful of collections set large in serif, each with its product count, a quiet row of secondary links, and one featured product at the foot. The close button sits exactly where the menu button was. Choose it for small, editorial catalogues with five or six destinations, where the menu is part of the brand; it does not scale to a deep tree.",
      motion:
        "The overlay fades in (250ms, ease-out-quint) and out faster (150ms, ease-in-quart); it never slides, because it is the whole screen. The links rise 24px and fade in, 50ms apart (250ms each), and the featured block starts with the last link, so the entrance is complete by 450ms. On fine pointers, hovering one link dims the others (150ms). Reduced motion: no stagger or rise; the overlay appears in place.",
      references: [
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "full-screen menu in the header (full-menu)",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "small 20px rises in a 50ms stagger, gated behind reduced motion",
        },
      ],
      height: 780,
      viewport: "mobile",
    },
    {
      id: "bottom-tab-bar",
      name: "Bottom tab bar",
      description:
        "An app-style dock fixed to the bottom of the screen with Home, Menu, Search and Bag, where the thumb already is. Menu, Search and Bag each open a bottom sheet; the bag badge bumps when something is added. From 640px the dock floats as a centred pill. Choose it for repeat-purchase stores such as groceries and coffee, where shoppers come back to search and reorder; it must never sit on top of a sticky add-to-cart bar.",
      motion:
        "Sheets rise from the bottom (400ms, ease-out-quint) and drop back in 250ms (ease-in-quart). A single marker slides between tabs to show which sheet is open (snappy spring). Adding to the bag pops its badge from 1.6x to its size on a snappy spring, and the card's button swaps to Added with a short slide-and-fade (150ms). Reduced motion: sheets appear in place, the marker jumps and the badge simply changes; the addition is still announced politely.",
      references: [
        {
          theme: "Tokyo",
          by: "Truly Fine Pixels",
          url: "https://themes.shopify.com/themes/tokyo",
          note: "mobile dock fixed to the bottom of the screen (mobile_dock)",
        },
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "sticky bottom bar with Menu, Search, Shop and Cart that reacts to add to cart (mobile_sticky_bar)",
        },
        {
          theme: "Toyo",
          by: "MUUP",
          url: "https://themes.shopify.com/themes/toyo",
          note: "five-column mobile sticky bar whose search opens a modal (mobile-sticky-bar)",
        },
      ],
      height: 780,
      viewport: "mobile",
    },
  ],
}
