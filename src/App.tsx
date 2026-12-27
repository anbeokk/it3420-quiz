import React, { useState, useEffect, useCallback } from 'react';
import { Moon, Sun, Cpu } from 'lucide-react';
import type { QuizQuestion } from './types/quiz';
import { loadStorage, saveStorage, type QuizStorageState } from './utils/storage';
import { gradeAnswer } from './utils/grading';
import { HomeView } from './components/HomeView';
import { QuizSession } from './components/QuizSession';
import { ExamResultView } from './components/ExamResultView';
import { ImageLightbox } from './components/ImageLightbox';

interface ActiveSession {
  title: string;
  mode: 'practice' | 'exam';
  questions: QuizQuestion[];
  durationMinutes: number;
}

interface FinishedSession {
  title: string;
  mode: 'practice' | 'exam';
  questions: QuizQuestion[];
  durationMinutes: number;
  answers: Record<string, string>;
  elapsedSeconds: number;
}

export default function App() {
  const [storage, setStorage] = useState<QuizStorageState>(() => loadStorage());
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [finished, setFinished] = useState<FinishedSession | null>(null);
  const [lightbox, setLightbox] = useState<{ src: string; alt?: string } | null>(null);

  useEffect(() => {
    saveStorage(storage);
    const root = document.documentElement;
    if (storage.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [storage]);

  const toggleTheme = () => {
    setStorage((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const toggleBookmark = useCallback((qid: string) => {
    setStorage((prev) => {
      const exists = prev.bookmarks.includes(qid);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== qid)
          : [...prev.bookmarks, qid],
      };
    });
  }, []);

  const recordAttempt = useCallback((question: QuizQuestion, isCorrect: boolean) => {
    setStorage((prev) => {
      const solvedIds = prev.solvedIds.includes(question.id)
        ? prev.solvedIds
        : [...prev.solvedIds, question.id];
      const wrongIds = isCorrect
        ? prev.wrongIds.filter((id) => id !== question.id)
        : prev.wrongIds.includes(question.id)
          ? prev.wrongIds
          : [...prev.wrongIds, question.id];

      return {
        ...prev,
        solvedIds,
        wrongIds,
        attempts: {
          ...prev.attempts,
          [question.id]: {
            questionId: question.id,
            chapter: question.chapter,
            correct: isCorrect,
            timestamp: Date.now(),
          },
        },
      };
    });
  }, []);

  const handleStartQuiz = (config: ActiveSession) => {
    setFinished(null);
    setSession(config);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishExam = (answers: Record<string, string>, elapsedSeconds: number) => {
    if (!session) return;
    const gradable = session.questions.filter((q) => q.type !== 'essay');
    const correctCount = gradable.filter((q) => gradeAnswer(q, answers[q.id])).length;

    setStorage((prev) => ({
      ...prev,
      history: [
        {
          id: `hist-${Date.now()}`,
          examTitle: session.title,
          mode: session.mode,
          score: correctCount,
          total: gradable.length,
          timestamp: Date.now(),
          durationSeconds: elapsedSeconds,
        },
        ...prev.history.slice(0, 49),
      ],
    }));

    setFinished({
      ...session,
      answers,
      elapsedSeconds,
    });
    setSession(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetStorage = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ tiến độ, lịch sử thi và câu đã đánh dấu?')) {
      setStorage((prev) => ({
        bookmarks: [],
        wrongIds: [],
        solvedIds: [],
        attempts: {},
        history: [],
        theme: prev.theme,
      }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* Persistent Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setSession(null);
              setFinished(null);
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base leading-tight text-slate-900 dark:text-white">
                IT3420 Quiz Studio
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Điện tử cho Công nghệ thông tin • HUST
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            data-testid="theme-toggle"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            aria-label="Chuyển đổi giao diện Sáng / Tối"
          >
            {storage.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Sáng</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span>Tối</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-12">
        {session ? (
          <QuizSession
            title={session.title}
            mode={session.mode}
            questions={session.questions}
            durationMinutes={session.durationMinutes}
            bookmarks={storage.bookmarks}
            onRecordAttempt={recordAttempt}
            onToggleBookmark={toggleBookmark}
            onFinishExam={handleFinishExam}
            onExit={() => setSession(null)}
            onZoomImage={(src, alt) => setLightbox({ src, alt })}
          />
        ) : finished ? (
          <ExamResultView
            title={finished.title}
            questions={finished.questions}
            answers={finished.answers}
            elapsedSeconds={finished.elapsedSeconds}
            bookmarks={storage.bookmarks}
            onToggleBookmark={toggleBookmark}
            onRetry={() =>
              handleStartQuiz({
                title: finished.title,
                mode: finished.mode,
                questions: finished.questions,
                durationMinutes: finished.durationMinutes,
              })
            }
            onGoHome={() => setFinished(null)}
            onZoomImage={(src, alt) => setLightbox({ src, alt })}
          />
        ) : (
          <HomeView
            storage={storage}
            onStartQuiz={handleStartQuiz}
            onResetStorage={handleResetStorage}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-4 text-center text-xs text-slate-500 dark:text-slate-400">
        IT3420 / IT3420E / IT3421 – Điện tử cho Công nghệ thông tin (HUST) • Nguồn đối chiếu chuẩn: Lecture Note v1.2 (27/10/2025)
      </footer>

      {/* Image Lightbox Modal */}
      <ImageLightbox
        src={lightbox?.src ?? null}
        alt={lightbox?.alt}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
