import { Metadata } from "next";
import BuyBrowsePage from "@/components/browse/BuyBrowsePage";

export const metadata: Metadata = {
  title: "Browse Properties for Sale | Rosarito Resorts Real Estate",
  description:
    "Search homes, condos, and land for sale or rent in Rosarito, Playas de Tijuana, and Ensenada. Filter by price, beds, baths, and property type.",
};

export default function BuyPage() {
  return <BuyBrowsePage />;
}
