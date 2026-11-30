import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "market-selector",
  name: "Market selector",
  category: "navigation",
  summary: "Choosing country, currency and language without losing your place.",
  guidance: [
    "Country and language are two settings, not one. Changing country keeps the shopper's language when the new market offers it and falls back to that market's default only when it does not.",
    "A change applies in place: every price on the page converts together and a polite status line says what changed. Nothing reloads, and the shopper keeps their scroll position.",
    "Languages are written in their own names (Deutsch, 日本語) with a matching `lang` attribute, so they are recognisable to the people who need them and pronounced correctly by screen readers.",
    "Currencies show the code and the symbol (“CAD $”, “AUD $”), because a bare dollar sign is shared by seven of these markets.",
    "Nothing changes the market without the shopper's say: a detected location is only ever a suggestion, with an equally easy way to decline.",
    "A market offered in one language shows “English only” in plain text rather than a menu with a single choice.",
  ],
  variants: [
    {
      id: "dropdowns",
      name: "Inline dropdowns",
      description:
        "Two labelled menus, Country/region and Language, in the footer's bottom row beside the policy links. Countries are grouped by region with the currency beside each name, and typing a letter jumps through the list. The quiet default for stores with a handful of markets, where shoppers who need it know to look at the foot of the page.",
      motion:
        "Menus scale and fade from their trigger (150ms, ease-out); in item-aligned mode they only fade. On a change, every price cross-fades to the new currency (150ms, ease-out) and a confirmation line rises 4px and fades in (250ms, ease-out-quint) in space reserved for it. Reduced motion: the rise is dropped; prices and menus only fade.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "footer section with menus, newsletter, payment icons and the country and language localization forms",
        },
        {
          theme: "Poco",
          note: "`information_bar` carrying the currency and country `localization-form` in one strip",
        },
        {
          theme: "Foodie",
          by: "We are Underground",
          url: "https://themes.shopify.com/themes/foodie/presets/foodie",
          note: "multi-column top bar with a currency picker (`section-top-bar__currency`)",
        },
      ],
      height: 620,
    },
    {
      id: "modal",
      name: "Region dialog",
      description:
        "A region button in the header opens a dialog: a search field that matches country names and currency codes (“eur” lists the euro area), a list grouped by continent with the current market preselected and scrolled into view, and language chips that follow the chosen country. Nothing changes until “Shop in Japan · JPY ¥” is pressed; Cancel and Escape leave everything as it was. For stores selling into many countries, where a menu would be too long to scan.",
      motion:
        "The dialog scales from 95% and fades in (150ms, ease-out) over a fading backdrop, and reverses on close. Chosen rows and language chips change colour over 150ms. After confirming, prices cross-fade to the new currency (150ms). Reduced motion: no scale; the dialog and backdrop appear without transition.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith/presets/zenith",
          note: "`modal-region-selector` and `modal-localization-form`: country and language chosen in a dialog",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian/presets/radian",
          note: "a localization picker paired with a separate selector panel",
        },
        {
          theme: "Multi",
          by: "Mile High Themes",
          url: "https://themes.shopify.com/themes/multi/presets/multi",
          note: "about 27 markets in its country selector, the scale at which search and grouping start to matter",
        },
      ],
      height: 620,
    },
    {
      id: "suggestion-banner",
      name: "Suggestion banner",
      description:
        "A strip above the header for visitors whose location does not match the store's current market: “You are browsing from Germany. Switch to Germany (EUR €)?” with a primary switch button, a “Choose another” link that opens a compact country and language form, and a dismiss button. Whatever the shopper picks, the banner collapses and focus moves to the header's region button, where the setting lives from then on. Use it for stores whose traffic is international; show it once per visit and never switch automatically.",
      motion:
        "On accept, choose or dismiss, the banner's height collapses (400ms, ease-in-out) while its content fades out faster (150ms), so the header rises smoothly instead of jumping. Prices cross-fade to the new currency (150ms). The chooser popover scales and fades from its trigger (150ms). Reduced motion: the banner disappears at once and the popover only fades.",
      references: [
        {
          theme: "Geolocation app",
          by: "Shopify",
          url: "https://apps.shopify.com/geolocation",
          note: "Shopify's own app: recommends a country and language to visitors from their location, as a banner or pop-up they can accept or close",
        },
        {
          theme: "Hyper (Ceramide)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper/presets/ceramide",
          note: "utility top bar with a country selector, the persistent place the choice lives once the suggestion is gone",
        },
      ],
      height: 620,
    },
  ],
}
