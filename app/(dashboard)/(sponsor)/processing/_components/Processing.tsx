"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  FileText,
  Loader2,
  AlertCircle,
  Sparkles,
  Building2,
  MapPin,
  ExternalLink,
  Layers,
  Car,
  Calendar,
  Percent,
} from "lucide-react";
import { toast } from "@/components/ui/notification";
import api from "@/lib/apiClient";
import type { PropertyData, UploadedFileItem } from "./place-types";

type ProcessingProps = {
  id: number;
  title?: string;
  description?: string;
  propertyId: number | null;
  propertyData?: PropertyData | null;
  uploadedDocuments?: UploadedFileItem[];
  setCurrentStep?: React.Dispatch<React.SetStateAction<number>>;
  setMemorandumId?: React.Dispatch<React.SetStateAction<number | null>>;
  onEditProperty?: () => void;
};

const getFileName = (url?: string, defaultName?: string) => {
  // If name is provided, use it
  if (defaultName) return defaultName;
  
  // Otherwise extract from URL
  if (!url) return "Document";
  
  try {
    // Get the last part of the URL path
    const urlPath = url.split("/").pop() || url;
    // Decode any URL encoding
    const decoded = decodeURIComponent(urlPath);
    // Remove any query parameters or hash
    const fileName = decoded.split("?")[0].split("#")[0];
    return fileName || "Document";
  } catch {
    return "Document";
  }
};

const formatDate = (iso?: string) => {
  if (!iso) return "Recently";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "Recently";
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const Processing = ({
  id,
  title,
  description,
  setCurrentStep,
  propertyId,
  propertyData,
  uploadedDocuments = [],
  setMemorandumId: setParentMemorandumId,
  onEditProperty,
}: ProcessingProps) => {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generatedMemorandumId, setGeneratedMemorandumId] = useState<
    number | null
  >(null);
  const [pollingAttempts, setPollingAttempts] = useState(0);
  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Fetch property data if we only have propertyId but no propertyData
  const [fetchedPropertyData, setFetchedPropertyData] = useState<PropertyData | null>(null);
  const [isFetchingProperty, setIsFetchingProperty] = useState(false);

  useEffect(() => {
    const fetchPropertyData = async () => {
      // Only fetch if we have propertyId but no propertyData
      if (propertyId && !propertyData && !isFetchingProperty && !fetchedPropertyData) {
        setIsFetchingProperty(true);
        try {
          const response = await api.get(`/api/properties/${propertyId}/`);
          const data = response?.data?.data ?? response?.data;
          
          // Convert API property data to PropertyData format
          const converted: PropertyData = {
            property_name: data.property_name,
            property_address: data.property_address,
            property_type: data.property_type,
            number_of_units: data.number_of_units,
            rentable_area: data.rentable_area,
            year_built: data.year_built,
            occupancy: data.occupancy,
            year_renovated: data.year_renovated,
            parking_spaces: data.parking_spaces,
            latitude: parseFloat(data.latitude),
            longitude: parseFloat(data.longitude),
            place_id: data.place_id,
          };
          
          setFetchedPropertyData(converted);
        } catch (error) {
          console.error("Failed to fetch property data:", error);
          toast.error("Failed to load property details");
        } finally {
          setIsFetchingProperty(false);
        }
      }
    };

    fetchPropertyData();
  }, [propertyId, propertyData, isFetchingProperty, fetchedPropertyData]);

  // Use fetched data if available, otherwise use passed propertyData
  const displayPropertyData = fetchedPropertyData || propertyData;

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
      }
    };
  }, []);

  const checkMemorandumStatus = async (memId: number): Promise<boolean> => {
    try {
      const response = await api.get(`/api/memorandums/${memId}/`);
      const status = response?.data?.data?.status || response?.data?.status;
      
      // Check if generation is complete
      // Adjust these status values based on your actual API response
      return status === "published" || status === "draft" || status === "completed";
    } catch (error) {
      console.error("Failed to check memorandum status:", error);
      return false;
    }
  };

  const pollMemorandumStatus = async (memId: number) => {
    const maxAttempts = 60; // Poll for up to 5 minutes (60 attempts * 5 seconds)
    let attempts = 0;

    const poll = async () => {
      attempts++;
      setPollingAttempts(attempts);

      const isComplete = await checkMemorandumStatus(memId);

      if (isComplete) {
        setStatus("success");
        toast.success("Memorandum generated successfully!");
        return;
      }

      if (attempts >= maxAttempts) {
        setStatus("success"); // Still show success but with a note
        toast.info("Memorandum is still being generated. You can view it now.");
        return;
      }

      // Continue polling every 5 seconds
      pollingTimeoutRef.current = setTimeout(poll, 5000);
    };

    poll();
  };

  const generateMemorandum = async () => {
    if (!propertyId) {
      setErrorMsg("Property ID is missing. Please complete property creation first.");
      setStatus("error");
      toast.error("Property ID is missing.");
      return;
    }

    setStatus("loading");
    setErrorMsg(null);
    setPollingAttempts(0);

    try {
      const response = await api.post("/api/memorandums/generate/", {
        property_id: propertyId,
      });

      // API returns: { success, statusCode, message, data: { memorandum_id }, errors }
      const memId = response?.data?.data?.memorandum_id;

      if (memId) {
        const numericMemId = Number(memId);
        setGeneratedMemorandumId(numericMemId);
        setParentMemorandumId?.(numericMemId);
        
        // Start polling for completion
        toast.info("Memorandum generation started. Please wait...");
        pollMemorandumStatus(numericMemId);
      } else {
        setStatus("error");
        setErrorMsg("Failed to get memorandum ID from response.");
      }
    } catch (err: unknown) {
      const errorObj = err as {
        response?: { 
          data?: { 
            message?: string; 
            errors?: Record<string, string[]> | null;
            detail?: string;
          } 
        };
        message?: string;
      };

      // Handle different error response formats
      const apiData = errorObj?.response?.data;
      let msg = "Failed to start memorandum generation.";

      if (apiData?.detail) {
        // Handle 401/404 responses with "detail" field
        msg = apiData.detail;
      } else if (apiData?.message) {
        // Handle standardized error responses with "message"
        msg = apiData.message;
      } else if (apiData?.errors) {
        // Handle validation errors with "errors" object
        const errorMessages = Object.entries(apiData.errors)
          .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
          .join("; ");
        msg = errorMessages || msg;
      } else if (errorObj?.message) {
        msg = errorObj.message;
      }

      setErrorMsg(msg);
      setStatus("error");
      toast.error(msg);
    }
  };

  return (
    <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-sm mt-6 p-6 pb-12 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-[#F1F5F9]">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-semibold">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">
              {title || "Review & Generate"}
            </h1>
            <p className="text-sm text-[#64748B]">
              {description ||
                "Review property information, uploaded documents, and generate memorandum."}
            </p>
          </div>
        </div>


      </div>

      {/* Property Overview Card */}
      {displayPropertyData && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-blue-600" />
                <h3 className="text-base font-semibold text-[#0F172A]">
                  {displayPropertyData.property_name || "Property Summary"}
                </h3>
              </div>
              <p className="text-xs text-[#64748B] flex items-center gap-1 mt-1">
                <MapPin className="h-3.5 w-3.5" />
                {displayPropertyData.property_address || "No address provided"}
              </p>
            </div>

            {displayPropertyData.property_type && (
              <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                {displayPropertyData.property_type}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-[#E2E8F0]">
            <div className="bg-white p-3 rounded-lg border border-[#E2E8F0]">
              <span className="text-[11px] text-[#64748B] uppercase font-medium flex items-center gap-1">
                <Layers className="h-3 w-3" /> Units
              </span>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                {displayPropertyData.number_of_units ? `${displayPropertyData.number_of_units} Units` : "-"}
              </p>
            </div>

            <div className="bg-white p-3 rounded-lg border border-[#E2E8F0]">
              <span className="text-[11px] text-[#64748B] uppercase font-medium">Rentable Area</span>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                {displayPropertyData.rentable_area ? `${displayPropertyData.rentable_area} SF` : "-"}
              </p>
            </div>

            <div className="bg-white p-3 rounded-lg border border-[#E2E8F0]">
              <span className="text-[11px] text-[#64748B] uppercase font-medium flex items-center gap-1">
                <Calendar className="h-3 w-3" /> Year Built
              </span>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                {displayPropertyData.year_built || "-"}
              </p>
            </div>

            <div className="bg-white p-3 rounded-lg border border-[#E2E8F0]">
              <span className="text-[11px] text-[#64748B] uppercase font-medium flex items-center gap-1">
                <Percent className="h-3 w-3" /> Occupancy
              </span>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                {displayPropertyData.occupancy ? `${displayPropertyData.occupancy}%` : "-"}
              </p>
            </div>

            <div className="bg-white p-3 rounded-lg border border-[#E2E8F0]">
              <span className="text-[11px] text-[#64748B] uppercase font-medium">Renovated</span>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                {displayPropertyData.year_renovated || "-"}
              </p>
            </div>

            <div className="bg-white p-3 rounded-lg border border-[#E2E8F0]">
              <span className="text-[11px] text-[#64748B] uppercase font-medium flex items-center gap-1">
                <Car className="h-3 w-3" /> Parking
              </span>
              <p className="text-sm font-semibold text-[#0F172A] mt-0.5">
                {displayPropertyData.parking_spaces !== undefined && displayPropertyData.parking_spaces !== null
                  ? `${displayPropertyData.parking_spaces} spots`
                  : "-"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading state for property data */}
      {isFetchingProperty && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
            <span className="ml-2 text-sm text-[#64748B]">Loading property details...</span>
          </div>
        </div>
      )}

      {/* Uploaded Documents List */}
      <div className="rounded-xl border border-[#E2E8F0] p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-blue-600" />
            <h4 className="text-sm font-semibold text-[#0F172A]">
              Uploaded Property Documents ({uploadedDocuments.length})
            </h4>
          </div>
        </div>

        {uploadedDocuments.length === 0 ? (
          <p className="text-xs text-[#64748B] py-2">
            No additional documents uploaded. Standard extraction will be based on property details.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {uploadedDocuments.map((doc, index) => (
              <div
                key={doc.id || index}
                className="flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]"
              >
                <div className="min-w-0 pr-3">
                  <p className="text-xs font-medium text-[#0F172A] truncate">
                    {getFileName(doc.file_url, doc.name)}
                  </p>
                  <p className="text-[10px] text-[#64748B] mt-0.5">
                    {formatDate(doc.uploaded_at)} {doc.size ? `• ${(doc.size / 1024).toFixed(1)} KB` : ""}
                  </p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium shrink-0">
                  Ready
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Memorandum Generation Action Card */}
      <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex gap-4">
            <div className="h-12 w-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                AI Memorandum Generation
              </h3>
              <p className="text-xs text-[#475569] mt-1 max-w-xl leading-relaxed">
                Generate a comprehensive, investment-grade memorandum containing Executive Summary, Financial Performance, Rent Roll Analysis, Demographic Metrics, and Market Highlights.
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-3">
            {status !== "success" ? (
              <button
                type="button"
                onClick={generateMemorandum}
                disabled={status === "loading"}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Memorandum...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Memorandum
                  </>
                )}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      generatedMemorandumId
                        ? `/memorandum/${generatedMemorandumId}`
                        : "/memorandum",
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Memorandum
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Status Messages */}
        {status === "loading" && (
          <div className="mt-4 flex items-center gap-2.5 text-xs text-blue-800 bg-blue-100/80 rounded-lg p-3 border border-blue-200 animate-pulse">
            <Loader2 className="h-4 w-4 animate-spin shrink-0 text-blue-600" />
            <span>
              AI is processing property data, analyzing documents, and drafting your memorandum...
              {pollingAttempts > 0 && ` (${pollingAttempts * 5}s elapsed)`}
            </span>
          </div>
        )}

        {status === "success" && (
          <div className="mt-4 flex items-center justify-between flex-wrap gap-2 text-xs text-emerald-800 bg-emerald-50 rounded-lg p-3 border border-emerald-200">
            <div className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Memorandum generation started successfully! You can view it now or continue.</span>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="mt-4 flex items-center justify-between flex-wrap gap-2 text-xs text-red-800 bg-red-50 rounded-lg p-3 border border-red-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
              <span>{errorMsg || "Failed to generate memorandum."}</span>
            </div>
            <button
              type="button"
              onClick={generateMemorandum}
              className="text-xs font-bold text-red-700 underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}
      </div>


    </div>
  );
};

export default Processing;
