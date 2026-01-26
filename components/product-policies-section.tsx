"use client"

import { usePolicies } from "@/contexts/policies-context"
import { ProductDetailsCollapsible } from "@/components/product-details-collapsible"

export function ProductPoliciesSection() {
  const { policies } = usePolicies()

  console.log("[v0] ProductPoliciesSection rendered - policies:", policies)
  console.log("[v0] Has shippingPolicy:", !!policies?.shippingPolicy)
  console.log("[v0] Has refundPolicy:", !!policies?.refundPolicy)

  if (!policies) {
    console.log("[v0] No policies available from context")
    return null
  }

  return (
    <>
      {policies?.shippingPolicy && (
        <ProductDetailsCollapsible title="Shipping Policy" content={policies.shippingPolicy} />
      )}
      {policies?.refundPolicy && (
        <ProductDetailsCollapsible title="Refund Policy" content={policies.refundPolicy} />
      )}
    </>
  )
}
