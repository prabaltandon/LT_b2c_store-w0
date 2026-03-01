import { createClient } from "next-sanity"
import { projectId, dataset, apiVersion } from "../sanity/env"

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
    await sanityWriteClient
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
    
    // Return the existing user with updated fields
    return {
      _id: existingUser._id,
      clerkId,
      email,
      firstName,
      lastName,
      fullName,
      imageUrl,
      phone,
      updatedAt: now,
    }
  } else {
    // Create new user
    const newUser = await sanityWriteClient.create({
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
    
    return newUser
  }
}

// Get user from Sanity by Clerk ID
export async function getUserByClerkId(clerkId: string) {
  try {
    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]`,
      { clerkId }
    )
    return user
  } catch (error) {
    console.error('[v0] Error fetching user from Sanity:', error)
    return null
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
