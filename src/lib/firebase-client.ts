// lib/firestore-client.ts
"use client";

import { db } from "./firebase";
import { collection, getDocs } from "firebase/firestore";

export async function getRecommendedCategories() {
  const snapshot = await getDocs(collection(db, "recommendedCategories"));
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}
