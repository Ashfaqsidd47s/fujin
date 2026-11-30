/*
 * FAQ content for the three variants, written in each store's voice. The
 * demo catalogue has no help-centre data, so it lives here. Answers are
 * plain paragraphs (no markup) so the searchable variant can match and
 * highlight them.
 */

export type FaqItem = {
  /** Stable, URL-safe: used for the anchor and the accordion value. */
  id: string
  question: string
  /** One string per paragraph. */
  answer: string[]
}

export type FaqCategory = {
  id: string
  name: string
  items: FaqItem[]
}

/** Solenne (beauty): the questions people ask before their first order. */
export const beautyFaq: FaqItem[] = [
  {
    id: "oily-skin",
    question: "Will a face oil suit oily or breakout-prone skin?",
    answer: [
      "Usually, yes. Golden Hour Face Oil is built on squalane and rosehip seed oil, both light and low on the comedogenic scale, and it sinks in within a minute rather than sitting on the surface.",
      "Start with two drops in the evening, pressed in rather than rubbed. If you are using an active treatment from your dermatologist, ask them first.",
    ],
  },
  {
    id: "routine-order",
    question: "What order do I apply everything in?",
    answer: [
      "Thinnest to thickest. In the evening: cleanse, mist, serum, then oil, and finish with Rich Night Cream if your skin is dry. In the morning, skip the serum and end with sunscreen.",
      "Give the serum a minute before the oil goes on, so each layer has somewhere to go.",
    ],
  },
  {
    id: "how-long",
    question: "How long does a bottle last?",
    answer: [
      "At three drops a night, the 30 ml face oil lasts about three months. Night Renewal Serum lasts around ten weeks of nightly use, and a 50 ml jar of night cream about two months.",
    ],
  },
  {
    id: "retinol",
    question: "Is Night Renewal Serum safe alongside retinol, or in pregnancy?",
    answer: [
      "It uses 1% bakuchiol, a plant alternative to retinol, so there is no need to use both. It is gentle enough for nightly use from the first week.",
      "Bakuchiol has not been studied in pregnancy, so we suggest checking with your midwife or doctor before you start.",
    ],
  },
  {
    id: "vegan",
    question: "Are your products vegan and cruelty-free?",
    answer: [
      "Everything is cruelty-free and certified by Leaping Bunny, including our suppliers' raw materials. Every product is vegan except the Lip Balm, which is made with beeswax from a single apiary in Somerset.",
    ],
  },
  {
    id: "amber-glass",
    question: "Why amber glass, and can I recycle it?",
    answer: [
      "Amber glass filters ultraviolet light, which keeps cold-pressed oils from turning before you finish them. Rinse the bottle and recycle it with your glass; the pipette bulbs go in general waste.",
      "Body oil, night cream and hand wash have refills, so the glass can stay on your shelf.",
    ],
  },
  {
    id: "samples",
    question: "Can I try something before buying the full size?",
    answer: [
      "Every order includes two samples, chosen to suit what is in your bag. If you would rather choose them yourself, add a note at checkout.",
    ],
  },
  {
    id: "returns",
    question: "What if it does not suit my skin?",
    answer: [
      "Send it back within 30 days, opened or not, and we will refund you in full. We would rather know it did not work than have it sit in a drawer.",
    ],
  },
]

/** Hollin & Ash (home): a help page organised by topic. */
export const homeFaq: FaqCategory[] = [
  {
    id: "delivery",
    name: "Delivery",
    items: [
      {
        id: "delivery-times",
        question: "How long will my order take to arrive?",
        answer: [
          "Small pieces such as ceramics, throws and lighting leave our workshop within two working days and arrive in three to five.",
          "Furniture is made to order. Lounge chairs and coffee tables take three to four weeks; sofas take six to eight. Your order confirmation gives a date for each item.",
        ],
      },
      {
        id: "two-person",
        question: "What happens on the day furniture is delivered?",
        answer: [
          "Two people bring it to the room you choose, unwrap it, place it and take the packaging away. We call two days ahead to agree a two-hour slot.",
        ],
      },
      {
        id: "measure-access",
        question: "Will a sofa fit through my door?",
        answer: [
          "Every furniture page lists the narrowest doorway it can pass through. The Haven three-seat sofa needs 76 cm; most of our chairs need 74 cm.",
          "If you are unsure about a tight stair or landing, send us a photo and the measurements and we will tell you before you order.",
        ],
      },
      {
        id: "delivery-cost",
        question: "How much does delivery cost?",
        answer: [
          "Delivery is free on orders over $150 and $12 below that. Two-person furniture delivery is always free within the mainland UK.",
        ],
      },
    ],
  },
  {
    id: "returns",
    name: "Returns",
    items: [
      {
        id: "return-window",
        question: "Can I return something if it is not right for the room?",
        answer: [
          "Yes, within 30 days of delivery. Small pieces go back free with the label in the box. For furniture, we collect it from your home at no charge.",
        ],
      },
      {
        id: "return-condition",
        question: "Does it need to be in its original packaging?",
        answer: [
          "No. We take our packaging away on delivery, so we would never ask you to keep it. Pieces should be unused and in the condition they arrived.",
        ],
      },
      {
        id: "refund-time",
        question: "When will I get my money back?",
        answer: [
          "Within five working days of the piece reaching us, to the card you paid with. We email you the moment the refund is issued.",
        ],
      },
    ],
  },
  {
    id: "care",
    name: "Care",
    items: [
      {
        id: "oak-care",
        question: "How do I look after solid oak?",
        answer: [
          "Wipe with a damp, well wrung-out cloth and dry straight away. Once a year, rub in a thin coat of hard-wax oil with a lint-free cloth and buff after ten minutes.",
          "Ring marks usually lift with a warm, dry cloth; if not, send us a photo.",
        ],
      },
      {
        id: "boucle-care",
        question: "How should I clean bouclé upholstery?",
        answer: [
          "Vacuum weekly on a low setting with a soft brush. Blot spills at once with a dry cloth and never rub, which pulls the loops. For anything stubborn, use a professional upholstery cleaner.",
        ],
      },
      {
        id: "ceramic-care",
        question: "Are the ceramics dishwasher safe?",
        answer: [
          "The stoneware plates are. The paper-clay vessels are decorative and not watertight; for fresh flowers, use a glass liner inside them.",
        ],
      },
    ],
  },
  {
    id: "made-to-order",
    name: "Made to order",
    items: [
      {
        id: "swatches",
        question: "Can I see fabric before I order?",
        answer: [
          "Yes. Order up to six swatches free from any upholstered piece; they arrive in two to three days with a return envelope you never have to use.",
        ],
      },
      {
        id: "change-order",
        question: "Can I change a made-to-order piece after ordering?",
        answer: [
          "Within 48 hours, yes: fabric, leg finish or size. After that the frame has usually been cut, so changes are not always possible. Write to us and we will tell you honestly.",
        ],
      },
      {
        id: "workshop",
        question: "Where is your furniture made?",
        answer: [
          "In our workshop in Leicestershire. Each chair is upholstered by one person, from frame to final button, and they sign the underside.",
        ],
      },
    ],
  },
  {
    id: "trade",
    name: "Trade",
    items: [
      {
        id: "trade-account",
        question: "Do you offer a trade programme?",
        answer: [
          "Interior designers, architects and stylists receive 15% off and a dedicated contact. Apply with your company details; we reply within two working days.",
        ],
      },
      {
        id: "trade-samples",
        question: "Can I borrow pieces for a shoot?",
        answer: [
          "Often, yes, for editorial and interiors work. Tell us the dates, the pieces and where they will appear, and we will check what is free.",
        ],
      },
    ],
  },
]

/** Halvard (tech): a support centre with enough questions to search. */
export const techFaq: FaqCategory[] = [
  {
    id: "pairing",
    name: "Pairing and connection",
    items: [
      {
        id: "pair-h1",
        question: "How do I pair the H1 headphones with a new device?",
        answer: [
          "Hold the power button for five seconds until the light pulses white, then choose H1 in your device's Bluetooth settings.",
          "H1 remembers eight devices and can stay connected to two at once, so a call on your phone can interrupt music from your laptop.",
        ],
      },
      {
        id: "multipoint",
        question: "Why does audio jump between my laptop and phone?",
        answer: [
          "That is multipoint: whichever device starts playing takes over. To keep audio on one device, turn multipoint off in the Halvard app under Connections.",
        ],
      },
      {
        id: "keyboard-modes",
        question:
          "How do I switch the K65 keyboard between USB-C, Bluetooth and 2.4 GHz?",
        answer: [
          "Slide the switch on the back edge. For Bluetooth, hold Fn and 1, 2 or 3 for three seconds to pair up to three devices, then tap the same keys to switch between them.",
        ],
      },
      {
        id: "orb-stereo",
        question: "Can I pair two Orb speakers as a stereo set?",
        answer: [
          "Yes. Add both to the same room in the Halvard app and choose Stereo pair. Each speaker re-tunes itself to the walls around it, so they do not need to be placed symmetrically.",
        ],
      },
    ],
  },
  {
    id: "battery",
    name: "Battery and charging",
    items: [
      {
        id: "battery-life",
        question: "How long does the battery last?",
        answer: [
          "H1 headphones last 30 hours with noise cancelling on, and five minutes of charging gives two hours of playback. E1 earbuds last six hours, or 30 with the case. The W1 watch lasts four days, or 12 in low-power mode.",
        ],
      },
      {
        id: "battery-health",
        question: "Will the battery wear out?",
        answer: [
          "Every lithium battery slowly loses capacity. Ours are rated to keep 80% after 500 full cycles, which is around three years of daily use.",
          "When it no longer lasts the day, we replace the battery for a flat $39, or free while you are under warranty.",
        ],
      },
      {
        id: "fast-charge",
        question: "Which charger should I use?",
        answer: [
          "Any USB-C charger works. A 20 W charger or more gives the fastest charge on the headphones, and the Cell 10K power bank refills itself in two hours from a 30 W charger. The E1 case also charges on any Qi wireless pad.",
        ],
      },
    ],
  },
  {
    id: "orders",
    name: "Orders and delivery",
    items: [
      {
        id: "shipping-times",
        question: "When will my order arrive?",
        answer: [
          "Orders placed before 2 pm on a working day leave the same day. Standard delivery takes two to four working days and is free over $100; express arrives the next working day for $12.",
        ],
      },
      {
        id: "preorder",
        question: "How does pre-ordering the W1 Field Watch work?",
        answer: [
          "We take payment when you order and ship from 15 January, in the order pre-orders were placed. You can cancel for a full refund at any point before it ships.",
        ],
      },
      {
        id: "change-address",
        question: "Can I change my delivery address after ordering?",
        answer: [
          "Yes, until the parcel is packed. Reply to your order confirmation and we will update it; once it has left us, the courier's tracking link lets you redirect it.",
        ],
      },
    ],
  },
  {
    id: "returns",
    name: "Returns and warranty",
    items: [
      {
        id: "return-policy",
        question: "What is your returns policy?",
        answer: [
          "You have 45 days to return anything, used or not, for a full refund. Print the free label from your order page and drop the parcel at any post office.",
        ],
      },
      {
        id: "warranty",
        question: "What does the warranty cover?",
        answer: [
          "Two years on everything against faults in materials and workmanship, and five years on the Cell power bank. It does not cover accidental damage, but we repair that at cost.",
        ],
      },
      {
        id: "repairs",
        question: "Can I get my headphones repaired?",
        answer: [
          "Yes. Ear cushions and headbands are magnetic and sold separately, and we repair everything else in our own workshop. Start a repair from your order page and we send a prepaid box.",
        ],
      },
    ],
  },
  {
    id: "care",
    name: "Care and cleaning",
    items: [
      {
        id: "clean-cushions",
        question: "How do I clean the ear cushions?",
        answer: [
          "Pull the cushions off (they are magnetic) and wipe the knit with a cloth dampened in mild soapy water. Let them dry fully before refitting. Replace them once a year with daily use.",
        ],
      },
      {
        id: "water",
        question: "Are the earbuds waterproof?",
        answer: [
          "E1 earbuds are rated IPX4: fine for sweat and rain, not for swimming or showering. The charging case has no rating, so keep it dry.",
        ],
      },
      {
        id: "desk-mat",
        question: "How do I clean the merino felt desk mat?",
        answer: [
          "Vacuum it or use a lint roller for everyday dust. Spot-clean marks with cold water and a little wool wash, then leave it flat to dry. Do not put it in the washing machine.",
        ],
      },
    ],
  },
]
