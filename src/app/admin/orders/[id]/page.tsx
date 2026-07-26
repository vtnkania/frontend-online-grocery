'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ShoppingBag, Truck } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/axios';
import { AdminOrderDetail } from '@/components/admin/orders/admin-order.types';
import AdminOrderLocations from '@/components/admin/orders/AdminOrderLocations';
import AdminOrderActions from '@/components/admin/orders/AdminOrderActions';

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id ? (Array.isArray(params.id) ? params.id[0] : params.id) : '';

  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    const fetchOrderDetail = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/orders/${orderId}`);
        if (res.status === 200) setOrder(res.data?.data || res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrderDetail();
  }, [orderId]);

  const handleUpdateStatus = async (endpoint: string, confirmMessage: string) => {
    if (!order || !confirm(confirmMessage)) return;
    try {
      setActionLoading(true);
      const res = await api.patch(`/orders/${endpoint}`, { orderId: order.id });
      if (res.status === 200) {
        alert('🎉 Status pesanan sukses diperbarui!');
        router.push('/admin/orders');
      } else alert('Gagal memperbarui status pesanan');
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <div className="text-center py-12 text-xs text-gray-400 animate-pulse font-medium">Memuat data verifikasi nota cabang...</div>;
  if (!order) return <div className="text-center py-12 text-xs text-red-500 font-bold">Data pesanan tidak terdaftar di database.</div>;

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 md:p-6 text-slate-900 text-xs font-sans">
      <div className="max-w-xl mx-auto bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="bg-slate-50 border-b p-4 flex items-center gap-3">
          <Link href="/admin/orders" className="p-1.5 rounded-lg border bg-white text-gray-500 hover:bg-gray-100 transition">
            <ArrowLeft className="size-4" />
          </Link>
          <div>
            <h1 className="text-sm font-bold text-gray-900">Lembar Eksekusi Manajer Toko</h1>
            <p className="text-[10px] font-mono font-bold text-gray-400 uppercase">ID: {order.id}</p>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="bg-slate-900 text-white p-3 rounded-xl font-bold text-center tracking-wide uppercase">
            STATUS SAAT INI: <span className="text-amber-400 ml-1 font-black">{order.status}</span>
          </div>

          <AdminOrderLocations order={order} />

          <div className="space-y-2">
            <p className="font-bold text-slate-800 flex items-center gap-1">
              <ShoppingBag className="size-4 text-blue-600" /> Barang Yang Wajib Dikemas & Disiapkan
            </p>
            <div className="bg-slate-50 p-3 rounded-xl border space-y-2 font-bold text-slate-800">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between border-b last:border-0 pb-1.5 last:pb-0 border-gray-100">
                  <span>{item.product?.name}</span>
                  <span className="text-teal-700 font-black">x{item.quantity} Pcs</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border space-y-1.5 font-semibold text-gray-600">
            <p className="font-bold text-slate-800 flex items-center gap-1 mb-1"><Truck className="size-4 text-indigo-600" /> Informasi Pengiriman Jasa Logistik</p>
            <div className="flex justify-between">
              <span>Nama Kurir Mitra</span>
              <span className="text-slate-900 font-black uppercase">{order.courierCompany} - {order.courierName}</span>
            </div>
            <div className="flex justify-between">
              <span>Ongkos Kirim Kurir</span>
              <span className="text-slate-900 font-black">Rp {Number(order.shippingCost).toLocaleString('id-ID')}</span>
            </div>
          </div>

          <AdminOrderActions status={order.status} actionLoading={actionLoading} onUpdateStatus={handleUpdateStatus} />
        </div>
      </div>
    </div>
  );
}