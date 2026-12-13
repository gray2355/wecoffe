import { absoluteHttpUrl, SITE_NAME } from '../config/seo.js';

export function getProductSeo({ product, productId, status, errorStatus, origin }) {
  const path = `/produk/${encodeURIComponent(productId)}`;
  const hasProduct =
    status === 'success' && product && String(product.id) === String(productId);

  if (!hasProduct) {
    const isMissing = status === 'error' && errorStatus === 404;
    return {
      title: `${isMissing ? 'Produk Tidak Ditemukan' : 'Detail Produk'} | ${SITE_NAME}`,
      description: 'Lihat detail menu pilihan WeCoffee.',
      path,
      // A temporary API failure should not deindex an existing product.
      indexable: !isMissing,
    };
  }

  const name = product.name || 'Produk';
  const description = String(product.description || `Nikmati ${name} dari WeCoffee.`)
    .replace(/\s+/g, ' ')
    .trim();
  const imageValue =
    product.image_url || product.image || product.photo || product.image_path;
  const imagePath =
    imageValue && !/^(https?:\/\/|\/)/i.test(imageValue)
      ? `/storage/${imageValue}`
      : imageValue;
  const image = absoluteHttpUrl(imagePath, origin);
  const url = absoluteHttpUrl(path, origin);
  const price = Number(product.price);
  const hasPrice =
    product.price != null && product.price !== '' && Number.isFinite(price) && price >= 0;

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    ...(image && { image: [image] }),
    ...(url && { url }),
    ...(hasPrice && {
      offers: {
        '@type': 'Offer',
        price,
        priceCurrency: 'IDR',
        ...(url && { url }),
        ...(typeof product.is_available === 'boolean' && {
          availability: product.is_available
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        }),
      },
    }),
  };

  return {
    title: `${name} | Menu ${SITE_NAME}`,
    description,
    path,
    indexable: true,
    image,
    structuredData,
  };
}
