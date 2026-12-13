import { Link } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { getProductImage, formatPrice } from '../../utils/menuHelpers';

export default function ProductChip({ product }) {
  return (
    <Link
      to={`/produk/${product.id}`}
      className="flex w-56 shrink-0 items-center gap-3 rounded-xl border border-[#e5d8c9] bg-white p-2 hover:bg-[#f5eee5]"
    >
      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f5eee5]">
        <Coffee className="absolute left-4 top-4 text-[#98704b]" size={22} />
        <img
          src={getProductImage(product)}
          alt={product.name}
          className="relative h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-[#493323]">{product.name}</p>
        <p className="text-sm font-semibold text-[#94643d]">
          {formatPrice(product.price)}
        </p>
        <p className="text-xs text-[#806b58]">Lihat detail →</p>
      </div>
    </Link>
  );
}
