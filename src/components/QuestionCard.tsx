import React, { useState, useEffect } from 'react';
import {
  Bookmark,
  Flag,
  ZoomIn,
  Send,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../types/quiz';
import { CHAPTER_NAMES } from '../types/quiz';
import { MathText } from './MathText';
import { ExplanationBox } from './ExplanationBox';
import { gradeAnswer } from '../utils/grading';
import { assetUrl } from '../utils/assetUrl';

interface QuestionCardProps {
  question: QuizQuestion;
  index: number;
  total: number;
  mode: 'practice' | 'exam' | 'review';
  userAnswer?: string;
  isRevealed: boolean;
  isBookmarked: boolean;
  isFlagged?: boolean;
  onAnswerChange: (answer: string) => void;
  onSubmitPractice?: (answer: string) => void;
  onToggleBookmark: () => void;
  onToggleFlag?: () => void;
  onZoomImage: (src: string, alt?: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  total,
  mode,
  userAnswer = '',
  isRevealed,
  isBookmarked,
  isFlagged = false,
  onAnswerChange,
  onSubmitPractice,
  onToggleBookmark,
  onToggleFlag,
  onZoomImage,
}) => {
  const [draftInput, setDraftInput] = useState(userAnswer);

  useEffect(() => {
    setDraftInput(userAnswer);
  }, [question.id, userAnswer]);

  const isCorrect = gradeAnswer(question, userAnswer);
  const locked = mode === 'review' || (mode === 'practice' && isRevealed && question.type !== 'essay');

  const questionImages: string[] = [];
  if (question.image) questionImages.push(question.image);
  if (question.images) questionImages.push(...question.images);

  const handleSelectOption = (optionId: string) => {
    if (locked) return;
    onAnswerChange(optionId);
    if (mode === 'practice' && onSubmitPractice) {
      onSubmitPractice(optionId);
    }
  };

  const handleShortSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftInput.trim()) return;
    onAnswerChange(draftInput.trim());
    if (mode === 'practice' && onSubmitPractice) {
      onSubmitPractice(draftInput.trim());
    }
  };

  const handleRevealEssay = () => {
    const val = draftInput.trim() || '(Đã xem bài giải mẫu)';
    onAnswerChange(val);
    if (onSubmitPractice) onSubmitPractice(val);
  };

  const typeLabel: Record<QuizQuestion['type'], string> = {
    mcq: 'Trắc nghiệm',
    true_false: 'Đúng / Sai',
    short_answer: 'Điền đáp án',
    image_mcq: 'Chọn sơ đồ mạch',
    essay: 'Tự luận FSM',
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-7">
      {/* Header metadata row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold">
            Câu {index + 1} / {total}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold">
            {CHAPTER_NAMES[question.chapter] ?? `Chương ${question.chapter}`}
          </span>
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-medium">
            {typeLabel[question.type]}
          </span>
          {question.originalCode && (
            <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
              {question.originalCode}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {mode === 'exam' && onToggleFlag && (
            <button
              type="button"
              onClick={onToggleFlag}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                isFlagged
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-700 dark:text-amber-300'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
              title="Cắm cờ xem lại"
            >
              <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-500' : ''}`} />
              <span>{isFlagged ? 'Đã cắm cờ' : 'Cắm cờ'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              isBookmarked
                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 text-amber-700 dark:text-amber-300'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
            title="Lưu câu hỏi để ôn lại"
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500' : ''}`} />
            <span className="hidden sm:inline">{isBookmarked ? 'Đã lưu' : 'Đánh dấu'}</span>
          </button>
        </div>
      </div>

      {/* Source tag */}
      <div className="text-xs text-slate-400 dark:text-slate-500 mb-3">
        Nguồn: <span className="font-medium text-slate-500 dark:text-slate-400">{question.examName}</span>
      </div>

      {/* Question text */}
      <div className="text-base sm:text-[17px] text-slate-900 dark:text-slate-100 mb-4">
        <MathText text={question.question} />
      </div>

      {/* Question circuit images (white container so black lines are crisp in dark mode) */}
      {questionImages.length > 0 && (
        <div
          className={`my-4 grid gap-3 ${
            questionImages.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {questionImages.map((imgSrc, imgIdx) => {
            const resolvedSrc = assetUrl(imgSrc);
            return (
              <button
                key={imgIdx}
                type="button"
                onClick={() =>
                  onZoomImage(resolvedSrc, `Sơ đồ câu ${index + 1} (${question.originalCode ?? question.id})`)
                }
                className="group relative flex items-center justify-center bg-white rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-blue-400 transition cursor-zoom-in"
              >
                <img
                  src={resolvedSrc}
                  alt={`Hình minh họa câu ${index + 1}`}
                  className="max-h-72 w-auto object-contain rounded"
                  loading="lazy"
                />
                <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900/75 text-white text-xs opacity-80 group-hover:opacity-100 transition">
                  <ZoomIn className="w-3.5 h-3.5" /> Phóng to
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Answer input area by type */}
      {(question.type === 'mcq' || question.type === 'true_false') && question.options && (
        <div className={`grid gap-2.5 mt-4 ${question.type === 'true_false' ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
          {question.options.map((opt) => {
            const selected = userAnswer === opt.id;
            const isRightOpt = opt.id === question.correctAnswer;

            let cardStyle =
              'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30';

            if (isRevealed) {
              if (isRightOpt) {
                cardStyle =
                  'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 ring-1 ring-emerald-500';
              } else if (selected && !isRightOpt) {
                cardStyle =
                  'border-rose-500 bg-rose-50 dark:bg-rose-950/50 ring-1 ring-rose-500';
              } else {
                cardStyle =
                  'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 opacity-70';
              }
            } else if (selected) {
              cardStyle =
                'border-blue-600 bg-blue-50 dark:bg-blue-950/50 ring-2 ring-blue-500/40';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={locked}
                onClick={() => handleSelectOption(opt.id)}
                data-testid={`option-${opt.id}`}
                className={`w-full text-left flex items-center gap-3 p-3.5 rounded-xl border-2 transition ${cardStyle} ${
                  locked ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <span
                  className={`flex-shrink-0 w-8 h-8 rounded-lg font-bold text-sm flex items-center justify-center ${
                    isRevealed && isRightOpt
                      ? 'bg-emerald-600 text-white'
                      : isRevealed && selected && !isRightOpt
                        ? 'bg-rose-600 text-white'
                        : selected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {question.type === 'true_false' ? (opt.id === 'True' ? 'Đ' : 'S') : opt.id}
                </span>
                <div className="flex-1 min-w-0 text-sm sm:text-base text-slate-800 dark:text-slate-100">
                  <MathText text={opt.text ?? opt.id} />
                </div>
                {isRevealed && isRightOpt && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
                {isRevealed && selected && !isRightOpt && (
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Image MCQ (A/B/C/D circuit diagram choices) */}
      {question.type === 'image_mcq' && question.options && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-4">
          {question.options.map((opt) => {
            const selected = userAnswer === opt.id;
            const isRightOpt = opt.id === question.correctAnswer;

            let cardStyle =
              'border-slate-200 dark:border-slate-700 hover:border-blue-400';
            if (isRevealed) {
              if (isRightOpt) {
                cardStyle = 'border-emerald-500 ring-2 ring-emerald-400/60';
              } else if (selected && !isRightOpt) {
                cardStyle = 'border-rose-500 ring-2 ring-rose-400/60';
              } else {
                cardStyle = 'border-slate-200 dark:border-slate-800 opacity-75';
              }
            } else if (selected) {
              cardStyle = 'border-blue-600 ring-2 ring-blue-500/40';
            }

            return (
              <div
                key={opt.id}
                className={`rounded-xl border-2 overflow-hidden bg-white dark:bg-slate-800 transition ${cardStyle}`}
              >
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => handleSelectOption(opt.id)}
                  data-testid={`option-${opt.id}`}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-700 ${
                    isRevealed && isRightOpt
                      ? 'bg-emerald-50 dark:bg-emerald-950/60'
                      : isRevealed && selected && !isRightOpt
                        ? 'bg-rose-50 dark:bg-rose-950/60'
                        : selected
                          ? 'bg-blue-50 dark:bg-blue-950/60'
                          : 'bg-slate-50 dark:bg-slate-800/80'
                  } ${locked ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-md font-bold text-sm flex items-center justify-center ${
                        isRevealed && isRightOpt
                          ? 'bg-emerald-600 text-white'
                          : isRevealed && selected && !isRightOpt
                            ? 'bg-rose-600 text-white'
                            : selected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                      {opt.text ?? `Phương án ${opt.id}`}
                    </span>
                  </div>
                  {isRevealed && isRightOpt && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  )}
                  {isRevealed && selected && !isRightOpt && (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  )}
                </button>
                {opt.image && (
                  <div className="relative bg-white p-2.5 flex flex-col items-center">
                    <img
                      src={assetUrl(opt.image)}
                      alt={`Phương án ${opt.id}`}
                      onClick={() => {
                        if (!locked) handleSelectOption(opt.id);
                      }}
                      className={`max-h-56 w-auto object-contain ${locked ? '' : 'cursor-pointer'}`}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onZoomImage(assetUrl(opt.image), `Phương án ${opt.id}`);
                      }}
                      className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" /> Phóng to sơ đồ {opt.id}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Short Answer (number / Boolean SoP / minterm list / MUX inputs) */}
      {question.type === 'short_answer' && (
        <form onSubmit={handleShortSubmit} className="mt-4">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                value={draftInput}
                disabled={locked}
                data-testid="short-answer-input"
                onChange={(e) => {
                  setDraftInput(e.target.value);
                  if (mode === 'exam') {
                    onAnswerChange(e.target.value);
                  }
                }}
                placeholder={question.placeholder ?? 'Nhập đáp án của bạn...'}
                className={`w-full px-4 py-3 rounded-xl border-2 font-mono text-sm sm:text-base transition outline-none ${
                  isRevealed
                    ? isCorrect
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100'
                      : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-blue-500'
                }`}
              />
              {question.unit && (
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  {question.unit}
                </span>
              )}
            </div>
            {mode === 'practice' && !isRevealed && (
              <button
                type="submit"
                data-testid="submit-short-answer"
                disabled={!draftInput.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Kiểm tra đáp án
              </button>
            )}
          </div>
          {!isRevealed && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              Hỗ trợ chấm linh hoạt: tự bỏ dấu cách thừa, nhận cả dấu `.` và `,` thập phân, sai số nhỏ và biểu thức K-map tương đương.
            </p>
          )}
        </form>
      )}

      {/* Essay (FSM Design + 7-segment decoder) */}
      {question.type === 'essay' && (
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Ô ghi chú / làm nháp của bạn (tùy chọn):
          </label>
          <textarea
            rows={4}
            value={draftInput}
            disabled={mode === 'review'}
            onChange={(e) => {
              setDraftInput(e.target.value);
              onAnswerChange(e.target.value);
            }}
            placeholder="Ghi nháp các trạng thái S0, S1..., bảng kích thích FF, biểu thức K-map và mã LED 7 thanh tại đây..."
            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 outline-none"
          />
          {mode !== 'review' && !isRevealed && (
            <button
              type="button"
              data-testid="reveal-essay-solution"
              onClick={handleRevealEssay}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Xem bài giải mẫu chi tiết
            </button>
          )}
        </div>
      )}

      {/* MANDATORY Explanation Box: ALWAYS opens whenever revealed (both CORRECT and INCORRECT!) */}
      {isRevealed && (
        <ExplanationBox
          question={question}
          userAnswer={userAnswer}
          isCorrect={isCorrect}
          onZoomImage={onZoomImage}
        />
      )}
    </div>
  );
};
