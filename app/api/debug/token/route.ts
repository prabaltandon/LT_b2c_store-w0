import { NextResponse } from "next/server"

export async function GET() {
  const readToken = process.env.SANITY_API_READ_TOKEN
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET
  const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION

  return NextResponse.json({
    readTokenConfigured: !!readToken,
    readTokenLength: readToken ? readToken.length : 0,
    projectId: projectId || "NOT SET",
    dataset: dataset || "NOT SET",
    apiVersion: apiVersion || "NOT SET",
    message: readToken
      ? "✅ SANITY_API_READ_TOKEN is configured"
      : "❌ SANITY_API_READ_TOKEN is NOT configured - this is why products are not loading",
  })
}
