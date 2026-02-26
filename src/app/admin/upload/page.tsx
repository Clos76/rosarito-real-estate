// app/admin/upload/page.tsx
"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import PropertyForm from "@/components/admin/PropertyForm";

export default function AdminUploadPage() {
  return (
    <ProtectedRoute>
      <PropertyForm mode="create" />
    </ProtectedRoute>
  );
}
