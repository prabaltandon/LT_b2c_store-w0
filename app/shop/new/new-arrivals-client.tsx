"use client"

import type React from "react"
import { useState } from "react"
import { Bell, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function NewArrivalsClient() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setSubmitted(true)
      setTimeout(() => {
        setEmail("")
        setSubmitted(false)
      }, 3000)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-background to-secondary/5 pt-24">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 md:py-24 lg:py-32 flex flex-col items-center justify-center text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 mb-6 md:mb-8">
          <div className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-xs md:text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Something Special is Coming
          </span>
        </div>

        {/* Main Heading */}
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-balance mb-6 md:mb-8 leading-tight">
          Curated Collections Arriving Soon
        </h1>

        {/* Description */}
        <p className="text-lg md:text-xl text-muted-foreground text-balance max-w-2xl mb-8 md:mb-12">
          We're carefully selecting the finest sustainable pieces to bring you the next generation of Lagorithreads
          collections. Be among the first to experience our latest arrivals.
        </p>

        {/* Email Signup Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-md mb-12 md:mb-16">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-4 md:px-6 py-3 md:py-4 bg-white border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            />
            <button
              type="submit"
              className="px-6 md:px-8 py-3 md:py-4 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {submitted ? (
                <>
                  <span className="text-sm">Subscribed!</span>
                </>
              ) : (
                <>
                  <Bell className="w-4 h-4" />
                  <span className="text-sm">Notify Me</span>
                </>
              )}
            </button>
          </div>
          {submitted && <p className="text-sm text-primary mt-3">✓ Thank you for subscribing!</p>}
        </form>

        {/* CTA Section */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/shop/women"
            className="px-6 md:px-8 py-3 md:py-4 border-2 border-foreground text-foreground rounded-lg font-medium hover:bg-foreground hover:text-background transition-all duration-300 flex items-center justify-center gap-2"
          >
            Shop Women's
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/shop/men"
            className="px-6 md:px-8 py-3 md:py-4 border-2 border-foreground text-foreground rounded-lg font-medium hover:bg-foreground hover:text-background transition-all duration-300 flex items-center justify-center gap-2"
          >
            Shop Men's
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {[
            {
              title: "Sustainable First",
              description: "Every piece is carefully sourced with environmental impact in mind.",
            },
            {
              title: "Timeless Design",
              description: "We focus on elevated, minimalist pieces that transcend trends.",
            },
            {
              title: "Quality Crafted",
              description: "Premium materials and impeccable construction for lasting wear.",
            },
          ].map((feature, idx) => (
            <div key={idx} className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <div className="w-6 h-6 rounded-full border-2 border-primary" />
              </div>
              <h3 className="text-lg font-serif mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Section */}
      <div className="container mx-auto px-4 py-16 md:py-24 border-t border-border/30">
        <h2 className="text-2xl md:text-3xl font-serif text-center mb-12">What's Coming</h2>
        <div className="max-w-2xl mx-auto space-y-8">
          {[
            { label: "Q1 2025", title: "Spring Collection", desc: "Light fabrics and fresh designs" },
            { label: "Q2 2025", title: "Summer Essentials", desc: "Breathable and versatile pieces" },
            { label: "Q3 2025", title: "Autumn Layers", desc: "Cozy and sophisticated options" },
          ].map((item, idx) => (
            <div key={idx} className="flex gap-4 md:gap-8">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-primary mb-2" />
                {idx < 2 && <div className="w-0.5 h-16 bg-border/30" />}
              </div>
              <div className="pb-4">
                <p className="text-xs font-medium text-primary uppercase tracking-wider mb-1">{item.label}</p>
                <h3 className="text-lg font-serif mb-1">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
