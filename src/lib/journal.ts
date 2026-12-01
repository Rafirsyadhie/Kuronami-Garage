import articlesJson from '../data/articles.json';
import type { Article, ArticleCategory } from '../types';

export const articles = (articlesJson as Article[]).slice().sort((a, b) => b.date.localeCompare(a.date));

export const articleCategories: ArticleCategory[] = ['History', 'Culture', 'Technical', 'Motorsport', 'Profile'];

export const featuredArticle = articles.find((a) => a.featured) ?? articles[0];

export const getArticle = (slug: string | undefined) => articles.find((a) => a.slug === slug);

export function readMinutes(a: Article) {
  const words = a.blocks.reduce((n, b) => {
    if (b.type === 'list') return n + b.items.join(' ').split(/\s+/).length;
    if (b.type === 'figure' || b.type === 'chart') return n;
    return n + b.text.split(/\s+/).length;
  }, a.dek.split(/\s+/).length);
  return Math.max(2, Math.round(words / 220));
}

const df = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const formatDate = (iso: string) => df.format(new Date(`${iso}T12:00:00`));

export function relatedArticles(a: Article, limit = 3) {
  return articles
    .filter((o) => o.slug !== a.slug)
    .map((o) => ({
      o,
      s: (o.category === a.category ? 2 : 0) + o.relatedVehicles.filter((v) => a.relatedVehicles.includes(v)).length,
    }))
    .sort((x, y) => y.s - x.s || y.o.date.localeCompare(x.o.date))
    .slice(0, limit)
    .map((x) => x.o);
}

export const articlesForVehicle = (slug: string) => articles.filter((a) => a.relatedVehicles.includes(slug));
