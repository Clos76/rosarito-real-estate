// components/admin/PropertyForm.tsx
"use client";

import { useEffect, useState } from "react";
import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { storage, db } from "@/lib/firebase";
import { collection, addDoc, updateDoc, doc, Timestamp } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import PropertyLocationMap from "@/components/PropertyLocationMap";
import { X, Home, MapPin, Camera, FileText, Shield, Star, ClipboardList } from "lucide-react";
import ImageCarousel from "@/components/ImageCarousel/ImageCarousel";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Property } from "@/app/property/[id]/PropertyInterface";

// ---------------------------------------------------------------------------
// Constants (moved here from upload/page.tsx)
// ---------------------------------------------------------------------------

export const AMENITY_OPTIONS = [
  "Pool",
  "Gym",
  "Parking",
  "Covered Parking",
  "24h Security",
  "Beach View",
  "Beach Access",
  "Spa",
  "Restaurant",
  "Balcony",
  "Furnished",
  "Wifi",
  "High Speed Internet",
  "Air Conditioning",
  "Swimming Pool",
  "Infinity Pool",
  "Heated Pool",
  "Jacuzzi",
  "Sauna",
  "Gated Entry",
  "Elevator Access",
  "Outdoor BBQ",
  "Sun Deck",
  "Landscaped Areas",
  "Guest Parking",
  "Electric Vehicle Station",
  "Modern Appliances",
];

export const BUILDING_TYPES = [
  "High-Rise",
  "Mid-Rise",
  "Low-Rise",
  "Townhouse Complex",
  "Garden Style",
  "Mixed-Use",
  "Historic Building",
  "New Construction",
  "Luxury Complex",
];

export const PET_POLICY_OPTIONS = [
  "No Pets",
  "Cats Only",
  "Dogs Only",
  "Cats & Dogs Allowed",
  "All Pets Welcome",
  "Service Animals Only",
  "Pet Deposit Required",
  "Pet Rent Required",
];

export const UTILITIES_OPTIONS = [
  "Electric",
  "Gas",
  "Water",
  "Sewer",
  "Trash",
  "Internet",
  "Cable",
  "Heating",
  "Air Conditioning",
];

export const PARKING_OPTIONS = [
  "Street Parking",
  "Garage - Attached",
  "Garage - Detached",
  "Carport",
  "Covered Parking",
  "Assigned Parking",
  "Guest Parking",
  "Valet Parking",
];

export const HOA_OPTIONS = [
  "Water",
  "Sewer",
  "Trash",
  "Landscaping",
  "Pool Maintenance",
  "Security",
  "Exterior Maintenance",
  "Insurance",
  "Cable/Internet",
  "Gym Access",
];

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Tab definitions
// ---------------------------------------------------------------------------

const TABS = [
  { id: "basics",   label: "Basics",   Icon: Home },
  { id: "location", label: "Location", Icon: MapPin },
  { id: "media",    label: "Media",    Icon: Camera },
  { id: "details",  label: "Details",  Icon: FileText },
  { id: "policies", label: "Policies", Icon: Shield },
  { id: "features", label: "Features", Icon: Star },
  { id: "records",  label: "Records",  Icon: ClipboardList },
] as const;

type TabId = (typeof TABS)[number]["id"];


// ---------------------------------------------------------------------------
// LocationData type
// ---------------------------------------------------------------------------

interface LocationData {
  lat: number;
  lng: number;
  address: string;
  formattedAddress: string;
}

// ---------------------------------------------------------------------------
// PropertyForm props
// ---------------------------------------------------------------------------

interface PropertyFormProps {
  mode: "create" | "edit";
  /** Pre-populated property data — required when mode === 'edit' */
  property?: Property;
  /** Firestore document ID — required when mode === 'edit' */
  propertyId?: string;
}

// ---------------------------------------------------------------------------
// PropertyForm component
// ---------------------------------------------------------------------------

export default function PropertyForm({
  mode,
  property,
  propertyId,
}: PropertyFormProps) {
  const { user, logout } = useAuth();
  const isAdmin = useIsAdmin(user?.uid);
  const router = useRouter();

  // ---- Basic information ----
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [beds, setBeds] = useState("");
  const [baths, setBaths] = useState("");
  const [sqft, setSqft] = useState("");
  const [address, setAddress] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [listingType, setListingType] = useState("");
  const [yearBuilt, setYearBuilt] = useState("");
  const [brokerName, setBrokerName] = useState("");
  const [brokerContact, setBrokerContact] = useState("");
  const [brokerEmail, setBrokerEmail] = useState("");
  const [agentType, setAgentType] = useState<
    "realtor" | "owner" | "property-manager"
  >("realtor");
  const [description, setDescription] = useState("");

  // ---- Rental details ----
  const [leaseTerms, setLeaseTerms] = useState<string>("");
  const [availableDate, setAvailableDate] = useState("");
  const [securityDeposit, setSecurityDeposit] = useState("");
  const [applicationFee, setApplicationFee] = useState("");
  const [brokerFee, setBrokerFee] = useState("");

  // ---- Building/complex ----
  const [buildingName, setBuildingName] = useState("");
  const [buildingType, setBuildingType] = useState("");
  const [totalStories, setTotalStories] = useState("");
  const [unitFloor, setUnitFloor] = useState("");
  const [totalUnits, setTotalUnits] = useState("");
  const [petPolicy, setPetPolicy] = useState<string[]>([]);
  const [hoaFee, setHoaFee] = useState("");
  const [hoaFrequency, setHoaFrequency] = useState("");
  const [hoaIncludes, setHoaIncludes] = useState<string[]>([]);

  // ---- Unit details ----
  const [unitNumber, setUnitNumber] = useState("");
  const [lotSize, setLotSize] = useState("");
  const [parkingSpaces, setParkingSpaces] = useState("");
  const [parkingType, setParkingType] = useState<string[]>([]);

  // ---- Utilities ----
  const [utilitiesIncluded, setUtilitiesIncluded] = useState<string[]>([]);
  const [utilitiesPaidBy, setUtilitiesPaidBy] = useState("");

  // ---- Interior ----
  const [flooringTypes, setFlooringTypes] = useState("");
  const [kitchenFeatures, setKitchenFeatures] = useState("");
  const [appliancesIncluded, setAppliancesIncluded] = useState("");
  const [fireplaces, setFireplaces] = useState("");
  const [windowTypes, setWindowTypes] = useState("");

  // ---- Exterior ----
  const [exteriorMaterials, setExteriorMaterials] = useState("");
  const [roofType, setRoofType] = useState("");
  const [outdoorSpaces, setOutdoorSpaces] = useState("");
  const [landscaping, setLandscaping] = useState("");

  // ---- Climate risk ----
  const [floodFactor, setFloodFactor] = useState("");
  const [fireFactor, setFireFactor] = useState("");
  const [heatFactor, setHeatFactor] = useState("");
  const [windFactor, setWindFactor] = useState("");
  const [airQualityFactor, setAirQualityFactor] = useState("");

  // ---- Public facts ----
  const [assessedValue, setAssessedValue] = useState("");
  const [taxAmount, setTaxAmount] = useState("");
  const [mlsNumber, setMlsNumber] = useState("");
  const [daysOnMarket, setDaysOnMarket] = useState("");

  // ---- Location ----
  const [locationData, setLocationData] = useState<LocationData | null>(null);

  // ---- Amenities ----
  const [amenities, setAmenities] = useState<string[]>([]);

  // ---- Images ----
  // New files selected for upload
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  // Existing URLs already stored in Firestore (edit mode only)
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);

  // ---- Upload state ----
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // ---- Tab navigation ----
  const [activeTab, setActiveTab] = useState<TabId>("basics");

  // ---------------------------------------------------------------------------
  // Populate form from property prop (edit mode)
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (mode !== "edit" || !property) return;

    setTitle(property.title ?? "");
    setPrice(String(property.price ?? ""));
    setBeds(String(property.beds ?? ""));
    setBaths(String(property.baths ?? ""));
    setSqft(String(property.sqft ?? ""));
    setAddress(property.address ?? "");
    setPropertyType(property.propertyType ?? "");
    setListingType(property.listingType ?? "");
    setYearBuilt(String(property.yearBuilt ?? ""));
    setDescription(property.description ?? "");

    // listedBy
    setBrokerName(property.listedBy?.name ?? "");
    setBrokerContact(property.listedBy?.contact ?? "");
    setBrokerEmail(property.listedBy?.email ?? "");
    setAgentType(
      (property.listedBy?.agentType as "realtor" | "owner" | "property-manager") ??
        "realtor"
    );

    // Rental details
    setLeaseTerms(
      Array.isArray(property.rentalDetails?.leaseTerms)
        ? property.rentalDetails.leaseTerms.join(", ")
        : (property.rentalDetails?.leaseTerms as string | undefined) ?? ""
    );
    setAvailableDate(property.rentalDetails?.availableDate ?? "");
    setSecurityDeposit(
      property.rentalDetails?.securityDeposit != null
        ? String(property.rentalDetails.securityDeposit)
        : ""
    );
    setApplicationFee(
      property.rentalDetails?.applicationFee != null
        ? String(property.rentalDetails.applicationFee)
        : ""
    );
    setBrokerFee(
      property.rentalDetails?.brokerFee != null
        ? String(property.rentalDetails.brokerFee)
        : ""
    );

    // Building info
    setBuildingName(property.buildingInfo?.name ?? "");
    setBuildingType(property.buildingInfo?.type ?? "");
    setTotalStories(
      property.buildingInfo?.totalStories != null
        ? String(property.buildingInfo.totalStories)
        : ""
    );
    setTotalUnits(
      property.buildingInfo?.totalUnits != null
        ? String(property.buildingInfo.totalUnits)
        : ""
    );

    // Unit details
    setUnitNumber(property.unitDetails?.unitNumber ?? "");
    setUnitFloor(
      property.unitDetails?.floor != null
        ? String(property.unitDetails.floor)
        : ""
    );
    setLotSize(
      property.unitDetails?.lotSize != null
        ? String(property.unitDetails.lotSize)
        : ""
    );
    setParkingSpaces(
      property.unitDetails?.parkingSpaces != null
        ? String(property.unitDetails.parkingSpaces)
        : ""
    );
    setParkingType(property.unitDetails?.parkingType ?? []);

    // HOA
    setHoaFee(
      property.hoa?.fee != null ? String(property.hoa.fee) : ""
    );
    setHoaFrequency(property.hoa?.frequency ?? "");
    setHoaIncludes(property.hoa?.includes ?? []);

    // Pet policy
    setPetPolicy(property.petPolicy ?? []);

    // Utilities
    setUtilitiesIncluded(property.utilities?.included ?? []);
    setUtilitiesPaidBy(property.utilities?.paidBy ?? "");

    // Interior
    setFlooringTypes(property.interior?.flooringTypes ?? "");
    setKitchenFeatures(property.interior?.kitchenFeatures ?? "");
    setAppliancesIncluded(property.interior?.appliancesIncluded ?? "");
    setFireplaces(
      property.interior?.fireplaces != null
        ? String(property.interior.fireplaces)
        : ""
    );
    setWindowTypes(property.interior?.windowTypes ?? "");

    // Exterior
    setExteriorMaterials(property.exterior?.materials ?? "");
    setRoofType(property.exterior?.roofType ?? "");
    setOutdoorSpaces(property.exterior?.outdoorSpaces ?? "");
    setLandscaping(property.exterior?.landscaping ?? "");

    // Climate
    setFloodFactor(property.climateRisk?.floodFactor ?? "");
    setFireFactor(property.climateRisk?.fireFactor ?? "");
    setHeatFactor(property.climateRisk?.heatFactor ?? "");
    setWindFactor(property.climateRisk?.windFactor ?? "");
    setAirQualityFactor(property.climateRisk?.airQualityFactor ?? "");

    // Public facts
    setAssessedValue(
      property.publicFacts?.assessedValue != null
        ? String(property.publicFacts.assessedValue)
        : ""
    );
    setTaxAmount(
      property.publicFacts?.taxAmount != null
        ? String(property.publicFacts.taxAmount)
        : ""
    );
    setMlsNumber(property.publicFacts?.mlsNumber ?? "");
    setDaysOnMarket(
      property.publicFacts?.daysOnMarket != null
        ? String(property.publicFacts.daysOnMarket)
        : ""
    );

    // Amenities
    setAmenities(property.amenities ?? []);

    // Existing images
    setExistingImageUrls(property.imageUrls ?? []);

    // Restore location from property coordinates
    if (property.lat != null && property.lng != null) {
      setLocationData({
        lat: property.lat,
        lng: property.lng,
        address: property.address ?? "",
        formattedAddress: property.formattedAddress ?? property.address ?? "",
      });
    }
  }, [mode, property]);

  // ---------------------------------------------------------------------------
  // Admin redirect guard
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (isAdmin === false) {
      router.push("/");
    }
  }, [isAdmin, router]);

  if (isAdmin === null) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-center items-center min-h-64">
          <p className="text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const handleLocationSelect = (location: LocationData) => {
    setLocationData(location);
    setAddress(location.formattedAddress);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const totalAllowed = 20 - existingImageUrls.length - images.length;
    const fileArray = Array.from(files).slice(0, totalAllowed);
    setImages((prev) => [...prev, ...fileArray]);
    const newPreviews = fileArray.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  /** Remove a newly-selected (not yet uploaded) image by index */
  const removeNewImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  /** Remove an existing stored image by index (edit mode only) */
  const removeExistingImage = (index: number) => {
    setExistingImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  /** Upload all new File objects to Firebase Storage and return their URLs */
  const uploadNewImages = async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const image of images) {
      const imageRef = ref(
        storage,
        `property-images/${image.name}-${Date.now()}`
      );
      const uploadTask = uploadBytesResumable(imageRef, image);
      await new Promise<void>((resolve, reject) => {
        uploadTask.on(
          "state_changed",
          (snapshot) => {
            const progress =
              (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(Math.round(progress));
          },
          reject,
          async () => {
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            urls.push(downloadURL);
            resolve();
          }
        );
      });
    }
    return urls;
  };

  /** Build the full Firestore payload from current state */
  const buildPropertyPayload = (mergedImageUrls: string[]) => ({
    listingType,
    title,
    price: Number(price),
    beds: Number(beds),
    baths: Number(baths),
    sqft: Number(sqft),
    address,
    description,

    lat: locationData!.lat,
    lng: locationData!.lng,
    formattedAddress: locationData!.formattedAddress,
    location: {
      lat: locationData!.lat,
      lng: locationData!.lng,
      formattedAddress: locationData!.formattedAddress,
    },

    propertyType,
    yearBuilt: Number(yearBuilt),

    ...(listingType === "rental" && {
      rentalDetails: {
        leaseTerms,
        availableDate: availableDate || null,
        securityDeposit: securityDeposit ? Number(securityDeposit) : null,
        applicationFee: applicationFee ? Number(applicationFee) : null,
        brokerFee: brokerFee ? Number(brokerFee) : null,
      },
    }),

    buildingInfo: {
      name: buildingName,
      type: buildingType,
      totalStories: totalStories ? Number(totalStories) : null,
      totalUnits: totalUnits ? Number(totalUnits) : null,
    },

    unitDetails: {
      unitNumber,
      floor: unitFloor ? Number(unitFloor) : null,
      lotSize: lotSize ? Number(lotSize) : null,
      parkingSpaces: parkingSpaces ? Number(parkingSpaces) : null,
      parkingType,
    },

    hoa: {
      fee: hoaFee ? Number(hoaFee) : null,
      frequency: hoaFrequency,
      includes: hoaIncludes,
    },

    petPolicy,

    utilities: {
      included: utilitiesIncluded,
      paidBy: utilitiesPaidBy,
    },

    interior: {
      flooringTypes,
      kitchenFeatures,
      appliancesIncluded,
      fireplaces: fireplaces ? Number(fireplaces) : null,
      windowTypes,
    },

    exterior: {
      materials: exteriorMaterials,
      roofType,
      outdoorSpaces,
      landscaping,
    },

    climateRisk: {
      floodFactor,
      fireFactor,
      heatFactor,
      windFactor,
      airQualityFactor,
    },

    publicFacts: {
      assessedValue: assessedValue ? Number(assessedValue) : null,
      taxAmount: taxAmount ? Number(taxAmount) : null,
      mlsNumber,
      daysOnMarket: daysOnMarket ? Number(daysOnMarket) : null,
    },

    listedBy: {
      agentType,
      name: brokerName,
      contact: brokerContact,
      email: brokerEmail,
    },

    amenities,
    imageUrls: mergedImageUrls,
    mainImage: mergedImageUrls[0] ?? "",
  });

  const clearForm = () => {
    setTitle("");
    setPrice("");
    setBeds("");
    setBaths("");
    setSqft("");
    setAddress("");
    setDescription("");
    setLocationData(null);
    setPropertyType("");
    setListingType("");
    setYearBuilt("");
    setBrokerName("");
    setBrokerContact("");
    setBrokerEmail("");
    setAgentType("realtor");
    setLeaseTerms("");
    setAvailableDate("");
    setSecurityDeposit("");
    setApplicationFee("");
    setBrokerFee("");
    setBuildingName("");
    setBuildingType("");
    setTotalStories("");
    setUnitFloor("");
    setTotalUnits("");
    setPetPolicy([]);
    setHoaFee("");
    setHoaFrequency("");
    setHoaIncludes([]);
    setUnitNumber("");
    setLotSize("");
    setParkingSpaces("");
    setParkingType([]);
    setUtilitiesIncluded([]);
    setUtilitiesPaidBy("");
    setFlooringTypes("");
    setKitchenFeatures("");
    setAppliancesIncluded("");
    setFireplaces("");
    setWindowTypes("");
    setExteriorMaterials("");
    setRoofType("");
    setOutdoorSpaces("");
    setLandscaping("");
    setFloodFactor("");
    setFireFactor("");
    setHeatFactor("");
    setWindFactor("");
    setAirQualityFactor("");
    setAssessedValue("");
    setTaxAmount("");
    setMlsNumber("");
    setDaysOnMarket("");
    setImages([]);
    setPreviews([]);
    setExistingImageUrls([]);
    setAmenities([]);
    setUploadProgress(0);
  };

  const handleSubmit = async () => {
    if (!isAdmin) {
      alert("Only admin users are allowed to manage properties.");
      return;
    }

    const totalImages = existingImageUrls.length + images.length;

    if (
      totalImages === 0 ||
      !title ||
      !price ||
      !beds ||
      !baths ||
      !sqft ||
      !address ||
      !propertyType ||
      !yearBuilt ||
      !brokerName ||
      !brokerContact ||
      !locationData
    ) {
      alert(
        "Please fill out all required fields, select a location on the map, and ensure at least one image is present."
      );
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Upload any new files first, then merge with kept existing URLs
      const newUrls = await uploadNewImages();
      const mergedImageUrls = [...existingImageUrls, ...newUrls];

      const payload = buildPropertyPayload(mergedImageUrls);

      if (mode === "create") {
        await addDoc(collection(db, "properties"), {
          ...payload,
          createdAt: Timestamp.now(),
        });
        clearForm();
        alert("Property uploaded successfully!");
      } else {
        // edit mode
        if (!propertyId) {
          alert("Missing property ID — cannot save changes.");
          return;
        }
        await updateDoc(doc(db, "properties", propertyId), payload);
        alert("Property updated successfully!");
        router.push("/admin/properties");
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("Save failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Derived values
  // ---------------------------------------------------------------------------

  const totalImageCount = existingImageUrls.length + images.length;
  const isCreate = mode === "create";
  const pageTitle = isCreate ? "Upload Property" : "Edit Property";
  const submitLabel = isCreate ? "Upload Property" : "Save Changes";

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6">

      {/* ------------------------------------------------------------------ */}
      {/* Page header                                                          */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
          <div className="flex gap-3 mt-1">
            <Link href="/admin/properties" className="text-sm text-blue-600 hover:underline">
              All Properties
            </Link>
            <span className="text-gray-300">|</span>
            <Link href="/admin/upload" className="text-sm text-blue-600 hover:underline">
              Add New
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 hidden sm:block">{user?.email}</span>
          <button
            type="button"
            onClick={logout}
            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-sm"
          >
            Logout
          </button>
        </div>
      </div>

      {!isAdmin && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 text-center font-medium">
          You do not have permission to manage properties.
        </div>
      )}

      <fieldset disabled={!isAdmin} className="space-y-0">

        {/* ------------------------------------------------------------------ */}
        {/* Tab bar                                                             */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-white rounded-t-xl border border-b-0 overflow-x-auto">
          <nav className="flex min-w-max" role="tablist">
            {TABS.map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(id)}
                  className={[
                    "flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors duration-150 focus:outline-none",
                    active
                      ? "border-blue-600 text-blue-600 bg-blue-50/50"
                      : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300",
                  ].join(" ")}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Tab panels                                                          */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-white border border-t-0 rounded-b-xl p-6">

          {/* ── Basics ── */}
          {activeTab === "basics" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select
                  value={listingType}
                  onChange={(e) => setListingType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Listing Type*</option>
                  <option value="for-sale">For Sale</option>
                  <option value="rental">Rental</option>
                  <option value="for-sale-by-owner">For Sale by Owner</option>
                  <option value="coming-soon">Coming Soon</option>
                  <option value="sold">Sold</option>
                  <option value="off-market">Off Market</option>
                </select>
                <input
                  type="text"
                  placeholder="Property Title*"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Price ($)*"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Bedrooms*"
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Bathrooms*"
                  value={baths}
                  onChange={(e) => setBaths(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Square Footage*"
                  value={sqft}
                  onChange={(e) => setSqft(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Year Built*"
                  value={yearBuilt}
                  onChange={(e) => setYearBuilt(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Property Type*</option>
                  <option value="Single Family Home">Single Family Home</option>
                  <option value="Townhouse">Townhouse</option>
                  <option value="Condo">Condo</option>
                  <option value="Multi-Family">Multi-Family</option>
                  <option value="Land">Land</option>
                  <option value="Commercial">Commercial</option>
                </select>
                <input
                  type="text"
                  placeholder="MLS Number"
                  value={mlsNumber}
                  onChange={(e) => setMlsNumber(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Detailed description of the property..."
                />
              </div>
            </div>
          )}

          {/* ── Location ── */}
          {activeTab === "location" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Property Location</h2>
              <PropertyLocationMap
                onLocationSelect={handleLocationSelect}
                initialAddress={address}
                readOnly={false}
              />
              {locationData && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-1">Selected Location</h4>
                  <p className="text-sm text-green-700">{locationData.formattedAddress}</p>
                  <p className="text-xs text-green-600 mt-1">
                    {locationData.lat.toFixed(6)}, {locationData.lng.toFixed(6)}
                  </p>
                </div>
              )}
              {!locationData && (
                <p className="mt-3 text-sm text-amber-600">
                  Search for an address or click the map to set the property location.
                </p>
              )}
            </div>
          )}

          {/* ── Media ── */}
          {activeTab === "media" && (
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Property Images</h2>

              {existingImageUrls.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Current Images ({existingImageUrls.length}) — hover and click × to remove
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {existingImageUrls.map((url, idx) => (
                      <div key={url} className="relative group">
                        <Image
                          src={url}
                          alt={`Existing image ${idx + 1}`}
                          width={120}
                          height={80}
                          className="w-30 h-20 object-cover rounded-lg border"
                        />
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-[10px] px-1 rounded">
                            Main
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeExistingImage(idx)}
                          className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Remove image"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {isCreate
                    ? `Upload Images (${totalImageCount}/20)*`
                    : `Add More Images (${totalImageCount}/20 total)`}
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  disabled={totalImageCount >= 20}
                />
                {totalImageCount >= 20 && (
                  <p className="text-sm text-red-600 mt-1">Maximum 20 images allowed</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  The first image will be used as the main property photo.
                </p>
              </div>

              {previews.length > 0 && (
                <ImageCarousel previews={previews} onRemoveImage={removeNewImage} />
              )}
            </div>
          )}

          {/* ── Details ── */}
          {activeTab === "details" && (
            <div className="space-y-8">
              {/* Rental Details */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Rental Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Available Date"
                    value={availableDate}
                    onChange={(e) => setAvailableDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Security Deposit ($)"
                    value={securityDeposit}
                    onChange={(e) => setSecurityDeposit(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Application Fee ($)"
                    value={applicationFee}
                    onChange={(e) => setApplicationFee(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Broker Fee ($)"
                    value={brokerFee}
                    onChange={(e) => setBrokerFee(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <textarea
                  value={leaseTerms}
                  onChange={(e) => setLeaseTerms(e.target.value)}
                  rows={3}
                  className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Lease Terms"
                />
              </section>

              {/* Building & Complex */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Building & Complex</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Building/Complex Name"
                    value={buildingName}
                    onChange={(e) => setBuildingName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={buildingType}
                    onChange={(e) => setBuildingType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Building Type</option>
                    {BUILDING_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Total Stories in Building"
                    value={totalStories}
                    onChange={(e) => setTotalStories(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Total Units in Building"
                    value={totalUnits}
                    onChange={(e) => setTotalUnits(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </section>

              {/* Unit Details */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Unit Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Unit Number"
                    value={unitNumber}
                    onChange={(e) => setUnitNumber(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Floor Number"
                    value={unitFloor}
                    onChange={(e) => setUnitFloor(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Lot Size (sq ft)"
                    value={lotSize}
                    onChange={(e) => setLotSize(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Number of Parking Spaces"
                    value={parkingSpaces}
                    onChange={(e) => setParkingSpaces(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Parking Types</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {PARKING_OPTIONS.map((option) => (
                      <label key={option} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={parkingType.includes(option)}
                          onChange={(e) => {
                            if (e.target.checked) setParkingType((prev) => [...prev, option]);
                            else setParkingType((prev) => prev.filter((i) => i !== option));
                          }}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ── Policies ── */}
          {activeTab === "policies" && (
            <div className="space-y-8">
              {/* HOA */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">HOA Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="HOA Fee Amount ($)"
                    value={hoaFee}
                    onChange={(e) => setHoaFee(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <select
                    value={hoaFrequency}
                    onChange={(e) => setHoaFrequency(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">HOA Fee Frequency</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                    <option value="Semi-Annually">Semi-Annually</option>
                    <option value="Annually">Annually</option>
                  </select>
                </div>
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">HOA Includes</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {HOA_OPTIONS.map((option) => (
                      <label key={option} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                        <input
                          type="checkbox"
                          checked={hoaIncludes.includes(option)}
                          onChange={(e) => {
                            if (e.target.checked) setHoaIncludes((prev) => [...prev, option]);
                            else setHoaIncludes((prev) => prev.filter((i) => i !== option));
                          }}
                          className="rounded text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </section>

              {/* Pet Policy */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Pet Policy</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {PET_POLICY_OPTIONS.map((option) => (
                    <label key={option} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={petPolicy.includes(option)}
                        onChange={(e) => {
                          if (e.target.checked) setPetPolicy((prev) => [...prev, option]);
                          else setPetPolicy((prev) => prev.filter((i) => i !== option));
                        }}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{option}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* Utilities */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Utilities & Services</h3>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Utilities Included in Rent/HOA
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {UTILITIES_OPTIONS.map((option) => (
                    <label key={option} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={utilitiesIncluded.includes(option)}
                        onChange={(e) => {
                          if (e.target.checked) setUtilitiesIncluded((prev) => [...prev, option]);
                          else setUtilitiesIncluded((prev) => prev.filter((i) => i !== option));
                        }}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{option}</span>
                    </label>
                  ))}
                </div>
                <select
                  value={utilitiesPaidBy}
                  onChange={(e) => setUtilitiesPaidBy(e.target.value)}
                  className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Who Pays Utilities?</option>
                  <option value="Tenant">Tenant</option>
                  <option value="Owner">Owner</option>
                  <option value="HOA">HOA</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </section>
            </div>
          )}

          {/* ── Features ── */}
          {activeTab === "features" && (
            <div className="space-y-8">
              {/* Amenities */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Amenities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {AMENITY_OPTIONS.map((item) => (
                    <label key={item} className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50">
                      <input
                        type="checkbox"
                        checked={amenities.includes(item)}
                        onChange={(e) => {
                          if (e.target.checked) setAmenities((prev) => [...prev, item]);
                          else setAmenities((prev) => prev.filter((i) => i !== item));
                        }}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{item}</span>
                    </label>
                  ))}
                </div>
                {amenities.length > 0 && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-xs text-blue-700">{amenities.length} selected: {amenities.join(", ")}</p>
                  </div>
                )}
              </section>

              {/* Interior */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Interior Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Flooring Types (e.g., Hardwood, Tile, Carpet)"
                    value={flooringTypes}
                    onChange={(e) => setFlooringTypes(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Kitchen Features"
                    value={kitchenFeatures}
                    onChange={(e) => setKitchenFeatures(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Appliances Included"
                    value={appliancesIncluded}
                    onChange={(e) => setAppliancesIncluded(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Number of Fireplaces"
                    value={fireplaces}
                    onChange={(e) => setFireplaces(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Window Types"
                    value={windowTypes}
                    onChange={(e) => setWindowTypes(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 md:col-span-2"
                  />
                </div>
              </section>

              {/* Exterior */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Exterior Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Exterior Materials"
                    value={exteriorMaterials}
                    onChange={(e) => setExteriorMaterials(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Roof Type"
                    value={roofType}
                    onChange={(e) => setRoofType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <textarea
                  value={outdoorSpaces}
                  onChange={(e) => setOutdoorSpaces(e.target.value)}
                  rows={3}
                  className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Outdoor Spaces (patios, balconies, decks, etc.)"
                />
                <textarea
                  value={landscaping}
                  onChange={(e) => setLandscaping(e.target.value)}
                  rows={3}
                  className="w-full mt-4 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Landscaping Details"
                />
              </section>
            </div>
          )}

          {/* ── Records ── */}
          {activeTab === "records" && (
            <div className="space-y-8">
              {/* Climate Risk */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Climate Risk Factors</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(
                    [
                      { label: "Flood Factor",       value: floodFactor,       set: setFloodFactor,       options: ["Minimal","Minor","Moderate","Major","Severe","Extreme"] },
                      { label: "Fire Factor",         value: fireFactor,        set: setFireFactor,        options: ["Minimal","Minor","Moderate","Major","Severe","Extreme"] },
                      { label: "Heat Factor",         value: heatFactor,        set: setHeatFactor,        options: ["Minimal","Minor","Moderate","Major","Severe","Extreme"] },
                      { label: "Wind Factor",         value: windFactor,        set: setWindFactor,        options: ["Minimal","Minor","Moderate","Major","Severe","Extreme"] },
                      { label: "Air Quality Factor",  value: airQualityFactor,  set: setAirQualityFactor,  options: ["Excellent","Good","Fair","Poor","Very Poor"] },
                    ] as const
                  ).map(({ label, value, set, options }) => (
                    <div key={label}>
                      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                      <select
                        value={value}
                        onChange={(e) => set(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Select Level</option>
                        {options.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </section>

              {/* Public Facts */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Public Facts & Records</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Assessed Value ($)"
                    value={assessedValue}
                    onChange={(e) => setAssessedValue(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Annual Tax Amount ($)"
                    value={taxAmount}
                    onChange={(e) => setTaxAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Days on Market"
                    value={daysOnMarket}
                    onChange={(e) => setDaysOnMarket(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </section>

              {/* Listing Information */}
              <section>
                <h3 className="text-base font-semibold text-gray-700 mb-3 pb-1 border-b">Listing / Agent Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select
                    value={agentType}
                    onChange={(e) =>
                      setAgentType(e.target.value as "realtor" | "owner" | "property-manager")
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Listing By*</option>
                    <option value="realtor">Realtor</option>
                    <option value="owner">Owner</option>
                    <option value="property-manager">Property Manager</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Broker/Agent Name*"
                    value={brokerName}
                    onChange={(e) => setBrokerName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Broker Contact Info*"
                    value={brokerContact}
                    onChange={(e) => setBrokerContact(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Broker Email*"
                    value={brokerEmail}
                    onChange={(e) => setBrokerEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </section>
            </div>
          )}

        </div>{/* end tab panels */}

        {/* ------------------------------------------------------------------ */}
        {/* Upload progress bar — always visible when uploading                */}
        {/* ------------------------------------------------------------------ */}
        {uploading && (
          <div className="bg-white rounded-xl border p-4 mt-4">
            <div className="bg-gray-200 rounded-full h-3">
              <div
                className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-2 text-center">
              Uploading... {uploadProgress}%
            </p>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* Submit — always visible                                             */}
        {/* ------------------------------------------------------------------ */}
        <div className="bg-white rounded-xl border p-5 mt-4">
          {/* Status indicators */}
          <div className="flex flex-wrap gap-3 mb-4 text-sm">
            <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${locationData ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              <MapPin className="w-3 h-3" />
              {locationData ? "Location set" : "Location required"}
            </span>
            <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${totalImageCount > 0 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
              <Camera className="w-3 h-3" />
              {totalImageCount > 0 ? `${totalImageCount} image${totalImageCount !== 1 ? "s" : ""}` : "Images required"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={uploading || totalImageCount === 0 || !isAdmin || !locationData}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3.5 rounded-lg font-semibold text-base disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving... {uploadProgress}%
              </span>
            ) : submitLabel}
          </button>
        </div>

      </fieldset>

      {/* Cancel / back link */}
      <div className="pt-4 pb-8">
        <Link
          href={mode === "edit" ? "/admin/properties" : "/"}
          className="w-full flex justify-center py-2.5 px-4 border border-gray-300 text-sm font-medium rounded-lg text-gray-600 bg-white hover:bg-gray-50 transition-colors duration-200"
        >
          {mode === "edit" ? "Cancel — Back to Properties" : "Back to Dashboard"}
        </Link>
      </div>
    </div>
  );
}
