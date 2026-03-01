"use client"

import { X } from "lucide-react"
import { PortableText } from "next-sanity"
import React from "react"
import { sanitizeHtml } from "@/lib/sanitize-html"

interface PolicyModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  content?: any[]
}

const portableTextComponents = {
  types: {
    image: ({ value }: { value: any }) => (
      <img
        src={value.asset?.url || ""}
        alt={value.alt || ""}
        className="rounded-lg my-4 max-w-full h-auto"
      />
    ),
  },
  block: {
    h1: ({ children }: { children: React.ReactNode }) => (
      <h1 className="text-3xl font-bold my-4">{children}</h1>
    ),
    h2: ({ children }: { children: React.ReactNode }) => (
      <h2 className="text-2xl font-bold my-3">{children}</h2>
    ),
    h3: ({ children }: { children: React.ReactNode }) => (
      <h3 className="text-xl font-bold my-2">{children}</h3>
    ),
    normal: ({ children }: { children: React.ReactNode }) => (
      <p className="my-2 leading-relaxed">{children}</p>
    ),
    blockquote: ({ children }: { children: React.ReactNode }) => (
      <blockquote className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: { children: React.ReactNode }) => (
      <ul className="list-disc pl-6 my-4 space-y-2">{children}</ul>
    ),
    number: ({ children }: { children: React.ReactNode }) => (
      <ol className="list-decimal pl-6 my-4 space-y-2">{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }: { children: React.ReactNode }) => <li>{children}</li>,
    number: ({ children }: { children: React.ReactNode }) => <li>{children}</li>,
  },
  marks: {
    link: ({ value, children }: { value: { href: string }; children: React.ReactNode }) => (
      <a
        href={value?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:underline"
      >
        {children}
      </a>
    ),
    em: ({ children }: { children: React.ReactNode }) => <em className="italic">{children}</em>,
    strong: ({ children }: { children: React.ReactNode }) => <strong className="font-bold">{children}</strong>,
  },
}

export function PolicyModal({ isOpen, onClose, title, content }: PolicyModalProps) {
  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-50 overflow-y-auto">
        <div className="flex items-center justify-center min-h-screen p-4">
          <div className="bg-background border border-border rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-background">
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
              {content ? (
                <PortableText 
                  value={Array.isArray(content) ? content.map(block => {
                    // Sanitize text content in each block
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
                  }) : content}
                  components={portableTextComponents}
                />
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
