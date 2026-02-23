'use client'

import { useSearchParams, useRouter } from 'next/navigation'
import { Suspense, useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ChevronLeft } from 'lucide-react'

interface SearchResult {
  _id: string
  name: string
  color?: string
  category?: string
  gender?: string
  price?: number
  image?: {
    asset?: {
      url?: string
    }
  }
  slug?: {
    current: string
  }
  fallbackImage?: string
}

function SearchResultsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const query = searchParams.get('q') || ''
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(!!query)

  useEffect(() => {
    if (!query || query.length < 5) {
      setResults([])
      setIsLoading(false)
      return
    }

    const fetchResults = async () => {
      try {
        setIsLoading(true)
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        const data = await response.json()
        setResults(data.results || [])
      } catch (error) {
        console.error('Search error:', error)
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchResults()
  }, [query])

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      {/* Breadcrumb & Back Button */}
      <div className="container mx-auto px-4 py-6 md:py-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-foreground">Search Results</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 pb-16 md:pb-24 flex-1">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-serif mb-2">Search Results</h1>
          <p className="text-muted-foreground">
            {query && (
              <>
                Results for "<span className="font-medium text-foreground">{query}</span>"
                {isLoading ? ' - Searching...' : ` - ${results.length} item${results.length !== 1 ? 's' : ''} found`}
              </>
            )}
          </p>
        </div>

        {isLoading && (
          <div className="flex justify-center py-16">
            <div className="text-center">
              <div className="inline-block">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
              <p className="mt-4 text-muted-foreground">Searching...</p>
            </div>
          </div>
        )}

        {!isLoading && results.length === 0 && query && (
          <div className="text-center py-16">
            <p className="text-lg text-muted-foreground mb-4">No products found matching "{query}"</p>
            <Link href="/shop/women" className="text-primary hover:underline">
              Browse all products
            </Link>
          </div>
        )}

        {results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {results.map((product) => (
              <Link
                key={product._id}
                href={`/shop/${product.gender || 'women'}/${product.slug?.current || product._id}`}
                className="group"
              >
                <div className="relative overflow-hidden rounded-lg bg-muted aspect-square mb-3">
                  {product.image?.asset?.url ? (
                    <Image
                      src={product.image.asset.url || "/placeholder.svg"}
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-muted-foreground">No image</span>
                    </div>
                  )}
                </div>
                <h3 className="font-medium text-foreground group-hover:text-primary transition-colors mb-1 line-clamp-2">
                  {product.name}
                </h3>
                {product.color && (
                  <p className="text-sm text-muted-foreground mb-2">{product.color}</p>
                )}
                {product.price && (
                  <p className="text-sm font-semibold text-foreground">${product.price}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={<div>Loading search results...</div>}>
      <SearchResultsContent />
    </Suspense>
  )
}
