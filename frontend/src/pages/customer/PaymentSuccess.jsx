import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import CustomerHeader from '../../components/customer/CustomerHeader';
import apiClient, { getData } from '../../utils/apiClient';
export default function PaymentSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const number = location.state?.order?.order_number;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!number) return;
    let active = true;
    const load = async () => {
      try {
        const res = await apiClient.get(`/orders/${encodeURIComponent(number)}`);
        if (active) {
          setOrder(getData(res));
          setError('');
        }
      } catch (e) {
        if (active) setError(e.message);
      }
    };
    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [number]);
  const verified = order?.payment?.payment_status === 'verified';
  const rejected = order?.payment?.payment_status === 'rejected';
  const cancelled = order?.status === 'cancelled';
  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />
      <main className="mx-auto max-w-lg p-6">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm text-[#493323]">
          <h1 className="text-2xl font-bold">
            {!number
              ? 'Pesanan tidak ditemukan'
              : cancelled
                ? 'Pesanan dibatalkan'
                : verified
                  ? 'Pembayaran Berhasil!'
                  : rejected
                    ? 'Pembayaran Ditolak'
                    : order
                      ? 'Menunggu Verifikasi'
                      : 'Memeriksa status pembayaran...'}
          </h1>
          {error && <p className="mt-3 text-red-600">{error}</p>}
          {order && (
            <>
              <p className="mt-3">{order.order_number}</p>
              <p className="mt-2 font-bold">
                {Number(order.total).toLocaleString('id-ID', {
                  style: 'currency',
                  currency: 'IDR',
                })}
              </p>
              <p className="mt-4 text-sm">
                {cancelled
                  ? 'Pesanan tidak dapat dilanjutkan.'
                  : verified
                    ? 'Pembayaran telah diverifikasi admin.'
                    : rejected
                      ? 'Silakan periksa pembayaran dan kirim ulang bukti.'
                      : 'Bukti pembayaran sedang diperiksa admin. Status diperbarui otomatis.'}
              </p>
              {verified && !cancelled && (
                <div className="mt-5 rounded-xl bg-[#f5eee5] p-4">
                  Nomor antrean{' '}
                  <p className="text-3xl font-bold">{order.queue_code || '-'}</p>
                </div>
              )}
            </>
          )}
          <button
            className="mt-6 w-full rounded-xl bg-[#684326] p-3 text-white"
            onClick={() => navigate('/pesanan')}
          >
            Lihat Pesanan Saya
          </button>
        </div>
      </main>
    </div>
  );
}
