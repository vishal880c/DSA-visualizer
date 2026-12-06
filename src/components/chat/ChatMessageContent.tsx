import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockSegment {
  type: 'code';
  language: string;
  content: string;
}

interface TextSegment {
  type: 'text';
  content: string;
}

type Segment = CodeBlockSegment | TextSegment;

function parseMessageSegments(raw: string): Segment[] {
  const segments: Segment[] = [];
  const fenceRegex = /```([a-zA-Z0-9_-]*)\r?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: raw.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: 'code',
      language: match[1] || 'code',
      content: match[2].replace(/\n$/, ''),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < raw.length) {
    segments.push({
      type: 'text',
      content: raw.slice(lastIndex),
    });
  }

  return segments;
}

function renderInlineFormatting(line: string, keyPrefix: string): React.ReactNode[] {
  const tokens = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length >= 2) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-cyan-800 dark:text-cyan-300 font-mono text-[12px]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length >= 4) {
      return (
        <strong key={key} className="font-semibold text-slate-900 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={key}>{tok}</React.Fragment>;
  });
}

const CodeFenceBlock: React.FC<{ language: string; content: string }> = ({
  language,
  content,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="my-2.5 rounded-xl border border-slate-300 dark:border-slate-700/80 bg-slate-950 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400">
        <span className="font-mono uppercase tracking-wider">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-slate-300 hover:text-cyan-300 transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto font-mono text-xs leading-relaxed text-slate-100">
        <code>{content}</code>
      </pre>
    </div>
  );
};

export const ChatMessageContent: React.FC<{ text: string }> = ({ text }) => {
  const segments = parseMessageSegments(text);

  return (
    <div className="space-y-2 text-[13.5px] leading-relaxed break-words">
      {segments.map((segment, segIdx) => {
        if (segment.type === 'code') {
          return (
            <CodeFenceBlock
              key={`seg-${segIdx}`}
              language={segment.language}
              content={segment.content}
            />
          );
        }

        const lines = segment.content.split(/\r?\n/);
        const nodes: React.ReactNode[] = [];
        let listItems: { ordered: boolean; items: string[] } | null = null;

        const flushList = (keySuffix: string) => {
          if (!listItems) return;
          const Tag = listItems.ordered ? 'ol' : 'ul';
          nodes.push(
            <Tag
              key={`list-${segIdx}-${keySuffix}`}
              className={`${
                listItems.ordered ? 'list-decimal' : 'list-disc'
              } pl-5 space-y-1 text-slate-700 dark:text-slate-200`}
            >
              {listItems.items.map((itemText, i) => (
                <li key={i}>{renderInlineFormatting(itemText, `${segIdx}-${keySuffix}-${i}`)}</li>
              ))}
            </Tag>,
          );
          listItems = null;
        };

        lines.forEach((rawLine, lineIdx) => {
          const trimmed = rawLine.trim();
          if (!trimmed) {
            flushList(String(lineIdx));
            return;
          }

          const ulMatch = trimmed.match(/^[-*]\s+(.*)$/);
          const olMatch = trimmed.match(/^\d+\.\s+(.*)$/);
          if (ulMatch) {
            if (listItems && listItems.ordered) flushList(`ol-${lineIdx}`);
            if (!listItems) listItems = { ordered: false, items: [] };
            listItems.items.push(ulMatch[1]);
            return;
          }
          if (olMatch) {
            if (listItems && !listItems.ordered) flushList(`ul-${lineIdx}`);
            if (!listItems) listItems = { ordered: true, items: [] };
            listItems.items.push(olMatch[1]);
            return;
          }

          flushList(String(lineIdx));

          const headingMatch = trimmed.match(/^#{1,3}\s+(.*)$/);
          if (headingMatch) {
            nodes.push(
              <h4
                key={`h-${segIdx}-${lineIdx}`}
                className="font-display font-semibold text-sm text-slate-900 dark:text-white pt-1"
              >
                {renderInlineFormatting(headingMatch[1], `${segIdx}-h-${lineIdx}`)}
              </h4>,
            );
            return;
          }

          nodes.push(
            <p key={`p-${segIdx}-${lineIdx}`} className="text-slate-800 dark:text-slate-100">
              {renderInlineFormatting(trimmed, `${segIdx}-p-${lineIdx}`)}
            </p>,
          );
        });

        flushList('end');
        return <React.Fragment key={`text-${segIdx}`}>{nodes}</React.Fragment>;
      })}
    </div>
  );
};
