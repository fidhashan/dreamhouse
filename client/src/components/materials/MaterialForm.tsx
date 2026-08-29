import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import { PAYMENT_STATUSES, type ConstructionStage, type Vendor } from '../../types';

export const MATERIAL_CATEGORIES = [
  'Cement',
  'Steel',
  'Bricks',
  'Sand',
  'Gravel',
  'Tiles',
  'Paint',
  'Wood',
  'Electrical Materials',
  'Plumbing Materials',
  'Other',
] as const;

const schema = z.object({
  materialName: z.string().min(2, 'Material name is required'),
  category: z.string().min(1, 'Category is required'),
  quantity: z.coerce.number().positive('Quantity must be greater than 0'),
  unit: z.string().min(1, 'Unit is required'),
  pricePerUnit: z.coerce.number().positive('Price per unit must be greater than 0'),
  purchaseDate: z.string().min(1, 'Purchase date is required'),
  stage: z.string().optional(),
  vendor: z.string().optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  notes: z.string().optional(),
});

export type MaterialFormValues = z.infer<typeof schema>;

export function MaterialForm({
  stages,
  vendors,
  defaultValues,
  onSubmit,
  onCancel,
}: {
  stages: ConstructionStage[];
  vendors: Vendor[];
  defaultValues?: Partial<MaterialFormValues>;
  onSubmit: (values: MaterialFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, MaterialFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { paymentStatus: 'Pending', ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Material Name" placeholder="Cement" required {...register('materialName')} error={errors.materialName?.message} />
        <Select
          label="Category"
          required
          {...register('category')}
          options={MATERIAL_CATEGORIES.map((value) => ({ label: value, value }))}
          error={errors.category?.message}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Quantity" type="number" placeholder="50" required {...register('quantity')} error={errors.quantity?.message} />
        <Input label="Unit" placeholder="bags / kg / sq.ft / nos" required {...register('unit')} error={errors.unit?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Price per unit (₹)"
          type="number"
          placeholder="380"
          required
          {...register('pricePerUnit')}
          error={errors.pricePerUnit?.message}
        />
        <Input label="Purchase Date" type="date" required {...register('purchaseDate')} error={errors.purchaseDate?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Construction Stage"
          placeholder="Select stage"
          {...register('stage')}
          options={stages.map((stage) => ({ label: stage.name, value: stage._id }))}
        />
        <Select
          label="Vendor"
          placeholder="Select vendor"
          {...register('vendor')}
          options={vendors.map((vendor) => ({ label: vendor.name, value: vendor._id }))}
        />
      </div>

      <Select label="Payment Status" {...register('paymentStatus')} options={PAYMENT_STATUSES.map((value) => ({ label: value, value }))} />

      <Textarea label="Notes" placeholder="Optional details" {...register('notes')} error={errors.notes?.message} />

      <div className="mt-1 flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={isSubmitting}>
          Save material
        </Button>
      </div>
    </form>
  );
}
