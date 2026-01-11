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

  if (!content || content.length === 0) {
    return null
  }

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors"
      >
        <h2 className="text-sm font-medium uppercase tracking-wider text-foreground">{title}</h2>
        <ChevronDown
          className={`w-5 h-5 text-muted-foreground transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-border px-6 py-4 bg-background">
          <div className="prose prose-sm max-w-none">
            <PortableTextDescription value={content} />
          </div>
        </div>
      )}
    </div>
  )
}
