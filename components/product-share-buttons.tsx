"use client"

import type React from "react"

import { Facebook, Instagram, MessageCircle, Twitter } from "lucide-react"

interface SharePlatform {
  name: string
  icon: React.ReactNode
  getShareUrl: (productUrl: string, productName: string) => string
  color: string
}

interface ProductShareButtonsProps {
  productName: string
  productUrl: string
}

const sharePlatforms: SharePlatform[] = [
  {
    name: "Facebook",
    icon: <Facebook className="w-5 h-5" />,
    getShareUrl: (url, name) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(name)}`,
    color: "hover:text-blue-600",
  },
  {
    name: "Instagram",
    icon: <Instagram className="w-5 h-5" />,
    getShareUrl: (url, name) => `https://www.instagram.com/?url=${encodeURIComponent(url)}`,
    color: "hover:text-pink-500",
  },
  {
    name: "WhatsApp",
    icon: <MessageCircle className="w-5 h-5" />,
    getShareUrl: (url, name) => `https://wa.me/?text=${encodeURIComponent(`Check out ${name}: ${url}`)}`,
    color: "hover:text-green-500",
  },
  {
    name: "Twitter",
    icon: <Twitter className="w-5 h-5" />,
    getShareUrl: (url, name) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(name)}&url=${encodeURIComponent(url)}`,
    color: "hover:text-blue-400",
  },
]

export function ProductShareButtons({ productName, productUrl }: ProductShareButtonsProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium uppercase tracking-wider mb-3">Share this product</p>
        <div className="flex items-center gap-4">
          {sharePlatforms.map((platform) => (
            <a
              key={platform.name}
              href={platform.getShareUrl(productUrl, productName)}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-muted-foreground transition-colors ${platform.color}`}
              title={`Share on ${platform.name}`}
              aria-label={`Share on ${platform.name}`}
            >
              {platform.icon}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
