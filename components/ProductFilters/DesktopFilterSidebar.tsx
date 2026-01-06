"use client"

import { Button } from "@/components/ui/button"

interface DesktopFilterSidebarProps {
  categories: string[]
  colors: string[]
  selectedCategories: string[]
  selectedColors: string[]
  onCategoryToggle: (category: string) => void
  onColorToggle: (color: string) => void
  onApplyFilters: () => void
  onClearFilters: () => void
}

export function DesktopFilterSidebar({
  categories,
  colors,
  selectedCategories,
  selectedColors,
  onCategoryToggle,
  onColorToggle,
  onApplyFilters,
  onClearFilters,
}: DesktopFilterSidebarProps) {
  return (
    <aside className="hidden lg:block space-y-8 sticky top-24 self-start">
      {/* Categories */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium uppercase tracking-wider">Category</h3>
        <div className="space-y-3">
          {categories.map((category) => (
            <label key={category} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => onCategoryToggle(category)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
              />
              <span className="text-sm group-hover:text-foreground transition-colors">{category}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium uppercase tracking-wider">Color</h3>
        <div className="space-y-3">
          {colors.map((colorHex) => (
            <label key={colorHex} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={selectedColors.includes(colorHex)}
                onChange={() => onColorToggle(colorHex)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
              />
              <div className="w-6 h-6 rounded-full border-2 border-border" style={{ backgroundColor: colorHex }} />
              <span className="text-sm group-hover:text-foreground transition-colors">{colorHex}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-border">
        <Button onClick={onApplyFilters} className="w-full transition-all active:scale-95 active:bg-primary/80">
          Apply Filters
        </Button>
        <Button
          onClick={onClearFilters}
          variant="outline"
          className="w-full bg-transparent transition-all active:scale-95 active:bg-muted"
        >
          Clear Filters
        </Button>
      </div>
    </aside>
  )
}
