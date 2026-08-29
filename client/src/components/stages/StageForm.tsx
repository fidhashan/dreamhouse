import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';

const schema = z.object({
  name: z.string().min(2, 'Stage name is required'),
  description: z.string().optional(),
  estimatedBudget: z.coerce.number().min(0, 'Budget cannot be negative'),
  progress: z.coerce.number().min(0).max(100),
  status: z.enum(['Not Started', 'In Progress', 'Completed', 'Delayed']),
  startDate: z.string().optional(),
  expectedEndDate: z.string().optional(),
});

export type StageFormValues = z.infer<typeof schema>;

export function StageForm({
  defaultValues,
  onSubmit,
  onCancel,
}: {
  defaultValues?: Partial<StageFormValues>;
  onSubmit: (values: StageFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, StageFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Not Started', progress: 0, estimatedBudget: 0, ...defaultValues },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input label="Stage name" placeholder="Foundation" required {...register('name')} error={errors.name?.message} />
      <Textarea label="Description" placeholder="What does this stage cover?" {...register('description')} error={errors.description?.message} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Estimated budget (₹)" type="number" {...register('estimatedBudget')} error={errors.estimatedBudget?.message} />
        <Input label="Progress (%)" type="number" min={0} max={100} {...register('progress')} error={errors.progress?.message} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Start date" type="date" {...register('startDate')} error={errors.startDate?.message} />
        <Input label="Expected end date" type="date" {...register('expectedEndDate')} error={errors.expectedEndDate?.message} />
      </div>
      <Select
        label="Status"
        {...register('status')}
        options={[
          { label: 'Not Started', value: 'Not Started' },
          { label: 'In Progress', value: 'In Progress' },
          { label: 'Completed', value: 'Completed' },
          { label: 'Delayed', value: 'Delayed' },
        ]}
      />

      <div className="mt-1 flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="flex-1" loading={isSubmitting}>
          Save stage
        </Button>
      </div>
    </form>
  );
}
