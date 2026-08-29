import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import type { ConstructionStage } from '../../types';

const schema = z.object({
  workerName: z.string().min(2, 'Worker name is required'),
  role: z.string().min(1, 'Role is required'),
  phone: z.string().optional(),
  stage: z.string().optional(),
  dailyRate: z.coerce.number().positive('Daily rate must be greater than 0'),
  daysWorked: z.coerce.number().positive('Days worked must be greater than 0'),
  paidAmount: z.coerce.number().min(0, 'Paid amount cannot be negative').optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().optional(),
});

export type LaborFormValues = z.infer<typeof schema>;

export function LaborForm({
  stages,
  defaultValues,
  onSubmit,
  onCancel,
}: {
  stages: ConstructionStage[];
  defaultValues?: Partial<LaborFormValues>;
  onSubmit: (values: LaborFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, LaborFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { paidAmount: 0, ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Worker Name" placeholder="Ramesh Kumar" required {...register('workerName')} error={errors.workerName?.message} />
        <Input label="Role" placeholder="Mason, Carpenter, Electrician..." required {...register('role')} error={errors.role?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Phone" placeholder="9876543210" {...register('phone')} error={errors.phone?.message} />
        <Select
          label="Construction Stage"
          placeholder="Select stage"
          {...register('stage')}
          options={stages.map((stage) => ({ label: stage.name, value: stage._id }))}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Daily Rate (₹)" type="number" placeholder="800" required {...register('dailyRate')} error={errors.dailyRate?.message} />
        <Input label="Days Worked" type="number" placeholder="15" required {...register('daysWorked')} error={errors.daysWorked?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Paid Amount (₹)" type="number" placeholder="0" {...register('paidAmount')} error={errors.paidAmount?.message} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Start Date" type="date" {...register('startDate')} error={errors.startDate?.message} />
        <Input label="End Date" type="date" {...register('endDate')} error={errors.endDate?.message} />
      </div>

      <Textarea label="Notes" placeholder="Internal notes" {...register('notes')} error={errors.notes?.message} />

      <div className="mt-1 flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={isSubmitting}>
          Save labor record
        </Button>
      </div>
    </form>
  );
}
