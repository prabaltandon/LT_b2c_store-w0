import { Instagram } from "lucide-react"
import Link from "next/link"
import { PortableText } from "@portabletext/react"
import { getBrandSettings } from "@/lib/sanity-queries"

export default async function ComingSoonPage() {
  const brandSettings = await getBrandSettings()
  const downtimeSettings = brandSettings?.downtime
  const downtimeIcon = downtimeSettings?.downtimeIcon?.asset?.url
  const downtimeDescription = downtimeSettings?.downtimeDescription

  console.log("[v0] Coming Soon Page - Loaded")
  console.log("[v0] Coming Soon Page - downtimeIcon:", downtimeIcon)
  console.log("[v0] Coming Soon Page - downtimeDescription:", downtimeDescription)

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      <div className="flex flex-col items-center text-center max-w-2xl">
        {/* Icon */}
        {downtimeIcon ? (
          <img
            src={downtimeIcon || "/placeholder.svg"}
            alt="Coming Soon"
            className="w-40 h-40 object-contain mb-8"
          />
        ) : (
          <svg
            width="160"
            height="160"
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-foreground mb-8"
          >
            <rect width="40" height="40" rx="8" fill="currentColor" />
            <text
              x="50%"
              y="50%"
              dominantBaseline="middle"
              textAnchor="middle"
              fill="white"
              fontSize="20"
              fontWeight="bold"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              LR
            </text>
          </svg>
        )}

        {/* Description from Sanity */}
        {downtimeDescription ? (
          <div className="prose prose-sm md:prose max-w-2xl text-foreground mb-8 text-balance">
            <PortableText value={downtimeDescription} />
          </div>
        ) : (
          <>
            <h1 className="text-3xl md:text-4xl font-serif font-medium text-foreground mb-4 text-balance">
              Coming Soon
            </h1>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              We are working on something special. Follow us on Instagram for updates and behind-the-scenes
              content.
            </p>
          </>
        )}

        {/* Instagram Link */}
        <Link
          href="https://instagram.com/lagorithreads"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 px-6 py-3 bg-foreground text-background rounded-full font-medium transition-opacity hover:opacity-80"
        >
          <Instagram className="w-5 h-5" />
          <span>Follow us on Instagram</span>
        </Link>
      </div>
    </main>
  )
}
