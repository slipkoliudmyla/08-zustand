'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createNote } from '@/lib/api/notes';
import { useNoteStore } from '@/lib/store/noteStore';
import { isNoteTag, NOTE_TAGS } from '@/types/note';
import css from './NoteForm.module.css';

export default function NoteForm() {
  const fieldId = useId();
  const router = useRouter();
  const queryClient = useQueryClient();
  const draft = useNoteStore((state) => state.draft);
  const setDraft = useNoteStore((state) => state.setDraft);
  const clearDraft = useNoteStore((state) => state.clearDraft);
  const [error, setError] = useState('');
  const createNoteMutation = useMutation({
    mutationFn: createNote,
    onSuccess: () => {
      clearDraft();
      void queryClient.invalidateQueries({ queryKey: ['notes'] });
      returnToNotes();
    },
  });

  function returnToNotes() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.replace('/notes/filter/all');
    }
  }

  async function submitNote(formData: FormData) {
    const title = String(formData.get('title') ?? '').trim();
    const content = String(formData.get('content') ?? '');
    const tag = String(formData.get('tag') ?? '');

    if (title.length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!isNoteTag(tag)) {
      setError('Choose a valid tag.');
      return;
    }

    setError('');
    try {
      await createNoteMutation.mutateAsync({ title, content, tag });
    } catch {
      setError('Could not create the note. Please try again.');
    }
  }

  const isSubmitting = createNoteMutation.isPending;

  return (
    <form className={css.form} onReset={(event) => event.preventDefault()}>
      <div className={css.formGroup}>
        <label htmlFor={`${fieldId}-title`}>Title</label>
        <input
          id={`${fieldId}-title`}
          type="text"
          name="title"
          className={css.input}
          value={draft.title}
          required
          minLength={3}
          maxLength={50}
          disabled={isSubmitting}
          onChange={(event) => setDraft({ title: event.currentTarget.value })}
        />
      </div>

      <div className={css.formGroup}>
        <label htmlFor={`${fieldId}-content`}>Content</label>
        <textarea
          id={`${fieldId}-content`}
          name="content"
          rows={8}
          className={css.textarea}
          value={draft.content}
          maxLength={500}
          disabled={isSubmitting}
          onChange={(event) => setDraft({ content: event.currentTarget.value })}
        />
      </div>

      <div className={css.formGroup}>
        <label htmlFor={`${fieldId}-tag`}>Tag</label>
        <select
          id={`${fieldId}-tag`}
          name="tag"
          className={css.select}
          value={draft.tag}
          disabled={isSubmitting}
          onChange={(event) => {
            const tag = event.currentTarget.value;
            if (isNoteTag(tag)) setDraft({ tag });
          }}
        >
          {NOTE_TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className={css.error} role="alert">
          {error}
        </p>
      )}

      <div className={css.actions}>
        <button
          type="button"
          className={css.cancelButton}
          disabled={isSubmitting}
          onClick={returnToNotes}
        >
          Cancel
        </button>
        <button
          type="submit"
          className={css.submitButton}
          disabled={isSubmitting}
          formAction={submitNote}
        >
          {isSubmitting ? 'Creating…' : 'Create note'}
        </button>
      </div>
    </form>
  );
}
