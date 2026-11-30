import type { ComponentDefinition } from "@/ecommerce/types"

export const definition: ComponentDefinition = {
  slug: "free-shipping-bar",
  name: "Free shipping bar",
  category: "cart",
  summary: "Progress towards a shipping threshold or a ladder of rewards.",
  guidance: [
    'Say the distance as a sentence with the exact amount ("You are $20 away from free shipping"). The sentence carries the meaning; the track or ring is hidden from assistive tech.',
    "Announce changes politely after the shopper acts, naming what changed and the new distance. Never announce on load.",
    "Fill with a transform (translateX for bars), never by animating width, and keep the fill under 500ms so it lands before the shopper looks away.",
    "Reserve the space for every message the bar can show, so crossing a threshold never moves the cart lines under the pointer.",
    "Mark a reached goal once and quietly, with a tick or a filled marker: no confetti, no shaking, and no fanfare when the shopper falls back below it.",
    "Show thresholds at their true proportions, so the distance to the next reward is honest.",
  ],
  variants: [
    {
      id: "single-goal",
      name: "Single goal",
      description:
        'One threshold, one sentence and one thin track at the top of the cart: "You are $20 away from free shipping", with the current subtotal and the goal printed under the track. The default for any store with a single free-shipping threshold; it asks for nothing and never covers the lines.',
      motion:
        "When the subtotal changes the fill slides to its new length with a translateX transform (500ms, ease-out-quint); the leading edge stays rounded at every length. The sentence swaps without animation, so the number can be read at once. Reduced motion: the fill jumps to its new length.",
      references: [
        {
          theme: "Dawn",
          by: "Shopify",
          url: "https://themes.shopify.com/themes/dawn",
          note: "a single shipping progress bar that transitions as the cart changes (it animates width; this uses a transform instead)",
        },
        {
          theme: "Hyper (Ceramide preset)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "free-shipping-goal with a progress bar and a default and a success message",
        },
        {
          theme: "Paper",
          by: "Brickspace Lab",
          url: "https://themes.shopify.com/themes/paper",
          note: '"You\'re … away from free shipping" bar at the top of the cart',
        },
      ],
      height: 420,
    },
    {
      id: "milestones",
      name: "Milestones",
      description:
        "Three rewards on one segmented track: free shipping at $100, 10% off at $250, 15% off at $400. Each segment is as wide as its price range and fills on its own, a marker under each end turns into a tick when reached, and the total below shows the discount actually applied. Choose it when the rewards ladder is the promotion, for stores whose shoppers build larger baskets.",
      motion:
        "Each segment's fill slides with translateX (500ms, ease-out-quint). A reached marker fills with the primary colour (250ms) and its icon swaps for a tick with a scale-and-fade (250ms, ease-out). The sentence and the total change without animation. Reduced motion: fills jump, and the icon swap is a plain fade.",
      references: [
        {
          theme: "Wonder",
          by: "UX Experts",
          url: "https://themes.shopify.com/themes/wonder",
          note: "discount-progress-bar: a tiered-discount meter in the cart, not only free shipping",
        },
        {
          theme: "Hyper (Trove preset)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: 'tiered rewards that unlock at 10%, 15% and 20% with a live "add more" message (in its bundle builder)',
        },
      ],
      height: 420,
    },
    {
      id: "reached",
      name: "Goal reached",
      description:
        'Built around the moment the threshold is crossed. Below the goal it reads "Spend $15 more for free shipping"; once the subtotal passes it, the sentence is replaced by "Free shipping unlocked" beside a tick that draws itself once. Both sentences share one reserved box, so the cart never moves. Choose it when the free-shipping promise is central to the brand and deserves a clear, quiet confirmation rather than a bar that simply ends full.',
      motion:
        "The fill completes first (translateX, 500ms, ease-out-quint). The old sentence holds while the fill travels, fades out (150ms, ease-in), and at 350ms the confirmation rises 6px and fades in (250ms, ease-out); its circle scales from 0.6 (250ms) and the tick draws along its path (300ms, ease-out). Dropping back below the goal crossfades the sentence back in 150ms with no tick. Reduced motion: no rise or scale, and the tick appears already drawn.",
      references: [
        {
          theme: "Hyper (Ceramide preset)",
          by: "FoxEcom",
          url: "https://themes.shopify.com/themes/hyper",
          note: "free-shipping goal with separate default and success messages",
        },
        {
          theme: "Symmetry",
          by: "Clean Canvas",
          url: "https://themes.shopify.com/themes/symmetry",
          note: "a tick that animates in to confirm a cart action (atc-tick-activated)",
        },
      ],
      height: 420,
    },
    {
      id: "ring",
      name: "Progress ring",
      description:
        'A compact circular meter that wraps the bag icon in the header, and the same ring at 48px beside the title when the bag opens. It takes no extra row, so it suits minimal headers and narrow drawers; the icon\'s accessible name carries the distance ("Bag, 2 items, $182 away from free shipping"). Choose it for stores that want the incentive always in view without a bar across the page.',
      motion:
        "The arc grows clockwise from twelve o'clock as the subtotal changes (stroke-dashoffset, 500ms, ease-out-quint). The item count beside the ring (never on it, where a badge would hide the arc) pops in at its new value (250ms, ease-out). Inside the large ring the truck swaps for a tick with a scale-and-fade (250ms). The bag panel opens with the popover's scale-and-fade from the icon. Reduced motion: the arc jumps, and swaps are plain fades.",
      references: [
        {
          theme: "Prestige",
          by: "Maestrooo",
          url: "https://themes.shopify.com/themes/prestige",
          note: "a circular free-shipping meter in the cart drawer (circular-progress with an animateCircularProgress keyframe)",
        },
      ],
      height: 420,
    },
  ],
}
