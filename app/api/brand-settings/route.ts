import { getBrandSettings } from "@/lib/sanity-queries"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    console.log("[v0] Brand settings API: Fetching from Sanity...")
    const brandSettings = await getBrandSettings()
    console.log("[v0] Brand settings API: Fetched:", {
      id: brandSettings?._id,
      name: brandSettings?.brandName,
      hasDescription: !!brandSettings?.brandDescription,
      descriptionBlocks: brandSettings?.brandDescription?.length,
    })
    return NextResponse.json(brandSettings)
  } catch (error) {
    console.error("[v0] Brand settings API: Error", error)
    return NextResponse.json({ error: "Failed to fetch brand settings" }, { status: 500 })
  }
}
