import { cn } from '@/lib/cn';

import { INVOICE_STATUS_VISUAL } from './_config';
import type { InvoiceStatusBadgeProps } from './type';

const InvoiceStatusBadge = ({ status, className }: InvoiceStatusBadgeProps): JSX.Element => {
  const visual = INVOICE_STATUS_VISUAL[status];
  return (
    <span
      className={cn(
        'ibi-status-badge inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]',
        visual.bgClass,
        visual.textClass,
        className,
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', visual.dotClass)} />
      {visual.label}
    </span>
  );
};

export default InvoiceStatusBadge;
