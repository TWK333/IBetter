import Decimal from 'decimal.js';

import { roundMyr, serialiseMyr, toDecimal } from '@/lib/formatters/currency';
import { numberToWordsMyr } from '@/lib/formatters/numberToWords';
import type { InvoiceTotals, LineItem } from '@/types/invoice';

/* -------------------------------------------------------------------------- */
/* Line-level                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Recompute a single line item's monetary fields.
 *
 * Rules:
 *   subtotal  = max(0, quantity * unitPrice − discount)
 *   sstAmount = subtotal * (sstRate / 100)
 *   total     = subtotal + sstAmount
 *
 * All outputs are stringified at invoice precision (2 dp for money, 4 dp for
 * quantity upstream). Safe against negatives / NaN by clamping to zero.
 */
export const recalcLineItem = (item: LineItem): LineItem => {
  const quantity = toDecimal(item.quantity);
  const unitPrice = toDecimal(item.unitPrice);
  const discount = roundMyr(toDecimal(item.discount));

  const gross = quantity.times(unitPrice);
  const netRaw = gross.minus(discount);
  const subtotal = netRaw.isNegative() ? new Decimal(0) : roundMyr(netRaw);

  const sstRate = new Decimal(item.sstRate ?? 0).dividedBy(100);
  const sstAmount = roundMyr(subtotal.times(sstRate));
  const total = subtotal.plus(sstAmount);

  return {
    ...item,
    quantity: quantity.toFixed(4),
    unitPrice: unitPrice.toFixed(4),
    discount: roundMyr(discount).toFixed(2),
    subtotal: serialiseMyr(subtotal),
    sstAmount: serialiseMyr(sstAmount),
    total: serialiseMyr(total),
  };
};

/* -------------------------------------------------------------------------- */
/* Invoice-level                                                              */
/* -------------------------------------------------------------------------- */

export const computeInvoiceTotals = (items: readonly LineItem[]): InvoiceTotals => {
  let subtotal = new Decimal(0);
  let totalDiscount = new Decimal(0);
  let sstAmount = new Decimal(0);
  let grandTotal = new Decimal(0);

  for (const item of items) {
    subtotal = subtotal.plus(toDecimal(item.subtotal));
    totalDiscount = totalDiscount.plus(toDecimal(item.discount));
    sstAmount = sstAmount.plus(toDecimal(item.sstAmount));
    grandTotal = grandTotal.plus(toDecimal(item.total));
  }

  return {
    subtotal: serialiseMyr(subtotal),
    totalDiscount: serialiseMyr(totalDiscount),
    sstAmount: serialiseMyr(sstAmount),
    grandTotal: serialiseMyr(grandTotal),
    amountInWords: numberToWordsMyr(grandTotal),
  };
};

/** Recompute both every line item and the aggregate totals in one pass. */
export const recalcInvoice = (
  items: readonly LineItem[],
): { lineItems: LineItem[]; totals: InvoiceTotals } => {
  const lineItems = items.map(recalcLineItem);
  const totals = computeInvoiceTotals(lineItems);
  return { lineItems, totals };
};
