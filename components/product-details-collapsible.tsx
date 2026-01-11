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

  console.log(`[v0] ProductDetailsCollapsible - ${title}:`, {
    contentType: typeof content,
    isArray: Array.isArray(content),
    length: Array.isArray(content) ? content.length : "N/A",
    firstItem: Array.isArray(content) ? content[0] : null,
    fullContent: JSON.stringify(content).substring(0, 200),
  })

  let parsedContent = content
  if (typeof content === "string") {
    try {
      parsedContent = JSON.parse(content)
      console.log(`[v0] Successfully parsed ${title} from string to:`, parsedContent)
    } catch (e) {
      console.log(`[v0] Failed to parse ${title}, keeping as string:`, e)
      parsedContent = content
    }
  }

  const hasContent = parsedContent && (Array.isArray(parsedContent) ? parsedContent.length > 0 : Boolean(parsedContent))

  console.log(`[v0] ${title} - hasContent:`, hasContent)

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
