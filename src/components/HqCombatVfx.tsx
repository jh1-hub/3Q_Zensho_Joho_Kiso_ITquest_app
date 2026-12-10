/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface HqCombatVfxProps {
  type: 'slash' | 'shield-break';
}

export default function HqCombatVfx({ type }: HqCombatVfxProps) {
  if (type === 'slash') {
    return (
      <div
        className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center overflow-hidden bg-amber-400/20"
        aria-hidden="true"
      >
        <svg viewBox="0 0 120 120" className="w-full h-full hq-slash-pop">
          <defs>
            <linearGradient id="hq-slash-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          {/* Radiant Impact Burst */}
          <circle cx="60" cy="60" r="36" fill="url(#hq-slash-grad)" opacity="0.28" />
          {/* Dual Crescent Arc Slashes */}
          <path
            d="M14 104 Q56 54 106 16 Q64 62 20 110 Z"
            fill="#ffffff"
            stroke="#fde047"
            strokeWidth="2"
          />
          <path
            d="M16 14 Q60 54 104 106 Q54 64 12 22 Z"
            fill="#ffffff"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          {/* Sparks */}
          <polygon points="60,18 63,30 75,32 63,36 60,48 57,36 45,32 57,30" fill="#fef08a" />
          <circle cx="28" cy="36" r="3" fill="#ffffff" />
          <circle cx="94" cy="84" r="3" fill="#38bdf8" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 z-40 pointer-events-none flex flex-col items-center justify-center overflow-hidden bg-red-900/55"
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" className="w-full h-full opacity-90">
        {/* Hex Shield Shatter Lines */}
        <polygon
          points="60,12 102,34 102,84 60,108 18,84 18,34"
          fill="none"
          stroke="#f87171"
          strokeWidth="3"
          strokeDasharray="10 4"
        />
        <polyline
          points="60,12 52,46 72,64 46,92 60,108"
          fill="none"
          stroke="#fecaca"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <polyline
          points="18,48 52,46 86,38 102,54"
          fill="none"
          stroke="#fca5a5"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute bg-red-950/90 border border-red-300 text-white font-black text-[10px] px-2 py-0.5 rounded shadow-md tracking-wider uppercase">
        BARRIER BREAK
      </div>
    </div>
  );
}
