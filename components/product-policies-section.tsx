"use client"

import { usePolicies } from "@/contexts/policies-context"
import { ProductDetailsCollapsible } from "@/components/product-details-collapsible"

export function ProductPoliciesSection() {
  const { policies } = usePolicies()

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
