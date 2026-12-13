import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient, { getData } from '../../utils/apiClient';

import {
  ShoppingBag,
  Search,
  Eye,
  X,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  Clock,
  CheckCircle2,
  Coffee,
  Utensils,
  ChevronLeft,
  ChevronRight,
  Save,
  History,
  Phone,
  CalendarDays,
  FileText,
} from 'lucide-react';

// ======================================
// STATUS CONFIGURATION
// ======================================

const displayStatus = (order) =>
  order.status !== 'pending_payment'
    ? order.status
    : order.payment?.payment_status === 'rejected'
      ? 'payment_rejected'
      : order.payment?.proof_image
        ? 'payment_review'
        : 'pending_payment';
const statusConfig = {
  payment_review: { label: 'Menunggu Verifikasi', color: 'bg-amber-100 text-amber-800' },
  payment_rejected: { label: 'Pembayaran Ditolak', color: 'bg-red-100 text-red-800' },
  pending_payment: {
    label: 'Diproses',
    color: 'bg-orange-100 text-orange-800',
  },
  paid: {
    label: 'Diproses',
    color: 'bg-orange-100 text-orange-800',
  },
  preparing: {
    label: 'Diproses',
    color: 'bg-orange-100 text-orange-800',
  },
  ready: {
    label: 'Diproses',
    color: 'bg-orange-100 text-orange-800',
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

// Mengikuti aturan perpindahan status di Laravel
const allowedTransitions = {
  pending_payment: ['cancelled'],
  paid: ['preparing', 'cancelled'],
  preparing: ['ready', 'completed'],
  ready: ['completed'],
  completed: [],
  cancelled: [],
};

// ======================================
// TAB PESANAN ADMIN
// ======================================

const tabs = [
  {
    id: 'all',
    label: 'Semua',
    icon: ShoppingBag,
  },
  {
    id: 'processing',
    label: 'Diproses',
    icon: Coffee,
  },
  {
    id: 'completed',
    label: 'Selesai',
    icon: CheckCircle2,
  },
];

const PROCESSING_STATUSES = ['pending_payment', 'paid', 'preparing', 'ready'];

// ======================================
// HELPER FUNCTIONS
// ======================================

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(price || 0));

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

const getStatus = (status) =>
  statusConfig[status] || {
    label: status || '-',
    color: 'bg-gray-100 text-gray-700',
  };

const getOrderType = (type) =>
  type === 'dine_in' || type === 'dine-in' ? 'Dine-in' : 'Takeaway';

// ======================================
// PAYMENT METHOD
// ======================================

const getPaymentMethod = (payment) => {
  const method = String(payment?.payment_method || '')
    .toLowerCase()
    .trim();

  const methods = {
    qris: 'QRIS',
    transfer: 'Transfer Bank',
    bank_transfer: 'Transfer Bank',
    transfer_bank: 'Transfer Bank',
  };

  return methods[method] || method || '-';
};

// ======================================
// MAIN COMPONENT
// ======================================

function Orders() {
  const [orders, setOrders] = useState([]);

  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusDescription, setStatusDescription] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ======================================
  // FETCH ORDERS
  // ======================================

  const fetchOrders = useCallback(
    async (silent = false) => {
      try {
        // Refresh otomatis tidak menampilkan loading utama.
        if (!silent) {
          setLoading(true);
        }

        setError('');

        const response = await apiClient.get('/admin/orders', {
          params: {
            search: search.trim() || undefined,
            order_type: serviceFilter === 'all' ? undefined : serviceFilter,
            page,
          },
        });

        const data = getData(response);
        const orderList = Array.isArray(data) ? data : [];

        setOrders(orderList);

        // Sinkronkan detail pesanan yang sedang dibuka.
        setSelectedOrder((previousOrder) => {
          if (!previousOrder) return null;

          return (
            orderList.find((order) => order.id === previousOrder.id) || previousOrder
          );
        });

        setMeta(
          response.data?.meta || {
            current_page: 1,
            last_page: 1,
            total: orderList.length,
          },
        );
      } catch (err) {
        console.error('Orders Error:', err);

        setError(
          err.response?.data?.message || err.message || 'Gagal mengambil data pesanan.',
        );
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [search, serviceFilter, page],
  );

  // ======================================
  // AUTO REFRESH
  // ======================================

  useEffect(() => {
    fetchOrders();

    // Perbarui data setiap 5 detik.
    const interval = setInterval(() => {
      fetchOrders(true);
    }, 5000);

    // Perbarui ketika Admin kembali membuka tab.
    const handleFocus = () => {
      fetchOrders(true);
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
    };
  }, [fetchOrders]);

  // ======================================
  // FILTER BY TAB
  // ======================================

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (activeTab === 'processing') {
        return PROCESSING_STATUSES.includes(order.status);
      }

      if (activeTab === 'completed') {
        return order.status === 'completed';
      }

      return true;
    });
  }, [orders, activeTab]);

  // ======================================
  // TAB COUNTS
  // ======================================

  const tabCounts = useMemo(
    () => ({
      all: meta.total,

      processing: orders.filter((order) => PROCESSING_STATUSES.includes(order.status))
        .length,

      completed: orders.filter((order) => order.status === 'completed').length,
    }),
    [orders, meta.total],
  );

  // ======================================
  // OPEN DETAIL
  // ======================================

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setNewStatus('');
    setStatusDescription('');
    setError('');
  };

  // ======================================
  // UPDATE STATUS
  // ======================================

  const handleUpdateStatus = async (e) => {
    e.preventDefault();

    if (!selectedOrder || !newStatus) return;

    try {
      setUpdating(true);
      setError('');
      setSuccess('');

      await apiClient.patch(`/admin/orders/${selectedOrder.id}/status`, {
        status: newStatus,
        description: statusDescription.trim() || undefined,
      });

      setSuccess(`Status pesanan ${selectedOrder.order_number} berhasil diperbarui.`);

      setSelectedOrder(null);
      setNewStatus('');
      setStatusDescription('');

      await fetchOrders();
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message || err.message || 'Gagal memperbarui status pesanan.',
      );
    } finally {
      setUpdating(false);
    }
  };

  // ======================================
  // STATUS BADGE
  // ======================================

  const verifyPayment = async (status) => {
    if (!selectedOrder?.payment?.id || updating) return;
    if (
      !window.confirm(
        status === 'verified'
          ? 'Pastikan dana benar-benar diterima. Verifikasi pembayaran?'
          : 'Tolak bukti pembayaran?',
      )
    )
      return;
    setUpdating(true);
    setError('');
    try {
      await apiClient.patch(`/admin/payments/${selectedOrder.payment.id}/status`, {
        payment_status: status,
      });
      setSelectedOrder(null);
      setSuccess('Status pembayaran diperbarui.');
      await fetchOrders();
    } catch (e) {
      setError(e.message);
    } finally {
      setUpdating(false);
    }
  };
  const openProof = async () => {
    try {
      const res = await apiClient.get(
        `/admin/payments/${selectedOrder.payment.id}/proof`,
        { responseType: 'blob' },
      );
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bukti-pembayaran';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (e) {
      setError(e.message);
    }
  };
  const StatusBadge = ({ status }) => {
    const config = getStatus(status);

    return (
      <span
        className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${config.color}`}
      >
        {config.label}
      </span>
    );
  };

  // ======================================
  // MAIN RENDER
  // ======================================

  return (
    <>
      {/* HEADER */}

      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#302016]">Pesanan</h1>

          <p className="mt-1 text-sm text-[#8b7b6e]">
            Kelola dan proses pesanan pelanggan.
          </p>
        </div>

        <button
          onClick={() => fetchOrders()}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#e8ddd0] bg-white px-4 py-3 text-sm font-semibold text-[#75451f] transition hover:bg-[#f8ebd9] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Perbarui
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {success && (
        <div className="mb-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}

          <button onClick={() => setSuccess('')}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && !selectedOrder && (
        <div className="mb-5 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <span className="flex items-center gap-2">
            <AlertCircle size={17} />
            {error}
          </span>

          <button onClick={() => setError('')}>
            <X size={17} />
          </button>
        </div>
      )}

      {/* TABS */}

      <div className="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-bold transition ${
                active
                  ? 'bg-[#75451f] text-white shadow-sm'
                  : 'border border-[#eadfd1] bg-white text-[#705c49] hover:bg-[#f8ebd9]'
              }`}
            >
              <Icon size={15} />

              {tab.label}

              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  active ? 'bg-white/20 text-white' : 'bg-[#f3e9dc] text-[#75451f]'
                }`}
              >
                {tabCounts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* SEARCH AND FILTER */}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#e8ddd0] bg-white px-4 py-3 focus-within:border-[#94643d]">
          <Search size={18} className="text-[#947d68]" />

          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nomor pesanan, nama, atau telepon..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#a99a8c]"
          />
        </div>

        <select
          value={serviceFilter}
          onChange={(e) => {
            setServiceFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[#e8ddd0] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d] sm:w-48"
        >
          <option value="all">Semua Layanan</option>
          <option value="dine_in">Dine-in</option>
          <option value="takeaway">Takeaway</option>
        </select>
      </div>

      {/* ORDER TABLE */}

      <div className="overflow-hidden rounded-xl border border-[#eadfd1] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#eee5db] px-5 py-4">
          <div>
            <h2 className="text-sm font-extrabold text-[#302016]">Daftar Pesanan</h2>

            <p className="mt-1 text-[11px] text-[#8b7b6e]">
              Menampilkan pesanan dari database.
            </p>
          </div>

          <span className="text-xs text-[#8b7b6e]">Total {meta.total} pesanan</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#f8f2e9]">
              <tr className="text-xs font-bold text-[#5d4632]">
                <th className="px-4 py-4">No</th>
                <th className="px-4 py-4">Kode Pesanan</th>
                <th className="px-4 py-4">Pelanggan</th>
                <th className="px-4 py-4">Layanan</th>
                <th className="px-4 py-4">Total</th>
                <th className="px-4 py-4">Metode</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f0e8df]">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center">
                    <LoaderCircle
                      size={30}
                      className="mx-auto animate-spin text-[#75451f]"
                    />

                    <p className="mt-3 text-sm text-[#8b7b6e]">Memuat pesanan...</p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center">
                    <ShoppingBag size={35} className="mx-auto text-[#c2a88e]" />

                    <p className="mt-3 text-sm text-[#8b7b6e]">
                      Tidak ada pesanan ditemukan.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order, index) => (
                  <tr key={order.id} className="text-xs transition hover:bg-[#fffaf3]">
                    <td className="px-4 py-4 text-[#79685b]">
                      {(meta.current_page - 1) * 10 + index + 1}
                    </td>

                    <td className="px-4 py-4 font-extrabold text-[#302016]">
                      {order.order_number}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#302016]">
                        {order.customer_name}
                      </p>

                      <p className="mt-1 text-[10px] text-[#8b7b6e]">
                        {order.customer_phone}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-[#79685b]">
                      {getOrderType(order.order_type)}
                    </td>

                    <td className="px-4 py-4 font-bold text-[#75451f]">
                      {formatPrice(order.total)}
                    </td>

                    <td className="px-4 py-4 text-[#79685b]">
                      <span className="font-semibold">
                        {getPaymentMethod(order.payment)}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={displayStatus(order)} />
                    </td>

                    <td className="px-4 py-4 text-center">
                      <button
                        onClick={() => handleOpenDetail(order)}
                        title="Detail pesanan"
                        className="rounded-lg p-2 text-[#75451f] transition hover:bg-[#f8ebd9]"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="flex items-center justify-between border-t border-[#eee5db] px-5 py-4">
          <p className="text-xs text-[#8b7b6e]">
            Halaman {meta.current_page} dari {meta.last_page}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-[#eadfd1] bg-white p-2 text-[#75451f] hover:bg-[#f8ebd9] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            <button
              disabled={page >= meta.last_page || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-[#eadfd1] bg-white p-2 text-[#75451f] hover:bg-[#f8ebd9] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* ORDER DETAIL MODAL */}

      {selectedOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#fffaf3] shadow-2xl">
            {/* MODAL HEADER */}

            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eadfd1] bg-[#fffaf3] px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#302016]">Detail Pesanan</h2>

                <p className="mt-1 text-xs text-[#8b7b6e]">
                  {selectedOrder.order_number}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-[#795d45] hover:bg-[#f0e5d8]"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {/* ORDER INFORMATION */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#eadfd1] bg-white p-4">
                  <h3 className="mb-4 text-sm font-extrabold text-[#302016]">
                    Informasi Pesanan
                  </h3>

                  <div className="space-y-4 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[#8b7b6e]">
                        <ShoppingBag size={15} />
                        Nomor Pesanan
                      </span>

                      <span className="font-bold text-[#302016]">
                        {selectedOrder.order_number}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[#8b7b6e]">
                        <Clock size={15} />
                        Nomor Antrean
                      </span>

                      <span className="font-bold text-[#302016]">
                        {selectedOrder.queue_code || '-'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[#8b7b6e]">
                        <CalendarDays size={15} />
                        Waktu Pesanan
                      </span>

                      <span className="text-right font-semibold text-[#302016]">
                        {formatDate(selectedOrder.created_at)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[#8b7b6e]">
                        <Utensils size={15} />
                        Layanan
                      </span>

                      <span className="font-semibold text-[#302016]">
                        {getOrderType(selectedOrder.order_type)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#8b7b6e]">Status</span>

                      <StatusBadge status={displayStatus(selectedOrder)} />
                    </div>
                  </div>
                </div>

                {/* CUSTOMER INFORMATION */}

                <div className="rounded-xl border border-[#eadfd1] bg-white p-4">
                  <h3 className="mb-4 text-sm font-extrabold text-[#302016]">
                    Data Pelanggan
                  </h3>

                  <div className="space-y-4 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[#8b7b6e]">
                        <Coffee size={15} />
                        Nama Pelanggan
                      </span>

                      <span className="font-bold text-[#302016]">
                        {selectedOrder.customer_name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[#8b7b6e]">
                        <Phone size={15} />
                        No. Telepon
                      </span>

                      <span className="font-semibold text-[#302016]">
                        {selectedOrder.customer_phone}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-[#8b7b6e]">
                        <FileText size={15} />
                        Metode Pembayaran
                      </span>

                      <span className="font-semibold text-[#302016]">
                        {getPaymentMethod(selectedOrder.payment)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[#8b7b6e]">Status Pembayaran</span>

                      <span className="font-semibold text-[#302016]">
                        {selectedOrder.payment?.payment_status || '-'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {selectedOrder.payment?.proof_image && (
                <div className="rounded-xl bg-white p-4 border border-[#eadfd1]">
                  <h3 className="font-bold">Bukti Pembayaran</h3>
                  <button className="mt-2 underline" onClick={openProof}>
                    Unduh bukti pembayaran
                  </button>
                  {selectedOrder.status === 'pending_payment' &&
                    selectedOrder.payment.payment_status === 'pending' && (
                      <div className="mt-3 flex gap-2">
                        <button
                          disabled={updating}
                          className="rounded-lg bg-green-700 px-4 py-2 text-white"
                          onClick={() => verifyPayment('verified')}
                        >
                          Verifikasi
                        </button>
                        <button
                          disabled={updating}
                          className="rounded-lg bg-red-700 px-4 py-2 text-white"
                          onClick={() => verifyPayment('rejected')}
                        >
                          Tolak
                        </button>
                      </div>
                    )}
                  {error && <p className="text-red-600">{error}</p>}
                </div>
              )}
              {/* ORDER ITEMS */}

              <div className="rounded-xl border border-[#eadfd1] bg-white p-4">
                <h3 className="mb-4 text-sm font-extrabold text-[#302016]">
                  Daftar Menu
                </h3>

                <div className="space-y-4">
                  {(selectedOrder.items || []).map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#f8ebd9]">
                        {item.product?.image ? (
                          <img
                            src={
                              item.product.image.startsWith('http')
                                ? item.product.image
                                : `/storage/${item.product.image}`
                            }
                            alt={item.product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Coffee size={21} className="text-[#75451f]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-[#302016]">
                          {item.product?.name || 'Produk'}
                        </p>

                        <p className="mt-1 text-[10px] text-[#8b7b6e]">
                          {formatPrice(item.price)} × {item.quantity}
                        </p>
                      </div>

                      <p className="text-xs font-bold text-[#75451f]">
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 space-y-3 border-t border-[#eee5db] pt-4 text-xs">
                  <div className="flex justify-between text-[#79685b]">
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>

                  <div className="flex justify-between text-base font-extrabold text-[#302016]">
                    <span>Total</span>
                    <span>{formatPrice(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* NOTES */}

              {selectedOrder.notes && (
                <div className="rounded-xl border border-[#eadfd1] bg-white p-4">
                  <h3 className="mb-2 text-sm font-bold text-[#302016]">
                    Catatan Pelanggan
                  </h3>

                  <p className="text-xs leading-6 text-[#79685b]">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}

              {/* STATUS UPDATE */}

              {allowedTransitions[selectedOrder.status]?.length > 0 && (
                <form
                  onSubmit={handleUpdateStatus}
                  className="rounded-xl border border-[#eadfd1] bg-white p-4"
                >
                  <h3 className="mb-4 text-sm font-extrabold text-[#302016]">
                    Ubah Status Pesanan
                  </h3>

                  <label className="mb-2 block text-xs font-bold text-[#5d4632]">
                    Status Berikutnya
                  </label>

                  <select
                    required
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="mb-4 w-full rounded-lg border border-[#e5d8c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d]"
                  >
                    <option value="">Pilih Status</option>

                    {allowedTransitions[selectedOrder.status].map((status) => (
                      <option key={status} value={status}>
                        {getStatus(status).label}
                      </option>
                    ))}
                  </select>

                  <label className="mb-2 block text-xs font-bold text-[#5d4632]">
                    Keterangan (Opsional)
                  </label>

                  <textarea
                    rows={2}
                    value={statusDescription}
                    onChange={(e) => setStatusDescription(e.target.value)}
                    placeholder="Tambahkan keterangan perubahan status..."
                    className="mb-4 w-full resize-none rounded-lg border border-[#e5d8c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d]"
                  />

                  {error && (
                    <div className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!newStatus || updating}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#75451f] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#94643d] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {updating ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <Save size={17} />
                        Simpan Status
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* STATUS HISTORY */}

              <div className="rounded-xl border border-[#eadfd1] bg-white p-4">
                <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#302016]">
                  <History size={17} className="text-[#75451f]" />
                  Riwayat Status
                </h3>

                {selectedOrder.status_histories?.length > 0 ? (
                  <div className="space-y-4">
                    {selectedOrder.status_histories.map((history) => (
                      <div key={history.id} className="flex gap-3">
                        <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#94643d]" />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={history.status} />

                            <span className="text-[10px] text-[#a99a8c]">
                              {formatDate(history.created_at)}
                            </span>
                          </div>

                          <p className="mt-2 text-xs text-[#79685b]">
                            {history.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#a99a8c]">Belum ada riwayat status.</p>
                )}
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full rounded-lg border border-[#bda78f] px-5 py-3 text-sm font-bold text-[#75451f] transition hover:bg-[#f0e5d8]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Orders;
