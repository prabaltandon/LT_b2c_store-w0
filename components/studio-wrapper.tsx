"use client"

import { NextStudio } from "next-sanity/studio"
import sanityConfig from "@/sanity.config.ts"

export function StudioWrapper() {
  return <NextStudio config={sanityConfig} />
}
