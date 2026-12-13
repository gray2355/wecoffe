import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  LoaderCircle,
  Minus,
  Plus,
  ShoppingCart,
  RefreshCw,
  Check,
} from 'lucide-react';

import CustomerHeader from '../../components/customer/CustomerHeader';
import apiClient, { getData } from '../../utils/apiClient';

// ========================================
// CONSTANTS
// ========================================

const CART_STORAGE_KEY = 'sipgo_cart';
const FALLBACK_IMAGE = 'https://placehold.co/600x600?text=WeCoffee';

const SIZE_OPTIONS = [
  { label: 'Regular', additionalPrice: 0 },
  { label: 'Large', additionalPrice: 4000 },
];

const SUGAR_OPTIONS = ['0%', '25%', '50%', '75%', '100%'];

const ICE_OPTIONS = ['Normal', 'Less Ice', 'No Ice'];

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

const getProductName = (product) => {
  return product?.name || product?.product_name || 'Produk';
};

const getProductPrice = (product) => {
  return Number(product?.price) || 0;
};

const getProductImage = (product) => {
  return product?.image_url || product?.image || product?.photo || FALLBACK_IMAGE;
};

const getProductDescription = (product) => {
  return (
    product?.description ||
    product?.detail ||
    'Nikmati sajian pilihan dari WeCoffee dengan rasa yang istimewa.'
  );
};

const getInitialCart = () => {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    const parsedCart = JSON.parse(savedCart || '[]');

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch {
    return [];
  }
};

// ========================================
// OPTION SELECTOR
// ========================================

function OptionSelector({
  title,
  options,
  selectedValue,
  onSelect,
  getLabel = (option) => option,
}) {
  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-[#493323]">{title}</h3>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const label = getLabel(option);
          const isSelected = selectedValue === label;

          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelect(label)}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? 'border-[#684326] bg-[#684326] text-white'
                  : 'border-[#e9e0d5] bg-white text-[#684326] hover:border-[#94653e]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

// ========================================
// PRODUCT DETAIL PAGE
// ========================================

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // ========================================
  // STATE
  // ========================================

  const [product, setProduct] = useState(null);

  const [selectedSize, setSelectedSize] = useState('Regular');
  const [selectedSugar, setSelectedSugar] = useState('50%');
  const [selectedIce, setSelectedIce] = useState('Normal');

  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  // ========================================
  // FETCH PRODUCT
  // ========================================

  const fetchProduct = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');

      const response = await apiClient.get(`/products/${id}`);
      const productData = getData(response);

      if (!productData || !productData.id) {
        throw new Error('Produk tidak ditemukan.');
      }

      setProduct(productData);
    } catch (err) {
      setError(err.message || 'Gagal mengambil detail produk.');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  // ========================================
  // PRICE CALCULATION
  // ========================================

  const basePrice = getProductPrice(product);

  const selectedSizeOption = SIZE_OPTIONS.find((option) => option.label === selectedSize);

  const additionalPrice = selectedSizeOption?.additionalPrice || 0;

  const finalPrice = basePrice + additionalPrice;

  const totalPrice = useMemo(() => {
    return finalPrice * quantity;
  }, [finalPrice, quantity]);

  // ========================================
  // QUANTITY HANDLER
  // ========================================

  const handleDecreaseQuantity = () => {
    setQuantity((current) => Math.max(1, current - 1));
  };

  const handleIncreaseQuantity = () => {
    setQuantity((current) => current + 1);
  };

  // ========================================
  // ADD TO CART
  // ========================================

  const handleAddToCart = () => {
    if (!product) {
      return;
    }

    const currentCart = getInitialCart();

    const cartItem = {
      product: {
        ...product,
        price: finalPrice,
      },
      quantity,
      size: selectedSize,
      sugar: selectedSugar,
      ice: selectedIce,
    };

    const existingItemIndex = currentCart.findIndex((item) => {
      const itemProduct = item.product || item;

      return (
        String(itemProduct.id) === String(product.id) &&
        item.size === selectedSize &&
        item.sugar === selectedSugar &&
        item.ice === selectedIce
      );
    });

    let updatedCart;

    if (existingItemIndex !== -1) {
      updatedCart = currentCart.map((item, index) => {
        if (index !== existingItemIndex) {
          return item;
        }

        return {
          ...item,
          quantity: (Number(item.quantity) || 1) + quantity,
        };
      });
    } else {
      updatedCart = [...currentCart, cartItem];
    }

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(updatedCart));

    window.dispatchEvent(new Event('cartUpdated'));

    setNotification('Produk berhasil ditambahkan ke keranjang!');

    setTimeout(() => {
      setNotification('');
    }, 2500);
  };

  // ========================================
  // RENDER: LOADING
  // ========================================

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fffaf3]">
        <CustomerHeader />

        <div className="flex min-h-96 flex-col items-center justify-center gap-3">
          <LoaderCircle size={36} className="animate-spin text-[#94653e]" />

          <p className="text-sm text-[#806b58]">Memuat detail produk...</p>
        </div>
      </div>
    );
  }

  // ========================================
  // RENDER: ERROR
  // ========================================

  if (error || !product) {
    return (
      <div className="min-h-screen bg-[#fffaf3]">
        <CustomerHeader />

        <div className="flex min-h-96 flex-col items-center justify-center gap-4 px-5 text-center">
          <h2 className="text-xl font-bold text-[#493323]">Produk tidak ditemukan</h2>

          <p className="text-sm text-[#806b58]">
            {error || 'Produk yang kamu cari tidak tersedia.'}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={fetchProduct}
              className="flex items-center gap-2 rounded-xl bg-[#684326] px-5 py-3 text-sm font-semibold text-white hover:bg-[#493323]"
            >
              <RefreshCw size={16} />
              Coba Lagi
            </button>

            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="rounded-xl border border-[#684326] px-5 py-3 text-sm font-semibold text-[#684326] hover:bg-[#f3eadd]"
            >
              Kembali ke Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========================================
  // PRODUCT INFORMATION
  // ========================================

  const productName = getProductName(product);
  const productImage = getProductImage(product);
  const productDescription = getProductDescription(product);

  // ========================================
  // RENDER: PRODUCT DETAIL
  // ========================================

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-5 py-8">
        {/* BACK BUTTON */}
        <Link
          to="/menu"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#806b58] transition-colors hover:text-[#493323]"
        >
          <ArrowLeft size={18} />
          Kembali ke Menu
        </Link>

        {/* PRODUCT CONTENT */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
          {/* PRODUCT IMAGE */}
          <div className="relative h-fit overflow-hidden rounded-2xl border border-[#e9e0d5] bg-white p-3 shadow-sm">
            <img
              src={productImage}
              alt={productName}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="aspect-square w-full rounded-xl object-cover"
            />

            <button
              type="button"
              onClick={() => setIsFavorite((current) => !current)}
              aria-label={isFavorite ? 'Hapus dari favorit' : 'Tambahkan ke favorit'}
              className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#493323] shadow-md transition-colors hover:bg-[#f3eadd]"
            >
              <Heart
                size={22}
                fill={isFavorite ? '#94653e' : 'none'}
                color={isFavorite ? '#94653e' : '#493323'}
              />
            </button>
          </div>

          {/* PRODUCT DETAILS */}
          <div className="flex flex-col">
            <div>
              <p className="text-sm font-semibold text-[#94653e]">WeCoffee Menu</p>

              <h1 className="mt-2 text-3xl font-bold text-[#493323]">{productName}</h1>

              <p className="mt-3 text-2xl font-bold text-[#94653e]">
                {formatPrice(finalPrice)}
              </p>

              <p className="mt-5 text-sm leading-7 text-[#806b58]">
                {productDescription}
              </p>
            </div>

            <div className="my-6 border-t border-[#e9e0d5]" />

            {/* SIZE OPTIONS */}
            <div className="space-y-5">
              <OptionSelector
                title="Ukuran"
                options={SIZE_OPTIONS}
                selectedValue={selectedSize}
                onSelect={setSelectedSize}
                getLabel={(option) => option.label}
              />

              {selectedSize === 'Large' && (
                <p className="text-xs text-[#94653e]">
                  Tambahan harga {formatPrice(additionalPrice)}
                </p>
              )}

              {/* SUGAR OPTIONS */}
              <OptionSelector
                title="Level Gula"
                options={SUGAR_OPTIONS}
                selectedValue={selectedSugar}
                onSelect={setSelectedSugar}
              />

              {/* ICE OPTIONS */}
              <OptionSelector
                title="Level Es"
                options={ICE_OPTIONS}
                selectedValue={selectedIce}
                onSelect={setSelectedIce}
              />
            </div>

            <div className="my-6 border-t border-[#e9e0d5]" />

            {/* QUANTITY */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#493323]">Jumlah</span>

              <div className="flex items-center gap-4 rounded-xl border border-[#e9e0d5] bg-white p-2">
                <button
                  type="button"
                  onClick={handleDecreaseQuantity}
                  disabled={quantity <= 1}
                  aria-label="Kurangi jumlah"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#684326] transition-colors hover:bg-[#f3eadd] disabled:opacity-40"
                >
                  <Minus size={17} />
                </button>

                <span className="min-w-6 text-center font-semibold text-[#493323]">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={handleIncreaseQuantity}
                  aria-label="Tambah jumlah"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#684326] transition-colors hover:bg-[#f3eadd]"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>

            {/* TOTAL PRICE */}
            <div className="mt-6 flex items-center justify-between rounded-xl bg-[#f3eadd] p-4">
              <span className="text-sm font-semibold text-[#493323]">Total Harga</span>

              <span className="text-lg font-bold text-[#684326]">
                {formatPrice(totalPrice)}
              </span>
            </div>

            {/* ADD TO CART */}
            <button
              type="button"
              onClick={handleAddToCart}
              className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-[#684326] px-5 py-4 text-sm font-bold text-white transition-colors hover:bg-[#493323]"
            >
              <ShoppingCart size={19} />
              Tambahkan ke Keranjang
            </button>

            {/* VIEW CART */}
            <button
              type="button"
              onClick={() => navigate('/keranjang')}
              className="mt-3 w-full rounded-xl border border-[#684326] px-5 py-3 text-sm font-semibold text-[#684326] transition-colors hover:bg-[#f3eadd]"
            >
              Lihat Keranjang
            </button>
          </div>
        </div>
      </main>

      {/* NOTIFICATION */}
      {notification && (
        <div className="fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl bg-[#493323] px-5 py-4 text-sm font-medium text-white shadow-lg">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/20">
            <Check size={17} />
          </span>

          {notification}
        </div>
      )}
    </div>
  );
}

export default ProductDetail;
