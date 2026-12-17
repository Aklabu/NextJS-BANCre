// Shared styles for the profile modal tabs (Profile, Company, Security),
// so every section uses the same card, labels, fields and grid.

/** A bordered section card. Highlighted while editing. */
export const sectionClass = (active = false) =>
  `rounded-xl border p-5 transition-colors ${
    active ? "border-blue-300 bg-blue-50/40" : "border-[#E5E7EB] bg-white"
  }`;

export const sectionTitleClass = "text-base font-semibold text-gray-900";
export const sectionSubtitleClass = "text-xs text-gray-500 mt-0.5";

/** Two columns on wider screens, one on small screens. */
export const fieldGridClass = "grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4";

export const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

/** The visual box around an input (put the icon and <input> inside). */
export const fieldBoxClass = (disabled = false) =>
  `flex h-10 items-center gap-2 rounded-lg border px-3 text-sm transition-colors ${
    disabled
      ? "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
      : "border-gray-300 bg-white text-gray-900 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500"
  }`;

/** The <input> itself, inside fieldBoxClass. */
export const inputClass =
  "h-full w-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-gray-400 disabled:cursor-not-allowed";

export const fieldIconClass = "shrink-0 text-base text-gray-400";

/** Round edit toggle in a section header. */
export const editButtonClass = (active = false) =>
  `inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
    active ? "bg-primary text-white hover:bg-blue-700" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
  }`;

export const helpTextClass = "mt-1 text-xs text-gray-500";
export const errorTextClass = "mt-1 text-xs text-red-500";
