"use client"

interface BrandLogoProps {
  imageUrl?: string
  altText?: string
}

export function BrandLogo({ imageUrl, altText = "Lagorith Reads" }: BrandLogoProps) {
  // Fallback hardcoded SVG icon if no logo image is configured
  if (!imageUrl) {
    return (
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-foreground"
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
    )
  }

  // Display configured brand logo image
  return (
    <img
      src={imageUrl || "/placeholder.svg"}
      alt={altText}
      width={40}
      height={40}
      className="rounded-lg object-cover"
    />
  )
}
