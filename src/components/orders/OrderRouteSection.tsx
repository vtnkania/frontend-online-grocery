import React from 'react';
import { Store, MapPin } from 'lucide-react';

export interface OrderRouteAddress {
  receiver?: string | null;
  recipientName?: string | null;
  receiverName?: string | null;
  name?: string | null;
  phone?: string | null;
  phoneNumber?: string | null;
  address?: string | null;
  street?: string | null;
  detail?: string | null;
  district?: string | null;
  city?: string | null;
  province?: string | null;
}

export interface OrderRouteStore {
  name?: string | null;
  city?: string | null;
  address?: string | null;
}

export interface OrderRouteData {
  user?: {
    name?: string | null;
    phone?: string | null;
  } | null;
  store?: OrderRouteStore | null;
  address?: OrderRouteAddress | null;
  shipping?: {
    originStore?: OrderRouteStore | null;
    destinationAddress?: OrderRouteAddress | null;
  } | null;
}

interface OrderRouteSectionProps {
  order: OrderRouteData;
}

export const OrderRouteSection: React.FC<OrderRouteSectionProps> = ({ order }) => {
  const originStore = order.store || order.shipping?.originStore;
  const rawAddr = order.address || order.shipping?.destinationAddress;

  const recipientName =
    rawAddr?.receiver ||
    rawAddr?.recipientName ||
    rawAddr?.receiverName ||
    rawAddr?.name ||
    order.user?.name ||
    'Pembeli';

  const recipientPhone = rawAddr?.phone || rawAddr?.phoneNumber || order.user?.phone || '';

  const streetDetail = rawAddr?.address || rawAddr?.street || rawAddr?.detail || '';
  const districtDetail = rawAddr?.district || '';
  const cityDetail = rawAddr?.city || '';
  const provinceDetail = rawAddr?.province || '';

  const fullAddress = [streetDetail, districtDetail, cityDetail, provinceDetail]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="bg-slate-50 p-3.5 rounded-xl border border-gray-200 space-y-3 text-xs">
      <div className="flex items-start gap-2.5 border-b border-gray-200/80 pb-2.5">
        <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg shrink-0 mt-0.5">
          <Store className="size-3.5" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Dikirim Dari Cabang</p>
          <p className="font-bold text-slate-900">{originStore?.name || 'Toko Cabang'}</p>
          <p className="text-gray-500 text-[11px] mt-0.5">
            {originStore?.address || originStore?.city || '-'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2.5">
        <div className="p-1.5 bg-red-100 text-red-600 rounded-lg shrink-0 mt-0.5">
          <MapPin className="size-3.5" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Alamat Tujuan Pengiriman</p>
          <p className="font-bold text-slate-900">
            {recipientName} {recipientPhone && <span className="text-gray-600 font-normal ml-1">({recipientPhone})</span>}
          </p>
          <p className="text-gray-500 text-[11px] mt-0.5 leading-relaxed">
            {fullAddress || 'Alamat Utama Pembeli'}
          </p>
        </div>
      </div>
    </div>
  );
};