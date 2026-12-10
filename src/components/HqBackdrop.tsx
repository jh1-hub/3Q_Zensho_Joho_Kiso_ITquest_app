/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useGraphicsQuality } from '../contexts/GraphicsContext';
import { HQ_WORLD_BACKDROP, HQ_ARENA_SANCTUM } from '../assets/hqAssets';

interface HqBackdropProps {
  variant?: 'world' | 'sanctum' | 'victory';
}

const MOTES = [
  { left: '8%', top: '18%', size: 6, delay: '0s', duration: '9s' },
  { left: '22%', top: '72%', size: 4, delay: '1.5s', duration: '11s' },
  { left: '38%', top: '28%', size: 5, delay: '3s', duration: '10s' },
  { left: '54%', top: '80%', size: 7, delay: '0.8s', duration: '12s' },
  { left: '68%', top: '22%', size: 5, delay: '2.2s', duration: '9.5s' },
  { left: '82%', top: '65%', size: 6, delay: '4s', duration: '11.5s' },
  { left: '91%', top: '35%', size: 4, delay: '1s', duration: '10.5s' },
];

export default function HqBackdrop({ variant = 'world' }: HqBackdropProps) {
  const { isHQ } = useGraphicsQuality();
  const [imgFailed, setImgFailed] = useState(false);

  if (!isHQ) return null;

  const isDark = variant === 'sanctum' || variant === 'victory';
  const imgSrc = isDark ? HQ_ARENA_SANCTUM : HQ_WORLD_BACKDROP;

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      {!imgFailed && (
        <img
          src={imgSrc}
          alt=""
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            variant === 'world'
              ? 'opacity-35 scale-105 saturate-110'
              : variant === 'victory'
              ? 'opacity-40 scale-105 saturate-125'
              : 'opacity-45 scale-105'
          }`}
        />
      )}

      {/* Atmospheric scrim preserving readability and contrast */}
      {variant === 'world' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-sky-200/80 via-sky-50/70 to-emerald-50/85" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,251,235,0.55)_0%,transparent_65%)]" />
        </>
      )}

      {variant === 'sanctum' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-indigo-950/60 to-purple-950/85" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(56,189,248,0.16)_0%,transparent_60%)]" />
        </>
      )}

      {variant === 'victory' && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-amber-950/50 via-slate-950/70 to-black/90" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_25%,rgba(250,204,21,0.25)_0%,transparent_60%)]" />
        </>
      )}

      {/* Subtle ambient drifting light motes */}
      <div className="motion-reduce:hidden">
        {MOTES.map((mote, i) => (
          <span
            key={i}
            className={`absolute rounded-full hq-mote-drift ${
              variant === 'world'
                ? 'bg-amber-200/80 shadow-[0_0_10px_rgba(253,224,71,0.7)]'
                : variant === 'victory'
                ? 'bg-yellow-300/85 shadow-[0_0_12px_rgba(250,204,21,0.85)]'
                : 'bg-cyan-300/75 shadow-[0_0_10px_rgba(34,211,238,0.75)]'
            }`}
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              animationDelay: mote.delay,
              animationDuration: mote.duration,
            }}
          />
        ))}
      </div>
    </div>
  );
}
