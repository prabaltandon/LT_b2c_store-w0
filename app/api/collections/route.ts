import { getAllCollections } from "@/lib/sanity-queries"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const collections = await getAllCollections()
    return NextResponse.json(collections, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    })
  } catch (error) {
    console.error("[v0] Collections API: Error", error)
    return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 })
  }
}
