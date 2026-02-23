"use client"

import { createContext, useContext, type ReactNode } from "react"
import type { SanityPolicy } from "@/lib/sanity-queries"

interface PoliciesContextType {
  policies: SanityPolicy | null
}

const PoliciesContext = createContext<PoliciesContextType>({
  policies: null,
})

export function PoliciesProvider({
  children,
  policies,
}: {
  children: ReactNode
  policies: SanityPolicy | null
}) {
  return (
    <PoliciesContext.Provider value={{ policies }}>
      {children}
    </PoliciesContext.Provider>
  )
}

export function usePolicies() {
  const context = useContext(PoliciesContext)
  if (!context) {
    throw new Error("usePolicies must be used within PoliciesProvider")
  }
  return context
}
