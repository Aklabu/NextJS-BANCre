import type { KeyValueTableBlock } from "@/types/memorandum-detail";

export const formatSectionTitle = (sectionType: string): string => {
  return sectionType
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SectionLike = Record<string, any>;

export type ParsedPropertyInformation = {
  propertyName?: string;
  address?: string;
  propertyType?: string;
  numberOfUnits?: number;
  yearBuilt?: number;
  occupancy?: number;
  yearRenovated?: number;
  parkingSpaces?: number;
};

export const sanitizeInlineMarkdownText = (value?: string): string => {
  if (!value) {
    return "";
  }

  let sanitized = value.trim();

  sanitized = sanitized.replace(/`/g, "");
  sanitized = sanitized.replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1");
  sanitized = sanitized.replace(/^(\*\*|__|\*|_)+\s*/, "");
  sanitized = sanitized.replace(/\s*(\*\*|__|\*|_)+$/, "");
  sanitized = sanitized.replace(/^[:\-|\s]+/, "").trim();

  return sanitized;
};

const normalizeForMatch = (value: string): string => {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const escapeForRegex = (value: string): string => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const extractLabeledValue = (
  content: string,
  labels: string[],
): string | undefined => {
  if (!content) {
    return undefined;
  }

  const labelGroup = labels.map(escapeForRegex).join("|");
  const regex = new RegExp(
    `(?:^|\\n)\\s*(?:[-*]\\s*)?(?:\\*\\*|__)?(?:${labelGroup})(?:\\*\\*|__)?\\s*:?\\s*(.+)$`,
    "im",
  );
  const match = content.match(regex);

  if (!match?.[1]) {
    return undefined;
  }

  return sanitizeInlineMarkdownText(match[1]);
};

const parseNumericValue = (value?: string): number | undefined => {
  if (!value) {
    return undefined;
  }

  const numeric = Number(value.replace(/[^0-9.-]/g, ""));
  if (!Number.isFinite(numeric)) {
    return undefined;
  }

  return numeric;
};

export const parsePropertyInformationFromSections = (
  sections: SectionLike[] = [],
): ParsedPropertyInformation => {
  const propertyInformationSection = sections.find(
    (section) =>
      section.section_key === "property_information" ||
      section.section_type === "property_information",
  );

  if (!propertyInformationSection) {
    return {};
  }

  // 1. Try extracting from blocks[].type === "key_value_table" (new API format)
  const kvBlock = propertyInformationSection.blocks?.find(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (b: any) => b["type"] === "key_value_table",
  );
  const kvRows = kvBlock?.["rows"] as Array<{ key?: string; label?: string; value?: string; value_type?: string }> | undefined;
  if (kvRows && kvRows.length > 0) {
    const findKvVal = (keywords: string[]): string | undefined => {
      const match = kvRows.find((r) => {
        const k = ((r.key || r.label) ?? "").toLowerCase();
        return keywords.some((kw) => k === kw || k.includes(kw));
      });
      return match?.value ? String(match.value).trim() : undefined;
    };

    const kPropertyName = findKvVal(["property_name", "property name"]);
    const kAddress = findKvVal(["address", "property_address", "property address"]);
    const kPropertyType = findKvVal(["type", "property_type", "property type"]);
    const kUnits = findKvVal(["units", "number_of_units", "number of units", "keys"]);
    const kYearBuilt = findKvVal(["year_built", "year built"]);
    const kOccupancy = findKvVal(["occupancy", "occupancy_rate"]);
    const kYearRenovated = findKvVal(["year_renovated", "year renovated"]);
    const kParking = findKvVal(["parking", "parking_spaces"]);

    if (kPropertyName || kAddress || kPropertyType) {
      return {
        propertyName: sanitizeInlineMarkdownText(kPropertyName),
        address: sanitizeInlineMarkdownText(kAddress),
        propertyType: sanitizeInlineMarkdownText(kPropertyType),
        numberOfUnits: parseNumericValue(kUnits),
        yearBuilt: parseNumericValue(kYearBuilt),
        occupancy: parseNumericValue(kOccupancy),
        yearRenovated: parseNumericValue(kYearRenovated),
        parkingSpaces: parseNumericValue(kParking),
      };
    }
  }

  // 2. Try extracting from legacy table_data.rows
  const tableRows = propertyInformationSection.table_data?.rows;
  if (Array.isArray(tableRows) && tableRows.length > 0) {
    const findRowVal = (keywords: string[]): string | undefined => {
      const match = tableRows.find((r) => {
        if (!r || !r[0]) return false;
        const key = String(r[0]).trim().toLowerCase();
        return keywords.some((kw) => key === kw || key.includes(kw));
      });
      return match && match[1] !== undefined && match[1] !== null
        ? String(match[1]).trim()
        : undefined;
    };

    const tPropertyName = findRowVal(["property name"]);
    const tAddress = findRowVal(["address", "property address"]);
    const tPropertyType = findRowVal(["property type", "type"]);
    const tUnits = findRowVal(["number of units", "units / keys", "units", "keys"]);
    const tYearBuilt = findRowVal(["year built"]);
    const tOccupancy = findRowVal(["occupancy rate", "occupancy"]);

    if (tPropertyName || tAddress || tPropertyType) {
      return {
        propertyName: sanitizeInlineMarkdownText(tPropertyName),
        address: sanitizeInlineMarkdownText(tAddress),
        propertyType: sanitizeInlineMarkdownText(tPropertyType),
        numberOfUnits: parseNumericValue(tUnits),
        yearBuilt: parseNumericValue(tYearBuilt),
        occupancy: parseNumericValue(tOccupancy),
      };
    }
  }

  // 3. Fallback: extract from text content (Markdown)
  const content = propertyInformationSection.content || "";
  if (!content) {
    return {};
  }

  const propertyName = extractLabeledValue(content, ["Property Name"]);
  const address = extractLabeledValue(content, ["Address", "Property Address"]);
  const propertyType = extractLabeledValue(content, ["Type", "Property Type"]);

  const unitsRaw = extractLabeledValue(content, [
    "Number of Units / Keys",
    "Number of Units",
    "Units",
    "No\\. of Units",
    "Keys",
  ]);
  const yearBuiltRaw = extractLabeledValue(content, ["Year Built"]);
  const occupancyRaw = extractLabeledValue(content, [
    "Occupancy Rate",
    "Occupancy",
  ]);

  return {
    propertyName: sanitizeInlineMarkdownText(propertyName),
    address: sanitizeInlineMarkdownText(address),
    propertyType: sanitizeInlineMarkdownText(propertyType),
    numberOfUnits: parseNumericValue(unitsRaw),
    yearBuilt: parseNumericValue(yearBuiltRaw),
    occupancy: parseNumericValue(occupancyRaw),
  };
};

export const parseKeyValueContentToTable = (
  content?: string,
): { columns: string[]; rows: string[][] } | null => {
  if (!content) return null;
  const lines = content.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 3) return null;

  const parsedRows: string[][] = [];
  for (const line of lines) {
    // Skip if line looks like markdown header or table or list
    if (
      line.startsWith("#") ||
      line.startsWith("|") ||
      line.startsWith("---") ||
      line.startsWith("```")
    ) {
      return null;
    }
    const cleanLine = line.replace(/^[-*•]\s+/, "");
    const colonIndex = cleanLine.indexOf(":");
    if (colonIndex <= 0) {
      return null;
    }
    const key = cleanLine.slice(0, colonIndex).trim().replace(/\*\*/g, "");
    const value = cleanLine.slice(colonIndex + 1).trim().replace(/\*\*/g, "");
    if (!key || !value) return null;
    parsedRows.push([key, value]);
  }

  if (parsedRows.length >= 3) {
    return {
      columns: ["Property Metric", "Specification / Value"],
      rows: parsedRows,
    };
  }
  return null;
};

/** Rebuild the key_value_table block the API would send for "- **Label:** value" content. */
export const keyValueContentToBlocks = (
  content: string,
): KeyValueTableBlock[] | null => {
  const table = parseKeyValueContentToTable(content);
  if (!table) return null;

  return [
    {
      type: "key_value_table",
      rows: table.rows.map(([label, value]) => ({
        key: label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, ""),
        label: label.replace(/:$/, ""),
        value,
        value_type: "string",
      })),
    },
  ];
};

const extractHeadingText = (line: string): string | null => {
  const markdownHeadingMatch = line.match(/^#{1,6}\s+(.+)$/);
  if (markdownHeadingMatch) {
    return markdownHeadingMatch[1].trim();
  }

  const boldHeadingMatch = line.match(/^(?:\*\*|__)(.+?)(?:\*\*|__)$/);
  if (boldHeadingMatch) {
    return boldHeadingMatch[1].trim();
  }

  return null;
};

export const stripLeadingSectionHeading = (
  content: string,
  sectionTitle: string,
): string => {
  if (!content || !sectionTitle) {
    return content;
  }

  const lines = content.split(/\r?\n/);
  const firstContentLineIndex = lines.findIndex(
    (line) => line.trim().length > 0,
  );

  if (firstContentLineIndex === -1) {
    return content;
  }

  const firstContentLine = lines[firstContentLineIndex].trim();
  const extractedHeading = extractHeadingText(firstContentLine);

  if (!extractedHeading) {
    return content;
  }

  const normalizedTitle = normalizeForMatch(sectionTitle);
  const normalizedHeading = normalizeForMatch(extractedHeading);

  const shouldStripHeading =
    normalizedHeading === normalizedTitle ||
    normalizedHeading.startsWith(`${normalizedTitle} `) ||
    normalizedHeading.startsWith(normalizedTitle);

  if (!shouldStripHeading) {
    return content;
  }

  let contentStartIndex = firstContentLineIndex + 1;
  while (
    contentStartIndex < lines.length &&
    lines[contentStartIndex].trim().length === 0
  ) {
    contentStartIndex += 1;
  }

  return [
    ...lines.slice(0, firstContentLineIndex),
    ...lines.slice(contentStartIndex),
  ].join("\n");
};
