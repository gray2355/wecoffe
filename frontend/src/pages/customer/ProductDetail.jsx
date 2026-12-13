import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingCart,
  Plus,
  Minus,
  Coffee,
  LoaderCircle,
  ChevronRight,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

import usePageSeo, { getSeoOrigin } from '../../hooks/usePageSeo';
import { getProductSeo } from '../../utils/seoHelpers';
import useAsyncData from '../../hooks/useAsyncData';
import { fetchProduct } from '../../services/productService';
import { getUserRole } from '../../utils/authHelpers';
import { formatPrice as formatRupiah } from '../../utils/menuHelpers';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import CustomerHeader from '../../components/customer/CustomerHeader';

const SIZE_OPTIONS = [
  { label: 'Regular', additionalPrice: 0 },
  { label: 'Large', additionalPrice: 4000 },
];

const SUGAR_OPTIONS = ['0%', '25%', '50%', '75%', '100%'];

const ICE_OPTIONS = ['Normal', 'Less Ice', 'No Ice'];

const CUSTOMER_ROLES = ['customer', 'member', 'pelanggan'];

const NOTIFICATION_DURATION = 3000;

const getProductName = (product) => product?.name || product?.nama || 'Produk';

const getCategoryName = (product) =>
  typeof product?.category === 'string'
    ? product.category
    : product?.category?.name || product?.category_name || 'Menu';

const getProductImage = (product) => {
  const image =
    product?.image_url || product?.image || product?.photo || product?.image_path || '';
  if (!image || image.startsWith('http') || image.startsWith('/')) return image;
  return `/storage/${image}`;
};

function ProductDetail() {
  const { id } = useParams();

  const { user, isAuthenticated } = useAuth();

  // Menggunakan CartContext
  const { addToCart: addCartItem } = useCart();

  const loadProduct = useCallback((signal) => fetchProduct(id, signal), [id]);
  const {
    data: product,
    status,
    isLoading: loading,
    error,
    errorStatus,
  } = useAsyncData(loadProduct, null, 'Gagal memuat detail produk.');

  const seo = useMemo(
    () =>
      getProductSeo({
        product,
        productId: id,
        status,
        errorStatus,
        origin: getSeoOrigin(),
      }),
    [product, id, status, errorStatus],
  );
  usePageSeo(seo);

  // Pilihan produk
  const [selectedSize, setSelectedSize] = useState('Regular');
  const [selectedSugar, setSelectedSugar] = useState('50%');
  const [selectedIce, setSelectedIce] = useState('Normal');
  const [quantity, setQuantity] = useState(1);

  // Interaksi pengguna
  const [isFavorite, setIsFavorite] = useState(false);
  const [notification, setNotification] = useState(null);

  const isSnack = getCategoryName(product).trim().toLowerCase() === 'snack';

  const selectedSizeOption = SIZE_OPTIONS.find((option) => option.label === selectedSize);

  const basePrice = Number(product?.price || product?.harga || 0);

  const additionalPrice = isSnack ? 0 : selectedSizeOption?.additionalPrice || 0;

  const unitPrice = basePrice + additionalPrice;

  const totalPrice = unitPrice * quantity;

  useEffect(() => {
    if (!notification) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setNotification(null);
    }, NOTIFICATION_DURATION);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [notification]);

  const showNotification = (type, message) => {
    setNotification({
      type,
      message,
    });
  };

  const updateQuantity = (amount) => {
    setQuantity((previousQuantity) => Math.max(1, previousQuantity + amount));
  };

  const isCustomerLoggedIn =
    isAuthenticated && CUSTOMER_ROLES.includes(getUserRole(user));

  const isAvailable = product?.is_available !== false;

  const addToCart = () => {
    if (!product || !isAvailable) {
      return;
    }

    // Customer harus login terlebih dahulu
    if (!isCustomerLoggedIn) {
      showNotification('warning', 'Login untuk memesan.');

      return;
    }

    try {
      const cartItem = {
        product_id: product.id,
        name: getProductName(product),
        price: unitPrice,
        base_price: basePrice,
        image: getProductImage(product),
        category_name: getCategoryName(product),
        isSnack,
        size: isSnack ? 'Porsi' : selectedSize,
        sugar: isSnack ? '-' : selectedSugar,
        ice: isSnack ? '-' : selectedIce,
        quantity,
      };

      // Menyimpan melalui CartContext
      addCartItem(cartItem);

      showNotification('success', 'Produk berhasil ditambahkan ke keranjang.');
    } catch (error) {
      console.error('Gagal menambahkan produk ke keranjang:', error);

      showNotification('error', 'Produk gagal ditambahkan ke keranjang.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fffaf3] text-[#493323]">
        <CustomerHeader />

        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
          <LoaderCircle size={38} className="animate-spin text-[#94653e]" />

          <p className="text-sm text-[#887765]">Memuat detail produk...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#fffaf3] text-[#493323]">
        <CustomerHeader />

        <div className="mx-auto max-w-5xl px-5 py-20 text-center">
          <Coffee size={45} className="mx-auto mb-4 text-[#94653e]" />

          <h1 className="text-xl font-bold">Produk tidak ditemukan</h1>

          <p className="mt-2 text-sm text-[#887765]">
            {error || 'Produk yang kamu cari tidak tersedia.'}
          </p>

          <Link
            to="/menu"
            className="mt-6 inline-flex rounded-xl bg-[#704525] px-6 py-3 font-bold text-white hover:bg-[#94653e]"
          >
            Kembali ke Menu
          </Link>
        </div>
      </div>
    );
  }

  const productName = getProductName(product);
  const productImage = getProductImage(product);
  const categoryName = getCategoryName(product);

  return (
    <div className="min-h-screen bg-[#fffaf3] text-[#493323]">
      <CustomerHeader />

      <main className="mx-auto max-w-[1200px] px-5 pb-16 pt-7 md:px-8">
        {/* BREADCRUMB */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[#887765]">
          <Link to="/menu" className="hover:text-[#94653e]">
            Menu
          </Link>

          <ChevronRight size={15} />

          <span>{categoryName}</span>

          <ChevronRight size={15} />

          <span className="font-semibold text-[#493323]">{productName}</span>
        </div>

        <div className="grid gap-8 md:grid-cols-2 md:gap-10">
          {/* GAMBAR PRODUK */}
          <section>
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#eadfce] bg-[#f3e8da] md:aspect-[4/4.2]">
              {productImage ? (
                <img
                  src={productImage}
                  alt={productName}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[#94653e]">
                  <Coffee size={90} strokeWidth={1.2} />
                </div>
              )}

              <button
                type="button"
                onClick={() => setIsFavorite((previous) => !previous)}
                aria-label="Tambah ke favorit"
                aria-pressed={isFavorite}
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 shadow-md transition hover:scale-105"
              >
                <Heart
                  size={22}
                  className={isFavorite ? 'fill-red-500 text-red-500' : 'text-[#493323]'}
                />
              </button>
            </div>
          </section>

          {/* INFORMASI PRODUK */}
          <section className="flex flex-col">
            {/* NAMA DAN HARGA */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-extrabold">{productName}</h1>

                <p className="mt-1 text-xl font-bold text-[#704525]">
                  {formatRupiah(basePrice)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFavorite((previous) => !previous)}
                aria-label="Tambah ke favorit"
                aria-pressed={isFavorite}
                className="hidden rounded-full p-2 transition hover:bg-[#f1e5d5] md:block"
              >
                <Heart
                  size={24}
                  className={isFavorite ? 'fill-red-500 text-red-500' : 'text-[#493323]'}
                />
              </button>
            </div>

            {/* DESKRIPSI */}
            <p className="mt-4 text-sm leading-6 text-[#806e5c]">
              {product.description || 'Nikmati sajian pilihan dari WeCoffee.'}
            </p>

            {isSnack ? (
              <div className="mt-6 rounded-xl bg-[#f3e8da] p-4 text-sm">
                <p className="font-bold">Porsi</p>
                <p className="mt-1">1 porsi · {formatRupiah(basePrice)}</p>
              </div>
            ) : (
              <>
                {/* PILIHAN UKURAN */}
                <div className="mt-6">
                  <h2 className="mb-3 text-sm font-bold">Ukuran</h2>

                  <div className="flex flex-wrap gap-2">
                    {SIZE_OPTIONS.map((option) => (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setSelectedSize(option.label)}
                        aria-pressed={selectedSize === option.label}
                        className={`rounded-xl px-5 py-2 text-sm font-semibold transition ${
                          selectedSize === option.label
                            ? 'bg-[#704525] text-white'
                            : 'bg-[#f3e8da] text-[#493323] hover:bg-[#ead8c2]'
                        }`}
                      >
                        {option.label}

                        {option.additionalPrice > 0 &&
                          ` +${formatRupiah(option.additionalPrice)}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* TINGKAT GULA */}
                <div className="mt-6">
                  <h2 className="mb-3 text-sm font-bold">Tingkat Gula</h2>

                  <div className="grid grid-cols-5 gap-2">
                    {SUGAR_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedSugar(option)}
                        aria-pressed={selectedSugar === option}
                        className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                          selectedSugar === option
                            ? 'bg-[#704525] text-white'
                            : 'bg-[#f3e8da] text-[#493323] hover:bg-[#ead8c2]'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* PILIHAN ES */}
                <div className="mt-6">
                  <h2 className="mb-3 text-sm font-bold">Es</h2>

                  <div className="flex flex-wrap gap-2">
                    {ICE_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedIce(option)}
                        aria-pressed={selectedIce === option}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                          selectedIce === option
                            ? 'bg-[#704525] text-white'
                            : 'bg-[#f3e8da] text-[#493323] hover:bg-[#ead8c2]'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* JUMLAH DAN TOMBOL KERANJANG */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {/* PENGATUR JUMLAH */}
              <div className="flex items-center rounded-xl border border-[#eadfce] bg-white">
                <button
                  type="button"
                  onClick={() => updateQuantity(-1)}
                  disabled={quantity <= 1}
                  aria-label="Kurangi jumlah"
                  className="p-3 disabled:opacity-40"
                >
                  <Minus size={16} />
                </button>

                <span className="min-w-8 text-center font-bold">{quantity}</span>

                <button
                  type="button"
                  onClick={() => updateQuantity(1)}
                  aria-label="Tambah jumlah"
                  className="p-3"
                >
                  <Plus size={16} />
                </button>
              </div>

              {/* TOMBOL TAMBAH KE KERANJANG */}
              <button
                type="button"
                onClick={addToCart}
                disabled={!isAvailable}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#704525] px-5 py-3 font-bold text-white shadow-md transition hover:bg-[#94653e] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                <ShoppingCart size={19} />

                {isAvailable
                  ? `Tambah ke Keranjang · ${formatRupiah(totalPrice)}`
                  : 'Produk Tidak Tersedia'}
              </button>
            </div>

            {/* NOTIFIKASI */}
            {notification && (
              <div
                role="alert"
                className={`mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
                  notification.type === 'success'
                    ? 'border-green-200 bg-green-50 text-green-700'
                    : notification.type === 'warning'
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {notification.type === 'success' ? (
                  <CheckCircle size={19} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={19} className="mt-0.5 shrink-0" />
                )}

                <div>
                  {notification.message}

                  {notification.type === 'warning' && (
                    <div className="mt-1">
                      <Link
                        to="/login"
                        className="font-bold underline underline-offset-2"
                      >
                        Login sekarang
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default ProductDetail;
