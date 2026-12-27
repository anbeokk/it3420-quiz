export interface AttemptRecord {
  questionId: string;
  chapter: number;
  correct: boolean;
  timestamp: number;
}

export interface ExamHistoryItem {
  id: string;
  examTitle: string;
  mode: 'practice' | 'exam';
  score: number;
  total: number;
  timestamp: number;
  durationSeconds: number;
}

export interface QuizStorageState {
  bookmarks: string[];
  wrongIds: string[];
  solvedIds: string[];
  attempts: Record<string, AttemptRecord>;
  history: ExamHistoryItem[];
  theme: 'light' | 'dark';
}

const STORAGE_KEY = 'it3420_quiz_state_v1';

const DEFAULT_STATE: QuizStorageState = {
  bookmarks: [],
  wrongIds: [],
  solvedIds: [],
  attempts: {},
  history: [],
  theme: 'light',
};

export function loadStorage(): QuizStorageState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<QuizStorageState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
      attempts: parsed.attempts && typeof parsed.attempts === 'object' ? parsed.attempts : {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveStorage(state: QuizStorageState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}
