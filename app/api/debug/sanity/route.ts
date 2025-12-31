import { client } from "@/sanity/lib/client"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Query all products
    const products = await client.fetch(`*[_type == "product"] | order(_createdAt desc) [0...10]`)

    // Query products by gender
    const menProducts = await client.fetch(`*[_type == "product" && gender == "men"]`)
    const womenProducts = await client.fetch(`*[_type == "product" && gender == "women"]`)
    const kidsProducts = await client.fetch(`*[_type == "product" && gender == "kids"]`)

    return NextResponse.json({
      totalProducts: products.length,
      menCount: menProducts.length,
      womenCount: womenProducts.length,
      kidsCount: kidsProducts.length,
      sampleProducts: products.slice(0, 3),
      menSample: menProducts.slice(0, 2),
      womenSample: womenProducts.slice(0, 2),
      kidsSample: kidsProducts.slice(0, 2),
    })
  } catch (error) {
    console.error("[v0] Sanity debug error:", error)
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
