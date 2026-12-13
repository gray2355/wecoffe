import { useEffect } from 'react';
import { absoluteHttpUrl, getSiteOrigin, SITE_NAME } from '../config/seo.js';

export function getSeoOrigin() {
  return getSiteOrigin(import.meta.env.VITE_SITE_URL) || window.location.origin;
}

function updateHeadElement(tag, attribute, key, value, valueAttribute = 'content') {
  const selector = `${tag}[${attribute}="${key}"]`;
  const matches = [...document.head.querySelectorAll(selector)];
  const existing = matches.shift();
  matches.forEach((element) => element.remove());

  if (!value) {
    existing?.remove();
    return;
  }

  const element = existing || document.createElement(tag);
  element.setAttribute(attribute, key);
  element.setAttribute(valueAttribute, value);
  if (!existing) document.head.append(element);
}

function setMeta(name, content) {
  updateHeadElement('meta', 'name', name, content);
}

function setOpenGraph(property, content) {
  updateHeadElement('meta', 'property', property, content);
}

export default function usePageSeo(seo) {
  useEffect(() => {
    if (!seo) return;

    const canonical = seo.indexable
      ? absoluteHttpUrl(seo.path, getSeoOrigin())
      : undefined;
    document.title = seo.title;
    setMeta('description', seo.description);
    setMeta('robots', seo.indexable ? 'index, follow' : 'noindex, follow');
    updateHeadElement('link', 'rel', 'canonical', canonical, 'href');
    setOpenGraph('og:title', seo.title);
    setOpenGraph('og:description', seo.description);
    setOpenGraph('og:site_name', SITE_NAME);
    setOpenGraph('og:locale', 'id_ID');
    setOpenGraph('og:type', seo.structuredData ? 'product' : 'website');
    setOpenGraph('og:url', canonical);
    setOpenGraph('og:image', seo.image);
    setMeta('twitter:card', seo.image ? 'summary_large_image' : 'summary');
    setMeta('twitter:title', seo.title);
    setMeta('twitter:description', seo.description);
    setMeta('twitter:image', seo.image);

    document.getElementById('wecoffee-product-schema')?.remove();
    if (seo.structuredData) {
      const script = document.createElement('script');
      script.id = 'wecoffee-product-schema';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(seo.structuredData);
      document.head.append(script);
    }
  }, [seo]);
}
