import { useEffect, useState } from 'react';

export type FontScale = 'sm' | 'md' | 'lg';

const STORAGE_KEY = 'naocaio_font_scale_v1';

const SCALE_PX: Record<FontScale, number> = {
  sm: 15,
  md: 16,
  lg: 20,
};

function readInitialScale(): FontScale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'sm' || saved === 'md' || saved === 'lg') {
      return saved;
    }
  } catch {
    // ignore storage access issues
  }
  return 'md';
}

export function useFontScale() {
  const [scale, setScale] = useState<FontScale>(readInitialScale);

  useEffect(() => {
    document.documentElement.style.fontSize = `${SCALE_PX[scale]}px`;
    if (scale === 'lg') document.documentElement.dataset.a11y = 'large';
    else delete document.documentElement.dataset.a11y;
    try {
      localStorage.setItem(STORAGE_KEY, scale);
    } catch {
      // ignore storage quota errors
    }
  }, [scale]);

  return { scale, setScale };
}
