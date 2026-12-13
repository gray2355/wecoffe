import { Link } from 'react-router-dom';
import { Heart, Plus } from 'lucide-react';

import {
  FALLBACK_IMAGE,
  formatPrice,
  getProductId,
  getProductImage,
  getProductName,
  getProductPrice,
} from '../../utils/menuHelpers';

function ProductCard({ product, isFavorite, onToggleFavorite }) {
  const productId = getProductId(product);
  const productName = getProductName(product);
  const productImage = getProductImage(product);
  const productPrice = getProductPrice(product);

  // Menangani gambar yang gagal dimuat
  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = FALLBACK_IMAGE;
  };

  // Menangani tombol favorit
  const handleToggleFavorite = () => {
    onToggleFavorite(productId);
  };

  return (
    <article className="flex h-full flex-col rounded-2xl border border-[#e9e0d5] bg-white p-3 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      {/* GAMBAR PRODUK */}
      <div className="relative overflow-hidden rounded-xl bg-[#f3eadd]">
        <Link to={`/produk/${productId}`} aria-label={`Lihat detail ${productName}`}>
          <img
            src={productImage}
            alt={productName}
            loading="lazy"
            onError={handleImageError}
            className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </Link>

        {/* TOMBOL FAVORIT */}
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={
            isFavorite
              ? `Hapus ${productName} dari favorit`
              : `Tambahkan ${productName} ke favorit`
          }
          aria-pressed={isFavorite}
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#493323] shadow-sm transition-colors hover:bg-[#f3eadd]"
        >
          <Heart
            size={19}
            fill={isFavorite ? '#94653e' : 'none'}
            color={isFavorite ? '#94653e' : '#493323'}
          />
        </button>
      </div>

      {/* INFORMASI PRODUK */}
      <div className="flex flex-1 flex-col pt-3">
        <h2>
          <Link
            to={`/produk/${productId}`}
            className="line-clamp-1 text-sm font-semibold text-[#493323] hover:text-[#94653e]"
          >
            {productName}
          </Link>
        </h2>

        <p className="mt-1 text-sm font-semibold text-[#94653e]">
          {formatPrice(productPrice)}
        </p>

        {/* TOMBOL DETAIL */}
        <div className="mt-auto flex justify-end pt-3">
          <Link
            to={`/produk/${productId}`}
            aria-label={`Lihat detail ${productName}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#684326] text-white transition-colors hover:bg-[#493323]"
          >
            <Plus size={20} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
