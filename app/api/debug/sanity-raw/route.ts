import { client } from "@/sanity/lib/client"

export async function GET() {
  try {
    console.log("[v0] === RAW SANITY DEBUG ===")

    // Query 1: Total document count
    const allDocs = await client.fetch("*")
    console.log("[v0] Total documents:", allDocs.length)

    // Query 2: All unique _type values
    const typeQuery = await client.fetch("*[defined(_type)] { _type }")
    const uniqueTypes = [...new Set(typeQuery.map((doc: any) => doc._type))]
    console.log("[v0] All document types:", uniqueTypes)

    // Query 3: All products
    const allProducts = await client.fetch('*[_type == "product"]')
    console.log("[v0] Total products:", allProducts.length)

    // Query 4: Sample product
    if (allProducts.length > 0) {
      console.log("[v0] Sample product:", JSON.stringify(allProducts[0], null, 2))
    }

    // Query 5: All unique gender values in products
    const uniqueGenders = Array.from(new Set(allProducts.map((p: any) => p.gender)))
    console.log("[v0] All unique genders:", uniqueGenders)

    // Query 6: Products by gender
    const menProducts = await client.fetch('*[_type == "product" && gender == "men"]')
    const womenProducts = await client.fetch('*[_type == "product" && gender == "women"]')
    const kidsProducts = await client.fetch('*[_type == "product" && gender == "kids"]')

    console.log("[v0] Men products count:", menProducts.length)
    console.log("[v0] Women products count:", womenProducts.length)
    console.log("[v0] Kids products count:", kidsProducts.length)

    return Response.json({
      success: true,
      totalDocuments: allDocs.length,
      documentTypes: uniqueTypes,
      totalProducts: allProducts.length,
      sampleProduct: allProducts[0] || null,
      uniqueGenders: uniqueGenders,
      menProductsCount: menProducts.length,
      womenProductsCount: womenProducts.length,
      kidsProductsCount: kidsProducts.length,
      menSample: menProducts[0] || null,
      womenSample: womenProducts[0] || null,
      kidsSample: kidsProducts[0] || null,
    })
  } catch (error) {
    console.error("[v0] Debug error:", error)
    return Response.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}
