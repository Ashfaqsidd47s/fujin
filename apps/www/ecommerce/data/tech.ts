import type { Store, StoreImage } from "@/ecommerce/data/types"

const img = (
  id: string,
  width: number,
  height: number,
  color: string,
  credit: string,
  alt: string
): StoreImage => ({
  src: `https://images.unsplash.com/${id}`,
  alt,
  width,
  height,
  color,
  credit,
})

export const tech: Store = {
  id: "tech",
  name: "Halvard",
  tagline: "Audio and desk gear, built to disappear into the work",
  products: [
    {
      id: "tech-h1-headphones",
      handle: "h1-wireless-headphones",
      title: "H1 Wireless Headphones",
      vendor: "Halvard",
      type: "Headphones",
      price: 449,
      images: [
        img(
          "photo-1628116709703-c1c9ad550d36",
          4997,
          3331,
          "#d9d9d9",
          "ijeunes",
          "Graphite over-ear headphones with mesh headband and aluminium cups lying on a pale grey surface"
        ),
        img(
          "photo-1628329567705-f8f7150c3cff",
          4882,
          3255,
          "#c0d9d9",
          "ijeunes",
          "The same graphite headphones turned on their side, showing the knit ear cushions and stainless arms"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Graphite", color: "#3b3f44", imageIndex: 0 },
            { label: "Silver", color: "#c9ccd0" },
            { label: "Sage", color: "#9aa99a", available: false },
          ],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.7, count: 1284 },
      blurb: "Adaptive noise cancelling and 30 hours from an aluminium shell.",
      description:
        "Machined aluminium cups, memory-foam cushions in a breathable knit and a mesh canopy that spreads the weight across your head. Eight microphones tune the noise cancelling to the room every few seconds, and a single charge lasts 30 hours with it switched on.",
      features: [
        "Adaptive noise cancelling with transparency mode",
        "30 h battery, 5 min charge for 2 h playback",
        "40 mm dynamic drivers, aptX Adaptive and AAC",
        "Multipoint pairing with two devices",
        "Replaceable magnetic ear cushions",
      ],
      inventory: 214,
    },
    {
      id: "tech-s2-studio",
      handle: "s2-studio-headphones",
      title: "S2 Studio Headphones",
      vendor: "Halvard",
      type: "Headphones",
      price: 279,
      compareAtPrice: 329,
      images: [
        img(
          "photo-1599669454699-248893623440",
          8192,
          5464,
          "#262626",
          "ninjason",
          "Matte black closed-back headphones laid flat on a black textured surface under soft top light"
        ),
        img(
          "photo-1585298723682-7115561c51b7",
          3295,
          4119,
          "#262626",
          "kamiseba",
          "Black headphones photographed head-on against pure black, cushions catching a rim of light"
        ),
      ],
      options: [
        {
          name: "Connection",
          values: [{ label: "Wireless" }, { label: "Wired only" }],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.6, count: 532 },
      blurb: "A flat, honest closed-back for mixing, editing and long calls.",
      description:
        "Tuned flat from 20 Hz to 20 kHz so what you hear is what you made, with protein-leather pads that seal well enough for tracking. Use them wired with zero latency or over Bluetooth for 45 hours.",
      features: [
        "Closed-back, 50 mm drivers",
        "45 h wireless, unlimited wired",
        "Detachable 3.5 mm cable with 6.35 mm adapter",
        "Folds flat into the included felt pouch",
      ],
      inventory: 88,
    },
    {
      id: "tech-e1-earbuds",
      handle: "e1-wireless-earbuds",
      title: "E1 Wireless Earbuds",
      vendor: "Halvard",
      type: "Earbuds",
      price: 199,
      images: [
        img(
          "photo-1606741965326-cb990ae01bb2",
          4000,
          6000,
          "#d9d9d9",
          "insungpandora",
          "Two white wireless earbuds and their open charging case arranged on a white surface"
        ),
        img(
          "photo-1606741965509-717b9fdd6549",
          3746,
          5619,
          "#d9d9d9",
          "insungpandora",
          "White charging case lying open with one earbud seated and one beside it on white"
        ),
        img(
          "photo-1783890848515-c0dc28b25ef2",
          3987,
          3986,
          "#262626",
          "ali_kanjarawi",
          "Close-up of two white earbuds docked in an open charging case on a walnut desk"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Chalk", color: "#f2f2ef", imageIndex: 0 },
            { label: "Carbon", color: "#2a2b2d", available: false },
          ],
        },
      ],
      badges: ["new"],
      rating: { average: 4.5, count: 376 },
      blurb: "Six hours per charge, 30 with the case, and a fit you forget.",
      description:
        "Short stems, a 4.6 g body and three sizes of silicone tip so they stay put on a run and disappear on a call. The case charges over USB-C or any Qi pad and tops the buds up to two hours in ten minutes.",
      features: [
        "Active noise cancelling with wind reduction",
        "6 h per charge, 30 h with the case",
        "IPX4 sweat and splash resistance",
        "Qi wireless and USB-C charging",
      ],
      inventory: 402,
    },
    {
      id: "tech-orb-speaker",
      handle: "orb-speaker",
      title: "Orb Room Speaker",
      vendor: "Halvard",
      type: "Speaker",
      price: 299,
      images: [
        img(
          "photo-1520860100614-a714deb4805f",
          2430,
          3035,
          "#f3d9d9",
          "tegethoff",
          "Midnight fabric-wrapped speaker on a dark side table against a plain blush wall"
        ),
        img(
          "photo-1534949752991-a065b0f5dfaa",
          5568,
          3712,
          "#262626",
          "pemmax",
          "Close-up of the speaker's glossy black top panel and tight knit fabric"
        ),
        img(
          "photo-1565499443358-6ffb1c759c3e",
          5497,
          3931,
          "#262626",
          "ilanolivares",
          "Top-down view of the white version of the speaker with its round touch panel"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Midnight", color: "#2b3038", imageIndex: 0 },
            { label: "Chalk", color: "#ecebe8", imageIndex: 2 },
          ],
        },
      ],
      badges: ["low-stock"],
      rating: { average: 4.6, count: 219 },
      blurb: "Room-filling 360° sound from a speaker the size of a grapefruit.",
      description:
        "A downward-firing woofer and five tweeters spread sound evenly through the room, and the microphones re-tune it to the walls around it. Pair two for stereo, or stream from any app over Wi-Fi or Bluetooth.",
      features: [
        "360° sound, automatic room tuning",
        "Wi-Fi, Bluetooth 5.3 and AirPlay",
        "Stereo pairing with a second Orb",
        "Recycled knit fabric, 2.3 kg",
      ],
      inventory: 7,
    },
    {
      id: "tech-k65-keyboard",
      handle: "k65-mechanical-keyboard",
      title: "K65 Mechanical Keyboard",
      vendor: "Halvard",
      type: "Keyboard",
      price: 189,
      images: [
        img(
          "photo-1697022976749-35bac4eb77dc",
          5632,
          3754,
          "#d9d9d9",
          "thekidph",
          "Compact 65% mechanical keyboard with a black aluminium case and grey keycaps on white, seen at an angle"
        ),
        img(
          "photo-1697022976761-67a1b0955cff",
          5729,
          3820,
          "#d9d9d9",
          "thekidph",
          "The keyboard angled the other way, showing the low front edge and two-tone keycaps"
        ),
        img(
          "photo-1697022976768-2fd7f4e4c399",
          6264,
          4177,
          "#d9d9d9",
          "thekidph",
          "Straight-on view of the full key layout on a seamless white background"
        ),
      ],
      options: [
        {
          name: "Switch",
          values: [
            { label: "Linear" },
            { label: "Tactile" },
            { label: "Silent linear", available: false },
          ],
        },
        {
          name: "Layout",
          values: [{ label: "ANSI" }, { label: "ISO" }],
        },
      ],
      badges: ["bestseller"],
      rating: { average: 4.8, count: 861 },
      blurb: "A gasket-mounted 65% board in a 1.6 kg aluminium case.",
      description:
        "CNC-machined aluminium, a gasket-mounted plate and two layers of dampening foam give it a deep, quiet sound without any modding. Switches are hot-swappable, the keycaps are double-shot PBT, and it connects over USB-C, Bluetooth or 2.4 GHz.",
      features: [
        "Hot-swappable, factory-lubed switches",
        "Double-shot PBT keycaps",
        "Tri-mode: USB-C, Bluetooth, 2.4 GHz",
        "4,000 mAh battery, about 200 h with backlight off",
        "Remap any key in the browser, no install",
      ],
      inventory: 126,
    },
    {
      id: "tech-felt-desk-mat",
      handle: "merino-felt-desk-mat",
      title: "Merino Felt Desk Mat",
      vendor: "Halvard",
      type: "Desk Mat",
      price: 69,
      compareAtPrice: 85,
      images: [
        img(
          "photo-1584727151652-d09b17ebf23f",
          5512,
          3513,
          "#405959",
          "lovelle",
          "Charcoal felt desk mat on a walnut desk with a black keyboard, coiled cable and mouse on top"
        ),
        img(
          "photo-1584727129739-cd30984745bc",
          4643,
          3132,
          "#264040",
          "lovelle",
          "Angled view along the felt mat with the keyboard and mouse resting on it"
        ),
        img(
          "photo-1627509493009-9249a2ad2459",
          3702,
          5553,
          "#262626",
          "lovelle",
          "Grey felt mat under a keyboard with a walnut wrist rest, glasses on the shelf above"
        ),
      ],
      options: [
        {
          name: "Size",
          values: [
            { label: "80 × 30 cm" },
            { label: "100 × 40 cm" },
            { label: "120 × 60 cm", available: false },
          ],
        },
        {
          name: "Colour",
          values: [
            { label: "Charcoal", color: "#4a4f52", imageIndex: 0 },
            { label: "Stone", color: "#a9a7a1" },
          ],
        },
      ],
      badges: ["sale"],
      rating: { average: 4.7, count: 448 },
      blurb: "Four millimetres of pressed merino felt over a cork base.",
      description:
        "Pressed merino wool felt bonded to natural cork, so it stays flat, never slides and softens the sound of typing. It is dense enough to use as a mouse surface and can be spot-cleaned with cold water.",
      features: [
        "100% merino wool felt, 4 mm",
        "Natural cork underside, no adhesive smell",
        "Works as a mouse surface",
        "Made in Portugal",
      ],
      inventory: 310,
    },
    {
      id: "tech-arm-lamp",
      handle: "arm-desk-lamp",
      title: "Arm Desk Lamp",
      vendor: "Halvard",
      type: "Lighting",
      price: 159,
      images: [
        img(
          "photo-1574025876844-6c9ba8602866",
          4366,
          3087,
          "#f3f3f3",
          "umby",
          "White balanced-arm desk lamp clamped to the edge of a wooden desk against a white wall"
        ),
        img(
          "photo-1585597647877-6eaa01bf9a05",
          5153,
          7730,
          "#a68c73",
          "anniespratt",
          "Sage balanced-arm lamp on a wooden shelf beside a short stack of books against a warm wall"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "White", color: "#f1f1ef", imageIndex: 0 },
            { label: "Sage", color: "#8fb3ae", imageIndex: 1 },
          ],
        },
        {
          name: "Mount",
          values: [{ label: "Desk clamp" }, { label: "Weighted base" }],
        },
      ],
      badges: ["new"],
      rating: { average: 4.6, count: 97 },
      blurb:
        "A spring-balanced arm that holds any angle, with a flicker-free LED.",
      description:
        "Steel arms, tension springs and a cast-aluminium shade that stays cool to the touch. The warm 2,700 K LED is rated CRI 95 and dims smoothly to 5% from a knurled dial on the shade.",
      features: [
        "Flicker-free LED, CRI 95, 2,700 K",
        "Stepless dimming to 5%",
        "Reach of 82 cm from the clamp",
        "Clamp fits desks up to 50 mm thick",
      ],
      inventory: 58,
    },
    {
      id: "tech-w1-watch",
      handle: "w1-field-watch",
      title: "W1 Field Watch",
      vendor: "Halvard",
      type: "Smartwatch",
      price: 549,
      images: [
        img(
          "photo-1758348844371-dfbae2780bd3",
          3001,
          4501,
          "#26260c",
          "ijeunes",
          "Titanium smartwatch with a pale yellow ocean band on a display stand, face showing 10:09"
        ),
        img(
          "photo-1758348844319-6ca57f0a8ea0",
          3251,
          4876,
          "#260c0c",
          "ijeunes",
          "The same watch at an angle, its face showing a topographic trail map"
        ),
        img(
          "photo-1758348844348-acaf8d854665",
          5495,
          3663,
          "#260c0c",
          "ijeunes",
          "Two titanium smartwatches on stands, one with an orange braided band, in warm low light"
        ),
      ],
      options: [
        {
          name: "Band",
          values: [
            { label: "Pale yellow", color: "#d9c98a", imageIndex: 0 },
            { label: "Orange", color: "#d77a2f", imageIndex: 2 },
            { label: "Black", color: "#202020", available: false },
          ],
        },
        {
          name: "Case",
          values: [{ label: "45 mm" }, { label: "49 mm" }],
        },
      ],
      badges: ["preorder"],
      rating: { average: 4.4, count: 63 },
      blurb: "A titanium GPS watch with offline maps and four days of battery.",
      description:
        "Dual-frequency GPS, offline topographic maps and a sapphire face bright enough to read at noon. The titanium case is rated to 100 metres, and a charge lasts four days, or 12 days in low-power mode. Ships from 15 January.",
      features: [
        "Dual-frequency GPS with offline maps",
        "4 days typical, 12 days low-power",
        "Sapphire crystal, 100 m water resistance",
        "Heart rate, SpO2 and skin temperature",
      ],
      inventory: 150,
    },
    {
      id: "tech-cell-power-bank",
      handle: "cell-10k-power-bank",
      title: "Cell 10K Power Bank",
      vendor: "Halvard",
      type: "Power",
      price: 79,
      images: [
        img(
          "photo-1706275400635-c825d025a4f8",
          2656,
          2656,
          "#d9d9d9",
          "gomi_design",
          "Pocket power bank with an oak-grain shell and silver end cap on a white background"
        ),
        img(
          "photo-1706275787627-e0322aa52491",
          2832,
          3948,
          "#c0c0c0",
          "gomi_design",
          "The oak-grain power bank on a concrete desk beside reading glasses and an open magazine"
        ),
        img(
          "photo-1706275788682-4fdb682b6f7c",
          2723,
          3987,
          "#c0260c",
          "gomi_design",
          "The power bank standing upright on a vermilion surface under the leaves of a houseplant"
        ),
      ],
      options: [
        {
          name: "Finish",
          values: [
            { label: "Oak", color: "#c8a273", imageIndex: 0 },
            { label: "Chalk marble", color: "#ecebe6" },
            { label: "Ink marble", color: "#2c2d30" },
          ],
        },
      ],
      badges: ["limited"],
      rating: { average: 4.5, count: 184 },
      blurb:
        "10,000 mAh, 30 W USB-C, in a shell pressed from recycled plastic.",
      description:
        "Each shell is pressed from post-consumer plastic, so the grain pattern on yours is one of a kind. It charges a phone about twice, a tablet once, and refills itself in two hours from a 30 W charger. The cells inside are replaceable, not glued.",
      features: [
        "10,000 mAh, 30 W USB-C PD in and out",
        "Second USB-A port for older cables",
        "Replaceable cells, five-year warranty",
        "Shell made from recycled plastic",
      ],
      inventory: 41,
    },
    {
      id: "tech-m1-mouse",
      handle: "m1-ergonomic-mouse",
      title: "M1 Ergonomic Mouse",
      vendor: "Halvard",
      type: "Mouse",
      price: 99,
      images: [
        img(
          "photo-1794485973921-52caa81a336c",
          2806,
          3508,
          "#f3f3f3",
          "harithsa",
          "Black sculpted ergonomic mouse with a steel scroll wheel and thumb rest, seen from above on white"
        ),
        img(
          "photo-1656071830624-06aa347f99a7",
          3712,
          5568,
          "#262626",
          "mr_mgk",
          "The ergonomic mouse on a black desk mat beside a low-profile keyboard, wrist rest and stylus"
        ),
      ],
      options: [
        {
          name: "Colour",
          values: [
            { label: "Graphite", color: "#2d2e30", imageIndex: 0 },
            { label: "Pale grey", color: "#cfd0d1", available: false },
          ],
        },
      ],
      badges: ["sold-out"],
      rating: { average: 4.7, count: 702 },
      blurb: "A sculpted right-hand mouse with a steel wheel that spins free.",
      description:
        "Shaped around a relaxed hand, with a thumb rest, a side wheel for horizontal scrolling and a steel main wheel that switches between notched and free-spinning. It tracks on glass and lasts 70 days on a charge.",
      features: [
        "8,000 DPI sensor that tracks on glass",
        "Electromagnetic steel scroll wheel",
        "70 days per charge, USB-C",
        "Pairs with three devices",
      ],
      inventory: 0,
    },
  ],
  collections: [
    {
      handle: "headphones",
      title: "Headphones",
      blurb: "Over-ear and studio headphones tuned for long listening.",
      image: img(
        "photo-1718382341267-aef8a9e4ecef",
        6272,
        4480,
        "#d9d9d9",
        "cipriann",
        "Man in a grey T-shirt wearing black over-ear headphones, looking out at misty hills"
      ),
      count: 6,
    },
    {
      handle: "earbuds-and-speakers",
      title: "Earbuds & Speakers",
      blurb: "Pocket and room audio with the same tuning.",
      image: img(
        "photo-1578319439584-104c94d37305",
        7952,
        5304,
        "#737373",
        "hi_roger",
        "Black wireless earbuds beside their open copper-trimmed case on a dark wood surface"
      ),
      count: 8,
    },
    {
      handle: "keyboards",
      title: "Keyboards & Input",
      blurb: "Mechanical keyboards, mice and the mats beneath them.",
      image: img(
        "photo-1602025882379-e01cf08baa51",
        6000,
        4000,
        "#a6c0d9",
        "dsebas",
        "Close-up of a mechanical keyboard with slate blue keycaps and a gold space bar on a patterned desk mat"
      ),
      count: 12,
    },
    {
      handle: "lighting",
      title: "Lighting",
      blurb: "Task lamps with warm, flicker-free light for late work.",
      image: img(
        "photo-1523380262778-076eb862d38f",
        3000,
        2000,
        "#26260c",
        "bthstvn",
        "Black desk lamp throwing a pool of light over a laptop and pen pot in a dark room"
      ),
      count: 5,
    },
    {
      handle: "power",
      title: "Power & Charging",
      blurb: "Power banks and cables that outlast the devices they charge.",
      image: img(
        "photo-1706275789970-362faf75ff15",
        2832,
        4240,
        "#c0400c",
        "gomi_design",
        "White marbled power bank on a vermilion table beside glasses and a magazine"
      ),
      count: 7,
    },
  ],
  heroes: [
    img(
      "photo-1510519138101-570d1dca3d66",
      5302,
      3631,
      "#0c2626",
      "nkachanovskyyy",
      "Dark home office lit by a single desk lamp, with a monitor, keyboard and plant on a black desk"
    ),
    img(
      "photo-1769002240965-7cc4b129d81a",
      5336,
      4002,
      "#262626",
      "jontyson",
      "Black-and-white view of a tidy desk and office chair in front of a curtained window"
    ),
    img(
      "photo-1487215078519-e21cc028cb29",
      6000,
      4000,
      "#262626",
      "septillion",
      "Silver and black headphones resting on a dark surface with wide empty space around them"
    ),
    img(
      "photo-1639413665566-2f75adf7b7ca",
      5343,
      3562,
      "#d9d9d9",
      "teddygr",
      "Bright white desk with a slim monitor, keyboard, plant and water bottle against a white wall"
    ),
    img(
      "photo-1619608135352-868e8313e121",
      6000,
      4000,
      "#594026",
      "ihuzaifatariq",
      "Laptop on a desk at night under a white balanced-arm lamp, with stacked books and a small speaker"
    ),
  ],
  lifestyle: [
    img(
      "photo-1699720213476-0e63f5a4d21c",
      3264,
      4896,
      "#c0c0a6",
      "thinhpham",
      "Woman in cream wireless headphones turned towards a window, plants behind her"
    ),
    img(
      "photo-1613520761713-762ab9689cde",
      6000,
      4000,
      "#262626",
      "nublson",
      "Man in glasses and a white sweater wearing black headphones in a sunlit room"
    ),
    img(
      "photo-1762289701519-cc1511d4a791",
      4000,
      5333,
      "#262626",
      "blackscorpionmusic",
      "Bearded man listening with eyes closed, wearing over-ear headphones against a black background"
    ),
    img(
      "photo-1762983870490-63e5ba07105b",
      3072,
      4096,
      "#737373",
      "fazurrehman",
      "Home office with a standing desk, bookshelf speakers, monitor and ergonomic chair in daylight"
    ),
    img(
      "photo-1650394923482-a0d03ffb2512",
      3448,
      5168,
      "#c0c0c0",
      "kaviaq",
      "Overhead view of a white desk with a black leather desk mat, white keyboard, mouse and an amber dish"
    ),
    img(
      "photo-1693621947585-7b7d94149af4",
      8000,
      5200,
      "#a6c0a6",
      "hazelz",
      "Two pairs of sage green headphones suspended mid-air against a matching sage background"
    ),
  ],
}
