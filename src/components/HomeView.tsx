import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Play,
  Timer,
  Shuffle,
  Bookmark,
  AlertCircle,
  Layers,
  History,
  Trash2,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import { EXAMS, QUESTIONS_BY_EXAM, ALL_QUESTIONS, UNIQUE_QUESTIONS } from '../data';
import type { QuizQuestion } from '../types/quiz';
import { CHAPTER_NAMES } from '../types/quiz';
import type { QuizStorageState } from '../utils/storage';

interface HomeViewProps {
  storage: QuizStorageState;
  onStartQuiz: (config: {
    title: string;
    mode: 'practice' | 'exam';
    questions: QuizQuestion[];
    durationMinutes: number;
  }) => void;
  onResetStorage: () => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const HomeView: React.FC<HomeViewProps> = ({
  storage,
  onStartQuiz,
  onResetStorage,
}) => {
  const [activeTab, setActiveTab] = useState<'exams' | 'chapters' | 'random' | 'history'>('exams');
  const [randomCount, setRandomCount] = useState<number>(26);
  const [randomIncludeEssay, setRandomIncludeEssay] = useState<boolean>(true);

  const chapterStats = useMemo(() => {
    const map: Record<number, { total: number; unique: number; attempted: number; correct: number }> = {};
    for (let c = 1; c <= 8; c++) {
      map[c] = { total: 0, unique: 0, attempted: 0, correct: 0 };
    }
    for (const q of ALL_QUESTIONS) {
      map[q.chapter].total++;
      if (!q.duplicateOf) map[q.chapter].unique++;
    }
    for (const rec of Object.values(storage.attempts)) {
      if (map[rec.chapter]) {
        map[rec.chapter].attempted++;
        if (rec.correct) map[rec.chapter].correct++;
      }
    }
    return map;
  }, [storage.attempts]);

  const wrongQuestions = useMemo(
    () => ALL_QUESTIONS.filter((q) => storage.wrongIds.includes(q.id)),
    [storage.wrongIds]
  );

  const bookmarkedQuestions = useMemo(
    () => ALL_QUESTIONS.filter((q) => storage.bookmarks.includes(q.id)),
    [storage.bookmarks]
  );

  const startRandomExam = (mode: 'practice' | 'exam') => {
    const pool = randomIncludeEssay
      ? UNIQUE_QUESTIONS
      : UNIQUE_QUESTIONS.filter((q) => q.type !== 'essay');
    const essays = pool.filter((q) => q.type === 'essay');
    const nonEssays = shuffleArray(pool.filter((q) => q.type !== 'essay'));

    let picked: QuizQuestion[];
    if (randomIncludeEssay && essays.length > 0) {
      const oneEssay = essays[Math.floor(Math.random() * essays.length)];
      picked = [...nonEssays.slice(0, Math.max(1, randomCount - 1)), oneEssay];
    } else {
      picked = nonEssays.slice(0, randomCount);
    }

    onStartQuiz({
      title: `Đề thi tổng hợp ngẫu nhiên (${picked.length} câu – Không trùng lặp)`,
      mode,
      questions: picked,
      durationMinutes: Math.max(25, Math.round(picked.length * 2.2)),
    });
  };

  const totalSolved = storage.solvedIds.length;
  const overallAccuracy = useMemo(() => {
    const vals = Object.values(storage.attempts);
    if (vals.length === 0) return 0;
    return Math.round((vals.filter((v) => v.correct).length / vals.length) * 100);
  }, [storage.attempts]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 sm:p-8 shadow-lg">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-blue-200 mb-3">
              <Cpu className="w-3.5 h-3.5" />
              HUST • IT3420 / IT3420E / IT3421
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Ôn Thi Điện Tử cho Công Nghệ Thông Tin
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
              Tổng hợp <strong>100% câu hỏi từ toàn bộ 7 tài liệu PDF</strong> (6 đề thi giữa kỳ/cuối kỳ + Bài tập 8 Chương trong Lecture Note v1.2).
              Tự động hiển thị <strong>cách giải chi tiết chuẩn KaTeX</strong> cho mọi câu trả lời — dù đúng hay sai.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-3.5 text-center">
              <div className="text-2xl font-extrabold text-white">{ALL_QUESTIONS.length}</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Tổng câu hỏi</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-3.5 text-center">
              <div className="text-2xl font-extrabold text-emerald-300">{totalSolved}</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Đã luyện tập</div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-3.5 text-center">
              <div className="text-2xl font-extrabold text-amber-300">{overallAccuracy}%</div>
              <div className="text-[11px] text-blue-200 mt-0.5">Tỷ lệ đúng</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Review Shortcuts: Wrong Answers + Bookmarks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Ôn lại các câu đã làm sai
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Hiện có <strong>{wrongQuestions.length}</strong> câu cần củng cố
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={wrongQuestions.length === 0}
            onClick={() =>
              onStartQuiz({
                title: `Ôn tập các câu đã làm sai (${wrongQuestions.length} câu)`,
                mode: 'practice',
                questions: wrongQuestions,
                durationMinutes: 45,
              })
            }
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0"
          >
            Ôn ngay
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                Câu hỏi đã đánh dấu (Bookmark)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Bạn đã lưu <strong>{bookmarkedQuestions.length}</strong> câu hỏi quan trọng
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={bookmarkedQuestions.length === 0}
            onClick={() =>
              onStartQuiz({
                title: `Ôn tập câu hỏi đã đánh dấu (${bookmarkedQuestions.length} câu)`,
                mode: 'practice',
                questions: bookmarkedQuestions,
                durationMinutes: 45,
              })
            }
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0"
          >
            Xem lại
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            ['exams', 'Theo từng Bộ đề gốc (7)', BookOpen],
            ['chapters', 'Ôn theo từng Chương (1–8)', Layers],
            ['random', 'Đề tổng hợp ngẫu nhiên', Shuffle],
            ['history', `Lịch sử thi (${storage.history.length})`, History],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            data-testid={`tab-${key}`}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === key
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: 7 Original PDF Exam Sets */}
      {activeTab === 'exams' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXAMS.map((exam) => {
            const qs = QUESTIONS_BY_EXAM[exam.id] ?? [];
            const doneCount = qs.filter((q) => storage.solvedIds.includes(q.id)).length;
            const pct = qs.length > 0 ? Math.round((doneCount / qs.length) * 100) : 0;

            return (
              <div
                key={exam.id}
                data-testid={`exam-card-${exam.id}`}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                      {exam.badge}
                    </span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {qs.length} câu • {exam.durationMinutes} phút
                    </span>
                  </div>
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
                    {exam.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {exam.description}
                  </p>
                  {exam.note && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg px-2.5 py-1.5 mt-2">
                      {exam.note}
                    </p>
                  )}

                  {/* Progress bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Tiến độ đã làm</span>
                      <span className="font-semibold">
                        {doneCount}/{qs.length} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    data-testid={`practice-${exam.id}`}
                    onClick={() =>
                      onStartQuiz({
                        title: exam.name,
                        mode: 'practice',
                        questions: qs,
                        durationMinutes: exam.durationMinutes,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                  >
                    <Play className="w-4 h-4" /> Luyện tập
                  </button>
                  <button
                    type="button"
                    data-testid={`exam-${exam.id}`}
                    onClick={() =>
                      onStartQuiz({
                        title: exam.name,
                        mode: 'exam',
                        questions: qs,
                        durationMinutes: exam.durationMinutes,
                      })
                    }
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold transition cursor-pointer"
                  >
                    <Timer className="w-4 h-4" /> Thi thử
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: By Chapter (1..8) */}
      {activeTab === 'chapters' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((ch) => {
            const st = chapterStats[ch];
            const qs = UNIQUE_QUESTIONS.filter((q) => q.chapter === ch);
            const acc = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : null;

            return (
              <div
                key={ch}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                      Chương {ch}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {qs.length} câu duy nhất
                    </span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                    {CHAPTER_NAMES[ch].replace(/^Chương \d+:\s*/, '')}
                  </h3>
                  <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    {acc !== null ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đúng {st.correct}/{st.attempted} ({acc}%)
                      </span>
                    ) : (
                      <span>Chưa có dữ liệu ôn tập</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      onStartQuiz({
                        title: `Ôn tập ${CHAPTER_NAMES[ch]}`,
                        mode: 'practice',
                        questions: qs,
                        durationMinutes: Math.max(20, qs.length * 2),
                      })
                    }
                    className="px-2.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Luyện tập
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onStartQuiz({
                        title: `Kiểm tra ${CHAPTER_NAMES[ch]}`,
                        mode: 'exam',
                        questions: shuffleArray(qs),
                        durationMinutes: Math.max(20, qs.length * 2),
                      })
                    }
                    className="px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold transition cursor-pointer"
                  >
                    Thi thử
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: Random Combined Exam (Deduplicated) */}
      {activeTab === 'random' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 max-w-2xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Shuffle className="w-5 h-5 text-blue-600" />
            Tạo Đề thi tổng hợp ngẫu nhiên (Tự động khử trùng lặp)
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Hệ thống tự động loại bỏ các câu trùng hệt giữa các bộ đề, chọn ngẫu nhiên từ kho{' '}
            <strong>{UNIQUE_QUESTIONS.length} câu hỏi duy nhất</strong> phủ đủ 8 chương.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Số lượng câu hỏi:
              </label>
              <div className="flex flex-wrap gap-2">
                {[15, 20, 26, 40, 60].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRandomCount(n)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
                      randomCount === n
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {n} câu
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={randomIncludeEssay}
                onChange={(e) => setRandomIncludeEssay(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-600"
              />
              <span>Bao gồm 1 câu tự luận thiết kế FSM + LED 7 thanh ở cuối đề (giống cấu trúc đề thi cuối kỳ HUST)</span>
            </label>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => startRandomExam('exam')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition cursor-pointer"
              >
                <Timer className="w-4 h-4" /> Bắt đầu Thi thử ({randomCount} câu)
              </button>
              <button
                type="button"
                onClick={() => startRandomExam('practice')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm transition cursor-pointer"
              >
                <Play className="w-4 h-4" /> Luyện tập ngẫu nhiên
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Exam History */}
      {activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white">
              Lịch sử làm bài (Lưu trên trình duyệt)
            </h3>
            <button
              type="button"
              onClick={onResetStorage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Xóa toàn bộ dữ liệu ôn tập
            </button>
          </div>

          {storage.history.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              Chưa có lịch sử nộp bài nào. Hãy chọn một đề để bắt đầu luyện tập hoặc thi thử!
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {storage.history.map((item) => {
                const score10 = item.total > 0 ? ((item.score / item.total) * 10).toFixed(2) : '10.00';
                return (
                  <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white">{item.examTitle}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.mode === 'exam' ? 'Thi thử' : 'Luyện tập'} •{' '}
                        {new Date(item.timestamp).toLocaleString('vi-VN')} •{' '}
                        {Math.floor(item.durationSeconds / 60)}p {item.durationSeconds % 60}s
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        {item.score}/{item.total} câu đúng
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold text-xs">
                        {score10} / 10
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
