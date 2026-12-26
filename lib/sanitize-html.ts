/**
 * Sanitize HTML content to remove script tags and other dangerous elements
 */
export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== 'string') {
    return ''
  }

  // Remove dangerous container tags and their inner content, then any stray opening/closing/void tags
  let sanitized = html
    .replace(
      /<(script|iframe|object|embed|svg|style|form|textarea|select|button|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      ''
    )
    .replace(
      /<\/?(?:script|iframe|object|embed|svg|style|link|meta|form|input|textarea|select|button|base|noscript|template)\b[^>]*>/gi,
      ''
    )

  // Remove inline event handlers and dangerous execution attributes (quoted and unquoted)
  sanitized = sanitized.replace(/\s+(?:on\w+|srcdoc|formaction)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')

  // Neutralize dangerous URI schemes (even with control chars/whitespace)
  sanitized = sanitized.replace(/(?:j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t|v\s*b\s*s\s*c\s*r\s*i\s*p\s*t|d\s*a\s*t\s*a)\s*:/gi, '')

  return sanitized
}

/**
 * Check whether a string appears to contain HTML markup (or WYSIWYG-escaped HTML tags).
 */
export function hasHtmlTags(value: string): boolean {
  if (!value || typeof value !== 'string') return false
  return (
    /<\/?[a-z][\w:-]*(?:\s[^>]*)?>/i.test(value) ||
    /&lt;\/?(?:section|article|div|p|h[1-6]|ul|ol|li|strong|em|b|i|a|blockquote|hr|br)\b/i.test(value)
  )
}

function decodeEscapedRichHtmlIfNeeded(html: string): string {
  if (!/&lt;\/?(?:section|article|div|p|h[1-6]|ul|ol|li|strong|em|b|i|a|blockquote|hr|br)\b/i.test(html)) {
    return html
  }

  return html
    .replace(/<\/div>\s*<div>/gi, '\n')
    .replace(/<\/?div\b[^>]*>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .trim()
}

/**
 * Sanitize rich HTML from the database for safe rendering inside Tailwind prose containers.
 * Preserves semantic bold emphasis while stripping pasted inline styles/classes and unsafe URLs.
 */
export function sanitizeRichHtml(html: string): string {
  if (!html || typeof html !== 'string') {
    return ''
  }

  let cleaned = sanitizeHtml(decodeEscapedRichHtmlIfNeeded(html))

  // Convert leaf bold <span> elements (e.g. from pasted rich text) into <strong> before stripping class/style
  cleaned = cleaned.replace(
    /<span\b([^>]*\b(?:font-bold|font-weight:\s*(?:bold|[6-9]00))\b[^>]*)>((?:(?!<\/?span\b)[\s\S])*?)<\/span>/gi,
    '<strong>$2</strong>'
  )

  // Strip inline style and class attributes so pasted colors/backgrounds inherit app theme
  cleaned = cleaned.replace(/\s+(?:style|class|id)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')

  // Validate href/src attributes using isSafeUrl
  cleaned = cleaned.replace(
    /\s+(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi,
    (_match, attr, dq, sq, uq) => {
      const url = dq ?? sq ?? uq ?? ''
      if (!isSafeUrl(url)) {
        return ''
      }
      const escaped = url.replace(/"/g, '&quot;')
      return ` ${attr.toLowerCase()}="${escaped}"`
    }
  )

  // Clean up leading/trailing/repeated empty spacer divs from WYSIWYG editors
  cleaned = cleaned
    .replace(/^(?:\s*<div>\s*(?:<br\s*\/?>\s*)?<\/div>\s*)+/i, '')
    .replace(/(?:\s*<div>\s*(?:<br\s*\/?>\s*)?<\/div>\s*)+$/i, '')
    .replace(/(?:<div>\s*<br\s*\/?>\s*<\/div>\s*){2,}/gi, '<div><br /></div>')

  return cleaned.trim()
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
