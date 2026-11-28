import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cms, getCmsWriteClient } from '@/lib/cms'
import type { CMSUserAddress } from '@/lib/cms/types'

// GET user addresses
export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await cms.users.getByClerkId(userId)

    return NextResponse.json({
      addresses: user?.addresses || [],
    })
  } catch (error) {
    console.error('[ADDRESS-API] Get addresses error:', error)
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

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body: Partial<CMSUserAddress> = await request.json()

    if (!body.street?.trim() || !body.city?.trim() || !body.state?.trim() || !body.postalCode?.trim()) {
      return NextResponse.json(
        { error: 'Street, city, state, and postal code are required' },
        { status: 400 }
      )
    }

    // Get or create user
    let user = await cms.users.getByClerkId(userId)

    if (!user) {
      try {
        const clerkUser = await currentUser()

        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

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
      } catch (syncError) {
        console.error('[ADDRESS-API] Error creating user:', syncError)
        return NextResponse.json(
          { error: 'Failed to create user. Please refresh and try again.' },
          { status: 500 }
        )
      }
    }

    // Validate that Home and Office labels can only have one address each
    if (body.label === 'Home' || body.label === 'Office') {
      const existingAddresses = user?.addresses || []
      const hasDuplicateLabel = existingAddresses.some((addr: CMSUserAddress) => addr.label === body.label)
      if (hasDuplicateLabel) {
        return NextResponse.json(
          { error: `You already have a ${body.label} address. You can only have one ${body.label} address.` },
          { status: 400 }
        )
      }
    }

    const addressKey = `addr_${Date.now()}`

    const updatedUser = await cms.users.addAddress(userId, {
      _key: addressKey,
      label: body.label || 'Other',
      street: body.street.trim(),
      city: body.city.trim(),
      state: body.state.trim(),
      postalCode: body.postalCode.trim(),
      country: body.country?.trim() || 'India',
      isDefault: body.isDefault || false,
    })

    return NextResponse.json({
      success: true,
      address: updatedUser.addresses?.[updatedUser.addresses.length - 1],
    })
  } catch (error) {
    console.error('[ADDRESS-API] Add address error:', error)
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

    if (typeof addressKey !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(addressKey)) {
      return NextResponse.json({ error: 'Invalid address key' }, { status: 400 })
    }

    const docId = `user-${userId}`
    const client = getCmsWriteClient()

    await client
      .patch(docId)
      .unset([`addresses[_key == "${addressKey}"]`])
      .commit()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[ADDRESS-API] Delete address error:', error)
    return NextResponse.json(
      { error: 'Failed to delete address' },
      { status: 500 }
    )
  }
}
