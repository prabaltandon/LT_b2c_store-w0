"use client"

import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { ProductCard } from "@/components/product-card"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useState } from "react"
import { ContactModal } from "@/components/contact-modal"

export default function ClientHomePage() {
  const [contactOpen, setContactOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="relative min-h-[60vh] md:min-h-[80vh] lg:h-screen flex items-center justify-center pt-16">
        <div className="absolute inset-0 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-px bg-border/20">
          <div className="relative h-full min-h-[60vh] md:min-h-0 overflow-hidden">
            <Image
              src="/minimalist-fashion-editorial-woman.jpg"
              alt="Editorial"
              fill
              className="object-cover opacity-90"
            />
          </div>
          <div className="relative h-full overflow-hidden hidden sm:block">
            <Image src="/sustainable-textile-close-up.jpg" alt="Fabric" fill className="object-cover opacity-80" />
          </div>
          <div className="relative h-full overflow-hidden hidden md:block">
            <Image
              src="/minimalist-fashion-editorial-man.jpg"
              alt="Editorial"
              fill
              className="object-cover opacity-90"
            />
          </div>
        </div>

        <div className="relative z-10 text-center space-y-6 md:space-y-8 px-4 max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-8xl font-serif tracking-tight text-balance leading-tight">
            Natural comfort meets refined design.
          </h1>
          <p className="text-base md:text-lg lg:text-xl text-muted-foreground max-w-xl mx-auto text-pretty px-4">
            Thoughtfully crafted essentials designed for the modern lifestyle. Sustainable by nature, comfortable by
            design.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 md:gap-4 px-4">
            <Link href="/shop/women">
              <Button
                size="lg"
                className="rounded-full px-8 h-12 w-full sm:w-auto bg-primary text-primary-foreground hover:opacity-90"
              >
                Shop Women
              </Button>
            </Link>
            <Link href="/shop/men">
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-8 h-12 w-full sm:w-auto bg-background/50 backdrop-blur"
              >
                Shop Men
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 md:mb-12 gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-serif">New Arrivals</h2>
            <p className="text-sm md:text-base text-muted-foreground">The latest from our sustainable collections.</p>
          </div>
          <Button variant="link" className="text-primary font-medium self-start sm:self-auto">
            View All
          </Button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          <ProductCard
            name="The Organic Cotton Tee"
            price={3750}
            category="Essentials"
            image="/plain-white-organic-tee-woman.jpg"
          />
          <ProductCard
            name="Relaxed Wool Knit"
            price={10375}
            category="Knitwear"
            image="/charcoal-wool-sweater-man.jpg"
          />
          <ProductCard name="Recycled Linen Pant" price={7875} category="Bottoms" image="/beige-linen-trousers.jpg" />
          <ProductCard
            name="Sustainable Canvas Tote"
            price={2900}
            category="Accessories"
            image="/minimalist-canvas-bag.jpg"
          />
        </div>
      </section>

      {/* Philosophy Section - Inspired by the provided image/Allbirds */}
      <section className="bg-secondary py-16 md:py-24 overflow-hidden">
        <div className="container mx-auto px-4 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="space-y-6 md:space-y-8 order-2 md:order-1">
            <span className="text-xs uppercase tracking-[0.2em] font-medium text-muted-foreground">Our Philosophy</span>
            <h2 className="text-3xl md:text-6xl font-serif leading-tight">Materials that matter. Design that lasts.</h2>
            <div className="space-y-4 md:space-y-6 text-base md:text-lg text-muted-foreground">
              <p>
                We believe that the clothes we wear should be as kind to the planet as they are to our skin. That&apos;s
                why we source only the finest natural and recycled materials.
              </p>
              <p>
                From organic cotton to carbon-neutral wool, every fiber is selected for its quality, durability, and
                environmental impact.
              </p>
            </div>
            <Button
              variant="outline"
              className="w-full sm:w-auto rounded-full px-8 border-primary text-primary hover:bg-primary hover:text-white transition-all bg-transparent"
            >
              Our Journey
            </Button>
          </div>
          <div className="relative aspect-square order-1 md:order-2">
            <Image
              src="/sustainable-fashion-workshop.jpg"
              alt="Process"
              fill
              className="object-cover rounded-2xl grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>
        </div>
      </section>

      {/* Categories - Functional like Amazon/ASOS */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] group overflow-hidden rounded-2xl cursor-pointer">
            <Image
              src="/summer-collection-editorial-woman.jpg"
              alt="Summer"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
            <div className="absolute bottom-6 left-6 md:bottom-12 md:left-12 text-white">
              <h3 className="text-2xl md:text-4xl font-serif mb-3 md:mb-4">Summer Edit</h3>
              <Button variant="secondary" className="rounded-full h-10 md:h-12 px-6">
                Shop Now
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] sm:aspect-[16/9] group overflow-hidden rounded-2xl cursor-pointer">
            <Image
              src="/activewear-editorial-man.jpg"
              alt="Active"
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors" />
            <div className="absolute bottom-6 left-6 md:bottom-12 md:left-12 text-white">
              <h3 className="text-2xl md:text-4xl font-serif mb-3 md:mb-4">The Active Series</h3>
              <Button variant="secondary" className="rounded-full h-10 md:h-12 px-6">
                Shop Now
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer - Professional & Detailed */}
      <footer className="bg-primary text-primary-foreground py-16 md:py-20">
        <div className="container mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12">
          <div className="space-y-6">
            <h3 className="text-2xl font-serif tracking-tighter">Lagorithreads</h3>
            <p className="text-primary-foreground/60 text-sm leading-relaxed max-w-xs">
              Pioneering sustainable fashion through minimalist design and ethical craftsmanship.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="text-sm font-medium uppercase tracking-widest">Shop</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li>
                <Link href="#" className="hover:text-primary-foreground transition-colors">
                  Women&apos;s New Arrivals
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary-foreground transition-colors">
                  Men&apos;s New Arrivals
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary-foreground transition-colors">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary-foreground transition-colors">
                  Sustainability
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="text-sm font-medium uppercase tracking-widest">Help</h4>
            <ul className="space-y-4 text-sm text-primary-foreground/60">
              <li>
                <Link href="#" className="hover:text-primary-foreground transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-primary-foreground transition-colors">
                  Returns & Exchanges
                </Link>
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
            <Link href="#" className="hover:text-primary-foreground/60">
              Privacy Policy
            </Link>
            <Link href="#" className="hover:text-primary-foreground/60">
              Terms of Service
            </Link>
          </div>
        </div>
      </footer>

      {/* ContactModal Component */}
      <ContactModal open={contactOpen} onOpenChange={setContactOpen} />
    </div>
  )
}
