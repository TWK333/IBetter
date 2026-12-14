'use client';

import { Search } from 'lucide-react';

import Input from '@/components/Input';
import { cn } from '@/lib/cn';

import { useListFilters } from './_hooks';
import type { ListFiltersProps } from './type';

const ListFilters = ({
  chips,
  current,
  initialSearch,
  className,
}: ListFiltersProps): JSX.Element => {
  const { searchValue, setSearchValue, selectStatus } = useListFilters(initialSearch);

  return (
    <section className={cn('ibi-list-filters flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center', className)}>
      <div
        role="tablist"
        aria-label="Filter by status"
        className="ibi-list-filters__chips flex flex-wrap items-center gap-2"
      >
        {chips.map((chip) => {
          const isActive = chip.value === current;
          return (
            <button
              key={chip.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={(): void => selectStatus(chip.value)}
              className={cn(
                'ibi-list-filters__chip relative inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition-all duration-300 sm:min-h-0',
                isActive
                  ? 'border-transparent bg-ibi-gradient-primary text-white shadow-ibi-cta'
                  : 'hover:border-ibi-primary/40 border-ibi-line bg-ibi-bg-white text-ibi-ink-gray hover:text-ibi-ink-black',
              )}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="ibi-list-filters__search w-full sm:ml-auto sm:w-auto sm:max-w-xs">
        <Input
          inputSize="md"
          placeholder="Search invoice no. or client"
          value={searchValue}
          onChange={(event): void => setSearchValue(event.target.value)}
          leadingElement={<Search className="h-4 w-4" aria-hidden="true" />}
          aria-label="Search invoices"
        />
      </div>
    </section>
  );
};

export default ListFilters;
