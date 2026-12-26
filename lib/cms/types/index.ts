/**
 * CMS Data Types
 * All type definitions for database entities
 * Provides single source of truth for type-safe data
 */

// ============= Product Types =============

export interface CMSProductReview {
  _key?: string
  rating: number
  comment: any[]
  customerName: string
  email: string
  createdAt: string
}

export interface CMSSizeInventory {
  size: string
  quantity: number
}

export interface CMSProductImage {
  asset: {
    _ref: string
    url: string
  }
}

export interface CMSProduct {
  _id: string
  _type: 'product'
  id?: string
  name: string
  slug: { current: string }
  price: number
  color: string
  category: string
  gender?: string
  featured?: boolean
  image?: CMSProductImage
  images?: CMSProductImage[]
  fallbackImage?: string
  productDescription?: any[]
  designDescription?: any[]
  fabricQuality?: any[]
  whyYouWillLoveIt?: any[]
  stylingSuggestions?: any[]
  sizeGuide?: any[]
  washCare?: any[]
  perfectFor?: any[]
  materials?: string[]
  sizeInventory?: CMSSizeInventory[]
  amazonLink?: string
  reviews?: CMSProductReview[]
  createdAt?: string
  updatedAt?: string
}

// ============= Order Types =============

export interface CMSOrderItem {
  productId: string
  productName: string
  productSku?: string
  quantity: number
  size: string
  color: string
  price: number
}

export interface CMSAddress {
  fullName?: string
  phone?: string
  address?: string
  addressLine1?: string
  addressLine2?: string
  city: string
  state: string
  postalCode?: string
  pincode?: string
  country: string
}

export interface CMSPaymentInfo {
  gateway?: string
  status: 'pending' | 'success' | 'failed'
  paymentId?: string
  orderId?: string
  transactionId?: string
  paidAt?: string
  verifiedAt?: string
  method?: string
}

export interface CMSOrder {
  _id: string
  _type: 'order'
  orderNumber: string
  clerkId: string
  status: 'pending' | 'payment_confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'failed'
  items: CMSOrderItem[]
  customerName: string
  customerEmail: string
  phone: string
  shippingAddress: CMSAddress
  billingAddress?: CMSAddress
  totalAmount: number
  taxAmount?: number
  shippingCharge?: number
  subtotal?: number
  payment: CMSPaymentInfo
  shipping?: {
    shiprocketOrderId?: string
    shiprocketShipmentId?: string
    trackingNumber?: string
    carrier?: string
    carrierAwbNumber?: string
    shippedAt?: string
    shippingStatus?: string
  }
  notes?: string
  zohoInvoiceId?: string
  zohoInvoiceNumber?: string
  zohoInvoiceUrl?: string
  invoiceShareLink?: string
  createdAt: string
  updatedAt: string
}

// ============= User Types =============

export interface CMSUserAddress {
  _key?: string
  address?: string
  street?: string
  city: string
  state: string
  postalCode: string
  country: string
  label?: string
  isDefault?: boolean
}

export interface CMSUser {
  _id: string
  _type: 'user'
  clerkId: string
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  imageUrl?: string
  phone?: string
  addresses?: CMSUserAddress[]
  wishlist?: string[] // Product IDs
  savedCart?: any[] // Cart items
  createdAt: string
  updatedAt: string
}

// ============= Collection Types =============

export interface CMSCollection {
  _id: string
  _type: 'collection'
  name: string
  title?: string
  slug: { current: string }
  description?: string
  image?: CMSProductImage
  fallbackImage?: string
  products?: any[]
  createdAt?: string
}

// ============= Brand Settings Types =============

export interface CMSBrandSettings {
  _id: string
  _type: 'brandSettings'
  brandName: string
  logo?: CMSProductImage
  contactEmail?: string
  phone?: string
  address?: string
  socialLinks?: {
    instagram?: string
    facebook?: string
    twitter?: string
  }
}

// ============= Hero Section Types =============

export interface HeroSlide {
  id: string
  title: string
  slug: string
  description: string | null
  image_url: string | null
  fallback_image: string | null
  cta_text: string | null
  cta_link: string | null
  sort_order: number
}

export interface CMSHeroSection {
  _id: string
  _type: 'heroSection'
  title: string
  subtitle?: string
  image?: CMSProductImage
  ctaText?: string
  ctaLink?: string
}

// ============= Policy Types =============

export interface CMSPolicy {
  _id: string
  _type: 'policy'
  title: string
  slug: { current: string }
  content?: any[] | string
  refundPolicy?: any[] | string
  shippingPolicy?: any[] | string
  privacyPolicy?: any[] | string
  termsOfService?: any[] | string
  createdAt?: string
  updatedAt?: string
}

// Backward-compatible type aliases
export type Product = CMSProduct
export type User = CMSUser
export type Order = CMSOrder
export type Collection = CMSCollection
export type Policy = CMSPolicy

// ============= Generic Query Response Types =============

export interface CMSQueryResponse<T> {
  data: T
  status: 'success' | 'error'
  error?: string
  timestamp: number
}

export interface CMSListResponse<T> {
  items: T[]
  total: number
  limit: number
  offset: number
}
