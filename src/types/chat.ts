export type ChatTrack = 'general' | 'dsa' | 'java' | 'python' | 'placement';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: number;
  error?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  track: ChatTrack;
  updatedAt: number;
  messages: ChatMessage[];
}
