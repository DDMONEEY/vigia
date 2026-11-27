import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/evigia-data';
import { SEO_LIST } from '@/lib/seo-pages';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: new Date('2026-11-27') },
    { url: `${SITE_URL}/politica-de-uso`, lastModified: new Date('2026-11-27') },
    ...SEO_LIST.map((p) => ({ url: `${SITE_URL}${p.path}`, lastModified: new Date(p.updated) })),
  ];
}
