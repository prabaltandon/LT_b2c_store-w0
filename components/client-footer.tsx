"use client"

import { Footer } from "@/components/footer"
import type { SanityPolicy } from "@/lib/sanity-queries"

export function ClientFooter({ policies }: { policies: SanityPolicy | null }) {
  return <Footer initialPolicies={policies} />
}
