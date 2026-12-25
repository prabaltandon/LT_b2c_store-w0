"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { PortableTextDescription } from "./portable-text-description"
import { productDetailsStyles } from "@/lib/product-details-styles"

interface ProductDetailsCollapsibleProps {
  title: string
  content?: any[] | string | null
}

const sectionIcons: Record<string, string> = {
  "Product Description": "🧠",
  "Design Description": "👕",
  "Fabric & Quality Details": "🧵",
  "Why You'll Love It": "🎯",
  "Styling Suggestions": "👖",
  "Size Guide": "📏",
  "Wash Care": "🧼",
  "Perfect For": "✨",
  "Shipping Policy": "📦",
  "Refund Policy": "💰",
}

export function ProductDetailsCollapsible({ title, content }: ProductDetailsCollapsibleProps) {
  const [isOpen, setIsOpen] = useState(false)

  let parsedContent = content
  if (typeof content === "string" && content.startsWith("[")) {
    try {
      parsedContent = JSON.parse(content)
    } catch (e) {
      parsedContent = content
    }
  }

  const hasContent = parsedContent && (Array.isArray(parsedContent) ? parsedContent.length > 0 : Boolean(parsedContent))

  // Hide section if no content
  if (!hasContent) {
    return null
  }

  const icon = sectionIcons[title] || "📋"

  return (
    <div className={productDetailsStyles.section.container}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={productDetailsStyles.section.header}
      >
        <div className="flex items-center gap-2">
          <span className="text-base">{icon}</span>
          <h2 className={productDetailsStyles.section.title}>{title}</h2>
        </div>
        <ChevronDown
          className={`${productDetailsStyles.section.chevron} ${
            isOpen ? productDetailsStyles.section.chevronOpen : ""
          }`}
        />
      </button>

      {isOpen && parsedContent && (
        <div className={productDetailsStyles.content.container}>
          <PortableTextDescription value={parsedContent} />
        </div>
      )}
    </div>
  )
}
