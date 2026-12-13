import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient, { getData } from '../../utils/apiClient';

import {
  ShoppingBag,
  Wallet,
  Coffee,
  Tags,
  TrendingUp,
  Clock,
  RefreshCw,
  CheckCircle,
  Package,
} from 'lucide-react';

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return '-';

  return new Date(value).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const statusConfig = {
  pending_payment: {
    label: 'Menunggu Pembayaran',
    color: 'bg-yellow-100 text-yellow-700',
  },
  paid: {
    label: 'Sudah Dibayar',
    color: 'bg-blue-100 text-blue-700',
  },
  preparing: {
    label: 'Sedang Dibuat',
    color: 'bg-orange-100 text-orange-700',
  },
  ready: {
    label: 'Siap Diambil',
    color: 'bg-green-100 text-green-700',
  },
  completed: {
    label: 'Selesai',
    color: 'bg-gray-100 text-gray-700',
  },
  cancelled: {
    label: 'Dibatalkan',
    color: 'bg-red-100 text-red-700',
  },
};

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      // Mengambil seluruh halaman pesanan
      let allOrders = [];
      let currentPage = 1;
      let lastPage = 1;

      do {
        const response = await apiClient.get('/admin/orders', {
          params: { page: currentPage },
        });

        allOrders = [...allOrders, ...getData(response)];

        lastPage = response.data?.meta?.last_page || 1;
        currentPage += 1;
      } while (currentPage <= lastPage);

      // Mengambil produk dan kategori
      const [productResponse, categoryResponse] = await Promise.all([
        apiClient.get('/products'),
        apiClient.get('/categories'),
      ]);

      setOrders(allOrders);
      setProducts(getData(productResponse));
      setCategories(getData(categoryResponse));
    } catch (err) {
      setError(err.message || 'Gagal mengambil data dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Statistik pesanan
  const totalOrders = orders.length;

  const completedOrders = orders.filter((order) => order.status === 'completed');

  const activeOrders = orders.filter((order) =>
    ['paid', 'preparing', 'ready'].includes(order.status),
  );

  const pendingOrders = orders.filter((order) => order.status === 'pending_payment');

  const cancelledOrders = orders.filter((order) => order.status === 'cancelled');

  // Pendapatan dari pesanan yang sudah dibayar
  const paidOrders = orders.filter((order) =>
    ['paid', 'preparing', 'ready', 'completed'].includes(order.status),
  );

  const revenue = paidOrders.reduce(
    (total, order) => total + Number(order.total || 0),
    0,
  );

  // Grafik aktivitas 7 hari terakhir
  const chartData = useMemo(() => {
    const result = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const dateKey = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
      ].join('-');

      const count = orders.filter((order) => {
        const orderDate = new Date(order.created_at);

        const orderKey = [
          orderDate.getFullYear(),
          String(orderDate.getMonth() + 1).padStart(2, '0'),
          String(orderDate.getDate()).padStart(2, '0'),
        ].join('-');

        return orderKey === dateKey;
      }).length;

      result.push({
        label: date.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
        }),
        count,
      });
    }

    return result;
  }, [orders]);

  const maxOrders = Math.max(...chartData.map((item) => item.count), 1);

  // Produk paling banyak dipesan
  const topProducts = useMemo(() => {
    const productMap = {};

    orders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const productName = item.product?.name || item.product?.product_name || 'Produk';

        if (!productMap[productName]) {
          productMap[productName] = {
            name: productName,
            quantity: 0,
          };
        }

        productMap[productName].quantity += Number(item.quantity || 0);
      });
    });

    return Object.values(productMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [orders]);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const summaryCards = [
    {
      title: 'Total Pesanan',
      value: totalOrders,
      description: 'Seluruh pesanan pelanggan',
      icon: ShoppingBag,
      iconColor: 'text-[#75451f]',
      iconBg: 'bg-[#F3E9DE]',
    },
    {
      title: 'Total Pendapatan',
      value: formatCurrency(revenue),
      description: 'Pesanan yang sudah dibayar',
      icon: Wallet,
      iconColor: 'text-green-700',
      iconBg: 'bg-green-100',
    },
    {
      title: 'Total Produk',
      value: products.length,
      description: 'Produk dalam katalog',
      icon: Coffee,
      iconColor: 'text-orange-700',
      iconBg: 'bg-orange-100',
    },
    {
      title: 'Total Kategori',
      value: categories.length,
      description: 'Kategori produk',
      icon: Tags,
      iconColor: 'text-blue-700',
      iconBg: 'bg-blue-100',
    },
  ];

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E8DCCF] border-t-[#75451f]" />
          <p className="mt-4 text-sm text-[#8B7765]">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#493323]">Dashboard</h1>
          <p className="mt-1 text-sm text-[#8B7765]">
            Selamat datang di panel administrasi WeCoffee.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#75451f] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#563A29]"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button onClick={fetchDashboard} className="ml-2 font-bold underline">
            Coba lagi
          </button>
        </div>
      )}

      {/* RINGKASAN */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-[#8B7765]">{card.title}</p>

                <div className={`rounded-xl p-3 ${card.iconBg}`}>
                  <Icon size={22} className={card.iconColor} />
                </div>
              </div>

              <h2 className="mt-4 break-words text-2xl font-bold text-[#493323]">
                {card.value}
              </h2>

              <p className="mt-1 text-xs text-[#A18C79]">{card.description}</p>
            </div>
          );
        })}
      </div>

      {/* STATUS PESANAN */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-yellow-100 p-3">
              <Clock className="text-yellow-700" size={21} />
            </div>
            <div>
              <p className="text-sm text-[#8B7765]">Menunggu Pembayaran</p>
              <p className="text-2xl font-bold text-[#493323]">{pendingOrders.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3">
              <Package className="text-orange-700" size={21} />
            </div>
            <div>
              <p className="text-sm text-[#8B7765]">Pesanan Aktif</p>
              <p className="text-2xl font-bold text-[#493323]">{activeOrders.length}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3">
              <CheckCircle className="text-green-700" size={21} />
            </div>
            <div>
              <p className="text-sm text-[#8B7765]">Pesanan Selesai</p>
              <p className="text-2xl font-bold text-[#493323]">
                {completedOrders.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* GRAFIK DAN PRODUK TERLARIS */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Grafik */}
        <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6">
            <h2 className="font-bold text-[#493323]">Aktivitas Pesanan</h2>
            <p className="mt-1 text-xs text-[#8B7765]">
              Jumlah pesanan selama 7 hari terakhir.
            </p>
          </div>

          <div className="flex h-64 items-end gap-3 border-b border-[#E8DCCF] pb-2 sm:gap-5">
            {chartData.map((item, index) => {
              const height =
                item.count > 0 ? Math.max((item.count / maxOrders) * 100, 5) : 0;

              return (
                <div
                  key={`${item.label}-${index}`}
                  className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-xs font-semibold text-[#6F4E37]">
                    {item.count}
                  </span>

                  <div className="flex h-40 w-full items-end justify-center">
                    <div
                      title={`${item.count} pesanan`}
                      style={{ height: `${height}%` }}
                      className="w-full max-w-12 rounded-t-lg bg-[#94653E] transition-all hover:bg-[#6F4E37]"
                    />
                  </div>

                  <span className="whitespace-nowrap text-[10px] text-[#8B7765] sm:text-xs">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Produk terlaris */}
        <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="font-bold text-[#493323]">Produk Terlaris</h2>
            <p className="mt-1 text-xs text-[#8B7765]">
              Berdasarkan jumlah produk dipesan.
            </p>
          </div>

          {topProducts.length === 0 ? (
            <div className="rounded-xl bg-[#FAF7F2] p-6 text-center text-sm text-[#8B7765]">
              Belum ada data produk terjual.
            </div>
          ) : (
            <div className="space-y-4">
              {topProducts.map((product, index) => {
                const maxQuantity = topProducts[0].quantity || 1;

                return (
                  <div key={product.name}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F3E9DE] text-xs font-bold text-[#75451f]">
                          {index + 1}
                        </span>

                        <span className="truncate text-sm font-medium text-[#493323]">
                          {product.name}
                        </span>
                      </div>

                      <span className="shrink-0 text-xs font-semibold text-[#8B7765]">
                        {product.quantity}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#F3E9DE]">
                      <div
                        className="h-full rounded-full bg-[#94653E]"
                        style={{
                          width: `${(product.quantity / maxQuantity) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* TABEL PESANAN TERBARU */}
      <div className="overflow-hidden rounded-2xl border border-[#E8DCCF] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-[#EEE5DC] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-[#493323]">Pesanan Terbaru</h2>
            <p className="mt-1 text-xs text-[#8B7765]">
              Lima pesanan terakhir yang masuk.
            </p>
          </div>

          <a
            href="/admin/pesanan"
            className="text-sm font-semibold text-[#75451f] hover:underline"
          >
            Lihat Semua Pesanan →
          </a>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#8B7765]">
            Belum ada pesanan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF7F2] text-xs uppercase text-[#8B7765]">
                <tr>
                  <th className="px-5 py-4">Nomor Pesanan</th>
                  <th className="px-5 py-4">Pelanggan</th>
                  <th className="px-5 py-4">Tanggal</th>
                  <th className="px-5 py-4">Total</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0E8DF]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="transition hover:bg-[#FFFCF8]">
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#493323]">
                      {order.order_number}
                    </td>

                    <td className="px-5 py-4 text-[#6F5B4B]">{order.customer_name}</td>

                    <td className="whitespace-nowrap px-5 py-4 text-[#6F5B4B]">
                      {formatDate(order.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#493323]">
                      {formatCurrency(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                          statusConfig[order.status]?.color || 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {statusConfig[order.status]?.label || order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* INFORMASI TAMBAHAN */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#E8DCCF] bg-[#F8F0E6] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#493323]">Ringkasan Aktivitas</p>
          <p className="mt-1 text-xs text-[#8B7765]">
            {totalOrders} pesanan tercatat, {completedOrders.length} selesai, dan{' '}
            {cancelledOrders.length} dibatalkan.
          </p>
        </div>

        <TrendingUp className="hidden text-[#94653E] sm:block" size={28} />
      </div>
    </div>
  );
}
