"use client";

import React from "react";

export type KeyValueItem = { key: string; label: string; value: string };

const COORDINATES = /^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/;

/** Property name and address on top, every other row in a simple grid. */
const KeyValueGrid: React.FC<{ items: KeyValueItem[] }> = ({ items }) => {
  const find = (key: string) => items.find((item) => item.key === key);
  const name = find("property_name");
  const address = find("address");
  const details = items.filter((item) => item !== name && item !== address);

  const coordinates = find("coordinates")?.value.trim() ?? "";
  const mapQuery = COORDINATES.test(coordinates)
    ? coordinates.replace(/\s/g, "")
    : address?.value;

  return (
    <div>
      {(name || address) && (
        <div className="mb-5">
          {name && (
            <h4 className="text-xl font-semibold text-gray-900 break-words">
              {name.value}
            </h4>
          )}
          {address && (
            <p className="mt-1 text-base text-gray-600">
              {address.value}
              {mapQuery && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-3 whitespace-nowrap font-medium text-[#0D4DA5] hover:underline"
                >
                  View on map
                </a>
              )}
            </p>
          )}
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-8 md:grid-cols-3">
        {details.map((item, index) => (
          <div
            key={`${item.key}-${index}`}
            className="min-w-0 border-t border-gray-200 py-3"
          >
            <dt className="text-sm text-gray-500">{item.label}</dt>
            <dd className="mt-0.5 text-base font-semibold text-gray-900 break-words">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default KeyValueGrid;
