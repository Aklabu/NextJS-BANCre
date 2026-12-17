"use client"

/**
 * Shared notification (toast) design and API for the whole app.
 *
 * Use it everywhere instead of importing from "sonner":
 *
 *   import { toast } from "@/components/ui/notification"
 *
 *   toast.success("Profile updated")
 *   toast.error("Couldn't save", { description: "Please try again." })
 *   toast.warning("Some fields are missing")
 *   toast.info("Generation started")
 *   const id = toast.loading("Saving...")      // later: toast.success("Saved", { id })
 *   toast.error("AI unavailable", { action: { label: "Retry", onClick: retry } })
 *   toast.dismiss(id)
 *
 * To change how every notification looks, edit `Notification` and `VARIANTS` below.
 * Placement, timing and stacking live in `components/ui/sonner.tsx` (the <Toaster />).
 */

import * as React from "react"
import { toast as sonnerToast, type ExternalToast } from "sonner"
import {
  CircleAlert,
  CircleCheck,
  Info,
  Loader2,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react"

export type NotificationType = "success" | "error" | "warning" | "info" | "loading"

type Variant = {
  icon: LucideIcon
  /** left accent bar */
  accent: string
  /** circle behind the icon */
  iconBg: string
  iconColor: string
  /** extra classes on the icon (e.g. spin) */
  iconClass?: string
}

/** Colors and icons per notification type. */
export const VARIANTS: Record<NotificationType, Variant> = {
  success: { icon: CircleCheck, accent: "bg-emerald-500", iconBg: "bg-emerald-50", iconColor: "text-emerald-600" },
  error: { icon: CircleAlert, accent: "bg-red-500", iconBg: "bg-red-50", iconColor: "text-red-600" },
  warning: { icon: TriangleAlert, accent: "bg-amber-500", iconBg: "bg-amber-50", iconColor: "text-amber-600" },
  info: { icon: Info, accent: "bg-primary", iconBg: "bg-blue-50", iconColor: "text-primary" },
  loading: { icon: Loader2, accent: "bg-gray-300", iconBg: "bg-gray-100", iconColor: "text-gray-500", iconClass: "animate-spin" },
}

export type NotificationAction = {
  label: string
  onClick: () => void
}

export type NotificationProps = {
  type: NotificationType
  title: React.ReactNode
  description?: React.ReactNode
  action?: NotificationAction
  /** Hide the × button (used for loading notifications). */
  hideClose?: boolean
  onClose?: () => void
}

/** The visual design of a single notification. */
export function Notification({ type, title, description, action, hideClose, onClose }: NotificationProps) {
  const variant = VARIANTS[type]
  const Icon = variant.icon

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      className={
        "relative flex w-[calc(100vw-2rem)] sm:w-[380px] items-start gap-3 overflow-hidden " +
        "rounded-xl border border-gray-200 bg-white py-3.5 pl-4 pr-10 font-sans " +
        "shadow-[0_10px_30px_-8px_rgba(15,23,42,0.18),0_2px_6px_-2px_rgba(15,23,42,0.08)]"
      }
    >
      {/* accent bar */}
      <span className={`absolute inset-y-0 left-0 w-1 ${variant.accent}`} aria-hidden />

      {/* icon */}
      <span
        className={`flex size-8 shrink-0 items-center justify-center rounded-full ${variant.iconBg} ${variant.iconColor}`}
        aria-hidden
      >
        <Icon className={`size-[18px] ${variant.iconClass ?? ""}`} strokeWidth={2.25} />
      </span>

      {/* text */}
      <div className="min-w-0 flex-1 self-center">
        <p className="text-sm font-semibold leading-5 text-gray-900 break-words">{title}</p>
        {description && (
          <p className="mt-0.5 text-xs leading-[18px] text-gray-500 break-words">{description}</p>
        )}
      </div>

      {/* action */}
      {action && (
        <button
          type="button"
          onClick={() => {
            action.onClick()
            onClose?.()
          }}
          className="ml-1 shrink-0 self-center rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
        >
          {action.label}
        </button>
      )}

      {/* close */}
      {!hideClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="absolute right-2.5 top-2.5 inline-flex size-6 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// API (same shape as sonner's `toast`, so call sites look the same)
// ---------------------------------------------------------------------------

export type NotifyOptions = {
  /** Reuse an id to replace an existing notification (e.g. loading → success). */
  id?: string | number
  description?: React.ReactNode
  /** ms; default 4000, loading stays until replaced or dismissed. */
  duration?: number
  action?: NotificationAction
  onDismiss?: ExternalToast["onDismiss"]
  onAutoClose?: ExternalToast["onAutoClose"]
}

const DEFAULT_DURATION = 4000

function show(type: NotificationType, title: React.ReactNode, options: NotifyOptions = {}) {
  const { id, description, duration, action, onDismiss, onAutoClose } = options
  return sonnerToast.custom(
    (toastId) => (
      <Notification
        type={type}
        title={title}
        description={description}
        action={action}
        hideClose={type === "loading"}
        onClose={() => sonnerToast.dismiss(toastId)}
      />
    ),
    {
      id,
      duration: duration ?? (type === "loading" ? Infinity : DEFAULT_DURATION),
      onDismiss,
      onAutoClose,
    },
  )
}

type Notify = ((title: React.ReactNode, options?: NotifyOptions) => string | number) & {
  success: (title: React.ReactNode, options?: NotifyOptions) => string | number
  error: (title: React.ReactNode, options?: NotifyOptions) => string | number
  warning: (title: React.ReactNode, options?: NotifyOptions) => string | number
  info: (title: React.ReactNode, options?: NotifyOptions) => string | number
  loading: (title: React.ReactNode, options?: NotifyOptions) => string | number
  dismiss: (id?: string | number) => string | number
}

/** App-wide notifications. `toast("...")` on its own shows an info notification. */
export const toast: Notify = Object.assign(
  (title: React.ReactNode, options?: NotifyOptions) => show("info", title, options),
  {
    success: (title: React.ReactNode, options?: NotifyOptions) => show("success", title, options),
    error: (title: React.ReactNode, options?: NotifyOptions) => show("error", title, options),
    warning: (title: React.ReactNode, options?: NotifyOptions) => show("warning", title, options),
    info: (title: React.ReactNode, options?: NotifyOptions) => show("info", title, options),
    loading: (title: React.ReactNode, options?: NotifyOptions) => show("loading", title, options),
    dismiss: (id?: string | number) => sonnerToast.dismiss(id),
  },
)
