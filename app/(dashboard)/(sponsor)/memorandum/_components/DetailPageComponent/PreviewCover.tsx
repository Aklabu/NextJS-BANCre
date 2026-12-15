"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Building2, Calendar, type LucideIcon } from "lucide-react";
import { PreviewCoverProps } from "@/types/memorandum-detail";

//========== Preview Cover Component ===========

/** The API may return uploaded files as a path on the backend. */
const resolveImageUrl = (url: string) => {
  if (!/^\/?media\//.test(url)) return url;
  const baseUrl = (process.env.NEXT_PUBLIC_BASE_URL || "").replace(/\/+$/, "");
  return `${baseUrl}/${url.replace(/^\//, "")}`;
};

const PreviewCover: React.FC<PreviewCoverProps> = ({
  presentedBy,
  confidential,
  investmentOpportunity,
  propertyName,
  location,
  stats,
  offeringDate,
  coverImage,
}) => {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const photo =
    coverImage && coverImage !== failedImage ? resolveImageUrl(coverImage) : null;

  const facts = (
    <div className="flex w-fit items-center gap-3 rounded-xl bg-white px-4 py-2.5 shadow-lg @xs:pl-2.5">
      {stats.yearBuilt > 0 && (
        <>
          <CoverFact
            icon={Building2}
            label="Year built"
            value={String(stats.yearBuilt)}
          />
          <span className="h-9 w-px bg-gray-200" />
        </>
      )}
      <CoverFact icon={Calendar} label="Date" value={offeringDate} />
    </div>
  );

  return (
    <section
      className={`mb-8 grid w-full gap-6 rounded-3xl bg-[#EEF2F8] p-4 text-[#0A2A5E] lg:p-5 ${
        photo
          ? "lg:min-h-[480px] lg:grid-cols-[minmax(0,1fr)_minmax(300px,38%)]"
          : "lg:min-h-[380px]"
      }`}
    >
      <div className="flex min-w-0 flex-col items-start justify-between gap-10 p-2 sm:p-4 lg:p-5">
        <p className="inline-flex max-w-full items-center gap-2.5 rounded-full bg-white px-4 py-2 text-sm font-semibold">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#1D5BD6]" />
          <span className="truncate">Presented by {presentedBy}</span>
        </p>

        <div className="w-full">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#1D5BD6]">
            {investmentOpportunity}
          </p>
          <h1 className="text-3xl font-semibold leading-tight break-words sm:text-4xl xl:text-5xl">
            {propertyName}
          </h1>
          {location && (
            <p className="mt-3 text-base text-[#4A5F8C] md:text-lg">{location}</p>
          )}
        </div>

        <div className="@container flex w-full flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-2.5 text-sm font-semibold">
            {confidential && (
              <span className="whitespace-nowrap rounded-full border border-[#0A2A5E] bg-[#0A2A5E] px-4 py-1.5 text-white">
                Confidential
              </span>
            )}
            <span className="whitespace-nowrap rounded-full border border-[#0A2A5E] px-4 py-1.5">
              For qualified investors only
            </span>
          </div>
          {!photo && facts}
        </div>
      </div>

      {photo && (
        <div className="@container relative min-h-80 overflow-hidden rounded-2xl bg-[#CFDCF2]">
          <Image
            src={photo}
            alt={propertyName}
            fill
            priority
            unoptimized
            className="object-cover"
            onError={() => setFailedImage(coverImage ?? null)}
          />
          <div className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)]">
            {facts}
          </div>
        </div>
      )}
    </section>
  );
};

const CoverFact: React.FC<{
  icon: LucideIcon;
  label: string;
  value: string;
}> = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-2">
    <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E3ECFB] text-[#1D5BD6] @xs:flex">
      <Icon className="h-4 w-4" aria-hidden />
    </span>
    <div className="whitespace-nowrap">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#4A5F8C]">
        {label}
      </p>
      <p className="text-base font-semibold leading-tight">{value}</p>
    </div>
  </div>
);

export default PreviewCover;
