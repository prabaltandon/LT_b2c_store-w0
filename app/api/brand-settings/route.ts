import { getBrandSettings, resolveBrandSettings } from "@/lib/db-queries"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const brandSettings = await getBrandSettings()
    return NextResponse.json(
      brandSettings ?? resolveBrandSettings(null),
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    )
  } catch (error) {
    console.error("[v0] Brand settings API: Error", error)
    return NextResponse.json({ error: "Failed to fetch brand settings" }, { status: 500 })
  }
}
