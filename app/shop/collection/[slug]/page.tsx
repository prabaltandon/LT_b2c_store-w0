import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCollectionBySlug } from "@/lib/sanity-queries"
import CollectionClient from "./collection-client"

interface CollectionPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params
  const collection = await getCollectionBySlug(slug)

  if (!collection) {
    return {
      title: "Collection Not Found",
    }
  }

  return {
    title: `${collection.title} | Lagorithreads`,
    description: collection.description || `Explore ${collection.title} collection`,
  }
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params
  const collection = await getCollectionBySlug(slug)

  if (!collection) {
    notFound()
  }

  return <CollectionClient collection={collection} />
}
