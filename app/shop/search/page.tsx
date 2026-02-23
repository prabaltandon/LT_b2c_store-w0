import type { Metadata } from "next"
import SearchResultsClient from "./search-results-client"

export const metadata: Metadata = {
  title: "Search Results | Lagorithreads",
  description: "View your search results for sustainable fashion products at Lagorithreads",
}

export default function SearchResultsPage() {
  return <SearchResultsClient />
}
