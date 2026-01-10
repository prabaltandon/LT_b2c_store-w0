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
  if (!value) {
    return <p className="text-muted-foreground leading-relaxed">No description available.</p>
  }

  if (typeof value === "string") {
    return <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{value}</p>
  }

  if (!Array.isArray(value)) {
    return <p className="text-muted-foreground leading-relaxed">Invalid description format.</p>
  }

  if (value.length === 0) {
    return <p className="text-muted-foreground leading-relaxed">No description available.</p>
  }

  return (
    <div className="prose prose-sm max-w-none">
      <PortableText value={value} components={components} />
    </div>
  )
}
