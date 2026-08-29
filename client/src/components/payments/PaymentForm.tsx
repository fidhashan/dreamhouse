import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { PAYMENT_METHODS, type Expense } from '../../types';
import { formatCurrency } from '../../utils/format';

const schema = z.object({
  expense: z.string().optional(),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  paymentDate: z.string().min(1, 'Payment date is required'),
  paymentMethod: z.enum(PAYMENT_METHODS),
  referenceNumber: z.string().optional(),
  notes: z.string().optional(),
});

export type PaymentFormValues = z.infer<typeof schema>;

export function PaymentForm({
  expenses,
  defaultValues,
  onSubmit,
  onCancel,
}: {
  expenses: Expense[];
  defaultValues?: Partial<PaymentFormValues>;
  onSubmit: (values: PaymentFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, PaymentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { paymentMethod: 'UPI', ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Select
        label="Expense"
        placeholder="Select expense"
        {...register('expense')}
        options={expenses.map((expense) => ({ label: `${expense.title} — ${formatCurrency(expense.amount)}`, value: expense._id }))}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Amount (₹)" type="number" placeholder="25000" required {...register('amount')} error={errors.amount?.message} />
        <Input label="Payment Date" type="date" required {...register('paymentDate')} error={errors.paymentDate?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Payment Method" required {...register('paymentMethod')} options={PAYMENT_METHODS.map((value) => ({ label: value, value }))} />
        <Input label="Reference Number" placeholder="UPI123456789" {...register('referenceNumber')} error={errors.referenceNumber?.message} />
      </div>

      <Textarea label="Notes" placeholder="Optional notes" {...register('notes')} error={errors.notes?.message} />

      <div className="mt-1 flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={isSubmitting}>
          Save payment
        </Button>
      </div>
    </form>
  );
}
