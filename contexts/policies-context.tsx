"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import type { Policy } from "@/lib/db-queries"

interface PoliciesContextType {
  policies: Policy | null
}

const PoliciesContext = createContext<PoliciesContextType>({
  policies: null,
})

export function PoliciesProvider({
  children,
  policies: initialPolicies,
}: {
  children: ReactNode
  policies: Policy | null
}) {
  const [policies, setPolicies] = useState<Policy | null>(initialPolicies)
  const hasFetchedRef = useRef(false)

  useEffect(() => {
    if (initialPolicies) {
      setPolicies(initialPolicies)
    }
  }, [initialPolicies])

  useEffect(() => {
    if (policies || hasFetchedRef.current) return
    hasFetchedRef.current = true

    let cancelled = false
    fetch("/api/policies")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setPolicies(data)
        }
      })
      .catch(() => {
        // Ignore non-critical fallback fetch errors
      })

    return () => {
      cancelled = true
    }
  }, [policies])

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
