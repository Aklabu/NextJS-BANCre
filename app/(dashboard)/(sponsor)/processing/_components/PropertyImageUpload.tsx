"use client";

import React, { useMemo, useEffect, useRef } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, ImagePlus, Star, X } from "lucide-react";
import type { ImageItem } from "./useFileUpload";

type PropertyImageUploadProps = {
  images: ImageItem[];
  onAddImages: (files: File[]) => void;
  onRemoveImage: (imageId: string) => void;
  onMoveImage?: (imageId: string, toIndex: number) => void;
  maxImages?: number;
};

export const PropertyImageUpload = ({
  images,
  onAddImages,
  onRemoveImage,
  onMoveImage,
  maxImages = 10,
}: PropertyImageUploadProps) => {
  const [isDragging, setIsDragging] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [dragOverId, setDragOverId] = React.useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const imagePreviews = useMemo(
    () =>
      images.map((image) => ({
        ...image,
        url: image.source === "upload" ? URL.createObjectURL(image.file) : image.url,
      })),
    [images]
  );

  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) => {
        if (preview.source === "upload") {
          URL.revokeObjectURL(preview.url);
        }
      });
    };
  }, [imagePreviews]);

  const handleSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    onAddImages(Array.from(e.target.files));
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    onAddImages(Array.from(e.dataTransfer.files));
  };

  return (
    <div className="rounded-2xl border border-[#E5E7EB] p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <Label className="text-sm font-semibold text-gray-800">Property Images</Label>
          <p className="text-xs text-[#4A5565] mt-1">
            Upload property images (max {maxImages} images).
          </p>
        </div>
        <span className="text-xs text-[#4A5565]">
          {images.length}/{maxImages}
        </span>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          isDragging ? "border-blue-500 bg-blue-50" : "border-[#D1D5DB]"
        }`}
      >
        <div className="flex justify-center mb-3">
          <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
            <ImagePlus className="h-6 w-6 text-blue-600" />
          </div>
        </div>
        <p className="text-sm text-gray-700 mb-2">Drag and drop property images here</p>
        <p className="text-xs text-[#4A5565] mb-4">or browse from your device</p>

        <Input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center rounded-md border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Browse Images
        </button>
      </div>

      {imagePreviews.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {imagePreviews.map((preview, index) => (
            <div
              key={preview.id}
              draggable={!!onMoveImage}
              onClick={() =>
                onMoveImage && setSelectedId((cur) => (cur === preview.id ? null : preview.id))
              }
              onDragStart={(e) => {
                setDraggedId(preview.id);
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(e) => {
                if (!draggedId) return;
                e.preventDefault();
                e.stopPropagation();
                setDragOverId(preview.id);
              }}
              onDragLeave={() => setDragOverId((cur) => (cur === preview.id ? null : cur))}
              onDrop={(e) => {
                if (!draggedId) return;
                e.preventDefault();
                e.stopPropagation();
                onMoveImage?.(draggedId, index);
                setDraggedId(null);
                setDragOverId(null);
              }}
              onDragEnd={() => {
                setDraggedId(null);
                setDragOverId(null);
              }}
              className={`group relative aspect-[4/3] overflow-hidden rounded-xl border bg-[#F9FAFB] transition ${
                index === 0 ? "border-2 border-blue-600" : "border-[#E5E7EB]"
              } ${onMoveImage ? "cursor-grab active:cursor-grabbing" : ""} ${
                selectedId === preview.id ? "ring-4 ring-blue-300 ring-offset-1" : ""
              } ${dragOverId === preview.id && draggedId !== preview.id ? "ring-4 ring-blue-500" : ""} ${
                draggedId === preview.id ? "opacity-50" : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview.url}
                alt={preview.name}
                draggable={false}
                className="h-full w-full object-cover"
              />
              {onMoveImage && (
                <span className="absolute bottom-2 left-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-black/60 px-1.5 text-[11px] font-semibold text-white">
                  {index + 1}
                </span>
              )}
              {onMoveImage && selectedId === preview.id && (
                <div
                  className="absolute bottom-2 right-2 flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMoveImage(preview.id, index - 1)}
                    aria-label="Move earlier"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-gray-800 shadow hover:bg-gray-100 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === imagePreviews.length - 1}
                    onClick={() => onMoveImage(preview.id, index + 1)}
                    aria-label="Move later"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-gray-800 shadow hover:bg-gray-100 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => onMoveImage(preview.id, 0)}
                      className="inline-flex h-7 items-center gap-1 rounded-full bg-blue-600 px-2.5 text-[11px] font-semibold text-white shadow hover:bg-blue-700"
                    >
                      <Star className="h-3 w-3" />
                      Set as cover
                    </button>
                  )}
                </div>
              )}
              {index === 0 && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                  <Star className="h-3 w-3 fill-current" />
                  Cover Image
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (selectedId === preview.id) setSelectedId(null);
                  onRemoveImage(preview.id);
                }}
                aria-label={`Remove ${preview.name}`}
                className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/70 bg-black/55 text-white shadow-sm hover:bg-black/70"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
