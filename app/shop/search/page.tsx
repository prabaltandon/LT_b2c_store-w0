import type { Metadata } from "next"
import { Suspense } from 'react'
import SearchResultsClient from "./search-results-client"
import { Spinner } from "@/components/ui/spinner"

export const metadata: Metadata = {
  title: "Search Results | Lagorithreads",
  description: "View your search results for sustainable fashion products at Lagorithreads",
}

function SearchLoadingFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center">
        <Spinner className="w-12 h-12 mx-auto mb-4" />
        <h2 className="text-xl font-semibold">Searching...</h2>
      </div>
    </div>
  )
}

export default function SearchResultsPage() {
  return (
    <Suspense fallback={<SearchLoadingFallback />}>
      <SearchResultsClient />
    </Suspense>
  )
}
