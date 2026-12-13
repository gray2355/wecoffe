import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageSeo, isProductPath } from '../config/seo.js';
import usePageSeo from '../hooks/usePageSeo.js';

export default function RouteSeo() {
  const { pathname } = useLocation();
  const seo = useMemo(
    () => (isProductPath(pathname) ? null : getPageSeo(pathname)),
    [pathname],
  );
  // ProductDetail owns its metadata because it has the actual product data.
  usePageSeo(seo);
  return null;
}
