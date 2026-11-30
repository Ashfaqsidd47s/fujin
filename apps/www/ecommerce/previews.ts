"use client"

import { previews as announcementBar } from "@/ecommerce/components/announcement-bar/previews"
import { previews as header } from "@/ecommerce/components/header/previews"
import { previews as megaMenu } from "@/ecommerce/components/mega-menu/previews"
import { previews as mobileMenu } from "@/ecommerce/components/mobile-menu/previews"
import { previews as predictiveSearch } from "@/ecommerce/components/predictive-search/previews"
import { previews as marketSelector } from "@/ecommerce/components/market-selector/previews"
import { previews as footer } from "@/ecommerce/components/footer/previews"
import { previews as backToTop } from "@/ecommerce/components/back-to-top/previews"
import { previews as hero } from "@/ecommerce/components/hero/previews"
import { previews as slideshow } from "@/ecommerce/components/slideshow/previews"
import { previews as collectionList } from "@/ecommerce/components/collection-list/previews"
import { previews as featuredCollection } from "@/ecommerce/components/featured-collection/previews"
import { previews as promoTiles } from "@/ecommerce/components/promo-tiles/previews"
import { previews as imageWithText } from "@/ecommerce/components/image-with-text/previews"
import { previews as shopTheLook } from "@/ecommerce/components/shop-the-look/previews"
import { previews as scrollingText } from "@/ecommerce/components/scrolling-text/previews"
import { previews as countdownBanner } from "@/ecommerce/components/countdown-banner/previews"
import { previews as videoSection } from "@/ecommerce/components/video-section/previews"
import { previews as valueProps } from "@/ecommerce/components/value-props/previews"
import { previews as stickyScroll } from "@/ecommerce/components/sticky-scroll/previews"
import { previews as richText } from "@/ecommerce/components/rich-text/previews"
import { previews as productCard } from "@/ecommerce/components/product-card/previews"
import { previews as quickView } from "@/ecommerce/components/quick-view/previews"
import { previews as collectionFilters } from "@/ecommerce/components/collection-filters/previews"
import { previews as collectionToolbar } from "@/ecommerce/components/collection-toolbar/previews"
import { previews as collectionHeader } from "@/ecommerce/components/collection-header/previews"
import { previews as pagination } from "@/ecommerce/components/pagination/previews"
import { previews as compareProducts } from "@/ecommerce/components/compare-products/previews"
import { previews as quickOrderList } from "@/ecommerce/components/quick-order-list/previews"
import { previews as productGallery } from "@/ecommerce/components/product-gallery/previews"
import { previews as variantPicker } from "@/ecommerce/components/variant-picker/previews"
import { previews as buyBox } from "@/ecommerce/components/buy-box/previews"
import { previews as addToCartButton } from "@/ecommerce/components/add-to-cart-button/previews"
import { previews as stickyAddToCart } from "@/ecommerce/components/sticky-add-to-cart/previews"
import { previews as productDetails } from "@/ecommerce/components/product-details/previews"
import { previews as sizeGuide } from "@/ecommerce/components/size-guide/previews"
import { previews as stockAndDelivery } from "@/ecommerce/components/stock-and-delivery/previews"
import { previews as volumePricing } from "@/ecommerce/components/volume-pricing/previews"
import { previews as subscriptionSelector } from "@/ecommerce/components/subscription-selector/previews"
import { previews as frequentlyBoughtTogether } from "@/ecommerce/components/frequently-bought-together/previews"
import { previews as bundleBuilder } from "@/ecommerce/components/bundle-builder/previews"
import { previews as relatedProducts } from "@/ecommerce/components/related-products/previews"
import { previews as productFeatures } from "@/ecommerce/components/product-features/previews"
import { previews as trustBadges } from "@/ecommerce/components/trust-badges/previews"
import { previews as cartDrawer } from "@/ecommerce/components/cart-drawer/previews"
import { previews as cartNotification } from "@/ecommerce/components/cart-notification/previews"
import { previews as freeShippingBar } from "@/ecommerce/components/free-shipping-bar/previews"
import { previews as cartPage } from "@/ecommerce/components/cart-page/previews"
import { previews as cartUpsell } from "@/ecommerce/components/cart-upsell/previews"
import { previews as cartExtras } from "@/ecommerce/components/cart-extras/previews"
import { previews as reviews } from "@/ecommerce/components/reviews/previews"
import { previews as testimonials } from "@/ecommerce/components/testimonials/previews"
import { previews as pressLogos } from "@/ecommerce/components/press-logos/previews"
import { previews as ugcGallery } from "@/ecommerce/components/ugc-gallery/previews"
import { previews as stories } from "@/ecommerce/components/stories/previews"
import { previews as beforeAfter } from "@/ecommerce/components/before-after/previews"
import { previews as faq } from "@/ecommerce/components/faq/previews"
import { previews as blogCards } from "@/ecommerce/components/blog-cards/previews"
import { previews as newsletter } from "@/ecommerce/components/newsletter/previews"
import { previews as promoPopup } from "@/ecommerce/components/promo-popup/previews"
import { previews as cookieConsent } from "@/ecommerce/components/cookie-consent/previews"
import { previews as ageVerifier } from "@/ecommerce/components/age-verifier/previews"
import { previews as wishlist } from "@/ecommerce/components/wishlist/previews"
import { previews as backInStock } from "@/ecommerce/components/back-in-stock/previews"
import { previews as storeLocator } from "@/ecommerce/components/store-locator/previews"
import { previews as productQuiz } from "@/ecommerce/components/product-quiz/previews"
import type { PreviewMap } from "@/ecommerce/types"

/* Component slug -> its lazily loaded variant previews. */
export const previews: Record<string, PreviewMap> = {
  "announcement-bar": announcementBar,
  header: header,
  "mega-menu": megaMenu,
  "mobile-menu": mobileMenu,
  "predictive-search": predictiveSearch,
  "market-selector": marketSelector,
  footer: footer,
  "back-to-top": backToTop,
  hero: hero,
  slideshow: slideshow,
  "collection-list": collectionList,
  "featured-collection": featuredCollection,
  "promo-tiles": promoTiles,
  "image-with-text": imageWithText,
  "shop-the-look": shopTheLook,
  "scrolling-text": scrollingText,
  "countdown-banner": countdownBanner,
  "video-section": videoSection,
  "value-props": valueProps,
  "sticky-scroll": stickyScroll,
  "rich-text": richText,
  "product-card": productCard,
  "quick-view": quickView,
  "collection-filters": collectionFilters,
  "collection-toolbar": collectionToolbar,
  "collection-header": collectionHeader,
  pagination: pagination,
  "compare-products": compareProducts,
  "quick-order-list": quickOrderList,
  "product-gallery": productGallery,
  "variant-picker": variantPicker,
  "buy-box": buyBox,
  "add-to-cart-button": addToCartButton,
  "sticky-add-to-cart": stickyAddToCart,
  "product-details": productDetails,
  "size-guide": sizeGuide,
  "stock-and-delivery": stockAndDelivery,
  "volume-pricing": volumePricing,
  "subscription-selector": subscriptionSelector,
  "frequently-bought-together": frequentlyBoughtTogether,
  "bundle-builder": bundleBuilder,
  "related-products": relatedProducts,
  "product-features": productFeatures,
  "trust-badges": trustBadges,
  "cart-drawer": cartDrawer,
  "cart-notification": cartNotification,
  "free-shipping-bar": freeShippingBar,
  "cart-page": cartPage,
  "cart-upsell": cartUpsell,
  "cart-extras": cartExtras,
  reviews: reviews,
  testimonials: testimonials,
  "press-logos": pressLogos,
  "ugc-gallery": ugcGallery,
  stories: stories,
  "before-after": beforeAfter,
  faq: faq,
  "blog-cards": blogCards,
  newsletter: newsletter,
  "promo-popup": promoPopup,
  "cookie-consent": cookieConsent,
  "age-verifier": ageVerifier,
  wishlist: wishlist,
  "back-in-stock": backInStock,
  "store-locator": storeLocator,
  "product-quiz": productQuiz,
}
