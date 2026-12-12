'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';
import { deleteNote, fetchNotes } from '@/lib/api/notes';
import { noteKey, notesKey } from '@/lib/queries';
import type { NoteTag } from '@/types/note';
import css from './NotesPage.module.css';
import NoteList from '@/components/NoteList/NoteList';
import Pagination from '@/components/Pagination/Pagination';
import SearchBox from '@/components/SearchBox/SearchBox';
import Loader from '@/components/Loader/Loader';
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage';
import EmptyMessage from '@/components/EmptyMessage/EmptyMessage';

export default function NotesClient({ tag }: { tag?: NoteTag }) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [selectedPage, setSelectedPage] = useState(1);

  const { data, isFetching, isError, isSuccess, isPlaceholderData } = useQuery({
    queryKey: notesKey(query, selectedPage, tag),
    queryFn: () => fetchNotes({ search: query, page: selectedPage, tag }),
    placeholderData: keepPreviousData,
  });

  const deleteNoteMutation = useMutation({
    mutationFn: (id: string) => deleteNote(id),
    onSuccess: async (deletedNote) => {
      if (
        !isPlaceholderData &&
        data?.notes.length === 1 &&
        data.notes[0].id === deletedNote.id &&
        selectedPage > 1
      ) {
        setSelectedPage((page) => page - 1);
      }
      queryClient.removeQueries({ queryKey: noteKey(deletedNote.id) });
      await queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  const handleSearchNotes = useDebouncedCallback((query: string) => {
    setQuery(query.trim());
    setSelectedPage(1);
  }, 300);

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox
          value={search}
          onChange={(value: string) => {
            setSearch(value);
            handleSearchNotes(value);
          }}
        />
        {isSuccess && data.totalPages > 1 && (
          <Pagination
            pages={data.totalPages}
            selectedPage={selectedPage}
            onPageChange={setSelectedPage}
          />
        )}
        <Link className={css.button} href="/notes/action/create">
          Create note +
        </Link>
      </header>
      {isFetching && <Loader />}
      {isSuccess && data.notes.length > 0 && (
        <NoteList
          notes={data.notes}
          onDelete={deleteNoteMutation.mutate}
          isDeleting={deleteNoteMutation.isPending || isPlaceholderData}
        />
      )}
      {isSuccess && !isPlaceholderData && data.notes.length === 0 && (
        <EmptyMessage query={query} />
      )}
      {isError && (
        <ErrorMessage message="Could not fetch the list of notes. Please try again." />
      )}
      {deleteNoteMutation.isError && (
        <ErrorMessage message="Could not delete the note. Please try again." />
      )}
    </div>
  );
}
