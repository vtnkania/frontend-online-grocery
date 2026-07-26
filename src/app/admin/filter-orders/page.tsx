'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/axios';
import { 
  fetchAdminFilterOrdersApi, 
  type AdminOrderSummary 
} from '@/services/admin/order-admin.service';
import { 
  Filter, 
  RefreshCw, 
  RotateCcw, 
  Building2, 
  Calendar, 
  Tag, 
  Eye, 
  X, 
  ShoppingBag, 
  User, 
  MapPin, 
  CreditCard, 
  Truck 
} from 'lucide-react';

interface StoreOption {
  id: string;
  name: string;
  city?: string;
}

export default function AdminFilterOrdersPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  // Filter States
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // Data States
  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [userStoreName, setUserStoreName] = useState<string>('');

  // Selected Order for Modal Detail
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderSummary | null>(null);

  // 1. Memuat Daftar Toko khusus Super Admin ATAU Membaca Sesi Store Admin (Asinkron via queueMicrotask)
  useEffect(() => {
    let isMounted = true;

    if (isSuperAdmin) {
      api
        .get('/stores')
        .then((res) => {
          if (isMounted) {
            const data = res.data?.data || res.data || [];
            setStores(Array.isArray(data) ? data : []);
          }
        })
        .catch((err) => {
          console.warn('Gagal memuat daftar toko:', err);
        });
    } else if (user) {
      // Menggunakan queueMicrotask agar setState tidak dipanggil secara sinkron di dalam effect body
      queueMicrotask(() => {
        if (!isMounted) return;
        const currentUser = user as unknown as { 
          storeAdmins?: Array<{ storeId: string; store?: { name: string; city?: string } }>; 
          storeId?: string; 
          store?: { name: string; city?: string } 
        };

        if (currentUser?.storeAdmins && currentUser.storeAdmins.length > 0) {
          const myStore = currentUser.storeAdmins[0];
          setSelectedStoreId(myStore.storeId);
          const name = myStore.store?.name || 'Toko Cabang';
          const city = myStore.store?.city;
          setUserStoreName(city ? `${name}, ${city}` : name);
        } else if (currentUser?.storeId) {
          setSelectedStoreId(currentUser.storeId);
          const name = currentUser.store?.name || 'Toko Cabang';
          const city = currentUser.store?.city;
          setUserStoreName(city ? `${name}, ${city}` : name);
        }
      });
    }

    return () => {
      isMounted = false;
    };
  }, [isSuperAdmin, user]);

  // 2. Fetch Filtered Orders dengan Callback Asinkron
  const loadFilteredOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAdminFilterOrdersApi({
        storeId: selectedStoreId,
        status: selectedStatus,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });

      const orderList = Array.isArray(data) ? data : [];
      setOrders(orderList);

      // Tangkap nama cabang dari order jika belum terisi
      if (!isSuperAdmin && orderList.length > 0 && orderList[0].store) {
        const st = orderList[0].store as { name?: string; city?: string };
        if (st.name) {
          const formattedName = st.city ? `${st.name}, ${st.city}` : st.name;
          setUserStoreName((prev) => prev || formattedName);
        }
      }
    } catch (err) {
      console.error('Gagal memuat filter order:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [selectedStoreId, selectedStatus, startDate, endDate, isSuperAdmin]);

  // 3. Trigger Fetch Safe dari Cascading Render Warning
  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (active) {
        loadFilteredOrders();
      }
    });

    return () => {
      active = false;
    };
  }, [loadFilteredOrders]);

  const handleResetFilter = () => {
    if (isSuperAdmin) setSelectedStoreId('ALL');
    setSelectedStatus('ALL');
    setStartDate('');
    setEndDate('');
  };

  // Helper Badge Warna Status
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'WAITING_PAYMENT':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-200">Menunggu Bayar</span>;
      case 'WAITING_CONFIRMATION':
      case 'PROCESSING':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-200">Perlu Konfirmasi</span>;
      case 'IN_PROCESS':
      case 'PREPARING':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">Diproses</span>;
      case 'READY_TO_SHIP':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 border border-purple-200">Siap Kirim</span>;
      case 'DELIVERED':
      case 'SHIPPED':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-cyan-100 text-cyan-800 border border-cyan-200">Dikirim</span>;
      case 'ORDER_CONFIRMED':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">Selesai</span>;
      case 'CANCELLED':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800 border border-rose-200">Dibatalkan</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700 border border-gray-200">{status}</span>;
    }
  };

  // Format Mata Uang Rupiah
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  // Format Tanggal
  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const inputBaseStyle = "w-full h-11 px-3.5 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition-all disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed shadow-sm";

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 bg-slate-50 min-h-screen">
      {/* Header Section */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 text-emerald-600 font-bold text-xl">
            <Filter className="w-6 h-6" />
            <h1>Filter & Laporan Pesanan</h1>
          </div>
          <p className="text-gray-500 text-sm mt-1">
            {isSuperAdmin
              ? 'Monitoring seluruh transaksi dari semua toko cabang FreshMart.'
              : `Menampilkan laporan transaksi khusus cabang ${userStoreName || 'Anda'}.`}
          </p>
        </div>
        <button
          onClick={loadFilteredOrders}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-medium rounded-lg text-sm shadow-sm transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      </div>

      {/* Filter Form Card */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-700 border-b border-gray-100 pb-3">
          Parameter Filter
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Toko Cabang */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-emerald-600" /> Toko Cabang
            </label>
            {isSuperAdmin ? (
              <select
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
                className={inputBaseStyle}
              >
                <option value="ALL">Semua Cabang Toko (Global)</option>
                {stores.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} {st.city ? `(${st.city})` : ''}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                disabled
                value={userStoreName || 'Cabang Anda'}
                className={inputBaseStyle}
              />
            )}
          </div>

          {/* Status Pesanan */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-emerald-600" /> Status Pesanan
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className={inputBaseStyle}
            >
              <option value="ALL">Semua Status Pesanan</option>
              <option value="WAITING_PAYMENT">Menunggu Pembayaran</option>
              <option value="WAITING_CONFIRMATION">Menunggu Konfirmasi</option>
              <option value="IN_PROCESS">Sedang Diproses</option>
              <option value="READY_TO_SHIP">Siap Dikirim</option>
              <option value="DELIVERED">Dalam Pengiriman</option>
              <option value="ORDER_CONFIRMED">Pesanan Selesai</option>
              <option value="CANCELLED">Pesanan Dibatalkan</option>
            </select>
          </div>

          {/* Dari Tanggal */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Dari Tanggal
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputBaseStyle}
            />
          </div>

          {/* Sampai Tanggal */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Sampai Tanggal
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputBaseStyle}
            />
          </div>
        </div>

        {/* Reset Action */}
        <div className="flex justify-end pt-2">
          <button
            onClick={handleResetFilter}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 hover:underline transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Semua Filter
          </button>
        </div>
      </div>

      {/* Tabel Hasil Pencarian */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-gray-800 text-sm">
            Hasil Pencarian <span className="text-emerald-600">({orders.length} Pesanan)</span>
          </h3>
          <span className="text-xs text-gray-500 italic">*Klik pada baris pesanan untuk melihat detail invoice</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500 space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-emerald-600" />
            <p className="text-sm">Sedang memuat data laporan pesanan...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center text-gray-500 space-y-2">
            <ShoppingBag className="w-10 h-10 mx-auto text-gray-300" />
            <p className="font-semibold text-gray-700">Tidak ada pesanan ditemukan</p>
            <p className="text-xs text-gray-400">Coba ubah parameter tanggal, toko, atau status filter di atas.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100/80 text-gray-600 uppercase text-[11px] font-bold tracking-wider border-b border-gray-200">
                <tr>
                  <th className="py-3.5 px-4">ID Pesanan</th>
                  <th className="py-3.5 px-4">Pelanggan</th>
                  <th className="py-3.5 px-4">Toko Cabang</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4 text-right">Total Bayar</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedOrder(order)}
                    className="hover:bg-emerald-50/60 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-gray-900 group-hover:text-emerald-700">
                      #{order.id.slice(0, 8)}...
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-gray-800">{order.user?.name || 'Pelanggan Anonim'}</div>
                      <div className="text-xs text-gray-400">{order.user?.email || '-'}</div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-gray-600">
                      {order.store?.name || 'Global'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-gray-500 whitespace-nowrap">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-emerald-600">
                      {formatRupiah(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {getStatusBadge(order.status)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOrder(order);
                        }}
                        className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-100 rounded-lg transition-all"
                        title="Lihat Rincian"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL DETAIL PESANAN */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100">
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-slate-50 sticky top-0 z-10">
              <div>
                <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Rincian Nota Transaksi</span>
                <h3 className="text-lg font-bold text-gray-900 font-mono">#{selectedOrder.id}</h3>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 rounded-full transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 text-sm">
              {/* Status & Store Banner */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
                <div>
                  <div className="text-xs text-gray-500">Status Pesanan:</div>
                  <div className="mt-1">{getStatusBadge(selectedOrder.status)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">Toko Cabang:</div>
                  <div className="font-semibold text-gray-800">{selectedOrder.store?.name || 'Cabang FreshMart'}</div>
                </div>
              </div>

              {/* Customer & Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
                  <div className="flex items-center gap-2 font-bold text-gray-700">
                    <User className="w-4 h-4 text-emerald-600" /> Data Pemesan
                  </div>
                  <div className="text-xs space-y-1 text-gray-600">
                    <div><span className="font-medium">Nama:</span> {selectedOrder.user?.name || '-'}</div>
                    <div><span className="font-medium">Email:</span> {selectedOrder.user?.email || '-'}</div>
                    <div><span className="font-medium">Tanggal:</span> {formatDate(selectedOrder.createdAt)}</div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
                  <div className="flex items-center gap-2 font-bold text-gray-700">
                    <Truck className="w-4 h-4 text-emerald-600" /> Logistik & Pengiriman
                  </div>
                  <div className="text-xs space-y-1 text-gray-600">
                    <div><span className="font-medium">Kurir:</span> {selectedOrder.shipping?.courier || '-'} ({selectedOrder.shipping?.service || '-'})</div>
                    <div><span className="font-medium">No. Resi:</span> {selectedOrder.shipping?.resi || 'Belum terbit'}</div>
                    <div><span className="font-medium">Biaya Kirim:</span> {formatRupiah(selectedOrder.shipping?.shippingCost || 0)}</div>
                  </div>
                </div>
              </div>

              {/* Alamat Tujuan */}
              {selectedOrder.address && (
                <div className="p-4 bg-gray-50 rounded-xl space-y-1 border border-gray-100">
                  <div className="flex items-center gap-2 font-bold text-gray-700 mb-1">
                    <MapPin className="w-4 h-4 text-emerald-600" /> Alamat Tujuan
                  </div>
                  <div className="text-xs text-gray-600">
                    <span className="font-semibold">{selectedOrder.address.recipientName}</span> ({selectedOrder.address.phoneNumber})
                  </div>
                  <div className="text-xs text-gray-500">
                    {selectedOrder.address.addressLine}, {selectedOrder.address.city}, {selectedOrder.address.province} {selectedOrder.address.postalCode}
                  </div>
                </div>
              )}

              {/* Rincian Produk */}
              <div className="space-y-3">
                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-emerald-600" /> Rincian Produk
                </h4>
                <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item) => (
                      <div key={item.id} className="p-3.5 flex justify-between items-center text-xs">
                        <div>
                          <div className="font-semibold text-gray-800">{item.productName}</div>
                          <div className="text-gray-400">{item.quantity} x {formatRupiah(item.priceSnapshot)}</div>
                        </div>
                        <div className="font-bold text-gray-700">{formatRupiah(item.subtotal)}</div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-xs text-center text-gray-400">Tidak ada daftar item rincian</div>
                  )}
                </div>
              </div>

              {/* Ringkasan Total */}
              <div className="p-4 bg-slate-900 text-white rounded-xl flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs">
                  <CreditCard className="w-4 h-4 text-emerald-400" />
                  <span>Total Transaksi</span>
                </div>
                <div className="text-lg font-bold text-emerald-400">
                  {formatRupiah(selectedOrder.totalAmount)}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold rounded-lg transition-all"
              >
                Tutup Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}