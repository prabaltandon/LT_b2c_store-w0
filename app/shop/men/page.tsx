import type { Metadata } from "next"
import ClientMenPage from "./ClientMenPage"

export const metadata: Metadata = {
  title: "Men's Sustainable Fashion Collection | Lagorithreads",
  description:
    "Browse Lagorithreads' men's collection featuring sustainable, minimalist essentials. Shop organic cotton tees, linen shirts, wool knits, and more for the modern man.",
  keywords:
    "men's sustainable fashion, organic cotton shirts, eco-friendly mens clothing, minimalist menswear, sustainable workwear",
}

export default function MenPage() {
  return <ClientMenPage />
}
