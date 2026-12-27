import type { QuizQuestion } from '../types/quiz';

const UNIT_SUFFIX_REGEX =
  /\s*(mA\/V|kOhm|kΩ|MΩ|Ohm|Ω|mA|uA|μA|mV|mW|ms|us|μs|ns|V|A|W|F|H|Hz|kHz|MHz|k)\s*$/i;

function normalizeSpaces(s: string): string {
  return s
    .trim()
    .replace(/[’‘`´]/g, "'")
    .replace(/\u2212/g, '-')
    .replace(/\s+/g, '');
}

function stripUnit(s: string): string {
  return s.trim().replace(UNIT_SUFFIX_REGEX, '').trim();
}

function tryParseNumber(raw: string): number | null {
  const cleaned = stripUnit(raw).replace(/[’‘]/g, '').replace(/\u2212/g, '-').trim();
  if (!cleaned) return null;
  // Reject comma-separated lists like "0,1,B,1" or "(1,2,3)"
  if (cleaned.includes('(') || cleaned.includes(')') || (cleaned.match(/,/g) || []).length > 1) {
    return null;
  }
  const normalized = cleaned.replace(',', '.');
  if (!/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(normalized)) return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

/**
 * Checks if a string looks like a Sum-of-Products (SoP) Boolean expression
 * over variables A..G (e.g., "AB+A'C+BD").
 */
function isBooleanSop(s: string): boolean {
  const c = normalizeSpaces(s).toUpperCase();
  if (!c || !/[A-G]/.test(c)) return false;
  // Must not contain digits or commas or parentheses
  if (/[0-9,()]/.test(c)) return false;
  return /^[A-G'+]+$/.test(c);
}

/**
 * Evaluates a Boolean SoP expression on a truth table over variables A..G
 * to check exact logical equivalence regardless of term/literal ordering.
 */
function evalBooleanSop(expr: string, vars: string[]): number[] | null {
  const c = normalizeSpaces(expr).toUpperCase();
  const terms = c.split('+').filter(Boolean);
  if (terms.length === 0) return null;

  const parsedTerms: Array<Array<{ v: number; neg: boolean }>> = [];
  for (const t of terms) {
    const lits: Array<{ v: number; neg: boolean }> = [];
    let i = 0;
    while (i < t.length) {
      const ch = t[i];
      const idx = vars.indexOf(ch);
      if (idx === -1) return null;
      let neg = false;
      if (i + 1 < t.length && t[i + 1] === "'") {
        neg = true;
        i += 2;
      } else {
        i += 1;
      }
      lits.push({ v: idx, neg });
    }
    parsedTerms.push(lits);
  }

  const n = vars.length;
  const total = 1 << n;
  const table: number[] = new Array(total).fill(0);
  for (let mask = 0; mask < total; mask++) {
    let val = 0;
    for (const lits of parsedTerms) {
      let termVal = 1;
      for (const { v, neg } of lits) {
        const bit = (mask >> v) & 1;
        if ((neg ? 1 - bit : bit) === 0) {
          termVal = 0;
          break;
        }
      }
      if (termVal === 1) {
        val = 1;
        break;
      }
    }
    table[mask] = val;
  }
  return table;
}

function booleanEquivalent(a: string, b: string): boolean {
  if (!isBooleanSop(a) || !isBooleanSop(b)) return false;
  const allChars = new Set(
    (normalizeSpaces(a) + normalizeSpaces(b))
      .toUpperCase()
      .replace(/[^A-G]/g, '')
      .split('')
  );
  const vars = Array.from(allChars).sort();
  if (vars.length === 0 || vars.length > 7) return false;
  const ta = evalBooleanSop(a, vars);
  const tb = evalBooleanSop(b, vars);
  if (!ta || !tb || ta.length !== tb.length) return false;
  for (let i = 0; i < ta.length; i++) {
    if (ta[i] !== tb[i]) return false;
  }
  return true;
}

function normalizeListAnswer(s: string): string {
  return normalizeSpaces(s)
    .toUpperCase()
    .replace(/^\(/, '')
    .replace(/\)$/, '');
}

export function gradeAnswer(question: QuizQuestion, userAnswer: string | undefined): boolean {
  if (!userAnswer || !userAnswer.trim()) return false;

  if (question.type === 'mcq' || question.type === 'true_false' || question.type === 'image_mcq') {
    return userAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
  }

  if (question.type === 'essay') {
    return true; // Essays are self-evaluated / model-solution reviewed
  }

  // short_answer flexible grading
  const candidates = [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
  const userNorm = normalizeSpaces(userAnswer);
  const userListNorm = normalizeListAnswer(userAnswer);
  const userNum = tryParseNumber(userAnswer);
  const tol = question.numericTolerance ?? 0.01;

  for (const cand of candidates) {
    // 1. Direct normalized string match (case-insensitive)
    if (userNorm.toLowerCase() === normalizeSpaces(cand).toLowerCase()) {
      return true;
    }
    // 2. Parenthesized/comma-separated list match (e.g. "(1,2,4,7)" vs "1, 2, 4, 7")
    if (
      (cand.includes(',') || cand.startsWith('(')) &&
      userListNorm === normalizeListAnswer(cand)
    ) {
      return true;
    }
    // 3. Numeric match with decimal dot/comma & tolerance & optional unit stripping
    const candNum = tryParseNumber(cand);
    if (userNum !== null && candNum !== null) {
      // For binary strings like "11111100.01011" or "11000100", require exact string match instead of float rounding!
      const looksBinary = /^[01]+(\.[01]+)?$/.test(normalizeSpaces(cand)) && cand.length >= 6;
      if (looksBinary) {
        if (normalizeSpaces(userAnswer) === normalizeSpaces(cand)) return true;
      } else if (Math.abs(userNum - candNum) <= tol + 1e-9) {
        return true;
      }
    }
    // 4. Boolean SoP logical equivalence (accepts any order of terms/literals)
    if (booleanEquivalent(userAnswer, cand)) {
      return true;
    }
  }

  return false;
}

export function formatOptionDisplay(question: QuizQuestion, optionId: string): string {
  if (!question.options) return optionId;
  const opt = question.options.find((o) => o.id === optionId);
  if (!opt) return optionId;
  if (question.type === 'true_false') {
    return opt.text ?? optionId;
  }
  return opt.text ? `${opt.id}. ${opt.text}` : opt.id;
}
