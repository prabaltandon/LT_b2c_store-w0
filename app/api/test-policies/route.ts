import { getPolicies } from "@/lib/sanity-queries"

export async function GET() {
  try {
    console.log("[v0] API route: Testing policy fetch")
    const policies = await getPolicies()
    console.log("[v0] API route: Policies result:", policies)
    
    return Response.json({
      success: true,
      policies,
      message: "Policy fetch test complete"
    })
  } catch (error) {
    console.error("[v0] API route: Error fetching policies:", error)
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    }, { status: 500 })
  }
}
