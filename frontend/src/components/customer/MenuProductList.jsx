import { Coffee, LoaderCircle, RefreshCw } from 'lucide-react';
import ProductCard from './ProductCard';
import { getProductId } from '../../utils/menuHelpers';

export default function MenuProductList({
  products,
  favorites,
  isLoading,
  error,
  onRetry,
  onToggleFavorite,
}) {
  if (isLoading) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center gap-3">
        <LoaderCircle size={36} className="animate-spin text-[#94653e]" />

        <p className="text-sm text-[#806b58]">Memuat menu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm text-red-600">{error}</p>

        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-2 rounded-lg bg-[#684326] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#493323]"
        >
          <RefreshCw size={16} />
          Coba Lagi
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex min-h-60 flex-col items-center justify-center text-center">
        <Coffee size={42} className="mb-3 text-[#c5b29e]" />

        <h2 className="font-semibold text-[#493323]">Menu tidak ditemukan</h2>

        <p className="mt-1 text-sm text-[#806b58]">
          Coba gunakan kata kunci atau kategori lainnya.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => {
        const productId = getProductId(product);

        return (
          <ProductCard
            key={productId}
            product={product}
            isFavorite={favorites.includes(productId)}
            onToggleFavorite={onToggleFavorite}
          />
        );
      })}
    </div>
  );
}
