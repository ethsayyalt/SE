import { useCallback, useEffect, useState } from 'react';
import { Bookmark, Compass } from 'lucide-react';
import { ApiError, api } from '../../lib/api.ts';
import type {
  PersonalNote,
  SavedSchoolNoteItem,
  SchoolDetail,
} from '../../types/app.ts';
import { SchoolDetailsView } from '../explore/SchoolDetailsView.tsx';
import { NoteEditorCard } from './NoteEditorCard.tsx';
import { SchoolComparePanel } from './SchoolComparePanel.tsx';

interface NotesViewProps {
  onGoToExplore: () => void;
}

export function NotesView({ onGoToExplore }: NotesViewProps) {
  const [items, setItems] = useState<SavedSchoolNoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSchool, setSelectedSchool] = useState<SchoolDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [savingDetailToggle, setSavingDetailToggle] = useState(false);

  const loadNotes = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getNotes(signal);
      setItems(data.items);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load your saved schools right now.',
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadNotes(controller.signal);
    return () => controller.abort();
  }, [loadNotes]);

  const handleOpenSchool = async (schoolId: number) => {
    setLoadingDetail(true);
    setDetailError(null);
    try {
      const data = await api.getSchoolDetail(schoolId);
      setSelectedSchool(data.school);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setDetailError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load school details right now.',
      );
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleToggleSaveFromDetail = async (
    schoolId: number,
    currentlySaved: boolean,
  ) => {
    if (savingDetailToggle) return;
    setSavingDetailToggle(true);
    try {
      if (currentlySaved) {
        await api.unsaveSchool(schoolId);
        setSelectedSchool((prev) =>
          prev && prev.id === schoolId ? { ...prev, isSaved: false } : prev,
        );
        setItems((prev) => prev.filter((item) => item.schoolId !== schoolId));
      } else {
        await api.saveSchool(schoolId);
        setSelectedSchool((prev) =>
          prev && prev.id === schoolId ? { ...prev, isSaved: true } : prev,
        );
        void loadNotes();
      }
    } finally {
      setSavingDetailToggle(false);
    }
  };

  const handleRemoveSchool = async (schoolId: number) => {
    await api.unsaveSchool(schoolId);
    setItems((prev) => prev.filter((item) => item.schoolId !== schoolId));
  };

  const handleSaveNote = async (
    schoolId: number,
    content: string,
  ): Promise<PersonalNote> => {
    const { note } = await api.upsertNote(schoolId, content);
    setItems((prev) =>
      prev.map((item) =>
        item.schoolId === schoolId ? { ...item, note } : item,
      ),
    );
    return note;
  };

  const handleDeleteNote = async (schoolId: number) => {
    await api.deleteNote(schoolId);
    setItems((prev) =>
      prev.map((item) =>
        item.schoolId === schoolId ? { ...item, note: null } : item,
      ),
    );
  };

  const handleGenerateProsCons = async (schoolId: number, refresh = false) => {
    const { prosCons } = await api.generateSchoolProsCons(schoolId, refresh);
    setItems((prev) =>
      prev.map((item) =>
        item.schoolId === schoolId ? { ...item, prosCons } : item,
      ),
    );
  };

  if (selectedSchool) {
    return (
      <SchoolDetailsView
        school={selectedSchool}
        onBack={() => setSelectedSchool(null)}
        onToggleSave={handleToggleSaveFromDetail}
        saving={savingDetailToggle}
        backLabel="Back to Notes"
      />
    );
  }

  return (
    <section aria-labelledby="notes-heading" className="space-y-6">
      <div className="space-y-2">
        <h1
          id="notes-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2328] dark:text-[#ECECEE]"
        >
          In Consideration
        </h1>
        <p className="text-sm sm:text-base text-[#57606A] dark:text-[#A1A1AA]">
          Review saved schools, manage private research notes, and organize your shortlist.
        </p>
      </div>

      {detailError && (
        <div
          role="alert"
          className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {detailError}
        </div>
      )}

      {loadingDetail && (
        <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 text-sm text-[#57606A] dark:text-[#A1A1AA]">
          Loading school profile...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="bg-white dark:bg-[#222222] border border-red-200 dark:border-red-900/50 rounded-xl p-6 space-y-3"
        >
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={() => void loadNotes()}
            className="inline-flex items-center min-h-[38px] px-4 py-2 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] dark:hover:bg-[#3D7F5F] text-white text-sm font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-6 space-y-4 animate-pulse"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-stone-200 dark:bg-[#2E2E30]" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-56 rounded bg-stone-200 dark:bg-[#2E2E30]" />
                  <div className="h-3 w-40 rounded bg-stone-200 dark:bg-[#2E2E30]" />
                </div>
              </div>
              <div className="h-16 rounded-lg bg-stone-100 dark:bg-[#2E2E30]" />
            </div>
          ))}
        </div>
      ) : !error && items.length === 0 ? (
        <div className="bg-white dark:bg-[#222222] border border-stone-200 dark:border-[#2E2E30] rounded-xl p-10 text-center space-y-4">
          <div className="w-11 h-11 mx-auto rounded-lg bg-stone-100 dark:bg-[#191919] border border-stone-200 dark:border-[#3A3A3D] flex items-center justify-center">
            <Bookmark
              className="w-5 h-5 text-[#2F6B4F] dark:text-[#4A9370]"
              aria-hidden="true"
            />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-display text-lg font-semibold text-[#1F2328] dark:text-[#ECECEE]">
              No saved schools yet
            </h2>
            <p className="text-sm text-[#57606A] dark:text-[#A1A1AA]">
              Browse Senior High Schools and Colleges in Explore, then click Save to build your shortlist and record personal notes.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={onGoToExplore}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[#2F6B4F] hover:bg-[#25553E] dark:bg-[#4A9370] dark:hover:bg-[#3D7F5F] text-white text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F6B4F]"
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Go to Explore</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <SchoolComparePanel items={items} />

          <div className="space-y-4">
            <p className="text-xs sm:text-sm text-[#57606A] dark:text-[#A1A1AA]">
              {items.length} saved {items.length === 1 ? 'school' : 'schools'}
            </p>

            {items.map((item) => (
              <NoteEditorCard
                key={item.schoolId}
                item={item}
                onOpenSchool={(schoolId) => void handleOpenSchool(schoolId)}
                onRemoveSchool={handleRemoveSchool}
                onSaveNote={handleSaveNote}
                onDeleteNote={handleDeleteNote}
                onGenerateProsCons={handleGenerateProsCons}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
