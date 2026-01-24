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
  brandDescription?: any[]
  downtime?: {
    isEnabled?: boolean
    downtimeIcon?: {
      asset: {
        _ref: string
        url: string
      }
    }
    downtimeDescription?: any[]
  }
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
      brandLogo {
        asset -> {
          _ref,
          url
        }
      },
      brandDescription,
      downtime {
        isEnabled,
        downtimeIcon {
          asset -> {
            _ref,
            url
          }
        },
        downtimeDescription
      }
    }
  `
  try {
    console.log("[v0] Fetching brand settings with query...", { projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET })
    const data = await client.fetch<SanityBrandSettings | null>(query, {}, { cache: "force-cache" })
    console.log("[v0] Brand settings fetched:", data)
    
    if (!data) {
      console.warn("[v0] No brand settings document found in Sanity. Make sure you have created a brandSettings document.")
    }
    
    return data
  } catch (error) {
    console.error("[v0] Error fetching brand settings:", error)
    return null
  }
}
