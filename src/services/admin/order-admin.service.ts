import { api } from '@/lib/axios';

export interface AdminOrderItem {
  id: string;
  productName: string;
  quantity: number;
  priceSnapshot: number;
  subtotal: number;
}

export interface AdminOrderShipping {
  id?: string;
  courier?: string;
  service?: string;
  shippingCost?: number;
  resi?: string | null;
}

export interface AdminOrderPayment {
  id?: string;
  method?: string;
  status?: string;
  paidAt?: string | null;
}

export interface AdminOrderAddress {
  id?: string;
  addressLine?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  recipientName?: string;
  phoneNumber?: string;
}

export interface AdminOrderSummary {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  storeId?: string;
  store?: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    name: string;
    email: string;
  };
  items?: AdminOrderItem[];
  shipping?: AdminOrderShipping | null;
  payment?: AdminOrderPayment | null;
  address?: AdminOrderAddress | null;
}

export interface AdminOrdersFilterParams {
  storeId?: string | null;
  status?: string;
  startDate?: string;
  endDate?: string;
}

// 📌 1. Fungsi Tab Antrean Order Biasa (Ditambahkan flag isAdmin: 'true')
export async function fetchAdminOrdersApi(storeId?: string | null): Promise<AdminOrderSummary[]> {
  const params: Record<string, string> = { isAdmin: 'true' };

  if (
    storeId &&
    storeId !== 'ALL' &&
    storeId !== 'null' &&
    storeId !== 'undefined' &&
    storeId.trim() !== ''
  ) {
    params.storeId = storeId;
  }

  const response = await api.get('/orders', { params });
  return response.data?.data || response.data || [];
}

// 📌 2. Fungsi Halaman Filter Orders
export async function fetchAdminFilterOrdersApi(
  params: AdminOrdersFilterParams
): Promise<AdminOrderSummary[]> {
  const queryParams = new URLSearchParams();

  if (
    params.storeId &&
    params.storeId !== 'ALL' &&
    params.storeId !== 'null' &&
    params.storeId !== 'undefined' &&
    params.storeId.trim() !== ''
  ) {
    queryParams.append('storeId', params.storeId);
  }
  if (params.status && params.status !== 'ALL') {
    queryParams.append('status', params.status);
  }
  if (params.startDate) {
    queryParams.append('startDate', params.startDate);
  }
  if (params.endDate) {
    queryParams.append('endDate', params.endDate);
  }

  queryParams.append('isAdmin', 'true');

  const response = await api.get(`/orders?${queryParams.toString()}`);
  return response.data?.data || response.data || [];
}