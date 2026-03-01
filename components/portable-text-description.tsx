"use client"

import { PortableText, type PortableTextComponents } from "@portabletext/react"
import { sanitizeHtml } from "@/lib/sanitize-html"

// Custom components for rendering block content
const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="text-xs leading-relaxed mb-2 text-muted-foreground">{children}</p>,
    h1: ({ children }) => <h1 className="text-sm font-bold mb-2">{children}</h1>,
    h2: ({ children }) => <h2 className="text-sm font-bold mb-2">{children}</h2>,
    h3: ({ children }) => <h3 className="text-xs font-semibold mb-1">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary pl-3 italic my-2 text-xs text-muted-foreground">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="list-disc list-inside space-y-1 mb-2 text-xs text-muted-foreground">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-inside space-y-1 mb-2 text-xs text-muted-foreground">{children}</ol>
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
      <a href={value?.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-xs">
        {children}
      </a>
    ),
  },
}

interface PortableTextDescriptionProps {
  value: any[] | string
}

export function PortableTextDescription({ value }: PortableTextDescriptionProps) {
  if (!value) {
    return <p className="text-xs text-muted-foreground leading-relaxed">No description available.</p>
  }

  if (typeof value === "string") {
    // Sanitize string content
    const sanitized = sanitizeHtml(value)
    return <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">{sanitized}</p>
  }

  if (!Array.isArray(value)) {
    return <p className="text-xs text-muted-foreground leading-relaxed">Invalid description format.</p>
  }

  if (value.length === 0) {
    return <p className="text-xs text-muted-foreground leading-relaxed">No description available.</p>
  }

  // Sanitize portable text content
  const sanitizedValue = value.map((block) => {
    if (typeof block === 'object' && block.children) {
      return {
        ...block,
        children: block.children.map((child: any) => ({
          ...child,
          text: child.text ? sanitizeHtml(child.text) : child.text,
        })),
      }
    }
    return block
  })

  return <PortableText value={sanitizedValue} components={components} />
}
