import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { sanityWriteClient } from '@/lib/sanity-write'

interface Address {
  _key: string
  label: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
  isDefault: boolean
}

// GET user addresses
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    console.log('[v0] [ADDRESS-API] GET addresses - userId:', userId)

    if (!userId) {
      console.log('[v0] [ADDRESS-API] No userId provided')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0] { _id, clerkId, addresses }`,
      { clerkId: userId }
    )
    
    console.log('[v0] [ADDRESS-API] User fetched:', {
      found: !!user,
      userId: user?.clerkId,
      documentId: user?._id,
      addressesCount: user?.addresses?.length || 0,
    })
    
    if (user?.addresses) {
      console.log('[v0] [ADDRESS-API] Addresses details:')
      user.addresses.forEach((addr: Address, index: number) => {
        console.log(`  [${index}]: ${addr.label} - ${addr.street}, ${addr.city}, ${addr.state} ${addr.postalCode}`)
      })
    } else {
      console.log('[v0] [ADDRESS-API] No addresses found for user')
    }

    return NextResponse.json({
      addresses: user?.addresses || [],
    })
  } catch (error) {
    console.error('[v0] [ADDRESS-API] Get addresses error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch addresses' },
      { status: 500 }
    )
  }
}

// POST new address
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    console.log('[v0] POST addresses - userId:', userId)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: Address = await request.json()
    console.log('[v0] POST addresses - body:', body)

    // Validate that Home and Office labels can only have one address each
    if (body.label === 'Home' || body.label === 'Office') {
      const existingAddresses = await sanityWriteClient.fetch(
        `*[_type == "user" && clerkId == $clerkId][0].addresses`,
        { clerkId: userId }
      )
      
      const hasDuplicateLabel = existingAddresses?.some((addr: Address) => addr.label === body.label)
      if (hasDuplicateLabel) {
        return NextResponse.json(
          { error: `You already have a ${body.label} address. You can only have one ${body.label} address.` },
          { status: 400 }
        )
      }
    }

    // Generate unique key for address
    const addressKey = `addr_${Date.now()}`

    // First, get the user document ID
    let userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )
    
    console.log('[v0] POST addresses - userDoc:', userDoc)

    // If user doesn't exist, create them first by calling the sync endpoint
    if (!userDoc) {
      console.log('[v0] POST addresses - User not found, attempting to sync user first')
      try {
        // Import and use createOrUpdateUser directly
        const { createOrUpdateUser } = await import('@/lib/sanity-write')
        const { currentUser } = await import('@clerk/nextjs/server')
        
        const clerkUser = await currentUser()
        console.log('[v0] POST addresses - Current user from Clerk:', clerkUser?.id)
        
        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

        // Create user in Sanity
        const createdUser = await createOrUpdateUser({
          clerkId: userId,
          email: clerkUser.emailAddresses[0]?.emailAddress || '',
          firstName: clerkUser.firstName || '',
          lastName: clerkUser.lastName || '',
          fullName: clerkUser.fullName || '',
          imageUrl: clerkUser.imageUrl || '',
          phone: clerkUser.phoneNumbers[0]?.phoneNumber || '',
        })

        console.log('[v0] POST addresses - User created/synced in Sanity:', createdUser._id)
        userDoc = createdUser._id
      } catch (syncError) {
        console.error('[v0] POST addresses - Error syncing user:', syncError)
        return NextResponse.json(
          { error: 'User not found and could not be created. Please refresh and try again.' },
          { status: 404 }
        )
      }
    }

    if (!userDoc) {
      console.error('[v0] User not found for clerkId:', userId)
      return NextResponse.json({ error: 'User not found. Please refresh the page and try again.' }, { status: 404 })
    }

    // Now patch with the document ID
    const user = await sanityWriteClient
      .patch(userDoc)
      .setIfMissing({ addresses: [] })
      .append('addresses', [
        {
          _key: addressKey,
          label: body.label,
          street: body.street,
          city: body.city,
          state: body.state,
          postalCode: body.postalCode,
          country: body.country,
          isDefault: body.isDefault || false,
        },
      ])
      .commit()

    console.log('[v0] POST addresses - success:', user)
    return NextResponse.json({
      success: true,
      address: user.addresses?.[user.addresses.length - 1],
    })
  } catch (error) {
    console.error('[v0] Add address error:', error)
    return NextResponse.json(
      { error: 'Failed to add address', details: String(error) },
      { status: 500 }
    )
  }
}

// DELETE address
export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth()
    const { addressKey } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the user document ID
    const userDoc = await sanityWriteClient.fetch(
      `*[_type == "user" && clerkId == $clerkId][0]._id`,
      { clerkId: userId }
    )

    if (!userDoc) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Delete the address
    await sanityWriteClient
      .patch(userDoc)
      .unset([`addresses[_key == "${addressKey}"]`])
      .commit()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] Delete address error:', error)
    return NextResponse.json(
      { error: 'Failed to delete address' },
      { status: 500 }
    )
  }
}
