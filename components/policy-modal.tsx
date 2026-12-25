"use client"

import { X } from "lucide-react"
import { PortableText, type PortableTextComponents } from "@portabletext/react"
import React from "react"
import { hasHtmlTags, isSafeUrl, sanitizePortableText, sanitizeRichHtml } from "@/lib/sanitize-html"

interface PolicyModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  content?: any[] | string | null
}

const portableTextComponents: Partial<PortableTextComponents> = {
  types: {
    image: ({ value }: { value: any }) => (
      <img
        src={value?.asset?.url || ""}
        alt={value?.alt || ""}
        className="rounded-lg my-4 max-w-full h-auto"
      />
    ),
  },
  block: {
    h1: ({ children }: { children?: React.ReactNode }) => (
      <h1 className="text-3xl font-bold my-4">{children}</h1>
    ),
    h2: ({ children }: { children?: React.ReactNode }) => (
      <h2 className="text-2xl font-bold my-3">{children}</h2>
    ),
    h3: ({ children }: { children?: React.ReactNode }) => (
      <h3 className="text-xl font-bold my-2">{children}</h3>
    ),
    normal: ({ children }: { children?: React.ReactNode }) => (
      <p className="my-2 leading-relaxed">{children}</p>
    ),
    blockquote: ({ children }: { children?: React.ReactNode }) => (
      <blockquote className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: { children?: React.ReactNode }) => (
      <ul className="list-disc pl-6 my-4 space-y-2">{children}</ul>
    ),
    number: ({ children }: { children?: React.ReactNode }) => (
      <ol className="list-decimal pl-6 my-4 space-y-2">{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }: { children?: React.ReactNode }) => <li>{children}</li>,
    number: ({ children }: { children?: React.ReactNode }) => <li>{children}</li>,
  },
  marks: {
    link: ({ value, children }: { value?: { href?: string }; children?: React.ReactNode }) => {
      const href = isSafeUrl(value?.href) ? value?.href : undefined
      return href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          {children}
        </a>
      ) : (
        <span>{children}</span>
      )
    },
    em: ({ children }: { children?: React.ReactNode }) => <em className="italic">{children}</em>,
    strong: ({ children }: { children?: React.ReactNode }) => <strong className="font-bold">{children}</strong>,
  },
}

export function PolicyModal({ isOpen, onClose, title, content }: PolicyModalProps) {
  if (!isOpen) return null

  let parsedContent: any[] | string | null | undefined = content
  if (typeof content === "string" && content.trim().startsWith("[")) {
    try {
      const parsed = JSON.parse(content)
      if (Array.isArray(parsed)) {
        parsedContent = parsed
      }
    } catch {
      parsedContent = content
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="bg-background border border-border rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 z-10 bg-background">
              <h2 className="text-2xl font-bold text-foreground">{title}</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 text-foreground prose prose-sm dark:prose-invert max-w-none">
              {Array.isArray(parsedContent) && parsedContent.length > 0 ? (
                <PortableText
                  value={sanitizePortableText(parsedContent)}
                  components={portableTextComponents}
                />
              ) : typeof parsedContent === "string" && parsedContent.trim() !== "" ? (
                hasHtmlTags(parsedContent) ? (
                  <div
                    className="text-sm leading-relaxed text-foreground space-y-2 [&_div]:leading-relaxed [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_li]:my-1 [&_strong]:font-semibold [&_b]:font-semibold [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs [&_a]:text-primary [&_a]:underline [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mt-4 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:mt-3 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-2"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(parsedContent) }}
                  />
                ) : (
                  <div className="whitespace-pre-line leading-relaxed text-sm">
                    {parsedContent}
                  </div>
                )
              ) : (
                <p className="text-muted-foreground">No content available for this policy.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
