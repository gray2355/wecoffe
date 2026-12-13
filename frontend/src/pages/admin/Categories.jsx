import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Tags,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  Coffee,
  Package,
} from 'lucide-react';
import apiClient, { getData } from '../../utils/apiClient';

const initialForm = {
  name: '',
  description: '',
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteNotice, setDeleteNotice] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [categoryResponse, productResponse] = await Promise.all([
        apiClient.get('/categories'),
        apiClient.get('/products'),
      ]);

      const categoryData = getData(categoryResponse);
      const productData = getData(productResponse);

      setCategories(Array.isArray(categoryData) ? categoryData : []);
      setProducts(Array.isArray(productData) ? productData : []);
    } catch (err) {
      console.error('Category Error:', err);
      setError(err.message || 'Gagal mengambil data kategori.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return categories;

    return categories.filter((category) =>
      [category.name, category.description].some((value) =>
        String(value || '')
          .toLowerCase()
          .includes(keyword),
      ),
    );
  }, [categories, search]);

  const getProductCount = (categoryId) =>
    products.filter((product) => Number(product.category?.id) === Number(categoryId))
      .length;

  const handleAdd = () => {
    setEditingCategory(null);
    setForm(initialForm);
    setError('');
    setModalOpen(true);
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || '',
      description: category.description || '',
    });
    setError('');
    setModalOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || null,
      };

      if (editingCategory) {
        await apiClient.put(`/categories/${editingCategory.id}`, payload);
        setSuccess('Kategori berhasil diperbarui.');
      } else {
        await apiClient.post('/categories', payload);
        setSuccess('Kategori berhasil ditambahkan.');
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingCategory(null);
      await fetchCategories();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Gagal menyimpan kategori.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (category) => {
    const productCount = getProductCount(category.id);

    if (productCount > 0) {
      setDeleteNotice({ category, productCount });
      return;
    }

    setDeleteTarget(category);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setError('');
      setSuccess('');

      await apiClient.delete(`/categories/${deleteTarget.id}`);

      setDeleteTarget(null);
      setSuccess(`Kategori "${deleteTarget.name}" berhasil dihapus.`);
      await fetchCategories();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Gagal menghapus kategori.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    // AdminLayout sudah dipasang satu kali di App.jsx.
    // Halaman ini hanya merender kontennya agar sidebar tidak terduplikasi.
    <div className="mx-auto w-full max-w-[1500px] space-y-6">
      {/* HEADER */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3E9DE] text-[#75451F] sm:hidden">
              <Tags size={21} />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#302016]">
              Kategori
            </h1>
          </div>
          <p className="mt-1 text-sm text-[#8B7B6E]">Kelola kategori menu WeCoffee.</p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#75451F] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#5F381D] focus:outline-none focus:ring-4 focus:ring-[#75451F]/15"
        >
          <Plus size={18} />
          Tambah Kategori
        </button>
      </header>

      {/* NOTIFICATIONS */}
      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess('')}
            aria-label="Tutup notifikasi"
            className="rounded-md p-1 hover:bg-green-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && !modalOpen && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="flex items-center gap-2">
            <AlertCircle size={17} />
            {error}
          </span>
          <button
            type="button"
            onClick={() => setError('')}
            aria-label="Tutup pesan error"
            className="rounded-md p-1 hover:bg-red-100"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex min-h-[112px] items-center gap-4 rounded-2xl border border-[#E8DDCF] bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
            <Tags size={23} />
          </div>
          <div>
            <p className="text-sm text-[#8B7B6E]">Total Kategori</p>
            <p className="mt-1 text-2xl font-extrabold leading-none text-[#302016]">
              {categories.length}
            </p>
          </div>
        </div>

        <div className="flex min-h-[112px] items-center gap-4 rounded-2xl border border-[#E8DDCF] bg-white p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
            <Package size={23} />
          </div>
          <div>
            <p className="text-sm text-[#8B7B6E]">Total Produk</p>
            <p className="mt-1 text-2xl font-extrabold leading-none text-[#302016]">
              {products.length}
            </p>
          </div>
        </div>
      </section>

      {/* SEARCH AND REFRESH */}
      <section className="flex flex-col gap-3 sm:flex-row">
        <div className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-[#E8DDCF] bg-white px-4 transition focus-within:border-[#94643D] focus-within:ring-4 focus-within:ring-[#94643D]/10">
          <Search size={19} className="shrink-0 text-[#947D68]" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama atau deskripsi kategori..."
            className="w-full bg-transparent py-3 text-sm text-[#493323] outline-none placeholder:text-[#A99A8C]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Hapus pencarian"
              className="rounded-md p-1 text-[#947D68] hover:bg-[#F8F2E9]"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={fetchCategories}
          disabled={loading}
          title="Muat ulang kategori"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#E8DDCF] bg-white px-5 text-sm font-semibold text-[#75451F] transition hover:bg-[#FAF5EE] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
          <span className="sm:hidden">Refresh Data</span>
        </button>
      </section>

      {/* CATEGORY TABLE */}
      <section className="overflow-hidden rounded-2xl border border-[#E8DDCF] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-[#EEE5DB] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-[#302016]">Daftar Kategori</h2>
            <p className="mt-1 text-xs text-[#8B7B6E]">
              Kelola kategori dan lihat jumlah produk di setiap kategori.
            </p>
          </div>
          <span className="w-fit rounded-full bg-[#F8EBD9] px-3 py-1.5 text-xs font-bold text-[#75451F]">
            {filteredCategories.length} kategori
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="bg-[#F8F3E9]">
              <tr className="text-xs font-bold uppercase tracking-wide text-[#6F5742]">
                <th className="w-16 px-5 py-4">No</th>
                <th className="min-w-[210px] px-5 py-4">Nama Kategori</th>
                <th className="px-5 py-4">Deskripsi</th>
                <th className="w-40 px-5 py-4">Jumlah Produk</th>
                <th className="w-28 px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#F0E8DF]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <LoaderCircle
                      size={30}
                      className="mx-auto animate-spin text-[#75451F]"
                    />
                    <p className="mt-3 text-sm text-[#8B7B6E]">Memuat kategori...</p>
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8EBD9] text-[#94643D]">
                      <Tags size={23} />
                    </div>
                    <p className="mt-3 font-semibold text-[#493323]">
                      Kategori tidak ditemukan
                    </p>
                    <p className="mt-1 text-xs text-[#8B7B6E]">
                      Coba gunakan kata kunci pencarian lain.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category, index) => (
                  <tr key={category.id} className="transition-colors hover:bg-[#FFFCF8]">
                    <td className="px-5 py-4 text-sm text-[#8B7B6E]">{index + 1}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
                          <Coffee size={20} />
                        </div>
                        <span className="text-sm font-bold text-[#302016]">
                          {category.name}
                        </span>
                      </div>
                    </td>

                    <td className="max-w-[360px] px-5 py-4 text-sm text-[#79685B]">
                      <p className="line-clamp-2">{category.description || '-'}</p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex whitespace-nowrap rounded-full bg-[#F8EBD9] px-3 py-1.5 text-xs font-bold text-[#75451F]">
                        {getProductCount(category.id)} Produk
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(category)}
                          title="Edit kategori"
                          aria-label={`Edit kategori ${category.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-[#75451F] transition hover:bg-[#F8EBD9] hover:text-[#A66C32]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(category)}
                          title="Hapus kategori"
                          aria-label={`Hapus kategori ${category.name}`}
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50 hover:text-red-800"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredCategories.length > 0 && (
          <div className="border-t border-[#EEE5DB] bg-[#FFFCF8] px-5 py-3">
            <p className="text-xs text-[#8B7B6E]">
              Menampilkan {filteredCategories.length} dari {categories.length} kategori.
            </p>
          </div>
        )}
      </section>

      {/* CATEGORY IN USE NOTICE */}
      {deleteNotice && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#24170F]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDeleteNotice(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="category-in-use-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E8DDCF] bg-[#FFFCF8] shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
                  <AlertCircle size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <h2
                    id="category-in-use-title"
                    className="text-lg font-extrabold text-[#302016]"
                  >
                    Kategori Tidak Dapat Dihapus
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[#8B7B6E]">
                    Kategori ini masih digunakan oleh produk sehingga belum bisa dihapus.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteNotice(null)}
                  aria-label="Tutup pemberitahuan"
                  className="rounded-lg p-2 text-[#8B7B6E] transition hover:bg-[#F0E5D8] hover:text-[#493323]"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-[#E8DDCF] bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A18D7B]">
                  Kategori
                </p>
                <p className="mt-1 font-bold text-[#493323]">
                  {deleteNotice.category.name}
                </p>
                <div className="mt-3 flex items-center justify-between border-t border-[#F0E8DF] pt-3">
                  <span className="text-sm text-[#8B7B6E]">Produk yang menggunakan</span>
                  <span className="rounded-full bg-[#F8EBD9] px-3 py-1 text-xs font-bold text-[#75451F]">
                    {deleteNotice.productCount} Produk
                  </span>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-[#8B7B6E]">
                Pindahkan produk tersebut ke kategori lain atau hapus produk terkait
                terlebih dahulu, kemudian coba lagi.
              </p>
            </div>

            <div className="flex justify-end border-t border-[#EADFD1] bg-[#FBF5ED] px-6 py-4">
              <button
                type="button"
                onClick={() => setDeleteNotice(null)}
                className="rounded-xl bg-[#75451F] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#5F381D] focus:outline-none focus:ring-4 focus:ring-[#75451F]/15"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CATEGORY CONFIRMATION */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#24170F]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) setDeleteTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-category-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E8DDCF] bg-[#FFFCF8] shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F8EBD9] text-[#75451F]">
                  <Trash2 size={23} />
                </div>
                <div className="min-w-0 flex-1">
                  <h2
                    id="delete-category-title"
                    className="text-lg font-extrabold text-[#302016]"
                  >
                    Hapus Kategori?
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[#8B7B6E]">
                    Apakah kamu yakin ingin menghapus kategori ini?
                  </p>
                </div>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Tutup modal"
                  className="rounded-lg p-2 text-[#8B7B6E] transition hover:bg-[#F0E5D8] disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-[#E8DDCF] bg-white px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#A18D7B]">
                  Kategori yang akan dihapus
                </p>
                <p className="mt-1 break-words text-sm font-bold text-[#493323]">
                  {deleteTarget.name}
                </p>
              </div>
              <p className="mt-4 text-xs leading-5 text-[#8B7B6E]">
                Penghapusan kategori ini tidak dapat dibatalkan.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#EADFD1] bg-[#FBF5ED] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#D8C6B3] px-5 py-2.5 text-sm font-bold text-[#75451F] transition hover:bg-[#F5EBDD] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#75451F] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5F381D] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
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

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#24170F]/50 p-4 backdrop-blur-[2px]">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[#E8DDCF] bg-[#FFFCF8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EADFD1] px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#302016]">
                  {editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
                </h2>
                <p className="mt-1 text-xs text-[#8B7B6E]">
                  {editingCategory
                    ? 'Perbarui informasi kategori.'
                    : 'Tambahkan kategori menu baru.'}
                </p>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-[#795D45] transition hover:bg-[#F0E5D8] disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="category-name"
                  className="mb-2 block text-sm font-bold text-[#493323]"
                >
                  Nama Kategori <span className="text-red-500">*</span>
                </label>
                <input
                  id="category-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Contoh: Coffee"
                  maxLength={255}
                  required
                  className="w-full rounded-xl border border-[#E5D8C9] bg-white px-4 py-3 text-sm text-[#493323] outline-none transition placeholder:text-[#A99A8C] focus:border-[#94643D] focus:ring-4 focus:ring-[#94643D]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="category-description"
                  className="mb-2 block text-sm font-bold text-[#493323]"
                >
                  Deskripsi
                </label>
                <textarea
                  id="category-description"
                  name="description"
                  rows={4}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Masukkan deskripsi kategori..."
                  className="w-full resize-none rounded-xl border border-[#E5D8C9] bg-white px-4 py-3 text-sm text-[#493323] outline-none transition placeholder:text-[#A99A8C] focus:border-[#94643D] focus:ring-4 focus:ring-[#94643D]/10"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#EADFD1] pt-5 sm:flex-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#D8C6B3] px-5 py-3 text-sm font-bold text-[#75451F] transition hover:bg-[#F5EBDD] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving || !form.name.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#75451F] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#5F381D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {editingCategory ? 'Simpan Perubahan' : 'Simpan Kategori'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
