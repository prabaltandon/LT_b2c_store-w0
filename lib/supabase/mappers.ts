import type {
  CMSCollection,
  CMSOrder,
  CMSOrderItem,
  CMSProduct,
  CMSProductImage,
  CMSProductReview,
  CMSSizeInventory,
  CMSUser,
  CMSUserAddress,
} from '@/lib/cms/types'

export function normalizeImageValue(value: unknown): CMSProductImage | undefined {
  if (!value) return undefined
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return undefined
    return { asset: { _ref: trimmed, url: trimmed } }
  }
  if (typeof value === 'object' && value !== null) {
    const obj = value as {
      asset?: { _ref?: string; url?: string }
      url?: string
      imageUrl?: string
      image_url?: string
      file_url?: string
      photo_url?: string
      publicUrl?: string
      src?: string
      path?: string
      image?: string
    }
    if (obj.asset?.url || obj.asset?._ref) {
      return {
        asset: {
          _ref: obj.asset._ref || obj.asset.url || '',
          url: obj.asset.url || '',
        },
      }
    }
    const candidate =
      obj.url ||
      obj.imageUrl ||
      obj.image_url ||
      obj.file_url ||
      obj.photo_url ||
      obj.publicUrl ||
      obj.src ||
      obj.path ||
      obj.image
    if (typeof candidate === 'string' && candidate.trim() !== '') {
      const trimmed = candidate.trim()
      return { asset: { _ref: trimmed, url: trimmed } }
    }
  }
  return undefined
}

function parseArrayLike(values: unknown): unknown[] {
  if (Array.isArray(values)) return values
  if (typeof values !== 'string') return []

  const trimmed = values.trim()
  if (!trimmed) return []

  // JSON array string e.g. '["https://...","https://..."]'
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed)
      if (Array.isArray(parsed)) return parsed
    } catch {
      // fall through
    }
  }

  // PostgreSQL text[] literal e.g. '{https://...,https://...}'
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed
      .slice(1, -1)
      .split(',')
      .map((s) => s.trim().replace(/^"(.*)"$/, '$1'))
      .filter(Boolean)
  }

  // Comma or newline separated URLs
  if (trimmed.includes(',') || trimmed.includes('\n')) {
    return trimmed
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
  }

  return [trimmed]
}

export function normalizeImagesArray(values: unknown): CMSProductImage[] {
  return parseArrayLike(values)
    .map((item) => normalizeImageValue(item))
    .filter((img): img is CMSProductImage => Boolean(img))
}

function deduplicateImages(images: CMSProductImage[]): CMSProductImage[] {
  const seen = new Set<string>()
  const result: CMSProductImage[] = []

  for (const img of images) {
    const key = img.asset?.url || img.asset?._ref
    if (!key || seen.has(key)) continue
    seen.add(key)
    result.push(img)
  }

  return result
}

export function mapReviewRow(row: any): CMSProductReview {
  let comment = row.comment
  if (typeof comment === 'string' && comment.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(comment)
      if (Array.isArray(parsed)) {
        comment = parsed
      }
    } catch {
      // Keep plain string comment when not valid JSON
    }
  }

  return {
    _key: String(row.id ?? ''),
    rating: Number(row.rating),
    comment,
    customerName: row.customer_name || row.name || 'Verified Customer',
    email: row.email || '',
    createdAt: row.created_at,
  }
}

function parseNumericStock(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined
  const num = Number(value)
  return Number.isFinite(num) ? Math.max(0, Math.floor(num)) : undefined
}

function normalizeSingleSizeCandidate(
  raw: unknown,
  fallbackStock: number | undefined,
  rowInStock: unknown
): CMSSizeInventory[] {
  if (raw === undefined || raw === null) return []

  let parsed: unknown = raw
  if (typeof parsed === 'string') {
    const trimmed = parsed.trim()
    if (!trimmed) return []
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        parsed = JSON.parse(trimmed)
      } catch {
        parsed = parseArrayLike(trimmed)
      }
    } else {
      parsed = parseArrayLike(trimmed)
    }
  }

  const fallbackQty = fallbackStock ?? (rowInStock === false ? 0 : 10)
  const items: CMSSizeInventory[] = []

  if (Array.isArray(parsed)) {
    for (const entry of parsed) {
      if (typeof entry === 'string' || typeof entry === 'number') {
        const size = String(entry).trim()
        if (size) {
          items.push({ size, quantity: fallbackQty })
        }
        continue
      }
      if (entry && typeof entry === 'object') {
        const obj = entry as Record<string, any>
        const size = String(
          obj.size ?? obj.size_name ?? obj.size_label ?? obj.name ?? obj.label ?? obj.option ?? obj.variant ?? ''
        ).trim()
        if (!size) continue

        const itemStock = parseNumericStock(
          obj.quantity ??
            obj.stock ??
            obj.qty ??
            obj.count ??
            obj.available ??
            obj.inventory ??
            obj.stock_quantity ??
            obj.available_quantity
        )
        const itemInStock = obj.in_stock ?? obj.inStock ?? obj.is_available ?? obj.available
        const quantity =
          itemStock !== undefined
            ? itemStock
            : typeof itemInStock === 'boolean'
              ? itemInStock
                ? fallbackStock ?? 10
                : 0
              : fallbackQty

        items.push({
          ...(obj._key ? { _key: String(obj._key) } : obj.id ? { _key: String(obj.id) } : {}),
          size,
          quantity,
        })
      }
    }
    return items
  }

  if (parsed && typeof parsed === 'object') {
    for (const [key, val] of Object.entries(parsed as Record<string, any>)) {
      const size = String(key).trim()
      if (!size) continue
      if (typeof val === 'boolean') {
        items.push({ size, quantity: val ? fallbackStock ?? 10 : 0 })
      } else if (val && typeof val === 'object') {
        const nestedQty = parseNumericStock(
          val.quantity ?? val.stock ?? val.qty ?? val.count ?? val.available ?? val.stock_quantity
        )
        const nestedInStock = val.in_stock ?? val.inStock ?? val.available
        items.push({
          size,
          quantity:
            nestedQty !== undefined
              ? nestedQty
              : typeof nestedInStock === 'boolean'
                ? nestedInStock
                  ? fallbackStock ?? 10
                  : 0
                : fallbackQty,
        })
      } else {
        items.push({ size, quantity: parseNumericStock(val) ?? 0 })
      }
    }
  }

  return items
}

export function normalizeSizeInventory(row: any, extraSizeRows: any[] = []): CMSSizeInventory[] {
  const rowStock = parseNumericStock(
    row.stock ??
      row.quantity ??
      row.stock_quantity ??
      row.inventory_count ??
      row.available_quantity ??
      row.qty
  )
  const rowInStock = row.in_stock ?? row.inStock ?? row.is_in_stock ?? row.is_available ?? row.available

  const candidates: unknown[] = [
    ...(Array.isArray(extraSizeRows) && extraSizeRows.length > 0 ? [extraSizeRows] : []),
    row.size_inventory,
    row.sizeInventory,
    row.stock_by_size,
    row.size_stock,
    row.inventory,
    row.variants,
    row.sizes,
  ]

  for (const candidate of candidates) {
    const normalized = normalizeSingleSizeCandidate(candidate, rowStock, rowInStock)
    if (normalized.length > 0) {
      return normalized
    }
  }

  if ((rowStock !== undefined && rowStock > 0) || rowInStock === true) {
    return [{ size: 'Standard', quantity: rowStock && rowStock > 0 ? rowStock : 10 }]
  }

  return []
}

export function mapProductRow(
  row: any,
  reviews: any[] = [],
  extraGalleryRows: any[] = [],
  extraSizeRows: any[] = []
): CMSProduct {
  const primaryImage = normalizeImageValue(
    row.image_url ?? row.image ?? row.primary_image ?? row.thumbnail_url
  )
  const galleryImages = normalizeImagesArray(
    row.images ??
      row.gallery ??
      row.gallery_images ??
      row.image_urls ??
      row.extra_images ??
      row.secondary_images ??
      row.photos ??
      row.media
  )
  const relationalImages = normalizeImagesArray(extraGalleryRows)
  const mergedImages = deduplicateImages([
    ...(primaryImage ? [primaryImage] : []),
    ...galleryImages,
    ...relationalImages,
  ])
  const resolvedPrimaryImage = primaryImage || mergedImages[0]

  return {
    _id: row.id,
    _type: 'product',
    id: row.external_id || row.id,
    name: row.name,
    slug: { current: row.slug },
    price: Number(row.price),
    color: row.color || '',
    category: row.category || '',
    gender: row.gender || undefined,
    featured: Boolean(row.featured),
    image: resolvedPrimaryImage,
    images: mergedImages,
    fallbackImage: row.fallback_image || undefined,
    productDescription: row.product_description ?? undefined,
    designDescription: row.design_description ?? undefined,
    fabricQuality: row.fabric_quality ?? undefined,
    whyYouWillLoveIt: row.why_you_will_love_it ?? undefined,
    stylingSuggestions: row.styling_suggestions ?? undefined,
    sizeGuide: row.size_guide ?? undefined,
    washCare: row.wash_care ?? undefined,
    perfectFor: row.perfect_for ?? undefined,
    materials: Array.isArray(row.materials) ? row.materials : [],
    sizeInventory: normalizeSizeInventory(row, extraSizeRows),
    amazonLink: row.amazon_link || undefined,
    reviews: reviews.map(mapReviewRow),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapCollectionRow(row: any, products: CMSProduct[] = []): CMSCollection {
  return {
    _id: row.id,
    _type: 'collection',
    name: row.name,
    title: row.title || row.name,
    slug: { current: row.slug },
    description: row.description || undefined,
    image: normalizeImageValue(row.image_url ?? row.image),
    fallbackImage: row.fallback_image || undefined,
    products,
    createdAt: row.created_at,
  }
}

export function mapAddressRow(row: any): CMSUserAddress {
  return {
    _key: row.address_key || row.id,
    label: row.label || 'Other',
    street: row.street || row.address || row.address_line1 || '',
    address: row.street || row.address || row.address_line1 || '',
    city: row.city || '',
    state: row.state || '',
    postalCode: row.postal_code || row.pincode || row.postalCode || '',
    country: row.country || 'India',
    isDefault: Boolean(row.is_default ?? row.isDefault),
  }
}

export function mapUserRow(row: any, addresses: any[] = [], wishlist: string[] = []): CMSUser {
  return {
    _id: row.id,
    _type: 'user',
    clerkId: row.clerk_id,
    email: row.email,
    firstName: row.first_name || undefined,
    lastName: row.last_name || undefined,
    fullName: row.full_name || undefined,
    imageUrl: row.image_url || undefined,
    phone: row.phone || undefined,
    addresses: addresses.map(mapAddressRow),
    wishlist,
    savedCart: Array.isArray(row.saved_cart) ? row.saved_cart : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapOrderItemRow(row: any): CMSOrderItem {
  return {
    productId: row.product_id,
    productName: row.product_name,
    productSku: row.product_sku || undefined,
    quantity: Number(row.quantity),
    size: row.size,
    color: row.color || '',
    price: Number(row.price),
  }
}

export function mapOrderRow(row: any, items: any[] = []): CMSOrder {
  return {
    _id: row.id,
    _type: 'order',
    orderNumber: row.order_number,
    clerkId: row.clerk_id || row.user_id || '',
    status: row.status,
    items: items.map(mapOrderItemRow),
    customerName: row.customer_name || '',
    customerEmail: row.customer_email || '',
    phone: row.phone || '',
    shippingAddress: row.shipping_address || {
      city: '',
      state: '',
      country: 'India',
    },
    billingAddress: row.billing_address || undefined,
    totalAmount: Number(row.total_amount),
    taxAmount: row.tax_amount != null ? Number(row.tax_amount) : undefined,
    shippingCharge: row.shipping_charge != null ? Number(row.shipping_charge) : undefined,
    subtotal: row.subtotal != null ? Number(row.subtotal) : undefined,
    payment: row.payment || { status: 'pending' },
    shipping: row.shipping || undefined,
    notes: row.notes || undefined,
    zohoInvoiceId: row.zoho_invoice_id || undefined,
    zohoInvoiceNumber: row.zoho_invoice_number || undefined,
    zohoInvoiceUrl: row.zoho_invoice_url || undefined,
    invoiceShareLink: row.invoice_share_link || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}
