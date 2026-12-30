export type CsTrackId = 'os' | 'dbms' | 'cn' | 'lld';

export interface CsTrackMeta {
  id: CsTrackId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface CsNoteSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface CsComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface CsInterviewQA {
  question: string;
  answer: string;
}

export interface CsChapter {
  id: string;
  track: CsTrackId;
  number: string;
  title: string;
  readMin: number;
  overview: string;
  sections?: CsNoteSection[];
  keyPoints: string[];
  formula?: string;
  diagramTitle?: string;
  diagram?: string;
  codeTitle?: string;
  codeLang?: string;
  code?: string;
  table?: CsComparisonTable;
  pitfalls?: string[];
  qaList: CsInterviewQA[];
}

export interface SystemDesignProgress {
  completedIds: string[];
  bookmarkedIds: string[];
}

export const CS_TRACKS: CsTrackMeta[] = [
  {
    id: 'os',
    label: 'Operating Systems',
    shortLabel: 'OS',
    description:
      'Kernel & syscalls, processes, threads, CPU scheduling, synchronization, deadlocks, memory, paging, disk & file systems.',
  },
  {
    id: 'dbms',
    label: 'DBMS & SQL Indexing',
    shortLabel: 'DBMS',
    description:
      'Architecture, ER modeling, relational algebra, full SQL, normalization (1NF–BCNF/5NF), ACID, MVCC, B+ Trees & sharding.',
  },
  {
    id: 'cn',
    label: 'Computer Networks',
    shortLabel: 'Networks',
    description:
      'OSI/TCP-IP, data link & ARQ, subnetting & CIDR, routing (RIP/OSPF/BGP), TCP/UDP, DNS, HTTP/1–3, TLS 1.3, LB & CDN.',
  },
  {
    id: 'lld',
    label: 'Low-Level & System Design',
    shortLabel: 'LLD / HLD',
    description:
      'OOP, SOLID, all core GoF patterns, Parking Lot, Elevator, LRU, BookMyShow, CAP/PACELC, consistent hashing & HLD case studies.',
  },
];
