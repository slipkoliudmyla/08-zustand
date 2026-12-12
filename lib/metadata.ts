import type { Metadata } from 'next';

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = new URL(
  process.env.SITE_URL ??
    (vercelHost ? 'https://' + vercelHost : 'http://localhost:3000'),
);

const previewImage =
  'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg';

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: 'NoteHub',
      type: 'website',
      images: [{ url: previewImage, alt: 'NoteHub' }],
    },
  };
}
