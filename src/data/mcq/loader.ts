import type {
  CompanyTag,
  McqDifficulty,
  McqMockResult,
  McqTopicId,
  McqUserProgress,
  PlacementMcq,
  PracticeMode,
  QuizBreakdownItem,
  TopicBankStatus,
} from '../../types/mcq';
import { MCQ_TOPICS, MCQ_TOPIC_MAP } from './meta';

export const MCQ_PROGRESS_STORAGE_KEY = 'dsa_placement_mcq_progress';

const topicCache = new Map<McqTopicId, PlacementMcq[]>();
const inFlightLoads = new Map<McqTopicId, Promise<PlacementMcq[]>>();

export async function loadTopicQuestions(topicId: McqTopicId): Promise<PlacementMcq[]> {
  const cached = topicCache.get(topicId);
  if (cached) return cached;

  const pending = inFlightLoads.get(topicId);
  if (pending) return pending;

  const promise = (async (): Promise<PlacementMcq[]> => {
    let items: PlacementMcq[];
    switch (topicId) {
      case 'dsa-fundamentals': {
        const mod = await import('./topics/dsaFundamentals');
        items = mod.DSA_FUNDAMENTALS_MCQS;
        break;
      }
      case 'complexity-analysis': {
        const mod = await import('./topics/complexityAnalysis');
        items = mod.COMPLEXITY_ANALYSIS_MCQS;
        break;
      }
      case 'arrays': {
        const mod = await import('./topics/arrays');
        items = mod.ARRAYS_MCQS;
        break;
      }
      case 'strings': {
        const mod = await import('./topics/strings');
        items = mod.STRINGS_MCQS;
        break;
      }
      case 'linked-lists': {
        const mod = await import('./topics/linkedLists');
        items = mod.LINKED_LISTS_MCQS;
        break;
      }
      case 'stack': {
        const mod = await import('./topics/stack');
        items = mod.STACK_MCQS;
        break;
      }
      case 'queue': {
        const mod = await import('./topics/queue');
        items = mod.QUEUE_MCQS;
        break;
      }
      case 'recursion': {
        const mod = await import('./topics/recursion');
        items = mod.RECURSION_MCQS;
        break;
      }
      case 'searching': {
        const mod = await import('./topics/searching');
        items = mod.SEARCHING_MCQS;
        break;
      }
      case 'sorting': {
        const mod = await import('./topics/sorting');
        items = mod.SORTING_MCQS;
        break;
      }
      case 'trees-bst': {
        const mod = await import('./topics/treesBst');
        items = mod.TREES_BST_MCQS;
        break;
      }
      case 'graphs': {
        const mod = await import('./topics/graphs');
        items = mod.GRAPHS_MCQS;
        break;
      }
      case 'hashing': {
        const mod = await import('./topics/hashing');
        items = mod.HASHING_MCQS;
        break;
      }
      case 'heap': {
        const mod = await import('./topics/heap');
        items = mod.HEAP_MCQS;
        break;
      }
      case 'greedy': {
        const mod = await import('./topics/greedy');
        items = mod.GREEDY_MCQS;
        break;
      }
      case 'dynamic-programming': {
        const mod = await import('./topics/dynamicProgramming');
        items = mod.DYNAMIC_PROGRAMMING_MCQS;
        break;
      }
    }
    topicCache.set(topicId, items);
    return items;
  })();

  inFlightLoads.set(topicId, promise);
  try {
    return await promise;
  } finally {
    inFlightLoads.delete(topicId);
  }
}

export function getCachedTopicsSnapshot(): Partial<Record<McqTopicId, PlacementMcq[]>> {
  const out: Partial<Record<McqTopicId, PlacementMcq[]>> = {};
  for (const topic of MCQ_TOPICS) {
    const cached = topicCache.get(topic.id);
    if (cached) out[topic.id] = cached;
  }
  return out;
}

export async function loadAllTopics(
  onProgress?: (loadedCount: number, totalTopics: number) => void,
): Promise<PlacementMcq[]> {
  let completed = 0;
  const total = MCQ_TOPICS.length;
  const allByTopic = await Promise.all(
    MCQ_TOPICS.map(async (topic) => {
      const questions = await loadTopicQuestions(topic.id);
      completed += 1;
      onProgress?.(completed, total);
      return questions;
    }),
  );
  return allByTopic.flat();
}

export function computeBankCompletionStats(
  loadedByTopic: Partial<Record<McqTopicId, PlacementMcq[]>>,
): TopicBankStatus[] {
  return MCQ_TOPICS.map((meta) => {
    const list = loadedByTopic[meta.id] ?? [];
    let easy = 0;
    let medium = 0;
    let hard = 0;
    for (const q of list) {
      if (q.difficulty === 'easy') easy += 1;
      else if (q.difficulty === 'medium') medium += 1;
      else if (q.difficulty === 'hard') hard += 1;
    }
    const total = list.length;
    const valid =
      total === meta.targetTotal &&
      easy === meta.targetEasy &&
      medium === meta.targetMedium &&
      hard === meta.targetHard;
    return {
      topicId: meta.id,
      total,
      easy,
      medium,
      hard,
      valid,
    };
  });
}

export function getTodayDateKey(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) - 1);
  return getTodayDateKey(dt);
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface PracticeSessionRequest {
  mode: PracticeMode;
  topicId?: McqTopicId;
  difficulty?: McqDifficulty;
  companyFilter?: CompanyTag;
  count?: number;
  seedOffset?: number;
}

export interface BuiltPracticeSession {
  mode: PracticeMode;
  title: string;
  companyFilter?: CompanyTag;
  questions: PlacementMcq[];
  suggestedMinutes: number;
}

function pickBalancedSubset(
  pool: PlacementMcq[],
  targetCount: number,
  rng: () => number,
): PlacementMcq[] {
  if (pool.length <= targetCount) {
    return shuffleWithRng(pool, rng);
  }

  const byTopic = new Map<McqTopicId, PlacementMcq[]>();
  for (const q of pool) {
    const arr = byTopic.get(q.topicId) ?? [];
    arr.push(q);
    byTopic.set(q.topicId, arr);
  }

  const topics = shuffleWithRng(Array.from(byTopic.keys()), rng);
  const shuffledBuckets = new Map<McqTopicId, PlacementMcq[]>();
  for (const t of topics) {
    shuffledBuckets.set(t, shuffleWithRng(byTopic.get(t) ?? [], rng));
  }

  const selected: PlacementMcq[] = [];
  let roundIdx = 0;
  while (selected.length < targetCount) {
    let addedAny = false;
    for (const t of topics) {
      if (selected.length >= targetCount) break;
      const bucket = shuffledBuckets.get(t);
      if (bucket && roundIdx < bucket.length) {
        selected.push(bucket[roundIdx]);
        addedAny = true;
      }
    }
    if (!addedAny) break;
    roundIdx += 1;
  }

  return selected;
}

export function buildPracticeSession(
  req: PracticeSessionRequest,
  allQuestions: PlacementMcq[],
  progress: McqUserProgress,
): BuiltPracticeSession {
  const randomSeed =
    req.mode === 'daily_20'
      ? hashSeed(`daily-20-${getTodayDateKey()}`)
      : hashSeed(`${req.mode}-${Date.now()}-${req.seedOffset ?? 0}`);
  const rng = createRng(randomSeed);

  const filterByCompany = (list: PlacementMcq[]) =>
    req.companyFilter ? list.filter((q) => q.companyTags.includes(req.companyFilter!)) : list;

  switch (req.mode) {
    case 'topic': {
      const topicMeta = req.topicId ? MCQ_TOPIC_MAP[req.topicId] : MCQ_TOPICS[0];
      let pool = allQuestions.filter((q) => q.topicId === topicMeta.id);
      if (req.difficulty) pool = pool.filter((q) => q.difficulty === req.difficulty);
      pool = filterByCompany(pool);
      const count = Math.min(req.count ?? 25, pool.length);
      const questions = shuffleWithRng(pool, rng).slice(0, count);
      return {
        mode: 'topic',
        title: `${topicMeta.title}${req.difficulty ? ` (${req.difficulty})` : ''}`,
        companyFilter: req.companyFilter,
        questions,
        suggestedMinutes: Math.max(10, Math.ceil(questions.length * 1.2)),
      };
    }

    case 'easy':
    case 'medium':
    case 'hard': {
      const diff = req.mode;
      let pool = allQuestions.filter((q) => q.difficulty === diff);
      if (req.topicId) pool = pool.filter((q) => q.topicId === req.topicId);
      pool = filterByCompany(pool);
      const count = Math.min(req.count ?? 30, pool.length);
      const questions = pickBalancedSubset(pool, count, rng);
      const label = diff === 'easy' ? 'Easy' : diff === 'medium' ? 'Medium' : 'Hard';
      return {
        mode: req.mode,
        title: `${label} Level Practice`,
        companyFilter: req.companyFilter,
        questions,
        suggestedMinutes: Math.max(15, Math.ceil(questions.length * (diff === 'hard' ? 1.5 : 1.2))),
      };
    }

    case 'company': {
      const company = req.companyFilter ?? 'TCS NQT';
      let pool = allQuestions.filter((q) => q.companyTags.includes(company));
      if (req.difficulty) pool = pool.filter((q) => q.difficulty === req.difficulty);
      const count = Math.min(req.count ?? 40, pool.length);
      const questions = pickBalancedSubset(pool, count, rng);
      return {
        mode: 'company',
        title: `${company} Pattern Mock Test`,
        companyFilter: company,
        questions,
        suggestedMinutes: Math.max(20, Math.ceil(questions.length * 1.25)),
      };
    }

    case 'full_mock': {
      const target = Math.min(req.count ?? 60, allQuestions.length);
      const easyPool = allQuestions.filter((q) => q.difficulty === 'easy');
      const medPool = allQuestions.filter((q) => q.difficulty === 'medium');
      const hardPool = allQuestions.filter((q) => q.difficulty === 'hard');

      const nEasy = Math.round(target * 0.4);
      const nMed = Math.round(target * 0.35);
      const nHard = Math.max(0, target - nEasy - nMed);

      const combined = [
        ...pickBalancedSubset(easyPool, nEasy, rng),
        ...pickBalancedSubset(medPool, nMed, rng),
        ...pickBalancedSubset(hardPool, nHard, rng),
      ];
      const questions = shuffleWithRng(combined, rng);
      return {
        mode: 'full_mock',
        title: `Full DSA Placement Mock (${questions.length} Qs)`,
        questions,
        suggestedMinutes: Math.max(30, Math.ceil(questions.length * 1.25)),
      };
    }

    case 'daily_20': {
      const easyPool = allQuestions.filter((q) => q.difficulty === 'easy');
      const medPool = allQuestions.filter((q) => q.difficulty === 'medium');
      const hardPool = allQuestions.filter((q) => q.difficulty === 'hard');

      const combined = [
        ...pickBalancedSubset(easyPool, 8, rng),
        ...pickBalancedSubset(medPool, 7, rng),
        ...pickBalancedSubset(hardPool, 5, rng),
      ];
      const questions = shuffleWithRng(combined, rng);
      return {
        mode: 'daily_20',
        title: `Daily 20 Challenge (${getTodayDateKey()})`,
        questions,
        suggestedMinutes: 25,
      };
    }

    case 'wrong_answers': {
      const wrongSet = new Set(progress.wrongQuestionIds);
      const pool = allQuestions.filter((q) => wrongSet.has(q.id));
      const questions = shuffleWithRng(pool, rng).slice(0, req.count ?? pool.length);
      return {
        mode: 'wrong_answers',
        title: 'Wrong Answers Retry Drill',
        questions,
        suggestedMinutes: Math.max(10, Math.ceil(questions.length * 1.25)),
      };
    }

    case 'bookmarked': {
      const bookmarkSet = new Set(progress.bookmarkedQuestionIds);
      const pool = allQuestions.filter((q) => bookmarkSet.has(q.id));
      const questions = shuffleWithRng(pool, rng).slice(0, req.count ?? pool.length);
      return {
        mode: 'bookmarked',
        title: 'Bookmarked Questions Revision',
        questions,
        suggestedMinutes: Math.max(10, Math.ceil(questions.length * 1.25)),
      };
    }
  }
}

export function buildSimilarQuestionsSession(
  anchor: PlacementMcq,
  allQuestions: PlacementMcq[],
  count = 10,
): BuiltPracticeSession {
  const rng = createRng(hashSeed(`sim-${anchor.id}-${Date.now()}`));
  const sameSubtopic = allQuestions.filter(
    (q) => q.id !== anchor.id && q.topicId === anchor.topicId && q.subtopic === anchor.subtopic,
  );
  const sameTopic = allQuestions.filter(
    (q) => q.id !== anchor.id && q.topicId === anchor.topicId && q.subtopic !== anchor.subtopic,
  );
  const picked = [
    ...shuffleWithRng(sameSubtopic, rng),
    ...shuffleWithRng(sameTopic, rng),
  ].slice(0, count);

  return {
    mode: 'topic',
    title: `Similar Practice: ${anchor.subtopic}`,
    questions: picked,
    suggestedMinutes: Math.max(10, Math.ceil(picked.length * 1.3)),
  };
}

export function scoreQuizAttempt(params: {
  session: BuiltPracticeSession;
  selectedAnswers: Record<string, number>;
  markedForReviewIds: string[];
  timeTakenSec: number;
}): McqMockResult {
  const { session, selectedAnswers, markedForReviewIds, timeTakenSec } = params;
  const topicBuckets = new Map<
    string,
    { key: string; label: string; total: number; attempted: number; correct: number; incorrect: number }
  >();
  const diffBuckets = new Map<
    McqDifficulty,
    { key: string; label: string; total: number; attempted: number; correct: number; incorrect: number }
  >([
    ['easy', { key: 'easy', label: 'Easy', total: 0, attempted: 0, correct: 0, incorrect: 0 }],
    ['medium', { key: 'medium', label: 'Medium', total: 0, attempted: 0, correct: 0, incorrect: 0 }],
    ['hard', { key: 'hard', label: 'Hard', total: 0, attempted: 0, correct: 0, incorrect: 0 }],
  ]);

  let attempted = 0;
  let correct = 0;
  let incorrect = 0;

  for (const q of session.questions) {
    const sel = selectedAnswers[q.id];
    const isAttempted = typeof sel === 'number';
    const isCorrect = isAttempted && sel === q.correctIndex;

    if (isAttempted) {
      attempted += 1;
      if (isCorrect) correct += 1;
      else incorrect += 1;
    }

    const tBucket = topicBuckets.get(q.topicId) ?? {
      key: q.topicId,
      label: q.topicTitle,
      total: 0,
      attempted: 0,
      correct: 0,
      incorrect: 0,
    };
    tBucket.total += 1;
    if (isAttempted) {
      tBucket.attempted += 1;
      if (isCorrect) tBucket.correct += 1;
      else tBucket.incorrect += 1;
    }
    topicBuckets.set(q.topicId, tBucket);

    const dBucket = diffBuckets.get(q.difficulty)!;
    dBucket.total += 1;
    if (isAttempted) {
      dBucket.attempted += 1;
      if (isCorrect) dBucket.correct += 1;
      else dBucket.incorrect += 1;
    }
  }

  const totalQuestions = session.questions.length;
  const unattempted = totalQuestions - attempted;
  const accuracyPct = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;

  const finalizeBuckets = (
    rows: Array<{
      key: string;
      label: string;
      total: number;
      attempted: number;
      correct: number;
      incorrect: number;
    }>,
  ): QuizBreakdownItem[] =>
    rows
      .filter((r) => r.total > 0)
      .map((r) => ({
        ...r,
        accuracyPct: r.total > 0 ? Math.round((r.correct / r.total) * 100) : 0,
      }));

  return {
    id: `mock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    mode: session.mode,
    title: session.title,
    companyFilter: session.companyFilter,
    totalQuestions,
    attempted,
    correct,
    incorrect,
    unattempted,
    score: correct,
    accuracyPct,
    timeTakenSec,
    topicBreakdown: finalizeBuckets(Array.from(topicBuckets.values())),
    difficultyBreakdown: finalizeBuckets(Array.from(diffBuckets.values())),
    questionIds: session.questions.map((q) => q.id),
    selectedAnswers: { ...selectedAnswers },
    markedForReviewIds: [...markedForReviewIds],
  };
}

export function createDefaultMcqProgress(): McqUserProgress {
  return {
    completedQuestionIds: [],
    wrongQuestionIds: [],
    bookmarkedQuestionIds: [],
    lastSelectedByQuestion: {},
    topicStats: {},
    mockHistory: [],
    dailyCompletedDates: [],
    currentStreak: 0,
    longestStreak: 0,
  };
}

export function loadMcqProgress(): McqUserProgress {
  if (typeof window === 'undefined') return createDefaultMcqProgress();
  try {
    const raw = window.localStorage.getItem(MCQ_PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultMcqProgress();
    const parsed = JSON.parse(raw) as Partial<McqUserProgress>;
    return {
      completedQuestionIds: Array.isArray(parsed.completedQuestionIds)
        ? parsed.completedQuestionIds
        : [],
      wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
      bookmarkedQuestionIds: Array.isArray(parsed.bookmarkedQuestionIds)
        ? parsed.bookmarkedQuestionIds
        : [],
      lastSelectedByQuestion:
        parsed.lastSelectedByQuestion && typeof parsed.lastSelectedByQuestion === 'object'
          ? parsed.lastSelectedByQuestion
          : {},
      topicStats:
        parsed.topicStats && typeof parsed.topicStats === 'object' ? parsed.topicStats : {},
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates
        : [],
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      longestStreak: typeof parsed.longestStreak === 'number' ? parsed.longestStreak : 0,
    };
  } catch {
    return createDefaultMcqProgress();
  }
}

export function saveMcqProgress(progress: McqUserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(MCQ_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues safely
  }
}

function computeDailyStreak(dates: string[]): { current: number; longest: number } {
  const uniqueSorted = Array.from(new Set(dates)).sort();
  if (uniqueSorted.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < uniqueSorted.length; i += 1) {
    if (getPreviousDateKey(uniqueSorted[i]) === uniqueSorted[i - 1]) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const today = getTodayDateKey();
  const yesterday = getPreviousDateKey(today);
  const dateSet = new Set(uniqueSorted);
  let anchor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : '';
  let current = 0;
  while (anchor && dateSet.has(anchor)) {
    current += 1;
    anchor = getPreviousDateKey(anchor);
  }

  return { current, longest };
}

export function applyCompletedQuizToProgress(
  prev: McqUserProgress,
  result: McqMockResult,
  questions: PlacementMcq[],
): McqUserProgress {
  const completedSet = new Set(prev.completedQuestionIds);
  const wrongSet = new Set(prev.wrongQuestionIds);
  const nextLastSelected = { ...prev.lastSelectedByQuestion };
  const nextTopicStats: Record<string, { attempted: number; correct: number }> = {
    ...prev.topicStats,
  };

  for (const q of questions) {
    const sel = result.selectedAnswers[q.id];
    if (typeof sel !== 'number') continue;

    completedSet.add(q.id);
    nextLastSelected[q.id] = sel;

    const existingStat = nextTopicStats[q.topicId] ?? { attempted: 0, correct: 0 };
    const isCorrect = sel === q.correctIndex;
    nextTopicStats[q.topicId] = {
      attempted: existingStat.attempted + 1,
      correct: existingStat.correct + (isCorrect ? 1 : 0),
    };

    if (isCorrect) {
      wrongSet.delete(q.id);
    } else {
      wrongSet.add(q.id);
    }
  }

  const today = getTodayDateKey();
  const nextDailyDates =
    result.mode === 'daily_20' && !prev.dailyCompletedDates.includes(today)
      ? [...prev.dailyCompletedDates, today]
      : prev.dailyCompletedDates;

  const { current, longest } = computeDailyStreak(nextDailyDates);

  return {
    ...prev,
    completedQuestionIds: Array.from(completedSet),
    wrongQuestionIds: Array.from(wrongSet),
    lastSelectedByQuestion: nextLastSelected,
    topicStats: nextTopicStats,
    mockHistory: [result, ...prev.mockHistory].slice(0, 50),
    dailyCompletedDates: nextDailyDates,
    currentStreak: current,
    longestStreak: Math.max(prev.longestStreak, longest),
  };
}

export function toggleMcqBookmark(
  prev: McqUserProgress,
  questionId: string,
): McqUserProgress {
  const exists = prev.bookmarkedQuestionIds.includes(questionId);
  const nextIds = exists
    ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
    : [questionId, ...prev.bookmarkedQuestionIds];
  return {
    ...prev,
    bookmarkedQuestionIds: nextIds,
  };
}
