import { useEffect, useState } from 'react';
import {
  BookmarkMinus,
  Pencil,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { PersonalNote, SavedSchoolNoteItem } from '../../types/app.ts';
import {
  formatEducationLevel,
  formatSchoolType,
} from '../../utils/schoolFormatters.ts';
import { SchoolAvatar } from '../explore/SchoolAvatar.tsx';

interface NoteEditorCardProps {
  item: SavedSchoolNoteItem;
  onOpenSchool: (schoolId: number) => void;
  onRemoveSchool: (schoolId: number) => Promise<void>;
  onSaveNote: (schoolId: number, content: string) => Promise<PersonalNote>;
  onDeleteNote: (schoolId: number) => Promise<void>;
  onGenerateProsCons: (schoolId: number, refresh?: boolean) => Promise<void>;
}

const MAX_NOTE_LENGTH = 5000;

export function NoteEditorCard({
  item,
  onOpenSchool,
  onRemoveSchool,
  onSaveNote,
  onDeleteNote,
  onGenerateProsCons,
}: NoteEditorCardProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.note?.content ?? '');
  const [savingNote, setSavingNote] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingNote, setDeletingNote] = useState(false);
  const [removingSchool, setRemovingSchool] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing) {
      setDraft(item.note?.content ?? '');
    }
  }, [item.note?.content, editing]);

  const savedDate = new Date(item.savedAt).toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const noteUpdatedDate = item.note
    ? new Date(item.note.updatedAt).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null;

  const trimmedDraft = draft.trim();
  const isSaveDisabled =
    savingNote || trimmedDraft.length === 0 || trimmedDraft.length > MAX_NOTE_LENGTH;

  const handleStartEdit = () => {
    setDraft(item.note?.content ?? '');
    setError(null);
    setConfirmingDelete(false);
    setEditing(true);
  };

  const handleCancelEdit = () => {
    setDraft(item.note?.content ?? '');
    setError(null);
    setEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaveDisabled) {
      if (trimmedDraft.length === 0) {
        setError('Please enter a note before saving.');
      }
      return;
    }

    setError(null);
    setSavingNote(true);
    try {
      await onSaveNote(item.schoolId, trimmedDraft);
      setEditing(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save note right now.',
      );
    } finally {
      setSavingNote(false);
    }
  };

  const handleConfirmDelete = async () => {
    setError(null);
    setDeletingNote(true);
    try {
      await onDeleteNote(item.schoolId);
      setConfirmingDelete(false);
      setDraft('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete note right now.',
      );
    } finally {
      setDeletingNote(false);
    }
  };

  const handleRemove = async () => {
    setError(null);
    setRemovingSchool(true);
    try {
      await onRemoveSchool(item.schoolId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to remove school right now.',
      );
      setRemovingSchool(false);
    }
  };

  const handleGenerateAi = async (refresh = false) => {
    if (generatingAi) return;
    setAiError(null);
    setGeneratingAi(true);
    try {
      await onGenerateProsCons(item.schoolId, refresh);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Unable to generate AI observations right now.',
      );
    } finally {
      setGeneratingAi(false);
    }
  };

  const textareaId = `note-textarea-${item.schoolId}`;

  return (
    <article
      aria-labelledby={`saved-school-title-${item.schoolId}`}
      className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-5 sm:p-6 space-y-5"
    >
      {/* School summary header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0">
          <SchoolAvatar
            name={item.name}
            imageUrl={item.imageUrl}
            schoolType={item.schoolType}
            size="sm"
          />

          <div className="min-w-0 space-y-1">
            <h2
              id={`saved-school-title-${item.schoolId}`}
              className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#1F2328] dark:text-[#ECECEE]"
            >
              <button
                type="button"
                onClick={() => onOpenSchool(item.schoolId)}
                className="text-left hover:text-[#2F6B4F] dark:hover:text-[#4A9370] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F] rounded"
              >
                {item.name}
              </button>
            </h2>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#57606A] dark:text-[#A1A1AA]">
              <span>
                {item.city}, {item.province}
              </span>
              <span aria-hidden="true">·</span>
              <span>{formatEducationLevel(item.educationLevel)}</span>
              <span aria-hidden="true">·</span>
              <span>{formatSchoolType(item.schoolType)}</span>
              <span aria-hidden="true">·</span>
              <span>Saved {savedDate}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRemove}
          disabled={removingSchool}
          aria-label={`Remove ${item.name} from Notes`}
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] hover:bg-stone-50 dark:hover:bg-[#2A2A2D] text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE] transition-colors whitespace-nowrap shrink-0 self-start disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F]"
        >
          <BookmarkMinus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{removingSchool ? 'Removing...' : 'Remove'}</span>
        </button>
      </div>

      {/* Private Personal Notes section */}
      <div className="pt-4 border-t border-stone-200 dark:border-[#2E2E30] space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="text-sm font-semibold text-[#1F2328] dark:text-[#ECECEE]">
              Personal Notes
            </h3>
            <span className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
              Private to your account
            </span>
          </div>

          {!editing && item.note && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium text-[#2F6B4F] dark:text-[#4A9370] hover:bg-[#2F6B4F]/10 dark:hover:bg-[#4A9370]/15 transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6B4F]"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit note</span>
              </button>

              {!confirmingDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setConfirmingDelete(true);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1 rounded-md text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] hover:text-red-600 dark:hover:text-red-400 hover:bg-stone-100 dark:hover:bg-[#2A2A2D] transition-colors focus-visible:outline-2 focus-visible:outline-[#2F6B4F]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete note</span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    disabled={deletingNote}
                    className="inline-flex items-center min-h-[34px] px-2.5 py-1 rounded-md bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors disabled:opacity-60"
                  >
                    {deletingNote ? 'Deleting...' : 'Confirm delete'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    disabled={deletingNote}
                    className="inline-flex items-center min-h-[34px] px-2.5 py-1 rounded-md border border-stone-200 dark:border-[#3A3A3D] text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSave} className="space-y-3">
            <div>
              <label htmlFor={textareaId} className="sr-only">
                Personal note for {item.name}
              </label>
              <textarea
                id={textareaId}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={4}
                maxLength={MAX_NOTE_LENGTH}
                placeholder="Write notes on admissions requirements, commute time, tuition impressions, or preferred strand/degree..."
                className="w-full rounded-lg border border-stone-300 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] px-3.5 py-2.5 text-sm text-[#1F2328] dark:text-[#ECECEE] placeholder:text-[#8C959F] dark:placeholder:text-[#71717A] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F] dark:focus:ring-[#4A9370]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs text-[#57606A] dark:text-[#A1A1AA]">
                {draft.length.toLocaleString()} / {MAX_NOTE_LENGTH.toLocaleString()}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={savingNote}
                  className="inline-flex items-center justify-center min-h-[38px] px-3.5 py-1.5 rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#191919] text-xs font-medium text-[#57606A] dark:text-[#A1A1AA] hover:text-[#1F2328] dark:hover:text-[#ECECEE] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaveDisabled}
                  className="inline-flex items-center justify-center min-h-[38px] px-4 py-1.5 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] dark:hover:bg-[#3D7F5F] text-white text-xs font-medium transition-colors disabled:opacity-50"
                >
                  {savingNote ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          </form>
        ) : item.note ? (
          <div className="space-y-2">
            <p className="text-sm text-[#1F2328] dark:text-[#ECECEE] leading-relaxed whitespace-pre-wrap">
              {item.note.content}
            </p>
            {noteUpdatedDate && (
              <p className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
                Updated {noteUpdatedDate}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-dashed border-stone-200 dark:border-[#3A3A3D] bg-[#FAFAF9] dark:bg-[#191919] p-4">
            <p className="text-xs sm:text-sm text-[#57606A] dark:text-[#A1A1AA]">
              No personal notes yet. Record entrance exam dates, scholarship deadlines, or commute observations.
            </p>
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] dark:hover:bg-[#3D7F5F] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add note</span>
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="text-xs sm:text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>

      {/* Visually separated AI Observations area */}
      <div className="rounded-lg border border-stone-200 dark:border-[#2E2E30] bg-[#FAFAF9] dark:bg-[#191919] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F2328] dark:text-[#ECECEE]">
              <Sparkles
                className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#4A9370]"
                aria-hidden="true"
              />
              <span>AI-Generated Observations</span>
            </div>
            <span className="text-xs text-[#57606A] dark:text-[#A1A1AA]">
              Not verified facts
            </span>
          </div>

          {item.prosCons && (
            <button
              type="button"
              onClick={() => void handleGenerateAi(true)}
              disabled={generatingAi}
              className="inline-flex items-center gap-1.5 min-h-[32px] px-2.5 py-1 rounded-md text-xs font-medium text-[#2F6B4F] dark:text-[#4A9370] hover:bg-[#2F6B4F]/10 dark:hover:bg-[#4A9370]/15 transition-colors disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3 h-3 ${generatingAi ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{generatingAi ? 'Refreshing...' : 'Regenerate'}</span>
            </button>
          )}
        </div>

        {item.prosCons ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs">
            <div className="space-y-1.5">
              <p className="font-medium text-[#1F2328] dark:text-[#ECECEE]">
                Potential Advantages
              </p>
              <ul className="list-disc pl-4 space-y-1 text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
                {item.prosCons.pros.map((pro, idx) => (
                  <li key={idx}>{pro}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1.5">
              <p className="font-medium text-[#1F2328] dark:text-[#ECECEE]">
                Considerations & Trade-offs
              </p>
              <ul className="list-disc pl-4 space-y-1 text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
                {item.prosCons.cons.map((con, idx) => (
                  <li key={idx}>{con}</li>
                ))}
              </ul>
            </div>
            {item.prosCons.limitations && (
              <p className="sm:col-span-2 text-[#57606A] dark:text-[#A1A1AA] border-t border-stone-200 dark:border-[#2E2E30] pt-2.5 leading-relaxed">
                <span className="font-medium text-[#1F2328] dark:text-[#ECECEE]">
                  Limitations:{' '}
                </span>
                {item.prosCons.limitations}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#57606A] dark:text-[#A1A1AA] leading-relaxed">
              Generate concise advantages and trade-offs grounded in this school&apos;s stored profile.
            </p>
            <button
              type="button"
              onClick={() => void handleGenerateAi(false)}
              disabled={generatingAi}
              className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg border border-stone-200 dark:border-[#3A3A3D] bg-white dark:bg-[#222222] hover:bg-stone-50 dark:hover:bg-[#2A2A2D] text-xs font-medium text-[#1F2328] dark:text-[#ECECEE] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto disabled:opacity-60"
            >
              <Sparkles
                className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#4A9370]"
                aria-hidden="true"
              />
              <span>
                {generatingAi ? 'Analyzing...' : 'Generate AI Pros & Cons'}
              </span>
            </button>
          </div>
        )}

        {aiError && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            {aiError}
          </p>
        )}
      </div>
    </article>
  );
}
