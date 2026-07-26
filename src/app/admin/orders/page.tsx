'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Store, Package, Clock, Truck, Ban, CheckCircle, Building2, Filter, CreditCard } from 'lucide-react';
import { useAdminOrders } from '@/hooks/useAdminOrder';
import type { AdminOrderSummary } from '@/services/admin/order-admin.service';

export default function AdminOrdersPage() {
  const {
    orders,
    loading,
    storeName,
    adminTab,
    setAdminTab,
    stores,
    selectedStoreId,
    setSelectedStoreId,
    isSuperAdmin,
  } = useAdminOrders();

  const getCount = (statuses: string[]) =>
    orders.filter((o: AdminOrderSummary) => statuses.includes(o.status)).length;

  const displayedOrders = useMemo(() => {
    return orders.filter((o: AdminOrderSummary) => {
      if (isSuperAdmin && selectedStoreId !== 'ALL') {
        const storeId = o.storeId || o.store?.id;
        if (storeId && storeId !== selectedStoreId) return false;
      }
      switch (adminTab) {
        case 'Menunggu Pembayaran':
          return o.status === 'WAITING_PAYMENT';
        case 'Antrean Baru':
          return o.status === 'PROCESSING' || o.status === 'WAITING_CONFIRMATION';
        case 'Sedang Dikemas':
          return o.status === 'PREPARING';
        case 'Siap Kirim':
          return o.status === 'READY_TO_SHIP';
        case 'Dikirim Kurir':
          return o.status === 'SHIPPED';
        case 'Selesai Diterima':
          return o.status === 'DELIVERED';
        case 'Dibatalkan':
          return o.status === 'CANCELLED';
        default:
          return true;
      }
    });
  }, [orders, adminTab, selectedStoreId, isSuperAdmin]);

  return (
    <div className="w-full min-h-screen bg-slate-50 p-4 md:p-6 text-slate-900 text-xs font-sans">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Header Panel */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1">
            <h1 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Store className="size-4 text-teal-800" /> Admin Panel: Store Order Flow
            </h1>
            <p className="text-gray-500 font-medium text-[11px]">
              {isSuperAdmin ? (
                <span className="text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200 inline-flex items-center gap-1">
                  <Building2 className="size-3" /> Monitoring Toko: <b>{storeName}</b>
                </span>
              ) : (
                <>Kelola penyiapan barang cabang: <b className="text-emerald-700 font-bold">{storeName}</b></>
              )}
            </p>
          </div>
          {/* Dropdown Filter Cabang Khusus Super Admin */}
          {isSuperAdmin && (
            <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
              <Filter className="size-3.5 text-slate-500" />
              <label className="font-bold text-slate-700 text-[11px] whitespace-nowrap">
                Pilih Toko:
              </label>
              <select
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className="bg-white border border-slate-300 text-slate-900 font-bold text-[11px] rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer shadow-xs"
              >
                <option value="ALL">Semua Cabang Toko (Global)</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        {/* Task Bar Tabs - Diurutkan secara runtut dari kiri ke kanan */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 shadow-xs font-bold text-[11px] overflow-x-auto whitespace-nowrap">
          
          {/* 1. PALING KIRI: Menunggu Pembayaran */}
          <button
            onClick={() => setAdminTab('Menunggu Pembayaran')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${adminTab === 'Menunggu Pembayaran' ? 'bg-amber-600 text-white' : 'text-gray-500 hover:bg-slate-100'}`}
          >
            <CreditCard className="size-3.5" /> Menunggu Bayar ({getCount(['WAITING_PAYMENT'])})
          </button>
          {/* 2. Perlu Dikemas (Sudah Lunas) */}
          <button
            onClick={() => setAdminTab('Antrean Baru')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${adminTab === 'Antrean Baru' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:bg-slate-100'}`}
          >
            <Clock className="size-3.5" /> Perlu Dikemas ({getCount(['PROCESSING', 'WAITING_CONFIRMATION'])})
          </button>
          {/* 3. Sedang Dikemas */}
          <button
            onClick={() => setAdminTab('Sedang Dikemas')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${adminTab === 'Sedang Dikemas' ? 'bg-amber-500 text-white' : 'text-gray-500 hover:bg-slate-100'}`}
          >
            <Package className="size-3.5" /> Sedang Dikemas ({getCount(['PREPARING'])})
          </button>
          {/* 4. Menunggu Kurir */}
          <button
            onClick={() => setAdminTab('Siap Kirim')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${adminTab === 'Siap Kirim' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-slate-100'}`}
          >
            <Truck className="size-3.5" /> Menunggu Kurir ({getCount(['READY_TO_SHIP'])})
          </button>
          {/* 5. Dikirim Kurir */}
          <button
            onClick={() => setAdminTab('Dikirim Kurir')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${adminTab === 'Dikirim Kurir' ? 'bg-purple-600 text-white' : 'text-gray-500 hover:bg-slate-100'}`}
          >
            <Truck className="size-3.5 text-purple-200" /> Dikirim Kurir ({getCount(['SHIPPED'])})
          </button>
          {/* 6. Selesai */}
          <button
            onClick={() => setAdminTab('Selesai Diterima')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${adminTab === 'Selesai Diterima' ? 'bg-emerald-600 text-white' : 'text-gray-500 hover:bg-slate-100'}`}
          >
            <CheckCircle className="size-3.5" /> Selesai ({getCount(['DELIVERED'])})
          </button>
          {/* 7. Dibatalkan */}
          <button
            onClick={() => setAdminTab('Dibatalkan')}
            className={`px-3 py-2 rounded-lg transition flex items-center gap-1.5 ${adminTab === 'Dibatalkan' ? 'bg-red-600 text-white' : 'text-gray-500 hover:bg-slate-100'}`}
          >
            <Ban className="size-3.5" /> Dibatalkan ({getCount(['CANCELLED'])})
          </button>
        </div>
        {/* Table List Data */}
        {loading ? (
          <div className="text-center py-12 text-gray-400 animate-pulse font-medium">Memuat data pesanan...</div>
        ) : displayedOrders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border text-gray-400 font-medium">
            Tidak ada data pesanan dalam kategori {adminTab}.
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-gray-400 font-bold">
                  <th className="p-3 text-[10px]">INVOICE ORDER ID</th>
                  {isSuperAdmin && <th className="p-3 text-[10px]">CABANG TOKO</th>}
                  <th className="p-3 text-[10px]">TANGGAL MASUK</th>
                  <th className="p-3 text-[10px]">TOTAL TRANSAKSI</th>
                  <th className="p-3 text-[10px] text-center">PANEL AKSI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-slate-700">
                {displayedOrders.map((order: AdminOrderSummary) => (
                  <tr key={order.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-3 font-mono font-bold text-slate-900">{order.id}</td>
                    {isSuperAdmin && (
                      <td className="p-3 font-bold text-teal-800">
                        <span className="bg-teal-50 border border-teal-200 px-2 py-0.5 rounded text-[10px]">
                          {order.store?.name || 'Cabang Store'}
                        </span>
                      </td>
                    )}
                    <td className="p-3 text-gray-500">{new Date(order.createdAt).toLocaleString('id-ID')}</td>
                    <td className="p-3 font-bold text-slate-900">Rp {Number(order.totalAmount).toLocaleString('id-ID')}</td>
                    <td className="p-3 text-center">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-950 text-white font-bold rounded-lg hover:bg-slate-800 transition text-[11px]"
                      >
                        {isSuperAdmin ? 'Lihat Detail' : 'Kelola Proses'} <ArrowRight className="size-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}