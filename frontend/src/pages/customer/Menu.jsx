import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';

import CustomerHeader from '../../components/customer/CustomerHeader';
import CategoryFilter from '../../components/customer/CategoryFilter';
import MenuProductList from '../../components/customer/MenuProductList';
import useAsyncData from '../../hooks/useAsyncData';
import { fetchProducts } from '../../services/productService';
import { useCategories } from '../../hooks/useCategories';

import {
  CATEGORIES,
  getCategoryLabel,
  getProductName,
  matchesCategory,
} from '../../utils/menuHelpers';

function Menu() {
  const location = useLocation();

  const { data: categories, isError: categoryError } = useCategories();

  const availableCategories = useMemo(() => {
    if (!Array.isArray(categories) || categoryError) {
      return CATEGORIES;
    }

    return [
      ...new Set([
        'Semua',
        ...categories.map((category) => category.name).filter(Boolean),
      ]),
    ];
  }, [categories, categoryError]);

  const [searchQuery, setSearchQuery] = useState('');

  const [selectedCategory, setSelectedCategory] = useState(
    location.state?.selectedCategory || 'Semua',
  );

  const activeCategory = getCategoryLabel(selectedCategory, availableCategories);

  const [favorites, setFavorites] = useState([]);

  const {
    data: products,
    isLoading,
    error,
    reload,
  } = useAsyncData(fetchProducts, [], 'Gagal mengambil data produk.');

  useEffect(() => {
    setSelectedCategory(location.state?.selectedCategory || 'Semua');

    setSearchQuery('');
  }, [location.key, location.state]);

  const filteredProducts = useMemo(() => {
    const normalizedSearchQuery = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const productName = getProductName(product).toLowerCase();

      const matchesSearch = productName.includes(normalizedSearchQuery);

      const matchesSelectedCategory = matchesCategory(product, activeCategory);

      return matchesSearch && matchesSelectedCategory;
    });
  }, [products, searchQuery, activeCategory]);

  const handleToggleFavorite = (productId) => {
    setFavorites((currentFavorites) => {
      const isAlreadyFavorite = currentFavorites.includes(productId);

      if (isAlreadyFavorite) {
        return currentFavorites.filter((favoriteId) => favoriteId !== productId);
      }

      return [...currentFavorites, productId];
    });
  };

  return (
    <div className="min-h-screen bg-[#fffaf3]">
      <CustomerHeader />

      <main className="mx-auto max-w-7xl px-5 py-8">
        {/* JUDUL HALAMAN */}
        <section className="mb-6">
          <h1 className="text-3xl font-bold text-[#493323]">Menu</h1>

          <p className="mt-2 text-sm text-[#806b58]">
            Pilih minuman dan makanan terbaik di WeCoffee.
          </p>
        </section>

        {/* FILTER KATEGORI */}
        <section className="mb-5">
          <CategoryFilter
            categories={availableCategories}
            selectedCategory={activeCategory}
            onSelectCategory={setSelectedCategory}
          />
        </section>

        {/* PENCARIAN PRODUK */}
        <section className="mb-6">
          <div className="flex items-center gap-3 rounded-xl border border-[#e9e0d5] bg-white px-4 py-3 shadow-sm focus-within:border-[#94653e]">
            <Search size={19} className="text-[#806b58]" />

            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari menu..."
              aria-label="Cari menu"
              className="w-full bg-transparent text-sm text-[#493323] outline-none placeholder:text-[#a79788]"
            />
          </div>
        </section>

        {/* DAFTAR PRODUK */}
        <MenuProductList
          products={filteredProducts}
          favorites={favorites}
          isLoading={isLoading}
          error={error}
          onRetry={reload}
          onToggleFavorite={handleToggleFavorite}
        />
      </main>
    </div>
  );
}

export default Menu;
