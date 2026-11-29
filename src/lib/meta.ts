import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { site, getImage } from './data';

/**
 * Absolute site origin for canonical, Open Graph and JSON-LD URLs. Set
 * VITE_SITE_URL (or SITE_URL; on Vercel the production domain is picked up
 * automatically, see vite.config.ts) at build time; site.json is the fallback.
 */
export const siteUrl = (import.meta.env.VITE_SITE_URL || site.url).replace(/\/$/, '');

interface MetaInput {
  title?: string;
  description: string;
  /** Image id from the photo library; its 1200x630 card is generated at build time. */
  image?: string;
  type?: 'website' | 'article';
  /** schema.org structured data for this page. */
  jsonLd?: Record<string, unknown>;
}

export interface HeadData {
  title: string;
  description: string;
  url: string;
  image: string;
  type: string;
  jsonLd?: Record<string, unknown>;
}

/** Path of the generated Open Graph card for a library image (see scripts/prerender.mjs). */
export const ogImagePath = (image: string) => `/og/${image}.jpg`;

export function buildHead({ title, description, image, type = 'website', jsonLd }: MetaInput, pathname: string): HeadData {
  return {
    title: title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline.replace(/\.$/, '')}`,
    description,
    url: `${siteUrl}${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`,
    image: `${siteUrl}${image && getImage(image) ? ogImagePath(image) : '/og-image.jpg'}`,
    type,
    jsonLd,
  };
}

// The pre-renderer reads the head of the page it just rendered from here.
let serverHead: HeadData | null = null;
export const takeServerHead = () => {
  const head = serverHead;
  serverHead = null;
  return head;
};

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function applyHead(h: HeadData) {
  document.title = h.title;
  setMeta('name', 'description', h.description);
  setMeta('property', 'og:title', h.title);
  setMeta('property', 'og:description', h.description);
  setMeta('property', 'og:type', h.type);
  setMeta('property', 'og:url', h.url);
  setMeta('property', 'og:image', h.image);
  setMeta('name', 'twitter:card', 'summary_large_image');

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = h.url;

  let ld = document.getElementById('ld-json');
  if (h.jsonLd) {
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'ld-json';
      ld.setAttribute('type', 'application/ld+json');
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify(h.jsonLd);
  } else ld?.remove();
}

/** Updates title, description, canonical, Open Graph and JSON-LD per route. */
export function useDocumentMeta(input: MetaInput) {
  const { pathname } = useLocation();
  const head = buildHead(input, pathname);
  if (typeof window === 'undefined') serverHead = head;
  const key = JSON.stringify(head);
  useEffect(() => applyHead(JSON.parse(key) as HeadData), [key]);
}
