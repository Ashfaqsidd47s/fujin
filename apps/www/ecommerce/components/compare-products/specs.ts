import { stores } from "@/ecommerce/data"
import type { Product } from "@/ecommerce/data/types"

/*
 * Halvard's specification sheet. The demo products carry features and a
 * description but no structured specs, so these are written here, consistent
 * with each product's own copy (battery hours, drivers, weight...).
 *
 * `null` means the row does not apply to that product (a speaker has no
 * battery); it renders as an em dash and reads as "Not applicable".
 */

export type SpecValue = string | null

export type SpecRow = {
  id: string
  label: string
  /** Rows are grouped under these headings in the full table. */
  group: string
  values: Record<string, SpecValue>
}

const tech = stores.tech.products

function byId(id: string) {
  const product = tech.find((candidate) => candidate.id === id)
  if (!product) throw new Error(`Unknown tech product ${id}`)
  return product
}

/* ------------------------------------------------------------------------ */
/* Audio: the four products the table and head-to-head compare               */
/* ------------------------------------------------------------------------ */

export const audioProducts: Product[] = [
  byId("tech-h1-headphones"),
  byId("tech-s2-studio"),
  byId("tech-e1-earbuds"),
  byId("tech-orb-speaker"),
]

const H1 = "tech-h1-headphones"
const S2 = "tech-s2-studio"
const E1 = "tech-e1-earbuds"
const ORB = "tech-orb-speaker"

export const audioSpecs: SpecRow[] = [
  {
    id: "form",
    label: "Type",
    group: "Sound",
    values: {
      [H1]: "Over-ear, closed",
      [S2]: "Over-ear, closed-back",
      [E1]: "In-ear, short stem",
      [ORB]: "360° room speaker",
    },
  },
  {
    id: "drivers",
    label: "Drivers",
    group: "Sound",
    values: {
      [H1]: "40 mm dynamic",
      [S2]: "50 mm dynamic",
      [E1]: "11 mm dynamic",
      [ORB]: "Woofer and five tweeters",
    },
  },
  {
    id: "anc",
    label: "Noise cancelling",
    group: "Sound",
    values: {
      [H1]: "Adaptive, eight microphones",
      [S2]: "Passive seal only",
      [E1]: "Active, with wind reduction",
      [ORB]: null,
    },
  },
  {
    id: "transparency",
    label: "Transparency mode",
    group: "Sound",
    values: { [H1]: "Yes", [S2]: "No", [E1]: "Yes", [ORB]: null },
  },
  {
    id: "tuning",
    label: "Tuning",
    group: "Sound",
    values: {
      [H1]: "Warm, adjustable EQ",
      [S2]: "Flat, 20 Hz to 20 kHz",
      [E1]: "Balanced, adjustable EQ",
      [ORB]: "Automatic room tuning",
    },
  },
  {
    id: "battery",
    label: "Battery",
    group: "Battery",
    values: {
      [H1]: "30 h with noise cancelling",
      [S2]: "45 h wireless, unlimited wired",
      [E1]: "6 h, 30 h with case",
      [ORB]: "Mains powered",
    },
  },
  {
    id: "fast-charge",
    label: "Quick charge",
    group: "Battery",
    values: {
      [H1]: "5 min for 2 h",
      [S2]: "10 min for 3 h",
      [E1]: "10 min for 2 h",
      [ORB]: null,
    },
  },
  {
    id: "charging",
    label: "Charging",
    group: "Battery",
    values: {
      [H1]: "USB-C",
      [S2]: "USB-C",
      [E1]: "USB-C and Qi wireless",
      [ORB]: null,
    },
  },
  {
    id: "bluetooth",
    label: "Bluetooth",
    group: "Connectivity",
    values: { [H1]: "5.3", [S2]: "5.3", [E1]: "5.3", [ORB]: "5.3" },
  },
  {
    id: "other-connections",
    label: "Also connects by",
    group: "Connectivity",
    values: {
      [H1]: null,
      [S2]: "3.5 mm cable, zero latency",
      [E1]: null,
      [ORB]: "Wi-Fi and AirPlay",
    },
  },
  {
    id: "codecs",
    label: "Codecs",
    group: "Connectivity",
    values: {
      [H1]: "aptX Adaptive, AAC, SBC",
      [S2]: "AAC, SBC",
      [E1]: "AAC, SBC",
      [ORB]: "AAC, SBC",
    },
  },
  {
    id: "multipoint",
    label: "Multipoint",
    group: "Connectivity",
    values: {
      [H1]: "Two devices",
      [S2]: "No",
      [E1]: "Two devices",
      [ORB]: "Stereo pair with a second Orb",
    },
  },
  {
    id: "app",
    label: "Companion app",
    group: "Connectivity",
    values: {
      [H1]: "Halvard Listen",
      [S2]: "Halvard Listen",
      [E1]: "Halvard Listen",
      [ORB]: "Halvard Listen",
    },
  },
  {
    id: "updates",
    label: "Software updates",
    group: "Connectivity",
    values: {
      [H1]: "Over the air",
      [S2]: "Over the air",
      [E1]: "Over the air",
      [ORB]: "Over the air",
    },
  },
  {
    id: "weight",
    label: "Weight",
    group: "Build",
    values: {
      [H1]: "312 g",
      [S2]: "285 g",
      [E1]: "4.6 g per earbud",
      [ORB]: "2.3 kg",
    },
  },
  {
    id: "water",
    label: "Water resistance",
    group: "Build",
    values: { [H1]: "None", [S2]: "None", [E1]: "IPX4", [ORB]: "None" },
  },
  {
    id: "materials",
    label: "Materials",
    group: "Build",
    values: {
      [H1]: "Aluminium cups, knit cushions",
      [S2]: "Steel band, protein-leather pads",
      [E1]: "Recycled polycarbonate",
      [ORB]: "Recycled knit fabric",
    },
  },
  {
    id: "folds",
    label: "Folds flat",
    group: "Build",
    values: { [H1]: "No", [S2]: "Yes", [E1]: null, [ORB]: null },
  },
  {
    id: "warranty",
    label: "Warranty",
    group: "Build",
    values: {
      [H1]: "2 years",
      [S2]: "2 years",
      [E1]: "2 years",
      [ORB]: "2 years",
    },
  },
]

/* ------------------------------------------------------------------------ */
/* Everything Halvard sells: the general sheet the compare tray uses         */
/* ------------------------------------------------------------------------ */

export const generalSpecs: SpecRow[] = [
  {
    id: "type",
    label: "Type",
    group: "General",
    values: Object.fromEntries(
      tech.map((product) => [product.id, product.type])
    ),
  },
  {
    id: "weight",
    label: "Weight",
    group: "General",
    values: {
      [H1]: "312 g",
      [S2]: "285 g",
      [E1]: "4.6 g per earbud",
      [ORB]: "2.3 kg",
      "tech-k65-keyboard": "1.6 kg",
      "tech-felt-desk-mat": "540 g (80 × 30 cm)",
      "tech-arm-lamp": "1.9 kg with clamp",
      "tech-w1-watch": "61 g (45 mm)",
      "tech-cell-power-bank": "196 g",
      "tech-m1-mouse": "106 g",
    },
  },
  {
    id: "battery",
    label: "Battery",
    group: "General",
    values: {
      [H1]: "30 h with noise cancelling",
      [S2]: "45 h wireless",
      [E1]: "6 h, 30 h with case",
      [ORB]: "Mains powered",
      "tech-k65-keyboard": "About 200 h, backlight off",
      "tech-felt-desk-mat": null,
      "tech-arm-lamp": "Mains powered",
      "tech-w1-watch": "4 days, 12 in low-power",
      "tech-cell-power-bank": "10,000 mAh",
      "tech-m1-mouse": "70 days",
    },
  },
  {
    id: "connection",
    label: "Connection",
    group: "General",
    values: {
      [H1]: "Bluetooth 5.3",
      [S2]: "Bluetooth 5.3, 3.5 mm cable",
      [E1]: "Bluetooth 5.3",
      [ORB]: "Wi-Fi, Bluetooth 5.3, AirPlay",
      "tech-k65-keyboard": "USB-C, Bluetooth, 2.4 GHz",
      "tech-felt-desk-mat": null,
      "tech-arm-lamp": null,
      "tech-w1-watch": "Bluetooth, dual-frequency GPS",
      "tech-cell-power-bank": "USB-C PD 30 W, USB-A",
      "tech-m1-mouse": "Bluetooth, three devices",
    },
  },
  {
    id: "charging",
    label: "Charging",
    group: "General",
    values: {
      [H1]: "USB-C, 5 min for 2 h",
      [S2]: "USB-C",
      [E1]: "USB-C and Qi wireless",
      [ORB]: null,
      "tech-k65-keyboard": "USB-C",
      "tech-felt-desk-mat": null,
      "tech-arm-lamp": null,
      "tech-w1-watch": "Magnetic puck",
      "tech-cell-power-bank": "USB-C, full in 2 h",
      "tech-m1-mouse": "USB-C",
    },
  },
  {
    id: "materials",
    label: "Materials",
    group: "General",
    values: {
      [H1]: "Aluminium, knit, memory foam",
      [S2]: "Steel, protein leather",
      [E1]: "Recycled polycarbonate",
      [ORB]: "Recycled knit fabric",
      "tech-k65-keyboard": "Aluminium case, PBT keycaps",
      "tech-felt-desk-mat": "Merino felt, natural cork",
      "tech-arm-lamp": "Steel arms, cast aluminium shade",
      "tech-w1-watch": "Titanium, sapphire crystal",
      "tech-cell-power-bank": "Recycled plastic shell",
      "tech-m1-mouse": "Matte polymer, steel wheel",
    },
  },
  {
    id: "warranty",
    label: "Warranty",
    group: "General",
    values: {
      [H1]: "2 years",
      [S2]: "2 years",
      [E1]: "2 years",
      [ORB]: "2 years",
      "tech-k65-keyboard": "2 years",
      "tech-felt-desk-mat": "1 year",
      "tech-arm-lamp": "3 years",
      "tech-w1-watch": "2 years",
      "tech-cell-power-bank": "5 years",
      "tech-m1-mouse": "2 years",
    },
  },
]

/** True when every product shown has the same value for this row. */
export function isUniform(row: SpecRow, products: Product[]) {
  const values = products.map((product) => row.values[product.id] ?? null)
  return values.every((value) => value === values[0])
}

export function isSoldOut(product: Product) {
  return product.inventory <= 0 || product.badges.includes("sold-out")
}
