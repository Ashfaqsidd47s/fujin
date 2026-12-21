import type { RegistryItemInput } from "@fujin/schema"

import { cursor } from "./_cursor"
import { glass } from "./_glass"
import { sections } from "./_sections"
import { text } from "./_text"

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
  {
    name: "video-background",
    type: "registry:block",
    title: "Video Background",
    description:
      "A muted, looping video that fills a hero or the whole page behind your content and drifts with the cursor. It fades in, has a pause button, pauses when it is off screen, waits for reduced motion, and can take a poster, an overlay and film grain.",
    categories: ["animated", "marketing", "hero"],
    dependencies: ["lucide-react"],
    registryDependencies: ["@fujin/utils"],
    files: [
      {
        path: "registry/fujin/lib/video-background/use-video-background.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/animated/video-background/video-background.tsx",
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/video-background" },
      fujin: {
        status: "beta",
        summary:
          "Decorative full-bleed video layer for heroes: muted, looped, inline autoplay that drifts toward the cursor (parallax), fades in, pauses off screen or on its own button, waits for reduced motion; optional poster, overlay and grain.",
        whenToUse: [
          "Behind a landing-page hero, where moving footage sets the mood and the text on top carries the message.",
          "Behind a whole short page (`fixed`), such as a waitlist or launch page.",
        ],
        whenNotToUse: [
          "Video people should watch, hear or scrub (demos, talks, tutorials): use a `<video controls>` with captions; this one is muted, hidden from assistive tech and only has pause/play.",
          "Behind long reading content or forms: motion behind text tires the eye and hurts contrast.",
          "When the footage carries information: it is `aria-hidden` and may never play (data saver, low power, reduced motion), so put anything that matters in the content.",
          "Pages that must stay light on data: even a short loop is several MB. Use a poster image or a CSS gradient instead.",
        ],
        anatomy: `<section className="relative isolate min-h-svh">
  <VideoBackground
    src="/hero.mp4"
    sources={[{ src: "/hero.webm", type: "video/webm" }]}
    poster="/hero.jpg"
    parallax={4}  controls  labels={{ pause, play }}
    overlay={0}  grain={false}  fixed={false}
    fit="cover"  position="center"  pauseOffscreen
  />
  <YourHeroContent />
</section>

// Or headless: useVideoBackground({ hasPoster, pauseOffscreen, parallax }) -> { rootRef, videoRef, playing, toggle, failed, reducedMotion, videoHandlers }`,
        props: [
          {
            owner: "VideoBackground",
            name: "src",
            type: "string",
            required: true,
            description:
              "The video, as MP4 (H.264), which plays in every browser. Keep it short (5–15s), without an audio track, and under ~10MB.",
          },
          {
            owner: "VideoBackground",
            name: "sources",
            type: "{ src: string; type: string }[]",
            description:
              "Other encodings tried before `src`, e.g. a smaller WebM or AV1 file.",
          },
          {
            owner: "VideoBackground",
            name: "poster",
            type: "string",
            description:
              "An image shown until the video can play, with reduced motion, and if the video fails. Without one there is the theme's dark background, then a 1.2s fade-in.",
          },
          {
            owner: "VideoBackground",
            name: "parallax",
            type: "boolean | number",
            default: "true",
            description:
              "The video moves against the cursor (mouse or pen) over its parent, eased, and settles back when it leaves. `true` moves it up to 4% of its size, a number sets that percentage, `false` keeps it still. The video is scaled up so no edge shows. Off on touch and with reduced motion.",
          },
          {
            owner: "VideoBackground",
            name: "controls / labels",
            type: "boolean / Partial<{ pause; play }>",
            default: "true / -",
            description:
              "The round pause/play button in the bottom-right corner, and its accessible names. A choice made with it sticks.",
          },
          {
            owner: "VideoBackground",
            name: "overlay",
            type: "number",
            default: "0",
            description:
              "Darkens the video with the dark background colour, 0 to 1. Off by default, so the video shows at full strength; raise it when text on top lacks contrast.",
          },
          {
            owner: "VideoBackground",
            name: "grain",
            type: "boolean",
            default: "false",
            description: "Film grain over the video (an SVG noise filter).",
          },
          {
            owner: "VideoBackground",
            name: "fixed",
            type: "boolean",
            default: "false",
            description:
              "Fixed behind the whole viewport instead of filling its positioned parent.",
          },
          {
            owner: "VideoBackground",
            name: "fit / position",
            type: '"cover" | "contain" / string',
            default: '"cover" / "center"',
            description:
              "How the video fills the frame, and which part stays in view when it is cropped (any `object-position`).",
          },
          {
            owner: "VideoBackground",
            name: "pauseOffscreen",
            type: "boolean",
            default: "true",
            description: "Pause while scrolled out of view, play again on return.",
          },
        ],
        examples: [
          {
            title: "Hero with a video behind it",
            code: `<section className="relative isolate flex min-h-svh items-end p-10">
  <VideoBackground src="/hero.mp4" poster="/hero.jpg" />
  <h1 className="text-6xl text-white">Ship the parts, not the plumbing.</h1>
</section>`,
          },
          {
            title: "Stronger cursor drift, no button",
            code: `<VideoBackground src="/loop.mp4" parallax={8} controls={false} />`,
          },
          {
            title: "Behind the whole page, darkened for contrast",
            code: `<VideoBackground fixed src="/loop.mp4" overlay={0.4} grain />
<main className="relative">...</main>`,
          },
        ],
        pitfalls: [
          "It is `absolute inset-0 -z-10`: give its parent `relative isolate`. Without `isolate` the video drops behind the parent's own background and you see nothing.",
          "The parallax listens for the pointer on the layer's parent, so it follows the cursor over your content too. It moves the video with `translate` and `scale` from `--video-x`/`--video-y`; don't put your own transform on `[data-slot=video-background-video]`.",
          "The pause button sits in the layer, under your content (`-z-10`). Keep the bottom-right corner clear, or set `controls={false}` and offer your own pause (use the hook's `toggle`).",
          "Text on a video has no fixed contrast. Check it against the brightest frame, and raise `overlay` or add a text shadow when it falls under 4.5:1.",
          "The layer sets its own `dark` scope so the space under the video is dark on a light page. Content on top is not in that scope; give it light text yourself.",
          "Browsers only autoplay muted, inline video, and may still refuse (iOS low power, data saver). It then stays on its poster or first frame, so design for a still image too.",
          "Encode `src` as H.264 MP4 with the index at the front (`ffmpeg -i in.mov -c:v libx264 -crf 24 -an -movflags +faststart out.mp4`). HEVC (`hvc1`) files only play where there is a hardware decoder, so Firefox and many Chrome setups show nothing; offer HEVC or AV1 in `sources` with a codecs type, never as `src`.",
          "Host the file on a CDN with byte-range support; `preload=\"auto\"` downloads it straight away. Without `+faststart` the whole file downloads before the first frame.",
        ],
        a11y: [
          "The video is `aria-hidden` and out of the tab order: it is decoration. The layer ignores the pointer except for its button.",
          "The pause/play button (36px, solid focus ring) lets anyone stop the motion (WCAG 2.2.2); its name says what it will do (\"Pause background video\").",
          "It pauses while off screen. With `prefers-reduced-motion` it waits on its first frame or poster until the button is pressed, and there is no parallax (WCAG 2.3.3).",
          "Contrast of text on top is up to you: see pitfalls.",
        ],
        tokens: ["--background", "--foreground", "--border", "--ring"],
        related: ["laptop-film"],
        editing: {
          ui: ["components/video-background.tsx"],
          logic: ["lib/video-background/use-video-background.ts"],
        },
      },
    },
  },
  {
    name: "advent-calendar",
    type: "registry:block",
    title: "Advent Calendar",
    description:
      "A desk calendar that opens a 24-door advent calendar with an event behind each door. The desk calendar flies to the middle, flips its pages to today and pops, and the doors burst out of it into the grid. Pressing a door sets it alight where you pressed: the leaf scorches and burns away with glowing edges, embers and smoke to show the event behind it. Closing shrinks it back into the desk calendar.",
    categories: ["animated", "marketing", "seasonal", "overlays"],
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["@fujin/utils"],
    files: [
      {
        path: "registry/fujin/lib/advent-calendar/advent-days.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/advent-calendar/burn.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/advent-calendar/door-art.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/advent-calendar/advent-motion.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/advent-calendar/use-advent-calendar.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/animated/advent-calendar/advent-calendar.tsx",
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/advent-calendar" },
      fujin: {
        status: "beta",
        summary:
          "Seasonal advent calendar and event schedule in a modal. The desk-calendar trigger flies to the middle, flips its pages to today and pops, and the doors burst out of it, tumbling into the grid. Has a countdown to the next door, locked future days, a highlighted today and a Christmas Eve feature door. Pressing a door with an event burns its leaf away from the point pressed (2D canvas: a noise-driven burn front with embers, sparks and smoke) to show its time, tag, title and link. Closes back into the trigger on Escape, the close button or a click outside.",
        whenToUse: [
          "A December campaign: a daily drop, a component a day, a discount per door.",
          "A playful entry point to dated content where the reveal is part of the fun.",
        ],
        whenNotToUse: [
          "Picking a date - use a date picker; the doors are links to content, not a calendar input.",
          "Any month but December, or a count other than 24: the layout is built for 24 doors with door 24 as the feature.",
          "Plain confirm or form dialogs - use `dialog`; the 2.5s opening is a show and slows down a task.",
          "Content that must be reachable once the season is over without the calendar: keep a normal list as well.",
        ],
        anatomy: `<AdventCalendar
  title="…" description="…" eyebrow={…}     // header
  actions={<ShareButton />}                    // before the close button
  events={[{ day: 3, title: "Tabs", time: "10:00", tag: "Release", tone: "success", href: "/docs/…" }]}
  intro                                        // desk flies in, flips, pops; default true
  doors="burn" | "swing"                       // how a door opens; default "burn"
  onDoorSelect={(day) => …}
  today={19} year={2026} locale="en-GB"        // pin dates for previews
  open / defaultOpen / onOpenChange
  dark                                         // default true
>
  <AdventCalendarTrigger variant="desk" | "pill" />   // or your own content inside
</AdventCalendar>

// Headless: useAdventCalendar(options) -> { open, present, leaving, setOpen, triggerRef, backdropRef, popupRef, refuse, openDoors, toggleDoor }`,
        props: [
          {
            owner: "AdventCalendar",
            name: "children",
            type: "ReactNode",
            description:
              "The trigger. Use `<AdventCalendarTrigger />`; the panel closes back into it.",
          },
          {
            owner: "AdventCalendar",
            name: "title / description / eyebrow",
            type: "ReactNode",
            default:
              '"Advent Calendar" / "A new door opens every day until Christmas Eve." / "December 1–24, <year>"',
            description: "The header. Title and description label the dialog.",
          },
          {
            owner: "AdventCalendar",
            name: "events",
            type: "{ day; title; time?; description?; tag?; tone?: 'default' | 'info' | 'success' | 'warning' | 'destructive'; href? }[]",
            description:
              "What is behind each door. Opened doors show the title; pressing one opens it to show time, tag, description and link. Locked doors only hint.",
          },
          {
            owner: "AdventCalendar",
            name: "intro",
            type: "boolean",
            default: "true",
            description:
              "The desk calendar flies to the middle, flips three pages to today and pops, and the doors burst out of it. `false` skips straight to the door burst.",
          },
          {
            owner: "AdventCalendar",
            name: "doors",
            type: '"burn" | "swing"',
            default: '"burn"',
            description:
              "How a door with an event opens. `burn`: the leaf catches where it was pressed and burns away (~1s). One door is open at a time: opening another, or pressing it again, mends it (the burn plays backwards, ~0.7s). `swing`: it swings open on its hinge, and swings shut when another opens.",
          },
          {
            owner: "AdventCalendarTrigger",
            name: "variant",
            type: '"desk" | "pill"',
            default: '"desk"',
            description:
              "A desk calendar showing today with a caption, or a compact pill for a corner. It hides while the calendar is open.",
          },
          {
            owner: "AdventCalendar",
            name: "onDoorSelect",
            type: "(day: number) => void",
            description:
              "An opened door or today's was chosen. Locked doors shake instead.",
          },
          {
            owner: "AdventCalendar",
            name: "today / year",
            type: "number | Date / number",
            default: "the real date / this year",
            description:
              "Pin the day (0 before, 1-24, 25 after) or the year, for previews and tests.",
          },
          {
            owner: "AdventCalendar",
            name: "actions",
            type: "ReactNode",
            description: "Extra header buttons, before the close button.",
          },
          {
            owner: "AdventCalendar",
            name: "open / defaultOpen / onOpenChange",
            type: "boolean / boolean / (open: boolean) => void",
            default: "- / false / -",
            description:
              "Controlled or uncontrolled. Setting `open` to false still plays the exit.",
          },
          {
            owner: "AdventCalendar",
            name: "dark",
            type: "boolean",
            default: "true",
            description:
              "Scope the panel to the dark theme. `false` follows the page.",
          },
          {
            owner: "AdventCalendar",
            name: "labels / locale",
            type: "Partial<AdventCalendarLabels> / string",
            description:
              "Close button name, countdown and door texts; dates use `Intl` with `locale`.",
          },
        ],
        examples: [
          {
            title: "A component a day",
            code: `<AdventCalendar
  title="Acme Advent"
  description="One new template every day until Christmas Eve."
  events={[
    { day: 1, title: "Pricing page", time: "10:00", tag: "Release", tone: "success", href: "/templates/pricing" },
    { day: 5, title: "Live build", time: "18:00 CET", tag: "Live", tone: "destructive" },
  ]}
>
  <AdventCalendarTrigger />
</AdventCalendar>`,
          },
          {
            title: "Your own trigger content",
            code: `<AdventCalendar onDoorSelect={(day) => router.push(\`/drops/\${day}\`)}>
  <AdventCalendarTrigger variant="pill" className="fixed right-6 bottom-6 z-40" />
</AdventCalendar>`,
          },
        ],
        pitfalls: [
          "Opening plays for about 2.9s with the intro (about 1.8s with `intro={false}`). Everything is clickable as it lands, but don't open it automatically on page load: let the visitor ask.",
          "The open timeline reads the doors' positions when the panel mounts. Don't hide or resize the grid while it plays.",
          "Door labels are animated with `opacity`, `transform` and `filter`; a door's leaf swings with `transform` and presses with `scale`. Don't put your own transforms on `[data-slot=advent-calendar-door-leaf]` or `-door-content`.",
          "A burning door is a canvas copy of its leaf, painted from the computed colours and fonts of its `-door-face`, `-door-number`, `-door-title`, `-door-meta`, `-door-dot` and `-door-arrow` parts. Restyle doors through those classes or theme tokens; extra content, images or pseudo-elements on the leaf won't be in the copy.",
          "Each burn draws on the CPU at half resolution (a door is ~15k points) for ~1s, then stops; its embers live on a full-viewport canvas for up to 2.6s more, removed afterwards. A door burning open and the last one mending can run at once.",
          "Once burnt, the leaf's parts are transparent but its button stays: clicks on the open door go through to it (pressing again closes it), and the event's link sits above it. Don't give the inside panel click handlers of its own.",
          "The calendar flies out of, and the exit shrinks into, `AdventCalendarTrigger` (its `[data-slot=advent-calendar-desk]` when it has one). With your own `Dialog.Trigger` outside it, or when opened by `open`, it drops away in place instead.",
          "Dates are read on the client only (null on the server), so the trigger shows the year until hydration and then the day.",
          "`today` as a number pins the doors but the countdown still runs to the next real midnight.",
          "With `doors=\"swing\"`, an opened door's leaf swings out over the door to its left (it is raised above it). Keep event titles short; small doors show one line and drop the description below 220px wide.",
          "Event titles of past doors are visible on the tiles; don't put spoilers in `title` for days before today.",
        ],
        a11y: [
          "Base UI Dialog: focus moves in and is trapped, the page behind is inert and scroll-locked, Escape closes and focus returns to the trigger.",
          "Every door is a button or link with a name (\"Day 19, today\"); locked doors are `aria-disabled` and say when they open (\"Day 20, opens Sunday, December 20\").",
          "The close button is 36px with a solid focus ring; doors show a solid ring too.",
          "The countdown is a `role=timer`, which is not announced every second.",
          "Doors with an event are `aria-expanded` and `aria-controls` their inside, which is `inert` until opened, so its link is only tabbable when visible.",
          "With `prefers-reduced-motion` there is no intro or fire: the panel and backdrop just fade (200ms), doors open without burning, and locked doors don't shake.",
          "The intro desk and the fire canvases are `aria-hidden` with `pointer-events: none`; the calendar is in the accessibility tree from the start. A burnt door keeps its focusable button, so focus and its ring stay put.",
        ],
        tokens: [
          "--background",
          "--foreground",
          "--card",
          "--secondary",
          "--muted",
          "--muted-foreground",
          "--border",
          "--ring",
          "--destructive",
          "--success",
          "--info",
          "--warning",
        ],
        related: ["dialog", "receipt-card"],
        editing: {
          ui: ["components/advent-calendar.tsx"],
          logic: [
            "lib/advent-calendar/use-advent-calendar.ts",
            "lib/advent-calendar/advent-motion.ts",
            "lib/advent-calendar/burn.ts",
            "lib/advent-calendar/door-art.ts",
            "lib/advent-calendar/advent-days.ts",
          ],
        },
      },
    },
  },
  {
    name: "glass-button",
    type: "registry:block",
    title: "Glass Button",
    description:
      "iOS-style glass buttons in two kinds: frosted glass, and liquid glass whose rim bends what is behind it. A shine follows the pointer; glass gives a little when pressed, liquid glass swells, leans after the finger and wobbles back. Comes with a glass panel to group them.",
    categories: ["animated", "buttons", "glass"],
    dependencies: ["@base-ui/react"],
    registryDependencies: ["@fujin/utils"],
    files: [
      {
        path: "registry/fujin/lib/glass-button/liquid-glass.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/lib/glass-button/use-glass.ts",
        type: "registry:lib",
      },
      {
        path: "registry/fujin/animated/glass-button/glass-button.tsx",
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/glass-button" },
      fujin: {
        status: "beta",
        summary:
          "Base UI Button with a glass surface: blurred (or, for `liquid`, refracted) backdrop, theme-token tint, lit rim and a pointer-following shine. Liquid glass refracts through an SVG displacement map in `backdrop-filter` (Chromium; frosted elsewhere) and has jelly press physics. `GlassPanel` is the matching card.",
        whenToUse: [
          "Floating controls over imagery, video or a rich gradient: a model or mode picker, media controls, a segmented choice.",
          "A small group of choices on a hero or overlay where the background should stay visible.",
        ],
        whenNotToUse: [
          "On a flat, plain background: glass needs something behind it to blur or bend, or it reads as a grey pill. Use `button` instead.",
          "Primary actions in forms and dense UI: contrast depends on what is behind, so use `button` there.",
          "Long lists or many buttons at once: every glass surface is a backdrop-filter layer, and liquid glass adds an SVG filter each.",
        ],
        anatomy: `<GlassPanel variant="glass" | "liquid" refraction={1}>
  <GlassButton
    variant="glass" | "liquid"     // frosted, or bends the backdrop at its rim
    tone="clear" | "solid"         // solid = the chosen one
    size="sm" | "md" | "lg"
    refraction={1}                  // liquid only; 0 turns it off
    aria-pressed={…} onClick={…}
  >
    <Icon /> Label
  </GlassButton>
</GlassPanel>

// Headless: useGlass({ variant, refraction, pressable }) -> { ref, filterId, imageRef, displaceRef, liquid }`,
        props: [
          {
            owner: "GlassButton",
            name: "variant",
            type: '"glass" | "liquid"',
            default: '"glass"',
            description:
              "`glass`: frosted blur, gives a little when pressed. `liquid`: nearly clear, its rim refracts the backdrop; it swells when pressed, leans after the finger and wobbles back.",
          },
          {
            owner: "GlassButton",
            name: "tone",
            type: '"clear" | "solid"',
            default: '"clear"',
            description:
              "`solid` fills it with `--foreground` (text in `--background`), e.g. for the chosen option. The fill fades between the two.",
          },
          {
            owner: "GlassButton",
            name: "size",
            type: '"sm" | "md" | "lg"',
            default: '"md"',
            description: "36, 48 or 56px tall, fully rounded.",
          },
          {
            owner: "GlassButton",
            name: "refraction",
            type: "number",
            default: "1",
            description:
              "How far the liquid rim bends the backdrop; 0 turns the refraction off.",
          },
          {
            owner: "GlassPanel",
            name: "variant / refraction",
            type: '"glass" | "liquid" / number',
            default: '"glass" / 1',
            description:
              "The card behind a group of glass buttons, in the same two kinds. It doesn't press.",
          },
        ],
        examples: [
          {
            title: "A model picker",
            code: `<GlassPanel variant="liquid" role="group" aria-label="Model">
  {models.map((m) => (
    <GlassButton
      key={m}
      variant="liquid"
      tone={m === model ? "solid" : "clear"}
      aria-pressed={m === model}
      onClick={() => setModel(m)}
      className="w-full"
    >
      {m}
    </GlassButton>
  ))}
</GlassPanel>`,
          },
          {
            title: "Over a hero image",
            code: `<GlassButton variant="liquid" size="lg">Watch the film</GlassButton>`,
          },
        ],
        pitfalls: [
          "Liquid refraction needs SVG filters in `backdrop-filter`, which only Chromium supports. Safari and Firefox get the frosted look with the same press physics; design for both.",
          "Text contrast depends on what is behind the glass. Check it over your real background, or darken the backdrop; the tint alone won't guarantee AA.",
          "Glass only shows over something: put it on imagery, video or a gradient. Any ancestor with `overflow: hidden` plus `transform`, `filter` or `opacity` < 1 becomes the backdrop root, and the glass then blurs only that ancestor's content.",
          "The refraction map is redrawn when the button resizes (cached per size). Animating a liquid button's size every frame redraws it every frame.",
          "Colours come from `--foreground` and `--background`, so in a light theme glass is dark-tinted with dark text. Wrap it in `.dark` over dark or busy backgrounds for the iOS look.",
        ],
        a11y: [
          "A Base UI Button: a real `<button>` with focus, Enter and Space; a solid 2px focus ring offset outside the glass.",
          "For a set of choices use `aria-pressed` (as in the demo) or wrap them in a radio group; the solid tone is only visual.",
          "Every glass layer is `aria-hidden` and ignores the pointer; the label is plain text.",
          "With `prefers-reduced-motion` there is no squish, lean or wobble; the shine and fill fades stay.",
        ],
        tokens: ["--foreground", "--background", "--ring"],
        related: ["button", "magnetic-button"],
        editing: {
          ui: ["components/glass-button.tsx"],
          logic: [
            "lib/glass-button/use-glass.ts",
            "lib/glass-button/liquid-glass.ts",
          ],
        },
      },
    },
  },
  ...glass,
  ...cursor,
  ...text,
  ...sections,
]
