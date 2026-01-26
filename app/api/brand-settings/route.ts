import { getBrandSettings } from "@/lib/sanity-queries"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const brandSettings = await getBrandSettings()
    return NextResponse.json(brandSettings)
  } catch (error) {
    console.error("Error fetching brand settings:", error)
    return NextResponse.json({ error: "Failed to fetch brand settings" }, { status: 500 })
  }
}
