import type { CatalogProduct } from "@/types/product.type";
import DealCard from "./DealCard";

type ProductGridProps = {
  products: CatalogProduct[];
};

export default function ProductGrid({ products }: ProductGridProps) {
  if (!products.length) {
    return (
      <p className="py-4 text-sm text-slate-500">
        Fresh deals are not available for this store yet.
      </p>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <DealCard
          key={`${product.storeId}-${product.id}`}
          product={product}
        />
      ))}
    </div>
  );
}
