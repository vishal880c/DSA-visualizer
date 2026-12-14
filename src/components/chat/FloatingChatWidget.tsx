import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Maximize2,
  MessageSquare,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Square,
  X,
} from 'lucide-react';
import type { ChatMessage, ChatSession, ChatThinkingMode, ChatTrack } from '../../types/chat';
import {
  CHAT_THINKING_MODES,
  CHAT_TRACKS,
  createNewChatSession,
  streamChatReply,
} from '../../services/chatService';
import { ChatMessageContent } from './ChatMessageContent';

interface FloatingChatWidgetProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onUpdateSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  onExpandFullView: () => void;
  activeContextLabel?: string;
}

export const FloatingChatWidget: React.FC<FloatingChatWidgetProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onUpdateSessions,
  onExpandFullView,
  activeContextLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId],
  );

  const trackMeta = useMemo(
    () => CHAT_TRACKS.find((t) => t.id === (activeSession?.track ?? 'general')) ?? CHAT_TRACKS[0],
    [activeSession?.track],
  );

  useEffect(() => {
    if (open) {
      scrollRef.current?.scrollIntoView({
        behavior: streaming ? 'auto' : 'smooth',
        block: 'end',
      });
    }
  }, [
    open,
    streaming,
    activeSession?.messages.length,
    activeSession?.messages[activeSession.messages.length - 1]?.text,
  ]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleStop = () => {
    const controller = abortRef.current;
    abortRef.current = null;
    controller?.abort();
    setStreaming(false);
  };

  const handleNewChat = () => {
    if (streaming) handleStop();
    const fresh = createNewChatSession(
      activeSession?.track ?? 'general',
      activeSession?.thinkingMode ?? 'normal',
    );
    onUpdateSessions((prev) => [fresh, ...prev].slice(0, 12));
    onSelectSession(fresh.id);
    setInput('');
  };

  const handleChangeTrack = (track: ChatTrack) => {
    if (!activeSession) return;
    onUpdateSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? { ...s, track, updatedAt: Date.now() } : s)),
    );
  };

  const handleChangeThinkingMode = (thinkingMode: ChatThinkingMode) => {
    if (!activeSession) return;
    onUpdateSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id ? { ...s, thinkingMode, updatedAt: Date.now() } : s,
      ),
    );
  };

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || streaming || !activeSession) return;

    const targetId = activeSession.id;
    const historySnapshot = activeSession.messages
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-16)
      .map((m) => ({ role: m.role, text: m.text }));

    const now = Date.now();
    const userMsg: ChatMessage = { id: `fu-${now}`, role: 'user', text, createdAt: now };
    const modelMsgId = `fm-${now + 1}`;
    const placeholderMsg: ChatMessage = {
      id: modelMsgId,
      role: 'model',
      text: '',
      createdAt: now + 1,
    };

    const nextTitle =
      activeSession.messages.length === 0
        ? text.length > 44
          ? `${text.slice(0, 44)}...`
          : text
        : activeSession.title;

    onUpdateSessions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title: nextTitle,
              updatedAt: now,
              messages: [...s.messages, userMsg, placeholderMsg],
            }
          : s,
      ),
    );

    if (!overrideText) setInput('');
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChatReply({
        message: text,
        history: historySnapshot,
        track: activeSession.track,
        thinkingMode: activeSession.thinkingMode ?? 'normal',
        activeContext: activeContextLabel,
        signal: controller.signal,
        onChunk: (delta) => {
          onUpdateSessions((prev) =>
            prev.map((s) => {
              if (s.id !== targetId) return s;
              return {
                ...s,
                updatedAt: Date.now(),
                messages: s.messages.map((m) =>
                  m.id === modelMsgId ? { ...m, text: m.text + delta } : m,
                ),
              };
            }),
          );
        },
      });
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      const errMessage = isAbort
        ? 'Stopped.'
        : err instanceof Error
          ? err.message
          : 'Chat request failed.';
      onUpdateSessions((prev) =>
        prev.map((s) => {
          if (s.id !== targetId) return s;
          return {
            ...s,
            messages: s.messages.map((m) =>
              m.id === modelMsgId
                ? {
                    ...m,
                    text: m.text || (isAbort ? '(Stopped)' : ''),
                    error: isAbort ? undefined : errMessage,
                  }
                : m,
            ),
          };
        }),
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setStreaming(false);
      }
    }
  };

  const handleRetry = (failedMsgId: string) => {
    if (streaming || !activeSession) return;
    const failedIdx = activeSession.messages.findIndex((m) => m.id === failedMsgId);
    if (failedIdx < 0) return;

    let userIdx = -1;
    let promptToRetry = '';
    for (let i = failedIdx - 1; i >= 0; i--) {
      if (activeSession.messages[i].role === 'user') {
        userIdx = i;
        promptToRetry = activeSession.messages[i].text;
        break;
      }
    }
    if (userIdx < 0 || !promptToRetry.trim()) return;

    const targetId = activeSession.id;
    const historySnapshot = activeSession.messages
      .slice(0, userIdx)
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-16)
      .map((m) => ({ role: m.role, text: m.text }));

    const modelMsgId = failedMsgId;

    onUpdateSessions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              updatedAt: Date.now(),
              messages: s.messages.map((m) =>
                m.id === modelMsgId
                  ? { ...m, text: '', error: undefined, createdAt: Date.now() }
                  : m,
              ),
            }
          : s,
      ),
    );

    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    void streamChatReply({
      message: promptToRetry,
      history: historySnapshot,
      track: activeSession.track,
      thinkingMode: activeSession.thinkingMode ?? 'normal',
      activeContext: activeContextLabel,
      signal: controller.signal,
      onChunk: (delta) => {
        onUpdateSessions((prev) =>
          prev.map((s) => {
            if (s.id !== targetId) return s;
            return {
              ...s,
              updatedAt: Date.now(),
              messages: s.messages.map((m) =>
                m.id === modelMsgId ? { ...m, text: m.text + delta } : m,
              ),
            };
          }),
        );
      },
    })
      .catch((err) => {
        const isAbort = err instanceof Error && err.name === 'AbortError';
        const errMessage = isAbort
          ? 'Stopped.'
          : err instanceof Error
            ? err.message
            : 'Chat request failed.';
        onUpdateSessions((prev) =>
          prev.map((s) => {
            if (s.id !== targetId) return s;
            return {
              ...s,
              messages: s.messages.map((m) =>
                m.id === modelMsgId
                  ? {
                      ...m,
                      text: m.text || (isAbort ? '(Stopped)' : ''),
                      error: isAbort ? undefined : errMessage,
                    }
                  : m,
              ),
            };
          }),
        );
      })
      .finally(() => {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setStreaming(false);
        }
      });
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open AI Chatbot"
        title="Open AI Chatbot"
        className="fixed bottom-4 right-4 z-40 h-11 px-3.5 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg border border-cyan-400/40 inline-flex items-center gap-2 text-xs font-semibold transition-transform active:scale-95"
      >
        <MessageSquare className="w-4 h-4" />
        <span className="hidden sm:inline">AI Chat</span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="AI Chatbot Drawer"
      className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-4 sm:right-4 sm:w-[410px] h-[78dvh] sm:h-[580px] z-50 rounded-2xl border border-slate-200 dark:border-cyan-500/30 bg-white dark:bg-[#090f24] shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="shrink-0 px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#070b1a] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
              AI Chatbot
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {activeContextLabel ? `Context: ${activeContextLabel}` : trackMeta.label}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleNewChat}
            title="New conversation"
            aria-label="New conversation"
            className="min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 sm:p-1.5 rounded-lg text-slate-500 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onExpandFullView();
            }}
            title="Open full chatbot workspace"
            aria-label="Open full chatbot workspace"
            className="min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 sm:p-1.5 rounded-lg text-slate-500 hover:text-cyan-600 dark:text-slate-400 dark:hover:text-cyan-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close chatbot"
            className="min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 inline-flex items-center justify-center p-2 sm:p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Track & Thinking Power bar */}
      <div className="shrink-0 px-3 py-2 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-1.5 bg-white dark:bg-[#090f24]">
        <select
          aria-label="Chatbot track"
          value={activeSession?.track ?? 'general'}
          onChange={(e) => handleChangeTrack(e.target.value as ChatTrack)}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-base sm:text-xs text-slate-700 dark:text-slate-200"
        >
          {CHAT_TRACKS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Chatbot thinking power"
          value={activeSession?.thinkingMode ?? 'normal'}
          onChange={(e) => handleChangeThinkingMode(e.target.value as ChatThinkingMode)}
          className="shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-base sm:text-xs text-slate-700 dark:text-slate-200"
        >
          {CHAT_THINKING_MODES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.shortLabel}
            </option>
          ))}
        </select>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {!activeSession || activeSession.messages.length === 0 ? (
          <div className="space-y-2.5 pt-2">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Ask any coding, DSA, Java, Python, interview, or developer question:
            </p>
            {trackMeta.prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => void handleSend(p)}
                className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 hover:border-cyan-500/50 p-2.5 text-xs text-slate-700 dark:text-slate-200 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        ) : (
          activeSession.messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-3 py-2 ${
                  m.role === 'user'
                    ? 'bg-cyan-600 text-white text-xs leading-relaxed whitespace-pre-wrap'
                    : 'border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 text-slate-900 dark:text-slate-100'
                }`}
              >
                {m.role === 'user' ? (
                  m.text
                ) : m.error ? (
                  <div className="space-y-1.5">
                    <div className="flex items-start gap-1.5 text-xs text-rose-600 dark:text-rose-400">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{m.error}</span>
                    </div>
                    <button
                      type="button"
                      disabled={streaming}
                      onClick={() => handleRetry(m.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-rose-300/60 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors disabled:opacity-50"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retry
                    </button>
                  </div>
                ) : m.text ? (
                  <ChatMessageContent text={m.text} />
                ) : (
                  <span className="text-xs text-slate-400 italic">Thinking...</span>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 p-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#070b1a] flex items-end gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void handleSend();
            }
          }}
          rows={1}
          placeholder="Ask anything..."
          aria-label="Quick chat input"
          className="flex-1 min-h-[44px] max-h-24 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 resize-none"
        />
        {streaming ? (
          <button
            type="button"
            onClick={handleStop}
            aria-label="Stop response"
            className="h-[44px] sm:h-[40px] min-w-[44px] px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center justify-center shrink-0"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void handleSend()}
            disabled={!input.trim()}
            aria-label="Send message"
            className={`h-[44px] sm:h-[40px] min-w-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center shrink-0 ${
              input.trim()
                ? 'bg-cyan-600 hover:bg-cyan-500 text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
