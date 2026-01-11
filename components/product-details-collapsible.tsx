"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { PortableTextDescription } from "./portable-text-description"

interface ProductDetailsCollapsibleProps {
  title: string
  content: any[] | string
}

export function ProductDetailsCollapsible({ title, content }: ProductDetailsCollapsibleProps) {
  const [isOpen, setIsOpen] = useState(false)

  let parsedContent = content
  if (typeof content === "string") {
    try {
      parsedContent = JSON.parse(content)
    } catch (e) {
      parsedContent = content
    }
  }

  const hasContent = parsedContent && (Array.isArray(parsedContent) ? parsedContent.length > 0 : Boolean(parsedContent))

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
        <div className="border-t border-border px-6 py-4 bg-background prose prose-sm max-w-none">
          <PortableTextDescription value={parsedContent} />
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
