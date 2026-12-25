## Modular Architecture Guidelines

This document defines the principles and patterns for creating reusable, DRY (Don't Repeat Yourself) code across the B2C clothing website application.

## Core Principle: Utility-Driven Development

**Never duplicate logic.** When you find yourself writing similar code in multiple places, extract it to a shared utility module.

### Common Patterns

#### 1. RequestDeduplicator (`/lib/deduplicator.ts`)

**Use case**: Prevent concurrent execution of expensive operations
- User creation
- Order processing
- Database writes
- External API calls

**When to use**: Multiple requests might perform the same operation simultaneously

**Example implementation**:
\`\`\`typescript
import { createDeduplicator } from '@/lib/deduplicator'

const dedup = createDeduplicator<ResultType>('operationName')

const result = await dedup.deduplicate(uniqueKey, async () => {
  return await expensiveOperation()
})
\`\`\`

#### 2. Service Classes (`/lib/cms/services/*.ts`)

**Purpose**: Encapsulate domain-specific operations

**Structure**:
\`\`\`typescript
export class UserService {
  // Public: API for external use
  static async createOrUpdate(userData): Promise<CMSUser>
  
  // Private: Implementation details
  private static async _performCreateOrUpdate(userData): Promise<CMSUser>
}
\`\`\`

**Rules**:
- One service per domain (Users, Orders, Products, etc.)
- Use private methods for internal logic
- Reuse deduplicators to prevent thundering herd

#### 3. Utility Functions (`/lib/*.ts`)

**Purpose**: Reusable functions for common tasks

**Examples**:
- `image-utils.ts` - Image processing, optimization
- `sanitize-html.ts` - HTML sanitization
- `indian-states.ts` - Lookup tables, constants
- `deduplicator.ts` - Request deduplication

**Rules**:
- Pure functions when possible
- No side effects
- Generic and reusable

## File Organization

\`\`\`
/lib
  ├── deduplicator.ts           # ← Shared utility for race conditions
  ├── image-utils.ts            # ← Image operations
  ├── sanitize-html.ts          # ← HTML sanitization
  ├── cms/
  │   ├── services/
  │   │   ├── user.service.ts   # ← Uses RequestDeduplicator
  │   │   ├── product.service.ts
  │   │   └── order.service.ts
  │   ├── queries/groq.ts       # ← GROQ queries
  │   └── config/client.ts      # ← Sanity client config
  └── utils.ts                  # ← General utilities
\`\`\`

## Anti-Patterns to Avoid

### ❌ Duplicate Deduplication Logic

**Bad**: Inline deduplication in every API route
\`\`\`typescript
// /app/api/users/sync/route.ts
const syncMap = new Map()

// /app/api/orders/create/route.ts
const orderMap = new Map()

// /app/api/payments/webhook/route.ts
const paymentMap = new Map()
\`\`\`

**Good**: Use shared RequestDeduplicator
\`\`\`typescript
import { createDeduplicator } from '@/lib/deduplicator'

const userDedup = createDeduplicator('userSync')
const orderDedup = createDeduplicator('orderCreate')
const paymentDedup = createDeduplicator('paymentWebhook')
\`\`\`

### ❌ Inline Service Logic in API Routes

**Bad**: Database operations scattered across routes
\`\`\`typescript
// /app/api/users/create/route.ts
const user = await sanityClient.create({ ... })

// /app/api/profile/update/route.ts
const user = await sanityClient.patch(id).set({ ... })
\`\`\`

**Good**: Centralized service classes
\`\`\`typescript
// /lib/cms/services/user.service.ts
export class UserService {
  static async create() { ... }
  static async update() { ... }
}

// Routes use the service
const user = await cms.users.create(...)
\`\`\`

### ❌ Repeated Data Transformations

**Bad**: Transform data in multiple places
\`\`\`typescript
// Component 1
const formatted = `${user.firstName} ${user.lastName}`

// Component 2
const name = user.firstName + ' ' + user.lastName

// Component 3
const displayName = [user.firstName, user.lastName].join(' ')
\`\`\`

**Good**: Extract to utility
\`\`\`typescript
// /lib/user-utils.ts
export function getFullName(user: User): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ')
}
\`\`\`

## How to Add New Utilities

### Step 1: Identify the Pattern
- Multiple files using similar logic
- Reusable across different parts of the app
- Encapsulated responsibility

### Step 2: Extract to Module

\`\`\`typescript
// /lib/my-utility.ts
export interface MyUtilityOptions {
  // ...
}

export function myUtility(input: string, options?: MyUtilityOptions): string {
  // Implementation
}

// Or for statefull utilities
export class MyUtilityClass {
  constructor(config?: Config) { }
  
  async doSomething(): Promise<Result> { }
}
\`\`\`

### Step 3: Add to Service Layer if Domain-Specific

\`\`\`typescript
// /lib/cms/services/my.service.ts
import { myUtility } from '@/lib/my-utility'

export class MyService {
  static async myOperation() {
    return myUtility(...)
  }
}
\`\`\`

### Step 4: Use Consistently

\`\`\`typescript
// Instead of:
import { myUtility } from '@/lib/my-utility'
const result = myUtility(input)

// Use service when domain-specific:
import { cms } from '@/lib/cms'
const result = await cms.my.myOperation()
\`\`\`

### Step 5: Document the Pattern

- Update this file with the new pattern
- Add JSDoc comments to the utility
- Include examples in the utility file

## Verification Checklist

Before committing new code, ensure:

- [ ] No duplicate logic exists elsewhere in the codebase
- [ ] Reusable logic extracted to `/lib/` utilities
- [ ] Domain logic uses `/lib/cms/services/` classes
- [ ] RequestDeduplicator used for concurrent operations
- [ ] API routes are thin (mostly orchestration + error handling)
- [ ] Services handle business logic
- [ ] Utilities handle cross-cutting concerns
- [ ] Documentation updated for new patterns

## Future Improvements

1. **Type-safe Deduplicators**: Add Zod validation to RequestDeduplicator
2. **Metrics Collection**: Add telemetry to track deduplication effectiveness
3. **Cache Expiration**: Implement TTL-based cache instead of grace period
4. **Error Tracking**: Centralized error handling and reporting
5. **API Client Generator**: Auto-generate type-safe clients from schemas
