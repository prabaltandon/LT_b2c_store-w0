"use client"

import { Button } from "@/components/ui/button"
import { X } from "lucide-react"

interface MobileFilterDrawerProps {
  isOpen: boolean
  onClose: () => void
  categories: string[]
  colors: string[]
  selectedCategories: string[]
  selectedColors: string[]
  onCategoryToggle: (category: string) => void
  onColorToggle: (color: string) => void
  onApplyFilters: () => void
  onClearFilters: () => void
}

export function MobileFilterDrawer({
  isOpen,
  onClose,
  categories,
  colors,
  selectedCategories,
  selectedColors,
  onCategoryToggle,
  onColorToggle,
  onApplyFilters,
  onClearFilters,
}: MobileFilterDrawerProps) {
  if (!isOpen) return null

  const handleApply = () => {
    onApplyFilters()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-background shadow-xl overflow-y-auto">
        <div className="sticky top-0 bg-background border-b border-border px-4 py-4 flex items-center justify-between">
          <h2 className="text-lg font-medium">Filters</h2>
          <button onClick={onClose} className="p-2">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-8">
          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase tracking-wider">Category</h3>
            <div className="space-y-3">
              {categories.map((category) => (
                <label key={category} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => onCategoryToggle(category)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm">{category}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase tracking-wider">Color</h3>
            <div className="space-y-3">
              {colors.map((colorHex) => (
                <label key={colorHex} className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedColors.includes(colorHex)}
                    onChange={() => onColorToggle(colorHex)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <div className="w-6 h-6 rounded-full border-2 border-border" style={{ backgroundColor: colorHex }} />
                  <span className="text-sm">{colorHex}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="sticky bottom-0 bg-background border-t border-border p-4 space-y-2">
          <Button className="w-full transition-all active:scale-95 active:bg-primary/80" onClick={handleApply}>
            Apply Filters
          </Button>
          <Button
            variant="outline"
            className="w-full bg-transparent transition-all active:scale-95 active:bg-muted"
            onClick={onClearFilters}
          >
            Clear Filters
          </Button>
        </div>
      </div>
    </div>
  )
}
