export const productDetailsStyles = {
  // Section container styling
  section: {
    container: "border border-border rounded-lg overflow-hidden",
    header: "w-full flex items-center justify-between px-3 py-2 hover:bg-muted/50 transition-colors",
    headerDisabled: "disabled:cursor-not-allowed",
    title: "text-xs font-bold uppercase tracking-wider text-foreground",
    chevron: "w-4 h-4 text-muted-foreground transition-transform duration-300 flex-shrink-0",
    chevronOpen: "rotate-180",
  },

  // Content styling
  content: {
    container: "border-t border-border px-4 py-3 bg-background",
    empty: "border-t border-border px-4 py-3 bg-muted/20 text-muted-foreground text-xs italic",
  },

  // Materials list styling (for consistency with existing pattern)
  materials: {
    container: "mt-4",
    title: "text-sm font-medium uppercase tracking-wider mb-3",
    list: "space-y-2",
    item: "flex items-start gap-3 text-sm",
    icon: "w-4 h-4 mt-0.5 flex-shrink-0",
  },

  // Product info section styling
  productInfo: {
    container: "flex flex-col gap-4",
    nameContainer: "space-y-1",
    name: "text-2xl font-serif",
    category: "text-xs uppercase tracking-widest text-muted-foreground",
    colorContainer: "flex items-center gap-3 mb-2",
    colorSwatch: "w-6 h-6 rounded-full border-2 border-border",
    colorText: "text-sm text-muted-foreground",
  },

  // Button styling
  buttons: {
    primary:
      "inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors",
    closeButton:
      "absolute top-4 right-4 bg-muted hover:bg-muted/80 text-foreground p-2 rounded-md transition-colors z-90",
  },

  // Modal styling
  modal: {
    overlay: "fixed inset-0 bg-black/50 backdrop-blur-sm z-70 flex items-center justify-center p-4",
    content: "bg-background rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto relative",
    grid: "grid md:grid-cols-2 gap-6 p-6 pt-12",
  },
}

export type ProductDetailsStyles = typeof productDetailsStyles
