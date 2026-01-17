import { createClient } from "next-sanity"

const projectId = process.env.LT_PUBLIC_SANITY_PROJECT_ID || process.env.NEXT_PUBLIC_SANITY_PROJECT_ID
const dataset = process.env.LT_PUBLIC_SANITY_DATASET || process.env.NEXT_PUBLIC_SANITY_DATASET
const apiVersion = "2024-01-01"
const token = process.env.SANITY_API_WRITE_TOKEN

if (!projectId || !dataset) {
  console.error("Missing Sanity project configuration")
}

// Write client with token for mutations
export const sanityWriteClient = createClient({
  projectId: projectId || "",
  dataset: dataset || "",
  apiVersion,
  useCdn: false,
  token,
})

// User operations for Clerk sync
export async function createOrUpdateUser(userData: {
  clerkId: string
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  imageUrl?: string
  phone?: string
}) {
  const { clerkId, email, firstName, lastName, fullName, imageUrl, phone } = userData

  // Check if user exists
  const existingUser = await sanityWriteClient.fetch(`*[_type == "user" && clerkId == $clerkId][0]`, { clerkId })

  const now = new Date().toISOString()

  if (existingUser) {
    // Update existing user
    return sanityWriteClient
      .patch(existingUser._id)
      .set({
        email,
        firstName,
        lastName,
        fullName,
        imageUrl,
        phone,
        updatedAt: now,
      })
      .commit()
  } else {
    // Create new user
    return sanityWriteClient.create({
      _type: "user",
      clerkId,
      email,
      firstName,
      lastName,
      fullName,
      imageUrl,
      phone,
      createdAt: now,
      updatedAt: now,
    })
  }
}

export async function deleteUser(clerkId: string) {
  const existingUser = await sanityWriteClient.fetch(`*[_type == "user" && clerkId == $clerkId][0]`, { clerkId })

  if (existingUser) {
    return sanityWriteClient.delete(existingUser._id)
  }
}

export async function getUserByClerkId(clerkId: string) {
  return sanityWriteClient.fetch(`*[_type == "user" && clerkId == $clerkId][0]`, { clerkId })
}
