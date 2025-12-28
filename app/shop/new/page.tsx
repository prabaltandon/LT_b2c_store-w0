import type { Metadata } from "next"

import NewArrivalsClient from "./new-arrivals-client"

export const metadata: Metadata = {
  title: "New Arrivals | Latest Sustainable Fashion | Lagorithreads",
  description:
    "Discover the latest sustainable fashion collections at Lagorithreads. Be first to experience our newest arrivals in eco-friendly clothing for men, women, and kids.",
  keywords:
    "new arrivals, latest fashion, sustainable clothing, new collections, eco-friendly fashion, trending sustainable wear",
}

export default function NewArrivalsPage() {
  return <NewArrivalsClient />
}
