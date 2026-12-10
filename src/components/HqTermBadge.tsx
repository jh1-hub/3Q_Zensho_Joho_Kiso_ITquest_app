/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { getTermEmoji } from '../utils/gameHelpers';
import { useGraphicsQuality } from '../contexts/GraphicsContext';

interface HqTermBadgeProps {
  cardId: string;
  rarity?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<HqTermBadgeProps['size']>, { box: string; text: string }> = {
  xs: { box: 'w-7 h-7 rounded-lg', text: 'text-base' },
  sm: { box: 'w-9 h-9 rounded-xl', text: 'text-xl' },
  md: { box: 'w-14 h-14 rounded-2xl', text: 'text-3xl' },
  lg: { box: 'w-16 h-16 rounded-2xl', text: 'text-4xl' },
  xl: { box: 'w-20 h-20 rounded-2xl', text: 'text-5xl' },
};

function getRarityFrame(rarity?: string) {
  switch (rarity) {
    case 'LG':
      return {
        bg: 'bg-gradient-to-br from-rose-500/20 via-amber-400/25 to-red-600/25',
        border: 'border-2 border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.4)]',
        ring: '#fb7185',
      };
    case 'UR':
      return {
        bg: 'bg-gradient-to-br from-amber-300/30 via-yellow-100/80 to-orange-400/25',
        border: 'border-2 border-amber-400 shadow-[0_0_14px_rgba(245,158,11,0.35)]',
        ring: '#f59e0b',
      };
    case 'SR':
      return {
        bg: 'bg-gradient-to-br from-purple-400/20 via-fuchsia-100/80 to-indigo-400/25',
        border: 'border-2 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.3)]',
        ring: '#a855f7',
      };
    case 'R':
      return {
        bg: 'bg-gradient-to-br from-blue-400/20 via-sky-100/80 to-indigo-300/25',
        border: 'border-2 border-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.25)]',
        ring: '#3b82f6',
      };
    case 'UC':
      return {
        bg: 'bg-gradient-to-br from-cyan-400/20 via-teal-50/90 to-emerald-300/20',
        border: 'border-2 border-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.22)]',
        ring: '#06b6d4',
      };
    default:
      return {
        bg: 'bg-gradient-to-br from-slate-100 via-white to-blue-100/70',
        border: 'border-2 border-slate-300 shadow-inner',
        ring: '#64748b',
      };
  }
}

export default function HqTermBadge({
  cardId,
  rarity = 'C',
  size = 'md',
  className = '',
}: HqTermBadgeProps) {
  const { isHQ } = useGraphicsQuality();
  const emoji = getTermEmoji(cardId);

  if (!isHQ) {
    return <span className={className}>{emoji}</span>;
  }

  const sizeCfg = SIZE_CLASSES[size];
  const frame = getRarityFrame(rarity);

  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden select-none shrink-0 ${sizeCfg.box} ${frame.bg} ${frame.border} ${className}`}
    >
      {/* Arcane SVG Seal Backdrop */}
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="25"
          fill="none"
          stroke={frame.ring}
          strokeWidth="1.4"
          strokeDasharray="4 3"
        />
        <polygon
          points="32,7 54,32 32,57 10,32"
          fill="none"
          stroke={frame.ring}
          strokeWidth="1"
          opacity="0.7"
        />
      </svg>

      {/* Top Specular Gloss */}
      <span
        className="absolute inset-x-1 top-0.5 h-1/3 rounded-t-xl bg-gradient-to-b from-white/75 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Term Emoji */}
      <span className={`relative z-10 leading-none drop-shadow-xs ${sizeCfg.text}`}>
        {emoji}
      </span>
    </span>
  );
}
