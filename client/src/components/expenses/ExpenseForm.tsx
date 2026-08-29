import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, PAYMENT_STATUSES, type ConstructionStage, type Vendor } from '../../types';

const schema = z.object({
  title: z.string().min(2, 'Expense title is required'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  date: z.string().min(1, 'Date is required'),
  stage: z.string().optional(),
  category: z.enum(EXPENSE_CATEGORIES),
  vendor: z.string().optional(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  description: z.string().optional(),
  notes: z.string().optional(),
});

export type ExpenseFormValues = z.infer<typeof schema>;

export function ExpenseForm({
  stages,
  vendors,
  defaultValues,
  onSubmit,
  onCancel,
  onFileSelect,
}: {
  stages: ConstructionStage[];
  vendors: Vendor[];
  defaultValues?: Partial<ExpenseFormValues>;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  onCancel: () => void;
  onFileSelect: (file: File | null) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, ExpenseFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { category: 'Materials', paymentMethod: 'UPI', paymentStatus: 'Pending', ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Expense title" placeholder="Cement Purchase" required {...register('title')} error={errors.title?.message} />
        <Input label="Amount (₹)" type="number" placeholder="48500" required {...register('amount')} error={errors.amount?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Date" type="date" required {...register('date')} error={errors.date?.message} />
        <Select
          label="Construction Stage"
          placeholder="Select stage"
          {...register('stage')}
          options={stages.map((stage) => ({ label: stage.name, value: stage._id }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Category" required {...register('category')} options={EXPENSE_CATEGORIES.map((value) => ({ label: value, value }))} />
        <Select
          label="Vendor"
          placeholder="Select vendor"
          {...register('vendor')}
          options={vendors.map((vendor) => ({ label: vendor.name, value: vendor._id }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Payment Method" {...register('paymentMethod')} options={PAYMENT_METHODS.map((value) => ({ label: value, value }))} />
        <Select label="Payment Status" {...register('paymentStatus')} options={PAYMENT_STATUSES.map((value) => ({ label: value, value }))} />
      </div>

      <Textarea label="Description" placeholder="Optional details" {...register('description')} error={errors.description?.message} />
      <Textarea label="Notes" placeholder="Internal notes" {...register('notes')} error={errors.notes?.message} />

      <label className="flex flex-col">
        <span className="mb-1.5 text-sm font-semibold text-slate-700">Upload Receipt</span>
        <input
          type="file"
          accept="image/*,application/pdf"
          onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-700"
        />
      </label>

      <div className="mt-1 flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={isSubmitting}>
          Save expense
        </Button>
      </div>
    </form>
  );
}
