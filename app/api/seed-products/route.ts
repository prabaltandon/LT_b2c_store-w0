import { createClient } from "next-sanity"
import { apiVersion, dataset, projectId } from "@/sanity/env"

// Create a write client for Sanity
const writeClient = createClient({
  projectId,
  dataset,
  apiVersion,
  token: process.env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
})

const sampleProducts = [
  // Men's Products
  {
    _type: "product",
    name: "Classic Cotton T-Shirt",
    slug: { current: "classic-cotton-tshirt" },
    price: 1999,
    category: "Tops",
    description:
      "Premium quality classic cotton t-shirt perfect for everyday wear. Comfortable fit with breathable fabric.",
    materials: ["Cotton"],
    gender: "men",
    featured: true,
  },
  {
    _type: "product",
    name: "Sustainable Linen Shorts",
    slug: { current: "sustainable-linen-shorts" },
    price: 2499,
    category: "Bottoms",
    description: "Light and airy linen shorts made from sustainable materials. Perfect for summer.",
    materials: ["Linen"],
    gender: "men",
    featured: true,
  },
  {
    _type: "product",
    name: "Organic Oxford Shirt",
    slug: { current: "organic-oxford-shirt" },
    price: 3499,
    category: "Shirts",
    description: "Crisp organic cotton oxford shirt ideal for work or casual occasions.",
    materials: ["Organic Cotton"],
    gender: "men",
    featured: true,
  },
  {
    _type: "product",
    name: "Cozy Knit Sweater",
    slug: { current: "cozy-knit-sweater" },
    price: 3999,
    category: "Knitwear",
    description: "Soft and warm knit sweater made from premium wool blend.",
    materials: ["Wool", "Cotton"],
    gender: "men",
    featured: false,
  },
  {
    _type: "product",
    name: "Essential Cotton Basics",
    slug: { current: "essential-cotton-basics" },
    price: 1499,
    category: "Essentials",
    description: "Pack of essentials featuring our signature cotton basics.",
    materials: ["Cotton"],
    gender: "men",
    featured: true,
  },
  // Women's Products
  {
    _type: "product",
    name: "Elegant Linen Dress",
    slug: { current: "elegant-linen-dress" },
    price: 4999,
    category: "Dresses",
    description: "Flowing linen dress in natural tones, perfect for any season.",
    materials: ["Linen"],
    gender: "women",
    featured: true,
  },
  {
    _type: "product",
    name: "Minimalist Blouse",
    slug: { current: "minimalist-blouse" },
    price: 2999,
    category: "Tops",
    description: "Clean-lined blouse with organic cotton fabric for a timeless look.",
    materials: ["Organic Cotton"],
    gender: "women",
    featured: true,
  },
  {
    _type: "product",
    name: "Wide-Leg Trousers",
    slug: { current: "wide-leg-trousers" },
    price: 3799,
    category: "Bottoms",
    description: "Comfortable wide-leg trousers made from sustainable materials.",
    materials: ["Cotton", "Tencel"],
    gender: "women",
    featured: true,
  },
  {
    _type: "product",
    name: "Soft Cardigan",
    slug: { current: "soft-cardigan" },
    price: 3499,
    category: "Knitwear",
    description: "Luxuriously soft cardigan for layering and warmth.",
    materials: ["Merino Wool"],
    gender: "women",
    featured: false,
  },
  {
    _type: "product",
    name: "Cropped Top",
    slug: { current: "cropped-top" },
    price: 1999,
    category: "Tops",
    description: "Versatile cropped top in premium cotton.",
    materials: ["Cotton"],
    gender: "women",
    featured: true,
  },
  // Kids' Products
  {
    _type: "product",
    name: "Kids Organic T-Shirt",
    slug: { current: "kids-organic-tshirt" },
    price: 1299,
    category: "Tops",
    description: "Soft organic cotton t-shirt perfect for active kids.",
    materials: ["Organic Cotton"],
    gender: "kids",
    featured: true,
  },
  {
    _type: "product",
    name: "Kids Play Shorts",
    slug: { current: "kids-play-shorts" },
    price: 1599,
    category: "Bottoms",
    description: "Durable shorts designed for kids' active play.",
    materials: ["Cotton"],
    gender: "kids",
    featured: true,
  },
  {
    _type: "product",
    name: "Kids Cozy Hoodie",
    slug: { current: "kids-cozy-hoodie" },
    price: 2499,
    category: "Outerwear",
    description: "Warm and comfortable hoodie for kids.",
    materials: ["Cotton", "Polyester"],
    gender: "kids",
    featured: true,
  },
  {
    _type: "product",
    name: "Kids Casual Dress",
    slug: { current: "kids-casual-dress" },
    price: 1999,
    category: "Dresses",
    description: "Cute and comfortable casual dress for girls.",
    materials: ["Organic Cotton"],
    gender: "kids",
    featured: false,
  },
  {
    _type: "product",
    name: "Kids Tank Top",
    slug: { current: "kids-tank-top" },
    price: 999,
    category: "Tops",
    description: "Lightweight tank top perfect for warm weather.",
    materials: ["Cotton"],
    gender: "kids",
    featured: true,
  },
]

export async function GET(request: Request) {
  try {
    if (!process.env.SANITY_API_WRITE_TOKEN) {
      return Response.json({ error: "SANITY_API_WRITE_TOKEN is not configured" }, { status: 400 })
    }

    console.log("[v0] Starting to seed products to Sanity...")

    const createOperations = sampleProducts.map((product) => ({
      ...product,
      slug: product.slug.current, // Convert slug from { current: "..." } to string
    }))

    // Execute the batch creation - create() expects individual documents
    const results = await Promise.all(createOperations.map((product) => writeClient.create(product)))

    console.log("[v0] Successfully created products:", results)

    return Response.json(
      {
        success: true,
        message: `Successfully created ${results.length} products`,
        products: results,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("[v0] Error seeding products:", error)
    return Response.json(
      {
        error: "Failed to seed products",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
