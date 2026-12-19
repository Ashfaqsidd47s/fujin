import type { RegistryItemInput } from "@fujin/schema"

/*
 * Animated: pieces whose motion is the point, for landing and marketing
 * pages. Same split as blocks: behaviour (physics, timers, observers) in
 * lib/<name>/ with no classNames, markup in animated/<name>/.
 */
export const animated: RegistryItemInput[] = [
  {
    name: "receipt-card",
    type: "registry:block",
    title: "Receipt Card",
    description:
      "A till receipt that prints out as it scrolls into view and gets stamped. It is also a window blind: drag or tap the bead chain on its roller and it rolls up to show what is behind it.",
    categories: ["animated", "marketing", "pricing"],
    dependencies: ["lucide-react"],
    registryDependencies: ["@fujin/utils"],
    files: [
      {
        path: "registry/fujin/lib/receipt-card/bead-chain.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/receipt-card/use-receipt-card.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/animated/receipt-card/receipt-card.tsx",
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/receipt-card" },
      fujin: {
        status: "beta",
        summary:
          "Animated pricing receipt: prints line by line on scroll, gets stamped, tilts toward the mouse; a physics bead chain rolls it up like a blind to reveal a `behind` slot.",
        whenToUse: [
          "A pricing or 'free means free' section on a landing page, where the cost breakdown is the message.",
          "Revealing a call to action or a surprise after the visitor plays with the chain.",
        ],
        whenNotToUse: [
          "Real invoices, order summaries or checkout totals - use `card` with `table`; this is a marketing piece, not a record.",
          "Comparing several plans side by side - use cards per plan; one receipt holds one bill.",
          "Long line-item lists (more than ~8): the print stagger gets slow and the receipt outgrows the chain.",
          "Dense app screens: the motion and hard shadows are built to be looked at, not worked in.",
        ],
        anatomy: `<ReceiptCard
  title="FUJIN" icon={<Logo />} description="Your project · any stack"
  items={[{ label: "Every component", amount: "$0" }, ...]}
  total="$0" totalLabel="Total" note="No card. No trial."
  stamp={<>Free<br />for good</>}
  behind={<YourReveal />}
  open / defaultOpen / onOpenChange
  print="view" | "mount" | false
/>

// Or headless: useReceiptCard(options) -> { rootRef, beadsRef, wheelRef, pullRef, open, printed, ready, pullHandlers, ... }`,
        props: [
          {
            owner: "ReceiptCard",
            name: "items",
            type: "{ label: ReactNode; amount: ReactNode }[]",
            required: true,
            description:
              "Line items. They print one after another, 160ms apart.",
          },
          {
            owner: "ReceiptCard",
            name: "total / totalLabel",
            type: "ReactNode",
            required: true,
            default: '- / "Total"',
            description: "The total row under the dashed rule.",
          },
          {
            owner: "ReceiptCard",
            name: "title / icon / description / note",
            type: "ReactNode",
            description:
              "Shop name (with an optional icon before it), the line under it, and the small print under the total.",
          },
          {
            owner: "ReceiptCard",
            name: "stamp",
            type: "ReactNode | null",
            default: "null",
            description:
              "Stamped over the total 2.3s after printing, in the success colour.",
          },
          {
            owner: "ReceiptCard",
            name: "behind",
            type: "ReactNode",
            description:
              "What the receipt covers. It is `inert` until the receipt is rolled up.",
          },
          {
            owner: "ReceiptCard",
            name: "open / defaultOpen / onOpenChange",
            type: "boolean / boolean / (open: boolean) => void",
            default: "- / false / -",
            description: "Rolled up or down; controlled or uncontrolled.",
          },
          {
            owner: "ReceiptCard",
            name: "print",
            type: '"view" | "mount" | false',
            default: '"view"',
            description:
              "Print when 30% of it scrolls into view, straight after mount, or never (shown printed).",
          },
          {
            owner: "ReceiptCard",
            name: "tilt",
            type: "boolean",
            default: "true",
            description:
              "Tilt toward a hovering mouse or pen. Never on touch or with reduced motion.",
          },
          {
            owner: "ReceiptCard",
            name: "notice",
            type: "number | false",
            default: "3200",
            description:
              "Ms after printing before the chain sways once to get noticed.",
          },
          {
            owner: "ReceiptCard",
            name: "labels",
            type: "Partial<{ pull; release; action }>",
            description:
              'Pull text ("Pull"), text once dragged far enough ("Let go"), and the accessible name.',
          },
        ],
        examples: [
          {
            title: "Pricing receipt with a reveal",
            code: `<ReceiptCard
  title="ACME"
  description="Your team · every seat"
  items={[
    { label: "Unlimited projects", amount: "$0" },
    { label: "SSO and audit log", amount: "$0" },
  ]}
  total="$0"
  note="No card. No trial."
  stamp={<>Free<br />for good</>}
  behind={<Button render={<a href="/signup" />} nativeButton={false}>Start free</Button>}
/>`,
          },
          {
            title: "Controlled, printed straight away",
            code: `const [open, setOpen] = React.useState(false)

<ReceiptCard print="mount" open={open} onOpenChange={setOpen} items={items} total="$0" behind={reveal} />
<Button onClick={() => setOpen((o) => !o)}>Roll it {open ? "down" : "up"}</Button>`,
          },
        ],
        pitfalls: [
          "Give the receipt room on its right: the chain hangs 24px inside the root's right edge and the pull swings out from there. Don't put `overflow: hidden` on a parent closer than ~40px.",
          "`behind` must fit inside the receipt's height; it is clipped to it. Keep it to a heading, a line and a button.",
          "The stamp is centred 76px above the bottom, over the total row. Without `note` the total sits lower; move the stamp in `components/receipt-card.tsx`.",
          "In headless use, destructure the refs out (`const { rootRef, beadsRef, wheelRef, pullRef, ...receipt } = useReceiptCard()`); reading fields of an object that holds refs trips React Compiler's `react-hooks/refs` rule.",
          "In headless use the beads `<g>` must hold exactly three paths (string, bead outline, bead fill) and the pull's parent must sit on the roller's end: the engine draws into them and measures from there.",
          "Once the chain is touched, `--lift` on the root is driven by JS every frame and CSS transitions on the paper turn off (`data-live`). Don't add your own transition on `translate` there.",
        ],
        a11y: [
          "The pull is a real button: tap, click, Enter or Space roll the receipt without dragging (WCAG 2.5.7). Dragging is an extra, never the only way.",
          "The pull is 48×58px with a solid focus ring, and has `aria-expanded` and `aria-controls` pointing at the `behind` region.",
          "Its accessible name keeps its visible text, \"Pull…\" (WCAG 2.5.3).",
          "`behind` is `inert` while covered, so its links are not tabbable or read until the receipt rolls up.",
          "`prefers-reduced-motion`: no chain simulation, no tilt, and printing, stamping and rolling happen without transitions.",
        ],
        tokens: [
          "--foreground",
          "--card",
          "--muted-foreground",
          "--primary",
          "--success",
          "--warning",
          "--destructive",
          "--ring",
        ],
        related: ["card", "button", "otp-verify-card"],
        editing: {
          ui: ["components/receipt-card.tsx"],
          logic: [
            "lib/receipt-card/use-receipt-card.ts",
            "lib/receipt-card/bead-chain.ts",
          ],
        },
      },
    },
  },
]
