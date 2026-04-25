# User Sync Guide

## Overview

When users sign in with Clerk, their profile data needs to be synchronized with the Sanity CMS backend. This guide explains the automatic and manual sync mechanisms.

## How User Sync Works

### 1. Automatic Sync (Clerk Webhook)

When a user signs in, registers, or updates their profile in Clerk, a webhook automatically fires and syncs their data to Sanity CMS.

**Webhook Endpoint:** `/app/api/webhooks/clerk/route.ts`

**Events Handled:**
- `user.created` - Creates new user document in Sanity when user registers
- `user.updated` - Updates user document in Sanity when user profile changes
- `user.deleted` - Deletes user document from Sanity when user is deleted

**Data Synced:**
- Email address
- First name
- Last name
- Full name
- Profile image URL
- Phone number

### 2. Manual Sync (User-Triggered)

If the automatic webhook doesn't fire or is delayed, users can manually sync their profile.

**Sync Endpoint:** `/app/api/user/sync/route.ts`

**How to Use:**
1. Navigate to **MyAccount → Profile**
2. If profile is not synced, you'll see a "Sync Your Profile" banner
3. Click the "Sync Profile" button
4. The system will create your user document in Sanity CMS
5. You'll see a success message
6. Refresh to see your synced data

### 3. Auto-Sync on First Use

Starting with the updated endpoints, if a user tries to perform an action (like adding an address or phone number) and their user document doesn't exist in Sanity, the system will automatically create it.

**Affected Endpoints:**
- `/app/api/user/addresses/route.ts` (POST)
- `/app/api/user/phone/route.ts` (PUT)

This ensures users can use the app even if the initial webhook sync was delayed.

## For Existing Users

### Problem
If you have existing users who signed up before the sync infrastructure was in place, their user documents might not exist in Sanity CMS.

### Solution: Sync Existing Users

#### Option 1: User Self-Service (Recommended)
Each user can manually sync their profile:
1. Log in to the application
2. Go to **Account → Profile**
3. Look for the "Sync Your Profile" banner
4. Click **"Sync Profile"**
5. The profile will be created in Sanity CMS

#### Option 2: Bulk Sync via Clerk Webhook
Ensure the Clerk webhook is properly configured:

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Navigate to **Webhooks**
3. Verify the webhook is configured with:
   - **URL:** `https://your-domain.com/api/webhooks/clerk`
   - **Events:** `user.created`, `user.updated`
   - **Secret Key:** `CLERK_WEBHOOK_SECRET` environment variable is set

4. Once confirmed, existing users will sync when they:
   - Sign in again
   - Update their profile in Clerk
   - Trigger the auto-sync by using features like adding an address

#### Option 3: Manual Database Script (Admin)

If you need to sync all users immediately without waiting for individual user actions:

\`\`\`typescript
// This would need to be run as an admin/server script
import { clerkClient } from '@clerk/nextjs/server'
import { createOrUpdateUser } from '@/lib/sanity-write'

async function syncAllUsers() {
  const users = await clerkClient.users.getUserList()
  
  for (const user of users) {
    await createOrUpdateUser({
      clerkId: user.id,
      email: user.emailAddresses[0]?.emailAddress || '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      fullName: user.fullName || '',
      imageUrl: user.imageUrl || '',
      phone: user.phoneNumbers[0]?.phoneNumber || '',
    })
  }
  
  console.log(`Synced ${users.length} users`)
}
\`\`\`

## What Data Gets Synced

When a user syncs, the following information is stored in Sanity CMS:

\`\`\`typescript
{
  _type: 'user',
  clerkId: string,              // Unique Clerk user ID
  email: string,                 // Primary email address
  firstName?: string,            // First name
  lastName?: string,             // Last name
  fullName?: string,             // Full name
  imageUrl?: string,             // Profile picture URL
  phone?: string,                // Phone number with country code
  addresses?: Address[],         // Saved addresses (added later)
  wishlist?: string[],          // Product IDs in wishlist (added later)
  createdAt: ISO8601 timestamp, // When created
  updatedAt: ISO8601 timestamp  // When last updated
}
\`\`\`

## Features That Require User Sync

The following features require the user to be synced in Sanity CMS:

| Feature | Endpoint | Auto-Sync | Manual Sync |
|---------|----------|-----------|------------|
| Save Phone Number | `/api/user/phone` | ✅ Yes | ✅ Available |
| Add Address | `/api/user/addresses` | ✅ Yes | ✅ Available |
| View Profile | `/account/profile` | ❌ No | ✅ Available |
| Save Wishlist | `/api/user/wishlist` | ❌ No | ✅ Available |
| View Addresses | `/account/addresses` | ✅ Yes (via add) | ✅ Available |

## Troubleshooting

### User Sync Not Working

**Symptoms:**
- "User not found" error when adding address
- "User not found" error when updating phone
- Profile shows "Sync Your Profile" button

**Solutions:**

1. **Check Webhook Configuration**
   - Verify `CLERK_WEBHOOK_SECRET` is set in environment variables
   - Check Clerk Dashboard webhooks are configured correctly
   - Ensure webhook URL is accessible and not behind authentication

2. **Manual Sync**
   - Go to **Account → Profile**
   - Click **"Sync Profile"** button
   - Wait for success message
   - Refresh page

3. **Check Logs**
   - Server logs should show: `[v0] [USER-SYNC]...` entries
   - Browser console should show successful API calls

4. **Database Check**
   - In Sanity Studio, verify user documents exist in the `user` collection
   - Check the `clerkId` field matches the Clerk user ID

### Webhook Not Firing

**Symptoms:**
- User created in Clerk but not synced to Sanity
- Changes in Clerk profile not reflected in Sanity

**Check:**
1. Clerk Dashboard → Webhooks → verify configuration
2. Server logs for webhook events
3. Network tab in browser for API calls
4. Webhook delivery logs in Clerk Dashboard

## Environment Variables Required

Ensure these are set in your `.env.local`:

\`\`\`
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_WEBHOOK_SECRET=your_webhook_secret
NEXT_PUBLIC_SANITY_PROJECT_ID=your_sanity_project_id
NEXT_PUBLIC_SANITY_DATASET=your_sanity_dataset
SANITY_API_WRITE_TOKEN=your_sanity_write_token
\`\`\`

## API Reference

### Manual Sync Endpoint

**POST** `/api/user/sync`

**Authentication:** Required (Clerk session)

**Response:**
\`\`\`json
{
  "success": true,
  "userId": "document_id_in_sanity",
  "existing": false
}
\`\`\`

**Error Response:**
\`\`\`json
{
  "error": "Failed to sync user",
  "details": "error message"
}
\`\`\`

## Best Practices

1. **Encourage Manual Sync**
   - Show sync banner when needed
   - Make sync process obvious in UI
   - Provide success/error feedback

2. **Auto-Sync on Actions**
   - Automatically create user when they try to save data
   - Don't require explicit sync before using features
   - Provide feedback when auto-sync happens

3. **Monitor Sync Status**
   - Log all sync events with `[v0] [USER-SYNC]` prefix
   - Monitor webhook delivery in Clerk Dashboard
   - Track failed syncs in error logs

4. **Handle Edge Cases**
   - If sync fails, retry automatically
   - Show user-friendly error messages
   - Provide support contact information

## Support

For issues with user sync:

1. Check the **Debug Console** for `[v0] [USER-SYNC]` logs
2. Review webhook configuration in Clerk Dashboard
3. Verify environment variables are set correctly
4. Check Sanity Studio for user documents
5. Contact support with logs and details
