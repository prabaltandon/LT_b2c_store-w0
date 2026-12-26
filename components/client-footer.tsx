"use client"

import { Footer } from "@/components/footer"
import type { Policy } from "@/lib/db-queries"

export function ClientFooter({
  policies,
  brandName,
}: {
  policies: Policy | null
  brandName?: string
}) {
  return <Footer initialPolicies={policies} brandName={brandName} />
}
