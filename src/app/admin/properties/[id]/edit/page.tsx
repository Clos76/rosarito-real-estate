// app/admin/properties/[id]/edit/page.tsx
"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import ProtectedRoute from "@/components/ProtectedRoute";
import PropertyForm from "@/components/admin/PropertyForm";
import Link from "next/link";
import { use } from "react";
import type { Property } from "@/app/property/[id]/PropertyInterface";

// ---------------------------------------------------------------------------
// Inner component — fetches the property then hands off to PropertyForm
// ---------------------------------------------------------------------------

function EditPropertyPage({ id }: { id: string }) {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const docRef = doc(db, "properties", id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          setNotFound(true);
          return;
        }

        setProperty({ id: docSnap.id, ...(docSnap.data() as Omit<Property, "id">) });
      } catch (err) {
        console.error("Failed to fetch property for editing:", err);
        setFetchError("Failed to load property. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  // ---- Loading spinner ----
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  // ---- Error state ----
  if (fetchError) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center">
          <p className="font-medium">{fetchError}</p>
          <Link
            href="/admin/properties"
            className="mt-4 inline-block text-sm text-blue-600 hover:underline"
          >
            Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  // ---- Not found state ----
  if (notFound || !property) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-6 rounded-xl text-center">
          <p className="font-medium text-lg">Property not found</p>
          <p className="text-sm mt-1">
            The property with ID <code className="font-mono bg-yellow-100 px-1 rounded">{id}</code> does not exist.
          </p>
          <Link
            href="/admin/properties"
            className="mt-4 inline-block text-sm text-blue-600 hover:underline"
          >
            Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  // ---- Success — render the shared form pre-populated ----
  return (
    <PropertyForm
      mode="edit"
      property={property}
      propertyId={id}
    />
  );
}

// ---------------------------------------------------------------------------
// Page component — unwraps params and wraps in ProtectedRoute
// ---------------------------------------------------------------------------

export default function AdminEditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Next.js 15 App Router: params is a Promise — unwrap with `use()`
  const { id } = use(params);

  return (
    <ProtectedRoute>
      <EditPropertyPage id={id} />
    </ProtectedRoute>
  );
}
