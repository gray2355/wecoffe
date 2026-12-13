import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';

import CustomerHeader from '../../components/customer/CustomerHeader';
import { useCart } from '../../contexts/CartContext';

const FALLBACK_IMAGE = 'https://placehold.co/100x100?text=WeCoffee';

// ========================================
// HELPER FUNCTIONS
// ========================================

// Mengambil data produk
const getProduct = (item) => {
  return item.product || item;
};

// Mengambil ID produk
const getProductId = (item) => {
  return item.id ?? item.product_id ?? item.product?.id;
};

// Membuat identitas unik setiap item keranjang
const getCartItemKey = (item) => {
  return JSON.stringify([
    String(getProductId(item)),
    item.size || 'Regular',
    item.sugar || '50%',
    item.ice || 'Normal',
  ]);
};

// Mengambil varian produk
const getProductVariant = (item) => ({
  size: item.size || 'Regular',
  sugar: item.sugar || '50%',
  ice: item.ice || 'Normal',
});

// Mengambil nama produk
const getProductName = (item) => {
  const product = getProduct(item);

  return product.name || product.product_name || 'Produk';
};

// Mengambil harga produk
const getProductPrice = (item) => {
  const product = getProduct(item);

  return Number(product.price || product.harga) || 0;
};

// Mengambil gambar produk
const getProductImage = (item) => {
  const product = getProduct(item);

  return product.image_url || product.image || product.photo || FALLBACK_IMAGE;
};

// Mengambil jumlah produk
const getQuantity = (item) => {
  return Math.max(1, Number(item.quantity) || 1);
};

// Mengambil kustomisasi produk
const getCustomization = (item) => {
  if (item.isSnack || item.size === 'Porsi') return 'Per porsi';
  const size = item.size || 'Regular';
  const sugar = item.sugar || '50%';
  const ice = item.ice || 'Normal';

  return `${size} • Gula ${sugar} • Es ${ice}`;
};

// Format harga menjadi Rupiah
const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

// ========================================
// CART ITEM COMPONENT
// ========================================

function CartItem({ item, onUpdateQuantity, onRemove }) {
  const productName = getProductName(item);
  const productPrice = getProductPrice(item);
  const productImage = getProductImage(item);
  const quantity = getQuantity(item);

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = FALLBACK_IMAGE;
  };

  return (
    <article className="flex flex-col gap-3 border-b border-[#eee5db] py-4 sm:flex-row sm:items-center">
      {/* PRODUCT INFORMATION */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <img
          src={productImage}
          alt={productName}
          onError={handleImageError}
          className="h-16 w-16 shrink-0 rounded-xl object-cover"
        />

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-[#493323]">{productName}</h3>

          <p className="mt-1 text-xs text-[#806b58]">{getCustomization(item)}</p>

          <p className="mt-1 text-sm font-semibold text-[#94653e]">
            {formatPrice(productPrice)}
          </p>
        </div>
      </div>

      {/* QUANTITY AND REMOVE */}
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        {/* QUANTITY CONTROL */}
        <div className="flex items-center gap-2 rounded-full bg-[#f7f0e8] px-2 py-1">
          <button
            type="button"
            onClick={() => onUpdateQuantity(item, quantity - 1)}
            disabled={quantity <= 1}
            aria-label={`Kurangi jumlah ${productName}`}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#684326] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={14} />
          </button>

          <span className="min-w-5 text-center text-sm font-semibold text-[#493323]">
            {quantity}
          </span>

          <button
            type="button"
            onClick={() => onUpdateQuantity(item, quantity + 1)}
            aria-label={`Tambah jumlah ${productName}`}
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#684326] transition-colors hover:bg-white"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* SUBTOTAL PRODUCT */}
        <p className="min-w-24 text-right text-sm font-semibold text-[#493323]">
          {formatPrice(productPrice * quantity)}
        </p>

        {/* REMOVE PRODUCT */}
        <button
          type="button"
          onClick={() => onRemove(item)}
          aria-label={`Hapus ${productName}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8b7461] transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={17} />
        </button>
      </div>
    </article>
  );
}

// ========================================
// ORDER SUMMARY COMPONENT
// ========================================

function OrderSummary({ total, itemCount, onCheckout }) {
  return (
    <aside className="h-fit rounded-2xl border border-[#eee5db] bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-[#493323]">Ringkasan Pesanan</h2>

      <div className="mt-5 flex items-center justify-between text-sm text-[#806b58]">
        <span>Subtotal ({itemCount} item)</span>

        <span className="font-semibold text-[#493323]">{formatPrice(total)}</span>
      </div>

      <div className="my-4 border-t border-[#eee5db]" />

      <div className="flex items-center justify-between">
        <span className="font-bold text-[#493323]">Total</span>

        <span className="text-base font-bold text-[#493323]">{formatPrice(total)}</span>
      </div>

      <button
        type="button"
        onClick={onCheckout}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#684326] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#493323]"
      >
        Lanjut ke Checkout
        <ArrowRight size={17} />
      </button>
    </aside>
  );
}

// ========================================
// CART PAGE
// ========================================

function Cart() {
  const navigate = useNavigate();

  const { items: cart, updateQuantity, removeFromCart } = useCart();

  const [orderNote, setOrderNote] = useState('');

  // ========================================
  // UPDATE QUANTITY
  // ========================================

  const handleUpdateQuantity = (item, newQuantity) => {
    if (newQuantity < 1) {
      return;
    }

    const productId = getProductId(item);
    const variant = getProductVariant(item);

    updateQuantity(productId, newQuantity, variant);
  };

  // ========================================
  // REMOVE PRODUCT
  // ========================================

  const handleRemoveProduct = (item) => {
    const productId = getProductId(item);
    const variant = getProductVariant(item);

    removeFromCart(productId, variant);
  };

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
  // CHECKOUT
  // ========================================

  const handleCheckout = () => {
    navigate('/checkout', {
      state: {
        orderNote,
      },
    });
  };

  // ========================================
  // EMPTY CART
  // ========================================

  const renderEmptyCart = () => {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-[#eee5db] bg-white px-5 text-center">
        <ShoppingBag size={52} className="mb-4 text-[#c5b29e]" />

        <h2 className="text-lg font-bold text-[#493323]">Keranjang masih kosong</h2>

        <p className="mt-2 text-sm text-[#806b58]">
          Yuk, pilih menu favoritmu di WeCoffee.
        </p>

        <button
          type="button"
          onClick={() => navigate('/menu')}
          className="mt-5 rounded-xl bg-[#684326] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#493323]"
        >
          Lihat Menu
        </button>
      </div>
    );
  };

  // ========================================
  // CART CONTENT
  // ========================================

  const renderCartContent = () => {
    return (
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.7fr_1fr]">
        {/* CART ITEMS */}
        <section className="rounded-2xl border border-[#eee5db] bg-white px-4 shadow-sm sm:px-5">
          {cart.map((item) => (
            <CartItem
              key={getCartItemKey(item)}
              item={item}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemoveProduct}
            />
          ))}

          {/* ORDER NOTE */}
          <div className="py-5">
            <label
              htmlFor="orderNote"
              className="mb-3 block text-sm font-medium text-[#493323]"
            >
              Tambah catatan (opsional)
            </label>

            <textarea
              id="orderNote"
              value={orderNote}
              onChange={(event) => setOrderNote(event.target.value)}
              placeholder="Contoh: tanpa whipped cream"
              rows={3}
              className="w-full resize-none rounded-xl border border-[#e9e0d5] bg-[#fffdf9] p-3 text-sm text-[#493323] outline-none transition-colors placeholder:text-[#a79788] focus:border-[#94653e]"
            />
          </div>
        </section>

        {/* ORDER SUMMARY */}
        <OrderSummary
          total={totalPrice}
          itemCount={totalItems}
          onCheckout={handleCheckout}
        />
      </div>
    );
  };

  // ========================================
  // MAIN RENDER
  // ========================================

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-5 py-8">
        {/* PAGE TITLE */}
        <h1 className="mb-6 text-2xl font-bold text-[#493323]">Keranjang Belanja</h1>

        {/* CART CONTENT */}
        {cart.length === 0 ? renderEmptyCart() : renderCartContent()}
      </main>
    </div>
  );
}

export default Cart;
