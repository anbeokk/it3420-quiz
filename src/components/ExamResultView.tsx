import React, { useMemo, useState } from 'react';
import {
  Award,
  RotateCcw,
  Home,
  BarChart3,
  CheckCircle2,
  XCircle,
  Clock,
  Filter,
} from 'lucide-react';
import type { QuizQuestion } from '../types/quiz';
import { CHAPTER_NAMES } from '../types/quiz';
import { gradeAnswer } from '../utils/grading';
import { QuestionCard } from './QuestionCard';

interface ExamResultViewProps {
  title: string;
  questions: QuizQuestion[];
  answers: Record<string, string>;
  elapsedSeconds: number;
  bookmarks: string[];
  onToggleBookmark: (qid: string) => void;
  onRetry: () => void;
  onGoHome: () => void;
  onZoomImage: (src: string, alt?: string) => void;
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({
  title,
  questions,
  answers,
  elapsedSeconds,
  bookmarks,
  onToggleBookmark,
  onRetry,
  onGoHome,
  onZoomImage,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct' | 'essay'>('all');

  const stats = useMemo(() => {
    let gradable = 0;
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    let essays = 0;

    const byChapter: Record<number, { total: number; correct: number }> = {};

    for (const q of questions) {
      if (q.type === 'essay') {
        essays++;
        continue;
      }
      gradable++;
      const ans = answers[q.id];
      const ok = gradeAnswer(q, ans);
      if (!byChapter[q.chapter]) byChapter[q.chapter] = { total: 0, correct: 0 };
      byChapter[q.chapter].total++;
      if (ok) {
        correct++;
        byChapter[q.chapter].correct++;
      } else {
        wrong++;
        if (!ans || !ans.trim()) unanswered++;
      }
    }

    const score10 = gradable > 0 ? (correct / gradable) * 10 : 10;
    return { gradable, correct, wrong, unanswered, essays, score10, byChapter };
  }, [questions, answers]);

  const filteredQuestions = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => {
        if (filter === 'all') return true;
        if (filter === 'essay') return q.type === 'essay';
        const ok = gradeAnswer(q, answers[q.id]);
        if (filter === 'correct') return q.type !== 'essay' && ok;
        if (filter === 'wrong') return q.type !== 'essay' && !ok;
        return true;
      });
  }, [questions, answers, filter]);

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Top Score Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
              <Award className="w-4 h-4" />
              Kết quả bài thi
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Thời gian làm bài: {mins} phút {secs} giây
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-center px-5 py-3 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md">
              <div className="text-xs uppercase font-semibold opacity-85">Điểm thang 10</div>
              <div className="text-3xl font-extrabold mt-0.5">{stats.score10.toFixed(2)}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800">
                <div className="text-emerald-700 dark:text-emerald-300 font-bold text-base">
                  {stats.correct}/{stats.gradable}
                </div>
                <div className="text-emerald-600 dark:text-emerald-400">Đúng</div>
              </div>
              <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800">
                <div className="text-rose-700 dark:text-rose-300 font-bold text-base">{stats.wrong}</div>
                <div className="text-rose-600 dark:text-rose-400">Sai / Bỏ trống</div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2.5 mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Làm lại đề này
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-semibold transition cursor-pointer"
          >
            <Home className="w-4 h-4" /> Về trang chủ
          </button>
        </div>
      </div>

      {/* Chapter Accuracy Breakdown */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-4">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <span>Thống kê tỷ lệ đúng theo từng Chương (Phân tích điểm yếu)</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {Object.entries(stats.byChapter)
            .sort(([a], [b]) => Number(a) - Number(b))
            .map(([chStr, d]) => {
              const ch = Number(chStr);
              const pct = Math.round((d.correct / d.total) * 100);
              const barColor =
                pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500';
              return (
                <div
                  key={ch}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                    <span className="font-semibold text-slate-800 dark:text-slate-100 truncate pr-2">
                      {CHAPTER_NAMES[ch]}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 shrink-0">
                      {d.correct}/{d.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Filter Bar for Full Review */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
          <Filter className="w-4 h-4 text-blue-600" />
          <span>Xem lại toàn bộ lời giải chi tiết (tự động mở cả câu đúng & câu sai)</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['all', `Tất cả (${questions.length})`],
              ['wrong', `Câu sai (${stats.wrong})`],
              ['correct', `Câu đúng (${stats.correct})`],
              ...(stats.essays > 0 ? [['essay', `Tự luận (${stats.essays})`]] : []),
            ] as Array<['all' | 'wrong' | 'correct' | 'essay', string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                filter === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Full Question Review List — isRevealed is ALWAYS TRUE! */}
      <div className="space-y-5">
        {filteredQuestions.length === 0 ? (
          <div className="text-center py-10 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-500 mb-2" />
            Không có câu hỏi nào trong nhóm lọc này!
          </div>
        ) : (
          filteredQuestions.map(({ q, idx }) => (
            <QuestionCard
              key={q.id}
              question={q}
              index={idx}
              total={questions.length}
              mode="review"
              userAnswer={answers[q.id] ?? ''}
              isRevealed={true}
              isBookmarked={bookmarks.includes(q.id)}
              onAnswerChange={() => {}}
              onToggleBookmark={() => onToggleBookmark(q.id)}
              onZoomImage={onZoomImage}
            />
          ))
        )}
      </div>
    </div>
  );
};
