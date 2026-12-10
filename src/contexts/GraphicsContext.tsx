/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import { secureStorage } from '../utils/secureStorage';

export type GraphicsQuality = 'high' | 'original';

const STORAGE_KEY = 'it-rogue-graphics-quality';

interface GraphicsContextValue {
  quality: GraphicsQuality;
  isHQ: boolean;
  setQuality: (q: GraphicsQuality) => void;
  toggleQuality: () => void;
}

const GraphicsContext = createContext<GraphicsContextValue>({
  quality: 'high',
  isHQ: true,
  setQuality: () => {},
  toggleQuality: () => {},
});

export function GraphicsProvider({ children }: { children: React.ReactNode }) {
  const [quality, setQualityState] = useState<GraphicsQuality>(() => {
    try {
      const saved = secureStorage.getItem(STORAGE_KEY);
      if (saved === 'original' || saved === 'high') {
        return saved;
      }
    } catch {
      // Fallback to default
    }
    return 'high';
  });

  const setQuality = useCallback((q: GraphicsQuality) => {
    setQualityState(q);
    try {
      secureStorage.setItem(STORAGE_KEY, q);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleQuality = useCallback(() => {
    setQualityState((prev) => {
      const next: GraphicsQuality = prev === 'high' ? 'original' : 'high';
      try {
        secureStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  return (
    <GraphicsContext.Provider
      value={{
        quality,
        isHQ: quality === 'high',
        setQuality,
        toggleQuality,
      }}
    >
      {children}
    </GraphicsContext.Provider>
  );
}

export function useGraphicsQuality() {
  return useContext(GraphicsContext);
}
