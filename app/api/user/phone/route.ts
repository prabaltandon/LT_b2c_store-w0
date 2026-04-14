import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { cms } from '@/lib/cms'

// GET user phone number from CMS profile
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()

    console.log('[v0] [PHONE-API] GET /api/user/phone called, userId:', userId)

    if (!userId) {
      console.log('[v0] [PHONE-API] No userId from auth, returning 401')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch user from CMS
    console.log('[v0] [PHONE-API] Fetching user from CMS with clerkId:', userId)
    const user = await cms.users.getByClerkId(userId)
    
    console.log('[v0] [PHONE-API] User fetched from CMS:', {
      found: !!user,
      documentId: user?._id,
      clerkId: user?.clerkId,
      phone: user?.phone || '(no phone set)',
      phoneType: typeof user?.phone,
      phoneLength: user?.phone?.length,
    })
    
    if (!user) {
      console.log('[v0] [PHONE-API] User not found in CMS')
      return NextResponse.json({
        phone: '',
        userId: null,
      })
    }

    console.log('[v0] [PHONE-API] Returning phone data:', { phone: user.phone || '', userId: user._id })

    return NextResponse.json({
      phone: user.phone || '',
      userId: user._id,
    })
  } catch (error) {
    console.error('[v0] [PHONE-API] Get phone error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch phone number', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// PUT update phone number in CMS profile
export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth()
    console.log('[v0] [PHONE-API] PUT phone request for user:', userId)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { phone } = await request.json()
    console.log('[v0] [PHONE-API] Received phone:', phone)

    if (!phone || phone.trim() === '') {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      )
    }

    // Validate phone format: should be +91 followed by 10 digits
    const phoneRegex = /^\+91\d{10}$/
    if (!phoneRegex.test(phone)) {
      console.error('[v0] [PHONE-API] Invalid phone format:', phone)
      return NextResponse.json(
        { error: 'Invalid phone number format. Expected +91 followed by 10 digits' },
        { status: 400 }
      )
    }

    // Get or create user
    let user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [PHONE-API] User not found, creating user first')
      try {
        const clerkUser = await currentUser()
        
        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

        // Create user with phone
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
          phone: phone,
        })

        console.log('[v0] [PHONE-API] User created in CMS with phone:', user._id)
        return NextResponse.json({
          success: true,
          phone,
          userId: user._id,
        })
      } catch (syncError) {
        console.error('[v0] [PHONE-API] Error creating user:', syncError)
        return NextResponse.json(
          { error: 'User not found and could not be created. Please refresh and try again.' },
          { status: 500 }
        )
      }
    }

    // Update existing user's phone number
    const docId = `user-${userId}`
    const client = require('@/lib/cms').getCmsWriteClient()

    const result = await client
      .patch(docId)
      .set({ 
        phone,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    console.log('[v0] [PHONE-API] Phone updated in CMS:', result._id)

    return NextResponse.json({
      success: true,
      phone,
      userId: result._id,
    })
  } catch (error) {
    console.error('[v0] [PHONE-API] Update phone error:', error)
    return NextResponse.json(
      { error: 'Failed to update phone number', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

// PUT update phone number in CMS profile
export async function PUT(request: NextRequest) {
  try {
    const { userId } = await auth()
    console.log('[v0] [PHONE-API] PUT phone request for user:', userId)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { phone } = await request.json()
    console.log('[v0] [PHONE-API] Received phone:', phone)

    if (!phone || phone.trim() === '') {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      )
    }

    // Validate phone format: should be +91 followed by 10 digits
    const phoneRegex = /^\+91\d{10}$/
    if (!phoneRegex.test(phone)) {
      console.error('[v0] [PHONE-API] Invalid phone format:', phone)
      return NextResponse.json(
        { error: 'Invalid phone number format. Expected +91 followed by 10 digits' },
        { status: 400 }
      )
    }

    // Get or create user
    let user = await cms.users.getByClerkId(userId)

    if (!user) {
      console.log('[v0] [PHONE-API] User not found, creating user first')
      try {
        const clerkUser = await currentUser()
        
        if (!clerkUser) {
          return NextResponse.json({ error: 'Failed to get current user information' }, { status: 401 })
        }

        // Create user with phone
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
          phone: phone,
        })

        console.log('[v0] [PHONE-API] User created in CMS with phone:', user._id)
        return NextResponse.json({
          success: true,
          phone,
          userId: user._id,
        })
      } catch (syncError) {
        console.error('[v0] [PHONE-API] Error creating user:', syncError)
        return NextResponse.json(
          { error: 'User not found and could not be created. Please refresh and try again.' },
          { status: 500 }
        )
      }
    }

    // Update existing user's phone number
    const docId = `user-${userId}`
    const client = require('@/lib/cms').getCmsWriteClient()

    const result = await client
      .patch(docId)
      .set({ 
        phone,
        updatedAt: new Date().toISOString(),
      })
      .commit()

    console.log('[v0] [PHONE-API] Phone updated in CMS:', result._id)

    return NextResponse.json({
      success: true,
      phone,
      userId: result._id,
    })
  } catch (error) {
    console.error('[v0] [PHONE-API] Update phone error:', error)
    return NextResponse.json(
      { error: 'Failed to update phone number', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}
