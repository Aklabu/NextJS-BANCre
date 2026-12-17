"use client";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Image from "next/image";
import {
  LuArrowLeft,
  LuBuilding2,
  LuCalendar,
  LuCalendarClock,
  LuCar,
  LuChevronLeft,
  LuChevronRight,
  LuCircleAlert,
  LuExternalLink,
  LuFileText,
  LuHouse,
  LuImage,
  LuMapPin,
  LuNavigation,
  LuRuler,
  LuSparkles,
  LuUsers,
  LuWrench,
} from "react-icons/lu";
import { fetchProperty } from "../../../_api/properties-api";
import type { PropertyResponse } from "../../../_api/properties-api";

const FALLBACK_IMAGE = "/images/SponsorDashboard.png";

const CARD = "rounded-xl border border-[#E5E7EB] bg-white shadow-sm";
const CARD_HEADER = "flex items-center justify-between gap-3 border-b border-gray-200 px-5 py-3.5";
const CARD_TITLE = "text-sm font-semibold text-gray-900";

const formatDate = (value?: string) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
};

const getDocumentName = (doc: PropertyResponse["documents"][0]) => {
  if (!doc.file_url) return `Document ${doc.id}`;
  try {
    const urlPath = doc.file_url.split("/").pop() || "";
    return decodeURIComponent(urlPath).split("?")[0].split("#")[0] || `Document ${doc.id}`;
  } catch {
    return `Document ${doc.id}`;
  }
};

const getExtension = (name: string) => {
  const ext = name.split(".").pop();
  return ext && ext !== name ? ext.toUpperCase().slice(0, 4) : "FILE";
};

const isPresent = (value: unknown) => value !== undefined && value !== null && value !== "";

// ── Component ────────────────────────────────────────────────────────────────

const PropertyDetailsPage = () => {
  const params = useParams();
  const router = useRouter();
  const propertyId = params?.id as string;

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const { data: property, isLoading, error } = useQuery<PropertyResponse, Error>({
    queryKey: ["property", propertyId],
    queryFn: () => fetchProperty(Number(propertyId)),
    staleTime: 60 * 1000,
    enabled: !!propertyId && !isNaN(Number(propertyId)),
    retry: (failureCount, err) => {
      const message = err?.message || "";
      if (message.includes("not found") || message.includes("permission") || message.includes("Authentication")) {
        return false;
      }
      return failureCount < 2;
    },
  });

  const hasCoordinates = Boolean(property?.latitude && property?.longitude);

  const openInGoogleMaps = () => {
    if (hasCoordinates) window.open(`https://www.google.com/maps?q=${property!.latitude},${property!.longitude}`, "_blank");
  };

  const getDirections = () => {
    if (hasCoordinates) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${property!.latitude},${property!.longitude}`, "_blank");
    }
  };

  const handleViewMemorandum = () => {
    if (property?.memorandum_id) router.push(`/memorandum/${property.memorandum_id}`);
  };

  const handleGenerateMemorandum = () => {
    if (property?.id) {
      // The processing page picks this up and continues with the existing property
      sessionStorage.setItem("existingPropertyId", String(property.id));
      router.push("/processing");
    }
  };

  // ── Error ──
  if (error) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className={`${CARD} w-full max-w-md p-8 text-center`}>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-xl text-red-600">
            <LuCircleAlert />
          </div>
          <h2 className="text-lg font-semibold text-gray-900">Unable to load property</h2>
          <p className="mt-1 text-sm text-gray-500">{error?.message || "Failed to load property details"}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => router.push("/memorandum")}
              className="h-10 rounded-md border border-[#D1D5DB] bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              All properties
            </button>
            <button
              onClick={() => router.back()}
              className="h-10 rounded-lg bg-[#0D4DA5] px-4 text-sm font-medium text-white hover:bg-[#0A3D84]"
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Loading ──
  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
        <div className="h-8 w-2/3 animate-pulse rounded bg-gray-200" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="aspect-[16/9] animate-pulse rounded-xl bg-gray-200" />
            <div className="h-40 animate-pulse rounded-xl bg-gray-200" />
          </div>
          <div className="space-y-6">
            <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
            <div className="h-48 animate-pulse rounded-xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  // ── Not found ──
  if (!property) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className={`${CARD} w-full max-w-md p-8 text-center`}>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-500">
            <LuBuilding2 />
          </div>
          <p className="text-base font-semibold text-gray-900">Property not found</p>
          <button
            onClick={() => router.back()}
            className="mt-5 h-10 rounded-lg bg-[#0D4DA5] px-4 text-sm font-medium text-white hover:bg-[#0A3D84]"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  // Cover first, then gallery photos (no duplicates)
  const images = Array.from(
    new Set([property.property_image_url, ...(property.property_photos_urls || [])].filter(Boolean) as string[]),
  );
  const activeIndex = Math.min(selectedImageIndex, Math.max(images.length - 1, 0));
  const activeImage = images[activeIndex] || FALLBACK_IMAGE;
  const showPrev = () => setSelectedImageIndex((i) => (i - 1 + images.length) % images.length);
  const showNext = () => setSelectedImageIndex((i) => (i + 1) % images.length);

  const facts = [
    { label: "Units", value: isPresent(property.number_of_units) ? String(property.number_of_units) : null, icon: <LuHouse /> },
    {
      label: "Rentable area",
      value: isPresent(property.rentable_area) ? `${Number(property.rentable_area).toLocaleString()} sq ft` : null,
      icon: <LuRuler />,
    },
    { label: "Occupancy", value: isPresent(property.occupancy) ? `${property.occupancy}%` : null, icon: <LuUsers /> },
    { label: "Year built", value: isPresent(property.year_built) ? String(property.year_built) : null, icon: <LuCalendar /> },
    { label: "Year renovated", value: isPresent(property.year_renovated) ? String(property.year_renovated) : null, icon: <LuWrench /> },
    { label: "Parking spaces", value: isPresent(property.parking_spaces) ? String(property.parking_spaces) : null, icon: <LuCar /> },
  ];

  const documents = property.documents || [];
  const hasMemorandum = Boolean(property.memorandum_id);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex min-w-0 items-center gap-2 text-sm text-gray-500">
        <button onClick={() => router.back()} className="inline-flex items-center gap-1.5 hover:text-[#0D4DA5]">
          <LuArrowLeft className="h-4 w-4" />
          My properties
        </button>
        <span className="text-gray-300">/</span>
        <span className="truncate font-medium text-gray-900" title={property.property_name}>
          {property.property_name}
        </span>
      </nav>

      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {property.property_type && (
              <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-semibold text-blue-600">
                {property.property_type}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                hasMemorandum ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-600"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${hasMemorandum ? "bg-emerald-500" : "bg-gray-400"}`} />
              {hasMemorandum ? "Memorandum ready" : "No memorandum"}
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-tight text-gray-900 lg:text-3xl">{property.property_name}</h1>
          <p className="mt-1.5 flex items-start gap-1.5 text-sm text-gray-500">
            <LuMapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
            {property.property_address}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {hasCoordinates && (
            <button
              onClick={openInGoogleMaps}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D1D5DB] bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <LuMapPin className="h-4 w-4" />
              View on map
            </button>
          )}
          {hasMemorandum ? (
            <button
              onClick={handleViewMemorandum}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0D4DA5] px-4 text-sm font-medium text-white hover:bg-[#0A3D84]"
            >
              <LuFileText className="h-4 w-4" />
              View memorandum
            </button>
          ) : (
            <button
              onClick={handleGenerateMemorandum}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0D4DA5] px-4 text-sm font-medium text-white hover:bg-[#0A3D84]"
            >
              <LuSparkles className="h-4 w-4" />
              Generate memorandum
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* ── Main column ── */}
        <div className="min-w-0 space-y-6 lg:col-span-2">
          {/* Gallery */}
          <section className={`${CARD} overflow-hidden`}>
            <div className="group relative aspect-[16/9] w-full bg-gray-100">
              <Image src={activeImage} alt={property.property_name} fill className="object-cover" unoptimized priority />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    title="Previous photo"
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-gray-700 opacity-0 shadow-sm transition-opacity hover:bg-white focus:opacity-100 group-hover:opacity-100"
                  >
                    <LuChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    title="Next photo"
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-gray-700 opacity-0 shadow-sm transition-opacity hover:bg-white focus:opacity-100 group-hover:opacity-100"
                  >
                    <LuChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 text-[11px] font-medium text-white">
                <LuImage className="h-3.5 w-3.5" />
                {images.length > 0 ? `${activeIndex + 1} / ${images.length}` : "No photos"}
              </span>
              {activeIndex === 0 && property.property_image_url && (
                <span className="absolute left-3 top-3 rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                  Cover Image
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {images.map((src, index) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    aria-label={`Show photo ${index + 1}`}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg transition ${
                      index === activeIndex ? "ring-2 ring-[#0D4DA5] ring-offset-2" : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={src} alt={`Photo ${index + 1}`} fill className="object-cover" unoptimized />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Key facts */}
          <section className={CARD}>
            <div className={CARD_HEADER}>
              <h2 className={CARD_TITLE}>Property facts</h2>
            </div>
            <div className="grid grid-cols-2 gap-px bg-gray-200 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-center gap-3 bg-white px-5 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0D4DA5]">
                    {fact.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">{fact.label}</p>
                    <p className={`truncate text-base font-semibold ${fact.value ? "text-gray-900" : "text-gray-300"}`}>
                      {fact.value ?? "—"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Documents */}
          <section className={CARD}>
            <div className={CARD_HEADER}>
              <h2 className={CARD_TITLE}>Documents</h2>
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">{documents.length}</span>
            </div>
            {documents.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {documents.map((doc) => {
                  const name = getDocumentName(doc);
                  return (
                    <li key={doc.id} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[9px] font-bold text-[#0D4DA5]">
                        {getExtension(name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-900" title={name}>{name}</p>
                        <p className="text-xs text-gray-500">Uploaded {formatDate(doc.uploaded_at)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => window.open(doc.file_url, "_blank")}
                        title="Open document"
                        aria-label={`Open ${name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-blue-50 hover:text-[#0D4DA5]"
                      >
                        <LuExternalLink className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-5 py-8 text-center text-sm text-gray-500">No documents for this property</p>
            )}
          </section>

          {/* Location */}
          <section className={`${CARD} overflow-hidden`}>
            <div className={CARD_HEADER}>
              <h2 className={CARD_TITLE}>Location</h2>
              {hasCoordinates && (
                <button onClick={getDirections} className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D4DA5] hover:underline">
                  <LuNavigation className="h-3.5 w-3.5" />
                  Get directions
                </button>
              )}
            </div>
            {hasCoordinates ? (
              <iframe
                src={`https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""}&q=${property.latitude},${property.longitude}&zoom=15`}
                title="Property location"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full"
              />
            ) : (
              <div className="flex h-48 flex-col items-center justify-center gap-2 bg-gray-50 text-sm text-gray-500">
                <LuMapPin className="h-6 w-6 text-gray-400" />
                Location data not available
              </div>
            )}
          </section>
        </div>

        {/* ── Sidebar ── */}
        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          {/* Memorandum */}
          <section className={`${CARD} p-5`}>
            <div className="flex items-start gap-3">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  hasMemorandum ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-[#0D4DA5]"
                }`}
              >
                {hasMemorandum ? <LuFileText /> : <LuSparkles />}
              </div>
              <div>
                <h2 className={CARD_TITLE}>Investment memorandum</h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  {hasMemorandum
                    ? "An AI-generated memorandum exists for this property."
                    : "Generate an AI memorandum from this property's details and documents."}
                </p>
              </div>
            </div>
            <button
              onClick={hasMemorandum ? handleViewMemorandum : handleGenerateMemorandum}
              className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0D4DA5] text-sm font-medium text-white hover:bg-[#0A3D84]"
            >
              {hasMemorandum ? "Open memorandum" : "Generate memorandum"}
              <LuChevronRight className="h-4 w-4" />
            </button>
          </section>

          {/* Overview */}
          <section className={CARD}>
            <div className={CARD_HEADER}>
              <h2 className={CARD_TITLE}>Overview</h2>
            </div>
            <dl className="divide-y divide-gray-100 text-sm">
              {[
                { label: "Property type", value: property.property_type || "—" },
                { label: "Photos", value: String(images.length) },
                { label: "Documents", value: String(documents.length) },
                { label: "Created", value: formatDate(property.created_at), icon: <LuCalendar className="h-3.5 w-3.5" /> },
                { label: "Last updated", value: formatDate(property.updated_at), icon: <LuCalendarClock className="h-3.5 w-3.5" /> },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 px-5 py-3">
                  <dt className="flex items-center gap-1.5 text-gray-500">
                    {row.icon}
                    {row.label}
                  </dt>
                  <dd className="truncate font-medium text-gray-900" title={row.value}>{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Coordinates */}
          {hasCoordinates && (
            <section className={CARD}>
              <div className={CARD_HEADER}>
                <h2 className={CARD_TITLE}>Coordinates</h2>
              </div>
              <div className="space-y-3 px-5 py-4 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Latitude</p>
                    <p className="font-mono text-gray-900">{Number(property.latitude).toFixed(6)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Longitude</p>
                    <p className="font-mono text-gray-900">{Number(property.longitude).toFixed(6)}</p>
                  </div>
                </div>
                {property.place_id && (
                  <div>
                    <p className="text-xs text-gray-500">Place ID</p>
                    <p className="truncate font-mono text-xs text-gray-700" title={property.place_id}>
                      {property.place_id}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};

export default PropertyDetailsPage;
