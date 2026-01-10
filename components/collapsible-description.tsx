"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { PortableTextDescription } from "@/components/portable-text-description"

interface CollapsibleDescriptionProps {
  value: any
}

export function CollapsibleDescription({ value }: CollapsibleDescriptionProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between mb-3 hover:opacity-70 transition-opacity"
      >
        <h2 className="text-sm font-medium uppercase tracking-wider">Description</h2>
        <ChevronDown
          className={`w-5 h-5 transition-transform duration-200 ${
            isOpen ? "transform rotate-0" : "transform -rotate-90"
          }`}
        />
      </button>
      {isOpen && (
        <div className="overflow-hidden">
          <PortableTextDescription value={value} />
        </div>
      )}
    </div>
  )
}
