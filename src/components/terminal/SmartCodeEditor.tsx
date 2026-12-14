import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Command, CornerDownLeft } from 'lucide-react';
import {
  applyCodeSuggestion,
  getCodeSuggestions,
  type CodeSuggestionItem,
  type EditorLanguage,
} from './codeSuggestions';

export interface QuickSnippetButton {
  label: string;
  insert: string;
  cursorBack?: number;
}

interface SmartCodeEditorProps {
  language: EditorLanguage;
  fileName: string;
  code: string;
  onChange: (nextCode: string) => void;
  onRun: () => void;
  quickSnippets: QuickSnippetButton[];
  indentTrigger: '{' | ':';
  placeholder?: string;
  ariaLabel?: string;
  accentTextClass?: string;
  heightClass?: string;
  editorRef?: React.RefObject<HTMLTextAreaElement | null>;
}

const SUGGESTIONS_PREF_KEY = 'dsa_code_suggestions_enabled_v1';
const LINE_HEIGHT_PX = 24;

export const SmartCodeEditor: React.FC<SmartCodeEditorProps> = ({
  language,
  fileName,
  code,
  onChange,
  onRun,
  quickSnippets,
  indentTrigger,
  placeholder,
  ariaLabel,
  accentTextClass = 'text-cyan-400',
  heightClass = 'h-[270px] sm:h-[390px] lg:h-[430px]',
  editorRef,
}) => {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const textareaRef = editorRef ?? internalRef;
  const gutterRef = useRef<HTMLDivElement>(null);
  const lastSelectionRef = useRef<{ start: number; end: number }>({ start: 0, end: 0 });

  const [suggestionsEnabled, setSuggestionsEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SUGGESTIONS_PREF_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [cursorPos, setCursorPos] = useState<number>(0);
  const [selectionEnd, setSelectionEnd] = useState<number>(0);
  const [scrollTop, setScrollTop] = useState<number>(0);
  const [scrollLeft, setScrollLeft] = useState<number>(0);
  const [editorFocused, setEditorFocused] = useState<boolean>(false);
  const [dismissedTokenKey, setDismissedTokenKey] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  useEffect(() => {
    try {
      localStorage.setItem(SUGGESTIONS_PREF_KEY, String(suggestionsEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [suggestionsEnabled]);

  const { context, items: suggestions } = useMemo(
    () => getCodeSuggestions(language, code, cursorPos, 6),
    [language, code, cursorPos],
  );

  const tokenKey = `${language}:${context.tokenStart}:${context.token}`;
  const hasPrefixMatch = suggestionsEnabled && context.token.length >= 1 && suggestions.length > 0;
  const popupVisible =
    editorFocused && hasPrefixMatch && dismissedTokenKey !== tokenKey;

  useEffect(() => {
    setActiveIndex(0);
  }, [tokenKey, suggestions.length]);

  const syncCursorFromElement = (el: HTMLTextAreaElement) => {
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    lastSelectionRef.current = { start, end };
    setCursorPos(start);
    setSelectionEnd(end);
  };

  const acceptSuggestion = (item: CodeSuggestionItem) => {
    const el = textareaRef.current;
    const hasFocusedSelection = el && document.activeElement === el;
    const start = hasFocusedSelection
      ? (el.selectionStart ?? lastSelectionRef.current.start)
      : lastSelectionRef.current.start;
    const end = hasFocusedSelection
      ? (el.selectionEnd ?? lastSelectionRef.current.end)
      : lastSelectionRef.current.end;
    const latest = getCodeSuggestions(language, code, start, 6);
    const { nextCode, nextCursorPos } = applyCodeSuggestion(
      code,
      start,
      end,
      latest.context,
      item,
    );
    onChange(nextCode);
    lastSelectionRef.current = { start: nextCursorPos, end: nextCursorPos };
    setCursorPos(nextCursorPos);
    setSelectionEnd(nextCursorPos);
    setDismissedTokenKey(null);
    setActiveIndex(0);

    window.requestAnimationFrame(() => {
      const target = textareaRef.current;
      if (!target) return;
      target.focus();
      target.setSelectionRange(nextCursorPos, nextCursorPos);
    });
  };

  const insertSnippetAtCursor = (snippet: string, cursorBack = 0) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${code}${snippet}`);
      return;
    }
    const hasFocusedSelection = document.activeElement === el;
    const start = hasFocusedSelection
      ? (el.selectionStart ?? lastSelectionRef.current.start)
      : Math.min(lastSelectionRef.current.start, code.length);
    const end = hasFocusedSelection
      ? (el.selectionEnd ?? lastSelectionRef.current.end)
      : Math.min(lastSelectionRef.current.end, code.length);
    const updated = `${code.slice(0, start)}${snippet}${code.slice(end)}`;
    onChange(updated);
    const nextPos = start + snippet.length - cursorBack;
    lastSelectionRef.current = { start: nextPos, end: nextPos };
    setCursorPos(nextPos);
    setSelectionEnd(nextPos);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextPos, nextPos);
    });
  };

  const handleUnindent = () => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const lineStart = code.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const currentLine = code.slice(lineStart, end);
    const spacesMatch = currentLine.match(/^ {1,4}/);
    if (!spacesMatch) return;
    const removeCount = spacesMatch[0].length;
    const updated = `${code.slice(0, lineStart)}${code.slice(lineStart + removeCount)}`;
    onChange(updated);
    const nextStart = Math.max(lineStart, start - removeCount);
    const nextEnd = Math.max(lineStart, end - removeCount);
    setCursorPos(nextStart);
    setSelectionEnd(nextEnd);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextStart, nextEnd);
    });
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun();
      return;
    }

    if (popupVisible && suggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setDismissedTokenKey(tokenKey);
        return;
      }
      if ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'Enter' && !e.shiftKey)) {
        e.preventDefault();
        const chosen = suggestions[activeIndex] ?? suggestions[0];
        if (chosen) acceptSuggestion(chosen);
        return;
      }
    }

    const target = e.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;

    if (e.key === 'Tab') {
      e.preventDefault();
      if (e.shiftKey) {
        handleUnindent();
        return;
      }
      const updated = `${code.slice(0, start)}    ${code.slice(end)}`;
      onChange(updated);
      const nextPos = start + 4;
      setCursorPos(nextPos);
      setSelectionEnd(nextPos);
      window.requestAnimationFrame(() => {
        target.setSelectionRange(nextPos, nextPos);
      });
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      const lineStart = code.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
      const lineBeforeCursor = code.slice(lineStart, start);
      const baseIndent = lineBeforeCursor.match(/^\s*/)?.[0] ?? '';
      const extraIndent = lineBeforeCursor.trimEnd().endsWith(indentTrigger) ? '    ' : '';
      const insertion = `\n${baseIndent}${extraIndent}`;
      const updated = `${code.slice(0, start)}${insertion}${code.slice(end)}`;
      onChange(updated);
      const nextPos = start + insertion.length;
      setCursorPos(nextPos);
      setSelectionEnd(nextPos);
      window.requestAnimationFrame(() => {
        target.setSelectionRange(nextPos, nextPos);
      });
    }
  };

  const syncScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    const nextTop = e.currentTarget.scrollTop;
    const nextLeft = e.currentTarget.scrollLeft;
    setScrollTop(nextTop);
    setScrollLeft(nextLeft);
    if (gutterRef.current) {
      gutterRef.current.scrollTop = nextTop;
    }
  };

  // Caret row/col estimation for floating desktop autocomplete popover
  const caretCoords = useMemo(() => {
    const before = code.slice(0, cursorPos);
    const linesBefore = before.split('\n');
    const row = linesBefore.length - 1;
    const col = linesBefore[linesBefore.length - 1]?.length ?? 0;

    const rawTop = 12 + (row + 1) * LINE_HEIGHT_PX - scrollTop;
    const editorHeight = textareaRef.current?.clientHeight ?? 360;
    const estimatedPopupHeight = Math.min(240, suggestions.length * 40 + 36);
    const flipAbove = rawTop + estimatedPopupHeight > editorHeight && rawTop - LINE_HEIGHT_PX > estimatedPopupHeight;
    const top = flipAbove
      ? Math.max(8, 12 + row * LINE_HEIGHT_PX - scrollTop - estimatedPopupHeight - 4)
      : Math.max(8, Math.min(editorHeight - 90, rawTop + 2));

    const maxLeft = Math.max(12, (textareaRef.current?.clientWidth ?? 420) - 290);
    const left = Math.max(8, Math.min(maxLeft, 12 + col * 7.8 - scrollLeft));
    return { top, left };
  }, [code, cursorPos, scrollTop, scrollLeft, suggestions.length, textareaRef]);

  const lineCount = useMemo(() => code.split('\n').length, [code]);

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden min-w-0">
      {/* Editor Header */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 border-b border-slate-800 bg-slate-900/90 text-[11px] font-medium text-slate-400">
        <span className="truncate font-mono">
          {fileName}
          <span className="hidden sm:inline"> · Ctrl+Enter to Run</span>
        </span>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setSuggestionsEnabled((prev) => !prev)}
            className={`min-h-[36px] sm:min-h-0 px-2 py-1 sm:p-0 rounded-md hover:bg-slate-800/80 sm:hover:bg-transparent inline-flex items-center gap-1 text-[11px] font-medium transition-colors whitespace-nowrap touch-manipulation ${
              suggestionsEnabled ? accentTextClass : 'text-slate-500 hover:text-slate-300'
            }`}
            title="Toggle code shortcut suggestions while typing"
          >
            <Command className="h-3 w-3 shrink-0" />
            <span>Shortcuts: {suggestionsEnabled ? 'On' : 'Off'}</span>
          </button>
          <span className="tabular-nums sm:hidden">{lineCount}L</span>
          <span className="tabular-nums hidden sm:inline">
            {lineCount} lines · {code.length}/12000
          </span>
        </div>
      </div>

      {/* Live Shortcut Suggestion Bar (Mobile Tap-First + Desktop Quick View) */}
      {suggestionsEnabled && suggestions.length > 0 && (
        <div
          className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 sm:py-2 border-b border-slate-800 bg-slate-900/80 overflow-x-auto touch-pan-x no-scrollbar"
          aria-label="Code shortcut suggestions"
        >
          <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0 pr-0.5">
            {context.token ? `Match "${context.token}":` : 'Shortcuts:'}
          </span>
          {suggestions.map((item, idx) => {
            const isHighlighted = context.token.length > 0 && idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => acceptSuggestion(item)}
                title={`${item.label} — ${item.detail}`}
                className={`min-h-[44px] sm:min-h-[30px] px-2.5 rounded-md border text-xs whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors active:scale-95 touch-manipulation ${
                  isHighlighted
                    ? 'border-cyan-500/60 bg-cyan-500/20 text-white'
                    : 'border-slate-700/80 bg-slate-800/80 hover:bg-slate-700 text-slate-200'
                }`}
              >
                <span className="font-mono font-semibold">{item.trigger}</span>
                <span className="text-[11px] text-slate-400 hidden sm:inline max-w-[140px] truncate">
                  · {item.detail}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Quick-Insert Touch & Keyboard Symbol Bar */}
      <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 sm:py-2 border-b border-slate-800/80 bg-slate-900/50 overflow-x-auto touch-pan-x no-scrollbar">
        {quickSnippets.map((item) => (
          <button
            key={item.label}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => insertSnippetAtCursor(item.insert, item.cursorBack ?? 0)}
            className="min-h-[44px] sm:min-h-[28px] px-2.5 rounded-md border border-slate-700/80 bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-mono text-xs whitespace-nowrap shrink-0 active:scale-95 transition-transform touch-manipulation"
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleUnindent}
          className="min-h-[44px] sm:min-h-[28px] px-2.5 rounded-md border border-slate-700/80 bg-slate-800/80 hover:bg-slate-700 text-slate-300 font-mono text-xs whitespace-nowrap shrink-0 active:scale-95 transition-transform touch-manipulation"
        >
          Shift+Tab
        </button>
      </div>

      {/* Gutter + Source Textarea + Desktop Inline Autocomplete Popover */}
      <div className={`relative flex-none flex items-stretch ${heightClass} overflow-hidden font-mono text-base sm:text-[13px] leading-6`}>
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none py-3 px-2 sm:px-2.5 min-w-[2.25rem] sm:min-w-[2.5rem] text-right text-slate-600 bg-slate-900/60 border-r border-slate-800/80 tabular-nums overflow-hidden shrink-0"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx} className="h-6 leading-6">
              {idx + 1}
            </div>
          ))}
        </div>

        <div className="relative flex-1 min-w-0 flex">
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => {
              onChange(e.target.value);
              syncCursorFromElement(e.currentTarget);
            }}
            onClick={(e) => syncCursorFromElement(e.currentTarget)}
            onSelect={(e) => syncCursorFromElement(e.currentTarget)}
            onKeyUp={(e) => syncCursorFromElement(e.currentTarget)}
            onFocus={(e) => {
              setEditorFocused(true);
              syncCursorFromElement(e.currentTarget);
            }}
            onBlur={(e) => {
              syncCursorFromElement(e.currentTarget);
              window.setTimeout(() => setEditorFocused(false), 140);
            }}
            onKeyDown={handleEditorKeyDown}
            onScroll={syncScroll}
            wrap="off"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            enterKeyHint="enter"
            placeholder={placeholder}
            aria-label={ariaLabel}
            className="flex-1 w-full h-full min-h-full bg-transparent p-2.5 sm:p-3 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-0 resize-none font-mono text-base sm:text-[13px] leading-6 whitespace-pre overflow-auto touch-manipulation"
          />

          {/* Desktop Floating Inline Autocomplete Menu */}
          {popupVisible && (
            <div
              role="listbox"
              aria-label="Code shortcut suggestions"
              style={{ top: `${caretCoords.top}px`, left: `${caretCoords.left}px` }}
              className="hidden sm:flex flex-col absolute z-20 w-[280px] rounded-xl border border-slate-700 bg-slate-900/95 backdrop-blur-md shadow-xl overflow-hidden"
            >
              <div className="max-h-[200px] overflow-y-auto divide-y divide-slate-800/70">
                {suggestions.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => acceptSuggestion(item)}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? 'bg-cyan-500/20 text-white'
                          : 'text-slate-200 hover:bg-slate-800/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-semibold truncate">
                          {item.label}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {item.detail}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {item.trigger}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="px-2.5 py-1 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-sans">
                <span className="inline-flex items-center gap-1">
                  <CornerDownLeft className="h-2.5 w-2.5" />
                  Tab or Enter to insert
                </span>
                <span>Esc to close</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
