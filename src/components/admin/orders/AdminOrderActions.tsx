import React from 'react';
import { Package, CheckCircle, Truck, Ban, AlertTriangle } from 'lucide-react';
import { AdminOrderDetail } from './admin-order.types';

interface ActionsProps {
  status: AdminOrderDetail['status'];
  actionLoading: boolean;
  onUpdateStatus: (endpoint: string, confirmMessage: string) => void;
}

export default function AdminOrderActions({ status, actionLoading, onUpdateStatus }: ActionsProps) {
  return (
    <div className="pt-2 space-y-2">
      {status === 'WAITING_PAYMENT' && (
        <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-center font-bold flex items-center justify-center gap-1.5">
          <AlertTriangle className="size-4 text-amber-600" />
          Pesanan belum dibayar oleh pembeli. Menunggu konfirmasi pembayaran sistem.
        </div>
      )}

      {status === 'PROCESSING' && (
        <button
          disabled={actionLoading}
          onClick={() => onUpdateStatus('prepare', 'Apakah barang belanjaan ini siap dipindahkan ke meja pengemasan?')}
          className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition shadow-md flex items-center justify-center gap-1.5"
        >
          <Package className="size-4" /> Mulai Kemas Paket (Ubah ke PREPARING)
        </button>
      )}

      {status === 'PREPARING' && (
        <button
          disabled={actionLoading}
          onClick={() => onUpdateStatus('ready-to-ship', 'Apakah packing sudah rapi dan sistem bisa mulai memanggil kurir ojol?')}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-md flex items-center justify-center gap-1.5"
        >
          <CheckCircle className="size-4" /> Selesai Dikemas - Menunggu Kurir (Ubah ke READY_TO_SHIP)
        </button>
      )}

      {status === 'READY_TO_SHIP' && (
        <button
          disabled={actionLoading}
          onClick={() => onUpdateStatus('ship', 'Apakah paket belanjaan resmi diserahkan ke kurir?')}
          className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl transition shadow-md flex items-center justify-center gap-1.5"
        >
          <Truck className="size-4" /> Serahkan ke Kurir (Ubah ke SHIPPED)
        </button>
      )}

      {(status === 'PROCESSING' || status === 'PREPARING') && (
        <button
          disabled={actionLoading}
          onClick={() => onUpdateStatus('cancel', '🔴 PERINGATAN: Apakah Anda yakin ingin membatalkan pesanan ini?')}
          className="w-full py-2.5 border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-xl transition flex items-center justify-center gap-1.5"
        >
          <Ban className="size-3.5" /> Batalkan Pesanan (Proses Refund Manual)
        </button>
      )}

      {(status === 'SHIPPED' || status === 'DELIVERED' || status === 'CANCELLED') && (
        <div className="p-3 bg-gray-50 border border-gray-200 text-gray-500 rounded-xl text-center font-bold flex items-center justify-center gap-1">
          <AlertTriangle className="size-4 text-gray-400" /> Alur kerja lembar aksi ini telah selesai diarsip.
        </div>
      )}
    </div>
  );
}