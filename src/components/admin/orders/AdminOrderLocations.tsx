import React from 'react';
import { Store, MapPin } from 'lucide-react';
import { AdminOrderDetail } from './admin-order.types';

const resolveRecipientName = (order: AdminOrderDetail) => {
  const addr = order.address || order.shipping?.destinationAddress;
  return (
    addr?.receiver || addr?.recipientName || addr?.receiverName ||
    addr?.contactName || addr?.name || order.user?.name || 'Pembeli'
  );
};

const resolveFullAddress = (order: AdminOrderDetail) => {
  const addr = order.address || order.shipping?.destinationAddress;
  const street = addr?.address || addr?.street || addr?.detail || '';
  const postalCode = addr?.postalCode || addr?.postcode;
  const postalStr = postalCode ? `Kode Pos ${postalCode}` : '';

  return [street, addr?.district || '', addr?.city || '', addr?.province || '', postalStr]
    .filter(Boolean)
    .join(', ');
};

export default function AdminOrderLocations({ order }: { order: AdminOrderDetail }) {
  const originStore = order.store || order.shipping?.originStore;
  const rawAddr = order.address || order.shipping?.destinationAddress;
  const recipientName = resolveRecipientName(order);
  const recipientPhone = rawAddr?.phone || rawAddr?.phoneNumber || order.user?.phone || '-';
  const fullAddress = resolveFullAddress(order);

  return (
    <div className="bg-slate-50 p-3.5 rounded-xl border border-gray-200 space-y-3">
      <div className="flex items-start gap-2.5 border-b border-gray-200/80 pb-2.5">
        <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg shrink-0 mt-0.5">
          <Store className="size-3.5" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Dikirim Dari Cabang</p>
          <p className="font-bold text-slate-900">{originStore?.name || 'Toko Cabang'}</p>
          <p className="text-gray-500 text-[11px] mt-0.5">{originStore?.address || originStore?.city || '-'}</p>
        </div>
      </div>

      <div className="flex items-start gap-2.5">
        <div className="p-1.5 bg-red-100 text-red-600 rounded-lg shrink-0 mt-0.5">
          <MapPin className="size-3.5" />
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Alamat Tujuan Penerima</p>
          <p className="font-bold text-slate-900 text-xs">
            {recipientName} {recipientPhone !== '-' && <span className="text-gray-600 font-normal ml-1">({recipientPhone})</span>}
          </p>
          <p className="text-gray-600 text-[11px] leading-relaxed mt-0.5">
            {fullAddress || 'Alamat Pengiriman'}
          </p>
        </div>
      </div>
    </div>
  );
}