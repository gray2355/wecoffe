import { ArrowRight, History } from 'lucide-react';

const FIELD_LABELS = {
  name: 'Nama',
  price: 'Harga produk',
  description: 'Deskripsi',
  category_id: 'Kategori',
  image: 'Gambar produk',
  is_available: 'Ketersediaan',
  recommendation_tags: 'Tag rekomendasi',
  status: 'Status pesanan',
  payment_status: 'Status pembayaran',
  order_number: 'Nomor pesanan',
  queue_code: 'Nomor antrean',
  role_id: 'ID role pengguna',
  email: 'Email',
  total: 'Total pesanan',
  password_changed: 'Password diubah',
};
const STATUS_LABELS = {
  pending_payment: 'Menunggu pembayaran',
  paid: 'Sudah dibayar',
  preparing: 'Sedang diproses',
  ready: 'Siap diambil',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
  pending: 'Menunggu verifikasi',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
};

function formatValue(field, value) {
  if (field === 'status' || field === 'payment_status') {
    return STATUS_LABELS[value] ?? String(value);
  }

  if (field === 'password_changed') {
    return value ? 'Diubah' : 'Belum diubah';
  }
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (field === 'price' && Number.isFinite(Number(value))) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(value));
  }

  if (field === 'is_available') {
    return [true, 1, '1', 'true'].includes(value) ? 'Tersedia' : 'Tidak tersedia';
  }

  if (typeof value === 'boolean') {
    return value ? 'Ya' : 'Tidak';
  }

  if (Array.isArray(value)) {
    return value.join(', ');
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

export default function ActivityChanges({ oldValues, newValues }) {
  const before = oldValues ?? {};
  const after = newValues ?? {};

  const changedFields = [...new Set([...Object.keys(before), ...Object.keys(after)])];

  if (changedFields.length === 0) {
    return <span className="text-sm text-gray-400">Tidak ada detail perubahan</span>;
  }

  return (
    <details className="min-w-[280px] rounded-xl border border-[#e7d9c8] bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl bg-[#f5eee4] px-4 py-3 text-sm font-semibold text-[#795132]">
        <History size={16} />
        Lihat perubahan
        <span className="ml-auto rounded-full bg-white px-2 py-1 text-xs">
          {changedFields.length}
        </span>
      </summary>

      <div className="space-y-4 p-4">
        {changedFields.map((field) => (
          <div key={field}>
            <p className="mb-2 text-sm font-semibold text-[#493323]">
              {FIELD_LABELS[field] ?? field.replace(/_/g, ' ')}
            </p>

            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1 rounded-lg border border-red-100 bg-red-50 p-3">
                <p className="mb-1 text-xs font-medium text-red-500">Sebelum</p>

                <p className="break-all text-sm font-semibold text-red-700">
                  {formatValue(field, before[field])}
                </p>
              </div>

              <ArrowRight size={18} className="shrink-0 text-[#a67c52]" />

              <div className="min-w-0 flex-1 rounded-lg border border-green-100 bg-green-50 p-3">
                <p className="mb-1 text-xs font-medium text-green-600">Sesudah</p>

                <p className="break-all text-sm font-semibold text-green-700">
                  {formatValue(field, after[field])}
                </p>
              </div>
            </div>

            {field === 'price' &&
              before[field] != null &&
              after[field] != null &&
              Number.isFinite(Number(before[field])) &&
              Number.isFinite(Number(after[field])) && (
                <p className="mt-2 text-xs text-gray-500">
                  Selisih harga:{' '}
                  {formatValue(
                    'price',
                    Math.abs(Number(after[field]) - Number(before[field])),
                  )}
                </p>
              )}
          </div>
        ))}
      </div>
    </details>
  );
}
