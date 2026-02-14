import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { client } from '@/sanity/lib/client'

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

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await client.fetch(
      `*[_type == "user" && clerkUserId == $userId][0] { addresses }`,
      { userId }
    )

    return NextResponse.json({
      addresses: user?.addresses || [],
    })
  } catch (error) {
    console.error('[v0] Get addresses error:', error)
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

    const body: Address = await request.json()

    // Generate unique key for address
    const addressKey = `addr_${Date.now()}`

    const user = await client
      .patch(`*[_type == "user" && clerkUserId == $userId][0]._id`, { userId })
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

    return NextResponse.json({
      success: true,
      address: user.addresses?.[user.addresses.length - 1],
    })
  } catch (error) {
    console.error('[v0] Add address error:', error)
    return NextResponse.json(
      { error: 'Failed to add address' },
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

    await client
      .patch(`*[_type == "user" && clerkUserId == $userId][0]._id`, { userId })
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
