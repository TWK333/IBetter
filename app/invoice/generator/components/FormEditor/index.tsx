'use client';

import { Controller } from 'react-hook-form';

import Card from '@/components/Card';
import Input from '@/components/Input';
import Select from '@/components/Select';
import { cn } from '@/lib/cn';

import { PAYMENT_TERM_OPTIONS } from './_config';
import { useFormEditor } from './_hooks';
import type { FormEditorProps } from './type';

const FormEditor = ({ className }: FormEditorProps): JSX.Element => {
  const { form, onBlurPersist } = useFormEditor();
  const { register, formState, control } = form;
  const errors = formState.errors;

  return (
    <section className={cn('ibi-form-editor flex flex-col gap-5', className)}>
      {/* Seller */}
      <Card accent eyebrow="Seller" title="You" description="Rendered on the invoice letterhead.">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Company name"
            required
            placeholder="Ibetter Studio Sdn Bhd"
            {...register('companyName', { onBlur: onBlurPersist })}
            error={errors.companyName?.message}
          />
          <Input
            label="SSM registration"
            required
            placeholder="202401001234"
            {...register('companySsm', { onBlur: onBlurPersist })}
            error={errors.companySsm?.message}
          />
          <Input
            label="SST registration"
            placeholder="W10-1808-22223334"
            hint="Optional if you are not SST-registered."
            {...register('companySst', { onBlur: onBlurPersist })}
          />
          <Input
            label="Email"
            type="email"
            placeholder="hello@ibetter.studio"
            {...register('companyEmail', { onBlur: onBlurPersist })}
            error={errors.companyEmail?.message}
          />
          <Input
            label="Address"
            required
            wrapperClassName="md:col-span-2"
            placeholder="Level 18, Menara Equatorial, Jalan Sultan Ismail"
            {...register('companyAddress', { onBlur: onBlurPersist })}
            error={errors.companyAddress?.message}
          />
          <Input
            label="Postcode"
            required
            placeholder="50250"
            {...register('companyPostcode', { onBlur: onBlurPersist })}
            error={errors.companyPostcode?.message}
          />
          <Input
            label="City"
            required
            placeholder="Kuala Lumpur"
            {...register('companyCity', { onBlur: onBlurPersist })}
            error={errors.companyCity?.message}
          />
          <Input
            label="State"
            required
            placeholder="Wilayah Persekutuan"
            {...register('companyState', { onBlur: onBlurPersist })}
            error={errors.companyState?.message}
          />
        </div>
      </Card>

      {/* Buyer */}
      <Card accent eyebrow="Buyer" title="Your client" description="Who is receiving this invoice.">
        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Client name"
            required
            placeholder="Aurora Retail Sdn Bhd"
            {...register('clientName', { onBlur: onBlurPersist })}
            error={errors.clientName?.message}
          />
          <Input
            label="TIN"
            placeholder="C12345678901"
            hint="Required once LHDN e-Invoice lands (Phase 5)."
            {...register('clientTin', { onBlur: onBlurPersist })}
            error={errors.clientTin?.message}
          />
          <Input
            label="Email"
            type="email"
            placeholder="ap@aurora.my"
            {...register('clientEmail', { onBlur: onBlurPersist })}
            error={errors.clientEmail?.message}
          />
          <Input
            label="Address"
            required
            placeholder="Lot G-05, The Gardens Mall"
            wrapperClassName="md:col-span-2"
            {...register('clientAddress', { onBlur: onBlurPersist })}
            error={errors.clientAddress?.message}
          />
          <Input
            label="Postcode"
            required
            placeholder="59200"
            {...register('clientPostcode', { onBlur: onBlurPersist })}
            error={errors.clientPostcode?.message}
          />
          <Input
            label="City"
            required
            placeholder="Kuala Lumpur"
            {...register('clientCity', { onBlur: onBlurPersist })}
            error={errors.clientCity?.message}
          />
          <Input
            label="State"
            required
            placeholder="Wilayah Persekutuan"
            {...register('clientState', { onBlur: onBlurPersist })}
            error={errors.clientState?.message}
          />
        </div>
      </Card>

      {/* Schedule */}
      <Card
        accent
        eyebrow="Schedule"
        title="Dates &amp; numbering"
        description="Payment terms drive the due date automatically when left untouched."
      >
        <div className="grid gap-4 md:grid-cols-4">
          <Input
            label="Invoice no."
            placeholder="INV-2026-0001"
            {...register('invoiceNo', { onBlur: onBlurPersist })}
          />
          <Input
            label="Issue date"
            type="date"
            required
            {...register('issueDate', { onBlur: onBlurPersist })}
            error={errors.issueDate?.message}
          />
          <Input
            label="Due date"
            type="date"
            required
            {...register('dueDate', { onBlur: onBlurPersist })}
            error={errors.dueDate?.message}
          />
          <Controller
            control={control}
            name="paymentTermDays"
            render={({ field }): JSX.Element => (
              <Select<number>
                label="Payment term"
                options={PAYMENT_TERM_OPTIONS}
                value={field.value}
                onChange={(event): void => {
                  field.onChange(Number(event.target.value));
                  onBlurPersist();
                }}
              />
            )}
          />
        </div>
      </Card>

      {/* Notes */}
      <Card
        accent
        eyebrow="Notes"
        title="Anything else?"
        description="Printed at the bottom of the invoice — payment instructions, PO references, thank-you message."
      >
        <Input
          label="Notes"
          placeholder="Thank you for your continued trust. Please quote the invoice number when settling."
          {...register('notes', { onBlur: onBlurPersist })}
        />
      </Card>
    </section>
  );
};

export default FormEditor;
