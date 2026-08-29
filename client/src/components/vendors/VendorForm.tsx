import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { VENDOR_CATEGORIES } from '../../types';

const schema = z.object({
  name: z.string().min(2, 'Vendor name is required'),
  company: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  address: z.string().optional(),
  category: z.enum(VENDOR_CATEGORIES),
  notes: z.string().optional(),
});

export type VendorFormValues = z.infer<typeof schema>;

export function VendorForm({
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save vendor',
}: {
  defaultValues?: Partial<VendorFormValues>;
  onSubmit: (values: VendorFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VendorFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { category: 'Other', ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Vendor name" placeholder="Rajesh Kumar" required {...register('name')} error={errors.name?.message} />
        <Input label="Company" placeholder="Kumar Cement Traders" {...register('company')} error={errors.company?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Phone" placeholder="9876543210" {...register('phone')} error={errors.phone?.message} />
        <Input label="Email" type="email" placeholder="vendor@example.com" {...register('email')} error={errors.email?.message} />
      </div>

      <Select
        label="Category"
        required
        {...register('category')}
        options={VENDOR_CATEGORIES.map((value) => ({ label: value, value }))}
      />

      <Textarea label="Address" placeholder="Shop address" {...register('address')} error={errors.address?.message} />
      <Textarea label="Notes" placeholder="Internal notes" {...register('notes')} error={errors.notes?.message} />

      <div className="mt-1 flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
