"use client"

import { useState } from "react"
import { usePolicies } from "@/contexts/policies-context"
import { PolicyModal } from "@/components/policy-modal"

export function ProductPoliciesSection() {
  const { policies } = usePolicies()
  const [selectedPolicy, setSelectedPolicy] = useState<{
    type: "refundPolicy" | "shippingPolicy"
    title: string
  } | null>(null)

  if (!policies) {
    return null
  }

  const policyContent =
    selectedPolicy && policies ? policies[selectedPolicy.type] : null

  return (
    <>
      <div className="flex flex-wrap gap-6 text-sm">
        {policies?.shippingPolicy && (
          <button
            onClick={() => setSelectedPolicy({ type: "shippingPolicy", title: "Shipping Policy" })}
            className="underline text-foreground hover:text-muted-foreground transition-colors"
          >
            Shipping Policy
          </button>
        )}
        {policies?.refundPolicy && (
          <button
            onClick={() => setSelectedPolicy({ type: "refundPolicy", title: "Refund Policy" })}
            className="underline text-foreground hover:text-muted-foreground transition-colors"
          >
            Refund Policy
          </button>
        )}
      </div>

      {selectedPolicy && policyContent && (
        <PolicyModal
          isOpen={!!selectedPolicy}
          onClose={() => setSelectedPolicy(null)}
          title={selectedPolicy.title}
          content={policyContent}
        />
      )}
    </>
  )
}
