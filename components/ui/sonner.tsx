"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"

/**
 * Where notifications appear and how they stack. Mounted once in `app/layout.tsx`.
 *
 * The look of each notification is in `components/ui/notification.tsx` (`Notification`).
 * Show notifications with `import { toast } from "@/components/ui/notification"`.
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-center"
      offset={20}
      gap={10}
      visibleToasts={4}
      toastOptions={{ unstyled: true }}
      {...props}
    />
  )
}

export { Toaster }
