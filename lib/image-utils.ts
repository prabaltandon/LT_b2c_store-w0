export type ImageSource =
  | string
  | {
      asset?: {
        _ref?: string
        url?: string
      }
      url?: string
    }
  | null
  | undefined

/**
 * Resolve an image URL from a direct URL string, normalized asset object, or fallback path.
 */
export function getOptimizedImageUrl(
  image?: ImageSource,
  fallbackPath?: string,
  _width?: number,
  _height?: number,
): string {
  if (typeof image === 'string' && image.trim() !== '') {
    return image.trim()
  }

  if (image && typeof image === 'object') {
    if (image.asset?.url && image.asset.url.trim() !== '') {
      return image.asset.url.trim()
    }
    if (image.url && image.url.trim() !== '') {
      return image.url.trim()
    }
    if (image.asset?._ref && /^(https?:\/\/|\/)/.test(image.asset._ref)) {
      return image.asset._ref
    }
  }

  if (fallbackPath && fallbackPath.trim() !== '') {
    return fallbackPath.trim()
  }

  return '/diverse-products-still-life.png'
}
