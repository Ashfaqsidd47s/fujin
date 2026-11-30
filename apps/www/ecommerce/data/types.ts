/*
 * Demo catalogue types for the e-commerce gallery. The data is fictional;
 * the images are real Unsplash photographs, hot-linked from their CDN.
 */

export type StoreImage = {
  /**
   * Image URL with no query string. For Unsplash photographs `imageUrl()`
   * adds sizing; any other host is used as it is.
   */
  src: string
  alt: string
  /** Intrinsic size of the original, used for the aspect ratio. */
  width: number
  height: number
  /** Dominant colour (hex), painted behind the image while it loads. */
  color: string
  /** Photographer, for attribution. */
  credit: string
}

export type StoreVideo = {
  /** Direct, hot-linkable MP4 URL. */
  src: string
  poster: StoreImage
  width: number
  height: number
  credit: string
}

export type OptionValue = {
  label: string
  /** CSS colour for a swatch. Omit for text options such as size. */
  color?: string
  /** Index into `Product.images` shown when this value is picked. */
  imageIndex?: number
  /** `false` renders the value as unavailable. Defaults to available. */
  available?: boolean
}

export type ProductOption = {
  /** "Colour", "Size", "Shade", "Finish", "Grind"... */
  name: string
  values: OptionValue[]
}

export type Badge =
  | "new"
  | "sale"
  | "bestseller"
  | "low-stock"
  | "sold-out"
  | "preorder"
  | "limited"

export type Product = {
  id: string
  handle: string
  title: string
  vendor: string
  /** Merchandising type: "Outerwear", "Serum", "Lighting"... */
  type: string
  /** Major units, e.g. 128 or 24.5. */
  price: number
  compareAtPrice?: number
  /** `[0]` is the primary shot, `[1]` the hover/alternate shot. */
  images: StoreImage[]
  options: ProductOption[]
  badges: Badge[]
  rating: { average: number; count: number }
  /** One line, shown on cards. */
  blurb: string
  /** Two or three sentences, shown on the product page. */
  description: string
  /** Three to five short selling points. */
  features: string[]
  /** Units in stock. 0 means sold out. */
  inventory: number
}

export type Collection = {
  handle: string
  title: string
  blurb: string
  image: StoreImage
  count: number
}

export type StoreId = "fashion" | "beauty" | "home" | "food" | "tech"

export type Store = {
  id: StoreId
  /** Invented brand name. */
  name: string
  tagline: string
  products: Product[]
  collections: Collection[]
  /** Wide shots with calm areas where text can sit. */
  heroes: StoreImage[]
  /** Editorial, in-context shots for lookbooks, split sections and stories. */
  lifestyle: StoreImage[]
}

export type Person = {
  name: string
  /** "Verified buyer · Lisbon" or a job title. */
  detail: string
  avatar: StoreImage
}
