import { createClient } from "@sanity/client"

// Configure Sanity client
const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN, // Use write token for creating documents
  useCdn: false,
})

// Sample products data
const sampleProducts = [
  // Men's Products
  {
    name: "Classic Organic Cotton T-Shirt - Men",
    price: 2999,
    category: "tops",
    description:
      "Premium organic cotton t-shirt perfect for everyday wear. Comfortable, breathable, and sustainably made.",
    materials: ["100% Organic Cotton"],
    gender: "men",
    featured: true,
    fallbackImage: "/mens-tshirt-classic.jpg",
  },
  {
    name: "Sustainable Denim Shorts - Men",
    price: 3999,
    category: "bottoms",
    description: "Eco-friendly denim shorts made from sustainable materials. Perfect for summer style.",
    materials: ["Organic Denim", "Recycled Polyester"],
    gender: "men",
    featured: true,
    fallbackImage: "/mens-shorts-denim.jpg",
  },
  {
    name: "Minimalist Linen Shirt - Men",
    price: 4499,
    category: "shirts",
    description: "Lightweight linen shirt ideal for warm weather. Timeless design with natural texture.",
    materials: ["100% Linen"],
    gender: "men",
    featured: false,
    fallbackImage: "/mens-shirt-linen.jpg",
  },
  {
    name: "Cozy Knit Sweater - Men",
    price: 5499,
    category: "knitwear",
    description: "Soft and warm knit sweater perfect for layering. Made from sustainable wool blend.",
    materials: ["Wool Blend", "Recycled Fiber"],
    gender: "men",
    featured: true,
    fallbackImage: "/mens-sweater-knit.jpg",
  },
  {
    name: "Essential Basic Tank - Men",
    price: 1999,
    category: "essentials",
    description: "Versatile tank top perfect for layering or standalone. Made from soft organic cotton.",
    materials: ["100% Organic Cotton"],
    gender: "men",
    featured: true,
    fallbackImage: "/mens-tank-basic.jpg",
  },

  // Women's Products
  {
    name: "Timeless Cotton Dress - Women",
    price: 4999,
    category: "dresses",
    description: "Elegant cotton dress that works for any occasion. Comfortable and stylish.",
    materials: ["100% Organic Cotton"],
    gender: "women",
    featured: true,
    fallbackImage: "/womens-dress-cotton.jpg",
  },
  {
    name: "Organic Linen Blouse - Women",
    price: 3999,
    category: "tops",
    description: "Breathable linen blouse with a perfect fit. Ideal for work or casual outings.",
    materials: ["100% Linen"],
    gender: "women",
    featured: true,
    fallbackImage: "/womens-blouse-linen.jpg",
  },
  {
    name: "Comfortable Wide-Leg Pants - Women",
    price: 4499,
    category: "bottoms",
    description: "Trendy wide-leg pants made from sustainable fabric. Perfect for any season.",
    materials: ["Organic Cotton", "Recycled Polyester"],
    gender: "women",
    featured: true,
    fallbackImage: "/womens-pants-wide-leg.jpg",
  },
  {
    name: "Cozy Cardigan - Women",
    price: 5999,
    category: "knitwear",
    description: "Soft cardigan perfect for layering. Made from eco-friendly materials.",
    materials: ["Wool Blend", "Organic Cotton"],
    gender: "women",
    featured: false,
    fallbackImage: "/womens-cardigan-cozy.jpg",
  },
  {
    name: "Minimalist Crop Top - Women",
    price: 2499,
    category: "tops",
    description: "Simple and stylish crop top. Perfect for casual summer looks.",
    materials: ["100% Organic Cotton"],
    gender: "women",
    featured: true,
    fallbackImage: "/womens-top-crop.jpg",
  },

  // Kids' Products
  {
    name: "Playful Organic Cotton T-Shirt - Kids",
    price: 1999,
    category: "tops",
    description: "Soft and comfortable t-shirt for kids. Made from 100% organic cotton.",
    materials: ["100% Organic Cotton"],
    gender: "kids",
    featured: true,
    fallbackImage: "/kids-tshirt-playful.jpg",
  },
  {
    name: "Durable Kids Shorts - Kids",
    price: 2499,
    category: "bottoms",
    description: "Perfect for active kids. Made from sustainable materials that last through playtime.",
    materials: ["Organic Cotton", "Recycled Polyester"],
    gender: "kids",
    featured: true,
    fallbackImage: "/kids-shorts-durable.jpg",
  },
  {
    name: "Cozy Kids Hoodie - Kids",
    price: 3499,
    category: "outerwear",
    description: "Warm and comfortable hoodie for kids. Made from soft fleece material.",
    materials: ["Organic Cotton", "Recycled Polyester"],
    gender: "kids",
    featured: true,
    fallbackImage: "/kids-hoodie-cozy.jpg",
  },
  {
    name: "Fun Striped Dress - Kids",
    price: 2999,
    category: "dresses",
    description: "Adorable striped dress perfect for any occasion. Sustainable and comfortable.",
    materials: ["100% Organic Cotton"],
    gender: "kids",
    featured: false,
    fallbackImage: "/kids-dress-striped.jpg",
  },
  {
    name: "Basic Kids Tank - Kids",
    price: 1599,
    category: "essentials",
    description: "Essential basics for kids. Soft organic cotton tank for everyday wear.",
    materials: ["100% Organic Cotton"],
    gender: "kids",
    featured: true,
    fallbackImage: "/kids-tank-basic.jpg",
  },
]

// Function to create slug from name
function createSlug(name) {
  return name
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-")
}

// Function to seed products
async function seedProducts() {
  console.log("[v0] Starting to seed Sanity products...")
  console.log(`[v0] Project ID: ${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}`)
  console.log(`[v0] Dataset: ${process.env.NEXT_PUBLIC_SANITY_DATASET}`)
  if (
    !process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ||
    !process.env.NEXT_PUBLIC_SANITY_DATASET ||
    !process.env.SANITY_API_WRITE_TOKEN
  ) {
    console.error(
      "[v0] Error: Missing required environment variables (NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET, or SANITY_API_WRITE_TOKEN)",
    )
    process.exit(1)
  }

  try {
    for (const product of sampleProducts) {
      const doc = {
        _type: "product",
        name: product.name,
        slug: {
          _type: "slug",
          current: createSlug(product.name),
        },
        price: product.price,
        category: product.category,
        description: product.description,
        materials: product.materials,
        gender: product.gender,
        featured: product.featured,
        fallbackImage: product.fallbackImage,
      }

      try {
        const result = await client.create(doc)
        console.log(`[v0] ✓ Created product: ${result.name} (${result._id})`)
      } catch (error) {
        console.error(`[v0] ✗ Error creating ${product.name}:`, error.message)
      }
    }

    console.log("[v0] Seeding complete!")
  } catch (error) {
    console.error("[v0] Fatal error during seeding:", error)
    process.exit(1)
  }
}

// Run the seed function
seedProducts()
