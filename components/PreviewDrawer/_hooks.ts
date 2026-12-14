'use client';

import { useCallback, useEffect, useState } from 'react';

const LG_BREAKPOINT = 1024;

interface UsePreviewDrawerResult {
  readonly isOpen: boolean;
  readonly isDesktop: boolean;
  readonly open: () => void;
  readonly close: () => void;
  readonly toggle: () => void;
}

export const usePreviewDrawer = (): UsePreviewDrawerResult => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(true);

  useEffect(() => {
    const mql = window.matchMedia(`(min-width: ${LG_BREAKPOINT}px)`);

    const handleChange = (event: MediaQueryListEvent | MediaQueryList): void => {
      const matches = 'matches' in event ? event.matches : false;
      setIsDesktop(matches);
      if (matches) setIsOpen(false);
    };

    handleChange(mql);
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, []);

  // Lock body scroll when drawer is open on mobile
  useEffect(() => {
    if (isOpen && !isDesktop) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [isOpen, isDesktop]);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);

  return { isOpen, isDesktop, open, close, toggle };
};
