import 'server-only';
import { cache } from 'react';
import { QueryClient } from '@tanstack/react-query';
import { notFound } from 'next/navigation';
import { fetchNoteById } from '@/lib/api/notes';
import { noteKey } from '@/lib/queries';

export const getNoteDetails = cache(async (id: string) => {
  const note = await fetchNoteById(id);
  if (!note) notFound();
  return note;
});

export async function prefetchNote(id: string) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(noteKey(id), await getNoteDetails(id));
  return queryClient;
}
