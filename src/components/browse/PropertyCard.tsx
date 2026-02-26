// components/browse/PropertyCard.tsx
import Image from "next/image";
import Link from "next/link";
import type { Property } from "@/app/property/[id]/PropertyInterface";
import { formatPrice } from "@/lib/utils";

const LISTING_TYPE_STYLES: Record<string, { label: string; className: string }> = {
  "for-sale":          { label: "For Sale",     className: "bg-green-600 text-white" },
  "rental":            { label: "Rental",        className: "bg-blue-600 text-white" },
  "for-sale-by-owner": { label: "FSBO",          className: "bg-purple-600 text-white" },
  "coming-soon":       { label: "Coming Soon",   className: "bg-yellow-500 text-white" },
  "sold":              { label: "Sold",           className: "bg-gray-500 text-white" },
  "off-market":        { label: "Off Market",    className: "bg-red-600 text-white" },
};

interface PropertyCardProps {
  property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const listingStyle = LISTING_TYPE_STYLES[property.listingType] ?? {
    label: property.listingType,
    className: "bg-gray-600 text-white",
  };

  const imageUrl = property.mainImage || property.imageUrls?.[0] || "";

  return (
    <Link href={`/property/${property.id}`} className="group block rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 bg-white">
      {/* Image */}
      <div className="relative h-52 w-full overflow-hidden bg-gray-200">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={property.title}
            fill
            style={{ objectFit: "cover" }}
            loading="lazy"
            className="group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-4xl">
            🏠
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Property type badge — top left */}
        {property.propertyType && (
          <span className="absolute top-3 left-3 bg-black/60 text-white text-xs font-medium px-2 py-1 rounded">
            {property.propertyType}
          </span>
        )}

        {/* Listing type badge — top right */}
        <span
          className={`absolute top-3 right-3 text-xs font-semibold px-2 py-1 rounded ${listingStyle.className}`}
        >
          {listingStyle.label}
        </span>
      </div>

      {/* Card body */}
      <div className="p-4">
        <p className="text-xl font-bold text-gray-900">{formatPrice(property.price)}</p>

        <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
          {property.beds > 0 && <span>{property.beds} bd</span>}
          {property.baths > 0 && <span>{property.baths} ba</span>}
          {property.sqft > 0 && <span>{property.sqft.toLocaleString()} sqft</span>}
        </div>

        <p className="text-sm text-gray-500 mt-1 truncate">{property.address}</p>
        <p className="text-sm font-medium text-gray-800 mt-0.5 truncate">{property.title}</p>
      </div>
    </Link>
  );
}
