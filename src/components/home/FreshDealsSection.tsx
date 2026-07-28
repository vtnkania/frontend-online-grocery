import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CatalogProduct } from "@/types/product.type";
import ProductGrid from "./ProductGrid";

type FreshDealsSectionProps = {
  products: CatalogProduct[];
};

export default function FreshDealsSection({
  products,
}: FreshDealsSectionProps) {
  return (
    <section
      id="deals"
      className="mx-auto mt-10 max-w-6xl border border-slate-100 bg-white px-5 py-8 shadow-sm md:rounded-2xl"
    >
      <div className="mb-6 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-3xl font-black tracking-tight">Fresh Deals</h2>
          <p className="text-sm text-slate-500">
            Available now from your selected store
          </p>
        </div>
        <Link
          className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-emerald-800 hover:underline"
          href="/products"
        >
          See all <ArrowRight className="size-4" />
        </Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}
