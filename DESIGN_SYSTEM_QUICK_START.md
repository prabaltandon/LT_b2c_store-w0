# Design System Quick Start Guide

**TL;DR**: Before building anything new, read `/DESIGN_SYSTEM.md` and `/COMPONENT_PATTERNS.md`.

---

## For New Developers

### Step 1: Understand the Design Philosophy (5 min)
Read the "Design Philosophy" section in `/DESIGN_SYSTEM.md`:
- Minimalism
- Sustainability
- Accessibility
- Clarity
- Consistency

### Step 2: Learn the Color System (5 min)
- **Primary (Teal)**: Main buttons, links, active states
- **Secondary (Gray)**: Grouped buttons, secondary actions
- **Accent (Gold)**: Highlights, featured content
- **Destructive (Red)**: Delete, warnings, errors
- **Muted**: Disabled states, subtle text

Use CSS variables only: `className="text-foreground bg-primary"` ✅

### Step 3: Review Spacing (2 min)
Base unit: **8px**
\`\`\`
p-4   = 16px (most common)
gap-4 = 16px gap between items
px-6  = 24px horizontal padding
\`\`\`

### Step 4: Check Component Patterns (10 min)
Look at `/COMPONENT_PATTERNS.md` for your component type:
- Feature Component? → See AddToCart example
- Form Component? → See CheckoutForm example
- Card Component? → See ProductCard example

### Step 5: Follow the Checklist (5 min)
Use the "Component Checklist" from `/DESIGN_SYSTEM.md`:
- [ ] Naming clear and follows camelCase
- [ ] Props have TypeScript types
- [ ] Uses semantic HTML
- [ ] Accessibility verified
- [ ] Styling uses CSS variables
- [ ] Responsive design included
- [ ] All states (hover, focus, disabled) defined
- [ ] Reusable or page-specific?
- [ ] Documented with JSDoc
- [ ] No unused imports or console.log

---

## For Quick Reference During Development

### Colors (Copy-Paste)
\`\`\`tsx
// Text
className="text-foreground"        // Main text
className="text-muted-foreground"  // Subtle text
className="text-primary"           // Important
className="text-destructive"       // Error

// Backgrounds
className="bg-background"          // Page bg
className="bg-card"                // Card bg
className="bg-primary"             // Primary bg

// Borders
className="border-border"          // Border color
className="border rounded-lg"      // Border + radius
\`\`\`

### Spacing (Copy-Paste)
\`\`\`tsx
// Padding
className="p-4"        // All sides (16px)
className="px-6 py-4"  // Horizontal + vertical
className="p-6"        // Large padding (24px)

// Margins
className="mb-6"       // Margin bottom (24px)
className="mt-4"       // Margin top (16px)
className="mx-auto"    // Auto horizontal (center)

// Gaps
className="gap-4"      // Gap between flex items
className="gap-x-6"    // Horizontal gap
className="gap-y-8"    // Vertical gap
\`\`\`

### Layout (Copy-Paste)
\`\`\`tsx
// Flex
className="flex items-center justify-center gap-4"
className="flex flex-col gap-4"
className="flex items-center justify-between"

// Grid
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"

// Container
className="w-full max-w-7xl mx-auto px-4"
\`\`\`

### Interactive States (Copy-Paste)
\`\`\`tsx
// Button
<Button variant="default" size="lg">Buy Now</Button>

// Hover
className="hover:bg-primary/80"
className="hover:text-foreground transition-colors"

// Focus
className="focus-visible:ring-2 ring-ring/50"

// Disabled
className="disabled:opacity-50 disabled:cursor-not-allowed"

// Loading
className="aria-busy:opacity-50"
\`\`\`

### Responsive (Copy-Paste)
\`\`\`tsx
// Text size responsive
className="text-2xl md:text-3xl lg:text-4xl"

// Hidden on mobile
className="hidden lg:block"

// Shown only on mobile
className="block lg:hidden"

// Grid responsive
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"

// Padding responsive
className="px-4 md:px-6 lg:px-8"
\`\`\`

---

## Common Patterns

### Form Field
\`\`\`tsx
<div className="flex flex-col gap-2">
  <label htmlFor="name" className="font-medium text-sm">
    Name <span className="text-destructive">*</span>
  </label>
  <input
    id="name"
    type="text"
    className="border border-border rounded-md px-3 py-2"
    placeholder="Enter name"
  />
  {error && (
    <span className="text-destructive text-sm">{error}</span>
  )}
</div>
\`\`\`

### Card
\`\`\`tsx
<div className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-shadow">
  <h3 className="font-serif font-bold text-lg mb-2">Title</h3>
  <p className="text-muted-foreground text-sm mb-4">Description</p>
  <Button variant="outline" size="sm">Action</Button>
</div>
\`\`\`

### Button Group
\`\`\`tsx
<div className="flex gap-3">
  <Button variant="default">Primary</Button>
  <Button variant="outline">Secondary</Button>
  <Button variant="ghost">Tertiary</Button>
</div>
\`\`\`

### Hero Section
\`\`\`tsx
<section className="bg-card border-b border-border">
  <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
    <h1 className="font-serif text-4xl md:text-5xl font-bold mb-4 text-balance">
      Heading
    </h1>
    <p className="text-muted-foreground text-lg max-w-2xl text-pretty">
      Description
    </p>
  </div>
</section>
\`\`\`

---

## Common Mistakes to Avoid

### ❌ DON'T
\`\`\`tsx
// Hardcode colors
<div style={{ color: '#2d6a4f' }}>

// Use arbitrary values
className="p-[13px] w-[247px]"

// Mix margin and gap
<div className="flex gap-4 mb-6 ml-4">

// Create div buttons
<div onClick={handleClick} role="button">

// Skip error handling
const data = await fetch(url).then(r => r.json())

// Use console.log in production
console.log('Debug message')
\`\`\`

### ✅ DO
\`\`\`tsx
// Use CSS variables
<div className="text-primary">

// Use spacing scale
className="p-4 w-64"

// Pick gap or margin, not both
<div className="flex flex-col gap-4">

// Use semantic HTML
<button onClick={handleClick}>

// Handle errors
try {
  const data = await fetch(url).then(r => r.json())
} catch (error) {
  console.error('[Component] Error:', error)
}

// Remove debug logs before shipping
// console.log('Debug message') - REMOVED
\`\`\`

---

## Getting Help

1. **Design Questions**: Check `/DESIGN_SYSTEM.md`
2. **Pattern Questions**: Check `/COMPONENT_PATTERNS.md`
3. **Component Examples**: Look in `/components/` folder
4. **Unclear Requirements**: Ask in team chat (reference the docs)

---

## Workflow

\`\`\`
Start New Component
    ↓
Read DESIGN_SYSTEM.md (design philosophy + specs)
    ↓
Review COMPONENT_PATTERNS.md (find similar pattern)
    ↓
Create component following the pattern
    ↓
Verify against Component Checklist
    ↓
Code review (reference design system)
    ↓
Deploy ✅
\`\`\`

---

## Resources

- **Design System**: `/DESIGN_SYSTEM.md` (comprehensive reference)
- **Patterns**: `/COMPONENT_PATTERNS.md` (code examples)
- **Components**: `/components/` folder (working examples)
- **Utilities**: `/lib/` folder (helper functions)

---

## Questions?

If something isn't in the design system:
1. Check if it should be added (it probably should)
2. Add it to `/DESIGN_SYSTEM.md`
3. Update `/COMPONENT_PATTERNS.md` if needed
4. Notify team of changes

**All team members refer to the same design system** ✅
