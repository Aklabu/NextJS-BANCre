"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import api from "@/lib/apiClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  createLoanRequest,
  extractApiErrorMessage,
  type SponsorLoanRequestItem,
} from "../_api/loan-requests-api";
import { toast } from "@/components/ui/notification";
import { LuDollarSign, LuCalendar, LuPercent, LuBuilding2, LuMapPin, LuCircleAlert } from "react-icons/lu";

// Shared styles for this form
const SECTION_LABEL = "mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500";
const FIELD_LABEL = "mb-1.5 block text-sm font-medium text-gray-700";
const INPUT =
  "w-full h-11 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-900 placeholder:font-normal placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";
const ICON = "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-gray-400";
const HELP = "mt-1.5 text-xs text-gray-500";

const formatMoney = (value: string, digits = 2) =>
  "$" + Number(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** IDs of properties whose memorandum is published (only these can get a loan request). */
async function fetchPublishedPropertyIds(): Promise<number[]> {
  const ids: number[] = [];
  let page = 1;
  // Walk all pages in case the list is paginated
  while (page <= 20) {
    const response = await api.get("/api/memorandums/", { params: { page, page_size: 100 } });
    const raw = response?.data?.data ?? response?.data;
    const items: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.results) ? raw.results : [];
    for (const m of items) {
      if (String(m?.status || "").toLowerCase() === "published" && m?.property != null) {
        ids.push(Number(m.property));
      }
    }
    if (Array.isArray(raw) || !raw?.next) break;
    page += 1;
  }
  return ids;
}

export interface PropertyOption {
  id: number;
  property_name: string;
  property_address?: string;
  property_type?: string;
  thumbnail_url?: string | null;
}

interface CreateLoanRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  properties: PropertyOption[];
  preselectedPropertyId?: number | null;
  onSuccess?: (request: SponsorLoanRequestItem) => void;
}

export default function CreateLoanRequestModal({
  open,
  onOpenChange,
  properties,
  preselectedPropertyId,
  onSuccess,
}: CreateLoanRequestModalProps) {
  const queryClient = useQueryClient();

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("");
  // Fields start empty; examples are shown as placeholders / helper text
  const [requestedAmount, setRequestedAmount] = useState<string>("");
  const [loanTerm, setLoanTerm] = useState<string>("");
  const [ltv, setLtv] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const { data: publishedIds, isLoading: publishedLoading } = useQuery({
    queryKey: ["memorandums", "published-property-ids"],
    queryFn: fetchPublishedPropertyIds,
    enabled: open,
    staleTime: 30 * 1000,
  });

  // Only properties with a published memorandum can receive a loan request
  const eligibleProperties = useMemo(() => {
    const set = new Set(publishedIds ?? []);
    return properties.filter((p) => set.has(Number(p.id)));
  }, [properties, publishedIds]);
  const [error, setError] = useState("");

  // Start each opening with a clean form; keep a property only when one was passed in
  useEffect(() => {
    if (!open) return;
    setSelectedPropertyId(preselectedPropertyId ? String(preselectedPropertyId) : "");
    setRequestedAmount("");
    setLoanTerm("");
    setLtv("");
    setError("");
  }, [open, preselectedPropertyId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const propId = Number(selectedPropertyId);
    if (!Number.isFinite(propId) || propId <= 0) {
      setError("Please select a valid property.");
      return;
    }

    const amountNum = parseFloat(requestedAmount.replace(/,/g, ""));
    if (isNaN(amountNum) || amountNum <= 0) {
      setError("Requested amount must be a positive number.");
      return;
    }

    const termNum = parseInt(loanTerm, 10);
    if (isNaN(termNum) || termNum <= 0) {
      setError("Loan term must be at least 1 month.");
      return;
    }

    const ltvNum = parseFloat(ltv);
    if (isNaN(ltvNum) || ltvNum <= 0 || ltvNum > 100) {
      setError("LTV must be between 1% and 100%.");
      return;
    }

    try {
      setSubmitting(true);
      const newRequest = await createLoanRequest({
        property: propId,
        requested_amount: amountNum.toFixed(2),
        loan_term: termNum,
        ltv: ltvNum.toFixed(2),
      });

      // Invalidate queries so dashboard, requests list, and quotes refresh immediately
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["loan-requests"] }),
        queryClient.invalidateQueries({ queryKey: ["sponsor-dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["properties"] }),
      ]);

      toast.success("Loan request created successfully!");
      if (onSuccess) onSuccess(newRequest);
      onOpenChange(false);
    } catch (err: any) {
      console.error("Failed to create loan request", err);
      const errorMessage = extractApiErrorMessage(err);
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Drop a preselected property that isn't published
  useEffect(() => {
    if (!publishedIds || !selectedPropertyId) return;
    if (!eligibleProperties.some((p) => String(p.id) === selectedPropertyId)) {
      setSelectedPropertyId("");
    }
  }, [publishedIds, eligibleProperties, selectedPropertyId]);

  const selectedProperty = eligibleProperties.find(
    (p) => String(p.id) === selectedPropertyId,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-[calc(100%-2rem)] sm:max-w-[600px] p-0 gap-0 bg-white rounded-2xl shadow-xl overflow-hidden">
        <DialogHeader className="px-6 pt-5 pb-4 border-b border-gray-200 text-left">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 shrink-0 rounded-xl bg-blue-50 text-[#0D4DA5] flex items-center justify-center text-xl">
              <LuBuilding2 />
            </div>
            <div className="pr-6">
              <DialogTitle className="text-xl font-bold text-gray-900">
                Create Loan Request
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-sm text-gray-500">
                Submit loan terms to receive competitive quotes from commercial lenders.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="px-6 py-5 space-y-5 max-h-[calc(100vh-14rem)] overflow-y-auto">
            {error && (
              <div className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
                <LuCircleAlert className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Property */}
            <section>
              <h3 className={SECTION_LABEL}>Property</h3>
              <label htmlFor="loan-property" className={FIELD_LABEL}>
                Select property <span className="text-red-500">*</span>
              </label>
              <select
                id="loan-property"
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                required
                disabled={publishedLoading || eligibleProperties.length === 0}
                className={`${INPUT} px-3.5 cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-50 ${
                  selectedPropertyId ? "text-gray-900" : "text-gray-400"
                }`}
              >
                <option value="" disabled>
                  {publishedLoading
                    ? "Loading properties..."
                    : eligibleProperties.length === 0
                      ? "No properties with a published memorandum"
                      : "Choose a property"}
                </option>
                {eligibleProperties.map((prop) => (
                  <option key={prop.id} value={prop.id}>
                    {prop.property_name}
                  </option>
                ))}
              </select>

              {!publishedLoading && eligibleProperties.length === 0 ? (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3">
                  <p className="text-xs text-amber-800">
                    Publish a property&apos;s memorandum first, then you can request a loan for it.
                  </p>
                  <Link
                    href="/memorandum"
                    onClick={() => onOpenChange(false)}
                    className="shrink-0 rounded-md bg-white border border-amber-200 px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                  >
                    Go to Memorandums
                  </Link>
                </div>
              ) : selectedProperty ? (
                <div className="mt-3 flex items-center gap-3 rounded-lg border border-[#E5E7EB] bg-gray-50 px-3.5 py-2.5">
                  <LuMapPin className="shrink-0 text-gray-400" />
                  <p className="min-w-0 flex-1 truncate text-xs text-gray-600" title={selectedProperty.property_address}>
                    {selectedProperty.property_address || "No address"}
                  </p>
                  {selectedProperty.property_type && (
                    <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-semibold capitalize text-blue-600">
                      {selectedProperty.property_type}
                    </span>
                  )}
                </div>
              ) : (
                <p className={HELP}>Only properties with a published memorandum are listed.</p>
              )}
            </section>

            {/* Loan terms */}
            <section>
              <h3 className={SECTION_LABEL}>Loan terms</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
                <div className="sm:col-span-2">
                  <label htmlFor="loan-amount" className={FIELD_LABEL}>
                    Requested loan amount <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <LuDollarSign className={ICON} />
                    <input
                      id="loan-amount"
                      type="number"
                      step="any"
                      min="1000"
                      value={requestedAmount}
                      onChange={(e) => setRequestedAmount(e.target.value)}
                      placeholder="e.g. 5000000"
                      required
                      className={`${INPUT} pl-10 pr-16`}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">USD</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="loan-term" className={FIELD_LABEL}>
                    Loan term <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <LuCalendar className={ICON} />
                    <input
                      id="loan-term"
                      type="number"
                      min="1"
                      max="360"
                      value={loanTerm}
                      onChange={(e) => setLoanTerm(e.target.value)}
                      placeholder="e.g. 36"
                      required
                      className={`${INPUT} pl-10 pr-16`}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-gray-400">months</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="loan-ltv" className={FIELD_LABEL}>
                    Target LTV <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <LuPercent className={ICON} />
                    <input
                      id="loan-ltv"
                      type="number"
                      step="0.1"
                      min="1"
                      max="100"
                      value={ltv}
                      onChange={(e) => setLtv(e.target.value)}
                      placeholder="e.g. 75"
                      required
                      className={`${INPUT} pl-10`}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Summary */}
            {requestedAmount && loanTerm && ltv && (
              <div className="grid grid-cols-3 divide-x divide-gray-200 rounded-xl border border-[#E5E7EB] bg-gray-50">
                {[
                  { label: "Amount", value: formatMoney(requestedAmount, 0) },
                  { label: "Term", value: `${loanTerm} months` },
                  { label: "LTV", value: `${ltv}%` },
                ].map((item) => (
                  <div key={item.label} className="px-4 py-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">{item.label}</p>
                    <p className="mt-0.5 truncate text-sm font-semibold text-gray-900" title={item.value}>{item.value}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="px-6 py-3.5 border-t border-gray-200 bg-gray-50 gap-3 sm:justify-end">
            <button
              type="button"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-lg border border-[#D1D5DB] bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !selectedPropertyId}
              className="h-10 px-5 rounded-lg bg-[#0D4DA5] text-white text-sm font-medium hover:bg-[#0A3D84] disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                "Submit Loan Request"
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
