"use client"

import { PortableText, type PortableTextComponents } from "@portabletext/react"
import { hasHtmlTags, sanitizePortableText, sanitizeRichHtml } from "@/lib/sanitize-html"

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
    const trimmed = value.trim()
    if (!trimmed) {
      return <p className="text-xs text-muted-foreground leading-relaxed">No description available.</p>
    }
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return <PortableText value={sanitizePortableText(parsed)} components={components} />
        }
      } catch {
        // Fall through to HTML/plain text rendering
      }
    }
    if (hasHtmlTags(trimmed)) {
      return (
        <div
          className="text-xs text-muted-foreground leading-relaxed space-y-1.5 [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:list-inside [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:list-inside [&_ol]:space-y-1 [&_strong]:font-semibold [&_b]:font-semibold [&_a]:text-primary [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(trimmed) }}
        />
      )
    }
    return <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">{trimmed}</p>
  }

  if (!Array.isArray(value)) {
    return <p className="text-xs text-muted-foreground leading-relaxed">Invalid description format.</p>
  }

  if (value.length === 0) {
    return <p className="text-xs text-muted-foreground leading-relaxed">No description available.</p>
  }

  // Sanitize portable text content
  const sanitizedValue = sanitizePortableText(value)

  return <PortableText value={sanitizedValue} components={components} />
}
