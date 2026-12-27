import React from 'react';
import {
  CheckCircle2,
  XCircle,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  Info,
  ZoomIn,
} from 'lucide-react';
import type { QuizQuestion } from '../types/quiz';
import { MathText } from './MathText';
import { formatOptionDisplay } from '../utils/grading';
import { assetUrl } from '../utils/assetUrl';

interface ExplanationBoxProps {
  question: QuizQuestion;
  userAnswer?: string;
  isCorrect: boolean;
  onZoomImage: (src: string, alt?: string) => void;
}

export const ExplanationBox: React.FC<ExplanationBoxProps> = ({
  question,
  userAnswer,
  isCorrect,
  onZoomImage,
}) => {
  const isEssay = question.type === 'essay';
  const unanswered = !isEssay && (!userAnswer || !userAnswer.trim());

  const borderColor = isEssay
    ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/70 dark:bg-indigo-950/30'
    : isCorrect
      ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30'
      : 'border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/30';

  const headerBg = isEssay
    ? 'bg-indigo-100/80 dark:bg-indigo-900/50 text-indigo-900 dark:text-indigo-100'
    : isCorrect
      ? 'bg-emerald-100/80 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-100'
      : 'bg-rose-100/80 dark:bg-rose-900/50 text-rose-900 dark:text-rose-100';

  return (
    <div
      data-testid="explanation-box"
      className={`mt-5 rounded-xl border-2 overflow-hidden shadow-sm transition-all ${borderColor}`}
    >
      {/* 1. Kết luận Đúng / Sai + Đáp án chính xác */}
      <div className={`px-4 py-3 flex flex-wrap items-center justify-between gap-2 ${headerBg}`}>
        <div className="flex items-center gap-2 font-semibold text-sm sm:text-base">
          {isEssay ? (
            <>
              <BookOpen className="w-5 h-5 shrink-0" />
              <span>Bài giải mẫu chi tiết (Tự luận FSM / Thiết kế mạch)</span>
            </>
          ) : isCorrect ? (
            <>
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Chính xác! — Cách giải chi tiết</span>
            </>
          ) : (
            <>
              <XCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{unanswered ? 'Chưa trả lời' : 'Chưa chính xác'} — Cách giải chi tiết</span>
            </>
          )}
        </div>
        {!isEssay && (
          <div className="text-xs sm:text-sm font-medium px-2.5 py-1 rounded-full bg-white/80 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <span>Đáp án đúng:</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {question.type === 'short_answer' ? (
                `${question.correctAnswer}${question.unit ? ` ${question.unit}` : ''}`
              ) : (
                <MathText text={formatOptionDisplay(question, question.correctAnswer)} className="[&>div]:my-0 [&>div]:inline" />
              )}
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 space-y-4 text-sm text-slate-800 dark:text-slate-200">
        {/* Tóm tắt kết luận */}
        <div className="p-3 rounded-lg bg-white/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            1. Kết luận
          </div>
          <MathText text={question.explanation.summary} />
        </div>

        {/* Ghi chú nếu đề gốc / Moodle cũ / nháp PDF có sai lệch */}
        {question.systemKeyNote && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 flex items-start gap-2.5 text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="text-xs sm:text-sm leading-relaxed">
              <span className="font-semibold">Đối chiếu đề gốc / Hệ thống cũ: </span>
              {question.systemKeyNote}
            </div>
          </div>
        )}

        {/* 2. Công thức / Lý thuyết áp dụng */}
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
          <BookOpen className="w-4 h-4 mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-0.5">
              2. Lý thuyết & Công thức áp dụng (Lecture Note v1.2)
            </div>
            <MathText text={question.explanation.theoryRef} className="text-blue-950 dark:text-blue-100" />
          </div>
        </div>

        {/* Sơ đồ trạng thái / Minh họa lời giải (SVG) nếu có */}
        {question.explanation.diagramSvg && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-3 flex flex-col items-center">
            <button
              type="button"
              onClick={() =>
                onZoomImage(
                  assetUrl(question.explanation.diagramSvg),
                  `Sơ đồ lời giải – ${question.originalCode ?? question.id}`
                )
              }
              className="group relative w-full flex justify-center cursor-zoom-in"
            >
              <img
                src={assetUrl(question.explanation.diagramSvg)}
                alt="Sơ đồ lời giải"
                className="max-h-72 object-contain rounded"
              />
              <span className="absolute bottom-2 right-2 flex items-center gap-1 text-xs bg-slate-900/75 text-white px-2 py-1 rounded-md opacity-85 group-hover:opacity-100 transition">
                <ZoomIn className="w-3.5 h-3.5" /> Phóng to
              </span>
            </button>
          </div>
        )}

        {/* 3. Các bước giải chi tiết */}
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>3. Các bước giải chi tiết</span>
          </div>
          <ol className="space-y-2.5">
            {question.explanation.steps.map((step, idx) => (
              <li
                key={idx}
                className="flex gap-2.5 p-3 rounded-lg bg-white/95 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-800"
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900/70 text-blue-700 dark:text-blue-300 text-xs font-bold flex items-center justify-center mt-0.5">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <MathText text={step} />
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* 4. Phân tích đáp án nhiễu / Lưu ý */}
        {question.explanation.wrongOptionsNote && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-100/90 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <Info className="w-4 h-4 mt-0.5 shrink-0 text-slate-500 dark:text-slate-400" />
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">Lưu ý & Phân tích phương án nhiễu: </span>
              <MathText text={question.explanation.wrongOptionsNote} className="inline" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
