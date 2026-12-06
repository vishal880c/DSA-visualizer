import type { ChatMessage, ChatSession, ChatTrack } from '../types/chat';

export interface ChatTrackMeta {
  id: ChatTrack;
  label: string;
  subtitle: string;
  prompts: string[];
}

export const CHAT_TRACKS: ChatTrackMeta[] = [
  {
    id: 'general',
    label: 'All-Round Assistant',
    subtitle: 'Coding help, debugging & CS concepts',
    prompts: [
      'Compare Java vs Python for DSA and backend jobs',
      'Explain recursion using a simple step-by-step trace',
      'Why does my binary search loop infinitely?',
    ],
  },
  {
    id: 'dsa',
    label: 'DSA & 3D Lab',
    subtitle: 'Arrays, Trees, Graphs, Sorting & Complexity',
    prompts: [
      'Explain Merge Sort vs Quick Sort time and space complexity',
      'How do I detect a cycle in a Linked List with O(1) space?',
      'Walk through BST deletion cases cleanly',
    ],
  },
  {
    id: 'java',
    label: 'Java Full Course',
    subtitle: 'OOP, Collections, Streams, Concurrency & JVM',
    prompts: [
      'Explain HashMap internal working and Java 8 treeification',
      'Show a clean Java Stream filter + map + groupingBy example',
      'Difference between Runnable, Callable, and CompletableFuture',
    ],
  },
  {
    id: 'python',
    label: 'Python Full Course',
    subtitle: 'Decorators, Generators, Asyncio & FastAPI',
    prompts: [
      'How do Python decorators and closures work together?',
      'Explain the Python GIL: multithreading vs multiprocessing',
      'Write a simple FastAPI endpoint with Pydantic validation',
    ],
  },
  {
    id: 'placement',
    label: 'Placement Coach',
    subtitle: 'Company patterns, mock Q&A & interview tips',
    prompts: [
      'Ask me a Google-style medium array problem with a hint',
      'Top 5 OOP interview questions asked in product companies',
      'How to explain Sliding Window vs Two Pointers in interviews',
    ],
  },
];

const STORAGE_KEY = 'neon_dsa_chatbot_sessions_v1';
const MAX_SESSIONS = 12;
const MAX_MESSAGES_PER_SESSION = 40;

export function createNewChatSession(track: ChatTrack = 'general'): ChatSession {
  const now = Date.now();
  return {
    id: `chat-${now}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'New Conversation',
    track,
    updatedAt: now,
    messages: [],
  };
}

export function loadChatSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [createNewChatSession('general')];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return [createNewChatSession('general')];
    }
    const validTracks = new Set<ChatTrack>(['general', 'dsa', 'java', 'python', 'placement']);
    const cleaned: ChatSession[] = parsed
      .slice(0, MAX_SESSIONS)
      .filter((s): s is ChatSession => Boolean(s && typeof s === 'object' && typeof s.id === 'string'))
      .map((s) => ({
        id: s.id,
        title: typeof s.title === 'string' && s.title.trim() ? s.title.slice(0, 80) : 'Conversation',
        track: validTracks.has(s.track) ? s.track : 'general',
        updatedAt: typeof s.updatedAt === 'number' ? s.updatedAt : Date.now(),
        messages: Array.isArray(s.messages)
          ? s.messages
              .slice(-MAX_MESSAGES_PER_SESSION)
              .filter(
                (m): m is ChatMessage =>
                  Boolean(
                    m &&
                      typeof m === 'object' &&
                      (m.role === 'user' || m.role === 'model') &&
                      typeof m.text === 'string',
                  ),
              )
          : [],
      }));
    return cleaned.length > 0 ? cleaned : [createNewChatSession('general')];
  } catch {
    return [createNewChatSession('general')];
  }
}

export function saveChatSessions(sessions: ChatSession[]): void {
  try {
    const trimmed = sessions.slice(0, MAX_SESSIONS).map((s) => ({
      ...s,
      messages: s.messages.slice(-MAX_MESSAGES_PER_SESSION),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

export async function streamChatReply(params: {
  message: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  track: ChatTrack;
  activeContext?: string;
  signal?: AbortSignal;
  onChunk: (delta: string) => void;
}): Promise<void> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: params.message,
      history: params.history,
      track: params.track,
      activeContext: params.activeContext,
    }),
    signal: params.signal,
  });

  if (!response.ok) {
    let errMsg = `Chat request failed (${response.status}).`;
    try {
      const json = (await response.json()) as { error?: string };
      if (json.error) errMsg = json.error;
    } catch {
      // Ignore parse error
    }
    throw new Error(errMsg);
  }

  if (!response.body) {
    throw new Error('Streaming response body is unavailable.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const jsonText = line.slice(5).trim();
      if (!jsonText) continue;

      let eventPayload: { type?: string; text?: string; error?: string };
      try {
        eventPayload = JSON.parse(jsonText) as { type?: string; text?: string; error?: string };
      } catch {
        continue;
      }

      if (eventPayload.type === 'chunk' && eventPayload.text) {
        params.onChunk(eventPayload.text);
      } else if (eventPayload.type === 'error') {
        throw new Error(eventPayload.error || 'Unable to generate reply right now.');
      } else if (eventPayload.type === 'done') {
        return;
      }
    }
  }
}
