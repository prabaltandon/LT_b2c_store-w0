"use client"

import { PortableText, type PortableTextComponents } from "@portabletext/react"

// Custom components for rendering block content
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="text-sm text-muted-foreground leading-relaxed mb-4">{children}</p>,
    h1: ({ children }) => <h1 className="text-3xl font-bold mb-4">{children}</h1>,
    h2: ({ children }) => <h2 className="text-2xl font-bold mb-3">{children}</h2>,
    h3: ({ children }) => <h3 className="text-xl font-semibold mb-2">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary pl-4 italic my-4">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside space-y-2 mb-4 text-sm text-muted-foreground">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside space-y-2 mb-4 text-sm text-muted-foreground">{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => <li className="leading-relaxed">{children}</li>,
    number: ({ children }) => <li className="leading-relaxed">{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong className="font-bold">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    underline: ({ children }) => <span className="underline">{children}</span>,
    link: ({ children, value }) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
        {children}
      </a>
    ),
  },
}

interface PortableTextDescriptionProps {
  value: any[] | string
}

export function PortableTextDescription({ value }: PortableTextDescriptionProps) {
  console.log("[v0] PortableTextDescription received value:", value, "Type:", typeof value)

  if (!value) {
    console.log("[v0] No description value provided")
    return <p className="text-muted-foreground leading-relaxed">No description available.</p>
  }

  if (typeof value === "string") {
    console.log("[v0] Description is plain text, rendering as paragraph")
    return <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{value}</p>
  }

  if (!Array.isArray(value)) {
    console.log("[v0] Description is not an array or string:", typeof value, value)
    return <p className="text-muted-foreground leading-relaxed">Invalid description format.</p>
  }

  if (value.length === 0) {
    console.log("[v0] Description array is empty")
    return <p className="text-muted-foreground leading-relaxed">No description available.</p>
  }

  console.log("[v0] Rendering block content with", value.length, "blocks")
  return (
    <div className="prose prose-sm max-w-none">
      <PortableText value={value} components={components} />
    </div>
  )
}
