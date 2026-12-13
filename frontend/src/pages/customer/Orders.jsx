import { useNavigate } from 'react-router-dom';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  LoaderCircle,
  ShoppingBag,
  Utensils,
  X,
  Trash2,
} from 'lucide-react';

import CustomerHeader from '../../components/customer/CustomerHeader';
import apiClient, { getData } from '../../utils/apiClient';

// ========================================
// CONSTANTS
// ========================================

const FALLBACK_IMAGE = 'https://placehold.co/100x100?text=WeCoffee';

const displayStatus = (order) =>
  order.status !== 'pending_payment'
    ? order.status
    : order.payment?.payment_status === 'rejected'
      ? 'payment_rejected'
      : order.payment?.proof_image
        ? 'payment_review'
        : 'pending_payment';
const STATUS_CONFIG = {
  payment_review: { label: 'Menunggu Verifikasi', color: 'bg-amber-100 text-amber-800' },
  payment_rejected: { label: 'Pembayaran Ditolak', color: 'bg-red-100 text-red-800' },
  pending_payment: {
    label: 'Menunggu Pembayaran',
    color: 'bg-blue-100 text-blue-800',
  },
  paid: {
    label: 'Pembayaran Berhasil',
    color: 'bg-blue-100 text-blue-800',
  },
  preparing: {
    label: 'Sedang Diproses',
    color: 'bg-orange-100 text-orange-800',
  },
  ready: {
    label: 'Siap Diambil',
    color: 'bg-purple-100 text-purple-800',
  },
  completed: {
    label: 'Selesai',
    color: 'bg-green-100 text-green-800',
  },
  cancelled: {
    label: 'Dibatalkan',
    color: 'bg-red-100 text-red-800',
  },
};

// ========================================
// HELPER FUNCTIONS
// ========================================

const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

const formatDate = (date) => {
  if (!date) return '-';

  return new Date(date).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// ========================================
// QUEUE CODE
// ========================================

const getQueueCode = (order) => {
  if (order?.payment?.payment_status !== 'verified') return '-';
  const rawQueue =
    order?.queue_code ??
    order?.queue?.queue_code ??
    order?.queue?.code ??
    order?.queue?.number ??
    order?.queue_number ??
    order?.queue?.queue_number;

  if (rawQueue === undefined || rawQueue === null || rawQueue === '') {
    return '-';
  }

  const value = String(rawQueue).trim().toUpperCase();

  const digits = value.match(/(\d+)$/);

  if (!digits) return value;

  const number = digits[1].padStart(3, '0');

  const orderType = String(order?.order_type || order?.order?.order_type || '')
    .toLowerCase()
    .replace(/-/g, '_');

  let prefix;

  if (orderType === 'dine_in') {
    prefix = 'A';
  } else if (orderType === 'takeaway') {
    prefix = 'B';
  } else {
    prefix = value.match(/^[A-Z]/)?.[0];
  }

  return prefix ? `${prefix}-${number}` : number;
};

// ========================================
// ORDER TYPE
// ========================================

const getOrderType = (type) => {
  const normalizedType = String(type || '')
    .toLowerCase()
    .replace(/-/g, '_');

  return normalizedType === 'dine_in' ? 'Dine-in' : 'Takeaway';
};

// ========================================
// STATUS
// ========================================

const getStatus = (status) => {
  return (
    STATUS_CONFIG[status] || {
      label: status || '-',
      color: 'bg-gray-100 text-gray-700',
    }
  );
};

// ========================================
// PRODUCT INFORMATION
// ========================================

const getOrderItems = (order) => {
  return Array.isArray(order.items) ? order.items : [];
};

const getProductName = (item) => {
  return item.product?.name || item.product_name || item.name || 'Produk';
};

const getProductImage = (item) => {
  const image =
    item.product?.image || item.product?.image_url || item.image || item.image_url;

  if (!image) return FALLBACK_IMAGE;

  if (image.startsWith('http') || image.startsWith('/')) {
    return image;
  }

  return `/storage/${image}`;
};

const getProductPrice = (item) => {
  return Number(item.price || item.product?.price || 0);
};

const getQuantity = (item) => {
  return Number(item.quantity) || 1;
};

// ========================================
// STATUS BADGE
// ========================================

function StatusBadge({ status }) {
  const config = getStatus(status);

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${config.color}`}
    >
      {config.label}
    </span>
  );
}

// ========================================
// ORDER CARD
// ========================================

function OrderCard({ order, onClick }) {
  const items = getOrderItems(order);

  const previewItems = items.slice(0, 2);

  const totalQuantity = items.reduce((total, item) => total + getQuantity(item), 0);

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-2xl border border-[#eee5db] bg-white p-4 text-left shadow-sm transition hover:border-[#c5a88a] hover:shadow-md"
    >
      {/* ORDER HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-extrabold text-[#493323]">{order.order_number}</h3>

          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#806b58]">
            <CalendarDays size={13} />
            {formatDate(order.created_at)}
          </p>
        </div>

        <StatusBadge status={displayStatus(order)} />
      </div>

      {/* PRODUCT INFORMATION */}

      <div className="mt-4 flex items-center gap-3">
        <div className="flex -space-x-3">
          {previewItems.map((item, index) => (
            <img
              key={item.id || `${order.id}-${index}`}
              src={getProductImage(item)}
              alt={getProductName(item)}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-14 w-14 rounded-xl border-2 border-white object-cover"
            />
          ))}
        </div>

        <div className="min-w-0 flex-1">
          {previewItems.map((item, index) => (
            <p
              key={item.id || `${order.id}-name-${index}`}
              className="truncate text-xs font-semibold text-[#493323]"
            >
              {getProductName(item)} x{getQuantity(item)}
            </p>
          ))}

          {items.length > 2 && (
            <p className="mt-1 text-[11px] text-[#806b58]">
              +{items.length - 2} produk lainnya
            </p>
          )}
        </div>

        <ChevronRight size={20} className="shrink-0 text-[#9b8067]" />
      </div>

      {/* ORDER FOOTER */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee5db] pt-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#806b58]">
          <span className="flex items-center gap-1.5">
            <Clock size={14} />
            {getQueueCode(order)}
          </span>

          <span className="flex items-center gap-1.5">
            <Utensils size={14} />
            {getOrderType(order.order_type)}
          </span>

          <span>{totalQuantity} item</span>
        </div>

        <div className="text-right">
          <p className="text-[10px] text-[#806b58]">Total</p>

          <p className="text-sm font-extrabold text-[#493323]">
            {formatPrice(order.total)}
          </p>
        </div>
      </div>
    </button>
  );
}

// ========================================
// ORDER DETAIL MODAL
// ========================================

function OrderDetailModal({ order, onClose }) {
  const navigate = useNavigate();
  if (!order) return null;

  const items = getOrderItems(order);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#fffaf3] shadow-2xl">
        {/* MODAL HEADER */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eee5db] bg-[#fffaf3] px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#493323]">Detail Pesanan</h2>

            <p className="mt-1 text-xs text-[#806b58]">{order.order_number}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pesanan"
            className="rounded-lg p-2 text-[#806b58] hover:bg-[#f3eadd]"
          >
            <X size={21} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* ORDER STATUS */}

          <div className="rounded-xl bg-[#f5eee5] p-4">
            <p className="mb-2 text-xs text-[#806b58]">Status Pesanan</p>

            <StatusBadge status={displayStatus(order)} />

            {order.status === 'pending_payment' &&
              (!order.payment?.proof_image ||
                order.payment?.payment_status === 'rejected') && (
                <button
                  className="mt-3 block rounded-lg bg-[#684326] px-4 py-2 text-white"
                  onClick={() => navigate('/pembayaran', { state: { order } })}
                >
                  {order.payment?.payment_status === 'rejected'
                    ? 'Kirim Ulang Bukti'
                    : 'Bayar Sekarang'}
                </button>
              )}
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-[#806b58]">Nomor Antrean</p>

                <p className="mt-1 text-xl font-extrabold text-[#493323]">
                  {getQueueCode(order)}
                </p>
              </div>

              <div>
                <p className="text-xs text-[#806b58]">Layanan</p>

                <p className="mt-1 text-sm font-bold text-[#493323]">
                  {getOrderType(order.order_type)}
                </p>
              </div>
            </div>
          </div>

          {/* ORDER INFORMATION */}

          <section className="rounded-xl border border-[#eee5db] bg-white p-4">
            <h3 className="mb-4 text-sm font-bold text-[#493323]">Informasi Pesanan</h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-[#806b58]">Nomor Pesanan</span>

                <span className="font-semibold text-[#493323]">{order.order_number}</span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-[#806b58]">Tanggal</span>

                <span className="text-right font-semibold text-[#493323]">
                  {formatDate(order.created_at)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-[#806b58]">Nama Pemesan</span>

                <span className="font-semibold text-[#493323]">
                  {order.customer_name}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-[#806b58]">No. HP</span>

                <span className="font-semibold text-[#493323]">
                  {order.customer_phone}
                </span>
              </div>
            </div>
          </section>

          {/* PRODUCT LIST */}

          <section className="rounded-xl border border-[#eee5db] bg-white p-4">
            <h3 className="mb-4 text-sm font-bold text-[#493323]">Rincian Produk</h3>

            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={item.id || index} className="flex items-center gap-3">
                  <img
                    src={getProductImage(item)}
                    alt={getProductName(item)}
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="h-14 w-14 rounded-xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#493323]">
                      {getProductName(item)}
                    </p>

                    <p className="mt-1 text-xs text-[#806b58]">
                      {getQuantity(item)} x {formatPrice(getProductPrice(item))}
                    </p>
                  </div>

                  <p className="text-sm font-bold text-[#493323]">
                    {formatPrice(
                      item.subtotal || getProductPrice(item) * getQuantity(item),
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-4 border-t border-[#eee5db]" />

            <div className="flex justify-between text-sm font-extrabold text-[#493323]">
              <span>Total Pembayaran</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </section>

          {/* ORDER NOTE */}

          {order.notes && (
            <section className="rounded-xl border border-[#eee5db] bg-white p-4">
              <h3 className="mb-2 text-sm font-bold text-[#493323]">Catatan Pesanan</h3>

              <p className="text-xs leading-5 text-[#806b58]">{order.notes}</p>
            </section>
          )}

          {/* STATUS HISTORY */}

          {order.status_histories?.length > 0 && (
            <section className="rounded-xl border border-[#eee5db] bg-white p-4">
              <h3 className="mb-4 text-sm font-bold text-[#493323]">Riwayat Status</h3>

              <div className="space-y-4">
                {order.status_histories.map((history) => (
                  <div key={history.id} className="flex gap-3">
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#94653e]" />

                    <div>
                      <StatusBadge status={history.status} />

                      <p className="mt-1 text-xs text-[#806b58]">{history.description}</p>

                      <p className="mt-1 text-[10px] text-[#a79788]">
                        {formatDate(history.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* CLOSE BUTTON */}

          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#684326] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#493323]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

// ========================================
// ORDERS PAGE
// ========================================

function Orders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('payment');

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deletingOrderId, setDeletingOrderId] = useState(null);

  // ========================================
  // FETCH CUSTOMER ORDERS
  // ========================================

  const fetchOrders = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      }

      setError('');

      const response = await apiClient.get('/my-orders', {
        params: { per_page: 100 },
      });

      const responseData = getData(response);

      const orderList = Array.isArray(responseData)
        ? responseData
        : Array.isArray(responseData?.data)
          ? responseData.data
          : Array.isArray(response.data?.data)
            ? response.data.data
            : [];

      const validOrders = orderList
        .filter(Boolean)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setOrders(validOrders);

      // Sinkronkan detail pesanan yang sedang dibuka.
      setSelectedOrder((previousOrder) => {
        if (!previousOrder) return null;

        return (
          validOrders.find((order) => order.id === previousOrder.id) || previousOrder
        );
      });
    } catch (requestError) {
      console.error('Gagal mengambil riwayat pesanan:', requestError);

      setOrders([]);

      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          'Gagal mengambil riwayat pesanan.',
      );
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  // ========================================
  // AUTO REFRESH
  // ========================================

  useEffect(() => {
    fetchOrders();

    // Perbarui riwayat setiap 5 detik.
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 5000);

    // Perbarui ketika Customer kembali membuka tab.
    const handleFocus = () => {
      fetchOrders(true);
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchOrders]);

  // ========================================
  // FILTER ORDERS
  // ========================================

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (activeTab === 'payment') return order.status === 'pending_payment';
      if (activeTab === 'processing') {
        return ['paid', 'preparing', 'ready'].includes(order.status);
      }

      return ['completed', 'cancelled'].includes(order.status);
    });
  }, [orders, activeTab]);

  // ========================================
  // TAB COUNTS
  // ========================================

  const paymentCount = orders.filter(
    (order) => order.status === 'pending_payment',
  ).length;

  const processingCount = orders.filter((order) =>
    ['paid', 'preparing', 'ready'].includes(order.status),
  ).length;

  const completedCount = orders.filter((order) =>
    ['completed', 'cancelled'].includes(order.status),
  ).length;

  // ========================================
  // OPEN ORDER DETAIL
  // ========================================

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
  };

  // ========================================
  // DELETE ORDER HISTORY
  // ========================================

  const handleDeleteOrder = async (order) => {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus riwayat pesanan ${order.order_number}?`,
    );

    if (!confirmed) return;

    try {
      setDeletingOrderId(order.id);

      await apiClient.delete(`/my-orders/${encodeURIComponent(order.order_number)}`);

      setOrders((previousOrders) =>
        previousOrders.filter((item) => item.id !== order.id),
      );

      if (selectedOrder?.id === order.id) {
        setSelectedOrder(null);
      }
    } catch (requestError) {
      console.error('Gagal menghapus riwayat:', requestError);

      alert(requestError.response?.data?.message || 'Riwayat pesanan gagal dihapus.');
    } finally {
      setDeletingOrderId(null);
    }
  };

  // ========================================
  // EMPTY STATE
  // ========================================

  const renderEmptyState = () => {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#eee5db] bg-white px-5 text-center">
        <ShoppingBag size={42} className="mb-3 text-[#c5b29e]" />

        <h2 className="font-bold text-[#493323]">Belum Ada Pesanan</h2>

        <p className="mt-2 text-sm text-[#806b58]">
          {activeTab === 'payment'
            ? 'Tidak ada pembayaran yang perlu diselesaikan.'
            : activeTab === 'processing'
              ? 'Pesanan muncul setelah pembayaran terverifikasi.'
              : 'Belum ada riwayat pesanan selesai atau dibatalkan.'}
        </p>
      </div>
    );
  };

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-5 py-8">
        {/* PAGE HEADER */}

        <section className="mb-6">
          <h1 className="text-2xl font-extrabold text-[#493323]">Pesanan Saya</h1>

          <p className="mt-1 text-sm text-[#806b58]">
            Lihat riwayat dan status pesananmu.
          </p>
        </section>

        {/* ORDER TABS */}

        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveTab('payment')}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition ${activeTab === 'payment' ? 'bg-[#684326] text-white' : 'bg-[#f3eadd] text-[#684326]'}`}
          >
            <ShoppingBag size={17} /> Pembayaran ({paymentCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('processing')}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition ${
              activeTab === 'processing'
                ? 'bg-[#684326] text-white'
                : 'bg-[#f3eadd] text-[#684326]'
            }`}
          >
            <Clock size={17} />
            Sedang Diproses ({processingCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('completed')}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-bold transition ${
              activeTab === 'completed'
                ? 'bg-[#684326] text-white'
                : 'bg-[#f3eadd] text-[#684326]'
            }`}
          >
            <CheckCircle2 size={17} />
            Riwayat ({completedCount})
          </button>
        </section>

        {/* ORDER LIST HEADER */}

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#493323]">
            {activeTab === 'payment'
              ? 'Menunggu Pembayaran / Verifikasi'
              : activeTab === 'processing'
                ? 'Pesanan Berlangsung'
                : 'Riwayat Terakhir'}
          </h2>

          <button
            type="button"
            onClick={() => fetchOrders()}
            disabled={loading}
            className="text-xs font-semibold text-[#94653e] hover:underline disabled:opacity-50"
          >
            {loading ? 'Memuat...' : 'Perbarui'}
          </button>
        </div>

        {/* ORDER LIST */}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-[#eee5db] bg-white">
            <LoaderCircle size={32} className="animate-spin text-[#94653e]" />

            <p className="text-sm text-[#806b58]">Memuat riwayat pesanan...</p>
          </div>
        ) : error && orders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[#eee5db] bg-white px-5 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => fetchOrders()}
              className="mt-4 rounded-lg bg-[#684326] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Coba Lagi
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          renderEmptyState()
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="flex items-stretch gap-2">
                <div className="min-w-0 flex-1">
                  <OrderCard order={order} onClick={() => handleOpenDetail(order)} />
                  {order.status === 'pending_payment' &&
                    ['pending_payment', 'payment_rejected'].includes(
                      displayStatus(order),
                    ) && (
                      <button
                        type="button"
                        onClick={() => navigate('/pembayaran', { state: { order } })}
                        className="mt-2 w-full rounded-xl bg-[#684326] px-4 py-3 text-sm font-bold text-white"
                      >
                        {displayStatus(order) === 'payment_rejected'
                          ? 'Kirim Ulang Bukti'
                          : 'Bayar Sekarang'}
                      </button>
                    )}
                </div>

                {activeTab === 'completed' && (
                  <button
                    type="button"
                    onClick={() => handleDeleteOrder(order)}
                    disabled={deletingOrderId === order.id}
                    title="Hapus riwayat pesanan"
                    aria-label={`Hapus pesanan ${order.order_number}`}
                    className="flex w-12 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-white text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingOrderId === order.id ? (
                      <LoaderCircle size={20} className="animate-spin" />
                    ) : (
                      <Trash2 size={20} />
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ORDER DETAIL */}

      <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </div>
  );
}

export default Orders;
