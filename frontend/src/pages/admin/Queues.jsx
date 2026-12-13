import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Coffee, Clock3, X, LoaderCircle } from 'lucide-react';
import apiClient, { getData } from '../../utils/apiClient';

// ========================================
// HELPER FUNCTIONS
// ========================================

const formatQueueCode = (code) => {
  if (!code) return '-';

  const value = String(code).trim().toUpperCase();

  if (/^[A-Z]\d+$/.test(value)) {
    return `${value[0]}-${value.slice(1)}`;
  }

  return value;
};

const getQueueNumber = (code) => {
  const match = String(code || '').match(/\d+/);
  return match ? Number(match[0]) : 999999;
};

const formatTime = (date) => {
  if (!date) return '-';

  return new Date(date).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const sortByQueue = (a, b) => {
  const numberA = getQueueNumber(a.queue_code);
  const numberB = getQueueNumber(b.queue_code);

  if (numberA !== numberB) return numberA - numberB;

  return new Date(a.created_at) - new Date(b.created_at);
};

const WAITING_STATUSES = ['paid'];

// ========================================
// QUEUE PAGE
// ========================================

export default function Queues() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState(null);
  const [updating, setUpdating] = useState(false);

  // ========================================
  // FETCH ORDERS FROM DATABASE
  // ========================================

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      let allOrders = [];
      let currentPage = 1;
      let lastPage = 1;

      do {
        const response = await apiClient.get('/admin/orders', {
          params: { page: currentPage },
        });

        const pageData = getData(response);

        allOrders = [...allOrders, ...(Array.isArray(pageData) ? pageData : [])];

        lastPage = response.data?.meta?.last_page || 1;
        currentPage += 1;
      } while (currentPage <= lastPage);

      setOrders(allOrders);
    } catch (err) {
      console.error('Gagal mengambil antrean:', err);

      setError(
        err.response?.data?.message || err.message || 'Gagal mengambil data antrean.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ========================================
  // FILTER QUEUE ORDERS
  // ========================================

  const queueOrders = useMemo(() => {
    return orders
      .filter((order) => [...WAITING_STATUSES, 'preparing'].includes(order.status))
      .filter((order) => order.queue_code)
      .sort(sortByQueue);
  }, [orders]);

  // ========================================
  // CURRENT QUEUE
  // ========================================

  const currentQueue = useMemo(() => {
    return queueOrders.find((order) => order.status === 'preparing') || null;
  }, [queueOrders]);

  // ========================================
  // WAITING QUEUE
  // ========================================

  const waitingOrders = useMemo(() => {
    return queueOrders
      .filter((order) => WAITING_STATUSES.includes(order.status))
      .sort(sortByQueue);
  }, [queueOrders]);

  const nextQueue = waitingOrders[0] || null;

  // ========================================
  // DISPLAY QUEUE
  // ========================================

  const displayOrders = useMemo(() => {
    return [...queueOrders].sort((a, b) => {
      if (a.status === 'preparing' && b.status !== 'preparing') {
        return -1;
      }

      if (a.status !== 'preparing' && b.status === 'preparing') {
        return 1;
      }

      return sortByQueue(a, b);
    });
  }, [queueOrders]);

  // ========================================
  // REQUEST STATUS UPDATE
  // ========================================

  const updateStatus = (order, newStatus) => {
    setError('');
    setPendingAction({ order, newStatus });
  };

  // ========================================
  // CONFIRM STATUS UPDATE
  // ========================================

  const confirmUpdateStatus = async () => {
    if (!pendingAction) return;

    const { order, newStatus } = pendingAction;

    try {
      setUpdating(true);
      setError('');

      await apiClient.patch(`/admin/orders/${order.id}/status`, {
        status: newStatus,
        description:
          newStatus === 'preparing'
            ? 'Pesanan mulai diproses oleh barista.'
            : 'Pesanan telah selesai dibuat dan diserahkan kepada pelanggan.',
      });

      setPendingAction(null);

      // Ambil ulang data terbaru dari database.
      await fetchOrders();
    } catch (err) {
      console.error('Gagal memperbarui status:', err);

      setError(
        err.response?.data?.message || err.message || 'Gagal memperbarui status antrean.',
      );

      setPendingAction(null);
    } finally {
      setUpdating(false);
    }
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#493323]">Manajemen Antrean</h1>

          <p className="mt-1 text-sm text-[#8B7765]">
            Kelola nomor antrean pesanan pelanggan.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#E8DCCF] bg-white px-4 py-2.5 text-sm font-semibold text-[#75451f] transition hover:bg-[#F8F0E6] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Perbarui
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* CONFIRMATION MODAL */}

      {pendingAction && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-[#24170F]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !updating) {
              setPendingAction(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="queue-confirm-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E8DDCF] bg-[#FFFCF8] shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
                  <Coffee size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    id="queue-confirm-title"
                    className="text-lg font-extrabold text-[#302016]"
                  >
                    Konfirmasi Status Antrean
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[#8B7B6E]">
                    Pastikan perubahan status pesanan sudah benar.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={updating}
                  onClick={() => setPendingAction(null)}
                  aria-label="Tutup"
                  className="rounded-lg p-2 text-[#8B7B6E] transition hover:bg-[#F0E5D8] hover:text-[#493323] disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-[#E8DDCF] bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A18D7B]">
                  Nomor Antrean
                </p>

                <p className="mt-1 text-2xl font-extrabold tracking-wide text-[#493323]">
                  {formatQueueCode(pendingAction.order.queue_code)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#F0E8DF] pt-3">
                  <span className="text-sm text-[#8B7B6E]">Status baru:</span>

                  <span className="rounded-full bg-[#F8EBD9] px-3 py-1 text-xs font-bold text-[#75451F]">
                    {pendingAction.newStatus === 'completed'
                      ? 'Selesai'
                      : 'Sedang Diproses'}
                  </span>
                </div>

                <p className="mt-2 text-sm font-semibold text-[#493323]">
                  {pendingAction.order.customer_name}
                </p>
              </div>

              <p className="mt-4 text-xs leading-5 text-[#8B7B6E]">
                Apakah kamu yakin ingin mengubah status antrean ini?
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#EADFD1] bg-[#FBF5ED] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={updating}
                onClick={() => setPendingAction(null)}
                className="rounded-xl border border-[#D8C6B3] px-5 py-2.5 text-sm font-bold text-[#75451F] transition hover:bg-[#F5EBDD] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={updating}
                onClick={confirmUpdateStatus}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#75451F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5F381D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updating ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Memperbarui...
                  </>
                ) : (
                  'Ya, Ubah Status'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOADING */}

      {loading ? (
        <div className="rounded-2xl border border-[#E8DCCF] bg-white p-12 text-center text-sm text-[#8B7765]">
          Memuat data antrean...
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-5">
          {/* LEFT PANEL */}

          <div className="space-y-5 lg:col-span-2">
            {/* CURRENT QUEUE */}

            <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <div className="rounded-lg bg-[#F3E9DE] p-2">
                  <Coffee size={19} className="text-[#75451f]" />
                </div>

                <h2 className="font-bold text-[#493323]">Antrean Saat Ini</h2>
              </div>

              <div className="flex min-h-[185px] flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#75451f] to-[#493323] px-4 py-7 text-center text-white shadow-inner">
                {currentQueue ? (
                  <>
                    <p className="text-sm font-medium text-[#F0D9C0]">NOMOR ANTREAN</p>

                    <h3 className="mt-2 text-5xl font-extrabold tracking-wide sm:text-6xl">
                      {formatQueueCode(currentQueue.queue_code)}
                    </h3>

                    <span className="mt-4 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold text-white">
                      Sedang Diproses
                    </span>

                    <p className="mt-3 text-sm text-[#F0D9C0]">
                      {currentQueue.customer_name}
                    </p>
                  </>
                ) : (
                  <>
                    <Coffee size={38} className="mb-3 text-[#E6C9A8]" />

                    <h3 className="text-lg font-bold">Belum Ada Antrean</h3>

                    <p className="mt-2 text-sm text-[#F0D9C0]">
                      Belum ada pesanan yang sedang diproses.
                    </p>
                  </>
                )}
              </div>

              {/* NEXT QUEUE */}

              <div className="mt-5 rounded-xl bg-[#FAF7F2] px-4 py-5 text-center">
                <p className="text-sm font-semibold text-[#8B7765]">Nomor Selanjutnya</p>

                <h3 className="mt-2 text-3xl font-extrabold text-[#493323]">
                  {nextQueue ? formatQueueCode(nextQueue.queue_code) : '-'}
                </h3>

                {nextQueue ? (
                  <p className="mt-1 text-xs text-[#8B7765]">{nextQueue.customer_name}</p>
                ) : (
                  <p className="mt-1 text-xs text-[#8B7765]">
                    Tidak ada antrean berikutnya
                  </p>
                )}
              </div>
            </div>

            {/* SUMMARY */}

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E8DCCF] bg-white p-4">
                <p className="text-xs text-[#8B7765]">Sedang Diproses</p>

                <p className="mt-2 text-2xl font-bold text-[#75451f]">
                  {queueOrders.filter((order) => order.status === 'preparing').length}
                </p>
              </div>

              <div className="rounded-xl border border-[#E8DCCF] bg-white p-4">
                <p className="text-xs text-[#8B7765]">Menunggu</p>

                <p className="mt-2 text-2xl font-bold text-[#75451f]">
                  {waitingOrders.length}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: QUEUE LIST */}

          <div className="overflow-hidden rounded-2xl border border-[#E8DCCF] bg-white shadow-sm lg:col-span-3">
            <div className="border-b border-[#EEE5DC] p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-[#493323]">Daftar Antrean</h2>

                  <p className="mt-1 text-xs text-[#8B7765]">
                    Nomor antrean pesanan pelanggan.
                  </p>
                </div>

                <span className="rounded-full bg-[#F3E9DE] px-3 py-1 text-xs font-semibold text-[#75451f]">
                  {displayOrders.length} Antrean
                </span>
              </div>
            </div>

            {displayOrders.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center p-8 text-center">
                <div className="rounded-full bg-[#F3E9DE] p-4">
                  <Clock3 size={28} className="text-[#94653E]" />
                </div>

                <h3 className="mt-4 font-semibold text-[#493323]">Belum Ada Antrean</h3>

                <p className="mt-1 text-sm text-[#8B7765]">
                  Pesanan Customer akan muncul di sini setelah dibuat.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F8F3E9] text-xs text-[#6F5B4B]">
                    <tr>
                      <th className="px-4 py-4 font-semibold">No</th>

                      <th className="px-4 py-4 font-semibold">Nomor</th>

                      <th className="px-4 py-4 font-semibold">Pelanggan</th>

                      <th className="px-4 py-4 font-semibold">Waktu</th>

                      <th className="px-4 py-4 font-semibold">Status</th>

                      <th className="px-4 py-4 font-semibold">Aksi</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0E8DF]">
                    {displayOrders.map((order, index) => (
                      <tr key={order.id} className="transition hover:bg-[#FFFCF8]">
                        <td className="px-4 py-4 text-[#8B7765]">{index + 1}</td>

                        <td className="whitespace-nowrap px-4 py-4 font-bold text-[#493323]">
                          {formatQueueCode(order.queue_code)}
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-semibold text-[#493323]">
                            {order.customer_name}
                          </p>

                          <p className="mt-1 text-xs text-[#8B7765]">
                            {order.customer_phone || '-'}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-[#6F5B4B]">
                          {formatTime(order.created_at)}
                        </td>

                        <td className="px-4 py-4">
                          {order.status === 'preparing' ? (
                            <span className="whitespace-nowrap rounded-full bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700">
                              Diproses
                            </span>
                          ) : (
                            <span className="whitespace-nowrap rounded-full bg-yellow-100 px-3 py-1.5 text-xs font-semibold text-yellow-700">
                              Menunggu
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          {WAITING_STATUSES.includes(order.status) && (
                            <button
                              type="button"
                              onClick={() => updateStatus(order, 'preparing')}
                              className="rounded-lg bg-[#75451f] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#563A29]"
                            >
                              Proses
                            </button>
                          )}

                          {order.status === 'preparing' && (
                            <button
                              type="button"
                              onClick={() => updateStatus(order, 'completed')}
                              className="rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-800"
                            >
                              Selesai
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-[#EEE5DC] bg-[#FFFCF8] px-5 py-3">
              <p className="text-xs text-[#8B7765]">
                Daftar menampilkan pesanan yang menunggu dan sedang diproses. Pesanan yang
                selesai otomatis keluar dari antrean.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
