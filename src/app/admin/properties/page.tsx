// app/admin/properties/page.tsx
"use client";

import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProtectedRoute from "@/components/ProtectedRoute";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Plus, Search } from "lucide-react";
import type { Property } from "@/app/property/[id]/PropertyInterface";

// ---------------------------------------------------------------------------
// Listing type badge colours
// ---------------------------------------------------------------------------

const BADGE_STYLES: Record<string, string> = {
  "for-sale": "bg-green-100 text-green-800",
  "for-sale-by-owner": "bg-teal-100 text-teal-800",
  rental: "bg-blue-100 text-blue-800",
  "coming-soon": "bg-yellow-100 text-yellow-800",
  sold: "bg-gray-200 text-gray-700",
  "off-market": "bg-red-100 text-red-800",
};

const BADGE_LABELS: Record<string, string> = {
  "for-sale": "For Sale",
  "for-sale-by-owner": "FSBO",
  rental: "Rental",
  "coming-soon": "Coming Soon",
  sold: "Sold",
  "off-market": "Off Market",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(ts: Property["createdAt"] | undefined): string {
  if (!ts) return "—";
  try {
    return ts.toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

// ---------------------------------------------------------------------------
// Extended type that includes Firestore doc ID alongside property data
// ---------------------------------------------------------------------------

type PropertyRow = Property & { id: string };

// ---------------------------------------------------------------------------
// Inner component (needs router + auth already confirmed via ProtectedRoute)
// ---------------------------------------------------------------------------

function PropertiesManager() {
  const router = useRouter();

  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  /** ID currently awaiting delete confirmation (inline confirm pattern) */
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ---- Fetch all properties on mount ----
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const q = query(
          collection(db, "properties"),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(q);
        const rows: PropertyRow[] = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as Omit<Property, "id">),
        }));
        setProperties(rows);
      } catch (err) {
        console.error("Failed to fetch properties:", err);
        setError("Failed to load properties. Please refresh.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  // ---- Client-side search filter ----
  const filtered = properties.filter((p) =>
    p.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ---- Delete handlers ----
  const handleDeleteRequest = (id: string) => {
    setPendingDeleteId(id);
  };

  const handleDeleteCancel = () => {
    setPendingDeleteId(null);
  };

  const handleDeleteConfirm = async (id: string) => {
    setDeleting(true);
    try {
      await deleteDoc(doc(db, "properties", id));
      setProperties((prev) => prev.filter((p) => p.id !== id));
      setPendingDeleteId(null);
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete property. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  // ---- Loading state ----
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-center items-center min-h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* ---- Header ---- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Properties</h1>
          <p className="text-sm text-gray-500 mt-1">
            {properties.length} total listing{properties.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/upload"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Property
        </Link>
      </div>

      {/* ---- Admin nav ---- */}
      <div className="flex gap-3 mb-6 text-sm">
        <span className="text-gray-500 font-medium">Admin:</span>
        <Link href="/admin/properties" className="text-blue-600 hover:underline font-medium">
          All Properties
        </Link>
        <span className="text-gray-300">|</span>
        <Link href="/admin/upload" className="text-blue-600 hover:underline">
          Add New
        </Link>
      </div>

      {/* ---- Error banner ---- */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* ---- Search bar ---- */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by title..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
        />
      </div>

      {/* ---- Empty state ---- */}
      {filtered.length === 0 && (
        <div className="text-center py-20 text-gray-500">
          {searchQuery
            ? `No properties match "${searchQuery}"`
            : "No properties found. Add your first listing!"}
        </div>
      )}

      {/* ---- Properties table (desktop) / cards (mobile) ---- */}
      {filtered.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-xl shadow-sm border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b text-gray-600 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-4 py-3 text-left w-16">Photo</th>
                  <th className="px-4 py-3 text-left">Title</th>
                  <th className="px-4 py-3 text-left">Price</th>
                  <th className="px-4 py-3 text-left">Beds/Baths</th>
                  <th className="px-4 py-3 text-left">Sqft</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Listed</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((property) => (
                  <tr
                    key={property.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    {/* Thumbnail */}
                    <td className="px-4 py-3">
                      {property.mainImage ? (
                        <Image
                          src={property.mainImage}
                          alt={property.title}
                          width={56}
                          height={40}
                          className="w-14 h-10 object-cover rounded-md"
                        />
                      ) : (
                        <div className="w-14 h-10 bg-gray-200 rounded-md flex items-center justify-center text-xs text-gray-400">
                          No img
                        </div>
                      )}
                    </td>

                    {/* Title */}
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs">
                      <Link
                        href={`/property/${property.id}`}
                        target="_blank"
                        className="hover:text-blue-600 hover:underline truncate block"
                      >
                        {property.title}
                      </Link>
                      <p className="text-xs text-gray-400 truncate">
                        {property.address}
                      </p>
                    </td>

                    {/* Price */}
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      {formatPrice(property.price)}
                    </td>

                    {/* Beds/Baths */}
                    <td className="px-4 py-3 text-gray-600">
                      {property.beds}bd / {property.baths}ba
                    </td>

                    {/* Sqft */}
                    <td className="px-4 py-3 text-gray-600">
                      {property.sqft?.toLocaleString()} ft²
                    </td>

                    {/* Listing type badge */}
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                          BADGE_STYLES[property.listingType] ??
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {BADGE_LABELS[property.listingType] ??
                          property.listingType}
                      </span>
                    </td>

                    {/* Created date */}
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {formatDate(property.createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3 text-right">
                      {pendingDeleteId === property.id ? (
                        <span className="flex items-center justify-end gap-2">
                          <span className="text-xs text-red-600 font-medium">
                            Delete?
                          </span>
                          <button
                            onClick={() => handleDeleteConfirm(property.id)}
                            disabled={deleting}
                            className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded disabled:opacity-50"
                          >
                            Yes
                          </button>
                          <button
                            onClick={handleDeleteCancel}
                            className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-1 rounded"
                          >
                            No
                          </button>
                        </span>
                      ) : (
                        <span className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              router.push(
                                `/admin/properties/${property.id}/edit`
                              )
                            }
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="Edit property"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteRequest(property.id)}
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Delete property"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-4">
            {filtered.map((property) => (
              <div
                key={property.id}
                className="bg-white rounded-xl shadow-sm border overflow-hidden"
              >
                <div className="flex gap-3 p-4">
                  {/* Thumbnail */}
                  {property.mainImage ? (
                    <Image
                      src={property.mainImage}
                      alt={property.title}
                      width={80}
                      height={64}
                      className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-16 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0 text-xs text-gray-400">
                      No img
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/property/${property.id}`}
                      target="_blank"
                      className="font-medium text-gray-900 hover:text-blue-600 truncate block text-sm"
                    >
                      {property.title}
                    </Link>
                    <p className="text-xs text-gray-400 truncate">
                      {property.address}
                    </p>
                    <p className="text-sm font-semibold text-gray-800 mt-1">
                      {formatPrice(property.price)}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {property.beds}bd / {property.baths}ba ·{" "}
                        {property.sqft?.toLocaleString()} ft²
                      </span>
                    </div>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        BADGE_STYLES[property.listingType] ??
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {BADGE_LABELS[property.listingType] ?? property.listingType}
                    </span>
                  </div>
                </div>

                {/* Action row */}
                <div className="border-t px-4 py-3 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {formatDate(property.createdAt)}
                  </span>

                  {pendingDeleteId === property.id ? (
                    <span className="flex items-center gap-2">
                      <span className="text-xs text-red-600 font-medium">
                        Delete?
                      </span>
                      <button
                        onClick={() => handleDeleteConfirm(property.id)}
                        disabled={deleting}
                        className="text-xs bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded"
                      >
                        Yes
                      </button>
                      <button
                        onClick={handleDeleteCancel}
                        className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded"
                      >
                        No
                      </button>
                    </span>
                  ) : (
                    <span className="flex gap-3">
                      <button
                        onClick={() =>
                          router.push(`/admin/properties/${property.id}/edit`)
                        }
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteRequest(property.id)}
                        className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Bottom nav */}
      <div className="mt-8 pt-6 border-t">
        <Link
          href="/"
          className="text-sm text-gray-500 hover:text-gray-700 hover:underline"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Default export — wrapped in ProtectedRoute
// ---------------------------------------------------------------------------

export default function AdminPropertiesPage() {
  return (
    <ProtectedRoute>
      <PropertiesManager />
    </ProtectedRoute>
  );
}
