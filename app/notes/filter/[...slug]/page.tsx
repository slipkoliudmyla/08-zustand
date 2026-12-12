import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { fetchNotes } from '@/lib/api/notes';
import { notesKey } from '@/lib/queries';
import { isNoteTag } from '@/types/note';
import NotesClient from './Notes.client';

interface FilterPageProps {
  params: Promise<{ slug: string[] }>;
}

async function getFilter(params: FilterPageProps['params']) {
  const { slug } = await params;
  const [filter] = slug;
  if (slug.length !== 1 || (filter !== 'all' && !isNoteTag(filter))) {
    notFound();
  }
  return filter;
}

export async function generateMetadata({
  params,
}: FilterPageProps): Promise<Metadata> {
  const filter = await getFilter(params);
  const description =
    filter === 'all'
      ? 'Browse all your notes.'
      : `Browse notes tagged ${filter}.`;
  const title = filter === 'all' ? 'All notes' : `${filter} notes`;

  return pageMetadata(
    `${title} | NoteHub`,
    description,
    `/notes/filter/${filter}`,
  );
}

export default async function FilterPage({ params }: FilterPageProps) {
  const filter = await getFilter(params);
  const tag = filter === 'all' ? undefined : filter;
  const queryClient = new QueryClient();
  const queryKey = notesKey('', 1, tag);

  await queryClient.prefetchQuery({
    queryKey,
    queryFn: () => fetchNotes({ search: '', page: 1, tag }),
  });

  if (queryClient.getQueryState(queryKey)?.status === 'error') {
    throw new Error('The NoteHub API did not return the list.');
  }

  return (
    <main>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <NotesClient key={filter} tag={tag} />
      </HydrationBoundary>
    </main>
  );
}
