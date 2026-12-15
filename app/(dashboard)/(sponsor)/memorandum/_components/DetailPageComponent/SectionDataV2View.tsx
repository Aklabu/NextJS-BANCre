"use client";

/**
 * Renders section_data with schema_version 2. Every table section shares the
 * same shape (cards, tables, text), so nothing here depends on the section type.
 */

import React from "react";
import type {
  SectionCellValue,
  SectionDataCard,
  SectionDataEnvelope,
  SectionDataPayload,
  SectionDataTable,
  SectionDataText,
  SectionDataV2,
  SectionDataWarning,
  SectionTableColumn,
  SectionTableRow,
  SectionValueFormat,
} from "@/types/memorandum-detail";

export const isSectionDataV2 = (
  sectionData: SectionDataEnvelope<SectionDataPayload>,
): sectionData is SectionDataEnvelope<SectionDataV2> =>
  Number(sectionData.schema_version) >= 2;

const EMPTY = "—";

const formatValue = (
  value: SectionCellValue | undefined,
  format: SectionValueFormat,
  decimals: number,
  currency: string,
): string => {
  if (value === null || value === undefined || value === "") return EMPTY;

  if (typeof value === "string") {
    if (format !== "date") return value;
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
          timeZone: "UTC", // date-only strings parse as UTC
        });
  }

  const digits = {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  };
  switch (format) {
    case "currency": {
      const amount = Math.abs(value).toLocaleString("en-US", {
        style: "currency",
        currency,
        ...digits,
      });
      return value < 0 ? `(${amount})` : amount;
    }
    case "percent":
      return `${value.toLocaleString("en-US", digits)}%`;
    case "ratio":
      return `${value.toLocaleString("en-US", digits)}x`;
    case "number":
      return value.toLocaleString("en-US", digits);
    default:
      return String(value);
  }
};

type Props = {
  sectionData: SectionDataEnvelope<SectionDataV2>;
  showReviewInfo: boolean;
};

const SectionDataV2View: React.FC<Props> = ({ sectionData, showReviewInfo }) => {
  const { data, status, currency, warnings } = sectionData;
  const cards = data?.cards ?? [];
  const tables = data?.tables ?? [];
  const text = data?.text ?? [];
  const isEmpty =
    status === "no_data" ||
    (cards.length === 0 && tables.length === 0 && text.length === 0);

  return (
    <div className="space-y-6">
      {isEmpty ? (
        <EmptyState text={showReviewInfo ? text : []} />
      ) : (
        <>
          {cards.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cards.map((card) => (
                <StatCard key={card.key} card={card} currency={currency || "USD"} />
              ))}
            </div>
          )}

          {text.map((item, index) => (
            <div key={index}>
              {item.heading && (
                <h4 className="text-base font-semibold text-gray-800 mb-2">
                  {item.heading}
                </h4>
              )}
              {item.paragraphs.map((paragraph, pi) => (
                <p key={pi} className="text-sm text-gray-700 leading-relaxed mb-2">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}

          {tables.map((table) => (
            <DataTable
              key={table.id}
              table={table}
              currency={currency || "USD"}
            />
          ))}
        </>
      )}

      {showReviewInfo && warnings && warnings.length > 0 && (
        <ReviewNotes warnings={warnings} />
      )}
    </div>
  );
};

const EmptyState: React.FC<{ text: SectionDataText[] }> = ({ text }) => {
  const paragraphs = text.flatMap((item) => item.paragraphs);

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 px-5 py-8 text-center text-sm text-gray-500 space-y-2">
      {paragraphs.length > 0 ? (
        paragraphs.map((paragraph, index) => (
          <p key={index} className="max-w-2xl mx-auto leading-relaxed">
            {paragraph}
          </p>
        ))
      ) : (
        <p>No data available for this section.</p>
      )}
    </div>
  );
};

const StatCard: React.FC<{ card: SectionDataCard; currency: string }> = ({
  card,
  currency,
}) => (
  <div className="rounded-lg border border-gray-200 bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-3">
    <p className="text-xs text-gray-600 mb-1">{card.label}</p>
    <p className="text-lg font-bold text-blue-700">
      {formatValue(card.value, card.format, card.decimals, currency)}
    </p>
    {card.subtitle && (
      <p className="text-xs text-gray-500 mt-0.5">{card.subtitle}</p>
    )}
  </div>
);

// ---- Tables ----

const rowStyles: Record<SectionTableRow["kind"], string> = {
  section: "bg-blue-100 font-semibold text-[#0D4DA5]",
  item: "bg-white even:bg-slate-50 text-gray-700",
  subtotal: "bg-blue-50 font-semibold text-gray-900",
  total: "bg-indigo-100 font-semibold text-indigo-950",
  result: "bg-emerald-100 font-bold text-emerald-900",
};

/** Merge neighbouring columns that share a group into one header cell. */
const buildHeaderGroups = (columns: SectionTableColumn[]) => {
  const groups: { name: string; columns: SectionTableColumn[] }[] = [];
  for (const column of columns) {
    const last = groups[groups.length - 1];
    if (column.group && last?.name === column.group) {
      last.columns.push(column);
    } else {
      groups.push({ name: column.group, columns: [column] });
    }
  }
  return groups;
};

const alignClass = (column: SectionTableColumn) =>
  column.format === "text" || column.format === "date"
    ? "text-left"
    : "text-right tabular-nums";

// Keeps the line item visible while a wide table scrolls sideways
const stickyClass = (index: number) =>
  index === 0 ? "sm:sticky sm:left-0 sm:z-10 bg-inherit" : "";

const DataTable: React.FC<{
  table: SectionDataTable;
  currency: string;
}> = ({ table, currency }) => {
  const { columns, rows, notes } = table;
  if (columns.length === 0 || rows.length === 0) return null;

  const headerGroups = buildHeaderGroups(columns);
  const hasGroups = headerGroups.some((group) => group.name);
  const thClass =
    "px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap align-bottom";

  return (
    <div>
      {table.title && (
        <h4 className="text-base font-semibold text-gray-800 mb-3">
          {table.title}
        </h4>
      )}
      <div className="overflow-x-auto rounded-lg border border-blue-200 shadow-sm">
        <table className="min-w-full text-sm">
          <thead className="bg-[#0D4DA5]">
            {hasGroups && (
              <tr className="bg-[#0D4DA5]">
                {headerGroups.map((group, index) =>
                  group.name ? (
                    <th
                      key={index}
                      colSpan={group.columns.length}
                      scope="colgroup"
                      className={`${thClass} border-l border-b border-white/25 text-center`}
                    >
                      {group.name}
                    </th>
                  ) : (
                    <th
                      key={index}
                      rowSpan={2}
                      scope="col"
                      className={`${thClass} ${alignClass(group.columns[0])} ${stickyClass(index)}`}
                    >
                      {group.columns[0].label}
                    </th>
                  ),
                )}
              </tr>
            )}
            <tr className="bg-[#0D4DA5]">
              {columns.map((column, index) =>
                hasGroups && !column.group ? null : (
                  <th
                    key={column.key}
                    scope="col"
                    className={`${thClass} ${alignClass(column)} ${stickyClass(index)}`}
                  >
                    {column.label}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-100">
            {rows.map((row) => (
              <tr
                key={row.id}
                className={rowStyles[row.kind] ?? rowStyles.item}
              >
                {columns.map((column, index) => {
                  const value = row.cells[column.key];
                  // Section rows are headings: label only, no dashes
                  const display =
                    row.kind === "section" && index > 0
                      ? ""
                      : formatValue(
                          value,
                          row.format ?? column.format,
                          row.decimals ?? column.decimals,
                          currency,
                        );
                  const isNegative = typeof value === "number" && value < 0;

                  return (
                    <td
                      key={column.key}
                      style={
                        index === 0 && row.level > 0
                          ? { paddingLeft: `${1 + row.level}rem` }
                          : undefined
                      }
                      className={`px-4 py-2.5 align-top ${alignClass(column)} ${stickyClass(index)} ${
                        display.length > 120
                          ? "min-w-[28rem] whitespace-normal"
                          : display.length > 45
                          ? "min-w-72 whitespace-normal"
                          : "whitespace-nowrap"
                      } ${isNegative ? "text-red-700" : ""}`}
                    >
                      {display}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {notes?.map((note, index) => (
        <p key={index} className="mt-2 text-xs italic text-gray-500">
          {note}
        </p>
      ))}
    </div>
  );
};

// ---- Review notes ----

const ReviewNotes: React.FC<{ warnings: SectionDataWarning[] }> = ({
  warnings,
}) => {
  const hasWarning = warnings.some((item) => item.severity === "warning");

  return (
    <details
      open={hasWarning}
      className={`rounded-lg border px-4 py-3 text-sm ${
        hasWarning
          ? "border-amber-200 bg-amber-50 text-amber-900"
          : "border-gray-200 bg-gray-50 text-gray-600"
      }`}
    >
      <summary className="cursor-pointer font-semibold">
        Review notes ({warnings.length}) — not shown to lenders
      </summary>
      <ul className="mt-2 list-disc pl-5 space-y-1.5 leading-relaxed">
        {warnings.map((item, index) => (
          <li key={index}>
            {item.severity === "warning" && (
              <span className="font-semibold">Please check: </span>
            )}
            {item.message}
          </li>
        ))}
      </ul>
    </details>
  );
};

export default SectionDataV2View;
