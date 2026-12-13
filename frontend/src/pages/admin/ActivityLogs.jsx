import { useEffect, useState } from 'react';
import api from '../../utils/apiClient';
import ActivityChanges from '../../components/admin/ActivityChanges';

const ACTION_STYLES = {
  create: {
    label: 'Tambah',
    className: 'bg-green-100 text-green-700',
  },
  update: {
    label: 'Edit',
    className: 'bg-blue-100 text-blue-700',
  },
  delete: {
    label: 'Hapus',
    className: 'bg-red-100 text-red-700',
  },
  login: {
    label: 'Login',
    className: 'bg-purple-100 text-purple-700',
  },
  logout: {
    label: 'Logout',
    className: 'bg-orange-100 text-orange-700',
  },
};

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    async function loadActivityLogs() {
      setIsLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({ page });

        if (filter) {
          params.set('action', filter);
        }

        const response = await api.get(`/admin/activity-logs?${params}`);

        if (!isActive) return;

        setLogs(response.data.data);
        setLastPage(response.data.last_page);
      } catch {
        if (isActive) {
          setError('Gagal memuat riwayat aktivitas.');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadActivityLogs();

    return () => {
      isActive = false;
    };
  }, [filter, page]);

  function handleFilterChange(event) {
    setFilter(event.target.value);
    setPage(1);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Activity Log</h1>

      <p className="mb-4 text-gray-500">Riwayat aktivitas administrator WeCoffee</p>

      <select
        value={filter}
        onChange={handleFilterChange}
        className="mb-4 rounded border p-2"
      >
        <option value="">Semua aktivitas</option>
        <option value="create">Tambah</option>
        <option value="update">Edit</option>
        <option value="delete">Hapus</option>
        <option value="login">Login</option>
        <option value="logout">Logout</option>
      </select>

      {isLoading ? (
        <p>Memuat aktivitas...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3">Admin</th>
                  <th className="p-3">Aktivitas</th>
                  <th className="p-3">Deskripsi</th>
                  <th className="p-3">Waktu</th>
                  <th className="p-3">Perubahan</th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b">
                    <td className="p-3">{log.user_name}</td>

                    <td className="p-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          ACTION_STYLES[log.action]?.className ??
                          'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {ACTION_STYLES[log.action]?.label ?? log.action}
                      </span>
                    </td>

                    <td className="p-3">{log.description}</td>

                    <td className="p-3">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </td>

                    <td className="p-3 align-top">
                      {log.action === 'login' ? (
                        <span className="text-sm font-medium text-green-600">
                          Sesi berhasil dimulai
                        </span>
                      ) : log.action === 'logout' ? (
                        <span className="text-sm font-medium text-orange-600">
                          Sesi telah berakhir
                        </span>
                      ) : (
                        <ActivityChanges
                          oldValues={log.old_values}
                          newValues={log.new_values}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {logs.length === 0 && <p className="p-4">Belum ada aktivitas.</p>}
          </div>

          <div className="mt-4 flex gap-4">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Sebelumnya
            </button>

            <span>
              {page} / {lastPage}
            </span>

            <button disabled={page >= lastPage} onClick={() => setPage(page + 1)}>
              Berikutnya
            </button>
          </div>
        </>
      )}
    </div>
  );
}
