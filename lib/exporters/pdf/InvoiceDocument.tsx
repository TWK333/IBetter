import { Document, Page, StyleSheet, Text, View, type Styles } from '@react-pdf/renderer';

import { formatMyr } from '@/lib/formatters/currency';
import { formatDateLong } from '@/lib/formatters/date';
import type { Invoice } from '@/types/invoice';

import { PDF_COLORS, PDF_PAGE_PADDING, PDF_SPACING, PDF_TYPOGRAPHY } from './theme';

/* -------------------------------------------------------------------------- */
/* Styles                                                                      */
/* -------------------------------------------------------------------------- */

const styles: Styles = StyleSheet.create({
  page: {
    paddingTop: PDF_PAGE_PADDING + 10,
    paddingBottom: PDF_PAGE_PADDING,
    paddingHorizontal: PDF_PAGE_PADDING,
    backgroundColor: PDF_COLORS.bgWhite,
    color: PDF_COLORS.inkBlack,
    fontFamily: 'Helvetica',
    fontSize: PDF_TYPOGRAPHY.body,
    lineHeight: 1.5,
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: PDF_COLORS.primary,
  },
  accentBarDeep: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '35%',
    height: 6,
    backgroundColor: PDF_COLORS.primaryDeep,
  },
  accentBarLight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '35%',
    height: 6,
    backgroundColor: PDF_COLORS.primaryLight,
  },

  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: PDF_SPACING.xl,
  },
  brandColumn: {
    maxWidth: '58%',
  },
  eyebrow: {
    fontSize: PDF_TYPOGRAPHY.eyebrow,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: PDF_COLORS.inkMuted,
    fontFamily: 'Helvetica',
  },
  title: {
    fontFamily: 'Times-Roman',
    fontSize: PDF_TYPOGRAPHY.heading,
    marginTop: PDF_SPACING.sm,
    color: PDF_COLORS.inkBlack,
  },
  metaColumn: {
    alignItems: 'flex-end',
    maxWidth: '40%',
  },
  invoiceNo: {
    fontFamily: 'Times-Roman',
    fontSize: PDF_TYPOGRAPHY.lead,
    color: PDF_COLORS.inkBlack,
    marginTop: 2,
  },
  metaRow: {
    fontSize: PDF_TYPOGRAPHY.small,
    color: PDF_COLORS.inkMuted,
    marginTop: 2,
  },
  metaValue: {
    color: PDF_COLORS.inkBlack,
  },

  partiesRow: {
    flexDirection: 'row',
    gap: PDF_SPACING.xl,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: PDF_COLORS.line,
    paddingVertical: PDF_SPACING.lg,
    marginBottom: PDF_SPACING.xl,
  },
  partyColumn: {
    flex: 1,
  },
  partyName: {
    fontFamily: 'Times-Roman',
    fontSize: PDF_TYPOGRAPHY.medium,
    color: PDF_COLORS.inkBlack,
    marginTop: PDF_SPACING.xs,
  },
  partyLine: {
    fontSize: PDF_TYPOGRAPHY.small,
    color: PDF_COLORS.inkGray,
  },
  partyMuted: {
    fontSize: PDF_TYPOGRAPHY.small,
    color: PDF_COLORS.inkMuted,
  },

  itemsHead: {
    flexDirection: 'row',
    borderBottomWidth: 0.8,
    borderColor: PDF_COLORS.inkBlack,
    paddingBottom: PDF_SPACING.sm,
    marginBottom: PDF_SPACING.md,
  },
  itemsHeadText: {
    fontSize: PDF_TYPOGRAPHY.eyebrow,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: PDF_COLORS.inkMuted,
  },
  itemsRow: {
    flexDirection: 'row',
    paddingVertical: PDF_SPACING.sm,
    borderBottomWidth: 0.4,
    borderColor: PDF_COLORS.line,
  },
  itemDescription: {
    flex: 3,
  },
  itemQty: {
    flex: 0.8,
    textAlign: 'right',
  },
  itemPrice: {
    flex: 1.2,
    textAlign: 'right',
  },
  itemTax: {
    flex: 0.8,
    textAlign: 'right',
  },
  itemTotal: {
    flex: 1.2,
    textAlign: 'right',
    fontFamily: 'Times-Roman',
  },
  itemSubLine: {
    fontSize: PDF_TYPOGRAPHY.eyebrow,
    color: PDF_COLORS.inkMuted,
    marginTop: 2,
  },

  summaryBlock: {
    marginTop: PDF_SPACING.xl,
    alignSelf: 'flex-end',
    width: '55%',
    padding: PDF_SPACING.lg,
    backgroundColor: PDF_COLORS.bgSoft,
    borderRadius: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: PDF_TYPOGRAPHY.body,
    color: PDF_COLORS.inkGray,
    marginBottom: 4,
  },
  summaryGrandWrap: {
    borderTopWidth: 0.6,
    borderColor: PDF_COLORS.lineStrong,
    marginTop: PDF_SPACING.md,
    paddingTop: PDF_SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  grandLabel: {
    fontSize: PDF_TYPOGRAPHY.eyebrow,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: PDF_COLORS.inkMuted,
  },
  grandValue: {
    fontFamily: 'Times-Roman',
    fontSize: PDF_TYPOGRAPHY.heading,
    color: PDF_COLORS.primaryDeep,
  },

  amountWords: {
    marginTop: PDF_SPACING.lg,
    fontFamily: 'Times-Roman',
    fontSize: PDF_TYPOGRAPHY.small,
    color: PDF_COLORS.inkGray,
  },

  bankBlock: {
    marginTop: PDF_SPACING.xl,
    padding: PDF_SPACING.lg,
    borderWidth: 0.5,
    borderColor: PDF_COLORS.line,
    borderRadius: 6,
  },
  notesBlock: {
    marginTop: PDF_SPACING.lg,
    fontSize: PDF_TYPOGRAPHY.small,
    color: PDF_COLORS.inkGray,
  },

  footer: {
    position: 'absolute',
    left: PDF_PAGE_PADDING,
    right: PDF_PAGE_PADDING,
    bottom: PDF_PAGE_PADDING - 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: PDF_TYPOGRAPHY.eyebrow,
    color: PDF_COLORS.inkMuted,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    borderTopWidth: 0.5,
    borderColor: PDF_COLORS.line,
    paddingTop: PDF_SPACING.sm,
  },
});

/* -------------------------------------------------------------------------- */
/* Component                                                                   */
/* -------------------------------------------------------------------------- */

interface InvoiceDocumentProps {
  invoice: Invoice;
}

const formatOptional = (value: string | null | undefined, fallback = '—'): string =>
  value && value.trim() !== '' ? value : fallback;

const InvoiceDocument = ({ invoice }: InvoiceDocumentProps): JSX.Element => {
  const { company, client, lineItems, totals } = invoice;

  return (
    <Document
      title={`Invoice ${invoice.invoiceNo}`}
      author={company.name || 'IBetter'}
      subject="Tax Invoice"
      creator="IBetter"
      producer="IBetter"
    >
      <Page size="A4" style={styles.page}>
        {/* Gradient-inspired tri-tone accent bar */}
        <View style={styles.accentBar} fixed />
        <View style={styles.accentBarDeep} fixed />
        <View style={styles.accentBarLight} fixed />

        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.brandColumn}>
            <Text style={styles.eyebrow}>Tax Invoice</Text>
            <Text style={styles.title}>{formatOptional(company.name, 'Your company')}</Text>
            <Text style={[styles.metaRow, { marginTop: 4 }]}>
              SSM ·{' '}
              <Text style={styles.metaValue}>{formatOptional(company.ssmRegistrationNo, '—')}</Text>
            </Text>
            {company.sstRegistrationNo ? (
              <Text style={styles.metaRow}>
                SST · <Text style={styles.metaValue}>{company.sstRegistrationNo}</Text>
              </Text>
            ) : null}
            {company.tin ? (
              <Text style={styles.metaRow}>
                TIN · <Text style={styles.metaValue}>{company.tin}</Text>
              </Text>
            ) : null}
          </View>
          <View style={styles.metaColumn}>
            <Text style={styles.eyebrow}>Invoice No.</Text>
            <Text style={styles.invoiceNo}>{invoice.invoiceNo}</Text>
            <Text style={styles.metaRow}>
              Issued · <Text style={styles.metaValue}>{formatDateLong(invoice.issueDate)}</Text>
            </Text>
            <Text style={styles.metaRow}>
              Due · <Text style={styles.metaValue}>{formatDateLong(invoice.dueDate)}</Text>
            </Text>
            <Text style={styles.metaRow}>
              Currency · <Text style={styles.metaValue}>{invoice.currency}</Text>
            </Text>
          </View>
        </View>

        {/* Parties */}
        <View style={styles.partiesRow}>
          <View style={styles.partyColumn}>
            <Text style={styles.eyebrow}>Bill from</Text>
            <Text style={styles.partyName}>{formatOptional(company.name)}</Text>
            <Text style={styles.partyLine}>{formatOptional(company.addressLine1)}</Text>
            {company.addressLine2 ? (
              <Text style={styles.partyLine}>{company.addressLine2}</Text>
            ) : null}
            <Text style={styles.partyMuted}>
              {[company.postcode, company.city, company.state].filter(Boolean).join(' · ') || '—'}
            </Text>
            <Text style={styles.partyMuted}>{formatOptional(company.country, 'Malaysia')}</Text>
            {company.email ? <Text style={styles.partyMuted}>{company.email}</Text> : null}
          </View>
          <View style={styles.partyColumn}>
            <Text style={styles.eyebrow}>Bill to</Text>
            <Text style={styles.partyName}>{formatOptional(client.name)}</Text>
            <Text style={styles.partyLine}>{formatOptional(client.addressLine1)}</Text>
            {client.addressLine2 ? (
              <Text style={styles.partyLine}>{client.addressLine2}</Text>
            ) : null}
            <Text style={styles.partyMuted}>
              {[client.postcode, client.city, client.state].filter(Boolean).join(' · ') || '—'}
            </Text>
            <Text style={styles.partyMuted}>{formatOptional(client.country, 'Malaysia')}</Text>
            {client.tin ? <Text style={styles.partyMuted}>TIN · {client.tin}</Text> : null}
          </View>
        </View>

        {/* Line items */}
        <View style={styles.itemsHead}>
          <Text style={[styles.itemsHeadText, styles.itemDescription]}>Description</Text>
          <Text style={[styles.itemsHeadText, styles.itemQty]}>Qty</Text>
          <Text style={[styles.itemsHeadText, styles.itemPrice]}>Unit Price</Text>
          <Text style={[styles.itemsHeadText, styles.itemTax]}>SST</Text>
          <Text style={[styles.itemsHeadText, styles.itemTotal]}>Total</Text>
        </View>
        {lineItems.map((item) => (
          <View key={item.id} style={styles.itemsRow}>
            <View style={styles.itemDescription}>
              <Text>{formatOptional(item.description, 'Item')}</Text>
              {Number(item.discount) > 0 ? (
                <Text style={styles.itemSubLine}>Discount {formatMyr(item.discount)}</Text>
              ) : null}
            </View>
            <Text style={styles.itemQty}>{item.quantity}</Text>
            <Text style={styles.itemPrice}>{formatMyr(item.unitPrice, { withSymbol: false })}</Text>
            <Text style={styles.itemTax}>{item.sstRate}%</Text>
            <Text style={styles.itemTotal}>{formatMyr(item.total)}</Text>
          </View>
        ))}

        {/* Summary */}
        <View style={styles.summaryBlock}>
          <View style={styles.summaryRow}>
            <Text>Net subtotal</Text>
            <Text>{formatMyr(totals.subtotal)}</Text>
          </View>
          {Number(totals.totalDiscount) > 0 ? (
            <View style={styles.summaryRow}>
              <Text>Discount included</Text>
              <Text>{formatMyr(totals.totalDiscount)}</Text>
            </View>
          ) : null}
          <View style={styles.summaryRow}>
            <Text>SST</Text>
            <Text>{formatMyr(totals.sstAmount)}</Text>
          </View>
          <View style={styles.summaryGrandWrap}>
            <Text style={styles.grandLabel}>Grand Total</Text>
            <Text style={styles.grandValue}>{formatMyr(totals.grandTotal)}</Text>
          </View>
        </View>

        <Text style={styles.amountWords}>
          <Text style={styles.eyebrow}>Amount in words · </Text>
          {totals.amountInWords || '—'}
        </Text>

        {company.bankName || company.bankAccountNo ? (
          <View style={styles.bankBlock}>
            <Text style={styles.eyebrow}>Payment details</Text>
            {company.bankName ? (
              <Text style={{ marginTop: 4 }}>
                {company.bankName}
                {company.bankAccountName ? ` · ${company.bankAccountName}` : ''}
              </Text>
            ) : null}
            {company.bankAccountNo ? (
              <Text style={styles.partyMuted}>Account · {company.bankAccountNo}</Text>
            ) : null}
          </View>
        ) : null}

        {invoice.notes ? (
          <View style={styles.notesBlock}>
            <Text style={styles.eyebrow}>Notes</Text>
            <Text style={{ marginTop: 4 }}>{invoice.notes}</Text>
          </View>
        ) : null}

        {/* Footer */}
        <View style={styles.footer} fixed>
          <Text>IBetter · Invoices, refined.</Text>
          <Text
            render={({ pageNumber, totalPages }): string => `Page ${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
};

export default InvoiceDocument;
