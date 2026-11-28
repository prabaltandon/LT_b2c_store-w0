/**
 * CMS GROQ Queries
 * All GROQ queries centralized for products, orders, users, collections
 * Use these through the services layer, never directly
 */

// ============= Product Queries =============

export const PRODUCT_FRAGMENT = `
  _id,
  _type,
  id,
  name,
  slug,
  price,
  color,
  category,
  gender,
  featured,
  image,
  images,
  fallbackImage,
  productDescription,
  designDescription,
  fabricQuality,
  whyYouWillLoveIt,
  stylingSuggestions,
  sizeGuide,
  washCare,
  perfectFor,
  materials,
  sizeInventory,
  amazonLink,
  reviews,
  _createdAt,
  _updatedAt
`

export const GET_PRODUCT_BY_SLUG = `
  *[_type == "product" && slug.current == $slug][0] {
    ${PRODUCT_FRAGMENT}
  }
`

export const GET_PRODUCTS_BY_CATEGORY = `
  *[_type == "product" && category == $category] | order(name asc) {
    ${PRODUCT_FRAGMENT}
  }
`

export const GET_PRODUCTS_BY_GENDER = `
  *[_type == "product" && gender == $gender] | order(name asc) {
    ${PRODUCT_FRAGMENT}
  }
`

export const GET_ALL_PRODUCTS = `
  *[_type == "product"] | order(name asc) {
    ${PRODUCT_FRAGMENT}
  }
`

export const GET_FEATURED_PRODUCTS = `
  *[_type == "product" && featured == true] | order(name asc) {
    ${PRODUCT_FRAGMENT}
  }
`

export const GET_PRODUCT_COLORS_BY_CATEGORY = `
  *[_type == "product" && category == $category] {
    color
  } | unique()
`

export const SEARCH_PRODUCTS = `
  *[_type == "product" && (name match $search || category match $search)] | order(name asc) {
    ${PRODUCT_FRAGMENT}
  }
`

// ============= Order Queries =============

export const ORDER_FRAGMENT = `
  _id,
  _type,
  orderNumber,
  clerkId,
  status,
  items,
  customerName,
  customerEmail,
  phone,
  shippingAddress,
  billingAddress,
  totalAmount,
  taxAmount,
  shippingCharge,
  subtotal,
  payment,
  shipping,
  notes,
  zohoInvoiceId,
  zohoInvoiceNumber,
  zohoInvoiceUrl,
  invoiceShareLink,
  createdAt,
  updatedAt,
  _createdAt,
  _updatedAt
`

export const GET_ORDER_BY_ID = `
  *[_type == "order" && _id == $orderId][0] {
    ${ORDER_FRAGMENT}
  }
`

export const GET_ORDERS_BY_CLERK_ID = `
  *[_type == "order" && clerkId == $clerkId] | order(_createdAt desc) {
    ${ORDER_FRAGMENT}
  }
`

export const GET_ORDER_BY_NUMBER = `
  *[_type == "order" && orderNumber == $orderNumber][0] {
    ${ORDER_FRAGMENT}
  }
`

export const GET_RECENT_ORDERS = `
  *[_type == "order"] | order(_createdAt desc)[0..9] {
    ${ORDER_FRAGMENT}
  }
`

// ============= User Queries =============

export const USER_FRAGMENT = `
  _id,
  _type,
  clerkId,
  email,
  firstName,
  lastName,
  fullName,
  imageUrl,
  phone,
  addresses,
  wishlist,
  savedCart,
  _createdAt,
  _updatedAt
`

export const GET_USER_BY_CLERK_ID = `
  *[_type == "user" && clerkId == $clerkId][0] {
    ${USER_FRAGMENT}
  }
`

export const GET_USER_BY_EMAIL = `
  *[_type == "user" && email == $email][0] {
    ${USER_FRAGMENT}
  }
`

// ============= Collection Queries =============

export const COLLECTION_FRAGMENT = `
  _id,
  _type,
  name,
  slug,
  description,
  image,
  products,
  _createdAt
`

export const GET_ALL_COLLECTIONS = `
  *[_type == "collection"] | order(name asc) {
    ${COLLECTION_FRAGMENT}
  }
`

export const GET_COLLECTION_BY_SLUG = `
  *[_type == "collection" && slug.current == $slug][0] {
    ${COLLECTION_FRAGMENT}
  }
`

// ============= Brand Settings Query =============

export const GET_BRAND_SETTINGS = `
  *[_type == "brandSettings"][0] {
    _id,
    _type,
    brandName,
    logo,
    contactEmail,
    phone,
    address,
    socialLinks,
    brandDescription,
    philosophyImage,
    _createdAt,
    _updatedAt
  }
`

// ============= Policy Queries =============

export const GET_POLICY_BY_SLUG = `
  *[_type == "policy" && slug.current == $slug][0] {
    title,
    content
  }
`
