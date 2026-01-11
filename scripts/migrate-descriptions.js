import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { createClient } from "@sanity/client"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function loadEnvFile() {
  const envPath = path.resolve(__dirname, "../.env.local")
  const envContent = fs.readFileSync(envPath, "utf-8")
  const env = {}

  envContent.split("\n").forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) return

    const [key, ...valueParts] = trimmed.split("=")
    const value = valueParts.join("=").replace(/^["']|["']$/g, "")
    env[key.trim()] = value
  })

  return env
}

const env = loadEnvFile()

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-01-01",
  token: env.SANITY_API_WRITE_TOKEN,
  useCdn: false,
})

// Function to convert string description to portable text block format
function stringToPortableText(text) {
  if (!text) return []

  // Split by newlines and filter empty lines
  const lines = text.split("\n").filter((line) => line.trim())

  return lines.map((line) => ({
    _type: "block",
    _key: Math.random().toString(36).substr(2, 9),
    style: "normal",
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: Math.random().toString(36).substr(2, 9),
        marks: [],
        text: line.trim(),
      },
    ],
  }))
}

async function migrateDescriptions() {
  try {
    console.log("[v0] Starting description migration...")

    // Fetch all products where description is a string (not an array)
    const products = await client.fetch(`
      *[_type == "product"] {
        _id,
        _rev,
        name,
        description
      }
    `)

    console.log(`[v0] Found ${products.length} products`)

    let migratedCount = 0
    let skippedCount = 0

    for (const product of products) {
      // Check if description is a string (needs migration)
      if (typeof product.description === "string") {
        console.log(`[v0] Migrating product: ${product.name}`)

        const portableText = stringToPortableText(product.description)

        // Update the product with new portable text format
        await client.patch(product._id).set({ description: portableText }).commit()

        migratedCount++
        console.log(`[v0] ✓ Migrated: ${product.name}`)
      } else if (Array.isArray(product.description)) {
        console.log(`[v0] Skipping ${product.name} - already in array format`)
        skippedCount++
      } else {
        console.log(`[v0] Skipping ${product.name} - description is empty or null`)
        skippedCount++
      }
    }

    console.log(`\n[v0] Migration complete!`)
    console.log(`[v0] Migrated: ${migratedCount} products`)
    console.log(`[v0] Skipped: ${skippedCount} products`)
  } catch (error) {
    console.error("[v0] Migration failed:", error)
    process.exit(1)
  }
}

migrateDescriptions()
