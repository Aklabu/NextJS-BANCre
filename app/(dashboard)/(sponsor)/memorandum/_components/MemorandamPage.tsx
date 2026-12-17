"use client";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import PropertyCard from "@/components/PropertyCard";
import ConfirmActionModal from "@/components/ConfirmActionModal";
import api from "@/lib/apiClient";
import { toast } from "@/components/ui/notification";
import {
  LuBuilding2, LuFileText, LuPencilLine, LuCircleCheck, LuPlus, LuSearch, LuX, LuChevronDown,
} from "react-icons/lu";

// ── Types ────────────────────────────────────────────────────────────────────

interface Property {
  id: number;
  place_id?: string;
  property_name: string;
  property_address: string;
  property_type: string;
  latitude?: string;
  longitude?: string;
  property_image_url?: string | null;
  memorandum_id?: number | null;
  created_at: string;
  updated_at: string;
}

interface PropertiesResponse {
  count: number;
  next: string | null;
  previous: string | null;
  total_pages: number;
  current_page: number;
  page_size: number;
  results: Property[];
}

interface Memorandum {
  id: number;
  title: string;
  property: number;
  property_name: string;
  property_image_url?: string;
  thumbnail_url?: string;
  property_images?: string[];
  status: string;
  mode: string;
  created_at: string;
  updated_at?: string;
}

// ── API Fetchers ─────────────────────────────────────────────────────────────

async function fetchProperties(page: number = 1, pageSize: number = 9): Promise<PropertiesResponse> {
  const response = await api.get(`/api/properties/?page=${page}&page_size=${pageSize}`);
  const data = response?.data?.data ?? response?.data;
  return {
    count: data?.count || 0,
    next: data?.next || null,
    previous: data?.previous || null,
    total_pages: data?.total_pages || 1,
    current_page: data?.current_page || page,
    page_size: data?.page_size || pageSize,
    results: Array.isArray(data?.results) ? data.results : [],
  };
}

/** All of the sponsor's properties (every page), so filters work across the whole list. */
async function fetchAllProperties(): Promise<Property[]> {
  try {
    const all: Property[] = [];
    for (let page = 1; page <= 50; page++) {
      const data = await fetchProperties(page, 100);
      all.push(...data.results);
      if (!data.next) break;
    }
    return all;
  } catch (error: any) {
    console.error("Failed to fetch properties:", error);
    toast.error(error?.response?.data?.message || "Failed to load properties");
    return [];
  }
}

async function fetchMemorandums(): Promise<Memorandum[]> {
  try {
    const response = await api.get("/api/memorandums/");
    const raw = response?.data?.data ?? response?.data?.results ?? response?.data;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(raw?.results)) return raw.results;
    return [];
  } catch (err: any) {
    console.error("Failed to fetch memorandums:", err);
    return [];
  }
}

// ── Filters ──────────────────────────────────────────────────────────────────

type StatusFilter = "all" | "published" | "draft" | "none";
type SortOption = "newest" | "oldest" | "name";

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "none", label: "No memorandum" },
];

const PAGE_SIZES = [9, 12, 24, 48];

/** Compact dropdown for the filter bar: shows the label (e.g. "Status") until a value is picked. */
function FilterSelect({
  label, value, onChange, options, placeholderWhen,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  /** Value that means "no filter": the button then shows `label`. */
  placeholderWhen?: string;
}) {
  const showLabel = label && value === placeholderWhen;
  const current = options.find((o) => o.value === value)?.label ?? "";
  return (
    <div className="relative">
      {/* Visible text; the native select sits on top, invisible, for the menu */}
      <div
        className={`pointer-events-none flex h-10 items-center gap-2 rounded-lg border bg-white pl-3.5 pr-3 text-sm font-medium ${
          showLabel || !label ? "border-gray-200 text-gray-800" : "border-blue-200 bg-blue-50 text-[#0D4DA5]"
        }`}
      >
        <span className="max-w-[180px] truncate">{showLabel ? label : current}</span>
        <LuChevronDown className="shrink-0 text-gray-500" />
      </div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

// ── Component ────────────────────────────────────────────────────────────────

const MemorandamPage = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);

  // State for delete confirmation
  const [deletingProperty, setDeletingProperty] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { data: properties = [], isLoading: propertiesLoading } = useQuery({
    queryKey: ["properties", "all"],
    queryFn: fetchAllProperties,
    staleTime: 60 * 1000,
  });

  const { data: memorandums = [] } = useQuery<Memorandum[]>({
    queryKey: ["memorandums"],
    queryFn: fetchMemorandums,
    staleTime: 60 * 1000,
  });

  // Memorandum status of each property: published > draft > none
  const statusOf = useMemo(() => {
    const map = new Map<number, string>();
    for (const m of memorandums) {
      const id = Number(m.property);
      if (map.get(id) !== "published") map.set(id, (m.status || "").toLowerCase());
    }
    return (p: Property): Exclude<StatusFilter, "all"> => {
      const status = map.get(p.id);
      if (status === "published") return "published";
      if (status || p.memorandum_id) return "draft";
      return "none";
    };
  }, [memorandums]);

  const memorandumStats = useMemo(() => {
    const stats = { totalProperties: properties.length, total: memorandums.length, draft: 0, published: 0 };
    for (const item of memorandums) {
      const status = (item.status || "").toLowerCase();
      if (status === "draft" || status === "ready") stats.draft += 1;
      if (status === "published") stats.published += 1;
    }
    return stats;
  }, [memorandums, properties]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = { all: properties.length, published: 0, draft: 0, none: 0 };
    for (const p of properties) counts[statusOf(p)] += 1;
    return counts;
  }, [properties, statusOf]);


  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (q && !`${p.property_name} ${p.property_address}`.toLowerCase().includes(q)) return false;
      if (statusFilter !== "all" && statusOf(p) !== statusFilter) return false;
      return true;
    });
    return list.sort((a, b) => {
      if (sortBy === "name") return (a.property_name || "").localeCompare(b.property_name || "");
      const diff = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      return sortBy === "oldest" ? diff : -diff;
    });
  }, [properties, search, statusFilter, sortBy, statusOf]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(currentPage, totalPages);

  const cardData = filtered.slice((page - 1) * pageSize, page * pageSize).map((property) => ({
    id: property.id,
    property: String(property.id),
    title: property.property_name,
    property_address: property.property_address,
    property_type: property.property_type,
    thumbnail_url: property.property_image_url,
    property_image_url: property.property_image_url,
    property_images: property.property_image_url ? [property.property_image_url] : [],
    latitude: property.latitude,
    longitude: property.longitude,
    created_at: property.created_at,
    updated_at: property.updated_at,
    location: property.property_address,
    status: statusOf(property) === "published" ? "published" : "draft",
    link: `/property/${property.id}`,
    memorandum_id: property.memorandum_id,
  }));

  const hasFilters = search.trim() !== "" || statusFilter !== "all";
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  const handleDeleteProperty = async () => {
    if (!deletingProperty) return;

    try {
      setIsDeleting(true);
      const response = await api.delete(`/api/properties/${deletingProperty.id}/`);
      const data = response?.data;
      toast.success(data?.message || "Property deleted successfully");
      setDeletingProperty(null);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["properties"] }),
        queryClient.invalidateQueries({ queryKey: ["memorandums"] }),
      ]);
    } catch (error: any) {
      console.error("Failed to delete property:", error);

      const status = error?.response?.status;
      const data = error?.response?.data;
      let errorMessage = "Failed to delete property. Please try again.";

      if (status === 404) {
        errorMessage = "Property not found.";
      } else if (status === 403) {
        errorMessage = data?.message || "You do not have permission to delete this property.";
      } else if (status === 401) {
        errorMessage = data?.code === "token_not_valid"
          ? "Your session has expired. Please log in again."
          : data?.detail || "Authentication required. Please log in.";
      } else if (data?.message) {
        errorMessage = data.message;
      } else if (data?.detail) {
        errorMessage = data.detail;
      } else if (data?.errors) {
        errorMessage = Object.values(data.errors).flat().join(", ");
      }

      toast.error(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const statCards = [
    { label: "Total Properties", value: memorandumStats.totalProperties, hint: "active listings", icon: <LuBuilding2 />, tint: "bg-blue-50 text-[#0D4DA5]" },
    { label: "Total Memorandums", value: memorandumStats.total, hint: "all processed", icon: <LuFileText />, tint: "bg-indigo-50 text-indigo-600" },
    { label: "Draft", value: memorandumStats.draft, hint: `${memorandumStats.draft} ready to review`, icon: <LuPencilLine />, tint: "bg-amber-50 text-amber-600" },
    { label: "Published", value: memorandumStats.published, hint: "live", icon: <LuCircleCheck />, tint: "bg-emerald-50 text-emerald-600" },
  ];

  return (
    <div>
      <h1 className="text-xl md:text-2xl font-bold text-gray-900">Memorandums</h1>
      <p className="mt-1 text-sm text-[#4A5565]">Monitor your memorandums and related details below.</p>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        {statCards.map((card) => (
          <div key={card.label} className="flex items-center gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${card.tint}`}>
              {card.icon}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-gray-500">{card.label}</p>
              {propertiesLoading ? (
                <div className="my-1 h-6 w-10 animate-pulse rounded bg-gray-100" />
              ) : (
                <p className="text-2xl font-bold leading-tight text-gray-900">{card.value}</p>
              )}
              <p className="truncate text-[11px] text-gray-400">{card.hint}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="mb-10 rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
        {/* Section header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">My Properties</h2>
            <p className="text-xs text-gray-500">Properties with AI generated memorandum</p>
          </div>
          <button
            onClick={() => router.push("/processing")}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0D4DA5] px-4 text-sm font-medium text-white hover:bg-[#0A3D84] transition-colors"
          >
            <LuPlus className="text-base" />
            Add Property
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-gray-200 px-5 py-3.5">
            <div className="relative w-full sm:w-[320px]">
              <LuSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Search properties"
                className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-9 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => { setSearch(""); setCurrentPage(1); }}
                  title="Clear search"
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <LuX />
                </button>
              )}
            </div>
            <div className="inline-flex h-10 items-center gap-1">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => { setStatusFilter(tab.value); setCurrentPage(1); }}
                    className={`inline-flex h-full items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors ${
                      active ? "text-[#0D4DA5]" : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {tab.label}
                    <span className={`rounded-full px-1.5 text-[11px] font-semibold ${active ? "bg-blue-100 text-blue-600" : "bg-gray-200 text-gray-500"}`}>
                      {statusCounts[tab.value]}
                    </span>
                  </button>
                );
              })}
            </div>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="h-10 px-2 text-sm font-medium text-[#0D4DA5] hover:underline">
                Clear
              </button>
            )}

            <div className="ml-auto flex items-center gap-2.5">
              <span className="text-sm text-gray-500">Sort</span>
              <FilterSelect
                value={sortBy}
                onChange={(v) => setSortBy(v as SortOption)}
                options={[
                  { value: "newest", label: "Last added" },
                  { value: "oldest", label: "First added" },
                  { value: "name", label: "Name A–Z" },
                ]}
              />
              <span className="ml-1 text-sm text-gray-500">Page</span>
              <FilterSelect
                value={String(pageSize)}
                onChange={(v) => { setPageSize(Number(v)); setCurrentPage(1); }}
                options={PAGE_SIZES.map((n) => ({ value: String(n), label: String(n) }))}
              />
            </div>
        </div>

        {/* Cards */}
        <div className="p-5">
          {propertiesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-5">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-72 rounded-xl bg-gray-100 animate-pulse" />
              ))}
            </div>
          ) : cardData.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-5">
                {cardData.map((property) => (
                  <div
                    key={property.id}
                    onClick={() => router.push(`/property/${property.id}`)}
                    className="w-full cursor-pointer transition-transform hover:-translate-y-0.5"
                  >
                    <PropertyCard data={property} size="large" onDelete={() => setDeletingProperty(property)} />
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-4">
                  <button
                    onClick={() => setCurrentPage(page - 1)}
                    disabled={page <= 1}
                    className="h-9 rounded-md border border-[#D1D5DB] bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                  <button
                    onClick={() => setCurrentPage(page + 1)}
                    disabled={page >= totalPages}
                    className="h-9 rounded-md border border-[#D1D5DB] bg-white px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-xl text-[#0D4DA5]">
                <LuBuilding2 />
              </div>
              <p className="text-sm font-medium text-gray-900">No properties yet</p>
              <p className="mt-1 text-sm text-gray-500">Add a property to generate its memorandum.</p>
            </div>
          ) : (
            <div className="flex flex-col items-center py-14 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-500">
                <LuSearch />
              </div>
              <p className="text-sm font-medium text-gray-900">No properties match your filters</p>
              <button type="button" onClick={clearFilters} className="mt-2 text-sm font-medium text-[#0D4DA5] hover:underline">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Delete Property Confirmation Modal */}
      <ConfirmActionModal
        open={Boolean(deletingProperty)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeletingProperty(null);
        }}
        title="Delete property?"
        description={
          deletingProperty
            ? `Deleting the property means all the property info with AI generated memorandum will also be deleted. This action cannot be undone.`
            : "This will permanently remove the selected property and its memorandum."
        }
        confirmText="Delete Property"
        destructive
        isLoading={isDeleting}
        onConfirm={handleDeleteProperty}
      />
    </div>
  );
};

export default MemorandamPage;
