import type { RegistryItemInput } from "@fujin/schema"

/*
 * Text effects and the orbit button: small, reusable motion pieces in the
 * spirit of the motion sections. All share `motion-text`, a lib of Web
 * Animations hooks that need no CSS keyframes in your stylesheet.
 */

type Fujin = NonNullable<NonNullable<RegistryItemInput["meta"]>["fujin"]>

const QUIET = [
  "`prefers-reduced-motion`: the text simply shows, in place, with no movement.",
]

function textItem({
  name,
  title,
  description,
  lib,
  doc,
  categories = ["text"],
  needs = [],
  fujin,
}: {
  name: string
  title: string
  description: string
  lib: string[]
  doc: string
  categories?: string[]
  needs?: string[]
  fujin: Omit<Fujin, "status" | "editing">
}): RegistryItemInput {
  return {
    name,
    type: "registry:block",
    title,
    description,
    categories: ["animated", ...categories],
    registryDependencies: ["@fujin/utils", "@fujin/motion-text", ...needs],
    files: [
      { path: `registry/fujin/animated/${name}/${name}.tsx`, type: "registry:component" },
    ],
    meta: {
      links: { doc },
      fujin: {
        status: "beta",
        ...fujin,
        a11y: [...QUIET, ...(fujin.a11y ?? [])],
        related: fujin.related ?? ["motion-text"],
        editing: {
          ui: [`components/${name}.tsx`],
          logic: lib.map((file) => `lib/motion-text/${file}`),
        },
      },
    },
  }
}

export const text: RegistryItemInput[] = [
  {
    name: "motion-text",
    type: "registry:lib",
    title: "Motion Text",
    description:
      "Hooks behind the text effects: reveal pieces in turn, rotate words letter by letter, decrypt text into place, and loop any Web Animation. No CSS keyframes needed.",
    categories: ["animated", "text"],
    registryDependencies: ["@fujin/cursor-kit"],
    files: ["split.ts", "use-reveal.ts", "use-rotate.ts", "use-decrypt.ts", "use-typewriter.ts", "use-loop.ts"].map(
      (file) => ({ path: `registry/fujin/lib/motion-text/${file}`, type: "registry:lib" as const })
    ),
    meta: {
      links: { doc: "/docs/animated/text" },
      fujin: {
        status: "beta",
        summary:
          "`splitWords(text)` splits into words and letters. `useReveal()` returns a ref whose `[data-piece]` children rise in turn. `useRotate({ count })` steps through words and animates their letters. `useDecrypt(ref, text)` scrambles then resolves. `useLoop(keyframes)` plays an infinite Web Animation on a ref. All stop with reduced motion.",
        whenToUse: ["Building your own text effect in the same style as Fujin's."],
        whenNotToUse: ["Using one of the text effects: install that item; it brings this lib."],
        anatomy: `const { ref } = useReveal<HTMLSpanElement>({ trigger: "view", stagger: 40 })
<span ref={ref}><span data-piece>Hello</span> <span data-piece>world</span></span>

const { ref } = useLoop<HTMLSpanElement>([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 3000 })`,
        pitfalls: [
          "`useReveal` hides pieces in a layout effect, before paint. Server HTML still shows them until hydration; that is deliberate, so text is never lost without JavaScript.",
          "`useDecrypt` writes `textContent` directly. Point it at an element with no React children, and keep the real text for screen readers elsewhere.",
        ],
        a11y: QUIET,
        related: ["split-text", "rotating-text", "shiny-text", "decrypted-text", "typewriter-text", "orbit-button"],
        editing: { logic: ["lib/motion-text/"] },
      },
    },
  },
  textItem({
    name: "split-text",
    title: "Split Text",
    description:
      "Text that rises in word by word or letter by letter, each piece fading up out of a soft blur. On load or when scrolled into view.",
    lib: ["split.ts", "use-reveal.ts"],
    doc: "/docs/animated/text/split-text",
    fujin: {
      summary:
        "Renders the text as inline-block pieces (words, or letters inside unbreakable words) and reveals them in order with opacity, a small rise and a blur. Accent runs keep their own classes. Screen readers get the whole text once.",
      whenToUse: ["Headlines and short leads on a hero or a section start."],
      whenNotToUse: [
        "Body text and long paragraphs: animating dozens of words slows reading.",
        "Text that changes often: each change re-splits and re-animates nothing; it simply shows.",
      ],
      anatomy: `<SplitText
  as="h1" by="words" | "letters"
  text={["Read the pulse of every ", { text: "living", className: "text-success" }, " place."]}
  trigger="view" | "mount" delay={0} stagger={60} blur={8}
/>`,
      props: [
        { owner: "SplitText", name: "text", type: "string | (string | { text; className? })[]", description: "The text; runs can carry their own classes." },
        { owner: "SplitText", name: "by", type: "\"words\" | \"letters\"", default: "\"words\"", description: "What animates on its own." },
        { owner: "SplitText", name: "as", type: "\"span\" | \"p\" | \"h1\" | \"h2\" | \"h3\" | \"div\"", default: "\"span\"", description: "The element." },
        { owner: "SplitText", name: "trigger", type: "\"view\" | \"mount\"", default: "\"view\"", description: "When it plays." },
        { owner: "SplitText", name: "delay / stagger / duration", type: "number", description: "Ms. Stagger defaults to 60 for words, 24 for letters." },
        { owner: "SplitText", name: "blur", type: "number", default: "8", description: "Px of blur each piece starts with." },
      ],
      pitfalls: [
        "Letters are inline-blocks, so kerning between them is lost. For tight display type, split by words.",
        "Pieces are `aria-hidden` with an `sr-only` copy beside them; don't add your own `aria-label` on top.",
      ],
      a11y: ["Screen readers read the text once, from an `sr-only` copy; the animated pieces are hidden from them."],
      tokens: [],
    },
  }),
  textItem({
    name: "rotating-text",
    title: "Rotating Text",
    description:
      "A word that changes in place: the old letters lift away and blur out, the new ones rise in from a blur one after another, and the line glides to the new width.",
    lib: ["use-rotate.ts"],
    doc: "/docs/animated/text/rotating-text",
    fujin: {
      summary:
        "Cycles through `words` every `interval`. Old and new word share one grid cell inside an overflow-clipped box whose width eases to the new word, so the sentence around it slides rather than jumps. Letters move with Web Animations.",
      whenToUse: ["One changing word in a headline: \"Characters you want to squeeze / collect / hug\"."],
      whenNotToUse: [
        "Information people must read: each word shows for seconds only. Screen readers get only the first word.",
        "More than about six words: the point is lost before the loop comes round.",
      ],
      anatomy: `<h1>
  Characters you want to <RotatingText words={["squeeze.", "collect.", "hug."]} interval={2600} delay={400} />
</h1>`,
      props: [
        { owner: "RotatingText", name: "words", type: "string[]", description: "The words, in turn." },
        { owner: "RotatingText", name: "interval", type: "number", default: "2600", description: "Ms each word stays." },
        { owner: "RotatingText", name: "stagger", type: "number", default: "30", description: "Ms between letters." },
        { owner: "RotatingText", name: "delay", type: "number", description: "Ms before the first word flows in (to join an entrance). Leave out to show it at once." },
        { owner: "RotatingText", name: "animated", type: "boolean", default: "true", description: "Off: shows the first word." },
      ],
      pitfalls: [
        "The box clips at the line box; very tall descenders or a tight `leading` can be shaved. It pads 0.12em below for that.",
        "It never stops while on the page. WCAG 2.2.2 lets moving content run under 5 seconds before it needs a pause control; for longer loops, offer one or pass `animated={false}`.",
      ],
      a11y: ["Screen readers hear the first word only, once; the rotation is `aria-hidden`, so it never interrupts."],
      tokens: [],
    },
  }),
  textItem({
    name: "shiny-text",
    title: "Shiny Text",
    description:
      "Text with a glint that sweeps across it now and then, like light over foil. Two colours, set by CSS variables.",
    lib: ["use-loop.ts"],
    doc: "/docs/animated/text/shiny-text",
    fujin: {
      summary:
        "Background-clipped text with a three-stop gradient (`--shiny-base`, `--shiny-glint`, `--shiny-base`) whose position loops with a Web Animation, resting between sweeps.",
      whenToUse: ["Eyebrows, badges, small labels that should catch the eye once in a while."],
      whenNotToUse: [
        "Large blocks of text: the clipped gradient lowers contrast between sweeps if the base colour is light.",
        "Several on one screen: shine only works when it's rare.",
      ],
      anatomy: `<ShinyText speed={3} className="[--shiny-base:var(--muted-foreground)] [--shiny-glint:white]">
  Live from 2,400 field sensors
</ShinyText>`,
      props: [
        { owner: "ShinyText", name: "speed", type: "number", default: "3", description: "Seconds per sweep, pause included." },
        { owner: "ShinyText", name: "animated", type: "boolean", default: "true", description: "Off: plain text in the base colour." },
      ],
      pitfalls: [
        "The text colour is transparent and painted by the background; children with their own colour or background break the effect. Keep it to text.",
        "Check contrast with `--shiny-base`, the colour people see most of the time.",
      ],
      tokens: ["--muted-foreground", "--foreground"],
    },
  }),
  textItem({
    name: "decrypted-text",
    title: "Decrypted Text",
    description:
      "Text that arrives scrambled and resolves, left to right, into the real characters. On load, when seen, or each time it's hovered.",
    lib: ["use-decrypt.ts"],
    doc: "/docs/animated/text/decrypted-text",
    fujin: {
      summary:
        "Writes scrambled glyphs into an `aria-hidden` span, then resolves one character per `speed` ms. Spaces and punctuation stay put. Writes the DOM directly; React doesn't re-render per frame. Real text sits beside it for screen readers.",
      whenToUse: [
        "Codes, coordinates, IDs, short labels in a data, security or terminal look.",
        "A name or eyebrow that should feel like it's being decoded.",
      ],
      whenNotToUse: [
        "Proportional body text: glyph widths change while it settles, so the line jitters. Prefer a monospace face.",
        "Text people need to read straight away.",
      ],
      anatomy: `<DecryptedText text="A-12 · North basin" trigger="view" | "mount" | "hover" speed={32} delay={0} className="font-mono" />`,
      props: [
        { owner: "DecryptedText", name: "text", type: "string", description: "The real text." },
        { owner: "DecryptedText", name: "trigger", type: "\"view\" | \"mount\" | \"hover\"", default: "\"view\"", description: "Hover also plays once when first seen." },
        { owner: "DecryptedText", name: "speed", type: "number", default: "32", description: "Ms per character resolved." },
        { owner: "DecryptedText", name: "delay", type: "number", default: "0", description: "Ms before it starts." },
        { owner: "DecryptedText", name: "glyphs", type: "string", description: "Characters to scramble with." },
      ],
      pitfalls: ["Use a monospace font (`font-mono`) so the width holds while it scrambles."],
      a11y: ["Screen readers get the real text from an `sr-only` copy; the scramble is `aria-hidden`."],
      tokens: [],
    },
  }),
  textItem({
    name: "typewriter-text",
    title: "Typewriter Text",
    description:
      "Text that types itself line after line: each line is typed with a slightly human rhythm, held, deleted and followed by the next, with a blinking caret. Nothing around it moves.",
    lib: ["use-typewriter.ts", "use-loop.ts"],
    doc: "/docs/animated/text/typewriter-text",
    fujin: {
      summary:
        "Types `lines` into an `aria-hidden` span one character at a time (uneven by a little, a beat longer after punctuation), holds each line for `pause`, deletes it and types the next. An invisible copy of the longest line reserves the width, so centred text around it stays put. A thin caret blinks with a Web Animation. Writes the DOM directly; React doesn't re-render per character.",
      whenToUse: [
        "A playful aside or punchline under a hero: \"Fun fact: it's mostly trees.\"",
        "A terminal or chat feel for a short line.",
      ],
      whenNotToUse: [
        "Anything people must read: each line is only there for a few seconds. Screen readers get the first line only.",
        "Long lines: typing more than about 40 characters makes people wait.",
      ],
      anatomy: `<p>
  Fun fact: <TypewriterText lines={["it's mostly trees.", "the owls never signed the NDA."]} />
</p>`,
      props: [
        { owner: "TypewriterText", name: "lines", type: "string[]", description: "Typed one after another." },
        { owner: "TypewriterText", name: "typeSpeed / deleteSpeed", type: "number", default: "48 / 22", description: "Ms per character." },
        { owner: "TypewriterText", name: "pause", type: "number", default: "2200", description: "Ms a finished line stays." },
        { owner: "TypewriterText", name: "delay", type: "number", default: "0", description: "Ms before the first character." },
        { owner: "TypewriterText", name: "loop", type: "boolean", default: "true", description: "Off: stops on the last line." },
        { owner: "TypewriterText", name: "trigger", type: "\"view\" | \"mount\"", default: "\"view\"", description: "When it starts." },
        { owner: "TypewriterText", name: "cursor / cursorClassName", type: "boolean / string", default: "true", description: "The blinking caret and its classes; it takes the text colour by default." },
      ],
      pitfalls: [
        "The width is reserved for the longest line. One very long line leaves a gap after the short ones; keep them similar.",
        "It is `inline-grid`: inside a flex row give it room, or it can shrink.",
      ],
      a11y: ["Screen readers get the first line from an `sr-only` copy; the typing and the caret are `aria-hidden`."],
      related: ["rotating-text", "decrypted-text", "motion-text"],
      tokens: [],
    },
  }),
  textItem({
    name: "orbit-button",
    title: "Orbit Button",
    description:
      "A button with one thin beam of light running round its 1px edge, like a comet with a fading tail. Any colour, optional halo; keeps the button's own focus ring.",
    lib: ["use-loop.ts"],
    doc: "/docs/animated/orbit-button",
    categories: ["buttons"],
    needs: ["@fujin/button"],
    fujin: {
      summary:
        "A Fujin `Button` inside a wrapper with a clipped 1px edge behind it, lit by a turning conic gradient (a bright head and a fading tail); `glow` adds a blurred halo. The turn is a Web Animation, so no keyframes are needed. The button is not clipped, so its focus ring stays whole. Children can use `group-hover/orbit:`.",
      whenToUse: ["The one primary action on a hero or a pricing card."],
      whenNotToUse: [
        "Several on one screen: the motion stops meaning \"this one\".",
        "Ghost or link buttons: the light shows through a transparent background. Give it an opaque fill.",
      ],
      anatomy: `<OrbitButton size="lg" orbitColor="var(--success)" speed={4}>
  Start measuring <ArrowRightIcon />
</OrbitButton>`,
      props: [
        { owner: "OrbitButton", name: "orbitColor", type: "string", default: "\"var(--chart-1)\"", description: "The travelling light, any CSS colour." },
        { owner: "OrbitButton", name: "speed", type: "number", default: "4", description: "Seconds per lap." },
        { owner: "OrbitButton", name: "glow", type: "boolean", default: "false", description: "A faint halo that follows the beam." },
        { owner: "OrbitButton", name: "enabled", type: "boolean", default: "true", description: "Off: the light holds still." },
        { owner: "OrbitButton", name: "wrapperClassName", type: "string", description: "Classes for the wrapper; the button gets `className`." },
        { owner: "OrbitButton", name: "…Button props", type: "ButtonProps", description: "Everything `Button` takes: `size`, `variant`, `render`, `onClick`…" },
      ],
      pitfalls: [
        "The wrapper is rounded-full; for a square button pass the same radius in `wrapperClassName` (e.g. `rounded-lg`).",
      ],
      a11y: ["It is a normal `Button`: same role, focus ring and keyboard behaviour; the light is decorative."],
      related: ["magnetic-button", "glass-button", "motion-text"],
      tokens: ["--chart-1", "--foreground"],
    },
  }),
  {
    name: "jelly-button",
    type: "registry:block",
    title: "Jelly Button",
    description:
      "A glossy button made of jelly. It squashes when pressed, springs back past its size and wobbles to rest; a small wobble greets the mouse on hover. Space and Enter squash it too.",
    categories: ["animated", "buttons"],
    registryDependencies: ["@fujin/utils", "@fujin/button", "@fujin/cursor-kit"],
    files: [
      { path: "registry/fujin/animated/jelly-button/jelly-button.tsx", type: "registry:component" },
      { path: "registry/fujin/lib/jelly-button/use-jelly.ts", type: "registry:lib" },
    ],
    meta: {
      links: { doc: "/docs/animated/jelly-button" },
      fujin: {
        status: "beta",
        summary:
          "A Fujin `Button` styled as jelly (a radial body lit from the top, an inner bottom glow, a wet shine and a glint, a coloured drop shadow) with `useJelly` driving two underdamped springs on its `scale`: press squashes it wider and shorter, release flings it tall and thin, then it wobbles to rest. The loop runs only while it moves.",
        whenToUse: [
          "A playful primary action: sign-up on a consumer landing page, add-to-cart, like.",
          "Next to the Jelly Hero, or anywhere the brand is soft and friendly.",
        ],
        whenNotToUse: [
          "Dense toolbars and forms: the wobble draws the eye every time.",
          "Serious or destructive actions (delete, pay): the bounce reads as a toy.",
        ],
        anatomy: `<JellyButton size="lg" jellyColor="var(--info)" intensity={1}>
  Squish me
</JellyButton>`,
        props: [
          { owner: "JellyButton", name: "jellyColor", type: "string", default: "grape, from --info and --destructive", description: "Any CSS colour. Keep it deep enough for white text (4.5:1)." },
          { owner: "JellyButton", name: "intensity", type: "number", default: "1", description: "0-2: how far it squashes and wobbles." },
          { owner: "JellyButton", name: "enabled", type: "boolean", default: "true", description: "Off: a still, glossy button." },
          { owner: "JellyButton", name: "…Button props", type: "ButtonProps", description: "Everything `Button` takes: `size`, `render`, `onClick`…" },
        ],
        pitfalls: [
          "The motion writes the CSS `scale` property on the button; don't animate `scale` on it yourself (`transform` is free).",
          "The label is white: a light `jellyColor` fails contrast. Mix light colours toward black.",
          "It is rounded-full; for another radius pass it in `className`.",
        ],
        a11y: [
          "It is a normal `Button`: same role, focus ring and keyboard behaviour; the shine and glint are `aria-hidden`.",
          "`prefers-reduced-motion`: no squash or wobble, just the glossy look.",
        ],
        related: ["jelly-hero", "orbit-button", "magnetic-button"],
        tokens: ["--info", "--destructive"],
        editing: {
          ui: ["components/jelly-button.tsx"],
          logic: ["lib/jelly-button/use-jelly.ts"],
        },
      },
    },
  },
]
