"use client"

import { PortableText, type PortableTextComponents } from "@portabletext/react"

// Custom components for rendering block content
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="text-muted-foreground leading-relaxed mb-4">{children}</p>,
    h1: ({ children }) => <h1 className="text-3xl font-bold mb-4">{children}</h1>,
    h2: ({ children }) => <h2 className="text-2xl font-bold mb-3">{children}</h2>,
    h3: ({ children }) => <h3 className="text-xl font-semibold mb-2">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary pl-4 italic my-4">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside space-y-2 mb-4 text-muted-foreground">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside space-y-2 mb-4 text-muted-foreground">{children}</ol>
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
  console.log("[v0] PortableTextDescription received value:", {
    type: typeof value,
    isArray: Array.isArray(value),
    isNull: value === null,
    isUndefined: value === undefined,
    length: Array.isArray(value) ? value.length : "N/A",
    firstItemType: Array.isArray(value) ? typeof value[0] : "N/A",
    firstItem: Array.isArray(value) ? JSON.stringify(value[0]).substring(0, 200) : "N/A",
  })

  if (!value) {
    console.log("[v0] Value is null/undefined, returning no description")
    return <p className="text-muted-foreground leading-relaxed">No description available.</p>
  }

  if (typeof value === "string") {
    console.log("[v0] Value is string, rendering as text")
    return <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{value}</p>
  }

  if (!Array.isArray(value)) {
    console.log("[v0] Value is not array and not string, type:", typeof value)
    return <p className="text-muted-foreground leading-relaxed">Invalid description format.</p>
  }

  if (value.length === 0) {
    console.log("[v0] Array is empty")
    return <p className="text-muted-foreground leading-relaxed">No description available.</p>
  }

  console.log("[v0] Rendering PortableText with value:", value)
  return <PortableText value={value} components={components} />
}
