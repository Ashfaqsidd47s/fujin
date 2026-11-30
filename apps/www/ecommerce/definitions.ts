import { definition as announcementBar } from "@/ecommerce/components/announcement-bar/definition"
import { definition as header } from "@/ecommerce/components/header/definition"
import { definition as megaMenu } from "@/ecommerce/components/mega-menu/definition"
import { definition as mobileMenu } from "@/ecommerce/components/mobile-menu/definition"
import { definition as predictiveSearch } from "@/ecommerce/components/predictive-search/definition"
import { definition as marketSelector } from "@/ecommerce/components/market-selector/definition"
import { definition as footer } from "@/ecommerce/components/footer/definition"
import { definition as backToTop } from "@/ecommerce/components/back-to-top/definition"
import { definition as hero } from "@/ecommerce/components/hero/definition"
import { definition as slideshow } from "@/ecommerce/components/slideshow/definition"
import { definition as collectionList } from "@/ecommerce/components/collection-list/definition"
import { definition as featuredCollection } from "@/ecommerce/components/featured-collection/definition"
import { definition as promoTiles } from "@/ecommerce/components/promo-tiles/definition"
import { definition as imageWithText } from "@/ecommerce/components/image-with-text/definition"
import { definition as shopTheLook } from "@/ecommerce/components/shop-the-look/definition"
import { definition as scrollingText } from "@/ecommerce/components/scrolling-text/definition"
import { definition as countdownBanner } from "@/ecommerce/components/countdown-banner/definition"
import { definition as videoSection } from "@/ecommerce/components/video-section/definition"
import { definition as valueProps } from "@/ecommerce/components/value-props/definition"
import { definition as stickyScroll } from "@/ecommerce/components/sticky-scroll/definition"
import { definition as richText } from "@/ecommerce/components/rich-text/definition"
import { definition as productCard } from "@/ecommerce/components/product-card/definition"
import { definition as quickView } from "@/ecommerce/components/quick-view/definition"
import { definition as collectionFilters } from "@/ecommerce/components/collection-filters/definition"
import { definition as collectionToolbar } from "@/ecommerce/components/collection-toolbar/definition"
import { definition as collectionHeader } from "@/ecommerce/components/collection-header/definition"
import { definition as pagination } from "@/ecommerce/components/pagination/definition"
import { definition as compareProducts } from "@/ecommerce/components/compare-products/definition"
import { definition as quickOrderList } from "@/ecommerce/components/quick-order-list/definition"
import { definition as productGallery } from "@/ecommerce/components/product-gallery/definition"
import { definition as variantPicker } from "@/ecommerce/components/variant-picker/definition"
import { definition as buyBox } from "@/ecommerce/components/buy-box/definition"
import { definition as addToCartButton } from "@/ecommerce/components/add-to-cart-button/definition"
import { definition as stickyAddToCart } from "@/ecommerce/components/sticky-add-to-cart/definition"
import { definition as productDetails } from "@/ecommerce/components/product-details/definition"
import { definition as sizeGuide } from "@/ecommerce/components/size-guide/definition"
import { definition as stockAndDelivery } from "@/ecommerce/components/stock-and-delivery/definition"
import { definition as volumePricing } from "@/ecommerce/components/volume-pricing/definition"
import { definition as subscriptionSelector } from "@/ecommerce/components/subscription-selector/definition"
import { definition as frequentlyBoughtTogether } from "@/ecommerce/components/frequently-bought-together/definition"
import { definition as bundleBuilder } from "@/ecommerce/components/bundle-builder/definition"
import { definition as relatedProducts } from "@/ecommerce/components/related-products/definition"
import { definition as productFeatures } from "@/ecommerce/components/product-features/definition"
import { definition as trustBadges } from "@/ecommerce/components/trust-badges/definition"
import { definition as cartDrawer } from "@/ecommerce/components/cart-drawer/definition"
import { definition as cartNotification } from "@/ecommerce/components/cart-notification/definition"
import { definition as freeShippingBar } from "@/ecommerce/components/free-shipping-bar/definition"
import { definition as cartPage } from "@/ecommerce/components/cart-page/definition"
import { definition as cartUpsell } from "@/ecommerce/components/cart-upsell/definition"
import { definition as cartExtras } from "@/ecommerce/components/cart-extras/definition"
import { definition as reviews } from "@/ecommerce/components/reviews/definition"
import { definition as testimonials } from "@/ecommerce/components/testimonials/definition"
import { definition as pressLogos } from "@/ecommerce/components/press-logos/definition"
import { definition as ugcGallery } from "@/ecommerce/components/ugc-gallery/definition"
import { definition as stories } from "@/ecommerce/components/stories/definition"
import { definition as beforeAfter } from "@/ecommerce/components/before-after/definition"
import { definition as faq } from "@/ecommerce/components/faq/definition"
import { definition as blogCards } from "@/ecommerce/components/blog-cards/definition"
import { definition as newsletter } from "@/ecommerce/components/newsletter/definition"
import { definition as promoPopup } from "@/ecommerce/components/promo-popup/definition"
import { definition as cookieConsent } from "@/ecommerce/components/cookie-consent/definition"
import { definition as ageVerifier } from "@/ecommerce/components/age-verifier/definition"
import { definition as wishlist } from "@/ecommerce/components/wishlist/definition"
import { definition as backInStock } from "@/ecommerce/components/back-in-stock/definition"
import { definition as storeLocator } from "@/ecommerce/components/store-locator/definition"
import { definition as productQuiz } from "@/ecommerce/components/product-quiz/definition"
import type { ComponentDefinition } from "@/ecommerce/types"

/*
 * Every component in the gallery, in the order it is listed. To add one,
 * create `components/<slug>/` with a `definition.ts` and a `previews.tsx`,
 * then register it here and in `previews.ts`. A component with no variants
 * yet is registered but hidden.
 */
export const definitions: ComponentDefinition[] = [
  announcementBar,
  header,
  megaMenu,
  mobileMenu,
  predictiveSearch,
  marketSelector,
  footer,
  backToTop,
  hero,
  slideshow,
  collectionList,
  featuredCollection,
  promoTiles,
  imageWithText,
  shopTheLook,
  scrollingText,
  countdownBanner,
  videoSection,
  valueProps,
  stickyScroll,
  richText,
  productCard,
  quickView,
  collectionFilters,
  collectionToolbar,
  collectionHeader,
  pagination,
  compareProducts,
  quickOrderList,
  productGallery,
  variantPicker,
  buyBox,
  addToCartButton,
  stickyAddToCart,
  productDetails,
  sizeGuide,
  stockAndDelivery,
  volumePricing,
  subscriptionSelector,
  frequentlyBoughtTogether,
  bundleBuilder,
  relatedProducts,
  productFeatures,
  trustBadges,
  cartDrawer,
  cartNotification,
  freeShippingBar,
  cartPage,
  cartUpsell,
  cartExtras,
  reviews,
  testimonials,
  pressLogos,
  ugcGallery,
  stories,
  beforeAfter,
  faq,
  blogCards,
  newsletter,
  promoPopup,
  cookieConsent,
  ageVerifier,
  wishlist,
  backInStock,
  storeLocator,
  productQuiz,
]
