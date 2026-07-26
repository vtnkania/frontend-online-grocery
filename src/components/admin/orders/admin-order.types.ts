export interface AdminOrderItem {
  id: string;
  quantity: number;
  priceSnapshot: string;
  product: { name: string };
}

export interface RawAddress {
  receiver?: string;
  name?: string;
  recipientName?: string;
  receiverName?: string;
  contactName?: string;
  receivedBy?: string;
  phone?: string;
  phoneNumber?: string;
  address?: string;
  street?: string;
  detail?: string;
  district?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  postcode?: string;
}

export interface UserProfile {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface AdminOrderDetail {
  id: string;
  status: 'WAITING_PAYMENT' | 'PROCESSING' | 'PREPARING' | 'READY_TO_SHIP' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  subtotal: number;
  shippingCost: number;
  totalAmount: number;
  courierCompany: string;
  courierName: string;
  user?: UserProfile;
  store?: { name?: string; city?: string; address?: string };
  address?: RawAddress;
  shipping?: {
    originStore?: { name?: string; city?: string; address?: string };
    destinationAddress?: RawAddress;
  };
  items: AdminOrderItem[];
}