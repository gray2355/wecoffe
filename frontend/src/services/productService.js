import apiClient, { getData, getListData } from '../utils/apiClient';

export async function fetchProducts(signal) {
  return getListData(await apiClient.get('/products', { signal }));
}

export async function fetchHomeData(signal) {
  const [products, bestSellers] = await Promise.all([
    fetchProducts(signal),
    apiClient.get('/products/best-sellers', { signal }).then(getListData),
  ]);

  return {
    products,
    bestProducts: bestSellers.filter((product) => product.is_available !== false),
  };
}

export async function fetchProduct(productId, signal) {
  const product = getData(
    await apiClient.get(`/products/${productId}`, {
      signal,
    }),
  );

  if (!product?.id) {
    throw new Error('Data produk tidak ditemukan.');
  }

  return product;
}
