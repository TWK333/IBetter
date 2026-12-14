'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { TOP_NAV_ITEMS } from './_config';
import type { TopNavItem } from './type';

interface UseTopNavResult {
  readonly items: readonly TopNavItem[];
  readonly pathname: string;
  readonly isScrolled: boolean;
}

const SCROLL_THRESHOLD = 4;

export const useTopNav = (): UseTopNavResult => {
  const pathname = usePathname() ?? '/';
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = (): void => {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return {
    items: TOP_NAV_ITEMS,
    pathname,
    isScrolled,
  };
};
