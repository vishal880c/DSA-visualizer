import React from 'react';
import type { ThemeOption } from '../../lib/theme';

interface ThemePreviewIconProps {
  preview: ThemeOption['preview'];
  size?: 'sm' | 'md';
}

/**
 * Mini frosted UI window icon shown next to each theme option in Choose Theme pickers.
 */
export const ThemePreviewIcon: React.FC<ThemePreviewIconProps> = ({ preview, size = 'md' }) => {
  const dims = size === 'sm' ? 'w-9 h-8 rounded-lg p-1.5' : 'w-11 h-9 rounded-xl p-1.5';
  const barH = size === 'sm' ? 'h-1.5' : 'h-2';
  const dotSize = size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5';

  return (
    <span
      aria-hidden="true"
      className={`${dims} shrink-0 flex flex-col justify-between shadow-sm`}
      style={{
        backgroundColor: preview.surface,
        border: `1px solid ${preview.border}`,
      }}
    >
      <span
        className={`${barH} w-full rounded-full block`}
        style={{
          backgroundImage: `linear-gradient(90deg, ${preview.barFrom}, ${preview.barTo})`,
        }}
      />
      <span className="flex items-center gap-1">
        <span
          className="h-2.5 flex-1 rounded-[3px] block"
          style={{ backgroundColor: preview.panel }}
        />
        <span
          className={`${dotSize} rounded-full shrink-0 block`}
          style={{ backgroundColor: preview.dot }}
        />
      </span>
    </span>
  );
};
