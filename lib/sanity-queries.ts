import { client } from "@/sanity/lib/client"

export interface SanityProduct {
  _id: string
  name: string
  slug: string
  price: number
  category: string
  image?: {
    asset: {
      _ref: string
      url: string
    }
  }
  fallbackImage?: string
  description?: string
  materials?: string[]
  gender?: string
  featured?: boolean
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

// Fetch all products
export async function getAllProducts(): Promise<SanityProduct[]> {
  const query = `
    *[_type == $type] | order(_createdAt desc) {
      _id,
      name,
      slug,
      price,
      category,
      image,
      fallbackImage,
      description,
      materials,
      gender,
      featured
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
      category,
      image,
      fallbackImage,
      description,
      materials,
      gender,
      featured
    }
  `
  try {
    console.log("[v0] === QUERY EXECUTION DEBUG ===")
    console.log("[v0] Fetching products for gender:", normalizedGender)

    console.log("[v0] Query string:", query)
    console.log("[v0] Query parameters:", {
      type: "product",
      gender: normalizedGender,
    })

    console.log("[v0] Client config:", {
      projectId: client.config().projectId,
      dataset: client.config().dataset,
      apiVersion: client.config().apiVersion,
      useCdn: client.config().useCdn,
      token: client.config().token ? `SET (length: ${client.config().token.length})` : "EMPTY",
    })

    const data = await client.fetch<SanityProduct[]>(query, {
      type: "product",
      gender: normalizedGender,
    })

    console.log("[v0] Products returned:", data.length)
    if (data.length > 0) {
      console.log("[v0] Sample product:", data[0])
      console.log("[v0] Sample product gender value:", data[0].gender)
    }
    console.log("[v0] === END QUERY DEBUG ===")
    return data
  } catch (error) {
    console.error(`[v0] Error fetching products for gender ${normalizedGender}:`, error)
    console.error("[v0] Error details:", error instanceof Error ? error.message : error)
    return []
  }
}

// Fetch featured products
export async function getFeaturedProducts(): Promise<SanityProduct[]> {
  const query = `
    *[_type == $type && featured == true] | order(_createdAt desc) [0...4] {
      _id,
      name,
      slug,
      price,
      category,
      image,
      fallbackImage,
      description,
      materials,
      gender,
      featured
    }
  `
  try {
    const data = await client.fetch<SanityProduct[]>(query, { type: "product" })
    return data
  } catch (error) {
    console.error("Error fetching featured products:", error)
    return []
  }
}

// Fetch single product by slug
export async function getProductBySlug(slug: string): Promise<SanityProduct | null> {
  const query = `
    *[_type == $type && slug == $slug][0] {
      _id,
      name,
      slug,
      price,
      category,
      image,
      fallbackImage,
      description,
      materials,
      gender,
      featured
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
        category,
        image,
        fallbackImage,
        description,
        materials,
        gender,
        featured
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
        category,
        image,
        fallbackImage,
        description,
        materials,
        gender,
        featured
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
