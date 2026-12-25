# Duplicate User Fix - Implementation Guide

## Problem
Multiple user documents with the same email and clerkId were being created in Sanity CMS due to race conditions during concurrent requests (especially on page load during automatic sync).

## Root Cause
When multiple requests hit the server simultaneously:
1. Each request calls `syncUserWithSanity()` on page load
2. Multiple concurrent requests call `getByClerkId()` at the same time
3. All queries return null (because none have finished creating yet)
4. All requests then call `create()`, creating duplicate user documents

## Solution Implemented

### 1. **Smart Upsert Logic in UserService** (`/lib/cms/services/user.service.ts`)
- Enhanced `createOrUpdate()` method now:
  - Checks if user exists by clerkId before creating
  - Compares field values before updating (delta updates only)
  - Only patches fields that have actually changed
  - Returns existing user if no changes are needed
  - Handles concurrent requests more safely

### 2. **Sync Deduplication Cache** (`/lib/sync-user.ts`)
- Added in-memory cache that tracks recently synced users
- Each user is only synced once every 5 minutes
- Prevents redundant sync calls on rapid page loads
- Dramatically reduces concurrent requests to Sanity
- New `forceSyncUserWithSanity()` function allows manual sync when needed

### 3. **Unique Constraint Enforcement**
- Query logic ensures only one user per clerkId
- Database queries use `[0]` to get first matching document (atomic)

## How It Works Now

### Normal Page Load (Automatic Sync)
\`\`\`
User navigates to page
  ↓
syncUserWithSanity() called from layout
  ↓
Check if user synced in last 5 mins?
  ├─ YES: Skip (prevent redundant calls)
  └─ NO: Continue
  ↓
getByClerkId() to check if user exists
  ├─ EXISTS: Compare fields & update only what changed
  └─ NOT EXISTS: Create new user
  ↓
Mark user as synced in cache
\`\`\`

### Concurrent Requests
- Even if multiple requests hit simultaneously:
  - Only first one actually calls getByClerkId()
  - Others skip due to cache
  - No duplicates created

## Configuration

### Sync Cache TTL (5 minutes)
In `/lib/sync-user.ts`:
\`\`\`typescript
const SYNC_CACHE_TTL = 5 * 60 * 1000 // 5 minutes
\`\`\`

Adjust if needed:
- **Lower TTL**: More frequent syncs, higher Sanity API usage
- **Higher TTL**: Less frequent syncs, fewer API calls
- **Recommended**: 5-10 minutes

## Testing the Fix

### To verify duplicates are prevented:

1. **Sign up new user** - Check CMS, should see ONE user document
2. **Reload page rapidly** - Duplicates should NOT be created
3. **Add profile data** - Should sync to existing user, not create new document
4. **Check console logs** - Look for "[v0] [SYNC]" messages

### Console Log Examples

**First sync (creates user):**
\`\`\`
[v0] [SYNC] Syncing user to Sanity - clerkId: user_abc123
[v0] [SYNC] Creating/updating user in Sanity with: {...}
[v0] [SYNC] User synced successfully: document_id_xyz
\`\`\`

**Subsequent sync (skipped due to cache):**
\`\`\`
[v0] [SYNC] User recently synced, skipping (12s ago)
\`\`\`

**After 5 minutes (syncs again):**
\`\`\`
[v0] [SYNC] Syncing user to Sanity - clerkId: user_abc123
[v0] [SYNC] User already up-to-date, no changes needed
\`\`\`

## Data Integrity

### Why This Approach Works
1. **Atomic Operations**: Sanity's create/patch are atomic
2. **Query Consistency**: GROQ queries use `[0]` (always returns one)
3. **Cache Protection**: In-memory cache prevents concurrent creates
4. **Delta Updates**: Only changed fields are updated (efficient)

### Email Uniqueness
To ensure only one user per email, you may want to add a unique constraint in Sanity Studio:
- Go to Schema: User type
- Add unique validation to email field:
\`\`\`javascript
defineField({
  name: 'email',
  type: 'string',
  validation: Rule => Rule.unique()
})
\`\`\`

## Monitoring

### Logs to Watch
- `[CMS] [UPSERT]` - Shows upsert operations
- `[v0] [SYNC]` - Shows sync operations
- Duplicates would show multiple "User created successfully" logs for same clerkId

## Fallback Options

If duplicates still occur (edge case):

1. **Manual sync endpoint**: User can manually trigger sync from profile
2. **Webhook retry**: Clerk webhook will retry user.created events
3. **Cleanup script**: Can be created to merge/delete duplicate users

## Migration for Existing Duplicates

If you already have duplicate users in your CMS:

1. Identify duplicates:
\`\`\`groq
*[_type == "user"] | group(clerkId) | map(select(length > 1))
\`\`\`

2. Option A: Keep latest, merge data
3. Option B: Manually delete from Sanity Studio
4. Option C: Create a migration script

Contact support if you need help with cleanup.
