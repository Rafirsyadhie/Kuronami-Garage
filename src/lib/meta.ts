import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { site, getImage } from './data';

interface MetaInput {
  title?: string;
  description: string;
  /** Image id from the photo library, used for Open Graph. */
  image?: string;
  type?: 'website' | 'article';
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/** Updates title, description, canonical and Open Graph tags per route. */
export function useDocumentMeta({ title, description, image, type = 'website' }: MetaInput) {
  const { pathname } = useLocation();
  useEffect(() => {
    const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline.replace(/\.$/, '')}`;
    document.title = fullTitle;
    const url = `${site.url}${pathname}`;
    const img = image && getImage(image) ? `${site.url}/images/photos/${image}-1280.webp` : `${site.url}/og-image.jpg`;

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:card', 'summary_large_image');

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [title, description, image, type, pathname]);
}
