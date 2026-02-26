// components/browse/BrowseFilters.tsx
"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

export interface FilterState {
  search: string;
  minPrice: string;
  maxPrice: string;
  minBeds: number;
  minBaths: number;
  propertyType: string;
  listingType: string;
  sortBy: "newest" | "price-asc" | "price-desc" | "beds-desc";
}

export const DEFAULT_FILTERS: FilterState = {
  search: "",
  minPrice: "",
  maxPrice: "",
  minBeds: 0,
  minBaths: 0,
  propertyType: "",
  listingType: "",
  sortBy: "newest",
};

interface BrowseFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

const BED_OPTIONS = [
  { label: "Any", value: 0 },
  { label: "1+", value: 1 },
  { label: "2+", value: 2 },
  { label: "3+", value: 3 },
  { label: "4+", value: 4 },
];

const BATH_OPTIONS = [
  { label: "Any", value: 0 },
  { label: "1+", value: 1 },
  { label: "2+", value: 2 },
  { label: "3+", value: 3 },
];

function isDirty(filters: FilterState): boolean {
  return JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);
}

export default function BrowseFilters({ filters, onChange }: BrowseFiltersProps) {
  const [localSearch, setLocalSearch] = useState(filters.search);

  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  const handleSearch = () => {
    update("search", localSearch);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleClear = () => {
    setLocalSearch("");
    onChange(DEFAULT_FILTERS);
  };

  return (
    <div className="px-4 py-3 space-y-3">
      {/* Row 1: Search */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search by city, address, or property name..."
            className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          {localSearch && (
            <button
              onClick={() => {
                setLocalSearch("");
                update("search", "");
              }}
              className="absolute right-10 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          onClick={handleSearch}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-1.5 text-sm font-medium transition-colors"
        >
          <Search size={16} />
          Search
        </button>
      </div>

      {/* Row 2: Filter controls — horizontally scrollable on mobile */}
      <div className="flex items-center gap-3 overflow-x-auto pb-1 scrollbar-hide">
        {/* Price range */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <input
            type="number"
            value={filters.minPrice}
            onChange={(e) => update("minPrice", e.target.value)}
            placeholder="Min $"
            className="w-24 px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <span className="text-gray-400 text-sm">–</span>
          <input
            type="number"
            value={filters.maxPrice}
            onChange={(e) => update("maxPrice", e.target.value)}
            placeholder="Max $"
            className="w-24 px-2 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Beds */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className="text-xs text-gray-500 font-medium">Beds:</span>
          {BED_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => update("minBeds", opt.value)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                filters.minBeds === opt.value
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Baths */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <span className="text-xs text-gray-500 font-medium">Baths:</span>
          {BATH_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => update("minBaths", opt.value)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                filters.minBaths === opt.value
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-gray-300 hover:border-blue-400"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Property Type */}
        <select
          value={filters.propertyType}
          onChange={(e) => update("propertyType", e.target.value)}
          className="flex-shrink-0 px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">All Types</option>
          <option value="Condo">Condo</option>
          <option value="House">House</option>
          <option value="Land">Land</option>
          <option value="Commercial">Commercial</option>
        </select>

        {/* Listing Type */}
        <select
          value={filters.listingType}
          onChange={(e) => update("listingType", e.target.value)}
          className="flex-shrink-0 px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="">All Listings</option>
          <option value="for-sale">For Sale</option>
          <option value="rental">Rental</option>
          <option value="for-sale-by-owner">FSBO</option>
          <option value="coming-soon">Coming Soon</option>
        </select>

        {/* Sort */}
        <select
          value={filters.sortBy}
          onChange={(e) => update("sortBy", e.target.value as FilterState["sortBy"])}
          className="flex-shrink-0 px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low → High</option>
          <option value="price-desc">Price: High → Low</option>
          <option value="beds-desc">Most Bedrooms</option>
        </select>

        {/* Clear All */}
        {isDirty(filters) && (
          <button
            onClick={handleClear}
            className="flex-shrink-0 px-3 py-1.5 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors font-medium"
          >
            Clear All
          </button>
        )}
      </div>
    </div>
  );
}
