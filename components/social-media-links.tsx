"use client"

import type React from "react"

import Link from "next/link"
import { Facebook, Instagram } from "lucide-react"

interface SocialLink {
  name: string
  url: string
  icon: React.ReactNode
  ariaLabel: string
}

interface SocialMediaLinksProps {
  links?: SocialLink[]
  variant?: "light" | "dark"
  className?: string
}

const defaultSocialLinks: SocialLink[] = [
  {
    name: "Facebook",
    url: "https://facebook.com/lagorithreads",
    icon: <Facebook className="w-5 h-5" />,
    ariaLabel: "Follow us on Facebook",
  },
  {
    name: "Instagram",
    url: "https://instagram.com/lagorithreads",
    icon: <Instagram className="w-5 h-5" />,
    ariaLabel: "Follow us on Instagram",
  },
]

export function SocialMediaLinks({
  links = defaultSocialLinks,
  variant = "light",
  className = "",
}: SocialMediaLinksProps) {
  const textColor =
    variant === "light"
      ? "text-primary-foreground/60 hover:text-primary-foreground"
      : "text-foreground/60 hover:text-foreground"

  return (
    <div className={`flex gap-4 ${className}`}>
      {links.map((link) => (
        <Link
          key={link.name}
          href={link.url}
          aria-label={link.ariaLabel}
          target="_blank"
          rel="noopener noreferrer"
          className={`${textColor} transition-colors`}
        >
          {link.icon}
        </Link>
      ))}
    </div>
  )
}
