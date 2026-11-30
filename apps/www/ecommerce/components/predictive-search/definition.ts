import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "predictive-search",
  name: "Predictive search",
  category: "navigation",
  summary:
    "Search that answers as you type, with suggestions, products, collections and pages.",
  guidance: [
    "Search 200ms after the last keystroke. Each new keystroke cancels the request in flight, and answers are cached per query, so going back to an earlier query is instant.",
    "Focus stays in the field. ArrowUp and ArrowDown move a highlight announced through aria-activedescendant and wrap at both ends; Enter opens the highlighted result, or searches for what is typed; Escape closes.",
    'A polite live region announces the count when an answer arrives ("2 products, 1 collection and 1 page for head"), never on every keystroke.',
    "The first query shows a skeleton. After that the previous results stay on screen, dimmed, until the next answer lands, so the panel never flashes empty.",
    "No dead ends: when nothing matches, offer the corrected spelling if it would find something, and a few searches that do.",
    "Mark the part of each result that matched what was typed; completions do the opposite and set the words the shopper would gain in bold.",
  ],
  variants: [
    {
      id: "dropdown",
      name: "Header dropdown with scope",
      description:
        "A wide field in the header with a category menu built into its left edge, and a panel beneath that answers in four groups: completions, products, collections and pages. Before typing it offers popular searches and bestsellers. Choose it for large catalogues where shoppers know the department they want and the header has room for a real field.",
      motion:
        "The panel fades in and drops 6px into place (250ms, ease-out) and fades out in 150ms (ease-in). Results update in place: while a new answer is on its way the previous one stays, dimmed to 60% (150ms), so nothing flashes; the skeleton only appears on the very first query. Reduced motion: the panel fades without moving; the skeleton does not pulse.",
      references: [
        {
          theme: "Cornerstone",
          by: "Fluorescent Design Inc.",
          url: "https://themes.shopify.com/themes/cornerstone",
          note: "search scope dropdown of product types beside the field (Barista preset)",
        },
        {
          theme: "Enterprise",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/enterprise",
          note: "product-type filter on the header search, with a reset (Homestead preset)",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "category dropdown next to the search field (Trove preset)",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "aria-activedescendant with wrapping arrow keys, a live result count and per-query caching",
        },
      ],
      height: 760,
    },
    {
      id: "overlay",
      name: "Full-width overlay",
      description:
        "A search icon drops a full-width panel from the top of the screen with a large field. Before typing it is merchandised: trending searches, four popular products and popular collections. Typing turns it into completions above a grid of product tiles, then matching collections. Choose it for visual catalogues such as furniture and interiors, where a picture identifies the product faster than its name.",
      motion:
        "The panel slides down from the top edge (400ms, ease-out-quint) and back up in 250ms (ease-in-quart) over a fading scrim. Each new set of results rises 8px and fades in, 30ms apart (250ms, ease-out); while the next answer loads, the current tiles dim to 60%. A highlighted tile's photo eases up to 103% (500ms). Reduced motion: the panel appears in place, tiles only fade, and the photo does not zoom.",
      references: [
        {
          theme: "Wonder",
          url: "https://themes.shopify.com/themes/wonder",
          note: "merchandised empty state with trending searches, popular products and popular collections before typing (Nook preset)",
        },
        {
          theme: "Broadcast",
          by: "Presidio",
          url: "https://themes.shopify.com/themes/broadcast",
          note: "search panel that drops down from the header (header-search-popdown)",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "results that rise and fade in (search-element-slide-in-bottom) after a 200ms debounce",
        },
      ],
      height: 760,
    },
    {
      id: "drawer",
      name: "Side drawer with history",
      description:
        "Search opens in a drawer from the right, and its empty state remembers the shopper: recent searches that can each be removed, and the pieces they looked at last. Typing shows completions, product rows and help pages. Choose it for fashion and other repeat-browsing stores, where people come back for the coat they were considering.",
      motion:
        "The drawer slides in from the right (400ms, ease-out-quint) and out in 250ms (ease-in-quart). Removing a recent search or clearing a list fades the rows (150ms, ease-in), then closes their height (250ms, ease-in-out) so the rest slides up. Results update in place, dimming to 60% while the next answer loads. Reduced motion: the drawer appears in place and removed rows simply go.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "predictive search in a side drawer (search-drawer, axiom-predictive-search)",
        },
        {
          theme: "Seventh",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/seventh",
          note: "search as a drawer, grouped with the navigation and cart drawers",
        },
        {
          theme: "Capital",
          by: "Eight Themes",
          url: "https://themes.shopify.com/themes/capital",
          note: "search drawer",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/horizon",
          note: "empty state with recently viewed products that animate out when cleared",
        },
      ],
      height: 760,
    },
    {
      id: "tabbed-results",
      name: "Tabbed results",
      description:
        "A search dialog that sorts what it finds: a row of suggested searches as chips, then tabs for Products, Collections and Articles, each with its count, so a shopper looking for a brew guide is not wading through coffee bags. A tab with nothing in it points to one that has something. Full screen on phones. Choose it for stores with real editorial content alongside the catalogue, such as recipes, guides or journals.",
      motion:
        "The dialog scales up from 95% and fades in (150ms, ease-out). The tab underline slides to the chosen tab (200ms, ease-out) and the list cross-fades (150ms). While the next answer loads, the counts and list dim to 60%. Reduced motion: the dialog and underline change without movement; the list still cross-fades.",
      references: [
        {
          theme: "Poco",
          by: "Webibazaar Templates",
          url: "https://themes.shopify.com/themes/poco",
          note: "quoted suggestion chips, then tabs Products (50) / Collections (7) / Articles (8)",
        },
        {
          theme: "Shine",
          url: "https://themes.shopify.com/themes/shine",
          note: "predictive search across products, articles, pages and collections",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "live status announcing the result count; empty queries are not submitted",
        },
      ],
      height: 760,
    },
  ],
}
