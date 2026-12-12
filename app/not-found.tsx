import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import css from './page.module.css';

export const metadata: Metadata = {
  ...pageMetadata(
    'Page not found | NoteHub',
    'The NoteHub page you are looking for does not exist.',
    '/404',
  ),
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className={css.notFound}>
      <h1 className={css.title}>404 - Page not found</h1>
      <p className={css.description}>
        Sorry, the page you are looking for does not exist.
      </p>
    </main>
  );
}
