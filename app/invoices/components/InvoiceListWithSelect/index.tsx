'use client';

import { useCallback, useState } from 'react';

import type { InvoiceListItem } from '../InvoiceListTable/type';
import InvoiceListTable from '../InvoiceListTable';
import BatchExportBar from '../BatchExportBar';

interface InvoiceListWithSelectProps {
  items: readonly InvoiceListItem[];
}

const InvoiceListWithSelect = ({ items }: InvoiceListWithSelectProps): JSX.Element => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleToggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(() => {
    setSelectedIds((prev) => {
      const allSelected = items.every((i) => prev.has(i.id));
      if (allSelected) return new Set();
      return new Set(items.map((i) => i.id));
    });
  }, [items]);

  const handleClear = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  return (
    <>
      <InvoiceListTable
        items={items}
        selectable
        selectedIds={selectedIds}
        onToggle={handleToggle}
        onToggleAll={handleToggleAll}
      />
      <BatchExportBar selectedIds={selectedIds} onClear={handleClear} />
    </>
  );
};

export default InvoiceListWithSelect;
