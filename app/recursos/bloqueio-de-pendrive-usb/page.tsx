import type { Metadata } from 'next';
import { LandingPage, landingMetadata } from '@/components/LandingPage';
import { SEO_PAGES } from '@/lib/seo-pages';

const page = SEO_PAGES.pendrive;

export const metadata: Metadata = landingMetadata(page);

export default function Page() {
  return <LandingPage page={page} />;
}
