"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Footer from "@/components/shared/Footer";
import Navbar from "@/components/shared/Navbar";
import { useCatalogLocation } from "@/hooks/useCatalogLocation";
import { getCategories, getProducts } from "@/services/product.service";
import type { CatalogCategory, CatalogProduct } from "@/types/product.type";
import CategoryGrid from "./CategoryGrid";
import FreshDealsSection from "./FreshDealsSection";
import HeroCarousel from "./HeroCarousel";
import OnBoarding from "./OnBoarding";
import SectionTitle from "./SectionTitle";
import VerificationNotice from "./VerificationNotice";

export default function HomeContent() {
  const notice = useSearchParams().get("notice");
  const {
    loading,
    latitude,
    longitude,
    store,
    isAutoLocation,
    setAutomatedLocation,
    setManualStore,
  } = useCatalogLocation();
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [products, setProducts] = useState<CatalogProduct[]>([]);

  useEffect(() => {
    if (loading) return;

    const params = { latitude, longitude };

    Promise.all([
      getCategories({ ...params, limit: 12 }),
      getProducts({ ...params, limit: 8 }),
    ])
      .then(([categoryResult, productResult]) => {
        setCategories(categoryResult?.data || []);
        setProducts(productResult?.data || []);

        const nearestStore =
          store ??
          productResult?.meta?.nearestStore ??
          categoryResult?.nearestStore ??
          null;

        if (nearestStore && !store) {
          if (isAutoLocation) {
            setAutomatedLocation({ store: nearestStore, source: "browser" });
          } else {
            setManualStore(nearestStore);
          }
        }
      })
      .catch(() => {
        setCategories([]);
        setProducts([]);
      });
  }, [
    loading,
    latitude,
    longitude,
    store,
    isAutoLocation,
    setAutomatedLocation,
    setManualStore,
  ]);

  return (
    <main className="min-h-screen bg-[#f7f8fd] text-slate-950">
      <Navbar />
      {notice === "verify-email" && <VerificationNotice />}

      <section className="mx-auto max-w-6xl px-5 py-5">
        <HeroCarousel />
      </section>

      <SectionTitle
        title="Shop by Category"
        subtitle="Top picks from the nearest store"
      />
      <CategoryGrid categories={categories} />

      <FreshDealsSection products={products} />
      <OnBoarding />
      <Footer />
    </main>
  );
}
