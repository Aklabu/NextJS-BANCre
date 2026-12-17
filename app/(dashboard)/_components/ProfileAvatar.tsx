"use client";

import { useState } from "react";
import { GoPerson } from "react-icons/go";

/** Turn the user's `profile_photo` path into a full URL, or null when there is no photo. */
export function getProfilePhotoUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^(https?:|blob:|data:)/i.test(path)) return path;
  const base = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}

type ProfileAvatarProps = {
  /** Full image URL; null/empty shows the person placeholder. */
  src?: string | null;
  alt?: string;
  /** Size and extra styles, e.g. "h-14 w-14". */
  className?: string;
  /** Size of the person icon, e.g. "text-xl". */
  iconClassName?: string;
  /** Placeholder colors. Defaults to light blue with a primary icon. */
  placeholderClassName?: string;
};

/**
 * Round profile photo. Shows a person icon when there is no photo
 * or when the image fails to load.
 */
export default function ProfileAvatar({
  src,
  alt = "Profile photo",
  className = "h-10 w-10",
  iconClassName = "text-lg",
  placeholderClassName = "bg-blue-50 text-primary",
}: ProfileAvatarProps) {
  // Remember which URL failed, so a new photo is tried again automatically
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !!src && failedSrc === src;

  if (!src || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center rounded-full ${placeholderClassName} ${className}`}
        aria-label="No profile photo"
        role="img"
      >
        <GoPerson className={iconClassName} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}
