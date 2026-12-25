'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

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

export function SearchBar() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const debounceTimer = useRef<NodeJS.Timeout | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const closeSearch = () => {
    setIsOpen(false)
    setQuery('')
    setIsLoading(false)
    setResults([])
  }

  // Debounced search
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }

    if (query.trim().length < 2) {
      setResults([])
      return
    }

    setIsLoading(true)
    debounceTimer.current = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
        const data = await response.json()
        setResults(data.results || [])
      } catch (error) {
        console.error('Search error:', error)
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }, 500) // Debounce delay

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
    }
  }, [query])

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  // Close search on backdrop click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        closeSearch()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isOpen])

  const handleViewAll = () => {
    if (query.trim().length >= 2) {
      router.push(`/shop/search?q=${encodeURIComponent(query)}`)
      closeSearch()
    }
  }

  return (
    <>
      {/* Search Icon Button */}
      <button
        className="p-2 hover:bg-secondary rounded-full transition-colors"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Search"
      >
        <Search className="w-5 h-5" />
      </button>

      {/* Search Dropdown */}
      {isOpen && (
        <div className="fixed inset-0 z-50">
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={closeSearch} />

          {/* Search Panel - Slides in from right */}
          <div
            ref={panelRef}
            className="absolute top-16 right-0 w-full md:w-96 bg-background border-l border-border shadow-lg animate-in slide-in-from-right duration-300 z-50 max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <div className="p-4 space-y-4">
              {/* Search Input */}
              <div className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg bg-secondary">
                <Search className="w-4 h-4 text-muted-foreground" />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search products..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent outline-none text-sm"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    className="p-1 hover:bg-background rounded transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Results */}
              {isLoading && (
                <div className="flex justify-center py-8">
                  <div className="text-sm text-muted-foreground">Searching...</div>
                </div>
              )}

              {query.trim().length > 0 && query.trim().length < 2 && !isLoading && (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">
                    Enter at least 2 characters to search
                  </p>
                </div>
              )}

              {query.trim().length >= 2 && results.length === 0 && !isLoading && (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No products found</p>
                </div>
              )}

              {results.length > 0 && (
                <>
                  <div className="space-y-2">
                    {results.slice(0, 5).map((result) => (
                      <Link
                        key={result._id}
                        href={`/shop/${result.gender || 'women'}/${result.slug?.current || result._id}`}
                        onClick={closeSearch}
                        className="flex gap-3 p-3 rounded-lg hover:bg-secondary transition-colors group"
                      >
                        {/* Product Image */}
                        <div className="relative w-12 h-12 flex-shrink-0">
                          {result.image?.asset?.url ? (
                            <Image
                              src={result.image.asset.url || "/placeholder.svg"}
                              alt={result.name}
                              fill
                              className="object-cover rounded"
                            />
                          ) : (
                            <div className="w-full h-full bg-muted rounded flex items-center justify-center">
                              <span className="text-xs text-muted-foreground">No image</span>
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                            {result.name}
                          </h3>
                          {result.color && (
                            <p className="text-xs text-muted-foreground">{result.color}</p>
                          )}
                          {result.price && (
                            <p className="text-xs text-muted-foreground">₹{result.price.toLocaleString('en-IN')}</p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>

                  {results.length > 5 && (
                    <button
                      onClick={handleViewAll}
                      className="w-full py-2 text-center text-sm font-medium text-primary hover:bg-secondary rounded-lg transition-colors"
                    >
                      View all {results.length} results
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
