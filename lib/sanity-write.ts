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

// Helper function to check if a value is empty
function isEmpty(value: string | undefined): boolean {
  return !value || value.trim() === ''
}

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
    // Preserve existing data if incoming data is empty (from Clerk sync)
    // This prevents overwriting user-provided data with empty values from Clerk
    const updateData = {
      email,
      firstName: isEmpty(firstName) ? existingUser.firstName : firstName,
      lastName: isEmpty(lastName) ? existingUser.lastName : lastName,
      fullName: isEmpty(fullName) ? existingUser.fullName : fullName,
      imageUrl: isEmpty(imageUrl) ? existingUser.imageUrl : imageUrl,
      phone: isEmpty(phone) ? existingUser.phone : phone,
      updatedAt: now,
    }
    
    // Update existing user
    await sanityWriteClient
      .patch(existingUser._id)
      .set(updateData)
      .commit()
    
    // Return the existing user with updated fields
    return {
      _id: existingUser._id,
      clerkId,
      ...updateData,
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
