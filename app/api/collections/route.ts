import { getAllCollections } from "@/lib/sanity-queries"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    console.log("[v0] Collections API: Fetching from Sanity...")
    const collections = await getAllCollections()
    console.log("[v0] Collections API: Fetched:", {
      count: collections?.length,
      collections: collections?.map((c) => ({ id: c._id, title: c.title })),
    })
    return NextResponse.json(collections)
  } catch (error) {
    console.error("[v0] Collections API: Error", error)
    return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 })
  }
}
