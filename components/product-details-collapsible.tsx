"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { PortableTextDescription } from "./portable-text-description"

interface ProductDetailsCollapsibleProps {
  title: string
  content: any[]
}

export function ProductDetailsCollapsible({ title, content }: ProductDetailsCollapsibleProps) {
  const [isOpen, setIsOpen] = useState(false)

  console.log(`[v0] ProductDetailsCollapsible mounted - ${title}:`, {
    title,
    contentType: typeof content,
    isArray: Array.isArray(content),
    contentLength: Array.isArray(content) ? content.length : "N/A",
    contentValue: content,
    contentStringified: JSON.stringify(content),
  })

  const hasContent = content && Array.isArray(content) && content.length > 0

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors disabled:cursor-not-allowed"
        disabled={!hasContent}
      >
        <h2 className="text-sm font-medium uppercase tracking-wider text-foreground">{title}</h2>
        <ChevronDown
          className={`w-5 h-5 text-muted-foreground transition-transform duration-300 ${
            isOpen && hasContent ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && hasContent && (
        <div className="border-t border-border px-6 py-4 bg-background">
          <div className="prose prose-sm max-w-none">
            <PortableTextDescription value={content} />
          </div>
        </div>
      )}

      {isOpen && !hasContent && (
        <div className="border-t border-border px-6 py-4 bg-muted/20 text-muted-foreground text-sm italic">
          No content available for this section.
        </div>
      )}
    </div>
  )
}
