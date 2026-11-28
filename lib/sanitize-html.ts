/**
 * Sanitize HTML content to remove script tags and other dangerous elements
 */
export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== 'string') {
    return ''
  }

  // Remove dangerous tags and their content
  let sanitized = html.replace(/<(script|iframe|object|embed|svg|style|link|meta)\b[\s\S]*?(?:<\/\1>|\/?>)/gi, '')

  // Remove inline event handlers (quoted and unquoted)
  sanitized = sanitized.replace(/\bon\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')

  // Neutralize dangerous URI schemes
  sanitized = sanitized.replace(/\b(javascript|vbscript|data):/gi, '')

  return sanitized
}

/**
 * Validate whether a URL uses a safe scheme for links
 */
export function isSafeUrl(url: string | undefined): boolean {
  if (!url || typeof url !== 'string') {
    return false
  }
  const trimmed = url.trim()
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return !trimmed.startsWith('//')
  }
  try {
    const parsed = new URL(trimmed)
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

/**
 * Sanitize portable text block by recursively removing dangerous content
 */
export function sanitizePortableTextBlock(block: any): any {
  if (!block || typeof block !== 'object') {
    return block
  }

  let sanitizedBlock = { ...block }

  // Sanitize text content in children
  if (Array.isArray(sanitizedBlock.children)) {
    sanitizedBlock = {
      ...sanitizedBlock,
      children: sanitizedBlock.children
        .map((child: any) => {
          if (typeof child === 'object' && child?.text) {
            return {
              ...child,
              text: sanitizeHtml(child.text),
            }
          }
          return child
        })
        .filter((child: any) => {
          if (typeof child?.text === 'string') {
            return !/<script/i.test(child.text)
          }
          return true
        }),
    }
  }

  // Sanitize mark definitions (also runs on blocks that have children!)
  if (sanitizedBlock._type === 'block' && Array.isArray(sanitizedBlock.markDefs)) {
    const safeMark = ['link', 'em', 'strong', 'code', 'underline', 'strike-through']
    sanitizedBlock = {
      ...sanitizedBlock,
      markDefs: sanitizedBlock.markDefs.filter((mark: any) => {
        if (!mark || !safeMark.includes(mark._type)) return false
        if (mark._type === 'link') {
          return isSafeUrl(mark.href)
        }
        return true
      }),
    }
  }

  return sanitizedBlock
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
