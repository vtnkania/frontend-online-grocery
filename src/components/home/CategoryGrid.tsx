import Link from "next/link";
import type { CatalogCategory } from "@/types/product.type";

type CategoryGridProps = {
  categories: CatalogCategory[];
};

export default function CategoryGrid({ categories }: CategoryGridProps) {
  if (!categories.length) {
    return (
      <p className="mx-auto max-w-6xl px-5 text-sm text-slate-500">
        Category data is not available yet.
      </p>
    );
  }

  return (
    <section className="mx-auto mt-4 max-w-6xl px-5">
      <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-3">
        {categories.map((category) => (
          <Link
            href={`/products?categoryId=${category.id}`}
            key={category.id}
            className="group block min-w-[calc(50%_-_0.625rem)] shrink-0 snap-start text-center md:min-w-[calc(25%_-_0.9375rem)]"
          >
            <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border border-slate-100 bg-white shadow-sm transition group-hover:shadow-md">
              <img
                className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                src={category.imageUrl ?? "/default-category.png"}
                alt={category.name}
              />
            </div>
            <p className="mt-3 text-lg font-bold text-slate-800 transition group-hover:text-emerald-800">
              {category.name}
            </p>
            <p className="text-xs font-medium text-slate-400">
              {category.productCount ?? 0} products
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
