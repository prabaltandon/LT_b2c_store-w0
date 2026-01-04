"use client"

import { useState, useEffect } from "react"
import type { SanityProduct } from "@/lib/sanity-queries"

interface FilterOptions {
  categories: string[]
  colors: string[]
}

export function useProductFilters(gender?: string) {
  const [products, setProducts] = useState<SanityProduct[]>([])
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [colors, setColors] = useState<string[]>([])
  const [selectedColors, setSelectedColors] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError(null)
        const query = gender ? `?gender=${gender}` : ""
        const response = await fetch(`/api/products${query}`)
        if (!response.ok) throw new Error("Failed to fetch products")
        const { products: fetchedProducts, filterOptions } = await response.json()
        setProducts(fetchedProducts || [])
        setCategories(filterOptions.categories || [])
        setColors(filterOptions.colors || [])
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An error occurred"
        console.error("[v0] Error fetching products:", errorMessage)
        setError(errorMessage)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    fetchProducts()
  }, [gender])

  const toggleCategory = (category: string) => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    )
  }

  const toggleColor = (color: string) => {
    setSelectedColors((prev) => (prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]))
  }

  const resetFilters = () => {
    setSelectedCategories([])
    setSelectedColors([])
  }

  return {
    products,
    mobileFiltersOpen,
    setMobileFiltersOpen,
    selectedCategories,
    categories,
    colors,
    selectedColors,
    loading,
    error,
    toggleCategory,
    toggleColor,
    resetFilters,
  }
}
