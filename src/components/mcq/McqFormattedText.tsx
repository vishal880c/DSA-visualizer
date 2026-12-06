import React from 'react';

interface McqFormattedTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders question statements, options, and explanations with clean
 * formatting for inline backtick code (`foo()`) and multiline code snippets.
 */
export const McqFormattedText: React.FC<McqFormattedTextProps> = ({ text, className = '' }) => {
  const lines = text.split('\n');

  const renderInline = (line: string, lineKey: string) => {
    const parts = line.split(/(`[^`]+`)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
        return (
          <code
            key={`${lineKey}-${idx}`}
            className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-200/80 dark:bg-slate-800/90 text-cyan-700 dark:text-cyan-300 font-mono text-[0.9em]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={`${lineKey}-${idx}`}>{part}</React.Fragment>;
    });
  };

  if (lines.length === 1) {
    return <span className={className}>{renderInline(lines[0], 'l0')}</span>;
  }

  return (
    <div className={`space-y-1.5 ${className}`}>
      {lines.map((line, i) => (
        <p key={i} className="leading-relaxed">
          {renderInline(line, `l${i}`)}
        </p>
      ))}
    </div>
  );
};
