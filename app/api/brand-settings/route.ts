import { getBrandSettings } from "@/lib/sanity-queries"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const brandSettings = await getBrandSettings()
    return NextResponse.json(brandSettings, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    })
  } catch (error) {
    console.error("[v0] Brand settings API: Error", error)
    return NextResponse.json({ error: "Failed to fetch brand settings" }, { status: 500 })
  }
}
