export const SITE_NAME = 'WeCoffee';

const PUBLIC_PAGES = {
  '/': {
    title: 'WeCoffee | Pesan Kopi, Minuman & Snack',
    description:
      'Temukan kopi, minuman non-coffee, dan snack pilihan WeCoffee. Lihat menu dan pesan favoritmu secara online.',
  },
  '/menu': {
    title: 'Menu Kopi, Non-Coffee & Snack | WeCoffee',
    description:
      'Jelajahi menu WeCoffee, mulai dari kopi, minuman non-coffee hingga snack. Lihat pilihan produk dan harga sebelum memesan.',
  },
  '/ai-assistant': {
    title: 'Asisten Rekomendasi Menu | WeCoffee',
    description:
      'Temukan rekomendasi menu kopi, non-coffee, dan snack dengan asisten WeCoffee.',
  },
};

const PRIVATE_TITLES = {
  '/login': 'Masuk',
  '/register': 'Daftar',
  '/keranjang': 'Keranjang',
  '/checkout': 'Checkout',
  '/pembayaran': 'Pembayaran',
  '/pembayaran/berhasil': 'Pembayaran Berhasil',
  '/pesanan': 'Riwayat Pesanan',
  '/profil': 'Profil',
  '/admin': 'Admin',
  '/admin/login': 'Login Admin',
  '/admin/dashboard': 'Dashboard Admin',
  '/admin/pesanan': 'Kelola Pesanan',
  '/admin/produk': 'Kelola Produk',
  '/admin/kategori': 'Kelola Kategori',
  '/admin/antrean': 'Kelola Antrean',
  '/admin/pengguna': 'Kelola Pengguna',
  '/admin/laporan': 'Laporan Admin',
};

export const PUBLIC_PATHS = Object.keys(PUBLIC_PAGES);

export function normalizePath(pathname) {
  return pathname.replace(/\/+$/, '').toLowerCase() || '/';
}

export function isProductPath(pathname) {
  return /^\/produk\/[^/]+\/?$/i.test(pathname);
}

export function getSiteOrigin(value) {
  try {
    const url = new URL(value);
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.pathname !== '/' ||
      url.search ||
      url.hash
    )
      return '';
    return url.origin;
  } catch {
    return '';
  }
}

export function absoluteHttpUrl(value, origin) {
  if (!value) return undefined;
  try {
    const url = new URL(value, origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function getPageSeo(pathname) {
  const path = normalizePath(pathname);
  if (Object.hasOwn(PUBLIC_PAGES, path)) {
    return { ...PUBLIC_PAGES[path], path, indexable: true };
  }
  const name = Object.hasOwn(PRIVATE_TITLES, path) ? PRIVATE_TITLES[path] : 'Halaman';
  return {
    title: `${name} | ${SITE_NAME}`,
    description: 'Halaman layanan WeCoffee.',
    path,
    indexable: false,
  };
}
