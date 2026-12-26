"use client"

import Image from "next/image"

interface BrandLogoProps {
  imageUrl?: string | null
  altText?: string
}

export function BrandLogo({ imageUrl, altText = "LagoRithreads" }: BrandLogoProps) {
  // Fallback SVG monogram if no logo image is configured
  if (!imageUrl) {
    return (
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-foreground"
        aria-hidden="true"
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

  const isGif = Boolean(imageUrl.split("?")[0].toLowerCase().endsWith(".gif"))

  return (
    <Image
      src={imageUrl}
      alt={altText}
      width={120}
      height={40}
      unoptimized={isGif}
      priority
      loading="eager"
      className="h-9 w-auto max-w-[140px] rounded-md object-contain"
    />
  )
}
