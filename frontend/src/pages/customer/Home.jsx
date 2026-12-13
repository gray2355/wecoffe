import { Link, useNavigate } from 'react-router-dom';
import {
  Coffee,
  ArrowRight,
  Plus,
  Sparkles,
  Croissant,
  CupSoda,
  RefreshCw,
  CakeSlice,
  Tags,
} from 'lucide-react';

import useAsyncData from '../../hooks/useAsyncData';
import { fetchHomeData } from '../../services/productService';
import { formatPrice as formatRupiah } from '../../utils/menuHelpers';
import CustomerHeader from '../../components/customer/CustomerHeader';
import { useCategories } from '../../hooks/useCategories';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=1400&q=85';

const CATEGORY_DATA = [
  {
    name: 'Coffee',
    description: 'Aneka minuman berbasis kopi',
    icon: Coffee,
    image: 'coffee',
  },
  {
    name: 'Non-Coffee',
    description: 'Minuman nikmat tanpa kopi',
    icon: CupSoda,
    image: 'non-coffee',
  },
  {
    name: 'Snack',
    description: 'Pilihan makanan ringan',
    icon: Croissant,
    image: 'snack',
  },
];

const normalizeCategoryName = (name) =>
  String(name ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

function getCategoryDisplay(category) {
  const categoryKey = normalizeCategoryName(category.name);
  const defaults = CATEGORY_DATA.find(
    (item) => normalizeCategoryName(item.name) === categoryKey,
  );
  const isDessert = categoryKey === 'dessert';

  return {
    ...category,
    icon: defaults?.icon || (isDessert ? CakeSlice : Tags),
    description:
      category.description ||
      defaults?.description ||
      (isDessert ? 'Pilihan makanan penutup.' : 'Jelajahi pilihan menu kami.'),
  };
}

const FALLBACK_IMAGES = {
  coffee:
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80',
  'non-coffee':
    'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80',
  snack:
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
};

const getProductImage = (product) => {
  const image = product.image_url || product.image || product.photo || product.thumbnail;

  if (!image) {
    const categoryName =
      typeof product.category === 'string'
        ? product.category
        : product.category?.name || '';

    const category = categoryName.toLowerCase();

    if (category.includes('snack')) {
      return FALLBACK_IMAGES.snack;
    }

    if (category.includes('non')) {
      return FALLBACK_IMAGES['non-coffee'];
    }

    return FALLBACK_IMAGES.coffee;
  }

  if (image.startsWith('http')) {
    return image;
  }

  if (image.startsWith('/')) {
    return image;
  }

  return `/storage/${image}`;
};

export default function Home() {
  const navigate = useNavigate();

  const { data: categories = [] } = useCategories();

  const {
    data: { bestProducts },
    isLoading: loading,
    error,
    reload,
  } = useAsyncData(
    fetchHomeData,
    { products: [], bestProducts: [] },
    'Tidak dapat mengambil data menu. Silakan coba lagi.',
  );

  const handleCategoryClick = (categoryName) => {
    navigate('/menu', {
      state: {
        selectedCategory: categoryName,
      },
    });
  };

  const displayedCategories = Array.isArray(categories)
    ? categories.filter((category) => category?.name).map(getCategoryDisplay)
    : [];

  return (
    <div className="min-h-screen bg-[#fffaf3] font-sans text-[#493323]">
      {/* CUSTOMER HEADER */}

      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-5 md:px-8 md:pt-7">
        {/* HERO BANNER */}

        <section className="relative isolate flex min-h-[300px] items-center overflow-hidden rounded-[24px] bg-[#493323] shadow-lg md:min-h-[390px]">
          <img
            src={HERO_IMAGE}
            alt="Kopi WeCoffee"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#24170f]/90 via-[#493323]/65 to-transparent" />

          <div className="max-w-xl px-6 py-10 text-white sm:px-10 md:px-14 md:py-14">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur-sm">
              <Coffee size={14} />
              Welcome to WeCoffee
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              Pesan Kopi Favoritmu dengan Lebih Mudah di{' '}
              <span className="italic text-[#e8bd87]">WeCoffee</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-white/85 md:text-base">
              Scan QR, pilih menu, bayar online, dan tunggu nomor antreanmu.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#94653e] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#75451f]"
              >
                Lihat Menu
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-2 rounded-full bg-[#fffaf3] px-6 py-3 text-sm font-bold text-[#493323] shadow-md transition hover:bg-[#f1e6d8]"
              >
                Coba AI Assistant
                <Sparkles size={15} className="text-[#94653e]" />
              </Link>
            </div>
          </div>
        </section>

        {/* KATEGORI */}

        <section className="mt-7">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
            {displayedCategories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  key={category.id || category.name}
                  type="button"
                  onClick={() => handleCategoryClick(category.name)}
                  className="group flex items-center gap-4 rounded-2xl border border-[#eadfd1] bg-white p-4 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#c7a47d] hover:shadow-md"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f5e9d9] text-[#75451f] transition group-hover:bg-[#94653e] group-hover:text-white">
                    <Icon size={27} strokeWidth={1.7} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[#493323]">{category.name}</h3>

                    <p className="mt-1 text-xs leading-5 text-[#8b7b6e]">
                      {category.description}
                    </p>
                  </div>

                  <ArrowRight
                    size={17}
                    className="ml-auto shrink-0 text-[#b79b7e] transition group-hover:translate-x-1 group-hover:text-[#75451f]"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* BEST MENU */}

        <section className="mt-10">
          {/* JUDUL */}

          <div className="mb-6 text-center">
            <div className="inline-flex items-center gap-2">
              <h2 className="text-2xl font-extrabold text-[#493323] md:text-3xl">
                Best Menu <span className="italic text-[#94653e]">WeCoffee</span>
              </h2>

              <Sparkles size={20} className="text-[#c18b4c]" />
            </div>

            <p className="mt-2 text-sm text-[#8b7b6e]">
              Pilihan menu favorit kami yang paling banyak dipesan.
            </p>
          </div>

          {/* ERROR */}

          {error && (
            <div className="mb-5 flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-center">
              <p className="text-sm text-red-700">{error}</p>

              <button
                type="button"
                onClick={reload}
                className="inline-flex items-center gap-2 rounded-lg bg-[#75451f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#493323]"
              >
                <RefreshCw size={15} />
                Coba Lagi
              </button>
            </div>
          )}

          {/* LOADING */}

          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl border border-[#eadfd1] bg-white p-3"
                >
                  <div className="aspect-square rounded-xl bg-[#f1e6d8]" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-[#f1e6d8]" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-[#f1e6d8]" />
                </div>
              ))}
            </div>
          ) : bestProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-4">
              {bestProducts.map((product, index) => (
                <article
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-[#eadfd1] bg-white p-2.5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg sm:p-3"
                >
                  {/* GAMBAR PRODUK */}

                  <div className="relative aspect-square overflow-hidden rounded-xl bg-[#f5e9d9]">
                    <img
                      src={getProductImage(product)}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      onError={(event) => {
                        event.currentTarget.src = FALLBACK_IMAGES.coffee;
                      }}
                    />

                    {index < 2 && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#94653e] px-2.5 py-1 text-[10px] font-bold text-white shadow">
                        ★ Best Menu
                      </span>
                    )}
                  </div>

                  {/* INFORMASI PRODUK */}

                  <div className="px-1 pb-1 pt-3">
                    <h3 className="truncate text-sm font-bold text-[#493323]">
                      {product.name}
                    </h3>

                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#75451f]">
                        {formatRupiah(product.price)}
                      </p>

                      <Link
                        to={`/produk/${product.id}`}
                        title="Lihat detail produk"
                        aria-label={`Lihat detail ${product.name}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#75451f] text-white transition hover:bg-[#493323]"
                      >
                        <Plus size={17} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            !error && (
              <div className="rounded-2xl border border-dashed border-[#d8c6b3] bg-white p-10 text-center">
                <Coffee size={35} className="mx-auto text-[#b79b7e]" />

                <h3 className="mt-3 font-bold text-[#493323]">Belum Ada Best Seller</h3>

                <p className="mt-1 text-sm text-[#8b7b6e]">
                  Menu terlaris akan muncul di sini setelah ada pesanan yang berhasil
                  dibayar.
                </p>

                <Link
                  to="/menu"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#75451f] hover:underline"
                >
                  Lihat Semua Menu
                  <ArrowRight size={15} />
                </Link>
              </div>
            )
          )}

          {/* LIHAT SEMUA */}

          <div className="mt-7 text-center">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 rounded-full border border-[#94653e] px-6 py-3 text-sm font-bold text-[#75451f] transition hover:bg-[#94653e] hover:text-white"
            >
              Lihat Semua Menu
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      {/* FOOTER */}

      <footer className="border-t border-[#eadfd1] bg-[#f5e9d9]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 text-center sm:flex-row sm:px-8 sm:text-left">
          <div>
            <h3 className="font-extrabold text-[#493323]">WeCoffee</h3>

            <p className="mt-1 text-xs text-[#8b7b6e]">
              Temukan kopi favoritmu bersama WeCoffee.
            </p>
          </div>

          <p className="text-xs text-[#8b7b6e]">© 2026 WeCoffee. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
