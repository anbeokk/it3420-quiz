import type { ExamMeta, QuizQuestion } from '../types/quiz';
import exam1 from './exam1_20241.json';
import exam2 from './exam2_20232e.json';
import exam3 from './exam3_20231_notes.json';
import exam4 from './exam4_gk20221.json';
import exam5 from './exam5_ck20221_a.json';
import exam6 from './exam6_ck20221_b.json';
import lecture from './lecture_exercises.json';

export const EXAMS: ExamMeta[] = [
  {
    id: 'exam1_20241',
    name: 'Đề thi thử Cuối kỳ số 1 (2024.1)',
    shortName: 'CK Thử 2024.1',
    sourceFile: '[studocu.com] - Bài thi trắc nghiệm đề thi thử cuối kỳ số 1 (không set thời gian) 2024.1.pdf',
    description: 'Đề tiếng Việt từ Daotao.ai (28 câu có trong PDF, đã tự giải & kiểm chứng 100%, gồm cả câu chọn mạch DC/AC bằng hình vẽ).',
    durationMinutes: 60,
    badge: '2024.1 • Tự giải 100%',
    note: 'Bản PDF gốc trên Daotao.ai in dừng tại câu 28 (#71ce45, câu 29–31 bị cắt khi xuất PDF); hình mạch câu 28 đã được khôi phục nguyên vẹn.'
  },
  {
    id: 'exam2_20232e',
    name: 'Đề thi thử Cuối kỳ IT3420E (2023.2 – Việt hóa)',
    shortName: 'CK IT3420E 2023.2',
    sourceFile: '[studocu.com] - Điện tử CNTT - Thi Thử Cuối Kỳ IT3420E 20232.pdf',
    description: 'Đề tiếng Anh đã dịch 100% sang tiếng Việt chuẩn thuật ngữ bài giảng (25 câu trắc nghiệm/điền đáp án + 1 câu tự luận Mealy FSM đếm bit 1).',
    durationMinutes: 60,
    badge: '2023.2 • Việt hóa + FSM'
  },
  {
    id: 'exam3_20231_notes',
    name: 'Đề thi Cuối kỳ IT3420 (2023.1 – Kíp 3)',
    shortName: 'CK 2023.1 Kíp 3',
    sourceFile: '[studocu.com] - Electronics IT-IT3420 Final Exam Review Notes.pdf',
    description: 'Trích xuất từ ảnh chụp phòng thi 2023.1 Kíp 3, toàn bộ sơ đồ mạch đã vẽ lại bằng SVG sắc nét và sửa sạch lỗi viết tay nháp + tự luận Moore FSM "ICT".',
    durationMinutes: 60,
    badge: '2023.1 • SVG sạch + Sửa lỗi nháp'
  },
  {
    id: 'exam4_gk20221',
    name: 'Đề thi thử Giữa kỳ IT3420 (2022.1)',
    shortName: 'GK 2022.1',
    sourceFile: '[studocu.com] - Thi Giữa Kỳ IT3420 - Tài Liệu Cuối Kỳ Đạt Điểm Tối Đa.pdf',
    description: '20 câu trọng tâm Chương 1–4 (RLC, Diode, BJT DC/AC, Op-Amp), đối chiếu rõ các câu mâu thuẫn giữa đáp án Moodle cũ và lý thuyết chuẩn.',
    durationMinutes: 45,
    badge: 'Giữa kỳ • Chương 1–4'
  },
  {
    id: 'exam5_ck20221_a',
    name: 'Đề thi thử Cuối kỳ IT3420 (2022.1 – Mã đề A)',
    shortName: 'CK 2022.1 (Đề A)',
    sourceFile: '[studocu.com] - Thi thử cuối kỳ IT3420_20221 - Đánh giá và Giải đáp câu hỏi 2022.1.pdf',
    description: '26 câu đầy đủ (25 trắc nghiệm/điền số + 1 tự luận Moore FSM kiểm tra chẵn lẻ dùng FF-D), đã kiểm chứng lỗi OCR MUX và công thức Av.',
    durationMinutes: 60,
    badge: '2022.1 • Mã đề A'
  },
  {
    id: 'exam6_ck20221_b',
    name: 'Đề thi thử Cuối kỳ IT3420 (2022.1 – Mã đề B, đã hiệu đính)',
    shortName: 'CK 2022.1 (Đề B)',
    sourceFile: 'Thi_thu_cuoi_ky_2022.1_ien_tu.pdf',
    description: '26 câu đã hiệu đính 100% lỗi dịch máy trình duyệt, bổ sung các câu khác bộ số (Bù 2, tính r_π, Op-Amp, Diode ngược) + tự luận Mealy FSM dùng FF-JK.',
    durationMinutes: 60,
    badge: '2022.1 • Hiệu đính sạch'
  },
  {
    id: 'lecture_exercises',
    name: 'Bài tập trong Bài giảng (8 Chương)',
    shortName: 'Bài tập Bài giảng',
    sourceFile: 'IT3421_IT3420_IT3420E_LectureNote_v1.2_27_10_2025.pdf',
    description: 'Toàn bộ 44 bài tập có đáp số Chương 1–4 kèm 38 hình sơ đồ mạch sắc nét + 14 bài tập trọng tâm Chương 5–8 trích trực tiếp từ Lecture Note v1.2.',
    durationMinutes: 90,
    badge: '8 Chương • Lecture Note v1.2'
  }
];

export const QUESTIONS_BY_EXAM: Record<string, QuizQuestion[]> = {
  exam1_20241: exam1 as QuizQuestion[],
  exam2_20232e: exam2 as QuizQuestion[],
  exam3_20231_notes: exam3 as QuizQuestion[],
  exam4_gk20221: exam4 as QuizQuestion[],
  exam5_ck20221_a: exam5 as QuizQuestion[],
  exam6_ck20221_b: exam6 as QuizQuestion[],
  lecture_exercises: lecture as QuizQuestion[],
};

export const ALL_QUESTIONS: QuizQuestion[] = [
  ...(exam1 as QuizQuestion[]),
  ...(exam2 as QuizQuestion[]),
  ...(exam3 as QuizQuestion[]),
  ...(exam4 as QuizQuestion[]),
  ...(exam5 as QuizQuestion[]),
  ...(exam6 as QuizQuestion[]),
  ...(lecture as QuizQuestion[]),
];

export const UNIQUE_QUESTIONS: QuizQuestion[] = ALL_QUESTIONS.filter((q) => !q.duplicateOf);

export const QUESTION_MAP: Record<string, QuizQuestion> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.id, q])
);
