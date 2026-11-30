import type { Person, StoreImage, StoreVideo } from "@/ecommerce/data/types"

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

export const people: Person[] = [
  {
    name: "Amara J.",
    detail: "Verified buyer · Atlanta",
    avatar: img(
      "photo-1662850886700-4ec19bd30d11",
      2832,
      3540,
      "#a6a6a6",
      "nolanrmanning",
      "Smiling woman with long curly hair in a sage T-shirt, resting her head on one hand"
    ),
  },
  {
    name: "Hannah K.",
    detail: "Verified buyer · Melbourne",
    avatar: img(
      "photo-1548382131-e0ebb1f0cdea",
      3456,
      4320,
      "#d9d9d9",
      "wilks_and_cookies",
      "Young woman laughing with her eyes half closed, in a white lace top outdoors"
    ),
  },
  {
    name: "Lena M.",
    detail: "Verified buyer · Vienna",
    avatar: img(
      "photo-1723189038268-3ef8fd518ad9",
      4000,
      6000,
      "#262626",
      "bernhardvisuals",
      "Young woman with long brown hair smiling softly in a sunlit forest"
    ),
  },
  {
    name: "Daniel A.",
    detail: "Verified buyer · Lagos",
    avatar: img(
      "photo-1542458580-661eae5bec20",
      3840,
      5760,
      "#597373",
      "gift_habeshaw",
      "Man with short natural hair resting his chin on his hand against a teal wall"
    ),
  },
  {
    name: "Rafael T.",
    detail: "Verified buyer · Mexico City",
    avatar: img(
      "photo-1535643302794-19c3804b874b",
      3456,
      5184,
      "#d9d9d9",
      "abstralofficial",
      "Older man with a grey stubble beard in a white cap and white T-shirt, in soft daylight"
    ),
  },
  {
    name: "Goran P.",
    detail: "Verified buyer · Skopje",
    avatar: img(
      "photo-1468218457742-ee484fe2fe4c",
      4912,
      3264,
      "#d9c073",
      "popovski",
      "Older man with swept-back grey hair and a moustache against a pale yellow wall"
    ),
  },
  {
    name: "Sami R.",
    detail: "Verified buyer · Denver",
    avatar: img(
      "photo-1600486913747-55e5470d6f40",
      6000,
      4000,
      "#a68c8c",
      "jeffreykeenan",
      "Bearded man in a cap and green T-shirt looking off to the side in golden evening light"
    ),
  },
  {
    name: "Kwame B.",
    detail: "Verified buyer · London",
    avatar: img(
      "photo-1610903866883-c280999dcc0e",
      2104,
      2500,
      "#a6a6a6",
      "taumorfilms",
      "Young man in a white crew-neck T-shirt facing the camera against a dark backdrop"
    ),
  },
  {
    name: "Mateo V.",
    detail: "Verified buyer · Bogotá",
    avatar: img(
      "photo-1779497056467-d21bd2203946",
      3822,
      4777,
      "#404026",
      "alef_visuals",
      "Young man with dark curly hair in a pink shirt, green foliage blurred behind him"
    ),
  },
  {
    name: "Margaret L.",
    detail: "Verified buyer · Edinburgh",
    avatar: img(
      "photo-1692801439915-ef9194bf0951",
      6661,
      4441,
      "#8c8c8c",
      "svonqueeger",
      "Older woman with silver bobbed hair smiling warmly in a bright room"
    ),
  },
  {
    name: "Rosa D.",
    detail: "Verified buyer · Lisbon",
    avatar: img(
      "photo-1665062173657-3912ae7991e0",
      3770,
      4685,
      "#0c7373",
      "overfly",
      "Older woman with curly white hair in a teal top, smiling broadly"
    ),
  },
  {
    name: "Gwen E.",
    detail: "Verified buyer · Cardiff",
    avatar: img(
      "photo-1747302654028-a96a7842455e",
      8256,
      5504,
      "#c0c0c0",
      "agecymru",
      "Older woman with white hair and dark-rimmed glasses in a striped top, by the sea"
    ),
  },
]

/*
 * Each poster is the clip's own opening frame, served by the video host, so
 * the still and the film always match. They are 1920x1080 and not resizable
 * (`imageUrl` leaves non-Unsplash sources alone).
 */
const frame = (id: number, color: string, alt: string): StoreImage => ({
  src: `https://assets.mixkit.co/videos/${id}/${id}-thumb-1080-0.jpg`,
  alt,
  width: 1920,
  height: 1080,
  color,
  credit: "Mixkit",
})

export const videos: StoreVideo[] = [
  {
    src: "https://assets.mixkit.co/videos/816/816-720.mp4",
    poster: frame(
      816,
      "#181818",
      "Water poured from a gooseneck kettle onto blooming coffee in a paper-filter dripper"
    ),
    width: 1280,
    height: 720,
    credit: "Mixkit",
  },
  {
    src: "https://assets.mixkit.co/videos/4985/4985-720.mp4",
    poster: frame(
      4985,
      "#282828",
      "Roasted coffee beans falling into the bowl of a blade grinder"
    ),
    width: 1280,
    height: 720,
    credit: "Mixkit",
  },
  {
    src: "https://assets.mixkit.co/videos/4984/4984-720.mp4",
    poster: frame(
      4984,
      "#383838",
      "A hand tipping freshly ground coffee from a glass grinder cup"
    ),
    width: 1280,
    height: 720,
    credit: "Mixkit",
  },
]
