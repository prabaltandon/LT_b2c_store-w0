import { Webhook } from "svix"
import { headers } from "next/headers"
import type { WebhookEvent } from "@clerk/nextjs/server"
import { createOrUpdateUser, deleteUser } from "@/lib/sanity-write"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET

  if (!WEBHOOK_SECRET) {
    console.error("Missing CLERK_WEBHOOK_SECRET environment variable")
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 })
  }

  // Get the headers
  const headerPayload = await headers()
  const svix_id = headerPayload.get("svix-id")
  const svix_timestamp = headerPayload.get("svix-timestamp")
  const svix_signature = headerPayload.get("svix-signature")

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 })
  }

  // Get the body
  const payload = await req.json()
  const body = JSON.stringify(payload)

  // Create a new Svix instance with your secret
  const wh = new Webhook(WEBHOOK_SECRET)

  let evt: WebhookEvent

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent
  } catch (err) {
    console.error("Error verifying webhook:", err)
    return NextResponse.json({ error: "Error verifying webhook" }, { status: 400 })
  }

  // Handle the webhook event
  const eventType = evt.type

  try {
    switch (eventType) {
      case "user.created":
      case "user.updated": {
        const { id, email_addresses, first_name, last_name, image_url, phone_numbers } = evt.data

        const primaryEmail = email_addresses?.find((e) => e.id === evt.data.primary_email_address_id)?.email_address
        const primaryPhone = phone_numbers?.find((p) => p.id === evt.data.primary_phone_number_id)?.phone_number

        if (!primaryEmail) {
          console.error("No primary email found for user:", id)
          return NextResponse.json({ error: "No primary email found" }, { status: 400 })
        }

        await createOrUpdateUser({
          clerkId: id,
          email: primaryEmail,
          firstName: first_name || undefined,
          lastName: last_name || undefined,
          fullName: [first_name, last_name].filter(Boolean).join(" ") || undefined,
          imageUrl: image_url || undefined,
          phone: primaryPhone || undefined,
        })

        console.log(`User ${eventType === "user.created" ? "created" : "updated"} in Sanity:`, id)
        break
      }

      case "user.deleted": {
        const { id } = evt.data
        if (id) {
          await deleteUser(id)
          console.log("User deleted from Sanity:", id)
        }
        break
      }

      default:
        console.log("Unhandled webhook event:", eventType)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error processing webhook:", error)
    return NextResponse.json({ error: "Error processing webhook" }, { status: 500 })
  }
}
