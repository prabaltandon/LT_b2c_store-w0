/**
 * Sanitize HTML content to remove script tags and other dangerous elements
 */
export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== 'string') {
    return ''
  }

  // Remove script tags and their content
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')

  // Remove event handlers
  sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')

  // Remove iframe tags
  sanitized = sanitized.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')

  // Remove object and embed tags
  sanitized = sanitized.replace(/<(object|embed)\b[^>]*>/gi, '')

  return sanitized
}

/**
 * Sanitize portable text block by recursively removing dangerous content
 */
export function sanitizePortableTextBlock(block: any): any {
  if (!block || typeof block !== 'object') {
    return block
  }

  // Sanitize text content in children
  if (Array.isArray(block.children)) {
    return {
      ...block,
      children: block.children
        .map((child: any) => {
          if (typeof child === 'object' && child.text) {
            return {
              ...child,
              text: sanitizeHtml(child.text),
            }
          }
          return child
        })
        .filter((child: any) => {
          // Filter out script-related content
          if (typeof child?.text === 'string') {
            return !/<script/i.test(child.text)
          }
          return true
        }),
    }
  }

  // Handle other block types
  if (block._type === 'block' && block.markDefs) {
    return {
      ...block,
      markDefs: block.markDefs.filter((mark: any) => {
        // Remove dangerous mark definitions
        if (!mark) return false
        // Allow only safe marks like link, em, strong, etc.
        const safeMark = ['link', 'em', 'strong', 'code', 'underline', 'strike-through']
        return safeMark.includes(mark._type)
      }),
    }
  }

  return block
}

/**
 * Sanitize entire portable text array
 */
export function sanitizePortableText(content: any[] | undefined): any[] {
  if (!Array.isArray(content)) {
    return []
  }

  return content
    .map(block => sanitizePortableTextBlock(block))
    .filter(block => {
      // Remove blocks with script content
      if (typeof block === 'object' && block.children) {
        const hasScript = block.children.some((child: any) => 
          typeof child?.text === 'string' && /<script/i.test(child.text)
        )
        return !hasScript
      }
      return true
    })
}

/**
 * Check if content contains potentially dangerous elements
 */
export function containsDangerousContent(html: string): boolean {
  if (!html || typeof html !== 'string') {
    return false
  }

  const dangerousPatterns = [
    /<script/i,
    /on\w+\s*=/i,
    /<iframe/i,
    /<object/i,
    /<embed/i,
  ]

  return dangerousPatterns.some((pattern) => pattern.test(html))
}
