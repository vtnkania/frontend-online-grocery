import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api } from '@/lib/axios';
import { fetchAdminOrdersApi, type AdminOrderSummary } from '@/services/admin/order-admin.service';

export interface StoreOption {
  id: string;
  name: string;
}

export function useAdminOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<AdminOrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState<string>('Memuat Toko...');
  const [adminTab, setAdminTab] = useState<string>('Antrean Baru');

  // State Dropdown Super Admin
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string>('ALL');

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  // 1. Fetch Daftar Toko untuk Dropdown Super Admin
  useEffect(() => {
    if (isSuperAdmin) {
      api
        .get('/stores')
        .then((res) => {
          const list = res.data?.data || res.data || [];
          setStores(list);
        })
        .catch((err) => console.error('Gagal mengambil daftar toko:', err));
    }
  }, [isSuperAdmin]);

  // 2. Fetch Order Berdasarkan Toko yang Dipilih
  const loadAdminOrders = useCallback(async () => {
    try {
      setLoading(true);

      let storeIdToFetch: string | null = null;
      let currentStoreLabel = 'Semua Cabang Toko';

      if (isSuperAdmin) {
        if (selectedStoreId && selectedStoreId !== 'ALL') {
          storeIdToFetch = selectedStoreId;
          const found = stores.find((s) => s.id === selectedStoreId);
          if (found) currentStoreLabel = found.name;
        } else {
          storeIdToFetch = null; // Mode Global
          currentStoreLabel = 'Semua Cabang Toko';
        }
      } else {
        // Toko milik Store Admin biasa
        const profileRes = await api.get('/auth/me');
        const currentUser = profileRes.data?.data || profileRes.data || user;

        if (currentUser?.storeAdmins && currentUser.storeAdmins.length > 0) {
          storeIdToFetch = currentUser.storeAdmins[0].storeId;
          currentStoreLabel = currentUser.storeAdmins[0].store?.name || 'Cabang Store';
        } else {
          currentStoreLabel = 'Cabang Tidak Terdeteksi';
        }
      }

      setStoreName(currentStoreLabel);

      // Panggil API dengan parameter bersih
      const data = await fetchAdminOrdersApi(storeIdToFetch);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Gagal memuat antrean pesanan admin:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [user, isSuperAdmin, selectedStoreId, stores]);

  useEffect(() => {
    let isMounted = true;
    const run = async () => {
      await Promise.resolve();
      if (isMounted) {
        loadAdminOrders();
      }
    };
    run();

    return () => {
      isMounted = false;
    };
  }, [loadAdminOrders]);

  const filteredOrders = orders.filter((order) => {
    if (adminTab === 'Antrean Baru') {
      return ['PROCESSING', 'WAITING_PAYMENT', 'WAITING_CONFIRMATION'].includes(order.status);
    }
    if (adminTab === 'Sedang Dikemas') return order.status === 'PREPARING';
    if (adminTab === 'Siap Kirim') return order.status === 'READY_TO_SHIP';
    if (adminTab === 'Dikirim Kurir') return order.status === 'SHIPPED';
    if (adminTab === 'Selesai Diterima') return order.status === 'DELIVERED';
    if (adminTab === 'Dibatalkan') return order.status === 'CANCELLED';
    return false;
  });

  return {
    orders,
    filteredOrders,
    loading,
    storeName,
    adminTab,
    setAdminTab,
    stores,
    selectedStoreId,
    setSelectedStoreId,
    isSuperAdmin,
  };
}