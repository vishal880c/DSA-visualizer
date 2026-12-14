import type { NoteCategory, NoteTopic } from '../../types/notes';
import { FOUNDATIONS_AND_ARRAYS_TOPICS } from './foundationsAndLinear';
import { LINKED_STACK_QUEUE_TOPICS } from './linearStructuresPart2';
import { RECURSION_SEARCH_SORT_TOPICS } from './recursionSortSearch';
import { TREES_AND_HEAP_TOPICS } from './treesAndHeap';
import { GRAPHS_HASHING_PARADIGMS_TOPICS } from './graphsHashingParadigms';
import { PDF_PATTERNS_TOPICS } from './pdfPatternsTopics';
import { PDF_PARADIGMS_BIT_TOPICS } from './pdfParadigmsBitTopics';

export const NOTE_TOPICS: NoteTopic[] = [
  ...FOUNDATIONS_AND_ARRAYS_TOPICS,
  ...LINKED_STACK_QUEUE_TOPICS,
  ...RECURSION_SEARCH_SORT_TOPICS,
  ...TREES_AND_HEAP_TOPICS,
  ...GRAPHS_HASHING_PARADIGMS_TOPICS,
  ...PDF_PATTERNS_TOPICS,
  ...PDF_PARADIGMS_BIT_TOPICS,
].sort((a, b) => a.order - b.order);

export const NOTE_CATEGORIES: NoteCategory[] = [
  'Foundations',
  'Linear Structures',
  'Core Techniques',
  'Search & Sort',
  'Hierarchical Structures',
  'Network Structures',
  'Indexing & Lookup',
  'Optimization Paradigms',
];

export function getNoteTopicById(id?: string): NoteTopic {
  if (!id) return NOTE_TOPICS[0];
  return NOTE_TOPICS.find((t) => t.id === id) ?? NOTE_TOPICS[0];
}
