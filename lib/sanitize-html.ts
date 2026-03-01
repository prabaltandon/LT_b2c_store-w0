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
