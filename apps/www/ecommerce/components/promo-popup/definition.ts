import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "promo-popup",
  name: "Promo popup",
  category: "engagement",
  summary: "Timed and triggered offers that ask for attention politely.",
  guidance: [
    "Never on page load. A popup waits until the shopper has seen something worth staying for (40% scroll depth, exit intent, a second product page), never appears during checkout, and is shown at most once every 14 days.",
    "Declining is neutral and as easy as accepting: a close button, Escape and a plain 'Not now'. No guilt-trip decline copy, no countdown that restarts for every visitor.",
    "Only one popup at a time, and a dismissal is remembered: a store keeps it in a first-party cookie or localStorage so the same offer does not return on the next page.",
    "Blocking popups trap focus and return it to where the shopper was; non-blocking cards and bars leave focus alone and announce themselves politely instead.",
    "Forms keep what was typed if the popup is closed, accept pasted addresses, explain errors in words and end in a real confirmation with the code in hand.",
  ],
  variants: [
    {
      id: "newsletter-dialog",
      name: "Newsletter dialog",
      description:
        "A centred dialog split between a photograph and a sign-up form, ending in a confirmation that hands over the welcome code with a copy button. The strongest ask, so use it sparingly: trigger it at 40% scroll depth or on exit intent, cap it at once every 14 days, and skip it for subscribers and on checkout. On a phone the photograph becomes a short band above the form.",
      motion:
        "The backdrop fades in while the dialog fades and scales from 96% (250ms, ease-out); it leaves faster (150ms, ease-in). The form and the confirmation cross-fade with a small rise (250ms, ease-out), and the copy icon swaps to a tick (150ms). Reduced motion: the dialog appears without scaling and the panels swap without moving.",
      references: [
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "newsletter popup triggered at 40% scroll or on exit intent, with a 14-day frequency cap",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "newsletter popup in the overlay group, shown after a delay rather than on load",
        },
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "overlay newsletter with exit-intent and scroll-percentage triggers and an expiry",
        },
      ],
      height: 720,
    },
    {
      id: "corner-card",
      name: "Corner card",
      description:
        "A small card that slides into the bottom corner without a backdrop, so the page stays usable around it: a product thumbnail, one offer, a copyable code and a link. The polite default for sample and gift-with-purchase offers. Show it after 40% scroll on a product page, once every 14 days, and remember the dismissal. Because it is not modal it never takes focus; it is announced politely instead, and Escape closes it from anywhere on the page. On a phone it spans the width above the bottom edge.",
      motion:
        "Slides up 24px and fades in (400ms, ease-out); leaves by dropping 16px and fading (250ms, ease-in). The copy icon swaps to a tick (150ms). Reduced motion: the card fades in and out without moving.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "notification_banner as a bottom-right popup with delay or scroll-position triggers, frequency limits and Escape to close",
        },
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "bottom-right popup card instead of a centred modal",
        },
        {
          theme: "Reformation",
          by: "Fuel Themes",
          url: "https://themes.shopify.com/themes/reformation",
          note: "40% scroll-depth trigger with a 14-day cap",
        },
      ],
      height: 720,
    },
    {
      id: "offers-drawer",
      name: "Offers drawer",
      description:
        "A side drawer that collects what is new and every running offer behind a persistent 'New & offers' tab, with copyable codes and a plain end date for each. It replaces popups rather than adding one: nothing opens by itself, and shoppers come to the offers when they want them. Choose it for stores with several overlapping promotions. The weekend offer states its end and the whole days left; it does not tick by the second.",
      motion:
        "The drawer slides in from the right edge (300ms, ease-out) over a fading backdrop and leaves faster (200ms, ease-in). The tab underline glides between New and Offers (200ms, ease-out). The copy icon swaps to a tick (150ms). Reduced motion: the drawer appears without sliding and the underline jumps.",
      references: [
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "discovery_drawer: a global side drawer with New and Offers tabs, a countdown and copy-code buttons",
        },
        {
          theme: "Hyper",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "Ceramide preset's spotlight-picks drawer listing offers with copy-to-clipboard codes",
        },
      ],
      height: 720,
    },
    {
      id: "bottom-bar",
      name: "Bottom bar",
      description:
        "A slim bar along the bottom edge with one sentence and one action, here a first-order code applied to the bag in a tap. The least intrusive ask: nothing is covered but a strip of page, and the page gains room at its end so the last row is never hidden. Show it once per visit after a second product view, never on the cart or checkout, and remember the dismissal. It does not take focus; Escape closes it from anywhere.",
      motion:
        "Rises from below the edge (300ms, ease-out) and drops away faster (200ms, ease-in). The action's label swaps to a tick and 'Applied' in place, keeping its width. Reduced motion: the bar fades in and out without moving.",
      references: [
        {
          theme: "Zenith",
          by: "Apparent Collective",
          url: "https://themes.shopify.com/themes/zenith",
          note: "notification_banner ships barOpenSlide and barBottomOpenSlideFade keyframes for a bar rising from the bottom edge, with Escape to close",
        },
        {
          theme: "Ignite",
          by: "Benchmark Themes",
          url: "https://themes.shopify.com/themes/ignite",
          note: "Peak preset's closable promotional ribbons",
        },
      ],
      height: 720,
    },
  ],
}
