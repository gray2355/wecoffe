export const FALLBACK_IMAGE = 'https://placehold.co/500x500?text=WeCoffee';

export const CATEGORIES = ['Semua', 'Coffee', 'Non-Coffee', 'Snack'];

// Mengubah format kategori agar mudah dibandingkan
export const normalizeCategory = (category) => {
  return String(category || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
};

// Mengambil nama kategori dari data produk
export const getProductCategory = (product) => {
  if (typeof product.category === 'string') {
    return product.category;
  }

  return product.category?.name || '';
};

// Mengubah kategori dari navigasi menjadi kategori yang valid
export const getCategoryLabel = (categoryName, availableCategories = CATEGORIES) => {
  const normalizedCategory = normalizeCategory(categoryName);

  const matchedCategory = availableCategories.find(
    (category) => normalizeCategory(category) === normalizedCategory,
  );

  return matchedCategory || 'Semua';
};

// Memeriksa apakah produk sesuai kategori yang dipilih
export const matchesCategory = (product, selectedCategory) => {
  if (selectedCategory === 'Semua') {
    return true;
  }

  const productCategory = normalizeCategory(getProductCategory(product));

  const selectedCategoryName = normalizeCategory(selectedCategory);

  return productCategory === selectedCategoryName;
};

// Mengambil ID produk
export const getProductId = (product) => {
  return product.id;
};

// Mengambil nama produk
export const getProductName = (product) => {
  return product.name || 'Produk';
};

// Mengambil harga produk
export const getProductPrice = (product) => {
  return Number(product.price) || 0;
};

// Mengambil gambar produk
export const getProductImage = (product) => {
  const image = product.image_url || product.image || product.photo;

  if (!image) {
    return FALLBACK_IMAGE;
  }

  if (image.startsWith('http') || image.startsWith('/')) {
    return image;
  }

  return `/storage/${image}`;
};

// Mengubah harga menjadi format Rupiah
export const formatPrice = (price) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};
