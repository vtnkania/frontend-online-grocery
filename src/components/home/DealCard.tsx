"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { addToCart } from "@/services/cart.service";
import type { CatalogProduct } from "@/types/product.type";

type DealCardProps = {
  product: CatalogProduct;
};

export default function DealCard({ product }: DealCardProps) {
  const user = useAuth((state) => state.user);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const fetchCartCount = useCart((state) => state.fetchCartCount);

  const handleAdd = async () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(currentPath())}`);
      return;
    }

    if (!user.isVerified) {
      toast.error(
        "Login dan verifikasi email terlebih dahulu untuk memakai keranjang.",
      );
      return;
    }

    try {
      setLoading(true);
      await addToCart(product.id, product.storeId, 1);
      await fetchCartCount();
      toast.success("Produk berhasil dimasukkan ke keranjang.");
    } catch {
      toast.error("Gagal menambahkan produk ke keranjang.");
    } finally {
      setLoading(false);
    }
  };

  const currentStock = product.stock ?? 0;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50 p-4 shadow-sm transition hover:shadow-md">
      <div>
        <Link href={`/products/${product.slug}`} className="block">
          <div className="overflow-hidden rounded-lg border border-slate-200/60 bg-white">
            <img
              className="aspect-square w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              src={
                product.imageUrl ??
                "https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=500&q=80"
              }
              alt={product.name}
            />
          </div>
          <h3 className="mt-3 line-clamp-2 min-h-10 text-sm font-bold leading-snug text-slate-800 transition hover:text-emerald-700">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 text-xs font-semibold text-slate-400">
          Stock: {currentStock}
        </p>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between">
          <p className="text-xl font-black text-slate-900">
            Rp {Number(product.price).toLocaleString("id-ID")}
          </p>
          <button
            disabled={currentStock <= 0 || loading}
            onClick={handleAdd}
            className="flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800 active:scale-[0.97] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Plus className="size-3" /> {loading ? "..." : "Add"}
          </button>
        </div>

        {user && !user.isVerified && (
          <p className="mt-2 flex items-center gap-1 text-[11px] font-medium text-amber-700">
            <ShoppingCart className="size-3" /> Verifikasi email untuk cart.
          </p>
        )}
      </div>
    </article>
  );
}

const currentPath = () =>
  typeof window === "undefined"
    ? "/"
    : `${window.location.pathname}${window.location.search}`;
