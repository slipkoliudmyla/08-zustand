import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { getNoteDetails, prefetchNote } from '@/lib/api/noteDetails';
import NoteDetailsClient from './NoteDetails.client';

interface NoteDetailsProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: NoteDetailsProps): Promise<Metadata> {
  const { id } = await params;
  const note = await getNoteDetails(id);
  const excerpt = note.content.trim().replace(/\s+/g, ' ');
  const description =
    excerpt.length > 155 ? excerpt.slice(0, 154).trimEnd() + '…' : excerpt;

  return pageMetadata(
    `${note.title} | NoteHub`,
    description || `Read the ${note.title} note in NoteHub.`,
    `/notes/${encodeURIComponent(id)}`,
  );
}

export default async function NoteDetailsPage({ params }: NoteDetailsProps) {
  const { id } = await params;
  const queryClient = await prefetchNote(id);

  return (
    <main>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <NoteDetailsClient />
      </HydrationBoundary>
    </main>
  );
}
