'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { PAGE_IDS, useAnalytics } from '@/lib/analytics';

import { LIST_FILTER_BUTTON_ID } from './_config';
import type { FilterStatus } from './type';

interface UseListFiltersResult {
  readonly searchValue: string;
  readonly setSearchValue: (value: string) => void;
  readonly selectStatus: (status: FilterStatus) => void;
}

const DEBOUNCE_MS = 320;

export const useListFilters = (initialSearch: string): UseListFiltersResult => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { trackClick } = useAnalytics(PAGE_IDS.INVOICE_LIST);

  const [searchValue, setSearchValue] = useState<string>(initialSearch);

  // Debounced URL sync for the search term.
  useEffect(() => {
    if (searchValue.trim() === initialSearch) return;
    const handle = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      if (searchValue.trim() === '') {
        params.delete('q');
      } else {
        params.set('q', searchValue.trim());
      }
      const query = params.toString();
      router.replace(query ? `/invoices?${query}` : '/invoices', { scroll: false });
    }, DEBOUNCE_MS);

    return () => clearTimeout(handle);
  }, [searchValue, initialSearch, router, searchParams]);

  const selectStatus = useCallback<UseListFiltersResult['selectStatus']>(
    (status) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      if (status === 'all') {
        params.delete('status');
      } else {
        params.set('status', status);
      }
      const query = params.toString();
      router.replace(query ? `/invoices?${query}` : '/invoices', { scroll: false });
      trackClick(LIST_FILTER_BUTTON_ID, { status });
    },
    [router, searchParams, trackClick],
  );

  return { searchValue, setSearchValue, selectStatus };
};
