// components/browse/BuyBrowsePage.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Property } from "@/app/property/[id]/PropertyInterface";
import { LayoutGrid, Map } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import PropertyCard from "@/components/browse/PropertyCard";
import BrowseFilters, { FilterState, DEFAULT_FILTERS } from "@/components/browse/BrowseFilters";
import MapView from "@/components/browse/MapView";

const PAGE_SIZE = 12;

// Skeleton card for loading state
function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden shadow-md bg-white animate-pulse">
      <div className="h-52 bg-gray-200" />
      <div className="p-4 space-y-2">
        <div className="h-5 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-200 rounded w-1/3" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
      </div>
    </div>
  );
}

export default function BuyBrowsePage() {
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [page, setPage] = useState(1);

  // Fetch all properties once on mount
  useEffect(() => {
    async function fetchProperties() {
      try {
        const snapshot = await getDocs(collection(db, "properties"));
        const results = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Property[];
        setAllProperties(results);
      } catch (err) {
        console.error("Failed to fetch properties:", err);
        setError("Failed to load properties. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    fetchProperties();
  }, []);

  // Reset page whenever filters change
  useEffect(() => {
    setPage(1);
  }, [filters]);

  // Client-side filter + sort
  const filteredProperties = useMemo(() => {
    let results = [...allProperties];

    // Text search
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      results = results.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.address?.toLowerCase().includes(q)
      );
    }

    // Price min
    if (filters.minPrice !== "") {
      const min = Number(filters.minPrice);
      if (!isNaN(min)) results = results.filter((p) => p.price >= min);
    }

    // Price max
    if (filters.maxPrice !== "") {
      const max = Number(filters.maxPrice);
      if (!isNaN(max)) results = results.filter((p) => p.price <= max);
    }

    // Min beds
    if (filters.minBeds > 0) {
      results = results.filter((p) => p.beds >= filters.minBeds);
    }

    // Min baths
    if (filters.minBaths > 0) {
      results = results.filter((p) => p.baths >= filters.minBaths);
    }

    // Property type (case-insensitive)
    if (filters.propertyType) {
      const pt = filters.propertyType.toLowerCase();
      results = results.filter((p) => p.propertyType?.toLowerCase() === pt);
    }

    // Listing type
    if (filters.listingType) {
      results = results.filter((p) => p.listingType === filters.listingType);
    }

    // Sort
    switch (filters.sortBy) {
      case "newest":
        results.sort(
          (a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
        );
        break;
      case "price-asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "beds-desc":
        results.sort((a, b) => b.beds - a.beds);
        break;
    }

    return results;
  }, [allProperties, filters]);

  const visibleProperties = filteredProperties.slice(0, page * PAGE_SIZE);
  const hasMore = visibleProperties.length < filteredProperties.length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Page title band */}
      <div className="bg-white border-b px-6 py-4">
        <h1 className="text-2xl font-bold text-gray-900">Browse Properties</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Rosarito, Playas de Tijuana &amp; Ensenada
        </p>
      </div>

      {/* Sticky filter bar */}
      <div className="sticky top-0 z-30 bg-white border-b shadow-sm">
        <BrowseFilters filters={filters} onChange={setFilters} />
      </div>

      {/* Results bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {loading ? (
            <span className="inline-block h-4 w-36 bg-gray-200 rounded animate-pulse" />
          ) : (
            <>
              <span className="font-semibold text-gray-900">{filteredProperties.length}</span>{" "}
              {filteredProperties.length === 1 ? "property" : "properties"} found
            </>
          )}
        </p>

        {/* View mode toggle */}
        <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-1 bg-white">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === "grid" ? "bg-blue-600 text-white" : "text-gray-500 hover:text-gray-700"
            }`}
            aria-label="Grid view"
          >
            <LayoutGrid size={18} />
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === "map" ? "bg-blue-600 text-white" : "text-gray-500 hover:text-gray-700"
            }`}
            aria-label="Map view"
          >
            <Map size={18} />
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-20">
            <p className="text-red-600 font-medium text-lg">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && viewMode === "map" && (
          <MapView properties={filteredProperties} />
        )}

        {!loading && !error && viewMode === "grid" && filteredProperties.length === 0 && (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">🏠</p>
            <p className="text-xl font-semibold text-gray-700">No properties found</p>
            <p className="text-gray-500 text-sm mt-1 mb-6">
              Try adjusting your filters to see more results.
            </p>
            <button
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
            >
              Clear Filters
            </button>
          </div>
        )}

        {!loading && !error && viewMode === "grid" && filteredProperties.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 text-center">
                <button
                  onClick={() => setPage((p) => p + 1)}
                  className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium transition-colors"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
