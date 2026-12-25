"use client"

import { Footer } from "@/components/footer"
import type { Policy } from "@/lib/db-queries"

export function ClientFooter({ policies }: { policies: Policy | null }) {
  return <Footer initialPolicies={policies} />
}
