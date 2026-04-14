import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'
import { getCmsWriteClient } from '@/lib/cms/index'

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

    const user = await cms.users.getByClerkId(userId)
    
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
    console.log('[v0] [ADDRESS-API] POST addresses - userId:', userId)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: Address = await request.json()
    console.log('[v0] [ADDRESS-API] POST addresses - body:', body)

    // Get or create user
    let user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [ADDRESS-API] User not found, creating user first')
      try {
        const clerkUser = await currentUser()
        
        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

        // Create user in Sanity
        const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') || ''
        const primaryEmail = clerkUser.emailAddresses?.[0]?.emailAddress

        if (!primaryEmail) {
          return NextResponse.json({ error: 'User has no email address' }, { status: 400 })
        }

        user = await cms.users.createOrUpdate({
          clerkId: userId,
          email: primaryEmail,
          firstName: clerkUser.firstName || undefined,
          lastName: clerkUser.lastName || undefined,
          fullName: fullName || undefined,
          imageUrl: clerkUser.imageUrl || undefined,
          phone: clerkUser.phoneNumbers[0]?.phoneNumber || undefined,
        })

        console.log('[v0] [ADDRESS-API] User created in Sanity:', user._id)
      } catch (syncError) {
        console.error('[v0] [ADDRESS-API] Error creating user:', syncError)
        return NextResponse.json(
          { error: 'Failed to create user. Please refresh and try again.' },
          { status: 500 }
        )
      }
    }

    // Validate that Home and Office labels can only have one address each
    if (body.label === 'Home' || body.label === 'Office') {
      const existingAddresses = user?.addresses || []
      const hasDuplicateLabel = existingAddresses.some((addr: Address) => addr.label === body.label)
      if (hasDuplicateLabel) {
        return NextResponse.json(
          { error: `You already have a ${body.label} address. You can only have one ${body.label} address.` },
          { status: 400 }
        )
      }
    }

    // Generate unique key for address
    const addressKey = `addr_${Date.now()}`

    // Add address using CMS service
    const updatedUser = await cms.users.addAddress(userId, {
      _key: addressKey,
      label: body.label,
      street: body.street,
      city: body.city,
      state: body.state,
      postalCode: body.postalCode,
      country: body.country,
      isDefault: body.isDefault || false,
    })

    console.log('[v0] [ADDRESS-API] Address added successfully')
    return NextResponse.json({
      success: true,
      address: updatedUser.addresses?.[updatedUser.addresses.length - 1],
    })
  } catch (error) {
    console.error('[v0] [ADDRESS-API] Add address error:', error)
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

    // Use deterministic document ID
    const docId = `user-${userId}`
    const client = getCmsWriteClient()

    // Delete the address
    await client
      .patch(docId)
      .unset([`addresses[_key == "${addressKey}"]`])
      .commit()

    console.log('[v0] [ADDRESS-API] Address deleted successfully')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[v0] [ADDRESS-API] Delete address error:', error)
    return NextResponse.json(
      { error: 'Failed to delete address' },
      { status: 500 }
    )
  }
}
