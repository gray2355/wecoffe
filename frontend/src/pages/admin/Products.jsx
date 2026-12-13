import { useEffect, useMemo, useState } from 'react';
import apiClient, { getData } from '../../utils/apiClient';

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Coffee,
  LoaderCircle,
  AlertCircle,
  ImagePlus,
  RefreshCw,
} from 'lucide-react';

const initialForm = {
  category_id: '',
  name: '',
  description: '',
  recommendation_tags: [],
  price: '',
  image: '',
  is_available: true,
};

const formatPrice = (price) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(price || 0));

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!imageFile) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      e.target.value = '';
      setImageFile(null);
      setError('Pilih gambar JPG, PNG, atau WEBP maksimal 2 MB.');
      return;
    }
    setError('');
    setImageFile(file);
  };
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ==============================
  // FETCH DATA
  // ==============================

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [productResponse, categoryResponse] = await Promise.all([
        apiClient.get('/products'),
        apiClient.get('/categories'),
      ]);

      setProducts(getData(productResponse));
      setCategories(getData(categoryResponse));
    } catch (err) {
      console.error(err);
      setError(err.message || 'Gagal mengambil data produk.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ==============================
  // FILTER PRODUCT
  // ==============================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const keyword = search.toLowerCase();

      const matchesSearch = product.name?.toLowerCase().includes(keyword);

      const matchesCategory =
        selectedCategory === 'all' || String(product.category?.id) === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  // ==============================
  // IMAGE URL
  // ==============================

  const getImageUrl = (image) => {
    if (!image) return '';

    if (image.startsWith('http')) {
      return image;
    }

    return `/storage/${image}`;
  };

  // ==============================
  // OPEN ADD MODAL
  // ==============================

  const handleAdd = () => {
    setImageFile(null);
    setEditingProduct(null);
    setForm(initialForm);
    setError('');
    setModalOpen(true);
  };

  // ==============================
  // OPEN EDIT MODAL
  // ==============================

  const handleEdit = (product) => {
    setImageFile(null);
    setEditingProduct(product);

    setForm({
      category_id: String(product.category?.id || ''),
      name: product.name || '',
      description: product.description || '',
      recommendation_tags: product.recommendation_tags || [],
      price: product.price || '',
      image: product.image || '',
      is_available: Boolean(product.is_available),
    });

    setError('');
    setModalOpen(true);
  };

  // ==============================
  // FORM INPUT
  // ==============================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // ==============================
  // SAVE PRODUCT
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const payload = new FormData();
      payload.append('category_id', form.category_id);
      payload.append('name', form.name.trim());
      payload.append('description', form.description);
      payload.append('recommendation_tags', JSON.stringify(form.recommendation_tags));
      payload.append('price', form.price);
      payload.append('is_available', form.is_available ? '1' : '0');
      if (imageFile) payload.append('image', imageFile);

      if (editingProduct) {
        payload.append('_method', 'PUT');
        await apiClient.post(`/products/${editingProduct.id}`, payload);

        setSuccess('Produk berhasil diperbarui.');
      } else {
        await apiClient.post('/products', payload);

        setSuccess('Produk berhasil ditambahkan.');
      }

      setModalOpen(false);
      setForm(initialForm);
      setEditingProduct(null);

      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Gagal menyimpan produk.');
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // DELETE PRODUCT
  // ==============================

  const handleDelete = (product) => {
    setError('');
    setSuccess('');
    setDeleteTarget(product);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      setError('');
      setSuccess('');

      await apiClient.delete(`/products/${deleteTarget.id}`);

      setDeleteTarget(null);
      setSuccess(`Produk "${deleteTarget.name}" berhasil dihapus.`);

      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Gagal menghapus produk.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // ==============================
  // TOGGLE AVAILABILITY
  // ==============================

  const handleToggleAvailability = async (product) => {
    try {
      setError('');
      setSuccess('');

      await apiClient.patch(`/products/${product.id}`, {
        is_available: !product.is_available,
      });

      setSuccess('Status produk berhasil diperbarui.');

      await fetchData();
    } catch (err) {
      console.error(err);
      setError(err.message || 'Gagal mengubah status produk.');
    }
  };

  return (
    <>
      {/* PAGE HEADER */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#302016]">Produk</h1>

          <p className="mt-1 text-sm text-[#8b7b6e]">Kelola data menu WeCoffee.</p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#75451f] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#94643d]"
        >
          <Plus size={17} />
          Tambah Produk
        </button>
      </div>

      {/* NOTIFICATION */}
      {success && (
        <div className="mb-5 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          <span>{success}</span>
          <button onClick={() => setSuccess('')}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && !modalOpen && (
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

      {/* FILTER AND SEARCH */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-lg border border-[#e8ddd0] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d] sm:w-56"
        >
          <option value="all">Semua Kategori</option>

          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </select>

        <div className="flex flex-1 items-center gap-2 rounded-lg border border-[#e8ddd0] bg-white px-4 py-3 focus-within:border-[#94643d]">
          <Search size={18} className="text-[#947d68]" />

          <input
            type="text"
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm outline-none placeholder:text-[#a99a8c]"
          />
        </div>

        <button
          onClick={fetchData}
          title="Muat ulang"
          className="flex items-center justify-center rounded-lg border border-[#e8ddd0] bg-white px-4 py-3 text-[#75451f] hover:bg-[#f8ebd9]"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {/* PRODUCT TABLE */}
      <div className="overflow-hidden rounded-xl border border-[#eadfd1] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#eee5db] px-5 py-4">
          <h2 className="text-sm font-bold text-[#302016]">Daftar Produk</h2>

          <span className="text-xs text-[#8b7b6e]">{filteredProducts.length} produk</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-[#f8f2e9]">
              <tr className="text-xs font-bold text-[#5d4632]">
                <th className="px-4 py-4">No</th>
                <th className="px-4 py-4">Gambar</th>
                <th className="px-4 py-4">Nama Produk</th>
                <th className="px-4 py-4">Kategori</th>
                <th className="px-4 py-4">Harga</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f0e8df]">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <LoaderCircle
                      className="mx-auto animate-spin text-[#75451f]"
                      size={30}
                    />

                    <p className="mt-3 text-sm text-[#8b7b6e]">Memuat produk...</p>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <Coffee size={35} className="mx-auto text-[#c2a88e]" />

                    <p className="mt-3 text-sm text-[#8b7b6e]">Produk tidak ditemukan.</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product, index) => (
                  <tr key={product.id} className="text-xs transition hover:bg-[#fffaf3]">
                    <td className="px-4 py-3 text-[#79685b]">{index + 1}</td>

                    <td className="px-4 py-3">
                      <div className="h-11 w-11 overflow-hidden rounded-lg bg-[#f8ebd9]">
                        {product.image ? (
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#94643d]">
                            <Coffee size={20} />
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3 font-bold text-[#302016]">{product.name}</td>

                    <td className="px-4 py-3 text-[#79685b]">
                      {product.category?.name || '-'}
                    </td>

                    <td className="px-4 py-3 font-semibold text-[#75451f]">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleAvailability(product)}
                        className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${
                          product.is_available
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {product.is_available ? 'Aktif' : 'Nonaktif'}
                      </button>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => handleEdit(product)}
                          title="Edit produk"
                          className="text-[#75451f] transition hover:text-[#b47a3c]"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(product)}
                          title="Hapus produk"
                          className="text-red-600 transition hover:text-red-800"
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
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#24170f]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-product-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[#eadfd1] bg-[#fffaf3] shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5e6d8] text-[#75451f]">
                  <Trash2 size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    id="delete-product-title"
                    className="text-lg font-extrabold text-[#302016]"
                  >
                    Hapus Produk?
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-[#8b7b6e]">
                    Tindakan ini akan menghapus produk dari daftar menu WeCoffee.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Tutup"
                  className="rounded-lg p-2 text-[#8b7b6e] transition hover:bg-[#f0e5d8] hover:text-[#493323] disabled:opacity-50"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="mt-5 rounded-xl border border-[#eadfd1] bg-white px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#a18d7b]">
                  Produk yang akan dihapus
                </p>
                <p className="mt-1 break-words text-sm font-bold text-[#493323]">
                  {deleteTarget.name}
                </p>
              </div>

              <p className="mt-4 text-xs leading-5 text-[#8b7b6e]">
                Pastikan produk yang dipilih sudah benar. Penghapusan ini tidak dapat
                dibatalkan.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#eadfd1] bg-[#fbf5ed] px-6 py-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-[#cdbba8] px-5 py-2.5 text-sm font-bold text-[#75451f] transition hover:bg-[#f0e5d8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#75451f] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#5d3519] disabled:cursor-not-allowed disabled:opacity-60"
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
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setModalOpen(false);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#fffaf3] shadow-2xl">
            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eadfd1] bg-[#fffaf3] px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#302016]">
                  {editingProduct ? 'Edit Produk' : 'Tambah Produk'}
                </h2>

                <p className="mt-1 text-xs text-[#8b7b6e]">
                  {editingProduct
                    ? 'Perbarui informasi produk WeCoffee.'
                    : 'Tambahkan menu baru ke WeCoffee.'}
                </p>
              </div>

              <button
                disabled={saving}
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-[#795d45] hover:bg-[#f0e5d8]"
              >
                <X size={21} />
              </button>
            </div>

            {/* MODAL FORM */}
            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-xs font-bold">Gambar Produk</label>
                <label className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed border-[#c9b49d] bg-[#f8f0e6] p-6 text-center text-[#94643d]">
                  {preview || form.image ? (
                    <img
                      src={preview || getImageUrl(form.image)}
                      alt="Preview produk"
                      className="h-40 w-40 rounded-lg object-cover"
                    />
                  ) : (
                    <ImagePlus size={36} />
                  )}
                  <span className="font-bold">Pilih gambar produk</span>
                  <span className="text-xs">JPG, JPEG, PNG, WEBP · Maksimal 2 MB</span>
                  <span className="rounded-lg border border-[#c9b49d] bg-white px-4 py-2 text-sm">
                    Pilih File
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="sr-only"
                  />
                  {imageFile && <span className="text-xs">{imageFile.name}</span>}
                </label>
              </div>

              {/* NAME */}
              <div>
                <label className="mb-2 block text-xs font-bold">
                  Nama Produk <span className="text-red-500">*</span>
                </label>

                <input
                  name="name"
                  type="text"
                  required
                  maxLength={255}
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Masukkan nama produk"
                  className="w-full rounded-lg border border-[#e5d8c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d]"
                />
              </div>

              {/* CATEGORY */}
              <div>
                <label className="mb-2 block text-xs font-bold">
                  Kategori <span className="text-red-500">*</span>
                </label>

                <select
                  name="category_id"
                  required
                  value={form.category_id}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-[#e5d8c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d]"
                >
                  <option value="">Pilih Kategori</option>

                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* PRICE */}
              <div>
                <label className="mb-2 block text-xs font-bold">
                  Harga (Rp) <span className="text-red-500">*</span>
                </label>

                <input
                  name="price"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.price}
                  onChange={handleChange}
                  placeholder="Contoh: 22000"
                  className="w-full rounded-lg border border-[#e5d8c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d]"
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-xs font-bold">Deskripsi</label>

                <textarea
                  name="description"
                  rows={3}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Masukkan deskripsi produk..."
                  className="w-full resize-none rounded-lg border border-[#e5d8c9] bg-white px-4 py-3 text-sm outline-none focus:border-[#94643d]"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold">
                  Karakteristik rekomendasi AI
                </label>
                <p className="mb-2 text-xs text-[#806b58]">
                  Pilih semua karakteristik yang sesuai.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'kuat',
                    'creamy',
                    'manis',
                    'matcha',
                    'cokelat',
                    'buah',
                    'gurih',
                    'mengenyangkan',
                    'ringan',
                    'menyegarkan',
                    'pahit',
                    'renyah',
                  ].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={form.recommendation_tags.includes(tag)}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          recommendation_tags: f.recommendation_tags.includes(tag)
                            ? f.recommendation_tags.filter((t) => t !== tag)
                            : [...f.recommendation_tags, tag],
                        }))
                      }
                      className={`rounded-full px-3 py-2 text-xs capitalize ${form.recommendation_tags.includes(tag) ? 'bg-[#654326] text-white' : 'bg-[#eee3d4] text-[#654326]'}`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
              {/* AVAILABILITY */}
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#e5d8c9] bg-white p-4">
                <input
                  name="is_available"
                  type="checkbox"
                  checked={form.is_available}
                  onChange={handleChange}
                  className="h-4 w-4 accent-[#75451f]"
                />

                <div>
                  <p className="text-sm font-bold">Produk Aktif</p>

                  <p className="text-xs text-[#8b7b6e]">
                    Produk dapat ditampilkan dan dipesan pelanggan.
                  </p>
                </div>
              </label>

              {/* ERROR */}
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="flex justify-end gap-3 border-t border-[#eadfd1] pt-5">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-[#bda78f] px-6 py-3 text-sm font-bold text-[#75451f] transition hover:bg-[#f0e5d8] disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-[#75451f] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#94643d] disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      {editingProduct ? 'Simpan Perubahan' : 'Simpan'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Products;
