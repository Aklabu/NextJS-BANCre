import { useState, useMemo, useEffect } from "react";
import Button from "@/components/Button";
import { Upload, Lightbulb, X, FileText, FileSpreadsheet, File } from "lucide-react";
import { toast } from "@/components/ui/notification";
import { createProperty } from "../../_api/properties-api";
import type { UploadedFileItem, PropertyData } from "./place-types";

type FileUploadProps = {
    id: number;
    title?: string;
    description?: string;
    setCurrentStep?: React.Dispatch<React.SetStateAction<number>>;
    propertyId: number | null;
    setPropertyId?: React.Dispatch<React.SetStateAction<number | null>>;
    setUploadedDocuments?: React.Dispatch<React.SetStateAction<UploadedFileItem[]>>;
    propertyData?: PropertyData | null;
};

const FileUpload = ({
    id,
    title,
    description,
    setCurrentStep,
    propertyId,
    setPropertyId,
    setUploadedDocuments,
    propertyData,
}: FileUploadProps) => {
    const [files, setFiles] = useState<File[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const filePreviews = useMemo(() => {
        return files.map((file, index) => {
            const ext = file.name.split(".").pop()?.toLowerCase() || "";
            const isImage = file.type.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(ext);
            return {
                file,
                index,
                url: isImage ? URL.createObjectURL(file) : null,
                ext,
                isImage,
                isPdf: file.type === "application/pdf" || ext === "pdf",
                isSpreadsheet: ["xls", "xlsx", "csv"].includes(ext),
                isDoc: ["doc", "docx", "txt"].includes(ext),
            };
        });
    }, [files]);

    useEffect(() => {
        return () => {
            filePreviews.forEach((preview) => {
                if (preview.url) {
                    URL.revokeObjectURL(preview.url);
                }
            });
        };
    }, [filePreviews]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
            setError(null);
        }
    };

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleContinue = async () => {
        if (!setCurrentStep) return;

        // Check if we have property data from previous step
        if (!propertyData) {
            setError("Property details are missing. Please go back and complete Step 2.");
            toast.error("Property details are missing. Please go back and complete the property details step.");
            return;
        }

        // Collect all files: images from previous step + documents from this step
        const imageFiles = propertyData.uploadedImageFiles || [];
        const documentFiles = files;

        // Separate images for gallery_photos (max 10, 2MB each)
        const galleryPhotos = imageFiles.filter(file => 
            file.type.startsWith('image/') && file.size <= 2 * 1024 * 1024
        ).slice(0, 10);

        // API requires at least 1 document file
        if (documentFiles.length === 0) {
            setError("Please upload at least one document to create the property.");
            toast.error("At least one document is required to create the property.");
            return;
        }

        // Validate document file count
        if (documentFiles.length > 20) {
            const errorMsg = `Too many documents. Maximum 20 files allowed, but ${documentFiles.length} files were provided.`;
            setError(errorMsg);
            toast.error(errorMsg);
            return;
        }

        // Validate gallery photos
        if (galleryPhotos.length > 10) {
            const errorMsg = `Too many gallery photos. Maximum 10 photos allowed.`;
            setError(errorMsg);
            toast.error(errorMsg);
            return;
        }

        console.log("Creating property...");
        console.log("Gallery photos:", galleryPhotos.length);
        console.log("Document files:", documentFiles.length);

        setIsUploading(true);
        setError(null);

        try {
            // Create property with documents and gallery photos
            const response = await createProperty({
                property_name: propertyData.property_name,
                property_address: propertyData.property_address,
                latitude: Number(propertyData.latitude) || 0,
                longitude: Number(propertyData.longitude) || 0,
                files: documentFiles,
                gallery_photos: galleryPhotos.length > 0 ? galleryPhotos : undefined,
                place_id: propertyData.place_id,
                property_type: propertyData.property_type,
                number_of_units: propertyData.number_of_units ? Number(propertyData.number_of_units) : undefined,
                rentable_area: propertyData.rentable_area,
                year_built: propertyData.year_built ? Number(propertyData.year_built) : undefined,
                year_renovated: propertyData.year_renovated ? Number(propertyData.year_renovated) : undefined,
                occupancy: propertyData.occupancy,
                parking_spaces: propertyData.parking_spaces ? Number(propertyData.parking_spaces) : undefined,
            });

            const docCount = response.documents?.length || documentFiles.length;
            toast.success(`Property created successfully with ${docCount} document(s).`);

            // Set the property ID
            if (response.id && setPropertyId) {
                setPropertyId(response.id);
            }

            // Store uploaded documents
            if (response.documents && response.documents.length > 0) {
                setUploadedDocuments?.(
                    response.documents.map((doc) => {
                        // Try to get name from doc.name first, then extract from URL
                        let fileName = doc.name;
                        
                        if (!fileName && doc.file_url) {
                            // Extract filename from URL
                            try {
                                const urlPath = doc.file_url.split("/").pop() || "";
                                fileName = decodeURIComponent(urlPath).split("?")[0].split("#")[0];
                            } catch {
                                fileName = `Document ${doc.id}`;
                            }
                        }
                        
                        return {
                            id: doc.id,
                            name: fileName || `Document ${doc.id}`,
                            file_url: doc.file_url,
                            uploaded_at: doc.uploaded_at,
                        };
                    })
                );
            }

            setCurrentStep((prev) => prev + 1);
        } catch (err: unknown) {
            const errorObj = err as { 
                message?: string; 
                errors?: string[] | Record<string, string[] | string>;
                statusCode?: number;
            };
            
            console.error("Property creation error:", errorObj);
            
            let errorMessage = errorObj?.message || "Failed to create property. Please try again.";
            
            // Handle structured error messages
            if (errorObj?.errors) {
                if (Array.isArray(errorObj.errors)) {
                    // Array of error messages (e.g., file validation errors)
                    errorMessage = `${errorMessage}\n${errorObj.errors.join("\n")}`;
                } else if (typeof errorObj.errors === "object") {
                    // Object with field-specific errors
                    const errorList = Object.entries(errorObj.errors)
                        .map(([field, msgs]) => {
                            const fieldName = field.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
                            const msgStr = Array.isArray(msgs) ? msgs.join(", ") : String(msgs);
                            return `${fieldName}: ${msgStr}`;
                        })
                        .join("\n");
                    errorMessage = `${errorMessage}\n${errorList}`;
                }
            }
            
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-6 mt-6 p-5 pb-16 border border-[#E5E7EB] rounded-lg shadow-lg">
            <div>
                <h1 className="text-xl font-semibold text-gray-800">Upload Property Documents</h1>
                <p className="text-[#4A5565] mt-1">Upload financial statements, rent rolls, and other supporting documents. At least one document is required.</p>
            </div>

            {/* File upload input */}
            <div className="w-full mx-auto">
                <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center gap-3 rounded-xl border border-[#D1D5DC] bg-white p-10 text-center cursor-pointer hover:bg-gray-50 transition"
                >
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50">
                        <Upload className="h-6 w-6 text-blue-600" />
                    </div>
                    <p className="text-sm font-medium text-gray-700">
                        Drag files or click to select
                    </p>
                    <p className="text-xs text-gray-500">
                        PDFs, spreadsheets, images, and more
                    </p>
                    <span className="mt-2 rounded-md bg-black px-4 py-2 text-sm text-white">
                        Choose Files
                    </span>
                    <input
                        id="file-upload"
                        type="file"
                        multiple
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </label>
            </div>

            {/* Selected files preview grid */}
            {filePreviews.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-800">
                            Selected Documents & Files ({filePreviews.length})
                        </p>
                        <button
                            type="button"
                            onClick={() => setFiles([])}
                            className="text-xs text-red-600 hover:underline font-medium cursor-pointer"
                        >
                            Remove All
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                        {filePreviews.map((preview) => (
                            <div
                                key={preview.index}
                                className="group relative flex flex-col justify-between h-40 rounded-xl border border-gray-200 bg-white p-3 shadow-xs hover:border-blue-300 hover:shadow-md transition overflow-hidden"
                            >
                                {/* Top bar: Badge & Remove button */}
                                <div className="flex items-center justify-between z-10">
                                    <span
                                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                                            preview.isPdf
                                                ? "bg-red-100 text-red-700 border border-red-200"
                                                : preview.isSpreadsheet
                                                ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                                : preview.isImage
                                                ? "bg-blue-100 text-blue-700 border border-blue-200"
                                                : "bg-purple-100 text-purple-700 border border-purple-200"
                                        }`}
                                    >
                                        {preview.ext || "FILE"}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => removeFile(preview.index)}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-red-100 hover:text-red-600 transition cursor-pointer"
                                        aria-label={`Remove ${preview.file.name}`}
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>

                                {/* Center Thumbnail or Icon */}
                                <div className="my-1 flex flex-1 items-center justify-center overflow-hidden">
                                    {preview.isImage && preview.url ? (
                                        <div className="relative h-20 w-full rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={preview.url}
                                                alt={preview.file.name}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    ) : preview.isPdf ? (
                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-50 text-red-600 border border-red-100 shadow-xs">
                                            <FileText className="h-7 w-7" />
                                        </div>
                                    ) : preview.isSpreadsheet ? (
                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-xs">
                                            <FileSpreadsheet className="h-7 w-7" />
                                        </div>
                                    ) : (
                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-purple-50 text-purple-600 border border-purple-100 shadow-xs">
                                            <File className="h-7 w-7" />
                                        </div>
                                    )}
                                </div>

                                {/* Bottom info */}
                                <div className="mt-1 z-10">
                                    <p className="truncate text-xs font-medium text-gray-900" title={preview.file.name}>
                                        {preview.file.name}
                                    </p>
                                    <p className="text-[10px] text-gray-400">
                                        {(preview.file.size / 1024).toFixed(1)} KB
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Inline error message */}
            {error && (
                <p className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                    {error}
                </p>
            )}

            <div>
                {/* Recommendations */}
                <div className="w-full rounded-xl border border-blue-100 bg-blue-50 p-4">
                    <div className="mb-2 flex items-center gap-2">
                        <Lightbulb className="h-4 w-4 text-yellow-500" />
                        <p className="text-sm font-medium text-gray-800">
                            Recommended documents to upload:
                        </p>
                    </div>
                    <ul className="space-y-1 pl-6 text-sm text-gray-700 list-disc marker:text-blue-600">
                        <li>Existing investment memorandums or offering documents</li>
                        <li>Financial statements and rent rolls</li>
                        <li>Property photos and floor plans</li>
                        <li>Market analysis reports</li>
                    </ul>
                </div>

                {/* File type suggestions */}
                <div className="w-full border-t-2 border-[#E5E7EB] mt-4 pt-4">
                    <button className="mb-4 flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline">
                        See supported file types
                    </button>
                    <div className="grid grid-cols-1 gap-6 text-sm text-gray-700 md:grid-cols-2">
                        <div>
                            <p className="mb-2 font-medium text-gray-900">Documents</p>
                            <ul className="space-y-1">
                                <li>PDF (.pdf)</li>
                                <li>Word (.doc, .docx)</li>
                                <li>Text (.txt)</li>
                            </ul>
                        </div>
                        <div>
                            <p className="mb-2 font-medium text-gray-900">Spreadsheets</p>
                            <ul className="space-y-1">
                                <li>Excel (.xls, .xlsx)</li>
                                <li>CSV (.csv)</li>
                            </ul>
                        </div>
                        <div>
                            <p className="mb-2 font-medium text-gray-900">Images</p>
                            <ul className="space-y-1">
                                <li>JPEG (.jpg, .jpeg)</li>
                                <li>PNG (.png)</li>
                            </ul>
                        </div>
                        <div>
                            <p className="mb-2 font-medium text-gray-900">Other</p>
                            <ul className="space-y-1">
                                <li>PowerPoint (.ppt, .pptx)</li>
                                <li>ZIP (.zip)</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-t-2 border-[#E5E7EB] my-4 flex justify-end gap-4 pt-4">
                <Button
                    onClick={handleContinue}
                    text={isUploading ? "Creating Property..." : "Create Property & Continue"}
                    isDisabled={isUploading}
                    className="button-primary text-sm rounded-md"
                />
            </div>
        </div>
    );
};

export default FileUpload;