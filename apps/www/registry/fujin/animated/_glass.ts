import type { RegistryItemInput } from "@fujin/schema"

/*
 * Liquid glass: buttons, a card and form controls that bend what is behind
 * them. The refraction map comes from `glass-button`.
 */
export const glass: RegistryItemInput[] = [
  {
    name: "liquid-button",
    type: "registry:block",
    title: "Liquid Button",
    description:
      "A button made of clear liquid glass. The page behind it bends at the rim; it swells under the pointer, is pulled along by a drag and swings back like gel.",
    categories: ["animated", "buttons", "glass"],
    dependencies: ["@base-ui/react"],
    registryDependencies: ["@fujin/utils", "@fujin/cursor-kit", "@fujin/glass-button"],
    files: [
      { path: "registry/fujin/lib/liquid-button/gel.ts", type: "registry:lib" },
      { path: "registry/fujin/lib/liquid-button/use-liquid.ts", type: "registry:lib" },
      { path: "registry/fujin/animated/liquid-button/bent-glass.tsx", type: "registry:component" },
      { path: "registry/fujin/animated/liquid-button/liquid-button.tsx", type: "registry:component" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-button" },
      fujin: {
        status: "beta",
        summary:
          "Base UI Button on clear glass: an SVG displacement filter in `backdrop-filter` bends what is behind it at the rim (Chromium; frosted glass elsewhere). Spring-driven hover, press, pull and release.",
        whenToUse: [
          "One call to action over imagery, colour or a pattern, where the bend shows.",
          "A floating play, menu or toolbar button.",
        ],
        whenNotToUse: [
          "Every button of a dense form: use `button`.",
          "Choosing between options: use `glass-controls` or `tabs`.",
          "Links: this is a `<button>`.",
        ],
        anatomy: `<LiquidButton
  size="sm" | "md" | "lg" | "xl"
  icon={<PlayIcon />} iconPosition="start" | "end"
  tint={0.25}   // 0 clear, 1 covered
  bend={1}      // 0 turns the refraction off
  pull          // follows a drag and swings back
>
  Play
</LiquidButton>`,
        props: [
          { owner: "LiquidButton", name: "size", type: "\"sm\" | \"md\" | \"lg\" | \"xl\"", default: "\"md\"", description: "32, 40, 48 or 64px tall." },
          { owner: "LiquidButton", name: "icon", type: "ReactNode", description: "An icon beside the label." },
          { owner: "LiquidButton", name: "iconPosition", type: "\"start\" | \"end\"", default: "\"end\"", description: "Which side the icon sits on." },
          { owner: "LiquidButton", name: "tint", type: "number", default: "0.25", description: "How much of the page colour covers the backdrop, 0 to 1." },
          { owner: "LiquidButton", name: "bend", type: "number", default: "1", description: "How hard the rim bends the backdrop; 0 turns it off." },
          { owner: "LiquidButton", name: "pull", type: "boolean", default: "true", description: "Hold and drag: it follows a little, stretches and swings back." },
        ],
        examples: [
          { title: "Over a photo", code: `<LiquidButton size="xl" tint={0} icon={<PlayIcon />} iconPosition="start">Play</LiquidButton>` },
        ],
        pitfalls: [
          "Glass needs something behind it. On an empty page only the rim shows.",
          "Don't put it in an element with `filter`, `opacity` below 1, `mask` or its own `backdrop-filter`: the glass then sees only that element's content.",
          "The refraction runs in Chromium only. Safari and Firefox get frosted glass with the same rim and motion.",
          "It writes `translate` and `scale` on the button: put your own transforms on a wrapper.",
        ],
        a11y: [
          "A real `<button>`: focus, Enter and Space work as usual, and the glass is `aria-hidden`.",
          "An icon without a label needs an `aria-label`.",
          "Raise `tint` until the label has 4.5:1 contrast over your background.",
          "`sm` is 32px tall, above the 24px minimum target.",
          "With `prefers-reduced-motion` it stays still.",
        ],
        tokens: ["--foreground", "--background", "--ring"],
        related: ["glass-button", "glass-controls", "button"],
        editing: {
          ui: ["components/liquid-button.tsx"],
          logic: ["lib/liquid-button/gel.ts", "lib/liquid-button/use-liquid.ts"],
        },
      },
    },
  },
  {
    name: "liquid-action-button",
    type: "registry:block",
    title: "Liquid Action Button",
    description:
      "A liquid glass button for one async action. Its arrow floats apart as a droplet, melts in while the action runs, and on success a wave of colour can open from it with the changed page behind.",
    categories: ["animated", "buttons", "glass"],
    dependencies: ["@base-ui/react", "lucide-react"],
    registryDependencies: ["@fujin/utils", "@fujin/cursor-kit", "@fujin/liquid-button", "@fujin/liquid-sweep"],
    files: [
      { path: "registry/fujin/lib/liquid-action-button/use-action.ts", type: "registry:lib" },
      { path: "registry/fujin/lib/liquid-action-button/use-melt.ts", type: "registry:lib" },
      { path: "registry/fujin/animated/liquid-action-button/liquid-action-button.tsx", type: "registry:component" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-action-button" },
      fujin: {
        status: "beta",
        summary:
          "Base UI Button that runs one promise: idle, pending, then done or error. A droplet with the icon melts into the body through an SVG goo filter, labels change letter by letter, and `sweep` plays a WebGL ring over a view transition from the button on success.",
        whenToUse: [
          "One important action that takes a moment: deploy, publish, pay, sign in.",
          "A step that ends in a changed page: turn it in `sweep.change`, behind the wave.",
        ],
        whenNotToUse: [
          "Links and instant actions: use `liquid-button` or `button`.",
          "Several on one screen, or `sweep` on an action people repeat all day.",
          "Progress with a known length: use `progress`.",
        ],
        anatomy: `<LiquidActionButton
  size="sm" | "md" | "lg"
  className="bg-[#0a6cff] text-white"   // the glass takes this colour
  pendingLabel="Deploying" successLabel="Deployed" errorLabel="Try again"
  onAction={() => deploy()}             // return a promise
  onActionError={(error) => report(error)}
  resetAfter={0} resetKey={run}
  sweep={{ colors: [back, vivid, light, front], change: () => setView("live") }}
>
  Deploy to production
</LiquidActionButton>`,
        props: [
          { owner: "LiquidActionButton", name: "onAction", type: "() => unknown", description: "Runs on press. Return a promise and the button waits for it." },
          { owner: "LiquidActionButton", name: "onActionError", type: "(error: unknown) => void", description: "Called with what the action threw or rejected with." },
          { owner: "LiquidActionButton", name: "pendingLabel / successLabel / errorLabel", type: "ReactNode", description: "The label in each state. Defaults to the button's own; strings come in letter by letter." },
          { owner: "LiquidActionButton", name: "resetAfter", type: "number", default: "0", description: "Ms until a finished button can be pressed again; 0 keeps it finished." },
          { owner: "LiquidActionButton", name: "resetKey", type: "unknown", description: "Change it to go back to the start from any state; a running action's result is dropped." },
          { owner: "LiquidActionButton", name: "icon", type: "ReactNode", default: "an arrow", description: "The droplet's icon." },
          { owner: "LiquidActionButton", name: "sweep", type: "boolean | { colors?: [string, string, string, string]; change?: () => void }", default: "false", description: "On success a wave of colour crosses the page from the button; `change` turns the page behind it." },
          { owner: "LiquidActionButton", name: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "32, 40 or 48px tall." },
        ],
        examples: [
          { title: "Turn the page on success", code: `<LiquidActionButton onAction={() => signIn()} pendingLabel="Signing in" successLabel="Welcome" sweep={{ change: () => setView("dashboard") }}>Sign in</LiquidActionButton>` },
        ],
        pitfalls: [
          "`onAction` must return its promise. Without a return the button is done at once.",
          "Set the colour with `bg-*`: the drops inherit it. A gradient (`bg-linear-*`) is not picked up.",
          "`resetKey` drops the result of a running action, it does not cancel the action.",
          "`sweep` uses a view transition: only one can run at a time on a page.",
          "It writes `translate` and `scale` on the button: put your own transforms on a wrapper.",
        ],
        a11y: [
          "`aria-busy` while it runs; `aria-disabled`, not `disabled`, while it runs or is finished, so it keeps the focus.",
          "The three state labels are announced through `role=status`. Set them all, or nothing is said.",
          "The droplet, letters and icons are `aria-hidden`; the button keeps its own label as its name.",
          "Check the label's contrast on the colour you give it.",
          "With `prefers-reduced-motion` states switch at once and there is no wave; `change` still runs.",
        ],
        tokens: ["--primary", "--primary-foreground", "--background", "--ring"],
        related: ["liquid-sweep", "liquid-button", "button"],
        editing: {
          ui: ["components/liquid-action-button.tsx"],
          logic: ["lib/liquid-action-button/use-action.ts", "lib/liquid-action-button/use-melt.ts", "lib/liquid-sweep/sweep.ts"],
        },
      },
    },
  },
  {
    name: "liquid-sweep",
    type: "registry:lib",
    title: "Liquid Sweep",
    description:
      "A page that turns behind a wave of colour. The wave opens as a ring from the button that was pressed, and the next page is there behind it.",
    categories: ["animated", "glass"],
    registryDependencies: [],
    files: [
      { path: "registry/fujin/lib/liquid-sweep/sweep.ts", type: "registry:lib" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-sweep" },
      fujin: {
        status: "beta",
        summary:
          "One function, no dependencies: `sweepFrom(button, { change, colors })` runs `change` in a view transition, cuts the new page to a growing circle and draws a WebGL ring of colour along its edge. `liquid-action-button` plays it on success through its `sweep` prop.",
        whenToUse: [
          "The one step that changes the whole screen: paying, signing in, opening the product from its landing page.",
        ],
        whenNotToUse: [
          "Every link and every tab: it takes the whole screen for a second and a half.",
          "A change to part of the page.",
        ],
        anatomy: `sweepFrom(event.currentTarget, {
  change: () => flushSync(() => setView("app")),   // or return a promise
  colors: [back, vivid, light, front],            // optional
})`,
        props: [
          { owner: "sweepFrom", name: "change", type: "() => void | Promise<void>", description: "Changes the page behind the wave. Always called." },
          { owner: "sweepFrom", name: "colors", type: "[string, string, string, string]", default: "shades of the button", description: "Four CSS colours, from the back of the wave to its front." },
        ],
        examples: [
          { title: "After a payment", code: `<LiquidActionButton onAction={() => pay()} pendingLabel="Paying" successLabel="Paid" sweep={{ colors: ["#009646", "#35ba00", "#8ceb5a", "#c4ff78"], change: () => setPaid(true) }}>Pay now</LiquidActionButton>` },
        ],
        pitfalls: [
          "The new page has to be there when `change` returns or resolves: wrap state updates in `flushSync`.",
          "The page holds still until a promise from `change` resolves: load first, then call it.",
          "It is a view transition: only one can run at a time on a page.",
        ],
        a11y: [
          "With `prefers-reduced-motion` there is no wave; `change` runs at once.",
          "Any press, scroll or key ends the wave.",
          "Say what happened in text on the new page, and move the focus there if the button is gone.",
        ],
        tokens: ["--background"],
        related: ["liquid-action-button", "liquid-button"],
        editing: {
          ui: [],
          logic: ["lib/liquid-sweep/sweep.ts"],
        },
      },
    },
  },
  {
    name: "liquid-button-group",
    type: "registry:block",
    title: "Liquid Button Group",
    description:
      "Related actions in one body of liquid glass. Icons show their word under the pointer, and the three dots grow into a menu.",
    categories: ["animated", "buttons", "glass"],
    dependencies: ["@base-ui/react"],
    registryDependencies: ["@fujin/utils", "@fujin/liquid-button"],
    files: [
      { path: "registry/fujin/lib/liquid-button-group/use-reveal.ts", type: "registry:lib" },
      { path: "registry/fujin/lib/liquid-button-group/use-source.ts", type: "registry:lib" },
      { path: "registry/fujin/animated/liquid-button-group/liquid-button-group.tsx", type: "registry:component" },
      { path: "registry/fujin/animated/liquid-button-group/liquid-menu.tsx", type: "registry:component" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-button-group" },
      fujin: {
        status: "beta",
        summary:
          "Base UI Toolbar whose groups are single bodies of glass that swell as one, white, coloured by `bg-*` or clear. `reveal` brings an icon's word in beside it. `LiquidMenu` is a Base UI Menu whose glass starts as the group and flows into the menu.",
        whenToUse: [
          "Two to five actions on the same thing: a message toolbar, map controls.",
          "A few actions as buttons with the rest in a menu behind three dots.",
        ],
        whenNotToUse: [
          "Choosing between options where one stays selected: use `glass-controls` or `tabs`.",
          "A single action: use `liquid-button`.",
          "A menu with checkboxes, radios or submenus: use `dropdown-menu`.",
        ],
        anatomy: `<LiquidToolbar aria-label="Message">
  <LiquidButtonGroup size="sm" | "md" | "lg" material="tinted" | "clear">
    <LiquidButtonGroupItem reveal="Archive" className="sm:[--liquid-open:1]"><ArchiveIcon /></LiquidButtonGroupItem>
  </LiquidButtonGroup>
  <LiquidMenu>
    <LiquidButtonGroup>
      <LiquidButtonGroupItem render={<LiquidMenuTrigger />} aria-label="More" className="px-0"><EllipsisIcon /></LiquidButtonGroupItem>
    </LiquidButtonGroup>
    <LiquidMenuContent side="bottom" align="end">
      <LiquidMenuItem>Mute thread</LiquidMenuItem>
      <LiquidMenuSeparator />
      <LiquidMenuItem destructive>Delete</LiquidMenuItem>
    </LiquidMenuContent>
  </LiquidMenu>
</LiquidToolbar>`,
        props: [
          { owner: "LiquidButtonGroup", name: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "32, 40 or 48px tall." },
          { owner: "LiquidButtonGroup", name: "material", type: "\"tinted\" | \"clear\"", default: "\"tinted\"", description: "White or your own bg-* class, or clear glass that bends the page." },
          { owner: "LiquidButtonGroup", name: "LiquidButtonGroupItem reveal", type: "string", description: "The word of an item that is an icon; also its accessible name." },
          { owner: "LiquidButtonGroup", name: "LiquidMenuContent side / align", type: "\"top\" | \"bottom\" / \"start\" | \"center\" | \"end\"", default: "\"bottom\" / \"start\"", description: "Where the menu lies; it flips when there is no room." },
          { owner: "LiquidButtonGroup", name: "LiquidMenuItem destructive", type: "boolean", default: "false", description: "Red, for actions that can't be undone." },
        ],
        examples: [
          { title: "One body", code: `<LiquidButtonGroup aria-label="Message"><LiquidButtonGroupItem>Archive</LiquidButtonGroupItem><LiquidButtonGroupItem>Report</LiquidButtonGroupItem></LiquidButtonGroup>` },
        ],
        pitfalls: [
          "Don't put a `LiquidButton` inside: the group is the glass.",
          "While its menu is open the whole group is gone: give the three dots a group of their own.",
          "A `bg-*` class colours the glass; a gradient is not picked up.",
          "Don't put it in an element with `filter`, `opacity` below 1, `mask` or its own `backdrop-filter`: clear glass has nothing to bend there.",
        ],
        a11y: [
          "`role=toolbar` with one tab stop; the arrow keys move between items.",
          "An icon needs `reveal` or an `aria-label`.",
          "The menu has arrow keys, typeahead, Enter and Escape, and gives the focus back.",
          "`sm` items are 28px tall, above the 24px minimum target.",
          "With `prefers-reduced-motion` words and menu show at once.",
        ],
        tokens: ["--foreground", "--popover", "--popover-foreground", "--destructive"],
        related: ["liquid-button", "dropdown-menu", "glass-controls"],
        editing: {
          ui: ["components/liquid-button-group.tsx","components/liquid-menu.tsx"],
          logic: ["lib/liquid-button-group/use-reveal.ts","lib/liquid-button-group/use-source.ts","lib/liquid-button/gel.ts"],
        },
      },
    },
  },
  {
    name: "liquid-slide",
    type: "registry:block",
    title: "Liquid Slide",
    description:
      "Slide to confirm. A glass thumb is carried to the end of its track to run one deliberate action; let go early and it springs back. The track swells around the thumb and closes to a ring at the end.",
    categories: ["animated", "buttons", "glass", "forms"],
    dependencies: ["lucide-react"],
    registryDependencies: ["@fujin/utils", "@fujin/cursor-kit", "@fujin/liquid-button"],
    files: [
      { path: "registry/fujin/lib/liquid-slide/use-confirm.ts", type: "registry:lib" },
      { path: "registry/fujin/lib/liquid-slide/shapes.ts", type: "registry:lib" },
      { path: "registry/fujin/lib/liquid-slide/use-slide.ts", type: "registry:lib" },
      { path: "registry/fujin/animated/liquid-slide/liquid-slide.tsx", type: "registry:component" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-slide" },
      fujin: {
        status: "beta",
        summary:
          "A `role=slider` thumb that confirms at the end of its track. Frosted at rest, clear glass while held (SVG displacement in `backdrop-filter`, Chromium; frosted elsewhere). It runs one promise: idle, pending, then done or error. Drag, flick, press and hold, or the keyboard.",
        whenToUse: [
          "A routine action a stray tap must not trigger: stop an alarm, pay, unlock.",
          "Phone screens, where a deliberate slide replaces a confirm dialog.",
        ],
        whenNotToUse: [
          "Actions that are easy to undo: use `liquid-button` or `button`.",
          "An action a single press may start: use `liquid-action-button`.",
          "Consequences people must read first: use `alert-dialog`.",
          "Choosing a value: use `slider`.",
        ],
        anatomy: `<LiquidSlide
  size="sm" | "md" | "lg" | "xl"
  pendingLabel="Sending" successLabel="Sent" errorLabel="Not sent, slide to retry"
  onConfirm={() => send()}      // return a promise
  onConfirmError={(error) => report(error)}
  threshold={0.9} resetAfter={0}
  hint shimmer mirror={false}
  icon={<ChevronRightIcon />}
  doneClassName="bg-primary text-primary-foreground"
>
  Slide to send $240
</LiquidSlide>`,
        props: [
          { owner: "LiquidSlide", name: "children", type: "string", description: "The instruction in the track, and the slider's accessible name." },
          { owner: "LiquidSlide", name: "onConfirm", type: "() => unknown", description: "Runs once the thumb reaches the end. Return a promise and it waits." },
          { owner: "LiquidSlide", name: "onConfirmError", type: "(error: unknown) => void", description: "Called with what `onConfirm` threw or rejected with." },
          { owner: "LiquidSlide", name: "pendingLabel / successLabel / errorLabel", type: "string", description: "Beside the spinner, beside the check, and in place of the instruction after a failure." },
          { owner: "LiquidSlide", name: "threshold", type: "number", default: "0.9", description: "Share of the way after which letting go confirms." },
          { owner: "LiquidSlide", name: "resetAfter", type: "number", default: "0", description: "Ms until a confirmed slide opens again; 0 keeps it confirmed." },
          { owner: "LiquidSlide", name: "hint", type: "boolean", default: "true", description: "Nudges the thumb every few seconds until it has been touched." },
          { owner: "LiquidSlide", name: "shimmer", type: "boolean", default: "true", description: "A band of light keeps crossing the instruction." },
          { owner: "LiquidSlide", name: "mirror", type: "boolean", default: "false", description: "The held thumb's rim picks up the background colours around the track." },
          { owner: "LiquidSlide", name: "icon", type: "ReactNode", default: "a chevron", description: "The thumb's icon at rest." },
          { owner: "LiquidSlide", name: "size", type: "\"sm\" | \"md\" | \"lg\" | \"xl\"", default: "\"md\"", description: "Track height: 40, 48, 56 or 96px." },
          { owner: "LiquidSlide", name: "doneClassName", type: "string", default: "\"bg-primary text-primary-foreground\"", description: "The thumb once it has worked." },
          { owner: "LiquidSlide", name: "disabled", type: "boolean", default: "false", description: "Dims it and ignores pointer and keyboard." },
        ],
        examples: [
          { title: "Pay", code: `<LiquidSlide className="max-w-80" size="lg" pendingLabel="Paying" successLabel="Paid" errorLabel="Declined, slide to retry" onConfirm={() => pay()}>Slide to pay</LiquidSlide>` },
        ],
        pitfalls: [
          "`onConfirm` must return its promise. Without a return the slide is done at once.",
          "Keep the instruction short: it shares the track with the thumb and is cut off when it does not fit.",
          "Don't put it in an element with `filter`, `opacity` below 1, `mask` or its own `backdrop-filter`: the glass has nothing to bend there.",
          "`mirror` reads `background-color` only: photos and gradients don't show in the rim.",
          "The end is on the right, also in right-to-left pages.",
        ],
        a11y: [
          "`role=slider` named by its instruction, with `aria-valuenow` in step with the thumb.",
          "No drag needed: press and hold the thumb, or hold Space or Enter, and it glides to the end. End confirms at once.",
          "State labels are announced through `role=status`. Set them, or nothing is said.",
          "`aria-disabled` while pending or confirmed, so it keeps the focus.",
          "With `prefers-reduced-motion` each state shows at once, with no shimmer or nudge.",
        ],
        tokens: ["--foreground", "--primary", "--primary-foreground", "--destructive", "--ring"],
        related: ["liquid-action-button", "liquid-button", "alert-dialog", "slider"],
        editing: {
          ui: ["components/liquid-slide.tsx"],
          logic: ["lib/liquid-slide/use-slide.ts", "lib/liquid-slide/use-confirm.ts", "lib/liquid-slide/shapes.ts"],
        },
      },
    },
  },
  {
    name: "liquid-card",
    type: "registry:block",
    title: "Liquid Card",
    description:
      "A card made of frosted glass. Its face blurs and tints what lies behind so the text reads, and its rim bends it.",
    categories: ["animated", "glass"],
    registryDependencies: ["@fujin/utils", "@fujin/liquid-button"],
    files: [
      { path: "registry/fujin/animated/liquid-card/liquid-card.tsx", type: "registry:component" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-card" },
      fujin: {
        status: "beta",
        summary:
          "A `<div>` on frosted glass: an SVG displacement filter in `backdrop-filter` bends what is behind it at the rim (Chromium; plain frost elsewhere), then blur, saturation and a tint of the page colour. It stays up to date when things move behind it.",
        whenToUse: [
          "A small surface of content over colour, a photo or motion: a widget, a summary, a now-playing card.",
          "One or two cards, where what is behind them is part of the design.",
        ],
        whenNotToUse: [
          "Long text and forms: use `card`.",
          "A flat background: there is nothing to bend.",
          "One clickable action: use `liquid-button`.",
        ],
        anatomy: `<LiquidCard
  tint={0.7}   // 0 clear, 1 covered
  blur={3}     // px of frost
  bend={1}     // 0 turns the rim off
  className="w-64 p-5"
>
  …
</LiquidCard>`,
        props: [
          { owner: "LiquidCard", name: "tint", type: "number", default: "0.7", description: "How much of the page colour covers the backdrop, 0 to 1." },
          { owner: "LiquidCard", name: "blur", type: "number", default: "3", description: "How frosted the face is, px of blur." },
          { owner: "LiquidCard", name: "bend", type: "number", default: "1", description: "How hard the rim bends the backdrop; 0 turns it off." },
        ],
        examples: [
          { title: "A widget", code: `<LiquidCard className="flex size-44 flex-col justify-between p-4"><p className="text-sm font-semibold">Istanbul</p><p className="text-4xl font-light">16°</p></LiquidCard>` },
        ],
        pitfalls: [
          "It has no padding or size of its own: set both.",
          "Don't put it in an element with `filter`, `opacity` below 1, `mask` or its own `backdrop-filter`: the glass has nothing to bend there.",
          "Text contrast depends on what is behind it. Check it at the darkest and lightest spot and raise `tint`.",
        ],
        a11y: [
          "A plain `<div>`: when it stands for one thing, add `role=\"group\"` and an `aria-label`.",
          "The glass is `aria-hidden`; only your content is read.",
          "Stop what moves behind it with `prefers-reduced-motion`.",
        ],
        tokens: ["--background", "--foreground"],
        related: ["liquid-button", "glass-button", "card"],
        editing: {
          ui: ["components/liquid-card.tsx"],
          logic: ["lib/liquid-button/use-liquid.ts"],
        },
      },
    },
  },
  {
    name: "liquid-lens",
    type: "registry:lib",
    title: "Liquid Lens",
    description:
      "The knob under `liquid-slider` and `liquid-switch`: a white pill that opens into a clear glass lens while it is held or on its way.",
    categories: ["animated", "glass"],
    registryDependencies: ["@fujin/utils", "@fujin/cursor-kit", "@fujin/liquid-button"],
    files: [
      { path: "registry/fujin/lib/liquid-lens/use-lens.ts", type: "registry:lib" },
      { path: "registry/fujin/animated/liquid-lens/liquid-lens.tsx", type: "registry:component" },
    ],
    meta: {
      fujin: {
        status: "beta",
        summary:
          "`useLens(place, options)` moves a lens along a track on springs and writes `--at`, `--press` and `--stretch` on the control; `LiquidLens` draws it. The control underneath stays an ordinary range input or switch.",
        whenToUse: [
          "Building another control with a glass knob that should move like the Fujin ones.",
        ],
        whenNotToUse: [
          "Using the slider or the switch: install that item; it brings this one.",
        ],
        anatomy: `const ref = useLens<HTMLDivElement>(place, { toggle?: { travel, onDrop } })
<div ref={ref} className="relative [--rest:3rem]">
  <LiquidLens place={place} rest={[0.54, 0.57]} className="h-12 w-24" />
</div>`,
        examples: [
          { title: "Read the lens while it moves", code: `<span style={{ opacity: \`var(--at, \${place})\` }} />` },
        ],
        pitfalls: [
          "Set `--rest` on the control: the width the knob keeps to itself at both ends.",
          "Give `LiquidLens` its open size; `rest` scales it down.",
        ],
        a11y: [
          "The lens is `aria-hidden`: the control underneath carries role, value and focus.",
          "With `prefers-reduced-motion` it moves at once, without springs.",
        ],
        tokens: ["--foreground"],
        related: ["liquid-slider", "liquid-switch", "liquid-button"],
        editing: {
          ui: ["components/liquid-lens.tsx"],
          logic: ["lib/liquid-lens/use-lens.ts"],
        },
      },
    },
  },
  {
    name: "liquid-slider",
    type: "registry:block",
    title: "Liquid Slider",
    description:
      "A slider with a glass thumb: a small white pill at rest that opens into a wide clear lens while you hold it and bends the track under it.",
    categories: ["animated", "forms", "glass"],
    dependencies: ["@base-ui/react"],
    registryDependencies: ["@fujin/utils", "@fujin/liquid-lens"],
    files: [
      { path: "registry/fujin/animated/liquid-slider/liquid-slider.tsx", type: "registry:component" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-slider" },
      fujin: {
        status: "beta",
        summary:
          "Base UI Slider (a native range input) with one value, a label, the value beside it and icons at the ends. The thumb is a `liquid-lens`.",
        whenToUse: [
          "Picking a value on a continuous range: volume, brightness, opacity.",
        ],
        whenNotToUse: [
          "Exact numbers people must type: use `number-field`.",
          "Two thumbs or a vertical track: use `slider`.",
          "Confirming one action: use `liquid-slide`.",
        ],
        anatomy: `<LiquidSlider
  label="Brightness" hideLabel={false}
  value={brightness} onValueChange={setBrightness}
  min={0} max={100} step={1}
  startIcon={<MoonIcon />} endIcon={<SunIcon />}
  size="sm" | "md" | "lg" | "xl"
  fillClassName="bg-orange-500"
  showValue formatValue={(value) => value + "%"}
/>`,
        props: [
          { owner: "LiquidSlider", name: "label", type: "string", description: "Names the slider, and is written above it." },
          { owner: "LiquidSlider", name: "hideLabel", type: "boolean", default: "false", description: "Leaves the label to screen readers." },
          { owner: "LiquidSlider", name: "value / defaultValue / onValueChange", type: "number", description: "The value." },
          { owner: "LiquidSlider", name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "The range and its step." },
          { owner: "LiquidSlider", name: "showValue", type: "boolean", default: "true", description: "Writes the value beside the label." },
          { owner: "LiquidSlider", name: "formatValue", type: "(value: number) => string", description: "The value as words, on screen and for screen readers." },
          { owner: "LiquidSlider", name: "startIcon / endIcon", type: "ReactNode", description: "Icons at the low and high ends. Decorative." },
          { owner: "LiquidSlider", name: "size", type: "\"sm\" | \"md\" | \"lg\" | \"xl\"", default: "\"md\"", description: "Track height: 8, 12, 18 or 26px." },
          { owner: "LiquidSlider", name: "fillClassName", type: "string", default: "\"bg-primary\"", description: "The filled part of the track." },
          { owner: "LiquidSlider", name: "bend", type: "number", default: "1", description: "How hard the lens bends the track; 0 turns it off." },
        ],
        examples: [
          { title: "Volume", code: `<LiquidSlider label="Volume" defaultValue={60} fillClassName="bg-pink-500" formatValue={(value) => value + "%"} />` },
        ],
        pitfalls: [
          "One value only: an array gives no second thumb.",
          "The open lens is taller than the track: leave about 12px of room above and below.",
          "Don't put it in an element with `filter`, `opacity` below 1, `mask` or its own `backdrop-filter`: the glass has nothing to bend there.",
          "It runs from left to right, also in right-to-left pages.",
        ],
        a11y: [
          "A native range input: arrows, Page Up and Page Down, Home and End.",
          "No drag needed: press anywhere on the track.",
          "`label` names it; use `formatValue` when a bare number says too little.",
          "With `prefers-reduced-motion` the lens follows without springs.",
        ],
        tokens: ["--primary", "--foreground", "--muted-foreground", "--ring"],
        related: ["liquid-switch", "glass-controls", "slider"],
        editing: {
          ui: ["components/liquid-slider.tsx"],
          logic: ["lib/liquid-lens/use-lens.ts"],
        },
      },
    },
  },
  {
    name: "liquid-switch",
    type: "registry:block",
    title: "Liquid Switch",
    description:
      "An on/off switch whose white knob swells into a clear lens while it crosses the track. Tap it, or drag the knob.",
    categories: ["animated", "forms", "glass"],
    dependencies: ["@base-ui/react"],
    registryDependencies: ["@fujin/utils", "@fujin/liquid-lens"],
    files: [
      { path: "registry/fujin/animated/liquid-switch/liquid-switch.tsx", type: "registry:component" },
    ],
    meta: {
      links: { doc: "/docs/animated/liquid-switch" },
      fujin: {
        status: "beta",
        summary:
          "Base UI Switch with a label and a description. The knob is a `liquid-lens` that opens while it is held or crossing; the track's colour follows it.",
        whenToUse: [
          "A setting that takes effect at once: notifications, Wi-Fi, dark mode.",
        ],
        whenNotToUse: [
          "A choice saved later with a form: use `checkbox`.",
          "More than two states: use `glass-controls` or `toggle-group`.",
        ],
        anatomy: `<LiquidSwitch
  label="Notifications" description="Banners and sounds"
  checked={on} onCheckedChange={setOn}
  labelSide="left" | "right"
  size="sm" | "md" | "lg"
  onClassName="bg-[#34c759]"
/>`,
        props: [
          { owner: "LiquidSwitch", name: "checked / defaultChecked / onCheckedChange", type: "boolean", description: "On or off." },
          { owner: "LiquidSwitch", name: "label", type: "ReactNode", description: "Beside the switch, and its name." },
          { owner: "LiquidSwitch", name: "description", type: "ReactNode", description: "A second, quieter line." },
          { owner: "LiquidSwitch", name: "labelSide", type: "\"left\" | \"right\"", default: "\"right\"", description: "Which side the label sits on." },
          { owner: "LiquidSwitch", name: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "Track height: 22, 28 or 36px." },
          { owner: "LiquidSwitch", name: "onClassName", type: "string", default: "\"bg-primary\"", description: "The track while it is on." },
          { owner: "LiquidSwitch", name: "bend", type: "number", default: "1", description: "How hard the knob bends the track; 0 turns it off." },
        ],
        examples: [
          { title: "In a settings row", code: `<LiquidSwitch label="Wi-Fi" labelSide="left" defaultChecked className="w-full justify-between" />` },
        ],
        pitfalls: [
          "Colour it with `onClassName`; `className` goes on the row of switch and label.",
          "Don't put it in an element with `filter`, `opacity` below 1, `mask` or its own `backdrop-filter`: the glass has nothing to bend there.",
          "On is on the right, also in right-to-left pages.",
        ],
        a11y: [
          "`role=switch` with `aria-checked`: Space and Enter flip it, and so does a press on the label.",
          "Without a `label` it needs an `aria-label`.",
          "The knob's place shows the state, never colour alone.",
          "With `prefers-reduced-motion` the knob changes sides at once.",
        ],
        tokens: ["--primary", "--foreground", "--muted-foreground", "--ring"],
        related: ["liquid-slider", "switch", "checkbox"],
        editing: {
          ui: ["components/liquid-switch.tsx"],
          logic: ["lib/liquid-lens/use-lens.ts"],
        },
      },
    },
  },
  {
    name: "glass-controls",
    type: "registry:block",
    title: "Glass Controls",
    description:
      "iOS-style liquid glass controls: a segmented switch, a stepped slider, a round icon button, a play button and a previous / play / next pill. Their lens bends what is under it, splits colour at the rim, stretches as it glides and swells while held.",
    categories: ["animated", "buttons", "glass", "forms"],
    dependencies: ["@base-ui/react"],
    registryDependencies: ["@fujin/utils", "@fujin/cursor-kit", "@fujin/glass-button"],
    files: [
      { path: "registry/fujin/lib/glass-controls/use-lens-filter.ts", type: "registry:lib" },
      { path: "registry/fujin/lib/glass-controls/use-glass-lens.ts", type: "registry:lib" },
      { path: "registry/fujin/lib/glass-controls/use-player-icons.ts", type: "registry:lib" },
      {
        path: "registry/fujin/animated/glass-controls/glass-controls.tsx",
        type: "registry:component",
      },
      {
        path: "registry/fujin/animated/glass-controls/glass-player.tsx",
        type: "registry:component",
      },
    ],
    meta: {
      links: { doc: "/docs/animated/glass-controls" },
      fujin: {
        status: "beta",
        summary:
          "Five controls sharing one glass lens. `GlassSegmented` is a Base UI radio group on a frosted pill, its lens on the chosen option; `GlassSlider` is a Base UI slider (native range input) on a frosted bar with tick dots and end icons, its thumb a lens; `GlassIconButton` is a round, nearly clear Base UI button. In `glass-player`, `GlassPlayButton` folds play into pause with an optional progress ring, and `GlassTransport` is previous / play / next on a pill whose lens glides to the pressed button and back. They are buttons only: you own the audio. The lens is an SVG displacement filter in `backdrop-filter` that bends red, green and blue by slightly different amounts (Chromium; clear glass with the same rim elsewhere). It rides a spring, stretches with speed, swells while held and follows the finger.",
        whenToUse: [
          "Floating controls over photos, maps, video or scrolling text: a view switch, a text-size slider, a menu button.",
          "Music, podcast or video players: play and pause, skipping tracks, volume (`GlassSlider`).",
          "An iOS or visionOS look on a landing page or a media app.",
        ],
        whenNotToUse: [
          "On a flat, empty background: there is nothing to bend. Use `toggle-group`, `slider` or `button`.",
          "More than about five segments or long labels: use `select` or `tabs`.",
          "Switching between panels of content: `GlassSegmented` is a radio group and doesn't link panels. Use `tabs`.",
          "Ranges with two thumbs: `GlassSlider` holds one value. Use `slider`.",
        ],
        anatomy: `<GlassSegmented
  aria-label="View"
  options={[{ value: "years", label: "Years" }, { value: "months", label: "Months" }]}
  value={view} onValueChange={setView}
/>
<GlassSlider
  aria-label="Text size" min={0} max={2} step={1}
  value={size} onValueChange={setSize}
  startIcon={<SmallIcon />} endIcon={<LargeIcon />}
  getValueText={(v) => ["Small", "Medium", "Large"][v]}
/>
<GlassIconButton aria-label="Menu"><MenuIcon /></GlassIconButton>

// from "@/components/glass-player"
<GlassPlayButton playing={playing} onPlayingChange={setPlaying} progress={time / length} />
<GlassTransport playing={playing} onPlayingChange={setPlaying} onPrevious={back} onNext={skip} />`,
        props: [
          { owner: "GlassSegmented", name: "options", type: "{ value; label; disabled? }[]", description: "Two to five short options; all get the same width." },
          { owner: "GlassSegmented", name: "value / defaultValue / onValueChange", type: "string", description: "The chosen option. Defaults to the first." },
          { owner: "GlassSlider", name: "value / defaultValue / onValueChange", type: "number", description: "The value." },
          { owner: "GlassSlider", name: "min / max / step", type: "number", default: "0 / 100 / 1", description: "The range." },
          { owner: "GlassSlider", name: "ticks", type: "boolean", default: "true up to 10 steps", description: "A dot under every step." },
          { owner: "GlassSlider", name: "startIcon / endIcon", type: "ReactNode", description: "Icons at the ends. Decorative." },
          { owner: "GlassSlider", name: "getValueText", type: "(value: number) => string", description: "The value as words for screen readers." },
          { owner: "GlassIconButton", name: "aria-label", type: "string", description: "Required: names the button." },
          { owner: "GlassIconButton", name: "size", type: "\"sm\" | \"md\" | \"lg\"", default: "\"md\"", description: "40, 52 or 64px." },
          { owner: "GlassPlayButton, GlassTransport", name: "playing / defaultPlaying / onPlayingChange", type: "boolean", description: "Whether it is playing." },
          { owner: "GlassPlayButton", name: "progress", type: "number", description: "0 to 1, drawn as a ring. Leave out for no ring." },
          { owner: "GlassPlayButton", name: "labels", type: "{ play; pause }", description: "The button's name in each state, for translation." },
          { owner: "GlassTransport", name: "onPrevious / onNext", type: "() => void", description: "Skip back and forward." },
          { owner: "GlassTransport", name: "labels", type: "{ previous; play; pause; next }", description: "The buttons' names, for translation." },
          { owner: "all", name: "refraction", type: "number", default: "1", description: "How hard the lens bends what is under it; 0 turns it off." },
        ],
        examples: [
          {
            title: "A photo library switch",
            code: `<GlassSegmented
  aria-label="Photo library view"
  value={view}
  onValueChange={setView}
  options={[
    { value: "years", label: "Years" },
    { value: "months", label: "Months" },
    { value: "all", label: "All" },
  ]}
/>`,
          },
        ],
        pitfalls: [
          "`GlassPlayButton` and `GlassTransport` don't play anything. Set `playing` from the media element's `play` and `pause` events, so a blocked autoplay or a headset button keeps the icon true.",
          "Refraction needs SVG filters in `backdrop-filter`, which only Chromium runs. Safari and Firefox show clear glass with the same rim and motion.",
          "Don't wrap a control in an element with `filter`, `opacity` below 1, `mask` or its own `backdrop-filter`: the lens then only sees that element's content.",
          "Labels use `--foreground`. Over dark pictures wrap the control in `.dark` for white labels, and check contrast over your real background.",
        ],
        a11y: [
          "`GlassSegmented` is a radio group: arrow keys move, and dragging the lens is an extra, never the only way. Give it `aria-label` or `aria-labelledby`.",
          "`GlassSlider` holds a native range input: arrows, Page Up/Down, Home/End, or click anywhere on the line.",
          "Player buttons change name with their state (Play, Pause), so don't add `aria-pressed`. The progress ring is decorative: pair it with a seek slider or the time as text.",
          "Targets are 40px or larger, and the focus ring is solid, drawn round the lens.",
          "`prefers-reduced-motion`: the lens moves straight to its place, with no stretch, swell or wobble, and the player icons swap at once.",
        ],
        tokens: ["--foreground", "--background", "--muted-foreground", "--ring"],
        related: ["glass-button", "slider", "toggle-group"],
        editing: {
          ui: ["components/glass-controls.tsx", "components/glass-player.tsx"],
          logic: ["lib/glass-controls/use-glass-lens.ts", "lib/glass-controls/use-lens-filter.ts", "lib/glass-controls/use-player-icons.ts"],
        },
      },
    },
  },
]
