"use client";
import { useState } from "react";
import { IoLocationOutline } from "react-icons/io5";
import {
  LuBuilding2,
  LuCalendar,
  LuWrench,
  LuParkingMeter as LuParkingCircle,
  LuFileText,
  LuTrash2,
  LuArrowRight,
} from "react-icons/lu";
import { TbRulerMeasure } from "react-icons/tb";
import { MdOutlineOtherHouses } from "react-icons/md";
import Image from "next/image";
import { useRouter } from "next/navigation";

const FALLBACK_IMAGE = "/images/SponsorDashboard.png";

const normalizeImageUrl = (url?: string | null) => {
  if (!url) return FALLBACK_IMAGE;

  const trimmed = url.trim();
  if (!trimmed) return FALLBACK_IMAGE;

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("/")
  ) {
    if (
      typeof window !== "undefined" &&
      window.location.protocol === "https:" &&
      trimmed.startsWith("http://")
    ) {
      return trimmed.replace(/^http:\/\//, "https://");
    }
    return trimmed;
  }

  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  if (!baseUrl) return trimmed;

  return `${baseUrl}/${trimmed.replace(/^\/+/, "")}`;
};

// ── API shape (full detail response) ────────────────────────────────────────

export interface PropertyDocument {
  id: number;
  file_url: string;
  uploaded_at: string;
}

export interface PropertyDetail {
  id: number;
  property: string;
  title: string;
  property_address: string;
  property_type: string;
  number_of_units?: number;
  rentable_area?: string;
  year_built?: number;
  year_renovated?: number | null;
  occupancy?: string;
  parking_spaces?: number;
  property_image_url?: string | null;
  thumbnail_url?: string | null;
  property_images?: string[];
  image_url?: string | null;
  image?: string | null;
  sponsor?: string;
  created_at?: string;
  updated_at?: string;
  documents?: PropertyDocument[];
  // list-only fields (map endpoint) — optional
  latitude?: string;
  longitude?: string;
  location: string;
  status: string;
  link?: string;
  link2?: string;
}

// ── Component ────────────────────────────────────────────────────────────────

type PropertyCardProps = {
  data: PropertyDetail;
  size?: "small" | "large";
  secondaryButtonText?: string;
  secondaryButtonClassName?: string;
  onSecondaryAction?: () => void;
  onRequestLoan?: () => void;
  onDelete?: () => void;
};

const sizeStyles = {
  small: "w-[380px] lg:w-full xl:w-[438px] h-auto",
  large: "w-full h-auto",
};

// Memorandum status badge (only for known statuses)
const STATUS_BADGE: Record<string, { label: string; className: string; dot: string }> = {
  published: { label: "Published", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500" },
  draft: { label: "Draft", className: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-500" },
};

const formatDate = (value?: string) => {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const PropertyCard = ({ data, size = "large", onDelete }: PropertyCardProps) => {
  const router = useRouter();

  const rawImage =
    data.thumbnail_url ||
    data.property_image_url ||
    (Array.isArray(data.property_images) && data.property_images.length > 0 ? data.property_images[0] : null) ||
    data.image_url ||
    data.image;

  const propertyImageSrc = normalizeImageUrl(rawImage);
  // Remember which URL failed so a new image is tried again
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageSrc = failedSrc === propertyImageSrc ? FALLBACK_IMAGE : propertyImageSrc;

  const status = STATUS_BADGE[(data.status || "").toLowerCase()];
  const created = formatDate(data.created_at);
  const documentCount = data.documents?.length;

  // Key facts, shown only when present
  const specs = [
    data.number_of_units !== undefined && { icon: <MdOutlineOtherHouses />, label: "Units", value: String(data.number_of_units) },
    data.rentable_area !== undefined && { icon: <TbRulerMeasure />, label: "Area", value: `${Number(data.rentable_area).toLocaleString()} sf` },
    data.occupancy !== undefined && { icon: <LuBuilding2 />, label: "Occupancy", value: `${data.occupancy}%` },
    data.year_built !== undefined && { icon: <LuCalendar />, label: "Built", value: String(data.year_built) },
    data.year_renovated != null && { icon: <LuWrench />, label: "Renovated", value: String(data.year_renovated) },
    data.parking_spaces !== undefined && { icon: <LuParkingCircle />, label: "Parking", value: String(data.parking_spaces) },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string }[];

  const openDetails = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/property/${data.id}`);
  };

  return (
    <div
      className={`group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-all duration-200 hover:border-gray-300 hover:shadow-md ${sizeStyles[size]}`}
    >
      {/* Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100">
        <Image
          src={imageSrc}
          alt={data.title || "Property"}
          fill
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          unoptimized
          onError={() => setFailedSrc(propertyImageSrc)}
        />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/25 to-transparent" />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex max-w-[calc(100%-4rem)] flex-wrap items-center gap-1.5">
          {data.property_type && (
            <span
              className="max-w-full truncate rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-gray-800 shadow-sm backdrop-blur"
              title={data.property_type}
            >
              {data.property_type}
            </span>
          )}
          {status && (
            <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-semibold ring-1 ring-inset shadow-sm ${status.className}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
              {status.label}
            </span>
          )}
        </div>

        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="Delete property"
            aria-label="Delete property"
            className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-gray-600 opacity-0 shadow-sm backdrop-blur transition-all hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
          >
            <LuTrash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-base font-semibold text-gray-900" title={data.title}>
          {data.title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500" title={data.location}>
          <IoLocationOutline className="shrink-0 text-gray-400" />
          <span className="truncate">{data.location || "No address"}</span>
        </p>

        {specs.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-gray-200 bg-gray-200">
            {specs.slice(0, 6).map((spec) => (
              <div key={spec.label} className="bg-white px-3 py-2">
                <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                  <span className="text-gray-400">{spec.icon}</span>
                  {spec.label}
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-gray-900">{spec.value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex-1" />

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
          <div className="flex min-w-0 items-center gap-3 text-xs text-gray-500">
            {created && (
              <span className="inline-flex items-center gap-1.5">
                <LuCalendar className="h-3.5 w-3.5 text-gray-400" />
                Added {created}
              </span>
            )}
            {documentCount !== undefined && (
              <span className="inline-flex items-center gap-1.5">
                <LuFileText className="h-3.5 w-3.5 text-gray-400" />
                {documentCount} doc{documentCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={openDetails}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#0D4DA5] hover:text-[#0A3D84]"
          >
            View details
            <LuArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
