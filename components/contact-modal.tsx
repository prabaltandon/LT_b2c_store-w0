"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Mail } from "lucide-react"

interface ContactModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ContactModal({ open, onOpenChange }: ContactModalProps) {
  const email = "hello@lagorithreads.co.in"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl md:text-2xl">Contact Us</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center space-y-6 py-8">
          <div className="bg-primary/10 p-4 rounded-full">
            <Mail className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">Email us at</p>
            <a
              href={`mailto:${email}`}
              className="text-lg md:text-xl font-medium text-primary hover:underline break-all"
            >
              {email}
            </a>
          </div>
          <p className="text-sm text-muted-foreground text-center">We&apos;ll get back to you as soon as possible.</p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
