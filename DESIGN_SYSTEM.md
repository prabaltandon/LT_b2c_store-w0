# Design System - Lagorithreads

This document is the **single source of truth** for all design decisions, components, and user experience patterns. Every new component must be designed and reviewed against these guidelines before implementation.

## Table of Contents
1. Design Philosophy
2. Color Palette & Variables
3. Typography System
4. Component Architecture
5. Spacing & Layout System
6. Interactive Patterns & States
7. Responsive Design
8. Accessibility Guidelines
9. Z-Index Stacking Context
10. Animation Guidelines
11. Component Checklist
12. Quick Reference

---

## 1. Design Philosophy

### Core Values
- **Minimalism** - Clean, uncluttered interfaces that focus on content and functionality
- **Sustainability** - Visually reflect the brand's commitment to ethical fashion
- **Accessibility** - All components must be usable by everyone, regardless of ability
- **Clarity** - Information hierarchy should be immediately obvious
- **Consistency** - Predictable patterns build user confidence and reduce cognitive load

### Design Principles
1. **Mobile-First** - Design for small screens first, then enhance for larger displays
2. **Content-Focused** - Design serves the content, not the other way around
3. **Purposeful Color** - Color is used strategically, not decoratively
4. **Performance** - Smooth animations and fast interactions
5. **Inclusive** - Consider diverse users, abilities, and contexts

---

## 2. Color Palette & Variables

### Overview
The color system uses **OKLCH color space** (perceptually uniform) with clearly defined light and dark modes.

### Light Mode (Default)
\`\`\`css
--background: oklch(0.97 0.01 40)      /* Near-white background */
--foreground: oklch(0.2 0.02 20)        /* Dark text for contrast */
--card: oklch(0.98 0.01 30)             /* Slightly lighter than bg */
--primary: oklch(0.3 0.04 140)          /* Deep teal/green primary */
--primary-foreground: oklch(0.98 0.01 40) /* White text on primary */
--secondary: oklch(0.93 0.02 45)        /* Light gray secondary */
--secondary-foreground: oklch(0.3 0.04 140) /* Dark text on secondary */
--accent: oklch(0.85 0.03 60)           /* Warm yellow/gold accent */
--accent-foreground: oklch(0.2 0.02 20) /* Dark text on accent */
--destructive: oklch(0.5 0.15 30)       /* Red for destructive actions */
--destructive-foreground: oklch(0.98 0.01 30) /* Light text on destructive */
--border: oklch(0.88 0.01 20)           /* Subtle borders */
--input: oklch(0.85 0.01 120)           /* Input field background */
--muted: oklch(0.93 0.02 45)            /* Muted text/disabled states */
--muted-foreground: oklch(0.45 0.02 20) /* Muted text color */
\`\`\`

### Dark Mode
\`\`\`css
.dark {
  --background: oklch(0.145 0 0)        /* Very dark background */
  --foreground: oklch(0.985 0 0)        /* Near-white text */
  --primary: oklch(0.985 0 0)           /* White primary */
  --primary-foreground: oklch(0.205 0 0) /* Dark text on white */
  --secondary: oklch(0.269 0 0)         /* Dark gray secondary */
  --accent: oklch(0.269 0 0)            /* Muted accent in dark */
}
\`\`\`

### Color Usage
| Color | Use Case | Example |
|-------|----------|---------|
| Primary (Teal) | Main buttons, links, active states | "Add to Cart", active nav links |
| Secondary (Gray) | Grouped buttons, less important actions | "Save for Later" button |
| Accent (Gold) | Highlights, featured content | Sale badges, featured products |
| Destructive (Red) | Deletion, warnings, errors | "Remove from Cart", error messages |
| Muted | Disabled states, subtle text | Disabled buttons, placeholder text |
| Border | Dividers, input borders | Form input borders, product separators |

### CSS Variable Usage
\`\`\`tsx
// Always use CSS variables via Tailwind classes, not hardcoded colors
✅ className="text-foreground bg-primary"
❌ className="text-black bg-green-500"

// When needed, reference raw CSS variables
✅ style={{ color: 'var(--primary)' }}
❌ style={{ color: '#2d6a4f' }}
\`\`\`

---

## 3. Typography System

### Font Families
- **Sans Serif (Body)**: `Inter`, fallback to `Geist`
  - Used for: Body text, labels, most UI
  - Why: Modern, highly legible, excellent hinting
  
- **Serif (Display)**: `Playfair Display`, fallback to `Times New Roman`
  - Used for: Headings, product names, brand elements
  - Why: Elegant, distinctive, reflects luxury/sustainability positioning

### Type Scale
\`\`\`
Display L:  48px / 56px (1.17)  [h1]
Display M:  36px / 44px (1.22)  [h1]
Display S:  32px / 40px (1.25)  [h2]
Heading L:  28px / 36px (1.29)  [h3]
Heading M:  24px / 32px (1.33)  [h3]
Heading S:  20px / 28px (1.4)   [h4]
Label L:    18px / 28px (1.56)  [p, label]
Label M:    16px / 24px (1.5)   [p, label]
Label S:    14px / 20px (1.43)  [small, p]
Caption:    12px / 16px (1.33)  [span, caption]
\`\`\`

### Font Weights
- **Regular (400)**: Body text, most content
- **Medium (500)**: Labels, secondary headings
- **Semibold (600)**: Important labels, action text
- **Bold (700)**: Primary headings, strong emphasis

### Line Heights
- **Relaxed (1.6)**: Body text, improved readability
- **Normal (1.5)**: Labels, secondary text
- **Tight (1.4)**: Headings, limited vertical space

### Usage Examples
\`\`\`tsx
// Heading
<h1 className="font-serif text-3xl font-bold leading-tight">Premium Collection</h1>

// Body text
<p className="font-sans text-base font-normal leading-relaxed">
  Sustainable fashion with timeless design.
</p>

// Label
<label className="font-sans text-sm font-medium leading-none">
  Size: <span className="text-primary">Required</span>
</label>
\`\`\`

---

## 4. Component Architecture

### Component Hierarchy
\`\`\`
Base Components (shadcn/ui)
├── Button
├── Input
├── Card
├── Dialog
├── Dropdown
└── ... (other ui primitives)

Feature Components (Reusable Business Logic)
├── AddToCart
├── ProductCard
├── Navbar
├── CartSummary
├── CheckoutForm
└── ... (domain-specific features)

Page-Level Components
├── ProductCategoryPage (reusable)
├── ProductDetailPage
├── CartPage
├── CheckoutPage
└── ... (page compositions)
\`\`\`

### Component Rules

1. **Always Use Semantic HTML**
   \`\`\`tsx
   ✅ <button onClick={handleClick}>Add to Cart</button>
   ❌ <div onClick={handleClick}>Add to Cart</div>
   \`\`\`

2. **Props Should Have Defaults**
   \`\`\`tsx
   interface ProductCardProps {
     productId: string
     size?: 'sm' | 'md' | 'lg' // Default 'md'
     showBadge?: boolean // Default true
   }
   \`\`\`

3. **Use Composition, Not Conditionals**
   \`\`\`tsx
   ✅ <Button variant="primary" size="lg">Buy Now</Button>
   ❌ <Button className={isLarge ? 'h-12' : 'h-9'} style={{...}}>Buy Now</Button>
   \`\`\`

4. **Separate Concerns**
   - Container components (fetch data, manage state)
   - Presentation components (render UI only)
   - Example: `ClientMenPage.tsx` (container) vs `ProductCard.tsx` (presentation)

---

## 5. Spacing & Layout System

### 8px Base Unit Scale
All spacing uses multiples of 8px for consistency:

\`\`\`
2px   = 0.25rem  (1px gaps, border variations)
4px   = 0.5rem   (xs)
8px   = 1rem     (sm) - Primary unit
12px  = 1.5rem   (md)
16px  = 2rem     (lg) - Common use
24px  = 1.5rem   (xl)
32px  = 2rem     (2xl)
48px  = 3rem     (3xl)
64px  = 4rem     (4xl)
\`\`\`

### Tailwind Spacing Classes (Preferred)
\`\`\`
p-2   = 8px padding
p-4   = 16px padding
p-6   = 24px padding
m-2   = 8px margin
gap-4 = 16px gap
\`\`\`

### Layout Patterns

#### 1. Flex Layout (Most Common)
\`\`\`tsx
// Horizontal centering
<div className="flex items-center justify-center gap-4">
  <ProductImage />
  <ProductInfo />
</div>

// Space between
<div className="flex items-center justify-between">
  <h3>Product Name</h3>
  <Button>Buy</Button>
</div>

// Column with gap
<div className="flex flex-col gap-6">
  <ProductCard />
  <ProductCard />
</div>
\`\`\`

#### 2. Grid Layout (For Multi-Column)
\`\`\`tsx
// Responsive product grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  {products.map((product) => (
    <ProductCard key={product.id} product={product} />
  ))}
</div>
\`\`\`

#### 3. Container Pattern
\`\`\`tsx
// Page container with padding
<main className="w-full max-w-7xl mx-auto px-4 py-12">
  {/* Page content */}
</main>
\`\`\`

### Common Spacing Values
- Card padding: `p-6`
- Section gap: `gap-8`
- Component gap: `gap-4`
- Component padding: `px-4 py-2`

---

## 6. Interactive Patterns & States

### Button Variants

#### Default (Primary Action)
\`\`\`tsx
<Button variant="default">Add to Cart</Button>
// bg-primary text-primary-foreground hover:bg-primary/90
\`\`\`

#### Secondary (Grouped Actions)
\`\`\`tsx
<Button variant="secondary">Save for Later</Button>
// bg-secondary text-secondary-foreground hover:bg-secondary/80
\`\`\`

#### Outline (Less Prominent)
\`\`\`tsx
<Button variant="outline">View Details</Button>
// border bg-background shadow-xs hover:bg-accent
\`\`\`

#### Ghost (Minimal)
\`\`\`tsx
<Button variant="ghost">Skip</Button>
// hover:bg-accent hover:text-accent-foreground
\`\`\`

#### Destructive (Danger)
\`\`\`tsx
<Button variant="destructive">Delete</Button>
// bg-destructive text-white hover:bg-destructive/90
\`\`\`

### Button Sizes
- `sm`: `h-8 px-3` - Compact, form controls
- `default`: `h-9 px-4` - Standard, most buttons
- `lg`: `h-10 px-6` - Prominent, CTAs
- `icon`: `size-9` - Icon-only buttons
- `icon-sm`: `size-8` - Compact icons
- `icon-lg`: `size-10` - Large icons

### Interactive States

#### Hover
- Button: Slight background color shift
- Link: Underline or color change
- Card: Subtle shadow increase or scale (0.98)

#### Focus
- Visible focus ring: `ring-2 ring-ring/50`
- Color: Primary color
- Keyboard navigation must be obvious

#### Disabled
- Opacity: `opacity-50`
- Cursor: `cursor-not-allowed`
- Pointer events: `pointer-events-none`

#### Loading
- Spinner icon
- Button text hidden or changed
- Disable interaction: `disabled` attribute

### Form States

#### Valid Input
\`\`\`tsx
<input className="border-border focus:border-primary" />
\`\`\`

#### Invalid Input
\`\`\`tsx
<input className="border-destructive focus:ring-destructive/20" />
<span className="text-destructive text-sm">Required field</span>
\`\`\`

#### Focused Input
\`\`\`tsx
<input className="ring-2 ring-ring/50 border-ring" />
\`\`\`

---

## 7. Responsive Design

### Mobile-First Approach
Design for mobile first, then add breakpoints for larger screens.

### Breakpoints
| Prefix | Width | Common Device |
|--------|-------|----------------|
| (none) | 320px - 639px | Mobile phones |
| `sm:` | 640px+ | Large phones, tablets |
| `md:` | 768px+ | Tablets |
| `lg:` | 1024px+ | Laptops |
| `xl:` | 1280px+ | Desktops |
| `2xl:` | 1536px+ | Large screens |

### Responsive Patterns

#### Single Column → Multi Column
\`\`\`tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Cards stack on mobile, 2-3 columns on larger screens */}
</div>
\`\`\`

#### Hide/Show Elements
\`\`\`tsx
<div className="block lg:hidden">
  {/* Mobile menu - only shown on small screens */}
</div>

<div className="hidden lg:block">
  {/* Desktop menu - only shown on large screens */}
</div>
\`\`\`

#### Adjust Spacing
\`\`\`tsx
<section className="px-4 py-6 md:px-8 md:py-12">
  {/* 16px padding on mobile, 32px on desktop */}
</section>
\`\`\`

#### Adjust Font Sizes
\`\`\`tsx
<h1 className="text-2xl md:text-4xl lg:text-5xl">Heading</h1>
\`\`\`

---

## 8. Accessibility Guidelines

### WCAG 2.1 AA Compliance (Target)

#### Color Contrast
- Normal text: 4.5:1 contrast ratio minimum
- Large text (18px+): 3:1 contrast ratio minimum
- Use tools: https://webaim.org/resources/contrastchecker/

#### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Tab order must be logical
- Focus indicators must be visible
- Use native `<button>` and `<a>` elements

#### Screen Readers
- Use semantic HTML: `<main>`, `<nav>`, `<article>`, `<section>`
- Add ARIA labels where needed:
  \`\`\`tsx
  <button aria-label="Add to cart">
    <ShoppingCart />
  </button>
  \`\`\`
- Alt text for all images:
  \`\`\`tsx
  <img src="product.jpg" alt="Blue sustainable cotton t-shirt" />
  \`\`\`

#### Form Accessibility
- Always use `<label>` elements:
  \`\`\`tsx
  <label htmlFor="email">Email Address</label>
  <input id="email" type="email" />
  \`\`\`
- Error messages linked to inputs:
  \`\`\`tsx
  <input aria-invalid="true" aria-describedby="email-error" />
  <span id="email-error" className="text-destructive">Invalid email</span>
  \`\`\`

#### Motion & Animations
- Respect `prefers-reduced-motion`:
  \`\`\`tsx
  @media (prefers-reduced-motion: reduce) {
    * {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
  \`\`\`

#### Mobile Accessibility
- Touch targets at least 44x44px
- Readable without zooming (16px minimum)
- Responsive design works on all devices

---

## 9. Z-Index Stacking Context

### Hierarchy (Always Follow)
\`\`\`
0     - Default (page content)
10    - Sticky/Fixed Elements (navbar, sticky header)
20    - Dropdowns & Popovers (navigation menus, tooltips)
30    - Mobile Menu Backdrop (semi-transparent overlay)
40    - Mobile Menu Content (slide-out menu)
70    - Modal/Dialog Overlay (backdrop)
80    - Modal Content (content inside modal)
90    - Modal Controls (close button, nested modals)
100   - Tooltips & Tips (floating tips above all)
9999  - Special Cases (Cashfree payment SDK, external scripts)
\`\`\`

### CSS Classes (Predefined in globals.css)
\`\`\`tsx
<nav className="z-navbar">
  {/* Navigation at z-10 */}
</nav>

<div className="z-dropdown">
  {/* Dropdown menu at z-20 */}
</div>

<dialog className="z-modal-overlay">
  {/* Modal at z-70 */}
</dialog>

<div className="z-tooltip">
  {/* Tooltip at z-100 */}
</div>
\`\`\`

### Rules
- Never use arbitrary z-index values
- Only use predefined classes
- If new z-level needed, add to globals.css and update this section
- External SDKs (Cashfree) get z-9999

---

## 10. Animation Guidelines

### Performance First
- Use `transform` and `opacity` only (GPU accelerated)
- Avoid animating `width`, `height`, `top`, `left` (causes repaints)
- Keep animations under 400ms for interactions

### Timing Functions
- `ease-out`: Element entering (0ms → 300ms)
- `ease-in`: Element leaving (0ms → 200ms)
- `linear`: Continuous animations (loaders)
- Avoid `ease-in-out` for UI animations

### Common Animations (Predefined in globals.css)
\`\`\`css
.animate-slide-in-right  /* 1.2s ease-out */
.animate-slide-in-left   /* 1.2s ease-out */
.animate-slide-out-left  /* 1.2s ease-out */
.animate-slide-out-right /* 1.2s ease-out */
\`\`\`

### Animation Usage
\`\`\`tsx
// Page transitions
<div className="animate-slide-in-right">
  {/* Content slides in from right */}
</div>

// Hover animations
<div className="transition-transform hover:scale-105">
  {/* Subtle scale on hover */}
</div>

// Loading state
<div className="animate-spin">
  {/* Spinning loader */}
</div>
\`\`\`

### Motion Accessibility
Always include:
\`\`\`css
@media (prefers-reduced-motion: reduce) {
  .animate-slide-in-right,
  .animate-slide-in-left {
    animation: none;
  }
}
\`\`\`

---

## 11. Component Checklist

Before adding any new component, verify all items:

- [ ] **Naming**: Component name is clear, follows camelCase
- [ ] **Props**: All props have TypeScript types, defaults specified
- [ ] **Semantics**: Uses proper HTML elements (`<button>`, `<nav>`, etc.)
- [ ] **Accessibility**: 
  - [ ] ARIA labels where needed
  - [ ] Keyboard navigation works
  - [ ] Color contrast verified
  - [ ] Focus indicators visible
- [ ] **Styling**:
  - [ ] Uses CSS variables (colors, spacing)
  - [ ] Responsive design included
  - [ ] Dark mode support
  - [ ] Follows button/card patterns
- [ ] **States**:
  - [ ] Hover state defined
  - [ ] Focus state defined
  - [ ] Disabled state defined
  - [ ] Loading state (if applicable)
- [ ] **Reusability**:
  - [ ] Could this be a general component?
  - [ ] Are prop names intuitive?
  - [ ] Is it testable?
- [ ] **Documentation**:
  - [ ] JSDoc comment on component
  - [ ] Examples in COMPONENT_PATTERNS.md (if reusable)
  - [ ] Props documented
- [ ] **Files**:
  - [ ] Component in correct folder (`/components`)
  - [ ] No unused imports
  - [ ] No console.log statements
  - [ ] Follows 1 component per file rule

---

## 12. Quick Reference

### Most Common Classes
\`\`\`
// Colors
text-foreground           /* Default text */
text-primary             /* Important text */
text-muted-foreground    /* Subtle text */
bg-background            /* Page background */
bg-card                  /* Card background */
border-border            /* Border color */

// Spacing
p-4                      /* 16px padding */
px-6 py-4               /* 24px horizontal, 16px vertical */
gap-4                   /* 16px gap between items */
mb-6                    /* 24px margin-bottom */

// Layout
flex flex-col gap-4     /* Vertical stack with gap */
flex items-center justify-between  /* Horizontal with space */
grid grid-cols-1 md:grid-cols-2   /* Responsive columns */
w-full max-w-7xl mx-auto         /* Centered container */

// Interactive
hover:bg-primary/80              /* Hover state */
focus-visible:ring-2 ring-ring   /* Focus state */
disabled:opacity-50              /* Disabled state */
transition-all                   /* Smooth transitions */

// Responsive
md:text-lg                       /* Larger on tablets+ */
lg:flex hidden                   /* Hidden on mobile */
text-2xl md:text-3xl lg:text-4xl /* Responsive fonts */
\`\`\`

### Component Template
\`\`\`tsx
interface ComponentProps {
  children?: React.ReactNode
  className?: string
  // Add other props
}

export function Component({ children, className }: ComponentProps) {
  return (
    <div className={cn('flex items-center gap-4', className)}>
      {children}
    </div>
  )
}
\`\`\`

### Form Template
\`\`\`tsx
<form className="flex flex-col gap-6">
  <div className="flex flex-col gap-2">
    <label htmlFor="name" className="font-medium">Name</label>
    <input id="name" type="text" className="border rounded-md px-3 py-2" />
  </div>
  
  <button type="submit" className="bg-primary text-primary-foreground rounded-md py-2">
    Submit
  </button>
</form>
\`\`\`

### Card Template
\`\`\`tsx
<div className="bg-card border border-border rounded-lg p-6">
  <h3 className="font-serif font-bold text-lg mb-2">Title</h3>
  <p className="text-muted-foreground text-sm">Description</p>
</div>
\`\`\`

---

## When to Update This Document

Update this document when:
1. Adding new colors or color variables
2. Changing typography settings
3. Adding new animation types
4. Discovering a new reusable pattern
5. Updating accessibility guidelines
6. Changing breakpoint definitions

**All team members must refer to this document before creating components.**

---

Last Updated: April 5, 2026
