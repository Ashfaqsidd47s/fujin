import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "faq",
  name: "FAQ",
  category: "social-proof",
  summary: "Answers to common questions, grouped and searchable.",
  guidance: [
    "Questions are written the way shoppers ask them, and answers lead with the fact (the number of days, the price, yes or no) before the explanation.",
    "Several answers can be open at once, so opening one never collapses another and moves the page under the pointer.",
    "Closed answers stay findable: browser find-in-page reaches them, and a search opens the answers it matched so the highlighted words are on screen.",
    "Every FAQ ends at a person: a way to write or chat, with real hours and reply times, placed where a shopper who did not find an answer is looking.",
    "Each question is a real button inside a heading, at least 44 pixels tall; topics are tabs with arrow-key navigation that follows the layout.",
    "Only opening and closing animates (height, 200ms); under reduced motion answers open instantly and nothing slides.",
  ],
  variants: [
    {
      id: "accordion",
      name: "Accordion",
      description:
        "One numbered column of questions with an 'Open all answers' control and a contact panel at the end. Closed answers are kept as hidden-until-found, so Ctrl+F finds and opens them. The default for a short, pre-purchase FAQ of up to about ten questions on a product or brand page.",
      motion:
        "An answer opens by animating its height (200ms, ease-out) while the chevron turns 180°. 'Open all' opens every answer at once with the same transition. The contact link's arrow nudges 2px on hover (150ms). Reduced motion: answers open and close instantly.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "collapsible-content section: an FAQ accordion; caret rotates 180° on open",
        },
        {
          theme: "Bullet",
          by: "OpenThinking",
          url: "https://themes.shopify.com/themes/bullet",
          note: "'Before you buy' FAQ with how-to-use and routine-order answers inside it",
        },
        {
          theme: "Stockmart",
          by: "Segment",
          url: "https://themes.shopify.com/themes/stockmart",
          note: "FAQ accordion with numbered questions",
        },
      ],
      height: 720,
    },
    {
      id: "categorised",
      name: "Categorised",
      description:
        "A help page split into topics: a side list with question counts on desktop, a scrolling row of tabs on mobile, the chosen topic's questions beside it and a 'Talk to a person' panel under the topics. Choose it once there are more than about twelve questions that fall into clear groups such as delivery, returns and care.",
      motion:
        "The active-topic marker slides to the chosen tab (200ms, ease-out). The new topic's questions fade in and rise 8px (250ms, ease-out); the first topic is visible on load without animating. On mobile the tab row scrolls the chosen topic fully into view. Answers open by height (200ms). Reduced motion: no rise, the row jumps instead of scrolling smoothly, answers open instantly.",
      references: [
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "FAQ with a support panel beside the accordion: email, hours and average response time",
        },
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "collapsible-content rows as the base for each topic's questions",
        },
      ],
      height: 720,
    },
    {
      id: "searchable",
      name: "Searchable",
      description:
        "A support centre led by a search field and popular-search chips. Typing narrows the list to answers containing every word, marks the words in questions and answers, and opens the first few answers that matched. With no results it says so plainly and offers chat and email, carrying the shopper's words over. Choose it for stores with technical products and many questions, where shoppers arrive with a specific problem.",
      motion:
        "Filtering is instant, with no animation on each keystroke. Auto-opened answers expand by height (200ms, ease-out). The empty state fades in (250ms, ease-out). The result count is announced to screen readers once typing pauses for 600ms. Reduced motion: answers open instantly; the empty state still fades.",
      references: [
        {
          theme: "Shine",
          by: "eComX",
          url: "https://themes.shopify.com/themes/shine",
          note: "search that covers pages as well as products, and an FAQ accordion",
        },
        {
          theme: "Honey",
          by: "Archer Commerce",
          url: "https://themes.shopify.com/themes/honey",
          note: "support details (email, hours, response time) offered alongside the FAQ",
        },
      ],
      height: 720,
    },
  ],
}
