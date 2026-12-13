import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient, { getData } from '../../utils/apiClient';

const formatCurrency = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return '-';

  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const statusLabels = {
  pending_payment: 'Menunggu Pembayaran',
  paid: 'Sudah Dibayar',
  preparing: 'Sedang Dibuat',
  ready: 'Siap Diambil',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

const statusColors = {
  pending_payment: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-blue-100 text-blue-700',
  preparing: 'bg-orange-100 text-orange-700',
  ready: 'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function Reports() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('7');
  const [search, setSearch] = useState('');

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

        const pageOrders = getData(response);

        allOrders = [...allOrders, ...pageOrders];

        lastPage = response.data?.meta?.last_page || 1;
        currentPage += 1;
      } while (currentPage <= lastPage);

      setOrders(allOrders);
    } catch (err) {
      setError(err.message || 'Gagal mengambil data laporan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredByPeriod = useMemo(() => {
    if (period === 'all') return orders;

    const days = Number(period);
    const startDate = new Date();

    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - (days - 1));

    return orders.filter((order) => {
      const orderDate = new Date(order.created_at);
      return orderDate >= startDate;
    });
  }, [orders, period]);

  const completedOrders = filteredByPeriod.filter(
    (order) => order.status === 'completed',
  );

  const cancelledOrders = filteredByPeriod.filter(
    (order) => order.status === 'cancelled',
  );

  const activeOrders = filteredByPeriod.filter((order) =>
    ['paid', 'preparing', 'ready'].includes(order.status),
  );

  const revenue = completedOrders.reduce(
    (total, order) => total + Number(order.total || 0),
    0,
  );

  const filteredOrders = filteredByPeriod.filter((order) => {
    const keyword = search.toLowerCase();

    return (
      order.order_number?.toLowerCase().includes(keyword) ||
      order.customer_name?.toLowerCase().includes(keyword)
    );
  });

  // Data grafik pendapatan harian
  const chartData = useMemo(() => {
    const days = period === 'all' ? 7 : Math.min(Number(period), 30);
    const result = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const dateKey = date.toLocaleDateString('en-CA');

      const dailyRevenue = completedOrders
        .filter((order) => {
          const orderDate = new Date(order.created_at);
          return orderDate.toLocaleDateString('en-CA') === dateKey;
        })
        .reduce((sum, order) => sum + Number(order.total || 0), 0);

      result.push({
        date: date.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
        }),
        revenue: dailyRevenue,
      });
    }

    return result;
  }, [completedOrders, period]);

  const maxRevenue = Math.max(...chartData.map((item) => item.revenue), 1);

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#493323]">Laporan Penjualan</h1>
          <p className="mt-1 text-sm text-[#8B7765]">
            Pantau perkembangan penjualan dan aktivitas pesanan WeCoffee.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="rounded-xl bg-[#6F4E37] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#563A29] disabled:opacity-50"
        >
          {loading ? 'Memuat...' : '↻ Refresh Data'}
        </button>
      </div>

      {/* FILTER PERIODE */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8DCCF] bg-white p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-[#493323]">Periode Laporan</h2>
          <p className="mt-1 text-xs text-[#8B7765]">
            Pilih periode untuk melihat ringkasan penjualan.
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-xl border border-[#E8DCCF] bg-white px-4 py-2.5 text-sm text-[#493323] outline-none focus:border-[#6F4E37]"
        >
          <option value="7">7 Hari Terakhir</option>
          <option value="30">30 Hari Terakhir</option>
          <option value="all">Semua Data</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E8DCCF] bg-white p-12 text-center text-sm text-[#8B7765]">
          Memuat laporan penjualan...
        </div>
      ) : (
        <>
          {/* RINGKASAN */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#8B7765]">Total Pesanan</p>
                <span className="rounded-xl bg-[#F3E9DE] p-2 text-[#6F4E37]">
                  <icon name="shopping-bag" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-[#493323]">
                {filteredByPeriod.length}
              </p>
              <p className="mt-1 text-xs text-[#A18C79]">Seluruh pesanan pada periode</p>
            </div>

            <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#8B7765]">Pendapatan</p>
                <span className="rounded-xl bg-green-100 p-2 text-green-700">
                  <icon name="wallet" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#493323]">
                {formatCurrency(revenue)}
              </p>
              <p className="mt-1 text-xs text-[#A18C79]">Dari pesanan selesai</p>
            </div>

            <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#8B7765]">Pesanan Selesai</p>
                <span className="rounded-xl bg-green-100 p-2 text-green-700">
                  <icon name="check-circle" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-green-700">
                {completedOrders.length}
              </p>
              <p className="mt-1 text-xs text-[#A18C79]">Transaksi selesai</p>
            </div>

            <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#8B7765]">Pesanan Aktif</p>
                <span className="rounded-xl bg-orange-100 p-2 text-orange-700">
                  <icon name="clock" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-orange-600">
                {activeOrders.length}
              </p>
              <p className="mt-1 text-xs text-[#A18C79]">Menunggu atau sedang diproses</p>
            </div>
          </div>

          {/* GRAFIK */}
          <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
            <div className="mb-6">
              <h2 className="font-bold text-[#493323]">Grafik Pendapatan</h2>
              <p className="mt-1 text-xs text-[#8B7765]">
                Pendapatan dari pesanan berstatus selesai.
              </p>
            </div>

            {chartData.every((item) => item.revenue === 0) ? (
              <div className="flex h-56 items-center justify-center rounded-xl bg-[#FAF7F2] text-sm text-[#8B7765]">
                Belum ada pendapatan dari pesanan selesai pada periode ini.
              </div>
            ) : (
              <div className="flex h-64 items-end gap-2 overflow-x-auto border-b border-[#E8DCCF] pb-2 sm:gap-4">
                {chartData.map((item, index) => {
                  const height =
                    item.revenue > 0 ? Math.max((item.revenue / maxRevenue) * 100, 5) : 0;

                  return (
                    <div
                      key={`${item.date}-${index}`}
                      className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="whitespace-nowrap text-[10px] text-[#8B7765]">
                        {item.revenue > 0 ? `${(item.revenue / 1000).toFixed(0)}k` : ''}
                      </span>

                      <div className="flex h-40 w-full items-end justify-center">
                        <div
                          title={`${item.date}: ${formatCurrency(item.revenue)}`}
                          style={{ height: `${height}%` }}
                          className="w-full max-w-12 rounded-t-lg bg-[#94653E] transition-all hover:bg-[#6F4E37]"
                        />
                      </div>

                      <span className="whitespace-nowrap text-[10px] text-[#8B7765]">
                        {item.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* STATUS PESANAN */}
          <div className="rounded-2xl border border-[#E8DCCF] bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-bold text-[#493323]">Ringkasan Status Pesanan</h2>

            <div className="space-y-4">
              {Object.entries(statusLabels).map(([status, label]) => {
                const count = filteredByPeriod.filter(
                  (order) => order.status === status,
                ).length;

                const percentage =
                  filteredByPeriod.length > 0
                    ? (count / filteredByPeriod.length) * 100
                    : 0;

                return (
                  <div key={status}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                      <span className="text-[#6F5B4B]">{label}</span>
                      <span className="font-semibold text-[#493323]">
                        {count} pesanan
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#F3E9DE]">
                      <div
                        className="h-full rounded-full bg-[#94653E] transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TABEL RIWAYAT */}
          <div className="overflow-hidden rounded-2xl border border-[#E8DCCF] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-[#EEE5DC] p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-bold text-[#493323]">Riwayat Pesanan</h2>
                <p className="mt-1 text-xs text-[#8B7765]">
                  Daftar transaksi pada periode yang dipilih.
                </p>
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pesanan..."
                className="rounded-xl border border-[#E8DCCF] px-4 py-2 text-sm outline-none focus:border-[#6F4E37]"
              />
            </div>

            {filteredOrders.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#8B7765]">
                Tidak ada riwayat pesanan.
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
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-[#FFFCF8]">
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#493323]">
                          {order.order_number}
                        </td>

                        <td className="px-5 py-4 text-[#6F5B4B]">
                          {order.customer_name}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-[#6F5B4B]">
                          {formatDate(order.created_at)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#493323]">
                          {formatCurrency(order.total)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                              statusColors[order.status] || 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {statusLabels[order.status] || order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <p className="text-xs text-[#A18C79]">
            Total pesanan dibaca dari API. Pendapatan dihitung dari pesanan berstatus
            selesai, bukan dari seluruh pesanan yang masuk. Pesanan dibatalkan:{' '}
            {cancelledOrders.length}.
          </p>
        </>
      )}
    </div>
  );
}
