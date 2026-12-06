import type { McqTopicId } from '../../types/mcq';
import type {
  CodingPlatformName,
  CodingProblem,
  CodingProblemsProgress,
  PlatformLink,
  ProblemCompanyTag,
  ProblemDifficulty,
  ProblemExample,
} from '../../types/problems';
import { MCQ_TOPIC_MAP } from '../mcq/meta';

export const CODING_PROBLEMS_STORAGE_KEY = 'dsa_coding_problems_progress';

export const PROBLEM_PLATFORMS: CodingPlatformName[] = [
  'LeetCode',
  'GeeksforGeeks',
  'CodeChef',
  'HackerRank',
  'Codeforces',
  'InterviewBit',
];

export const PROBLEM_COMPANIES: ProblemCompanyTag[] = [
  'Google',
  'Amazon',
  'Microsoft',
  'Meta',
  'Flipkart',
  'Adobe',
  'Goldman Sachs',
  'Walmart',
  'TCS NQT',
  'Infosys',
  'Wipro',
  'Accenture',
  'Cognizant',
  'Capgemini',
];

export const COMPANY_PRESETS: Array<{
  company: ProblemCompanyTag;
  tier: string;
  summary: string;
}> = [
  { company: 'Google', tier: 'FAANG / Product', summary: 'Graphs, DP, Trees & Sliding Window' },
  { company: 'Amazon', tier: 'FAANG / Product', summary: 'Arrays, Trees, Heaps & BFS/DFS' },
  { company: 'Microsoft', tier: 'Big Tech', summary: 'Linked Lists, Strings, BST & Backtracking' },
  { company: 'Flipkart', tier: 'Product', summary: 'Greedy, Stacks, Queues & Binary Search' },
  { company: 'Goldman Sachs', tier: 'FinTech', summary: 'Prefix Sum, Hashing, DP & Math' },
  { company: 'TCS NQT', tier: 'Campus Mass', summary: 'Arrays, Strings, Complexity & Number Logic' },
  { company: 'Infosys', tier: 'Campus & SP', summary: 'Recursion, Sorting, Greedy & Hashing' },
  { company: 'Accenture', tier: 'Campus', summary: 'Linked Lists, Stack/Queue & Matrix Ops' },
];

export interface CompactProblemSpec {
  id: string;
  topicId: McqTopicId;
  title: string;
  pattern: string;
  difficulty: ProblemDifficulty;
  platforms: PlatformLink[];
  companies: ProblemCompanyTag[];
  statement: string;
  examples: ProblemExample[];
  constraints: string[];
  hints: string[];
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  javaCode: string;
  pythonCode: string;
}

export function buildProblems(specs: CompactProblemSpec[]): CodingProblem[] {
  return specs.map((spec) => {
    const meta = MCQ_TOPIC_MAP[spec.topicId];
    return {
      ...spec,
      topicTitle: meta.title,
      relatedNoteId: meta.relatedNoteId,
      relatedVisualizer: meta.defaultVisualizer,
    };
  });
}

export function createDefaultProblemsProgress(): CodingProblemsProgress {
  return {
    solvedProblemIds: [],
    bookmarkedProblemIds: [],
  };
}

export function loadProblemsProgress(): CodingProblemsProgress {
  if (typeof window === 'undefined') return createDefaultProblemsProgress();
  try {
    const raw = window.localStorage.getItem(CODING_PROBLEMS_STORAGE_KEY);
    if (!raw) return createDefaultProblemsProgress();
    const parsed = JSON.parse(raw) as Partial<CodingProblemsProgress>;
    return {
      solvedProblemIds: Array.isArray(parsed.solvedProblemIds) ? parsed.solvedProblemIds : [],
      bookmarkedProblemIds: Array.isArray(parsed.bookmarkedProblemIds)
        ? parsed.bookmarkedProblemIds
        : [],
    };
  } catch {
    return createDefaultProblemsProgress();
  }
}

export function saveProblemsProgress(progress: CodingProblemsProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CODING_PROBLEMS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export function lc(slug: string, num: number): PlatformLink {
  return {
    name: 'LeetCode',
    code: `LC #${num}`,
    url: `https://leetcode.com/problems/${slug}/`,
  };
}

export function gfg(slug: string, label = 'GFG Practice'): PlatformLink {
  return {
    name: 'GeeksforGeeks',
    code: label,
    url: `https://www.geeksforgeeks.org/problems/${slug}/1`,
  };
}

export function cc(code: string): PlatformLink {
  return {
    name: 'CodeChef',
    code: `CC · ${code}`,
    url: `https://www.codechef.com/problems/${code}`,
  };
}

export function hr(slug: string, label = 'HackerRank'): PlatformLink {
  return {
    name: 'HackerRank',
    code: label,
    url: `https://www.hackerrank.com/challenges/${slug}/problem`,
  };
}

export function cf(contest: number, problem: string): PlatformLink {
  return {
    name: 'Codeforces',
    code: `CF ${contest}${problem}`,
    url: `https://codeforces.com/problemset/problem/${contest}/${problem}`,
  };
}

export function ib(slug: string, label = 'InterviewBit'): PlatformLink {
  return {
    name: 'InterviewBit',
    code: label,
    url: `https://www.interviewbit.com/problems/${slug}/`,
  };
}
