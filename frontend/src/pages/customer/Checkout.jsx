import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LoaderCircle, ShoppingBag, UserRound, Utensils } from 'lucide-react';

import CustomerHeader from '../../components/customer/CustomerHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import apiClient, { getData } from '../../utils/apiClient';

const FALLBACK_IMAGE = 'https://placehold.co/100x100?text=WeCoffee';

const SERVICE_OPTIONS = [
  {
    value: 'dine_in',
    label: 'Dine-in',
    description: 'Nikmati di tempat',
    icon: Utensils,
  },
  {
    value: 'takeaway',
    label: 'Takeaway',
    description: 'Bawa pulang',
    icon: ShoppingBag,
  },
];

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

// Mengambil data produk
const getProduct = (item) => {
  return item.product || item;
};

// Mengambil ID produk
const getProductId = (item) => {
  const product = getProduct(item);

  return (
    item.product_id ??
    item.productId ??
    product.product_id ??
    product.id ??
    item.id ??
    null
  );
};

// Mengambil nama produk
const getProductName = (item) => {
  const product = getProduct(item);

  return product.name || product.product_name || item.name || 'Produk';
};

// Mengambil harga produk
const getProductPrice = (item) => {
  const product = getProduct(item);

  return Number(item.price ?? product.price ?? item.product_price ?? 0);
};

// Mengambil gambar produk
const getProductImage = (item) => {
  const product = getProduct(item);

  return (
    product.image_url ||
    product.image ||
    product.photo ||
    item.image_url ||
    FALLBACK_IMAGE
  );
};

// Mengambil jumlah produk
const getQuantity = (item) => {
  return Math.max(1, Number(item.quantity) || 1);
};

// Menyiapkan item pesanan untuk backend
const getOrderItems = (cart) => {
  return cart.map((item) => ({
    product_id: getProductId(item),
    quantity: getQuantity(item),
  }));
};

// Mengubah nomor HP akun menjadi format lokal.
const normalizePhone = (phone) => {
  let value = String(phone || '').replace(/\D/g, '');

  if (value.startsWith('62')) {
    value = value.slice(2);
  } else if (value.startsWith('0')) {
    value = value.slice(1);
  }

  return value;
};

// ========================================
// SERVICE OPTION
// ========================================

function ServiceOption({ option, selected, onSelect }) {
  const Icon = option.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(option.value)}
      aria-pressed={selected}
      className={`relative flex flex-1 items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
        selected
          ? 'border-[#94653e] bg-[#f8f0e6]'
          : 'border-[#e9e0d5] bg-white hover:border-[#c5a88a]'
      }`}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3eadd] text-[#684326]">
        <Icon size={20} />
      </div>

      <div>
        <p className="text-sm font-bold text-[#493323]">{option.label}</p>

        <p className="mt-1 text-xs text-[#806b58]">{option.description}</p>
      </div>

      {selected && (
        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#94653e] text-xs text-white">
          ✓
        </span>
      )}
    </button>
  );
}

// ========================================
// CUSTOMER FORM
// ========================================

function CustomerForm({ customerName, customerPhone, onNameChange, errors }) {
  return (
    <section>
      <h2 className="mb-3 text-base font-bold text-[#493323]">Data Pemesan</h2>

      <div className="space-y-4 rounded-2xl border border-[#eee5db] bg-white p-4">
        {/* CUSTOMER NAME */}
        <div>
          <label
            htmlFor="customerName"
            className="mb-2 block text-sm font-medium text-[#493323]"
          >
            Nama <span className="text-red-500">*</span>
          </label>

          <div className="flex items-center gap-2 rounded-xl border border-[#e9e0d5] px-3 focus-within:border-[#94653e]">
            <UserRound size={17} className="text-[#a18b77]" />

            <input
              id="customerName"
              type="text"
              value={customerName}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="Nama sesuai akun"
              className="w-full bg-transparent py-3 text-sm text-[#493323] outline-none placeholder:text-[#b3a393]"
            />
          </div>

          {errors.customerName && (
            <p className="mt-1 text-xs text-red-500">{errors.customerName}</p>
          )}
        </div>

        {/* CUSTOMER PHONE */}
        <div>
          <label
            htmlFor="customerPhone"
            className="mb-2 block text-sm font-medium text-[#493323]"
          >
            No. HP <span className="text-red-500">*</span>
          </label>

          <div className="flex items-center gap-2 rounded-xl border border-[#e9e0d5] px-3">
            <span className="text-sm text-[#a18b77]">+62</span>

            <input
              id="customerPhone"
              type="tel"
              value={customerPhone}
              readOnly
              placeholder="Nomor HP akun"
              className="w-full cursor-not-allowed bg-transparent py-3 text-sm text-[#493323] outline-none placeholder:text-[#b3a393]"
            />
          </div>

          <p className="mt-1 text-[11px] text-[#a18b77]">
            Nomor HP diambil dari akun yang kamu gunakan untuk login.
          </p>

          {errors.customerPhone && (
            <p className="mt-1 text-xs text-red-500">{errors.customerPhone}</p>
          )}
        </div>
      </div>
    </section>
  );
}

// ========================================
// ORDER SUMMARY
// ========================================

function OrderSummary({ cart, totalPrice, totalItems }) {
  return (
    <aside className="h-fit rounded-2xl border border-[#eee5db] bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-[#493323]">Ringkasan Pesanan</h2>

      <div className="mt-4 space-y-4">
        {cart.map((item, index) => (
          <div
            key={`${getProductId(item) || 'product'}-${item.size || 'Regular'}-${item.sugar || '50%'}-${item.ice || 'Normal'}-${index}`}
            className="flex items-center gap-3"
          >
            <img
              src={getProductImage(item)}
              alt={getProductName(item)}
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = FALLBACK_IMAGE;
              }}
              className="h-11 w-11 shrink-0 rounded-lg object-cover"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#493323]">
                {getProductName(item)}
              </p>

              <p className="mt-1 text-xs text-[#806b58]">
                {item.isSnack || item.size === 'Porsi'
                  ? `${getQuantity(item)} porsi`
                  : `${item.size || 'Regular'} • ${getQuantity(item)} item`}
              </p>

              {!(item.isSnack || item.size === 'Porsi') && (
                <p className="text-[11px] text-[#a18b77]">
                  Gula {item.sugar || '50%'} • Es {item.ice || 'Normal'}
                </p>
              )}
            </div>

            <p className="whitespace-nowrap text-xs font-semibold text-[#493323]">
              {formatPrice(getProductPrice(item) * getQuantity(item))}
            </p>
          </div>
        ))}
      </div>

      <div className="my-5 border-t border-[#eee5db]" />

      <div className="flex items-center justify-between text-sm text-[#806b58]">
        <span>Subtotal ({totalItems} item)</span>

        <span className="font-semibold text-[#493323]">{formatPrice(totalPrice)}</span>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="font-bold text-[#493323]">Total</span>

        <span className="text-lg font-bold text-[#493323]">
          {formatPrice(totalPrice)}
        </span>
      </div>
    </aside>
  );
}

// ========================================
// CHECKOUT PAGE
// ========================================

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Mengambil keranjang dari CartContext
  const { items: cart, clearCart } = useCart();

  // ========================================
  // STATE
  // ========================================

  const [serviceType, setServiceType] = useState('dine_in');

  const [customerName, setCustomerName] = useState(user?.name || '');

  const [customerPhone, setCustomerPhone] = useState(normalizePhone(user?.phone));

  const [orderNote, setOrderNote] = useState(location.state?.orderNote || '');

  const [errors, setErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ========================================
  // LOAD CUSTOMER DATA
  // ========================================

  useEffect(() => {
    let isMounted = true;

    const fetchCustomerProfile = async () => {
      try {
        const response = await apiClient.get('/profile');
        const profileData = getData(response);

        if (!isMounted) return;

        setCustomerName(profileData?.name || user?.name || '');

        setCustomerPhone(normalizePhone(profileData?.phone || user?.phone));
      } catch {
        if (!isMounted) return;

        // Gunakan data AuthContext sebagai cadangan.
        setCustomerName(user?.name || '');
        setCustomerPhone(normalizePhone(user?.phone));
      }
    };

    if (user) {
      fetchCustomerProfile();
    }

    return () => {
      isMounted = false;
    };
  }, [user]);

  // ========================================
  // CALCULATE TOTAL
  // ========================================

  const totalItems = useMemo(() => {
    return cart.reduce((total, item) => total + getQuantity(item), 0);
  }, [cart]);

  const totalPrice = useMemo(() => {
    return cart.reduce(
      (total, item) => total + getProductPrice(item) * getQuantity(item),
      0,
    );
  }, [cart]);

  // ========================================
  // VALIDATE FORM
  // ========================================

  const validateForm = () => {
    const newErrors = {};

    if (!customerName.trim()) {
      newErrors.customerName = 'Nama pemesan wajib diisi.';
    }

    if (!customerPhone.trim()) {
      newErrors.customerPhone = 'Nomor HP belum tersedia pada akun kamu.';
    } else if (customerPhone.length < 9 || customerPhone.length > 13) {
      newErrors.customerPhone = 'Nomor HP pada akun tidak valid. Periksa data akun kamu.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // ========================================
  // SUBMIT ORDER
  // ========================================

  const handleSubmitOrder = async (event) => {
    event.preventDefault();

    setErrorMessage('');

    if (cart.length === 0) {
      setErrorMessage('Keranjang belanja kamu masih kosong.');
      return;
    }

    if (!validateForm()) {
      return;
    }

    const orderItems = getOrderItems(cart);

    const hasInvalidProduct = orderItems.some(
      (item) =>
        item.product_id === null ||
        item.product_id === undefined ||
        item.product_id === '',
    );

    if (hasInvalidProduct) {
      setErrorMessage('ID produk tidak ditemukan. Silakan periksa data keranjang.');
      return;
    }

    try {
      setIsSubmitting(true);

      const orderPayload = {
        customer_name: customerName.trim(),
        customer_phone: `0${customerPhone}`,
        order_type: serviceType,
        notes: orderNote.trim(),
        items: orderItems,
      };

      const response = await apiClient.post('/orders', orderPayload);

      const orderData = getData(response);

      if (!orderData || !orderData.order_number) {
        throw new Error('Data pesanan tidak ditemukan setelah dikirim.');
      }

      clearCart();
      navigate('/pembayaran', {
        state: {
          order: orderData,
          totalPrice,
          cart,
        },
      });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          'Terjadi kesalahan saat membuat pesanan.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ========================================
  // EMPTY CART
  // ========================================

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#fffaf3]">
        <CustomerHeader />

        <main className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-5 text-center">
          <ShoppingBag size={52} className="mb-4 text-[#c5b29e]" />

          <h1 className="text-xl font-bold text-[#493323]">Keranjang masih kosong</h1>

          <p className="mt-2 text-sm text-[#806b58]">
            Tambahkan produk sebelum melanjutkan checkout.
          </p>

          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="mt-5 rounded-xl bg-[#684326] px-6 py-3 text-sm font-semibold text-white hover:bg-[#493323]"
          >
            Lihat Menu
          </button>
        </main>
      </div>
    );
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-5 py-8">
        <h1 className="mb-6 text-2xl font-bold text-[#493323]">Checkout</h1>

        <form
          onSubmit={handleSubmitOrder}
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.7fr_1fr]"
        >
          <div className="space-y-6">
            {/* SERVICE TYPE */}
            <section>
              <h2 className="mb-3 text-base font-bold text-[#493323]">Layanan</h2>

              <div className="flex flex-col gap-3 sm:flex-row">
                {SERVICE_OPTIONS.map((option) => (
                  <ServiceOption
                    key={option.value}
                    option={option}
                    selected={serviceType === option.value}
                    onSelect={setServiceType}
                  />
                ))}
              </div>
            </section>

            {/* CUSTOMER DATA */}
            <CustomerForm
              customerName={customerName}
              customerPhone={customerPhone}
              onNameChange={setCustomerName}
              errors={errors}
            />

            {/* ORDER NOTE */}
            <section>
              <label
                htmlFor="orderNote"
                className="mb-2 block text-sm font-semibold text-[#493323]"
              >
                Catatan Pesanan (Opsional)
              </label>

              <textarea
                id="orderNote"
                rows={3}
                value={orderNote}
                onChange={(event) => setOrderNote(event.target.value)}
                placeholder="Contoh: tanpa whipped cream"
                className="w-full resize-none rounded-xl border border-[#e9e0d5] bg-white p-3 text-sm text-[#493323] outline-none placeholder:text-[#b3a393] focus:border-[#94653e]"
              />
            </section>
          </div>

          {/* RIGHT CONTENT */}
          <div className="space-y-5">
            <OrderSummary cart={cart} totalPrice={totalPrice} totalItems={totalItems} />

            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#684326] px-5 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#493323] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Memproses Pesanan...
                </>
              ) : (
                <>
                  Pilih Metode Pembayaran
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            <p className="text-center text-xs leading-5 text-[#806b58]">
              Pastikan data pemesan dan pesanan sudah benar sebelum melanjutkan.
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}

export default Checkout;
