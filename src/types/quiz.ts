export type QuestionType = 'mcq' | 'true_false' | 'short_answer' | 'image_mcq' | 'essay';

export interface QuestionOption {
  id: string;
  text?: string;
  image?: string;
}

export interface QuestionExplanation {
  summary: string;
  theoryRef: string;
  steps: string[];
  wrongOptionsNote?: string;
  diagramSvg?: string;
}

export interface QuizQuestion {
  id: string;
  originalCode?: string;
  sourceFile: string;
  examId: string;
  examName: string;
  chapter: number;
  type: QuestionType;
  question: string;
  image?: string;
  images?: string[];
  options?: QuestionOption[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  unit?: string;
  numericTolerance?: number;
  placeholder?: string;
  duplicateOf?: string;
  systemKeyNote?: string;
  explanation: QuestionExplanation;
}

export interface ExamMeta {
  id: string;
  name: string;
  shortName: string;
  sourceFile: string;
  description: string;
  durationMinutes: number;
  badge: string;
  note?: string;
}

export const CHAPTER_NAMES: Record<number, string> = {
  1: 'Chương 1: RLC và ứng dụng',
  2: 'Chương 2: Diode và ứng dụng',
  3: 'Chương 3: Transistor BJT và ứng dụng',
  4: 'Chương 4: Khuếch đại thuật toán (Op-Amp)',
  5: 'Chương 5: Cơ sở lý thuyết mạch số',
  6: 'Chương 6: Đại số Boole',
  7: 'Chương 7: Mạch tổ hợp',
  8: 'Chương 8: Mạch tuần tự',
};
