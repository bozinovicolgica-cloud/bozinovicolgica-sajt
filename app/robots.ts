import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { KVIZ_SITE, PROTOKOL_SITE, SITE } from '@/lib/site';

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Isti fajl služi sva tri poddomena (vidi proxy.ts).
  const host = (await headers()).get('host') ?? '';
  if (host.startsWith('protokol.')) {
    return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/ab-rezultati'] }], sitemap: `${PROTOKOL_SITE}/sitemap.xml`, host: PROTOKOL_SITE };
  }
  if (host.startsWith('kviz.')) {
    return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }], sitemap: `${KVIZ_SITE}/sitemap.xml`, host: KVIZ_SITE };
  }
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/protokol/', '/kviz-jetra'] }], sitemap: `${SITE}/sitemap.xml`, host: SITE };
}
