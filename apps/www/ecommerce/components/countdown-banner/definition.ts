import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "countdown-banner",
  name: "Countdown banner",
  category: "sections",
  summary: "A dated campaign with a live timer, at section scale.",
  guidance: [
    "Count down to a real, fixed date that is the same for every visitor, and print that date beside the timer. A timer that restarts per visit or per month is a fake deadline, and shoppers learn to ignore it.",
    "Every timer has an end state: at zero it turns into a message and the call to action changes. A section that sits at 00:00:00 selling an offer that has closed is a broken promise.",
    'The timer is role="timer", named with the full end date and read when the shopper reaches it; nothing is announced every second. Only the change to the end state is announced, once.',
    "Before hydration the time is unknown, so the digits show dashes in their final width: no wrong number flashes and nothing shifts when the clock starts.",
    "Digits are tabular and sit in fixed-width cells, so the line never jitters as numbers change. Reduced motion swaps them without rolling.",
  ],
  variants: [
    {
      id: "full-width",
      name: "Full-width image banner",
      description:
        "A photograph edge to edge with a large four-unit timer, the end date in words and one call to action. At zero the whole block changes: the timer becomes a closing message and the action points to new arrivals and membership instead of the sale. The choice for the last days of a site-wide sale, high on the home page.",
      motion:
        "Each digit rolls up as it changes (250ms, ease-out); only the digits that changed move. When the deadline passes the running state fades out (150ms, ease-in) and the closed message rises 8px and fades in (400ms, ease-out), inside a box of fixed height so the page never moves. Reduced motion: digits swap in place and the states cross-fade without rising.",
      references: [
        {
          theme: "Split",
          by: "Krown Themes",
          url: "https://themes.shopify.com/themes/split",
          note: "countdown_banner: a full-screen countdown banner with an explicit time zone, so every visitor shares one deadline",
        },
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "coretex-countdown: an end message, and the call to action hidden once the deadline passes",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: 'full countdown section with role="timer", the end date in its label and an expiration behaviour',
        },
      ],
      height: 640,
    },
    {
      id: "drop-calendar",
      name: "Release calendar",
      description:
        "A dated list of upcoming releases for a brand that sells in drops. The nearest release gets the photograph and the live timer; the rest are rows with a date block, a thumbnail and Remind me. The first reminder asks for an email in a small popover, later ones set and cancel in one press. When a release goes live its timer becomes 'On sale now' and Remind me becomes Shop the release. Choose it for limited runs, colourways and restocks announced in advance; it is wrong for evergreen catalogues.",
      motion:
        "Timer digits roll up as they change (250ms, ease-out). The Remind me bell swaps to a tick with a scale-and-fade (150ms). The popover scales and fades from its trigger (the Fujin popover). At release the timer fades out (150ms, ease-in) and 'On sale now' rises 8px and fades in (400ms, ease-out) in the same reserved band. Reduced motion: digits and icons swap in place, and the live state fades without rising.",
      references: [
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "gs_release_calendar: upcoming launches listed with time, date, vendor and title, on a theme built for drops; its countdown hides the call to action once the deadline passes",
        },
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: 'role="timer" named with the full end date',
        },
      ],
      height: 640,
    },
    {
      id: "sale-strip",
      name: "Sale strip",
      description:
        "A compact band: the offer, a one-line timer and the end date on the left, a rail of the sale products on the right with their sale prices and an always-visible quick add. It sells the sale and the products in the same glance, and suits a home page mid-scroll or the top of a collection. When the sale ends the prices return to normal in place and the heading says so, rather than leaving struck-through prices behind.",
      motion:
        "Timer digits roll up as they change (250ms, ease-out). Arrows page the rail with native smooth scrolling; swipe follows the finger. Quick add swaps plus for a tick with a scale-and-fade (150ms) for two seconds, and the bag count bumps. At the deadline the offer fades out (150ms, ease-in) and the closed message rises 8px into the same reserved box (400ms, ease-out). Reduced motion: no roll, rail jumps without smooth scrolling, states fade only.",
      references: [
        {
          theme: "Purevea",
          by: "G5",
          url: "https://themes.shopify.com/themes/purevea",
          note: "sale_highlight: a countdown next to a slider of products; here the deadline is fixed rather than per visitor",
        },
        {
          theme: "Radian",
          by: "Axiom Themes",
          url: "https://themes.shopify.com/themes/radian",
          note: "countdown with explicit ended text in the discovery drawer",
        },
        {
          theme: "Horizon",
          by: "Shopify",
          note: "quick-add control kept visible on touch devices",
        },
      ],
      height: 640,
    },
  ],
}
