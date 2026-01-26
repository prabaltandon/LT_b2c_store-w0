import { client } from "@/sanity/lib/client"

export interface SanityProduct {
  _id: string
  name: string
  slug: string
  price: number
  color: string
  category: string
  image?: {
    asset: {
      _ref: string
      url: string
    }
  }
  images?: Array<{
    asset: {
      _ref: string
      url: string
    }
  }>
  fallbackImage?: string
  productDescription?: any[] // Block content array
  designDescription?: any[]
  fabricQuality?: any[]
  whyYouWillLoveIt?: any[]
  stylingSuggestions?: any[]
  sizeGuide?: any[]
  washCare?: any[]
  perfectFor?: any[]
  materials?: string[]
  gender?: string
  featured?: boolean
  sizeInventory?: Array<{
    size: string
    quantity: number
  }>
  amazonLink?: string
}

export interface SanityHeroSection {
  _id: string
  title: string
  slug: string
  description?: string
  image?: {
    asset: {
      _ref: string
      url: string
    }
  }
  fallbackImage?: string
  ctaText?: string
  ctaLink?: string
}

export interface SanityCollection {
  _id: string
  title: string
  slug: string
  description?: string
  image?: {
    asset: {
      _ref: string
      url: string
    }
  }
  fallbackImage?: string
  products?: SanityProduct[]
}

export interface SanityBrandSettings {
  _id: string
  brandName: string
  brandLogo?: {
    asset: {
      _ref: string
      url: string
    }
  }
  brandDescription?: string
}

export interface SanityPolicy {
  _id: string
  title: string
  slug: string
  refundPolicy?: any[]
  shippingPolicy?: any[]
  privacyPolicy?: any[]
  termsOfService?: any[]
}

// Fetch all products
export async function getAllProducts(): Promise<SanityProduct[]> {
  const query = `
    *[_type == $type] | order(_createdAt desc) {
      _id,
      name,
      slug,
      price,
      color,
      category,
      image,
      images[] {
        asset-> {
          _id,
          url
        }
      },
      fallbackImage,
      productDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      designDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      fabricQuality[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      whyYouWillLoveIt[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      stylingSuggestions[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      sizeGuide[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      washCare[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      perfectFor[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      materials,
      gender,
      featured,
      sizeInventory,
      amazonLink
    }
  `
  try {
    const data = await client.fetch<SanityProduct[]>(query, { type: "product" })
    return data
  } catch (error) {
    console.error("Error fetching products:", error)
    return []
  }
}

// Fetch products by gender
export async function getProductsByGender(gender: string): Promise<SanityProduct[]> {
  const normalizedGender = gender.toLowerCase()
  const query = `
    *[_type == $type && gender == $gender] | order(_createdAt desc) {
      _id,
      name,
      slug,
      price,
      color,
      category,
      image,
      images[] {
        asset-> {
          _id,
          url
        }
      },
      fallbackImage,
      productDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      designDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      fabricQuality[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      whyYouWillLoveIt[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      stylingSuggestions[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      sizeGuide[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      washCare[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      perfectFor[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      materials,
      gender,
      featured,
      sizeInventory,
      amazonLink
    }
  `
  try {
    const data = await client.fetch<SanityProduct[]>(query, {
      type: "product",
      gender: normalizedGender,
    })
    return data
  } catch (error) {
    console.error(`Error fetching products for gender ${normalizedGender}:`, error)
    return []
  }
}

// Fetch featured products
export async function getFeaturedProducts(): Promise<SanityProduct[]> {
  const query = `
    *[_type == "product" && featured == true] | order(_createdAt desc) [0...8] {
      _id,
      name,
      slug,
      price,
      color,
      category,
      image,
      images[] {
        asset-> {
          _id,
          url
        }
      },
      fallbackImage,
      productDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      designDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      fabricQuality[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      whyYouWillLoveIt[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      stylingSuggestions[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      sizeGuide[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      washCare[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      perfectFor[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      materials,
      gender,
      featured,
      sizeInventory,
      amazonLink
    }
  `
  try {
    console.log("[v0] Fetching featured products...")
    const data = await client.fetch<SanityProduct[]>(query, { type: "product" })
    console.log("[v0] Featured products fetched:", data.length, "products")
    return data
  } catch (error) {
    console.error("Error fetching featured products:", error)
    return getAllProducts().then((products) => products.slice(0, 8))
  }
}

// Fetch single product by slug
export async function getProductBySlug(slug: string): Promise<SanityProduct | null> {
  const query = `
    *[_type == $type && slug.current == $slug][0] {
      _id,
      name,
      slug,
      price,
      color,
      category,
      image,
      images[] {
        asset-> {
          _id,
          url
        }
      },
      fallbackImage,
      productDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      designDescription[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      fabricQuality[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      whyYouWillLoveIt[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      stylingSuggestions[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      sizeGuide[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      washCare[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      perfectFor[] {
        ...,
        markDefs[] {
          ...,
          _type == "link" => {
            "href": @.href
          }
        }
      },
      materials,
      gender,
      featured,
      sizeInventory,
      amazonLink
    }
  `
  try {
    const data = await client.fetch<SanityProduct | null>(query, {
      type: "product",
      slug,
    })
    return data
  } catch (error) {
    console.error(`Error fetching product with slug ${slug}:`, error)
    return null
  }
}

// Fetch hero section by slug
export async function getHeroSection(slug: string): Promise<SanityHeroSection | null> {
  const query = `
    *[_type == "heroSection" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      description,
      image,
      fallbackImage,
      ctaText,
      ctaLink
    }
  `
  try {
    const data = await client.fetch<SanityHeroSection | null>(query, { slug }, { cache: "force-cache" })
    return data
  } catch (error) {
    console.error(`Error fetching hero section with slug ${slug}:`, error)
    return null
  }
}

// Fetch all collections
export async function getAllCollections(): Promise<SanityCollection[]> {
  const query = `
    *[_type == "collection"] | order(_createdAt desc) {
      _id,
      title,
      slug,
      description,
      image,
      fallbackImage,
      "products": products[]->{
        _id,
        name,
        slug,
        price,
        color,
        category,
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
        gender,
        featured,
        sizeInventory,
        amazonLink
      }
    }
  `
  try {
    const data = await client.fetch<SanityCollection[]>(query, {}, { cache: "force-cache" })
    return data
  } catch (error) {
    console.error("Error fetching collections:", error)
    return []
  }
}

// Fetch collection by slug
export async function getCollectionBySlug(slug: string): Promise<SanityCollection | null> {
  const query = `
    *[_type == "collection" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      description,
      image,
      fallbackImage,
      "products": products[]->{
        _id,
        name,
        slug,
        price,
        color,
        category,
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
        gender,
        featured,
        sizeInventory,
        amazonLink
      }
    }
  `
  try {
    const data = await client.fetch<SanityCollection | null>(query, { slug }, { cache: "force-cache" })
    return data
  } catch (error) {
    console.error(`Error fetching collection with slug ${slug}:`, error)
    return null
  }
}

// Fetch brand settings
export async function getBrandSettings(): Promise<SanityBrandSettings | null> {
  const query = `
    *[_type == "brandSettings"][0] {
      _id,
      brandName,
      brandLogo,
      brandDescription
    }
  `
  try {
    const data = await client.fetch<SanityBrandSettings | null>(query, {}, { cache: "force-cache" })
    return data
  } catch (error) {
    console.error("Error fetching brand settings:", error)
    return null
  }
}

// Fetch all policies
export async function getPolicies(): Promise<SanityPolicy | null> {
  try {
    // First, try to fetch ALL policy documents to see what exists
    const allPoliciesQuery = `*[_type == "policies"]`
    console.log("[v0] Attempting to fetch all policy documents...")
    const allPolicies = await client.fetch(allPoliciesQuery)
    console.log("[v0] All policy documents found:", allPolicies)
    console.log("[v0] Number of policy documents:", allPolicies?.length || 0)
    
    if (allPolicies && allPolicies.length > 0) {
      allPolicies.forEach((doc: any, index: number) => {
        console.log(`[v0] Policy doc ${index}:`, {
          id: doc._id,
          title: doc.title,
          slug: doc.slug?.current,
          hasRefundPolicy: !!doc.refundPolicy,
          hasShippingPolicy: !!doc.shippingPolicy,
          hasPrivacyPolicy: !!doc.privacyPolicy,
          hasTermsOfService: !!doc.termsOfService,
        })
      })
    }
    
    // Now try the slug-based query
    const query = `*[_type == "policies" && slug.current == "policies"][0] {
      _id,
      title,
      slug,
      refundPolicy,
      shippingPolicy,
      privacyPolicy,
      termsOfService
    }`
    console.log("[v0] Attempting to fetch policy with slug 'policies'...")
    const data = await client.fetch<SanityPolicy | null>(query)
    console.log("[v0] Sanity policy query result:", data)
    
    if (!data) {
      console.warn("[v0] No policy document found with slug 'policies'. Available documents printed above.")
      return null
    }
    
    console.log("[v0] Policy document retrieved successfully")
    console.log("[v0] Refund policy:", data.refundPolicy ? `${(data.refundPolicy as any[]).length} blocks` : "missing")
    console.log("[v0] Shipping policy:", data.shippingPolicy ? `${(data.shippingPolicy as any[]).length} blocks` : "missing")
    console.log("[v0] Privacy policy:", data.privacyPolicy ? `${(data.privacyPolicy as any[]).length} blocks` : "missing")
    console.log("[v0] Terms of service:", data.termsOfService ? `${(data.termsOfService as any[]).length} blocks` : "missing")
    return data
  } catch (error) {
    console.error("[v0] Error fetching policies from Sanity:", error)
    return null
  }
}

// Fetch specific policy by type (refundPolicy, shippingPolicy, privacyPolicy, termsOfService)
export async function getPolicyContent(
  policyType: "refundPolicy" | "shippingPolicy" | "privacyPolicy" | "termsOfService"
): Promise<any[] | null> {
  const policies = await getPolicies()
  if (!policies) return null
  return policies[policyType] || null
}
