"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { PortableTextDescription } from "./portable-text-description"
import { productDetailsStyles } from "@/lib/product-details-styles"

interface ProductDetailsCollapsibleProps {
  title: string
  content: any[] | string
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

  return (
    <div className={productDetailsStyles.section.container}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`${productDetailsStyles.section.header} ${productDetailsStyles.section.headerDisabled}`}
        disabled={!hasContent}
      >
        <h2 className={productDetailsStyles.section.title}>{title}</h2>
        <ChevronDown
          className={`${productDetailsStyles.section.chevron} ${
            isOpen && hasContent ? productDetailsStyles.section.chevronOpen : ""
          }`}
        />
      </button>

      {isOpen && hasContent && (
        <div className={productDetailsStyles.content.container}>
          <PortableTextDescription value={parsedContent} />
        </div>
      )}

      {isOpen && !hasContent && (
        <div className={productDetailsStyles.content.empty}>No content available for this section.</div>
      )}
    </div>
  )
}
