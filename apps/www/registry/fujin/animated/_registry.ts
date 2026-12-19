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
  {
    name: "coffee-cup",
    type: "registry:block",
    title: "Coffee Cup",
    description:
      "A takeaway cup mascot with the visitor's name on it. It says hello by the time of day and offers a tea or a coffee, which a kettle pours. Click it and it tips over, the drink spills with the name in the foam, a cloth wipes it up, and a fresh cup lands.",
    categories: ["animated", "marketing", "mascot"],
    dependencies: ["lucide-react"],
    registryDependencies: ["@fujin/utils"],
    files: [
      {
        path: "registry/fujin/lib/coffee-cup/cup-motion.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/coffee-cup/use-coffee-cup.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/animated/coffee-cup/coffee-cup.tsx",
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/coffee-cup" },
      fujin: {
        status: "beta",
        summary:
          "Playful cup mascot for landing pages: greets by time of day, offers tea or coffee (a kettle pours), tips over on click with the name in the spilled foam, then a fresh cup lands and asks for a name.",
        whenToUse: [
          "A moment of delight beside a hero, a demo video or a laptop illustration (pairs with `laptop-film`).",
          "Personal touches on a marketing page when you already know the visitor's first name.",
        ],
        whenNotToUse: [
          "Inside apps, dashboards or forms: it talks, moves and asks questions, which gets in the way of work.",
          "As the only way to collect a name or a choice: the drink and the name only change the drawing. Use `field` + `input` for real data.",
          "Narrow mobile layouts with no room to its left: the spill runs about 3.5 cup-widths left along the table.",
        ],
        anatomy: `<CoffeeCup
  name={user?.firstName}            // on the cup and in the greeting
  onNameChange={setName}            // typed in after a spill
  fallbackName="You"
  defaultDrink="coffee" | "tea"
  greet greeting={(date) => ({ hi, offer })}
  labels={{ tea, coffee, oops, fresh, served, askName, ... }}
/>

// Or headless: useCoffeeCup(options) -> { rootRef, cupRef, phase, drink, name, hello, cupHandlers, holdHandlers, pour, answer, dismiss, ... }`,
        props: [
          {
            owner: "CoffeeCup",
            name: "name / onNameChange",
            type: "string / (name: string) => void",
            description:
              "The visitor's first name, if known. When it is not, a spill is followed by a cup asking for one; the answer goes to `onNameChange`.",
          },
          {
            owner: "CoffeeCup",
            name: "fallbackName",
            type: "string",
            default: '"You"',
            description: "Written on the cup while no name is known.",
          },
          {
            owner: "CoffeeCup",
            name: "defaultDrink / onDrinkChange",
            type: '"tea" | "coffee" / (drink) => void',
            default: '"coffee"',
            description:
              "What is in the cup. Coffee has a green sleeve and a bean, tea an orange sleeve and a leaf.",
          },
          {
            owner: "CoffeeCup",
            name: "greet",
            type: "boolean",
            default: "true",
            description:
              "Say hello 0.9s after 80% of it is in view, and once more if they return after 30s.",
          },
          {
            owner: "CoffeeCup",
            name: "greeting / welcomeBack",
            type: "(date: Date) => { hi, offer } / { hi, offer }",
            description:
              "The first greeting (by the time of day by default) and the second one.",
          },
          {
            owner: "CoffeeCup",
            name: "labels",
            type: "Partial<CoffeeCupLabels>",
            description:
              "Every string, for i18n: button texts, the lines said on a spill and a fresh cup, the served line, the name question and the accessible names.",
          },
        ],
        examples: [
          {
            title: "Greets a signed-in visitor by name",
            code: `<CoffeeCup name={user.firstName} />`,
          },
          {
            title: "Remember the name they type",
            code: `const [name, setName] = React.useState("")

<CoffeeCup name={name} onNameChange={setName} fallbackName="Rahul" />`,
          },
          {
            title: "On the desk beside a laptop film",
            code: `<LaptopFilm chapters={chapters} aside={<CoffeeCup className="w-full" />} />`,
          },
        ],
        pitfalls: [
          "The spill is drawn to the cup's left, about 3.5× its width, on a table at its bottom edge. Put the cup on the right of a surface and keep `overflow: hidden` off its parents.",
          "Bubbles open above the cup and to its left, so leave about 160px above it.",
          "When it spills it dispatches a bubbling `fujin:bump` event. `laptop-film` hops on it; listen for it yourself to shake other things.",
          "In headless use, destructure the refs out (`const { rootRef, cupRef, ...cup } = useCoffeeCup()`). The motion finds parts by `data-slot=\"coffee-cup-*\"`, so keep those on a custom drawing.",
          "The greeting uses the visitor's own clock (`new Date()` in the browser), so it is never rendered on the server and there is no hydration mismatch.",
        ],
        a11y: [
          'The cup is a button named "Coffee for <name>. Tip it over"; Enter or Space spills it like a click.',
          "The greeting is a labelled group with two real buttons. It stays while it is hovered or has focus, and Escape closes it and returns focus to the cup.",
          "The name question is a form with a visible label and `autocomplete=\"given-name\"`; Escape dismisses it.",
          'What happens (spilled, served, a fresh cup) is announced in a `role="status"` region.',
          "All targets are 34px or larger with solid focus rings. `prefers-reduced-motion` stops every animation; the bubbles still come and go.",
        ],
        tokens: [
          "--foreground",
          "--card",
          "--muted-foreground",
          "--warning",
          "--success",
          "--destructive",
          "--ring",
        ],
        related: ["laptop-film", "receipt-card"],
        editing: {
          ui: ["components/coffee-cup.tsx"],
          logic: [
            "lib/coffee-cup/use-coffee-cup.ts",
            "lib/coffee-cup/cup-motion.ts",
          ],
        },
      },
    },
  },
  {
    name: "laptop-film",
    type: "registry:block",
    title: "Laptop Film",
    description:
      "A hand-drawn laptop that plays a short chaptered film on its screen, with play, pause, chapter segments and a clock. Its yellow Enter key lights up the keyboard and grows the screen to fill the window before taking the visitor in.",
    categories: ["animated", "marketing", "onboarding"],
    dependencies: ["lucide-react"],
    registryDependencies: ["@fujin/utils"],
    files: [
      {
        path: "registry/fujin/lib/laptop-film/laptop-motion.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/laptop-film/use-laptop-film.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/animated/laptop-film/laptop-film.tsx",
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/laptop-film" },
      fujin: {
        status: "beta",
        summary:
          "\"How it works\" film on a hand-drawn laptop: chapters of your own markup play in turn with play/pause, segments and a clock; the Enter key (or the real one) grows the screen to the window, then runs onEnter or follows href.",
        whenToUse: [
          "A \"how it works\" or product-tour section on a landing page, built from real markup instead of a video file: sharp at any size, tiny, themeable.",
          "A call to action that should feel like stepping into the product (`enter.href` = sign-up or the app).",
        ],
        whenNotToUse: [
          "Real video (screen recordings, sound): use a `<video>` element with captions.",
          "Step-by-step instructions people must follow at their own pace: use a stepper or `tabs`; the film moves on every few seconds.",
          "Anything a visitor must read or click inside the screen: the screen is decorative (`aria-hidden`) and only chapter captions are announced.",
        ],
        anatomy: `<LaptopFilm
  chapters={[{ title, url?, caption?, content: <YourScene /> }, ...]}
  chapterDuration={6000}
  autoPlay
  enter={{ href: "/signup", label, note: "Press Enter to start", screen: <Welcome />, keyboard: true }}
  aside={<CoffeeCup className="w-full" />}
/>

// Or headless: useLaptopFilm({ count, ... }) -> { rootRef, screenRef, timeRef, deckRef, insideRef, chapter, take, playing, toggle, pick, restart, enter, ... }`,
        props: [
          {
            owner: "LaptopFilm",
            name: "chapters",
            type: "{ title: string; url?: string; caption?: string; content: ReactNode }[]",
            required: true,
            description:
              "One screen each. `content` is re-mounted at the start of its chapter so CSS animations replay; size it in `em` (the screen's font size is 1.75% of its width). `url` shows in the browser bar; `caption` is announced.",
          },
          {
            owner: "LaptopFilm",
            name: "chapterDuration",
            type: "number",
            default: "6000",
            description: "Ms per chapter.",
          },
          {
            owner: "LaptopFilm",
            name: "autoPlay",
            type: "boolean",
            default: "true",
            description:
              "Play while 45% of the screen is in view. Never autoplays with reduced motion.",
          },
          {
            owner: "LaptopFilm",
            name: "onChapterChange",
            type: "(index: number) => void",
            description: "Each time a chapter starts.",
          },
          {
            owner: "LaptopFilm",
            name: "enter",
            type: "{ href?; onEnter?; label?; note?; screen?; keyboard? } | false",
            default: "{}",
            description:
              "The Enter key. With `href` it is a real link (Ctrl/Cmd-click opens a tab). `onEnter` runs once the screen fills the window (use it for client-side routing). `note` is the line under the laptop, `screen` what the grown screen shows, `keyboard: false` ignores the physical Enter key.",
          },
          {
            owner: "LaptopFilm",
            name: "aside",
            type: "ReactNode",
            description:
              "Something on the desk at the laptop's bottom right, 11% of its width, e.g. `coffee-cup`. The laptop hops when it hears a `fujin:bump` event from inside.",
          },
          {
            owner: "LaptopFilm",
            name: "labels",
            type: "Partial<{ play; pause; restart; chapter(index, title) }>",
            description: "Accessible names of the controls.",
          },
        ],
        examples: [
          {
            title: "Product tour that leads to sign-up",
            code: `<LaptopFilm
  chapters={[
    { title: "Import", url: "acme.com/new", content: <ImportScene /> },
    { title: "Review", url: "acme.com/review", content: <ReviewScene /> },
  ]}
  enter={{ href: "/signup", label: "Enter: start free", note: "Press Enter to start free" }}
/>`,
          },
          {
            title: "Client-side route after the Enter animation",
            code: `const router = useRouter()

<LaptopFilm chapters={chapters} enter={{ onEnter: () => router.push("/new"), screen: <p>Let's go</p> }} />`,
          },
        ],
        pitfalls: [
          "Size chapter content in `em`, not px: the screen's font size follows its width, so px content will not scale with the laptop.",
          "Use CSS animations inside chapters (keyframes with `animation-fill-mode: backwards` and delays). They pause with the film and replay each time; JS timers inside a chapter do not pause.",
          "With `enter.keyboard` on (the default), pressing Enter anywhere on the page while the laptop is in view and nothing has focus presses its key. Turn it off if the page has its own Enter shortcut.",
          "The grown screen is a `popover=\"manual\"` element. If `onEnter` does not navigate away, it closes again after 1.6s.",
          "`aside` hangs 11% out past the laptop's right edge; the root reserves 10% padding for it.",
          "In headless use, destructure the refs out (`const { rootRef, screenRef, timeRef, deckRef, insideRef, ...film } = useLaptopFilm(...)`). Keys need `data-slot=\"laptop-film-key\"` and `data-far` for the lights.",
        ],
        a11y: [
          "Play/pause, restart and one button per chapter (24px tall, solid focus rings) are always available, so the moving content can be paused (WCAG 2.2.2).",
          "The screen is `aria-hidden`; each chapter's `caption` (or title) is announced politely as it starts.",
          "The Enter key is a real link or button with its own accessible name, and its hit area is larger than its drawing.",
          "`prefers-reduced-motion`: no autoplay, no key lights or hop, animations inside chapters are switched off, and Enter goes straight to `onEnter`/`href`.",
        ],
        tokens: [
          "--foreground",
          "--card",
          "--muted",
          "--warning",
          "--warning-foreground",
          "--success",
          "--destructive",
          "--ring",
        ],
        related: ["coffee-cup", "receipt-card"],
        editing: {
          ui: ["components/laptop-film.tsx"],
          logic: [
            "lib/laptop-film/use-laptop-film.ts",
            "lib/laptop-film/laptop-motion.ts",
          ],
        },
      },
    },
  },
]
