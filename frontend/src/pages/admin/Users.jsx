import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient, { getData } from '../../utils/apiClient';
import { Trash2, X, AlertCircle, LoaderCircle } from 'lucide-react';

// Mengambil nama role, mendukung format string maupun object
const getRoleName = (user) => {
  const role = typeof user.role === 'string' ? user.role : user.role?.name || '';

  return role.trim();
};

// Mengecek apakah pengguna adalah Admin
const isAdmin = (user) => {
  return getRoleName(user).toLowerCase() === 'admin';
};

// Menampilkan label role
const getRoleLabel = (user) => {
  return isAdmin(user) ? 'Administrator' : 'Pelanggan';
};

const formatDate = (date) => {
  if (!date) return '-';

  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteNotice, setDeleteNotice] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Member',
  });

  const [formError, setFormError] = useState('');

  // Mengambil data pengguna dari backend
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await apiClient.get('/admin/users', {
        params: {
          page,
          search: search.trim() || undefined,
          role: roleFilter !== 'all' ? roleFilter : undefined,
        },
      });

      const data = getData(response);

      setUsers(Array.isArray(data) ? data : []);
      setLastPage(response.data?.meta?.last_page || 1);
      setTotal(response.data?.meta?.total ?? data.length);
    } catch (err) {
      setError(err.message || 'Gagal mengambil data pengguna.');
      setUsers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, search, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Statistik berdasarkan data yang diterima
  const totalAdmins = useMemo(() => users.filter(isAdmin).length, [users]);

  const totalCustomers = useMemo(
    () => users.filter((user) => !isAdmin(user)).length,
    [users],
  );

  // Buka modal tambah pengguna
  const openAddModal = () => {
    setEditingUser(null);

    setForm({
      name: '',
      email: '',
      password: '',
      role: 'Member',
    });

    setFormError('');
    setShowModal(true);
  };

  // Buka modal edit pengguna
  const openEditModal = (user) => {
    setEditingUser(user);

    setForm({
      name: user.name || '',
      email: user.email || '',
      password: '',
      role: isAdmin(user) ? 'Admin' : 'Member',
    });

    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Tambah atau edit pengguna
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!name || !email) {
      setFormError('Nama dan email wajib diisi.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Format email tidak valid.');
      return;
    }

    if (!editingUser && form.password.length < 8) {
      setFormError('Password minimal 8 karakter.');
      return;
    }

    const payload = {
      name,
      email,
      role: form.role,
    };

    if (form.password.trim()) {
      payload.password = form.password;
    }

    try {
      setSaving(true);

      if (editingUser) {
        await apiClient.put(`/admin/users/${editingUser.id}`, payload);
      } else {
        await apiClient.post('/admin/users', payload);
      }

      closeModal();
      await loadUsers();

      alert(
        editingUser ? 'Pengguna berhasil diperbarui.' : 'Pengguna berhasil ditambahkan.',
      );
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan pengguna.');
    } finally {
      setSaving(false);
    }
  };

  // Membuka konfirmasi hapus pengguna
  const handleDelete = (user) => {
    if (isAdmin(user) && totalAdmins <= 1) {
      setDeleteNotice('Tidak dapat menghapus satu-satunya akun administrator.');
      return;
    }

    setError('');
    setSuccess('');
    setDeleteTarget(user);
  };

  // Menjalankan penghapusan setelah dikonfirmasi
  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeletingId(deleteTarget.id);
      setError('');
      setSuccess('');

      await apiClient.delete(`/admin/users/${deleteTarget.id}`);

      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      setSuccess(`Akun "${deletedName}" berhasil dihapus.`);

      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadUsers();
      }
    } catch (err) {
      setDeleteTarget(null);
      setError(err.message || 'Gagal menghapus pengguna.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-sm font-medium text-[#a18469]">ADMIN / PENGGUNA</p>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#493323]">Manajemen Pengguna</h1>

            <p className="mt-1 text-sm text-[#8b7765]">
              Kelola akun administrator dan pelanggan SIPGO.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="rounded-xl bg-[#493323] px-5 py-3 text-sm font-semibold text-white hover:bg-[#654a35]"
          >
            + Tambah Pengguna
          </button>
        </div>
      </div>

      {/* Statistik */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-[#eadfd2] bg-white p-5">
          <p className="text-sm text-[#8b7765]">Total Pengguna</p>
          <h2 className="mt-3 text-3xl font-bold text-[#493323]">{total}</h2>
        </div>

        <div className="rounded-2xl border border-[#eadfd2] bg-white p-5">
          <p className="text-sm text-[#8b7765]">Admin di Halaman Ini</p>
          <h2 className="mt-3 text-3xl font-bold text-[#493323]">{totalAdmins}</h2>
        </div>

        <div className="rounded-2xl border border-[#eadfd2] bg-white p-5">
          <p className="text-sm text-[#8b7765]">Pelanggan di Halaman Ini</p>
          <h2 className="mt-3 text-3xl font-bold text-[#493323]">{totalCustomers}</h2>
        </div>
      </div>

      {/* Pencarian dan Filter */}
      <div className="rounded-2xl border border-[#eadfd2] bg-white p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#493323]">
              Cari Pengguna
            </label>

            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama atau email..."
              className="w-full rounded-xl border border-[#e5d7c8] px-4 py-3 text-sm outline-none focus:border-[#8b6545]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#493323]">
              Filter Role
            </label>

            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-[#e5d7c8] bg-white px-4 py-3 text-sm outline-none focus:border-[#8b6545]"
            >
              <option value="all">Semua Role</option>
              <option value="Admin">Administrator</option>
              <option value="Member">Pelanggan</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifikasi berhasil */}
      {success && (
        <div className="rounded-xl border border-[#d8e8d7] bg-[#f0f7ee] px-4 py-3 text-sm font-medium text-[#35633a]">
          {success}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button onClick={loadUsers} className="font-semibold underline">
            Coba Lagi
          </button>
        </div>
      )}

      {/* Tabel Pengguna */}
      <div className="overflow-hidden rounded-2xl border border-[#eadfd2] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eee3d7] px-5 py-4">
          <h2 className="font-bold text-[#493323]">Daftar Pengguna</h2>

          <button
            onClick={loadUsers}
            disabled={loading}
            className="text-sm font-semibold text-[#654a35] hover:underline disabled:opacity-50"
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-sm text-[#8b7765]">
            Memuat data pengguna...
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl">👤</div>
            <p className="mt-3 font-semibold text-[#493323]">Pengguna tidak ditemukan</p>
            <p className="mt-1 text-sm text-[#9b8877]">
              Belum ada data pengguna yang sesuai.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-[#fbf7f2] text-[#806a57]">
                  <tr>
                    <th className="px-5 py-4">Pengguna</th>
                    <th className="px-5 py-4">Email</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Tanggal Bergabung</th>
                    <th className="px-5 py-4 text-center">Aksi</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#f0e8df]">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-[#fdfaf7]">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eee1d3] font-bold text-[#654a35]">
                            {user.name?.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <p className="font-semibold text-[#493323]">{user.name}</p>

                            <p className="mt-1 text-xs text-[#9b8877]">ID: {user.id}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-[#705b49]">{user.email}</td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            isAdmin(user)
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {getRoleLabel(user)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-xs text-[#8b7765]">
                        {formatDate(user.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => openEditModal(user)}
                            className="rounded-lg border border-[#d8c4b0] px-3 py-2 text-xs font-semibold text-[#654a35] hover:bg-[#f8f0e8]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(user)}
                            disabled={deletingId === user.id}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === user.id ? 'Menghapus...' : 'Hapus'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee3d7] px-5 py-4">
              <p className="text-xs text-[#9b8877]">Total {total} pengguna</p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-[#e5d7c8] px-4 py-2 text-sm disabled:opacity-40"
                >
                  Sebelumnya
                </button>

                <span className="text-sm font-semibold text-[#493323]">
                  {page} / {lastPage}
                </span>

                <button
                  disabled={page >= lastPage}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-[#e5d7c8] px-4 py-2 text-sm disabled:opacity-40"
                >
                  Berikutnya
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal Konfirmasi Hapus Pengguna */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#24170F]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deletingId) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E8DDCF] bg-[#FFFCF8] shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
                  <Trash2 size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    id="delete-user-title"
                    className="text-lg font-extrabold text-[#302016]"
                  >
                    Hapus Akun Pengguna?
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[#8B7B6E]">
                    Apakah kamu yakin ingin menghapus akun ini?
                  </p>
                </div>

                <button
                  type="button"
                  disabled={Boolean(deletingId)}
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Tutup"
                  className="rounded-lg p-2 text-[#8B7B6E] transition hover:bg-[#F0E5D8] hover:text-[#493323] disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-[#E8DDCF] bg-white px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A18D7B]">
                  Akun yang akan dihapus
                </p>
                <p className="mt-1 break-words text-sm font-bold text-[#493323]">
                  {deleteTarget.name}
                </p>
                <p className="mt-1 break-all text-xs text-[#8B7B6E]">
                  {deleteTarget.email}
                </p>
                <span className="mt-3 inline-flex rounded-full bg-[#F8EBD9] px-3 py-1 text-xs font-bold text-[#75451F]">
                  {getRoleLabel(deleteTarget)}
                </span>
              </div>

              <p className="mt-4 text-xs leading-5 text-[#8B7B6E]">
                Penghapusan akun ini tidak dapat dibatalkan.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#EADFD1] bg-[#FBF5ED] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#D8C6B3] px-5 py-2.5 text-sm font-bold text-[#75451F] transition hover:bg-[#F5EBDD] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={confirmDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#75451F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5F381D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Menghapus...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Ya, Hapus
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pemberitahuan akun admin terakhir */}
      {deleteNotice && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#24170F]/55 p-4 backdrop-blur-[2px]">
          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E8DDCF] bg-[#FFFCF8] shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#302016]">
                    Akun Tidak Dapat Dihapus
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#8B7B6E]">{deleteNotice}</p>
                </div>
              </div>
            </div>
            <div className="flex justify-end border-t border-[#EADFD1] bg-[#FBF5ED] px-6 py-4">
              <button
                type="button"
                onClick={() => setDeleteNotice('')}
                className="rounded-xl bg-[#75451F] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#5F381D]"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah dan Edit */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#eee3d7] p-5">
              <div>
                <h2 className="text-lg font-bold text-[#493323]">
                  {editingUser ? 'Edit Pengguna' : 'Tambah Pengguna'}
                </h2>

                <p className="mt-1 text-sm text-[#9b8877]">
                  Lengkapi informasi akun pengguna.
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg px-3 py-2 text-xl text-[#806a57] hover:bg-[#f5eee7]"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#493323]">
                  Nama Lengkap
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  className="w-full rounded-xl border border-[#e5d7c8] px-4 py-3 text-sm outline-none focus:border-[#8b6545]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#493323]">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="contoh@email.com"
                  className="w-full rounded-xl border border-[#e5d7c8] px-4 py-3 text-sm outline-none focus:border-[#8b6545]"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#493323]">
                  Password {editingUser && '(Kosongkan jika tidak diubah)'}
                </label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimal 8 karakter"
                  minLength={8}
                  required={!editingUser}
                  className="w-full rounded-xl border border-[#e5d7c8] px-4 py-3 text-sm outline-none focus:border-[#8b6545]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#493323]">
                  Role
                </label>

                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#e5d7c8] bg-white px-4 py-3 text-sm outline-none focus:border-[#8b6545]"
                >
                  <option value="Member">Pelanggan</option>
                  <option value="Admin">Administrator</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#eee3d7] pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#e5d7c8] px-5 py-3 text-sm font-semibold text-[#705b49]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#493323] px-5 py-3 text-sm font-semibold text-white hover:bg-[#654a35] disabled:opacity-50"
                >
                  {saving
                    ? 'Menyimpan...'
                    : editingUser
                      ? 'Simpan Perubahan'
                      : 'Tambah Pengguna'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
