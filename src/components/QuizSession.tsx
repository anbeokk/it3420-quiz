import React, { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckSquare,
  ArrowLeft,
  Flag,
  Send,
  AlertTriangle,
} from 'lucide-react';
import type { QuizQuestion } from '../types/quiz';
import { QuestionCard } from './QuestionCard';
import { gradeAnswer } from '../utils/grading';

interface QuizSessionProps {
  title: string;
  mode: 'practice' | 'exam';
  questions: QuizQuestion[];
  durationMinutes: number;
  bookmarks: string[];
  onRecordAttempt: (question: QuizQuestion, isCorrect: boolean) => void;
  onToggleBookmark: (qid: string) => void;
  onFinishExam: (answers: Record<string, string>, elapsedSeconds: number) => void;
  onExit: () => void;
  onZoomImage: (src: string, alt?: string) => void;
}

export const QuizSession: React.FC<QuizSessionProps> = ({
  title,
  mode,
  questions,
  durationMinutes,
  bookmarks,
  onRecordAttempt,
  onToggleBookmark,
  onFinishExam,
  onExit,
  onZoomImage,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const currentQuestion = questions[currentIdx];

  const handleSubmitAll = useCallback(() => {
    // Record all gradable answers into storage history
    for (const q of questions) {
      if (q.type === 'essay') continue;
      const ans = answers[q.id];
      if (ans && ans.trim()) {
        onRecordAttempt(q, gradeAnswer(q, ans));
      } else if (mode === 'exam') {
        onRecordAttempt(q, false);
      }
    }
    onFinishExam(answers, elapsedSeconds);
  }, [questions, answers, mode, onRecordAttempt, onFinishExam, elapsedSeconds]);

  // Timer
  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
      if (mode === 'exam') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  // Auto-submit when exam timer hits 0
  useEffect(() => {
    if (mode === 'exam' && secondsLeft === 0) {
      handleSubmitAll();
    }
  }, [mode, secondsLeft, handleSubmitAll]);

  const handleAnswerChange = (qid: string, ans: string) => {
    setAnswers((prev) => ({ ...prev, [qid]: ans }));
  };

  const handleSubmitPractice = (q: QuizQuestion, ans: string) => {
    setAnswers((prev) => ({ ...prev, [q.id]: ans }));
    setRevealed((prev) => ({ ...prev, [q.id]: true }));
    if (q.type !== 'essay') {
      onRecordAttempt(q, gradeAnswer(q, ans));
    }
  };

  const toggleFlag = (qid: string) => {
    setFlagged((prev) => ({ ...prev, [qid]: !prev[qid] }));
  };

  const formatTimer = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const answeredCount = questions.filter((q) => (answers[q.id] ?? '').trim() !== '').length;
  const isLowTime = mode === 'exam' && secondsLeft <= 300;

  if (!currentQuestion) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-5">
      {/* Session Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 bg-white dark:bg-slate-900 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Thoát
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                  mode === 'exam'
                    ? 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300'
                    : 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300'
                }`}
              >
                {mode === 'exam' ? 'Thi thử HUST' : 'Luyện tập'}
              </span>
              <h2 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                {title}
              </h2>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Đã trả lời: <strong>{answeredCount}</strong> / {questions.length} câu
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {mode === 'exam' ? (
            <div
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono font-bold text-sm border ${
                isLowTime
                  ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-400 text-rose-700 dark:text-rose-300 animate-pulse'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTimer(secondsLeft)}
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              <Clock className="w-3.5 h-3.5" />
              {formatTimer(elapsedSeconds)}
            </div>
          )}

          <button
            type="button"
            data-testid="finish-session-btn"
            onClick={() => setShowSubmitConfirm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {mode === 'exam' ? 'Nộp bài' : 'Kết thúc & Thống kê'}
          </button>
        </div>
      </div>

      {/* Main 2-column layout: Question on left, HUST Question Palette on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <QuestionCard
            question={currentQuestion}
            index={currentIdx}
            total={questions.length}
            mode={mode}
            userAnswer={answers[currentQuestion.id] ?? ''}
            isRevealed={mode === 'practice' && Boolean(revealed[currentQuestion.id])}
            isBookmarked={bookmarks.includes(currentQuestion.id)}
            isFlagged={Boolean(flagged[currentQuestion.id])}
            onAnswerChange={(ans) => handleAnswerChange(currentQuestion.id, ans)}
            onSubmitPractice={(ans) => handleSubmitPractice(currentQuestion, ans)}
            onToggleBookmark={() => onToggleBookmark(currentQuestion.id)}
            onToggleFlag={() => toggleFlag(currentQuestion.id)}
            onZoomImage={onZoomImage}
          />

          {/* Prev / Next Navigation */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                setCurrentIdx((i) => Math.max(0, i - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 text-sm font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Câu trước
            </button>

            <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
              {currentIdx + 1} / {questions.length}
            </span>

            <button
              type="button"
              disabled={currentIdx === questions.length - 1}
              onClick={() => {
                setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-sm font-semibold text-white transition cursor-pointer"
            >
              Câu tiếp theo <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right-side HUST Question Navigator Palette */}
        <aside className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
              <CheckSquare className="w-4 h-4 text-blue-600" />
              Danh sách câu hỏi
            </h3>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const hasAns = (answers[q.id] ?? '').trim() !== '';
              const isRev = mode === 'practice' && Boolean(revealed[q.id]);
              const isOk = isRev && gradeAnswer(q, answers[q.id]);
              const isFl = Boolean(flagged[q.id]);

              let btnClass =
                'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent hover:border-blue-400';

              if (isRev) {
                if (q.type === 'essay') {
                  btnClass =
                    'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 border-indigo-400';
                } else if (isOk) {
                  btnClass =
                    'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border-emerald-400';
                } else {
                  btnClass =
                    'bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 border-rose-400';
                }
              } else if (hasAns) {
                btnClass =
                  'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 border-blue-400';
              }

              if (isCurrent) {
                btnClass += ' ring-2 ring-blue-600 ring-offset-1 dark:ring-offset-slate-900 font-extrabold';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(idx);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`relative h-9 rounded-lg border text-xs font-semibold flex items-center justify-center transition cursor-pointer ${btnClass}`}
                  title={`Câu ${idx + 1} (${q.originalCode ?? q.id})`}
                >
                  {idx + 1}
                  {isFl && (
                    <Flag className="w-2.5 h-2.5 text-amber-500 fill-amber-500 absolute -top-1 -right-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            {mode === 'practice' ? (
              <>
                <span className="flex items-center gap-1.5">
                  <i className="w-3 h-3 rounded bg-emerald-200 border border-emerald-400 inline-block" /> Đúng
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="w-3 h-3 rounded bg-rose-200 border border-rose-400 inline-block" /> Sai
                </span>
              </>
            ) : (
              <>
                <span className="flex items-center gap-1.5">
                  <i className="w-3 h-3 rounded bg-blue-200 border border-blue-400 inline-block" /> Đã làm
                </span>
                <span className="flex items-center gap-1.5">
                  <Flag className="w-3 h-3 text-amber-500 fill-amber-500" /> Cắm cờ
                </span>
              </>
            )}
            <span className="flex items-center gap-1.5">
              <i className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700 inline-block" /> Chưa làm
            </span>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          onClick={() => setShowSubmitConfirm(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-bold text-lg mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span>{mode === 'exam' ? 'Xác nhận nộp bài thi?' : 'Kết thúc phiên luyện tập?'}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Bạn đã trả lời <strong>{answeredCount} / {questions.length}</strong> câu hỏi.
              {answeredCount < questions.length && (
                <> Còn <strong>{questions.length - answeredCount}</strong> câu chưa trả lời.</>
              )}{' '}
              Sau khi nộp bài, hệ thống sẽ chấm điểm, thống kê theo từng Chương và mở toàn bộ{' '}
              <strong>Cách giải chi tiết cho cả câu đúng lẫn câu sai</strong>.
            </p>
            <div className="flex justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold cursor-pointer"
              >
                Tiếp tục làm
              </button>
              <button
                type="button"
                data-testid="confirm-submit-btn"
                onClick={() => {
                  setShowSubmitConfirm(false);
                  handleSubmitAll();
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer"
              >
                Xác nhận nộp bài
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
