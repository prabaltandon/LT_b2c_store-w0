"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { ContactModal } from "@/components/contact-modal"
import { SocialMediaLinks } from "@/components/social-media-links"
import { PolicyModal } from "@/components/policy-modal"
import { getPolicies } from "@/lib/sanity-queries"
import type { SanityPolicy } from "@/lib/sanity-queries"

export function Footer() {
  const [contactOpen, setContactOpen] = useState(false)
  const [policies, setPolicies] = useState<SanityPolicy | null>(null)
  const [selectedPolicy, setSelectedPolicy] = useState<{
    type: "refundPolicy" | "shippingPolicy" | "privacyPolicy" | "termsOfService"
    title: string
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  // Hydration boundary - only fetch on client after mount
  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    console.log("[v0] Footer useEffect mounted - starting policy fetch")
    let isMounted = true

    const fetchPolicies = async () => {
      try {
        console.log("[v0] Footer fetchPolicies called - attempting to fetch data")
        setLoading(true)
        const data = await getPolicies()
        
        if (isMounted) {
          console.log("[v0] Footer received policy data:", data)
          setPolicies(data)
          if (!data) {
            console.warn("[v0] No policies found in Sanity")
            setError("No policies found")
          }
        }
      } catch (err) {
        console.error("[v0] Footer Error fetching policies:", err)
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to fetch policies")
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchPolicies()

    return () => {
      isMounted = false
    }
  }, [mounted])

  const policyContent =
    selectedPolicy && policies ? policies[selectedPolicy.type] : null

  console.log("[v0] Footer rendered - policies:", policies, "selectedPolicy:", selectedPolicy)

  return (
    <>
      <footer className="bg-primary text-primary-foreground py-16 md:py-20">
        <div className="container mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12">
          <div className="space-y-6">
            <h3 className="text-2xl font-serif tracking-tighter">Lagorithreads</h3>
            <p className="text-primary-foreground/60 text-sm leading-relaxed max-w-xs">
              Pioneering sustainable fashion through minimalist design and ethical craftsmanship.
            </p>
            <SocialMediaLinks variant="light" />
          </div>
          <div className="space-y-6">
            <h4 className="text-sm font-medium uppercase tracking-widest">Sitemap</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li>
                <Link href="/" className="hover:text-primary-foreground transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop/new" className="hover:text-primary-foreground transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/shop/women" className="hover:text-primary-foreground transition-colors">
                  Women
                </Link>
              </li>
              <li>
                <Link href="/shop/men" className="hover:text-primary-foreground transition-colors">
                  Men
                </Link>
              </li>
              <li>
                <Link href="/shop/kids" className="hover:text-primary-foreground transition-colors">
                  Kids
                </Link>
              </li>
              <li>
                <Link href="/shop/featured" className="hover:text-primary-foreground transition-colors">
                  Featured
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="text-sm font-medium uppercase tracking-widest">Help</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li>
                <button
                  onClick={() => {
                    console.log("[v0] Refund Policy clicked")
                    setSelectedPolicy({
                      type: "refundPolicy",
                      title: "Refund Policy",
                    })
                  }}
                  className="hover:text-primary-foreground transition-colors text-left"
                >
                  Refund Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    console.log("[v0] Shipping Policy clicked")
                    setSelectedPolicy({
                      type: "shippingPolicy",
                      title: "Shipping Policy",
                    })
                  }}
                  className="hover:text-primary-foreground transition-colors text-left"
                >
                  Shipping Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    console.log("[v0] Privacy Policy clicked")
                    setSelectedPolicy({
                      type: "privacyPolicy",
                      title: "Privacy Policy",
                    })
                  }}
                  className="hover:text-primary-foreground transition-colors text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    console.log("[v0] Terms of Service clicked")
                    setSelectedPolicy({
                      type: "termsOfService",
                      title: "Terms of Service",
                    })
                  }}
                  className="hover:text-primary-foreground transition-colors text-left"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <Link href="#" className="hover:text-primary-foreground transition-colors">
                  Size Guide
                </Link>
              </li>
              <li>
                <button
                  onClick={() => setContactOpen(true)}
                  className="hover:text-primary-foreground transition-colors text-left"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="text-sm font-medium uppercase tracking-widest">Join Us</h4>
            <p className="text-sm text-primary-foreground/60">Subscribe for early access and sustainability updates.</p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Email address"
                className="bg-transparent border-b border-primary-foreground/30 py-2 text-sm focus:border-primary-foreground outline-none flex-grow"
              />
              <Button variant="ghost" size="sm" className="hover:bg-primary-foreground/10">
                Sign Up
              </Button>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-20 pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-primary-foreground/40">
          <p>© 2025 Lagorithreads. All rights reserved.</p>
          <div className="flex gap-8">
            <button
              onClick={() => {
                console.log("[v0] Footer Privacy Policy clicked")
                setSelectedPolicy({
                  type: "privacyPolicy",
                  title: "Privacy Policy",
                })
              }}
              className="hover:text-primary-foreground/60 transition-colors"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => {
                console.log("[v0] Footer Terms of Service clicked")
                setSelectedPolicy({
                  type: "termsOfService",
                  title: "Terms of Service",
                })
              }}
              className="hover:text-primary-foreground/60 transition-colors"
            >
              Terms of Service
            </button>
          </div>
        </div>
      </footer>

      <ContactModal open={contactOpen} onOpenChange={setContactOpen} />
      {selectedPolicy && (
        <PolicyModal
          isOpen={!!selectedPolicy}
          onClose={() => setSelectedPolicy(null)}
          title={selectedPolicy.title}
          content={policyContent}
        />
      )}
    </>
  )
}
