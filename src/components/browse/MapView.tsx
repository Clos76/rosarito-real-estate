// components/browse/MapView.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type { Property } from "@/app/property/[id]/PropertyInterface";
import { formatPrice } from "@/lib/utils";

declare global {
  interface Window {
    google: typeof google;
  }
}

interface MapViewProps {
  properties: Property[];
}

const ROSARITO_CENTER = { lat: 32.3732, lng: -117.0641 };

export default function MapView({ properties }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const openInfoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Load Google Maps script (reuses tag if already injected)
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      setLoadError("Google Maps API key is missing.");
      return;
    }

    if (window.google && window.google.maps) {
      setIsMapLoaded(true);
      return;
    }

    const existingScript = document.getElementById("googleMapsScript");
    if (!existingScript) {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&v=weekly`;
      script.id = "googleMapsScript";
      script.async = true;
      script.defer = true;
      script.onload = () => setTimeout(() => setIsMapLoaded(true), 100);
      script.onerror = () => setLoadError("Failed to load Google Maps script.");
      document.head.appendChild(script);
    } else {
      // Script tag exists but may not have fired onload yet — poll
      const poll = setInterval(() => {
        if (window.google && window.google.maps) {
          setIsMapLoaded(true);
          clearInterval(poll);
        }
      }, 200);
      return () => clearInterval(poll);
    }
  }, []);

  // Initialize map once
  useEffect(() => {
    if (!isMapLoaded || !window.google || !mapRef.current || mapInstanceRef.current) return;

    const map = new window.google.maps.Map(mapRef.current, {
      center: ROSARITO_CENTER,
      zoom: 11,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      zoomControl: true,
    });
    mapInstanceRef.current = map;
  }, [isMapLoaded]);

  // Place / refresh markers whenever properties change
  useEffect(() => {
    if (!isMapLoaded || !mapInstanceRef.current) return;

    // Remove old markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // Close any open info window
    if (openInfoWindowRef.current) {
      openInfoWindowRef.current.close();
      openInfoWindowRef.current = null;
    }

    const propertiesWithCoords = properties.filter(
      (p) => typeof p.lat === "number" && typeof p.lng === "number"
    );

    propertiesWithCoords.forEach((property) => {
      const marker = new window.google.maps.Marker({
        position: { lat: property.lat!, lng: property.lng! },
        map: mapInstanceRef.current!,
        title: property.title,
        icon: {
          url:
            "data:image/svg+xml;charset=UTF-8," +
            encodeURIComponent(`
              <svg width="36" height="36" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
                <circle cx="18" cy="18" r="16" fill="#2563eb" stroke="white" stroke-width="3"/>
                <text x="18" y="23" text-anchor="middle" fill="white" font-size="16" font-family="Arial">🏠</text>
              </svg>
            `),
          scaledSize: new window.google.maps.Size(36, 36),
          anchor: new window.google.maps.Point(18, 18),
        },
      });

      const infoContent = `
        <div style="padding:10px;font-family:system-ui,sans-serif;min-width:180px;max-width:220px;">
          <p style="font-size:16px;font-weight:700;color:#1f2937;margin:0 0 4px;">${formatPrice(property.price)}</p>
          <p style="font-size:12px;color:#6b7280;margin:0 0 2px;">
            ${[property.beds > 0 ? `${property.beds} bd` : "", property.baths > 0 ? `${property.baths} ba` : "", property.sqft > 0 ? `${property.sqft.toLocaleString()} sqft` : ""].filter(Boolean).join(" · ")}
          </p>
          <p style="font-size:12px;color:#374151;margin:0 0 8px;">${property.address}</p>
          <a href="/property/${property.id}" style="display:inline-block;background:#2563eb;color:white;text-decoration:none;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;">
            View Details
          </a>
        </div>
      `;

      const infoWindow = new window.google.maps.InfoWindow({ content: infoContent });

      marker.addListener("click", () => {
        if (openInfoWindowRef.current) openInfoWindowRef.current.close();
        infoWindow.open(mapInstanceRef.current!, marker);
        openInfoWindowRef.current = infoWindow;
      });

      markersRef.current.push(marker);
    });
  }, [isMapLoaded, properties]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      markersRef.current.forEach((m) => m.setMap(null));
    };
  }, []);

  if (loadError) {
    return (
      <div className="w-full rounded-xl border border-red-200 bg-red-50 flex items-center justify-center" style={{ height: "calc(100vh - 200px)" }}>
        <div className="text-center p-6">
          <p className="text-red-700 font-semibold text-lg">Map unavailable</p>
          <p className="text-red-600 text-sm mt-1">{loadError}</p>
        </div>
      </div>
    );
  }

  const hasCoords = properties.some((p) => typeof p.lat === "number" && typeof p.lng === "number");

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-gray-200 shadow-sm" style={{ height: "calc(100vh - 200px)" }}>
      <div ref={mapRef} className="w-full h-full" />

      {/* Loading overlay */}
      {!isMapLoaded && (
        <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-gray-600 font-medium">Loading map...</p>
          </div>
        </div>
      )}

      {/* No coords message */}
      {isMapLoaded && !hasCoords && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl px-6 py-4 shadow-md text-center max-w-xs">
            <p className="text-gray-700 font-medium">No properties with location data available</p>
            <p className="text-gray-500 text-sm mt-1">Try adjusting your filters</p>
          </div>
        </div>
      )}
    </div>
  );
}
