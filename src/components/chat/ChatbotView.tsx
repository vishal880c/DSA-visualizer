import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  History,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Square,
  Trash2,
  User,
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

interface ChatbotViewProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onUpdateSessions: React.Dispatch<React.SetStateAction<ChatSession[]>>;
  activeContextLabel?: string;
}

export const ChatbotView: React.FC<ChatbotViewProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onUpdateSessions,
  activeContextLabel,
}) => {
  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId],
  );

  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const scrollBottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentTrackMeta = useMemo(
    () => CHAT_TRACKS.find((t) => t.id === (activeSession?.track ?? 'general')) ?? CHAT_TRACKS[0],
    [activeSession?.track],
  );

  useEffect(() => {
    scrollBottomRef.current?.scrollIntoView({
      behavior: streaming ? 'auto' : 'smooth',
      block: 'end',
    });
  }, [
    streaming,
    activeSession?.messages.length,
    activeSession?.messages[activeSession.messages.length - 1]?.text,
  ]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleNewChat = () => {
    if (streaming) {
      const controller = abortRef.current;
      abortRef.current = null;
      controller?.abort();
      setStreaming(false);
    }
    const fresh = createNewChatSession(
      activeSession?.track ?? 'general',
      activeSession?.thinkingMode ?? 'normal',
    );
    onUpdateSessions((prev) => [fresh, ...prev].slice(0, 12));
    onSelectSession(fresh.id);
    setMobileHistoryOpen(false);
    setInput('');
  };

  const handleDeleteSession = (id: string) => {
    if (streaming && id === activeSession?.id) {
      const controller = abortRef.current;
      abortRef.current = null;
      controller?.abort();
      setStreaming(false);
    }
    const remaining = sessions.filter((s) => s.id !== id);
    if (remaining.length === 0) {
      const fresh = createNewChatSession('general', activeSession?.thinkingMode ?? 'normal');
      onUpdateSessions([fresh]);
      onSelectSession(fresh.id);
      return;
    }
    onUpdateSessions(remaining);
    if (id === activeSession?.id) {
      onSelectSession(remaining[0].id);
    }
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

  const handleCopyMessage = async (msgId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleStop = () => {
    const controller = abortRef.current;
    abortRef.current = null;
    controller?.abort();
    setStreaming(false);
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || streaming || !activeSession) return;

    const targetSessionId = activeSession.id;
    const targetTrack = activeSession.track;
    const targetThinkingMode = activeSession.thinkingMode ?? 'normal';
    const historySnapshot = activeSession.messages
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-16)
      .map((m) => ({ role: m.role, text: m.text }));

    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `u-${now}`,
      role: 'user',
      text,
      createdAt: now,
    };
    const modelMsgId = `m-${now + 1}`;
    const placeholderModelMsg: ChatMessage = {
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
        s.id === targetSessionId
          ? {
              ...s,
              title: nextTitle,
              updatedAt: now,
              messages: [...s.messages, userMsg, placeholderModelMsg],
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
        track: targetTrack,
        thinkingMode: targetThinkingMode,
        activeContext: activeContextLabel,
        signal: controller.signal,
        onChunk: (delta) => {
          onUpdateSessions((prev) =>
            prev.map((s) => {
              if (s.id !== targetSessionId) return s;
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
        ? 'Response generation stopped.'
        : err instanceof Error
          ? err.message
          : 'Unable to send chat message.';

      onUpdateSessions((prev) =>
        prev.map((s) => {
          if (s.id !== targetSessionId) return s;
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

  const handleRetryMessage = (failedMsgId: string) => {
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

    const targetSessionId = activeSession.id;
    const targetTrack = activeSession.track;
    const targetThinkingMode = activeSession.thinkingMode ?? 'normal';

    const historySnapshot = activeSession.messages
      .slice(0, userIdx)
      .filter((m) => !m.error && m.text.trim().length > 0)
      .slice(-16)
      .map((m) => ({ role: m.role, text: m.text }));

    const modelMsgId = failedMsgId;

    onUpdateSessions((prev) =>
      prev.map((s) =>
        s.id === targetSessionId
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
      track: targetTrack,
      thinkingMode: targetThinkingMode,
      activeContext: activeContextLabel,
      signal: controller.signal,
      onChunk: (delta) => {
        onUpdateSessions((prev) =>
          prev.map((s) => {
            if (s.id !== targetSessionId) return s;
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
          ? 'Response generation stopped.'
          : err instanceof Error
            ? err.message
            : 'Unable to send chat message.';
        onUpdateSessions((prev) =>
          prev.map((s) => {
            if (s.id !== targetSessionId) return s;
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  const renderHistorySidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Conversations
        </span>
        <button
          type="button"
          onClick={handleNewChat}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {sessions.map((session) => {
          const isCurrent = session.id === activeSession?.id;
          return (
            <div
              key={session.id}
              className={`group flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                isCurrent
                  ? 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-600 dark:text-slate-400 border border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectSession(session.id);
                  setMobileHistoryOpen(false);
                }}
                className="flex-1 min-w-0 text-left"
              >
                <div className="font-medium truncate">{session.title}</div>
                <div className="text-[11px] opacity-75 tabular-nums truncate">
                  {session.messages.length} msgs · {session.track}
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSession(session.id)}
                aria-label={`Delete conversation ${session.title}`}
                className="p-1 rounded text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="h-full flex overflow-hidden bg-slate-50 dark:bg-[#050816]">
      {/* Desktop Conversation Rail */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#070b1a]/95">
        {renderHistorySidebar()}
      </aside>

      {/* Mobile Conversation Drawer */}
      {mobileHistoryOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileHistoryOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-white dark:bg-[#070b1a] border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
            <div className="px-3 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Chat History
              </span>
              <button
                type="button"
                onClick={() => setMobileHistoryOpen(false)}
                aria-label="Close chat history"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0">{renderHistorySidebar()}</div>
          </aside>
        </div>
      )}

      {/* Main Chat Pane */}
      <section className="flex-1 min-w-0 flex flex-col h-full">
        {/* Top Bar */}
        <header className="shrink-0 px-3 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/95 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileHistoryOpen(true)}
              aria-label="Open chat history"
              className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            >
              <History className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                AI Study Chatbot
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {currentTrackMeta.label} · {currentTrackMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <label htmlFor="chat-track-select" className="sr-only">
              Select assistant specialization
            </label>
            <select
              id="chat-track-select"
              value={activeSession?.track ?? 'general'}
              onChange={(e) => handleChangeTrack(e.target.value as ChatTrack)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 min-h-[40px] sm:min-h-0 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {CHAT_TRACKS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>

            <label htmlFor="chat-thinking-select" className="sr-only">
              Select thinking power
            </label>
            <select
              id="chat-thinking-select"
              value={activeSession?.thinkingMode ?? 'normal'}
              onChange={(e) => handleChangeThinkingMode(e.target.value as ChatThinkingMode)}
              title="Adjust AI reasoning depth (Normal uses upgraded High reasoning)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 min-h-[40px] sm:min-h-0 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              {CHAT_THINKING_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleNewChat}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 min-h-[40px] text-xs font-semibold text-cyan-700 dark:text-cyan-300 whitespace-nowrap"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              New
            </button>
          </div>
        </header>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
          {!activeSession || activeSession.messages.length === 0 ? (
            <div className="max-w-3xl mx-auto py-6 sm:py-10 space-y-6">
              <div className="rounded-2xl border border-slate-200 dark:border-cyan-500/20 bg-white dark:bg-[#090f24] p-5 sm:p-6 space-y-2">
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white text-balance">
                  Ask anything about DSA, Java, Python, or Coding Interviews
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Paste an error traceback, request runnable Java 17, C++, Python 3, or JavaScript examples, compare algorithm complexities, practice placement questions, or ask about platform developer Vishal (@vishal).
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Suggested Prompts · {currentTrackMeta.label}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {currentTrackMeta.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] hover:border-cyan-500/50 p-3.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {activeSession.messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastStreaming =
                  streaming && !isUser && idx === activeSession.messages.length - 1;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[88%] sm:max-w-[82%] rounded-2xl px-4 py-3 ${
                        isUser
                          ? 'bg-cyan-600 text-white'
                          : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f24] text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {isUser ? (
                        <p className="text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
                          {msg.text}
                        </p>
                      ) : msg.error ? (
                        <div className="space-y-2">
                          <div className="flex items-start gap-2 text-xs text-rose-600 dark:text-rose-400">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{msg.error}</span>
                          </div>
                          <button
                            type="button"
                            disabled={streaming}
                            onClick={() => handleRetryMessage(msg.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300/60 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition-colors disabled:opacity-50"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Retry
                          </button>
                        </div>
                      ) : msg.text ? (
                        <ChatMessageContent text={msg.text} />
                      ) : (
                        <span className="text-xs text-slate-400 italic">Thinking...</span>
                      )}

                      {!isUser && msg.text && !msg.error && !isLastStreaming && (
                        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                          <span className="tabular-nums">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleCopyMessage(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy reply
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0 mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={scrollBottomRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <footer className="shrink-0 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#070b1a]/95 px-3 sm:px-6 py-3">
          <div className="max-w-3xl mx-auto flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              placeholder={`Ask ${currentTrackMeta.label}... (Enter to send, Shift+Enter for new line)`}
              aria-label="Chat message input"
              className="flex-1 min-h-[44px] max-h-36 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 resize-y"
            />
            {streaming ? (
              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop generating response"
                className="h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={!input.trim()}
                aria-label="Send chat message"
                className={`h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap ${
                  input.trim()
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-sm'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            )}
          </div>
        </footer>
      </section>
    </div>
  );
};
