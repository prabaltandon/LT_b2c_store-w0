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

// Function to parse description array and extract sections
function parseDescriptionArray(descriptionArray) {
  if (!descriptionArray || !Array.isArray(descriptionArray)) {
    return {
      productDescription: [],
      designDescription: [],
      fabricQuality: [],
      whyYouWillLoveIt: [],
      stylingSuggestions: [],
      sizeGuide: [],
      washCare: [],
      perfectFor: [],
    }
  }

  console.log(`[v0] Parsing description array with ${descriptionArray.length} items`)

  // Define section keywords to identify where each section starts
  const sectionKeywords = {
    productDescription: ["product description", "overview", "about", "this product", "description"],
    designDescription: ["design", "design description", "aesthetic", "look"],
    fabricQuality: ["fabric", "quality", "material", "composition", "fabric & quality"],
    whyYouWillLoveIt: ["why you'll love", "why youll love", "benefits", "print & artwork", "print and artwork"],
    stylingSuggestions: ["styling", "style suggestion", "how to wear", "wear"],
    sizeGuide: ["size", "size guide", "sizing", "fit", "measurements"],
    washCare: ["wash", "care", "wash care", "laundry", "cleaning", "maintenance"],
    perfectFor: ["perfect for", "ideal for", "best for", "occasions", "use"],
  }

  const result = {
    productDescription: [],
    designDescription: [],
    fabricQuality: [],
    whyYouWillLoveIt: [],
    stylingSuggestions: [],
    sizeGuide: [],
    washCare: [],
    perfectFor: [],
  }

  let currentSection = "productDescription"
  let currentContent = []

  // Iterate through each item in the description array
  descriptionArray.forEach((item, index) => {
    let text = ""

    // Extract text from portable text block
    if (item._type === "block" && item.children && Array.isArray(item.children)) {
      text = item.children.map((child) => child.text || "").join(" ")
    } else if (typeof item === "string") {
      text = item
    }

    if (!text.trim()) return

    // Check if this line indicates a new section
    const lowerText = text.toLowerCase()
    let newSection = null

    for (const [section, keywords] of Object.entries(sectionKeywords)) {
      if (keywords.some((keyword) => lowerText.includes(keyword))) {
        newSection = section
        break
      }
    }

    // If we found a new section, save current content and switch
    if (newSection && newSection !== currentSection) {
      if (currentContent.length > 0) {
        result[currentSection] = stringToPortableText(currentContent.join("\n"))
      }
      currentSection = newSection
      currentContent = []
      console.log(`[v0] Detected new section: ${currentSection}`)
    }

    currentContent.push(text)
  })

  // Add remaining content
  if (currentContent.length > 0) {
    result[currentSection] = stringToPortableText(currentContent.join("\n"))
  }

  return result
}

async function migrateDescriptions() {
  try {
    console.log("[v0] Starting description mapping migration (v2)...")

    // Fetch all products
    const products = await client.fetch(`
      *[_type == "product"] {
        _id,
        _rev,
        name,
        description,
        productDescription,
        designDescription,
        fabricQuality,
        whyYouWillLoveIt,
        stylingSuggestions,
        sizeGuide,
        washCare,
        perfectFor
      }
    `)

    console.log(`[v0] Found ${products.length} products`)

    let migratedCount = 0
    let skippedCount = 0

    for (const product of products) {
      // Check if description exists and new fields are empty
      if (product.description && Array.isArray(product.description)) {
        // Check if fields already have data
        const hasExistingData =
          product.productDescription?.length > 0 ||
          product.designDescription?.length > 0 ||
          product.fabricQuality?.length > 0 ||
          product.whyYouWillLoveIt?.length > 0 ||
          product.stylingSuggestions?.length > 0 ||
          product.sizeGuide?.length > 0 ||
          product.washCare?.length > 0 ||
          product.perfectFor?.length > 0

        if (!hasExistingData) {
          console.log(`[v0] Migrating product: ${product.name}`)

          // Parse the description array and map to new fields
          const parsedSections = parseDescriptionArray(product.description)

          // If no sections were detected, put all in productDescription
          if (Object.values(parsedSections).every((section) => section.length === 0)) {
            parsedSections.productDescription = stringToPortableText(
              product.description
                .map((item) => {
                  if (item._type === "block" && item.children) {
                    return item.children.map((child) => child.text || "").join(" ")
                  }
                  return typeof item === "string" ? item : ""
                })
                .join("\n"),
            )
          }

          // Update the product with mapped fields
          await client
            .patch(product._id)
            .set({
              productDescription: parsedSections.productDescription,
              designDescription: parsedSections.designDescription,
              fabricQuality: parsedSections.fabricQuality,
              whyYouWillLoveIt: parsedSections.whyYouWillLoveIt,
              stylingSuggestions: parsedSections.stylingSuggestions,
              sizeGuide: parsedSections.sizeGuide,
              washCare: parsedSections.washCare,
              perfectFor: parsedSections.perfectFor,
            })
            .commit()

          migratedCount++
          console.log(`[v0] ✓ Migrated: ${product.name}`)
        } else {
          console.log(`[v0] Skipping ${product.name} - new fields already have data`)
          skippedCount++
        }
      } else {
        console.log(`[v0] Skipping ${product.name} - description is empty or not an array`)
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
