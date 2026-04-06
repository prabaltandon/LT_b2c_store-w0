import imageUrlBuilder from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url/lib/types/types'
import { cmsReadClient } from './cms/config/client'

const imageBuilder = imageUrlBuilder(cmsReadClient)

/**
 * Get optimized image URL with fallback to public images
 * @param sanityImage - Sanity image object
 * @param fallbackPath - Fallback path to public image
 * @param width - Optional width for image optimization
 * @param height - Optional height for image optimization
 * @returns Image URL
 */
export function getOptimizedImageUrl(
  sanityImage?: SanityImageSource,
  fallbackPath?: string,
  width?: number,
  height?: number,
): string {
  try {
    // If we have a Sanity image, use it with optimization
    if (sanityImage) {
      let imageUrl = imageBuilder.image(sanityImage).auto('format').fit('max')

      if (width && height) {
        imageUrl = imageUrl.width(width).height(height)
      } else if (width) {
        imageUrl = imageUrl.width(width)
      } else if (height) {
        imageUrl = imageUrl.height(height)
      }

      return imageUrl.url()
    }
  } catch (error) {
    console.warn('[Image Utils] Error processing Sanity image, using fallback:', error)
  }

  // Fall back to public image path
  if (fallbackPath) {
    return fallbackPath
  }

  // Ultimate fallback to placeholder
  return '/diverse-products-still-life.png'
}
